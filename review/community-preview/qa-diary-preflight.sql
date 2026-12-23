-- Run before installation in the isolated QA project only.
begin;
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
do $$
declare a jsonb; b jsonb;
begin
 select min(c::text)::jsonb,max(c::text)::jsonb into a,b from (select distinct on(u.id) jsonb_build_object('sub',u.id,'session_id',s.id) c from auth.users u join auth.sessions s on s.user_id=u.id where u.raw_app_meta_data->>'mva_account_stage'='true' and u.raw_app_meta_data->>'mva_community_preview'='true' order by u.id,s.created_at desc) x;
 if a is null or a=b then raise exception 'missing pair'; end if;
 set local role authenticated;
 perform set_config('request.jwt.claims',a::text,true);
 insert into public.mva_qa_saves(user_id,payload) values(auth.uid(),'{"v":2,"iv":"test","ciphertext":"dummy"}');
 update public.mva_qa_saves set updated_at=now();
 if not found then raise exception 'owner update'; end if;
 perform set_config('request.jwt.claims',b::text,true);
 if exists(select from public.mva_qa_saves) then raise exception 'read';end if;
 update public.mva_qa_saves set updated_at=now();
 if found then raise exception 'write';end if;
 begin
 insert into public.mva_qa_saves(user_id,payload) values((a->>'sub')::uuid,'{"v":2,"iv":"test","ciphertext":"dummy"}');
 raise exception 'insert';
 exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',(a-'session_id')::text,true);
 if exists(select from public.mva_qa_saves) then raise exception 'session';end if;
 reset role;
end $$;
select 'pass' result;
rollback;