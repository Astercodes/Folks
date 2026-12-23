-- Private file bucket. Objects live at {household_id}/{record_id}/{file name}
-- and are readable only by people who may read that record.
insert into storage.buckets (id, name, public) values ('household-files', 'household-files', false)
on conflict (id) do nothing;

create policy files_read on storage.objects for select to authenticated using (
  bucket_id = 'household-files' and exists (
    select 1 from public.records r
    where r.household_id::text = (storage.foldername(name))[1]
      and r.id::text = (storage.foldername(name))[2]
      and public.can_read(r.household_id, r.category, r.owner_id, r.access, r.confidential, r.shared_with)));

create policy files_write on storage.objects for insert to authenticated with check (
  bucket_id = 'household-files' and exists (
    select 1 from public.records r
    where r.household_id::text = (storage.foldername(name))[1]
      and r.id::text = (storage.foldername(name))[2]
      and public.can_write(r.household_id, r.owner_id, r.confidential)));

create policy files_delete on storage.objects for delete to authenticated using (
  bucket_id = 'household-files' and exists (
    select 1 from public.records r
    where r.household_id::text = (storage.foldername(name))[1]
      and r.id::text = (storage.foldername(name))[2]
      and public.can_write(r.household_id, r.owner_id, r.confidential)));
