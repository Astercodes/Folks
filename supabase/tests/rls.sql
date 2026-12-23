\set ON_ERROR_STOP on
create temp table ctx (k text primary key, v uuid);
grant all on ctx to authenticated;
insert into auth.users (id,email) select gen_random_uuid(), n||'@x.test' from unnest(array['kemi','dami','tobi','amara','outsider']) n;
insert into ctx select split_part(email,'@',1), id from auth.users;
create function pg_temp.as_user(n text) returns void language plpgsql as $$ begin
  perform set_config('request.jwt.claim.sub', (select v from ctx where k=n)::text, false); end $$;
create function pg_temp.check(label text, ok boolean) returns void language plpgsql as $$ begin
  if ok then raise notice 'PASS  %', label; else raise exception 'FAIL  %', label; end if; end $$;

set role authenticated;
select pg_temp.as_user('kemi');
select public.create_household('The Adeyemis','Kemi') as h \gset
reset role;
create temp table hh as select :'h'::uuid as id; grant all on hh to authenticated;
-- roster created by the head (Dami, Tobi have no login yet; Amara is a teen)
set role authenticated; select pg_temp.as_user('kemi');
insert into members (household_id,name,role) select id,'Dami','spouse' from hh;
insert into members (household_id,name,role) select id,'Tobi','child' from hh;
insert into members (household_id,name,role) select id,'Amara','teen' from hh;
-- link Dami and Amara via invites
create temp table tok (n text, t text); grant all on tok to authenticated;
insert into tok select 'dami', public.create_invite((select id from members where name='Dami'));
insert into tok select 'amara', public.create_invite((select id from members where name='Amara'));
select pg_temp.as_user('dami'); select public.accept_invite((select t from tok where n='dami'));
select pg_temp.as_user('amara'); select public.accept_invite((select t from tok where n='amara'));
do $$ begin perform public.accept_invite((select t from tok where n='dami')); raise exception 'reuse allowed'; exception when others then if sqlerrm='reuse allowed' then raise; end if; end $$;
select pg_temp.as_user('outsider');
do $$ begin perform public.accept_invite((select t from tok where n='amara')); raise exception 'outsider joined'; exception when others then if sqlerrm='outsider joined' then raise; end if; end $$;

-- records
select pg_temp.as_user('kemi');
insert into records (household_id,category,module,owner_id,access,history) select h.id,19,1,(select id from members where name='Kemi'),'Private','[{"title":"Cycle"}]' from hh h;
insert into records (household_id,category,module,owner_id,access,history) select h.id,19,3,(select id from members where name='Kemi'),'Together','[{"title":"Prayer"}]' from hh h;
insert into records (household_id,category,module,owner_id,access,confidential,history) select h.id,2,0,(select id from members where name='Dami'),'Together',true,'[{"title":"Budget"}]' from hh h;
insert into records (household_id,category,module,owner_id,access,history) select h.id,6,0,(select id from members where name='Tobi'),'Private','[{"title":"Tobi asthma"}]' from hh h;
select pg_temp.as_user('amara');
insert into records (household_id,category,module,owner_id,access,history) select h.id,6,1,(select id from members where name='Amara'),'Private','[{"title":"Amara diary"}]' from hh h;

select pg_temp.as_user('kemi');
select pg_temp.check('Kemi sees her private fertility record', (select count(*)=1 from records where history->0->>'title'='Cycle'));
select pg_temp.as_user('dami');
select pg_temp.check('spouse cannot see private fertility record', (select count(*)=0 from records where history->0->>'title'='Cycle'));
select pg_temp.check('spouse sees shared prayer', (select count(*)=1 from records where history->0->>'title'='Prayer'));
select pg_temp.check('parent sees confidential finance', (select count(*)=1 from records where history->0->>'title'='Budget'));
select pg_temp.check('parent sees child private record', (select count(*)=1 from records where history->0->>'title'='Tobi asthma'));
select pg_temp.check('parent sees teen private record', (select count(*)=1 from records where history->0->>'title'='Amara diary'));
select pg_temp.as_user('amara');
select pg_temp.check('teen cannot see confidential finance', (select count(*)=0 from records where history->0->>'title'='Budget'));
select pg_temp.check('teen cannot see parent private record', (select count(*)=0 from records where history->0->>'title'='Cycle'));
select pg_temp.check('teen sees shared prayer', (select count(*)=1 from records where history->0->>'title'='Prayer'));
select pg_temp.check('teen cannot see child private record', (select count(*)=0 from records where history->0->>'title'='Tobi asthma'));
do $$ begin insert into records (household_id,category,module,owner_id,access,confidential,history) select id,2,0,(select id from members where name='Amara'),'Together',true,'[]' from hh; raise exception 'teen wrote confidential'; exception when others then if sqlerrm='teen wrote confidential' then raise; end if; end $$;
create temp table n1 (c int); grant all on n1 to authenticated;
with u as (update records set history='[]' where history->0->>'title'='Prayer' returning 1) insert into n1 select count(*) from u;
select pg_temp.check('teen cannot edit parent record', (select c=0 from n1));
select pg_temp.as_user('outsider');
select pg_temp.check('outsider sees nothing', (select count(*)=0 from records));
select pg_temp.check('outsider sees no households', (select count(*)=0 from households));

-- explicit share opens a private record to one member
select pg_temp.as_user('kemi');
update records set shared_with = array[(select id from members where name='Dami')] where history->0->>'title'='Cycle';
select pg_temp.as_user('dami');
select pg_temp.check('explicit share lets spouse see it', (select count(*)=1 from records where history->0->>'title'='Cycle'));

-- optimistic concurrency + audit
select pg_temp.as_user('kemi');
update records set history='[{"title":"Cycle 2"}]' where history->0->>'title'='Cycle';
select pg_temp.check('revision bumps on update', (select revision=3 from records where history->0->>'title'='Cycle 2'));
select pg_temp.check('audit has entries for parents', (select count(*)>=5 from audit_log));
select pg_temp.as_user('amara');
select pg_temp.check('teen cannot read audit log', (select count(*)=0 from audit_log));
do $$ begin update members set role='head' where user_id=auth.uid(); raise exception 'teen promoted self'; exception when others then if sqlerrm='teen promoted self' then raise; end if; end $$;
\echo ALL RLS CHECKS PASSED
