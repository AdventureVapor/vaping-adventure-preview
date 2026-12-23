-- REVIEW ONLY: atomic restoration from groups to legacy, requires activate-groups-review.sql and corrected guards.
-- Test format and transaction safety only; encrypted media and recovery proof still required.
begin;
create function mva_cloud_transition_review.restore(p_payload jsonb,p_expected_revisions jsonb,p_expected_legacy jsonb,p_expected_groups jsonb)
returns boolean language plpgsql security definer set search_path='' as $f$
declare
  u uuid:=auth.uid(); sid uuid; meta jsonb; actual jsonb; revisions jsonb; groups_actual jsonb; n integer;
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
  if public.mva_cloud_write_mode(meta) is distinct from 'groups' then raise exception 'MVA_TRANSITION_WRONG_MODE'; end if;
  if jsonb_typeof(p_payload) is distinct from 'object' or jsonb_typeof(p_expected_legacy) is distinct from 'object'
    or jsonb_typeof(p_expected_revisions) is distinct from 'object' or jsonb_typeof(p_expected_groups) is distinct from 'object' then
    raise exception 'MVA_TRANSITION_INVALID_INPUT';
  end if;
  if not coalesce(
    jsonb_typeof(p_payload->'iv')='string' and p_payload->>'iv'<>''
    and jsonb_typeof(p_payload->'ciphertext')='string' and p_payload->>'ciphertext'<>''
    and ((p_payload->>'v'='1' and jsonb_typeof(p_payload->'salt')='string' and p_payload->>'salt'<>'')
    or (p_payload->>'v'='2' and p_payload#>>'{envelope,v}'='1'
      and jsonb_typeof(p_payload#>'{envelope,password,salt}')='string' and p_payload#>>'{envelope,password,salt}'<>''
      and jsonb_typeof(p_payload#>'{envelope,password,iv}')='string' and p_payload#>>'{envelope,password,iv}'<>''
      and jsonb_typeof(p_payload#>'{envelope,password,ciphertext}')='string' and p_payload#>>'{envelope,password,ciphertext}'<>''
      and jsonb_typeof(p_payload#>'{envelope,recovery,salt}')='string' and p_payload#>>'{envelope,recovery,salt}'<>''
      and jsonb_typeof(p_payload#>'{envelope,recovery,iv}')='string' and p_payload#>>'{envelope,recovery,iv}'<>''
      and jsonb_typeof(p_payload#>'{envelope,recovery,ciphertext}')='string' and p_payload#>>'{envelope,recovery,ciphertext}'<>'')),false) then
    raise exception 'MVA_TRANSITION_INVALID_LEGACY_PAYLOAD';
  end if;
  if (select count(*) from jsonb_object_keys(p_expected_revisions))<>7 or not(p_expected_revisions ?& keys)
    or (select count(*) from jsonb_object_keys(p_expected_groups))<>7 or not(p_expected_groups ?& keys)
    or exists(select 1 from jsonb_each(p_expected_revisions) e where jsonb_typeof(e.value)<>'number' or e.value::text !~ '^[1-9][0-9]*$')
    or exists(select 1 from jsonb_each(p_expected_groups) e where jsonb_typeof(e.value)<>'object') then
    raise exception 'MVA_TRANSITION_INVALID_GROUPS';
  end if;
  perform 1 from public.mva_data where user_id=u order by data_type collate "C" for update nowait;
  select count(*), jsonb_object_agg(data_type,revision), jsonb_object_agg(data_type,payload)
    into n,revisions,groups_actual from public.mva_data where user_id=u;
  if n<>7 or revisions is distinct from p_expected_revisions then raise exception 'MVA_ROLLBACK_REVISION_CONFLICT'; end if;
  -- Protect against direct DML changing ciphertext without incrementing revision.
  if groups_actual is distinct from p_expected_groups then raise exception 'MVA_ROLLBACK_GROUP_PAYLOAD_CONFLICT'; end if;
  select payload into actual from public.mva_saves where user_id=u for update nowait;
  if not found or actual is distinct from p_expected_legacy then raise exception 'MVA_LEGACY_BASELINE_CONFLICT'; end if;
  update auth.users set raw_app_meta_data=meta-'mva_preview_runtime'-'mva_legacy_writes_blocked' where id=u;
  update public.mva_saves set payload=p_payload,updated_at=now() where user_id=u;
  if not found then raise exception 'MVA_LEGACY_BASELINE_CONFLICT'; end if;
  return true;
exception when lock_not_available then
  raise exception using errcode='55P03',message='MVA_CLOUD_TRANSITION_BUSY';
end;
$f$;
revoke all on function mva_cloud_transition_review.restore(jsonb,jsonb,jsonb,jsonb) from public, anon, authenticated, service_role;
grant execute on function mva_cloud_transition_review.restore(jsonb,jsonb,jsonb,jsonb) to authenticated;
create function public.mva_restore_groups_review(p_payload jsonb,p_expected_revisions jsonb,p_expected_legacy jsonb,p_expected_groups jsonb)
returns boolean language sql security invoker set search_path='' as $f$
select mva_cloud_transition_review.restore(p_payload,p_expected_revisions,p_expected_legacy,p_expected_groups)
$f$;
revoke all on function public.mva_restore_groups_review(jsonb,jsonb,jsonb,jsonb) from public, anon, authenticated, service_role;
grant execute on function public.mva_restore_groups_review(jsonb,jsonb,jsonb,jsonb) to authenticated;
rollback;
