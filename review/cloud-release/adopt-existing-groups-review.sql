-- REVIEW ONLY. For an explicitly approved split-mode account with already
-- existing groups. Prerequisite: exact reviewed exclusive guards, staging
-- authorization and separate fresh media/recovery proof. Never apply as-is.
-- No data insertion, deletion, rewriting or automatic approval is performed.
begin;
create schema mva_cloud_adoption_review;
revoke all on schema mva_cloud_adoption_review from public, anon, authenticated, service_role;
grant usage on schema mva_cloud_adoption_review to authenticated;

-- Private server-side approval fingerprint. An operator must separately bind
-- a one-use, short-lived approval to the independently verified exact snapshot.
-- Never grant this arbitrary-account helper to any client role.
create function mva_cloud_adoption_review.locked_baseline(p_user uuid)
returns text language plpgsql security definer set search_path='' as $f$
declare
  meta jsonb; user_meta jsonb; legacy jsonb; legacy_epoch numeric; groups jsonb; n integer;
  keys constant text[]:=array['controlledVaping','devices','entries','game','photos','settings','strains'];
begin
  select raw_app_meta_data,raw_user_meta_data into meta,user_meta from auth.users where id=p_user for update nowait;
  if not found or jsonb_typeof(meta) is distinct from 'object' or meta->'mva_preview_runtime' is distinct from 'true'::jsonb
     or (meta ? 'mva_legacy_writes_blocked' and meta->'mva_legacy_writes_blocked' is distinct from 'false'::jsonb) then
    raise exception 'MVA_ADOPTION_WRONG_MODE';
  end if;
  select payload,extract(epoch from updated_at) into legacy,legacy_epoch
    from public.mva_saves where user_id=p_user for update nowait;
  if not found or jsonb_typeof(legacy) is distinct from 'object'
    or not coalesce(jsonb_typeof(legacy->'v')='number' and legacy->>'v' in ('1','2')
      and jsonb_typeof(legacy->'iv')='string' and (legacy->>'iv')<>''
      and jsonb_typeof(legacy->'ciphertext')='string' and (legacy->>'ciphertext')<>''
      and ((legacy->>'v'='1' and jsonb_typeof(legacy->'salt')='string' and (legacy->>'salt')<>'')
        or (legacy->>'v'='2' and legacy#>>'{envelope,v}'='1'
          and jsonb_typeof(legacy#>'{envelope,password,salt}')='string' and coalesce(legacy#>>'{envelope,password,salt}','')<>''
          and jsonb_typeof(legacy#>'{envelope,password,iv}')='string' and coalesce(legacy#>>'{envelope,password,iv}','')<>''
          and jsonb_typeof(legacy#>'{envelope,password,ciphertext}')='string' and coalesce(legacy#>>'{envelope,password,ciphertext}','')<>''
          and jsonb_typeof(legacy#>'{envelope,recovery,salt}')='string' and coalesce(legacy#>>'{envelope,recovery,salt}','')<>''
          and jsonb_typeof(legacy#>'{envelope,recovery,iv}')='string' and coalesce(legacy#>>'{envelope,recovery,iv}','')<>''
          and jsonb_typeof(legacy#>'{envelope,recovery,ciphertext}')='string' and coalesce(legacy#>>'{envelope,recovery,ciphertext}','')<>'')),false) then
    raise exception 'MVA_ADOPTION_INVALID_LEGACY';
  end if;
  perform 1 from public.mva_data where user_id=p_user order by data_type collate "C" for update nowait;
  select count(*),jsonb_object_agg(data_type,jsonb_build_object('revision',revision,'payload',payload,'updated_epoch',extract(epoch from updated_at)))
    into n,groups from public.mva_data where user_id=p_user;
  if n<>7 or not coalesce(groups ?& keys,false) or exists (
      select 1 from public.mva_data where user_id=p_user and
        (revision<1 or jsonb_typeof(payload) is distinct from 'object' or payload->'v' is distinct from '1'::jsonb
          or payload->>'algorithm' is distinct from 'A256GCM' or payload->'revision' is distinct from to_jsonb(revision)
          or jsonb_typeof(payload->'iv') is distinct from 'string' or coalesce(payload->>'iv','')=''
          or jsonb_typeof(payload->'ciphertext') is distinct from 'string' or coalesce(payload->>'ciphertext','')='')) then
    raise exception 'MVA_ADOPTION_INVALID_GROUPS';
  end if;
  return pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(jsonb_build_object(
    'domain','MVA_EXISTING_GROUPS_ADOPTION_REVIEW_V1','target','groups','account',p_user,
    'preview_runtime',meta->'mva_preview_runtime','legacy_block_present',meta ? 'mva_legacy_writes_blocked',
    'legacy_block',meta->'mva_legacy_writes_blocked',
    'password_wrap',user_meta->'mva_preview_password_wrap','recovery_wrap',user_meta->'mva_preview_recovery_wrap',
    'legacy',jsonb_build_object('payload',legacy,'updated_epoch',legacy_epoch),'groups',groups
  )::text,'UTF8')),'hex');
exception when lock_not_available then
  raise exception using errcode='55P03',message='MVA_CLOUD_TRANSITION_BUSY';
end;
$f$;
revoke all on function mva_cloud_adoption_review.locked_baseline(uuid) from public, anon, authenticated, service_role;

-- Verify the prerequisite trigger wiring before a marker can be changed.
-- Catalog wiring is not a substitute for review of the exact guard body.
create function mva_cloud_adoption_review.guards_present()
returns boolean language sql stable set search_path='' as $f$
  select count(*)=2 from pg_catalog.pg_trigger t
  where not t.tgisinternal and t.tgfoid=pg_catalog.to_regprocedure('public.mva_guard_cloud_write()')
    and t.tgenabled in ('O','A') and t.tgtype=31 and t.tgnargs=1
    and ((t.tgrelid=pg_catalog.to_regclass('public.mva_saves') and t.tgname='mva_guard_legacy_save'
      and pg_catalog.encode(t.tgargs,'hex')='6c656761637900')
      or (t.tgrelid=pg_catalog.to_regclass('public.mva_data') and t.tgname='mva_guard_data_runtime'
      and pg_catalog.encode(t.tgargs,'hex')='67726f75707300'))
$f$;
revoke all on function mva_cloud_adoption_review.guards_present() from public, anon, authenticated, service_role;

create function mva_cloud_adoption_review.adopt(p_approval uuid)
returns boolean language plpgsql security definer set search_path='' as $f$
declare u uuid:=auth.uid(); sid uuid; meta jsonb; approved jsonb; digest text; expiry numeric; current_epoch numeric;
begin
  if u is null or p_approval is null or not coalesce(pg_catalog.pg_input_is_valid(auth.jwt()->>'session_id','uuid'),false) then
    raise exception using errcode='42501',message='MVA_ADOPTION_UNAUTHORIZED';
  end if;
  sid:=(auth.jwt()->>'session_id')::uuid;
  select raw_app_meta_data into meta from auth.users
    where id=u and email_confirmed_at is not null and is_anonymous=false for update nowait;
  if not found or meta->'mva_cloud_transition_allowed' is distinct from 'true'::jsonb
    or not coalesce(mva_community_private.staging_member(),false) then
    raise exception using errcode='42501',message='MVA_ADOPTION_UNAUTHORIZED';
  end if;
  perform 1 from auth.sessions where id=sid and user_id=u
    and (not_after is null or not_after>clock_timestamp()) for share nowait;
  if not found then raise exception using errcode='42501',message='MVA_ADOPTION_UNAUTHORIZED'; end if;
  if meta->'mva_preview_runtime' is distinct from 'true'::jsonb
    or (meta ? 'mva_legacy_writes_blocked' and meta->'mva_legacy_writes_blocked' is distinct from 'false'::jsonb) then
    raise exception 'MVA_ADOPTION_WRONG_MODE';
  end if;
  if not mva_cloud_adoption_review.guards_present() or public.mva_cloud_write_mode(meta) is distinct from 'stop' then
    raise exception 'MVA_ADOPTION_GUARDS_REQUIRED';
  end if;
  approved:=meta->'mva_cloud_adoption_review';
  if jsonb_typeof(approved) is distinct from 'object' or approved->>'id' is distinct from p_approval::text
    or approved->>'target' is distinct from 'groups'
    or jsonb_typeof(approved->'digest') is distinct from 'string' or not coalesce(approved->>'digest' ~ '^[0-9a-f]{64}$',false)
    or jsonb_typeof(approved->'expires_epoch') is distinct from 'number'
    or not coalesce(approved->>'expires_epoch' ~ '^[0-9]{1,12}$',false) then
    raise exception using errcode='42501',message='MVA_ADOPTION_APPROVAL_REQUIRED';
  end if;
  expiry:=(approved->>'expires_epoch')::numeric;
  current_epoch:=extract(epoch from clock_timestamp());
  if expiry<=current_epoch or expiry>current_epoch+900 then
    raise exception using errcode='42501',message='MVA_ADOPTION_APPROVAL_EXPIRED';
  end if;
  digest:=mva_cloud_adoption_review.locked_baseline(u);
  if digest is distinct from approved->>'digest' then raise exception 'MVA_ADOPTION_BASELINE_CONFLICT'; end if;
  if expiry<=extract(epoch from clock_timestamp()) or not exists(select 1 from auth.sessions where id=sid and user_id=u and (not_after is null or not_after>clock_timestamp())) then
    raise exception using errcode='42501',message='MVA_ADOPTION_APPROVAL_EXPIRED';
  end if;
  -- Sole persistent mutation of an approved transition: consume approval and
  -- atomically prohibit Legacy writes. No change to either stored snapshot.
  update auth.users set raw_app_meta_data=(meta-'mva_cloud_adoption_review')||'{"mva_legacy_writes_blocked":true}'::jsonb where id=u;
  if not found then raise exception 'MVA_ADOPTION_BASELINE_CONFLICT'; end if;
  return true;
exception when lock_not_available then
  raise exception using errcode='55P03',message='MVA_CLOUD_TRANSITION_BUSY';
end;
$f$;
revoke all on function mva_cloud_adoption_review.adopt(uuid) from public, anon, authenticated, service_role;
grant execute on function mva_cloud_adoption_review.adopt(uuid) to authenticated;
create function public.mva_adopt_existing_groups_review(p_approval uuid)
returns boolean language sql security invoker set search_path='' as $f$
  select mva_cloud_adoption_review.adopt(p_approval)
$f$;
revoke all on function public.mva_adopt_existing_groups_review(uuid) from public, anon, authenticated, service_role;
grant execute on function public.mva_adopt_existing_groups_review(uuid) to authenticated;
rollback;
