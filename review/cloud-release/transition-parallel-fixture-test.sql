-- REVIEW / ISOLATED TEST ONLY; run each section as a separate SQL invocation.
-- Synthetic private tables, no actual auth.users/auth.sessions or public cloud table writes.
-- The staging membership check uses fixture metadata; real RLS/auth integration is tested separately.
-- Ensure schema name and worker job names are absent before setup. Never run on production.
-- SECTION 1: SETUP
begin;
create schema mva_transition_parallel_2321;
revoke all on schema mva_transition_parallel_2321 from public, anon, authenticated, service_role;
create table mva_transition_parallel_2321.users(id uuid primary key,raw_app_meta_data jsonb not null);
create table mva_transition_parallel_2321.sessions(id uuid primary key,user_id uuid not null references mva_transition_parallel_2321.users on delete cascade,not_after timestamptz);
create table mva_transition_parallel_2321.mva_saves(user_id uuid primary key references mva_transition_parallel_2321.users on delete cascade,payload jsonb not null,updated_at timestamptz not null default now());
create table mva_transition_parallel_2321.mva_data(user_id uuid references mva_transition_parallel_2321.users on delete cascade,data_type text,payload jsonb not null,revision bigint not null,updated_at timestamptz default now(),primary key(user_id,data_type));
create table mva_transition_parallel_2321.observations(phase text primary key,pid integer,transition_error text,writer_error text);
create function mva_transition_parallel_2321.staging_member() returns boolean language sql stable set search_path='' as $f$ select exists(select 1 from mva_transition_parallel_2321.users where id=auth.uid() and raw_app_meta_data->'mva_community_staging'='true'::jsonb) $f$;
create or replace function mva_transition_parallel_2321.mva_cloud_write_mode(p_meta jsonb)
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
create or replace function mva_transition_parallel_2321.mva_guard_cloud_write()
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
    select u.raw_app_meta_data into meta from mva_transition_parallel_2321.users u where u.id=owner_id for share nowait;
  exception when lock_not_available then
    raise exception using errcode='55P03', message='MVA_CLOUD_TRANSITION_BUSY';
  end;
  if not found then
    -- ON DELETE CASCADE: parent is already absent. FK prevents orphan rows from being created.
    -- Allow deletion only; never allow insert/update with missing account.
    if tg_op='DELETE' then return old; end if;
    raise exception using errcode='P0001', message='MVA_CLOUD_ACCOUNT_MISSING';
  end if;
  if mva_transition_parallel_2321.mva_cloud_write_mode(meta) is distinct from expected_mode then
    raise exception using errcode='P0001', message='MVA_CLOUD_WRITE_MODE_BLOCKED';
  end if;
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$guard$;
revoke all on function mva_transition_parallel_2321.mva_cloud_write_mode(jsonb) from public, anon, authenticated;
revoke all on function mva_transition_parallel_2321.mva_guard_cloud_write() from public, anon, authenticated;
drop trigger if exists mva_guard_legacy_save on mva_transition_parallel_2321.mva_saves;
create trigger mva_guard_legacy_save before insert or update or delete on mva_transition_parallel_2321.mva_saves
for each row execute function mva_transition_parallel_2321.mva_guard_cloud_write('legacy');
drop trigger if exists mva_guard_data_runtime on mva_transition_parallel_2321.mva_data;
create trigger mva_guard_data_runtime before insert or update or delete on mva_transition_parallel_2321.mva_data
for each row execute function mva_transition_parallel_2321.mva_guard_cloud_write('groups');
create function mva_transition_parallel_2321.activate(p_expected_legacy jsonb,p_groups jsonb)
returns boolean language plpgsql security definer set search_path='' as $f$
declare
  u uuid:=auth.uid(); sid uuid; meta jsonb; actual jsonb; k text; p jsonb;
  keys constant text[]:=array['controlledVaping','devices','entries','game','photos','settings','strains'];
begin
  if u is null or not coalesce(pg_catalog.pg_input_is_valid(auth.jwt()->>'session_id','uuid'),false) then
    raise exception using errcode='42501',message='MVA_TRANSITION_UNAUTHORIZED';
  end if;
  sid:=(auth.jwt()->>'session_id')::uuid;
  select raw_app_meta_data into meta from mva_transition_parallel_2321.users where id=u for update nowait;
  if not found or meta->'mva_cloud_transition_allowed' is distinct from 'true'::jsonb
     or not exists(select 1 from mva_transition_parallel_2321.sessions s where s.id=sid and s.user_id=u and (s.not_after is null or s.not_after>now()))
     or not mva_transition_parallel_2321.staging_member() then
    raise exception using errcode='42501',message='MVA_TRANSITION_UNAUTHORIZED';
  end if;
  if mva_transition_parallel_2321.mva_cloud_write_mode(meta) is distinct from 'legacy' then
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
  select payload into actual from mva_transition_parallel_2321.mva_saves where user_id=u for update nowait;
  if not found or actual is distinct from p_expected_legacy then raise exception 'MVA_LEGACY_BASELINE_CONFLICT'; end if;
  if exists(select 1 from mva_transition_parallel_2321.mva_data where user_id=u) then raise exception 'MVA_TRANSITION_GROUPS_EXIST'; end if;
  update mva_transition_parallel_2321.users set raw_app_meta_data=meta||'{"mva_preview_runtime":true,"mva_legacy_writes_blocked":true}'::jsonb where id=u;
  foreach k in array keys loop
    insert into mva_transition_parallel_2321.mva_data(user_id,data_type,payload,revision) values(u,k,p_groups->k,1);
  end loop;
  return true;
exception when lock_not_available then
  raise exception using errcode='55P03',message='MVA_CLOUD_TRANSITION_BUSY';
end;
$f$;

create function mva_transition_parallel_2321.restore(p_payload jsonb,p_expected_revisions jsonb,p_expected_legacy jsonb,p_expected_groups jsonb)
returns boolean language plpgsql security definer set search_path='' as $f$
declare
  u uuid:=auth.uid(); sid uuid; meta jsonb; actual jsonb; revisions jsonb; groups_actual jsonb; n integer;
  keys constant text[]:=array['controlledVaping','devices','entries','game','photos','settings','strains'];
begin
  if u is null or not coalesce(pg_catalog.pg_input_is_valid(auth.jwt()->>'session_id','uuid'),false) then
    raise exception using errcode='42501',message='MVA_TRANSITION_UNAUTHORIZED';
  end if;
  sid:=(auth.jwt()->>'session_id')::uuid;
  select raw_app_meta_data into meta from mva_transition_parallel_2321.users where id=u for update nowait;
  if not found or meta->'mva_cloud_transition_allowed' is distinct from 'true'::jsonb
     or not exists(select 1 from mva_transition_parallel_2321.sessions s where s.id=sid and s.user_id=u and (s.not_after is null or s.not_after>now()))
     or not mva_transition_parallel_2321.staging_member() then
    raise exception using errcode='42501',message='MVA_TRANSITION_UNAUTHORIZED';
  end if;
  if mva_transition_parallel_2321.mva_cloud_write_mode(meta) is distinct from 'groups' then raise exception 'MVA_TRANSITION_WRONG_MODE'; end if;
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
  perform 1 from mva_transition_parallel_2321.mva_data where user_id=u order by data_type collate "C" for update nowait;
  select count(*), jsonb_object_agg(data_type,revision), jsonb_object_agg(data_type,payload)
    into n,revisions,groups_actual from mva_transition_parallel_2321.mva_data where user_id=u;
  if n<>7 or revisions is distinct from p_expected_revisions then raise exception 'MVA_ROLLBACK_REVISION_CONFLICT'; end if;
  -- Protect against direct DML changing ciphertext without incrementing revision.
  if groups_actual is distinct from p_expected_groups then raise exception 'MVA_ROLLBACK_GROUP_PAYLOAD_CONFLICT'; end if;
  select payload into actual from mva_transition_parallel_2321.mva_saves where user_id=u for update nowait;
  if not found or actual is distinct from p_expected_legacy then raise exception 'MVA_LEGACY_BASELINE_CONFLICT'; end if;
  update mva_transition_parallel_2321.users set raw_app_meta_data=meta-'mva_preview_runtime'-'mva_legacy_writes_blocked' where id=u;
  update mva_transition_parallel_2321.mva_saves set payload=p_payload,updated_at=now() where user_id=u;
  if not found then raise exception 'MVA_LEGACY_BASELINE_CONFLICT'; end if;
  return true;
exception when lock_not_available then
  raise exception using errcode='55P03',message='MVA_CLOUD_TRANSITION_BUSY';
end;
$f$;

revoke all on all functions in schema mva_transition_parallel_2321 from public, anon, authenticated, service_role;
insert into mva_transition_parallel_2321.users values('a95d26d3-11da-4a56-847a-c488c4aa2321','{"mva_community_staging":true,"mva_cloud_transition_allowed":true}');
insert into mva_transition_parallel_2321.sessions values('a95d26d3-11da-4a56-847a-c488c4aa2322','a95d26d3-11da-4a56-847a-c488c4aa2321',now()+interval '1 hour');
insert into mva_transition_parallel_2321.mva_saves(user_id,payload) values('a95d26d3-11da-4a56-847a-c488c4aa2321','{"synthetic":"baseline"}');
create function mva_transition_parallel_2321.claims() returns void language plpgsql set search_path='' as $f$ begin perform set_config('request.jwt.claim.sub','',true); perform set_config('request.jwt.claim','',true); perform set_config('request.jwt.claims','{"sub":"a95d26d3-11da-4a56-847a-c488c4aa2321","session_id":"a95d26d3-11da-4a56-847a-c488c4aa2322"}',true); end $f$;
create function mva_transition_parallel_2321.fixture_groups() returns jsonb language sql immutable set search_path='' as $f$ select jsonb_object_agg(t,jsonb_build_object('v',1,'algorithm','A256GCM','revision',1,'iv','fixture','ciphertext','fixture-'||t)) from unnest(array['entries','devices','strains','photos','game','controlledVaping','settings']) t $f$;
create function mva_transition_parallel_2321.fixture_revisions() returns jsonb language sql immutable set search_path='' as $f$ select jsonb_object_agg(t,1) from unnest(array['entries','devices','strains','photos','game','controlledVaping','settings']) t $f$;
create function mva_transition_parallel_2321.worker(phase text) returns text language plpgsql set search_path='' as $f$
declare e1 text; e2 text;
begin
 if pg_try_advisory_xact_lock(2321,7001) then return 'waiting'; end if;
 perform mva_transition_parallel_2321.claims();
 begin
   if phase='activate' then perform mva_transition_parallel_2321.activate('{"synthetic":"baseline"}',mva_transition_parallel_2321.fixture_groups());
   else perform mva_transition_parallel_2321.restore('{"v":1,"salt":"fixture","iv":"fixture","ciphertext":"restored"}',mva_transition_parallel_2321.fixture_revisions(),'{"synthetic":"baseline"}',mva_transition_parallel_2321.fixture_groups()); end if;
   raise exception 'unexpected transition success';
 exception when lock_not_available then get stacked diagnostics e1=message_text; if e1<>'MVA_CLOUD_TRANSITION_BUSY' then raise; end if;
 end;
 begin
   if phase='activate' then update mva_transition_parallel_2321.mva_saves set payload='{"synthetic":"B"}' where user_id='a95d26d3-11da-4a56-847a-c488c4aa2321';
   else update mva_transition_parallel_2321.mva_data set revision=2 where user_id='a95d26d3-11da-4a56-847a-c488c4aa2321' and data_type='entries'; end if;
   raise exception 'unexpected writer success';
 exception when lock_not_available then get stacked diagnostics e2=message_text; if e2<>'MVA_CLOUD_TRANSITION_BUSY' then raise; end if;
 end;
 insert into mva_transition_parallel_2321.observations values(phase,pg_backend_pid(),e1,e2);
 perform cron.unschedule('mva_transition_parallel_2321_'||phase);
 return 'passed';
end $f$;
revoke all on all functions in schema mva_transition_parallel_2321 from public, anon, authenticated, service_role;
commit;
-- SECTION 2: schedule activation worker (run separately)
select cron.schedule('mva_transition_parallel_2321_activate','1 second','set statement_timeout=''10s''; select mva_transition_parallel_2321.worker(''activate'')');
-- SECTION 3: activation A (run promptly after scheduling)
begin;
do $t$
declare deadline timestamptz:=clock_timestamp()+interval '8 seconds'; bpid integer;
begin
 perform mva_transition_parallel_2321.claims();
 perform 1 from mva_transition_parallel_2321.users where id='a95d26d3-11da-4a56-847a-c488c4aa2321' for update;
 perform pg_advisory_xact_lock(2321,7001);
 loop
   select pid into bpid from mva_transition_parallel_2321.observations where phase='activate';
   exit when bpid is not null;
   if clock_timestamp()>deadline then raise exception 'worker not observed'; end if;
   perform pg_sleep(0.1);
 end loop;
 if bpid=pg_backend_pid() then raise exception 'not distinct sessions'; end if;
 if not mva_transition_parallel_2321.activate('{"synthetic":"baseline"}',mva_transition_parallel_2321.fixture_groups()) then raise exception 'activation failed'; end if;
 insert into mva_transition_parallel_2321.observations values('activate-A',pg_backend_pid(),null,null);
end $t$;
commit;
-- SECTION 4: separate read-back before next phase
select * from mva_transition_parallel_2321.observations order by phase;
select mva_transition_parallel_2321.mva_cloud_write_mode(raw_app_meta_data) from mva_transition_parallel_2321.users;
select count(*) from mva_transition_parallel_2321.mva_data where revision=1;
select payload from mva_transition_parallel_2321.mva_saves;
-- SECTION 5: schedule restoration worker (run separately)
select cron.schedule('mva_transition_parallel_2321_restore','1 second','set statement_timeout=''10s''; select mva_transition_parallel_2321.worker(''restore'')');
-- SECTION 6: restoration A (run promptly after scheduling)
begin;
do $t$
declare deadline timestamptz:=clock_timestamp()+interval '8 seconds'; bpid integer;
begin
 perform mva_transition_parallel_2321.claims();
 perform 1 from mva_transition_parallel_2321.users where id='a95d26d3-11da-4a56-847a-c488c4aa2321' for update;
 perform pg_advisory_xact_lock(2321,7001);
 loop
   select pid into bpid from mva_transition_parallel_2321.observations where phase='restore';
   exit when bpid is not null;
   if clock_timestamp()>deadline then raise exception 'worker not observed'; end if;
   perform pg_sleep(0.1);
 end loop;
 if bpid=pg_backend_pid() then raise exception 'not distinct sessions'; end if;
 if not mva_transition_parallel_2321.restore('{"v":1,"salt":"fixture","iv":"fixture","ciphertext":"restored"}',mva_transition_parallel_2321.fixture_revisions(),'{"synthetic":"baseline"}',mva_transition_parallel_2321.fixture_groups()) then raise exception 'restoration failed'; end if;
 insert into mva_transition_parallel_2321.observations values('restore-A',pg_backend_pid(),null,null);
end $t$;
commit;
-- SECTION 7: read-back 
select * from mva_transition_parallel_2321.observations order by phase;
select mva_transition_parallel_2321.mva_cloud_write_mode(raw_app_meta_data) from mva_transition_parallel_2321.users;
select count(*), jsonb_object_agg(data_type,payload)=mva_transition_parallel_2321.fixture_groups() as payloads_unchanged from mva_transition_parallel_2321.mva_data where revision=1;
select payload from mva_transition_parallel_2321.mva_saves;
-- SECTION 8: cleanup (also run after any failure; unschedule only these jobs if still present)
select cron.unschedule(jobid) from cron.job where jobname in ('mva_transition_parallel_2321_activate','mva_transition_parallel_2321_restore');
begin;
drop table mva_transition_parallel_2321.observations, mva_transition_parallel_2321.mva_data, mva_transition_parallel_2321.mva_saves, mva_transition_parallel_2321.sessions, mva_transition_parallel_2321.users;
drop function mva_transition_parallel_2321.worker(text), mva_transition_parallel_2321.fixture_groups(), mva_transition_parallel_2321.fixture_revisions(), mva_transition_parallel_2321.claims(), mva_transition_parallel_2321.restore(jsonb,jsonb,jsonb,jsonb), mva_transition_parallel_2321.activate(jsonb,jsonb), mva_transition_parallel_2321.mva_guard_cloud_write(), mva_transition_parallel_2321.mva_cloud_write_mode(jsonb), mva_transition_parallel_2321.staging_member();
drop schema mva_transition_parallel_2321;
commit;
select to_regnamespace('mva_transition_parallel_2321') is null as removed,(select count(*) from cron.job where jobname in ('mva_transition_parallel_2321_activate','mva_transition_parallel_2321_restore')) as test_jobs_left;
