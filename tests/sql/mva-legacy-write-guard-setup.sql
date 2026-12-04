-- Run after mva-write-data.test.sql in a disposable database.
alter table auth.users add column raw_app_meta_data jsonb;
create table public.mva_saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null
);
alter table public.mva_saves enable row level security;
create policy own_legacy_save on public.mva_saves for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.mva_saves to authenticated;

insert into public.mva_saves values
  ('11111111-1111-4111-8111-111111111111', '{"state":"original"}');
update auth.users
set raw_app_meta_data = '{"mva_preview_runtime":true,"mva_legacy_writes_blocked":true}'
where id = '11111111-1111-4111-8111-111111111111';
