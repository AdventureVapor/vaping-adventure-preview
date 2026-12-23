-- ISOLATED TEST ONLY; synthetic identities; rollback entire installation.
-- ISOLATED TEST ONLY; synthetic identities; rollback entire installation.
begin;
set local lock_timeout='3s';
create or replace function public.mva_cloud_write_mode(p_meta jsonb)
returns text language plpgsql immutable set search_path = '' as $mode$
declare m jsonb := coalesce(p_meta, '{}'::jsonb); p boolean; l boolean;
begin
  if jsonb_typeof(m) is distinct from 'object' then return 'stop'; end if;
  if (m ? 'mva_preview_runtime' and jsonb_typeof(m->'mva_preview_runtime') is distinct from 'boolean')
     or (m ? 'mva_legacy_writes_blocked' and jsonb_typeof(m->'mva_legacy_writes_blocked') is distinct from 'boolean') then return 'stop'; end if;
  p := coalesce(m->'mva_preview_runtime' = 'true'::jsonb, false);
  l := coalesce(m->'mva_legacy_writes_blocked' = 'true'::jsonb, false);
  if p and l then return 'groups'; end if;
  if not p and not l then return 'legacy'; end if;
  return 'stop';
end;
$mode$;
create or replace function public.mva_guard_cloud_write()
returns trigger language plpgsql security definer set search_path = '' as $guard$
declare owner_id uuid; meta jsonb; expected_mode text := tg_argv[0];
begin
  if tg_nargs <> 1 or expected_mode not in ('legacy','groups') then
    raise exception using errcode='P0001', message='MVA_CLOUD_GUARD_CONFIG';
  end if;
  if tg_op = 'UPDATE' and old.user_id is distinct from new.user_id then
    raise exception using errcode='P0001', message='MVA_CLOUD_OWNER_CHANGE_BLOCKED';
  end if;
  if tg_op = 'DELETE' then owner_id := old.user_id; else owner_id := new.user_id; end if;
  begin
    select u.raw_app_meta_data into meta from auth.users u where u.id=owner_id for share nowait;
  exception when lock_not_available then
    raise exception using errcode='55P03', message='MVA_CLOUD_TRANSITION_BUSY';
  end;
  if not found then
    -- ON DELETE CASCADE: parent is already absent. FK prevents orphan rows from being created.
    -- Allow deletion only; never allow insert/update with missing account.
    if tg_op='DELETE' then return old; end if;
    raise exception using errcode='P0001', message='MVA_CLOUD_ACCOUNT_MISSING';
  end if;
  if public.mva_cloud_write_mode(meta) is distinct from expected_mode then
    raise exception using errcode='P0001', message='MVA_CLOUD_WRITE_MODE_BLOCKED';
  end if;
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$guard$;
revoke all on function public.mva_cloud_write_mode(jsonb) from public, anon, authenticated;
revoke all on function public.mva_guard_cloud_write() from public, anon, authenticated;
drop trigger if exists mva_guard_legacy_save on public.mva_saves;
create trigger mva_guard_legacy_save before insert or update or delete on public.mva_saves
for each row execute function public.mva_guard_cloud_write('legacy');
drop trigger if exists mva_guard_data_runtime on public.mva_data;
create trigger mva_guard_data_runtime before insert or update or delete on public.mva_data
for each row execute function public.mva_guard_cloud_write('groups');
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
insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at) values
('2b3cfa3d-c419-4af4-9a7a-f09bcbce7001','mva-activate-fixture-7001@example.invalid',now(),'{"mva_community_staging":true,"mva_cloud_transition_allowed":true}','{}',now(),now()),
('2b3cfa3d-c419-4af4-9a7a-f09bcbce7002','mva-activate-fixture-7002@example.invalid',now(),'{"mva_community_staging":true}','{}',now(),now());
insert into auth.sessions(id,user_id,created_at,updated_at,not_after) values ('2b3cfa3d-c419-4af4-9a7a-f09bcbce7011','2b3cfa3d-c419-4af4-9a7a-f09bcbce7001',now(),now(),now()+interval '1 hour'),('2b3cfa3d-c419-4af4-9a7a-f09bcbce7012','2b3cfa3d-c419-4af4-9a7a-f09bcbce7002',now(),now(),now()+interval '1 hour');
create function mva_cloud_transition_review.inject_failure() returns trigger language plpgsql set search_path='' as $t$
begin
 if new.user_id='2b3cfa3d-c419-4af4-9a7a-f09bcbce7001' and new.data_type='settings' and current_setting('mva_fixture.inject_failure',true)='yes' then raise exception 'MVA_FIXTURE_FAILURE'; end if;
 return new;
end $t$;
create trigger zz_mva_fixture_failure before insert on public.mva_data for each row execute function mva_cloud_transition_review.inject_failure();
revoke all on function mva_cloud_transition_review.inject_failure() from public, anon, authenticated, service_role;
set local role authenticated;
select set_config('request.jwt.claim.sub','',true),set_config('request.jwt.claim','',true),set_config('request.jwt.claims','{"sub":"2b3cfa3d-c419-4af4-9a7a-f09bcbce7002","session_id":"2b3cfa3d-c419-4af4-9a7a-f09bcbce7012"}',true);
insert into public.mva_saves(user_id,payload) values(auth.uid(),'{"synthetic":"B"}');
do $t$ begin
begin perform public.mva_activate_groups_review('{"synthetic":"B"}','{}'); raise exception 'unauthorized success'; exception when insufficient_privilege then if sqlerrm<>'MVA_TRANSITION_UNAUTHORIZED' then raise; end if; end;
end $t$;
select set_config('request.jwt.claim.sub','',true),set_config('request.jwt.claim','',true),set_config('request.jwt.claims','{"sub":"2b3cfa3d-c419-4af4-9a7a-f09bcbce7001","session_id":"2b3cfa3d-c419-4af4-9a7a-f09bcbce7011"}',true);
insert into public.mva_saves(user_id,payload) values(auth.uid(),'{"synthetic":"A"}');
select set_config('request.jwt.claim.sub','',true),set_config('request.jwt.claim','',true),set_config('request.jwt.claims','{"sub":"2b3cfa3d-c419-4af4-9a7a-f09bcbce7001","session_id":"2b3cfa3d-c419-4af4-9a7a-f09bcbce7012"}',true);
do $t$ begin
begin perform public.mva_activate_groups_review('{"synthetic":"A"}','{}'); raise exception 'wrong session success'; exception when insufficient_privilege then if sqlerrm<>'MVA_TRANSITION_UNAUTHORIZED' then raise; end if; end;
end $t$;
select set_config('request.jwt.claim.sub','',true),set_config('request.jwt.claim','',true),set_config('request.jwt.claims','{"sub":"2b3cfa3d-c419-4af4-9a7a-f09bcbce7001","session_id":"2b3cfa3d-c419-4af4-9a7a-f09bcbce7011"}',true);
do $t$
declare groups jsonb; p jsonb:='{"v":1,"algorithm":"A256GCM","revision":1,"iv":"fixture","ciphertext":"fixture"}'::jsonb; baseline jsonb:='{"synthetic":"A"}';
begin
select jsonb_object_agg(t,p) into groups from unnest(array['entries','devices','strains','photos','game','controlledVaping','settings']) t;
begin perform public.mva_activate_groups_review(baseline,groups-'photos'); raise exception 'incomplete accepted'; exception when raise_exception then if sqlerrm<>'MVA_TRANSITION_INVALID_GROUPS' then raise; end if; end;
begin perform public.mva_activate_groups_review(baseline,jsonb_set(groups,'{entries,revision}','2')); raise exception 'invalid revision accepted'; exception when raise_exception then if sqlerrm<>'MVA_TRANSITION_INVALID_GROUPS' then raise; end if; end;
begin perform public.mva_activate_groups_review('{}',groups); raise exception 'bad baseline accepted'; exception when raise_exception then if sqlerrm<>'MVA_LEGACY_BASELINE_CONFLICT' then raise; end if; end;
perform set_config('mva_fixture.inject_failure','yes',true);
begin perform public.mva_activate_groups_review(baseline,groups); raise exception 'injected failure missed'; exception when raise_exception then if sqlerrm<>'MVA_FIXTURE_FAILURE' then raise; end if; end;
if exists(select 1 from public.mva_data where user_id=auth.uid()) then raise exception 'partial groups retained'; end if;
perform set_config('mva_fixture.inject_failure','no',true);
if not public.mva_activate_groups_review(baseline,groups) then raise exception 'activation failure'; end if;
if (select count(*) from public.mva_data where user_id=auth.uid() and revision=1)<>7 then raise exception 'missing group'; end if;
if (select payload from public.mva_saves where user_id=auth.uid()) is distinct from baseline then raise exception 'baseline mutated'; end if;
begin update public.mva_saves set payload='{}' where user_id=auth.uid(); raise exception 'old writer success'; exception when raise_exception then if sqlerrm<>'MVA_CLOUD_WRITE_MODE_BLOCKED' then raise; end if; end;
begin perform public.mva_activate_groups_review(baseline,groups); raise exception 'double activation'; exception when raise_exception then if sqlerrm<>'MVA_TRANSITION_WRONG_MODE' then raise; end if; end;
end $t$;
reset role;
do $t$ begin
if (select public.mva_cloud_write_mode(raw_app_meta_data) from auth.users where id='2b3cfa3d-c419-4af4-9a7a-f09bcbce7001') is distinct from 'groups' or (select public.mva_cloud_write_mode(raw_app_meta_data) from auth.users where id='2b3cfa3d-c419-4af4-9a7a-f09bcbce7002') is distinct from 'legacy' then raise exception 'mode mismatch'; end if;
if (select payload from public.mva_saves where user_id='2b3cfa3d-c419-4af4-9a7a-f09bcbce7002') is distinct from '{"synthetic":"B"}'::jsonb or exists(select 1 from public.mva_data where user_id='2b3cfa3d-c419-4af4-9a7a-f09bcbce7002') then raise exception 'other user modified'; end if;
if has_function_privilege('anon','public.mva_activate_groups_review(jsonb,jsonb)','execute') or has_function_privilege('service_role','public.mva_activate_groups_review(jsonb,jsonb)','execute') then raise exception 'unwanted RPC grant'; end if;
end $t$;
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
create function mva_cloud_transition_review.inject_restore_failure() returns trigger language plpgsql set search_path='' as $t$
begin
 if new.user_id='2b3cfa3d-c419-4af4-9a7a-f09bcbce7001' and current_setting('mva_fixture.inject_restore_failure',true)='yes' then raise exception 'MVA_FIXTURE_RESTORE_FAILURE'; end if;
 return new;
end $t$;
create trigger zz_mva_fixture_restore_failure before update on public.mva_saves for each row execute function mva_cloud_transition_review.inject_restore_failure();
revoke all on function mva_cloud_transition_review.inject_restore_failure() from public, anon, authenticated, service_role;
set local role authenticated;
select set_config('request.jwt.claim.sub','',true),set_config('request.jwt.claim','',true),set_config('request.jwt.claims','{"sub":"2b3cfa3d-c419-4af4-9a7a-f09bcbce7002","session_id":"2b3cfa3d-c419-4af4-9a7a-f09bcbce7012"}',true);
do $t$ begin
begin perform public.mva_restore_groups_review('{}','{}','{}','{}'); raise exception 'unauthorized success'; exception when insufficient_privilege then if sqlerrm<>'MVA_TRANSITION_UNAUTHORIZED' then raise; end if; end;
end $t$;
select set_config('request.jwt.claim.sub','',true),set_config('request.jwt.claim','',true),set_config('request.jwt.claims','{"sub":"2b3cfa3d-c419-4af4-9a7a-f09bcbce7001","session_id":"2b3cfa3d-c419-4af4-9a7a-f09bcbce7012"}',true);
do $t$ begin
begin perform public.mva_restore_groups_review('{}','{}','{}','{}'); raise exception 'foreign session success'; exception when insufficient_privilege then if sqlerrm<>'MVA_TRANSITION_UNAUTHORIZED' then raise; end if; end;
end $t$;
select set_config('request.jwt.claim.sub','',true),set_config('request.jwt.claim','',true),set_config('request.jwt.claims','{"sub":"2b3cfa3d-c419-4af4-9a7a-f09bcbce7001","session_id":"2b3cfa3d-c419-4af4-9a7a-f09bcbce7011"}',true);
do $t$
declare revs jsonb; groups jsonb; baseline jsonb:='{"synthetic":"A"}'; restored jsonb:='{"v":1,"salt":"fixture","iv":"fixture","ciphertext":"restored"}'; original_entries jsonb;
begin
select jsonb_object_agg(data_type,revision),jsonb_object_agg(data_type,payload) into revs,groups from public.mva_data where user_id=auth.uid();
original_entries:=groups->'entries';
begin perform public.mva_restore_groups_review(restored-'v',revs,baseline,groups); raise exception 'missing version accepted'; exception when raise_exception then if sqlerrm<>'MVA_TRANSITION_INVALID_LEGACY_PAYLOAD' then raise; end if; end;
begin perform public.mva_restore_groups_review('{"v":2,"iv":"fixture","ciphertext":"x"}',revs,baseline,groups); raise exception 'bad envelope accepted'; exception when raise_exception then if sqlerrm<>'MVA_TRANSITION_INVALID_LEGACY_PAYLOAD' then raise; end if; end;
begin perform public.mva_restore_groups_review(restored,revs-'photos',baseline,groups); raise exception 'missing revisions accepted'; exception when raise_exception then if sqlerrm<>'MVA_TRANSITION_INVALID_GROUPS' then raise; end if; end;
begin perform public.mva_restore_groups_review(restored,jsonb_set(revs,'{entries}','2'),baseline,groups); raise exception 'revision conflict missed'; exception when raise_exception then if sqlerrm<>'MVA_ROLLBACK_REVISION_CONFLICT' then raise; end if; end;
update public.mva_data set payload=jsonb_set(payload,'{ciphertext}','"changed-without-revision"') where user_id=auth.uid() and data_type='entries';
if (select revision from public.mva_data where user_id=auth.uid() and data_type='entries')<>1 then raise exception 'same revision fixture failed'; end if;
begin perform public.mva_restore_groups_review(restored,revs,baseline,groups); raise exception 'ciphertext conflict missed'; exception when raise_exception then if sqlerrm<>'MVA_ROLLBACK_GROUP_PAYLOAD_CONFLICT' then raise; end if; end;
update public.mva_data set payload=original_entries where user_id=auth.uid() and data_type='entries';
begin perform public.mva_restore_groups_review(restored,revs,'{}',groups); raise exception 'baseline conflict missed'; exception when raise_exception then if sqlerrm<>'MVA_LEGACY_BASELINE_CONFLICT' then raise; end if; end;
perform set_config('mva_fixture.inject_restore_failure','yes',true);
begin perform public.mva_restore_groups_review(restored,revs,baseline,groups); raise exception 'injected restore failure missed'; exception when raise_exception then if sqlerrm<>'MVA_FIXTURE_RESTORE_FAILURE' then raise; end if; end;
if (select payload from public.mva_saves where user_id=auth.uid()) is distinct from baseline then raise exception 'partial snapshot'; end if;
begin update public.mva_saves set payload='{}' where user_id=auth.uid(); raise exception 'legacy writer unexpectedly open'; exception when raise_exception then if sqlerrm<>'MVA_CLOUD_WRITE_MODE_BLOCKED' then raise; end if; end;
perform set_config('mva_fixture.inject_restore_failure','no',true);
if not public.mva_restore_groups_review(restored,revs,baseline,groups) then raise exception 'restore failed'; end if;
if (select payload from public.mva_saves where user_id=auth.uid()) is distinct from restored then raise exception 'restored snapshot missing'; end if;
if (select jsonb_object_agg(data_type,payload) from public.mva_data where user_id=auth.uid()) is distinct from groups or (select jsonb_object_agg(data_type,revision) from public.mva_data where user_id=auth.uid()) is distinct from revs then raise exception 'stored groups modified'; end if;
begin update public.mva_data set revision=2 where user_id=auth.uid() and data_type='entries'; raise exception 'old grouped writer allowed'; exception when raise_exception then if sqlerrm<>'MVA_CLOUD_WRITE_MODE_BLOCKED' then raise; end if; end;
begin perform public.mva_restore_groups_review(restored,revs,baseline,groups); raise exception 'repeat restore allowed'; exception when raise_exception then if sqlerrm<>'MVA_TRANSITION_WRONG_MODE' then raise; end if; end;
begin perform public.mva_activate_groups_review(restored,groups); raise exception 'blind reactivation allowed'; exception when raise_exception then if sqlerrm<>'MVA_TRANSITION_GROUPS_EXIST' then raise; end if; end;
end $t$;
reset role;
do $t$ begin
if (select public.mva_cloud_write_mode(raw_app_meta_data) from auth.users where id='2b3cfa3d-c419-4af4-9a7a-f09bcbce7001') is distinct from 'legacy' then raise exception 'wrong restored mode'; end if;
if (select payload from public.mva_saves where user_id='2b3cfa3d-c419-4af4-9a7a-f09bcbce7002') is distinct from '{"synthetic":"B"}'::jsonb or exists(select 1 from public.mva_data where user_id='2b3cfa3d-c419-4af4-9a7a-f09bcbce7002') then raise exception 'other user modified'; end if;
if has_function_privilege('anon','public.mva_restore_groups_review(jsonb,jsonb,jsonb,jsonb)','execute') or has_function_privilege('service_role','public.mva_restore_groups_review(jsonb,jsonb,jsonb,jsonb)','execute') then raise exception 'unwanted RPC grant'; end if;
end $t$;
select 'PASS: activation and rollback; authorization, invalid payload, revision/ciphertext/baseline conflicts, injected rollback, restored snapshot, seven retained groups, old writer blocked, repeats blocked, other account intact, grants' as outcome;
rollback;
