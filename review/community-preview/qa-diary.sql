create function mva_preview_private.diary_qa() returns boolean language sql stable security definer set search_path='' as $$
 select mva_preview_private.member() and exists(select from auth.users u where u.id=auth.uid() and u.raw_app_meta_data->'mva_account_stage'='true'::jsonb)
$$;
revoke all on function mva_preview_private.diary_qa() from public,anon;
grant execute on function mva_preview_private.diary_qa() to authenticated;
create table public.mva_qa_saves(
 user_id uuid primary key references auth.users(id) on delete cascade,
 payload jsonb not null check(jsonb_typeof(payload)='object' and payload ?& array['iv','ciphertext','v'] and jsonb_typeof(payload->'ciphertext')='string' and length(payload->>'ciphertext')>0 and payload-array['v','iv','ciphertext','salt','envelope']='{}'::jsonb),
 updated_at timestamptz not null default now());
alter table public.mva_qa_saves enable row level security;
revoke all on public.mva_qa_saves from public,anon,authenticated;
grant select,insert,update on public.mva_qa_saves to authenticated;
create policy qa_owner on public.mva_qa_saves for all to authenticated
 using (user_id=(select auth.uid()) and (select mva_preview_private.diary_qa()))
 with check (user_id=(select auth.uid()) and (select mva_preview_private.diary_qa()));