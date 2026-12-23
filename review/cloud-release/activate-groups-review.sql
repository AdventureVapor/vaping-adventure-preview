-- REVIEW ONLY: initial migration RPC. Requires corrected exclusive guards.
-- Test in MVA Migration Test; never run on production. No media/crypto proof.
begin;
create schema mva_cloud_transition_review;
revoke all on schema mva_cloud_transition_review from public, anon, authenticated, service_role;
grant usage on schema mva_cloud_transition_review to authenticated;
create function mva_cloud_transition_review.activate(p_expected_legacy jsonb,p_groups jsonb)
returns boolean language plpgsql security definer set search_path='' as $f$
declare
  u uuid:=auth.uid(); sid uuid; meta jsonb; actual jsonb; k text; p jsonb;
  keys constant text[]:=array['controlledVaping','devices','entries','game','photos','settings','strains'];
begin
  if u is null or not coalesce(pg_catalog.pg_input_is_valid(auth.jwt()->>'session_id','uuid'),false) then
    raise exception using errcode='42501',message='MVA_TRANSITION_UNAUTHORIZED';
  end if;
  sid:=(auth.jwt()->>'session_id')::uuid;
  select raw_app_meta_data into meta from auth.users where id=u for update nowait;
  if not found or meta->'mva_cloud_transition_allowed' is distinct from 'true'::jsonb
     or not exists(select 1 from auth.sessions s where s.id=sid and s.user_id=u and (s.not_after is null or s.not_after>now()))
     or not mva_community_private.staging_member() then
    raise exception using errcode='42501',message='MVA_TRANSITION_UNAUTHORIZED';
  end if;
  if public.mva_cloud_write_mode(meta) is distinct from 'legacy' then
    raise exception 'MVA_TRANSITION_WRONG_MODE';
  end if;
  if jsonb_typeof(p_expected_legacy) is distinct from 'object' or jsonb_typeof(p_groups) is distinct from 'object' then
    raise exception 'MVA_TRANSITION_INVALID_INPUT';
  end if;
  if (select count(*) from jsonb_object_keys(p_groups))<>7 or not (p_groups ?& keys) then
    raise exception 'MVA_TRANSITION_INVALID_GROUPS';
  end if;
  foreach k in array keys loop
    p:=p_groups->k;
    if jsonb_typeof(p) is distinct from 'object'
       or p->>'v' is distinct from '1' or p->>'algorithm' is distinct from 'A256GCM'
       or p->>'revision' is distinct from '1' or coalesce(p->>'iv','')='' or coalesce(p->>'ciphertext','')='' then
      raise exception 'MVA_TRANSITION_INVALID_GROUPS';
    end if;
  end loop;
  select payload into actual from public.mva_saves where user_id=u for update nowait;
  if not found or actual is distinct from p_expected_legacy then raise exception 'MVA_LEGACY_BASELINE_CONFLICT'; end if;
  if exists(select 1 from public.mva_data where user_id=u) then raise exception 'MVA_TRANSITION_GROUPS_EXIST'; end if;
  update auth.users set raw_app_meta_data=meta||'{"mva_preview_runtime":true,"mva_legacy_writes_blocked":true}'::jsonb where id=u;
  foreach k in array keys loop
    insert into public.mva_data(user_id,data_type,payload,revision) values(u,k,p_groups->k,1);
  end loop;
  return true;
exception when lock_not_available then
  raise exception using errcode='55P03',message='MVA_CLOUD_TRANSITION_BUSY';
end;
$f$;
revoke all on function mva_cloud_transition_review.activate(jsonb,jsonb) from public, anon, authenticated, service_role;
grant execute on function mva_cloud_transition_review.activate(jsonb,jsonb) to authenticated;
create function public.mva_activate_groups_review(p_expected_legacy jsonb,p_groups jsonb)
returns boolean language sql security invoker set search_path='' as $f$
select mva_cloud_transition_review.activate(p_expected_legacy,p_groups)
$f$;
revoke all on function public.mva_activate_groups_review(jsonb,jsonb) from public, anon, authenticated, service_role;
grant execute on function public.mva_activate_groups_review(jsonb,jsonb) to authenticated;
rollback;
