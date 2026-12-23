-- Clanor backend: households, members, records with server-enforced privacy.
-- Runs on Supabase (auth.uid() comes from the signed-in user's JWT).
create extension if not exists pgcrypto;

create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  settings jsonb not null default '{}',
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);

-- A member is a person in the family. user_id is null until they accept an invite
-- (children and elders may never have their own login).
create table public.members (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households on delete cascade,
  user_id uuid references auth.users on delete set null,
  name text not null check (char_length(name) between 1 and 80),
  role text not null default 'adult' check (role in ('head','spouse','adult','teen','child','extended','guest')),
  profile jsonb not null default '{}',
  created_at timestamptz not null default now(),
  unique (household_id, name),
  unique (household_id, user_id)
);
create index members_user on public.members (user_id);

create table public.records (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households on delete cascade,
  category smallint not null check (category between 0 and 19),
  module smallint not null check (module >= 0),
  owner_id uuid references public.members on delete set null,
  access text not null default 'Private',
  confidential boolean not null default false,        -- parents only
  shared_with uuid[] not null default '{}',            -- explicit shares of a Private record
  reminder_date date,
  history jsonb not null default '[]',                 -- every saved version, newest last
  revision integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
create index records_household on public.records (household_id, category, module);
create index records_reminders on public.records (household_id, reminder_date) where reminder_date is not null;

create table public.invites (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households on delete cascade,
  member_id uuid not null references public.members on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null default now() + interval '7 days',
  used_at timestamptz,
  created_by uuid default auth.uid()
);

create table public.audit_log (
  id bigserial primary key,
  household_id uuid not null,
  actor uuid,
  table_name text not null,
  row_id uuid,
  action text not null,
  at timestamptz not null default now()
);

-- ---------- helpers ----------
create function public.my_member(h uuid) returns public.members
language sql stable security definer set search_path = public as $$
  select * from public.members where household_id = h and user_id = auth.uid()
$$;

create function public.is_parent(h uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role in ('head','spouse') from public.members where household_id = h and user_id = auth.uid()), false)
$$;

create function public.is_member(h uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members where household_id = h and user_id = auth.uid())
$$;

-- The single rule for who may see a record.
create function public.can_read(h uuid, cat smallint, owner uuid, acc text, conf boolean, shared uuid[])
returns boolean language plpgsql stable security definer set search_path = public as $$
declare m public.members; o public.members;
begin
  select * into m from public.members where household_id = h and user_id = auth.uid();
  if not found then return false; end if;
  if conf then return m.role in ('head','spouse'); end if;
  if m.role = 'guest' then return acc in ('Together','Can view'); end if;
  if acc = 'Private' then
    if owner = m.id or m.id = any (shared) then return true; end if;
    if owner is null then return m.role in ('head','spouse'); end if;
    -- parents look after children's private records, except reproductive health (category 19)
    if cat <> 19 and m.role in ('head','spouse') then
      select * into o from public.members where id = owner;
      return found and o.role in ('child','teen');
    end if;
    return false;
  end if;
  return true;
end $$;

create function public.can_write(h uuid, owner uuid, conf boolean)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare m public.members;
begin
  select * into m from public.members where household_id = h and user_id = auth.uid();
  if not found or m.role = 'guest' then return false; end if;
  if m.role in ('head','spouse') then return true; end if;
  return not conf and owner = m.id;
end $$;

-- ---------- row level security ----------
alter table public.households enable row level security;
alter table public.members enable row level security;
alter table public.records enable row level security;
alter table public.invites enable row level security;
alter table public.audit_log enable row level security;

create policy households_read on public.households for select using (public.is_member(id));
create policy households_update on public.households for update using (public.is_parent(id)) with check (public.is_parent(id));

create policy members_read on public.members for select using (public.is_member(household_id));
create policy members_insert on public.members for insert with check (public.is_parent(household_id));
create policy members_update on public.members for update
  using (public.is_parent(household_id) or user_id = auth.uid())
  with check (public.is_parent(household_id) or user_id = auth.uid());
create policy members_delete on public.members for delete using (public.is_parent(household_id));

create policy records_read on public.records for select
  using (public.can_read(household_id, category, owner_id, access, confidential, shared_with));
create policy records_insert on public.records for insert
  with check (public.can_write(household_id, owner_id, confidential));
create policy records_update on public.records for update
  using (public.can_read(household_id, category, owner_id, access, confidential, shared_with) and public.can_write(household_id, owner_id, confidential))
  with check (public.can_write(household_id, owner_id, confidential));
create policy records_delete on public.records for delete
  using (public.can_read(household_id, category, owner_id, access, confidential, shared_with) and public.can_write(household_id, owner_id, confidential));

create policy invites_read on public.invites for select using (public.is_parent(household_id));
create policy audit_read on public.audit_log for select using (public.is_parent(household_id));

-- ---------- triggers ----------
create function public.members_guard() returns trigger language plpgsql as $$
begin
  -- only a parent may change roles or link a login (invite RPCs run as owner and are exempt)
  if tg_op = 'UPDATE' and current_user in ('authenticated','anon') and not public.is_parent(old.household_id)
     and (new.role is distinct from old.role or new.user_id is distinct from old.user_id or new.household_id is distinct from old.household_id) then
    raise exception 'Only a parent can change roles';
  end if;
  return new;
end $$;
create trigger members_guard before update on public.members for each row execute function public.members_guard();

create function public.records_touch() returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  if tg_op = 'UPDATE' then
    if new.household_id <> old.household_id then raise exception 'A record cannot move households'; end if;
    new.revision := old.revision + 1;
  end if;
  return new;
end $$;
create trigger records_touch before insert or update on public.records for each row execute function public.records_touch();

create function public.records_audit() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit_log (household_id, actor, table_name, row_id, action)
  values (coalesce(new.household_id, old.household_id), auth.uid(), tg_table_name, coalesce(new.id, old.id), lower(tg_op));
  return coalesce(new, old);
end $$;
create trigger records_audit after insert or update or delete on public.records for each row execute function public.records_audit();

-- ---------- RPCs (the only way to create a household or join one) ----------
create function public.create_household(household_name text, my_name text) returns uuid
language plpgsql security definer set search_path = public as $$
declare h uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  insert into public.households (name) values (household_name) returning id into h;
  insert into public.members (household_id, user_id, name, role) values (h, auth.uid(), my_name, 'head');
  return h;
end $$;

create function public.create_invite(member uuid) returns text
language plpgsql security definer set search_path = public as $$
declare m public.members; tok text;
begin
  select * into m from public.members where id = member;
  if not found or not public.is_parent(m.household_id) then raise exception 'Not allowed'; end if;
  if m.user_id is not null then raise exception 'That member already has a login'; end if;
  tok := encode(gen_random_bytes(24), 'hex');
  insert into public.invites (household_id, member_id, token_hash) values (m.household_id, m.id, encode(digest(tok, 'sha256'), 'hex'));
  return tok;
end $$;

create function public.accept_invite(token text) returns uuid
language plpgsql security definer set search_path = public as $$
declare i public.invites;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  select * into i from public.invites
   where token_hash = encode(digest(token, 'sha256'), 'hex') and used_at is null and expires_at > now() for update;
  if not found then raise exception 'This invitation is invalid or has expired'; end if;
  update public.members set user_id = auth.uid() where id = i.member_id and user_id is null;
  if not found then raise exception 'This member already has a login'; end if;
  update public.invites set used_at = now() where id = i.id;
  return i.household_id;
end $$;

revoke all on function public.create_household(text, text), public.create_invite(uuid), public.accept_invite(text) from public;
grant execute on function public.create_household(text, text), public.create_invite(uuid), public.accept_invite(text) to authenticated;
