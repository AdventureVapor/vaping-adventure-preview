-- Proof of transaction ordering using synthetic data only. No actual RPC, user, RLS or media operations.
begin;
create temp table mva_gate_test_users(id uuid primary key, raw_app_meta_data jsonb) on commit drop;
create temp table mva_gate_test_legacy(user_id uuid primary key, payload jsonb) on commit drop;
create temp table mva_gate_test_groups(user_id uuid, data_type text, revision bigint, payload jsonb, primary key(user_id,data_type)) on commit drop;
create or replace function pg_temp.mva_cloud_write_mode(p_meta jsonb)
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
create or replace function pg_temp.mva_guard_cloud_write()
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
  select u.raw_app_meta_data into meta from pg_temp.mva_gate_test_users u where u.id=owner_id for share;
  if not found then raise exception using errcode='P0001', message='MVA_CLOUD_ACCOUNT_MISSING'; end if;
  if pg_temp.mva_cloud_write_mode(meta) is distinct from expected_mode then
    raise exception using errcode='P0001', message='MVA_CLOUD_WRITE_MODE_BLOCKED';
  end if;
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$guard$;

create trigger legacy_guard before insert or update or delete on mva_gate_test_legacy for each row execute function pg_temp.mva_guard_cloud_write('legacy');
create trigger group_guard before insert or update or delete on mva_gate_test_groups for each row execute function pg_temp.mva_guard_cloud_write('groups');
create function pg_temp.mva_sim_activate(p_user uuid, expected_payload jsonb, fail_after integer default 0)
returns void language plpgsql set search_path='' as $f$
declare m jsonb; actual_payload jsonb; k text; n integer:=0;
begin
  select raw_app_meta_data into m from pg_temp.mva_gate_test_users where id=p_user for update;
  if not found or pg_temp.mva_cloud_write_mode(m)<>'legacy' then raise exception 'wrong_mode'; end if;
  select payload into actual_payload from pg_temp.mva_gate_test_legacy where user_id=p_user for update;
  if not found or actual_payload is distinct from expected_payload then raise exception 'baseline_conflict'; end if;
  if exists(select 1 from pg_temp.mva_gate_test_groups where user_id=p_user) then raise exception 'groups_exist'; end if;
  update pg_temp.mva_gate_test_users set raw_app_meta_data=m||'{"mva_preview_runtime":true,"mva_legacy_writes_blocked":true}'::jsonb where id=p_user;
  foreach k in array array['entries','devices','strains','photos','game','controlledVaping','settings'] loop
    n:=n+1;
    insert into pg_temp.mva_gate_test_groups values(p_user,k,1,jsonb_build_object('synthetic',k));
    if fail_after=n then raise exception 'injected_activation_failure'; end if;
  end loop;
end;
$f$;
create function pg_temp.mva_sim_restore(p_user uuid, expected_revisions jsonb, expected_payload jsonb, restored jsonb, fail_after_switch boolean default false)
returns void language plpgsql set search_path='' as $f$
declare m jsonb; actual_payload jsonb; actual_revisions jsonb; n integer;
begin
  select raw_app_meta_data into m from pg_temp.mva_gate_test_users where id=p_user for update;
  if not found or pg_temp.mva_cloud_write_mode(m)<>'groups' then raise exception 'wrong_mode'; end if;
  perform 1 from pg_temp.mva_gate_test_groups where user_id=p_user order by data_type for update;
  select count(*), jsonb_object_agg(data_type,revision) into n,actual_revisions from pg_temp.mva_gate_test_groups where user_id=p_user;
  if n<>7 or actual_revisions is distinct from expected_revisions then raise exception 'revision_conflict'; end if;
  select payload into actual_payload from pg_temp.mva_gate_test_legacy where user_id=p_user for update;
  if not found or actual_payload is distinct from expected_payload then raise exception 'baseline_conflict'; end if;
  update pg_temp.mva_gate_test_users set raw_app_meta_data=m-'mva_preview_runtime'-'mva_legacy_writes_blocked' where id=p_user;
  if fail_after_switch then raise exception 'injected_restore_failure'; end if;
  update pg_temp.mva_gate_test_legacy set payload=restored where user_id=p_user;
end;
$f$;
create temp table mva_transition_results(label text primary key) on commit drop;
do $test$
declare u uuid:=md5('synthetic-transition')::uuid; p jsonb:='{"synthetic":"baseline"}'; restored jsonb:='{"synthetic":"restored"}'; revisions jsonb;
begin
  insert into pg_temp.mva_gate_test_users values(u,'{}');
  insert into pg_temp.mva_gate_test_legacy values(u,p);
  begin perform pg_temp.mva_sim_activate(u,'{}'); raise exception 'unexpected'; exception when raise_exception then if sqlerrm<>'baseline_conflict' then raise; end if; end;
  if exists(select 1 from pg_temp.mva_gate_test_groups where user_id=u) or (select raw_app_meta_data from pg_temp.mva_gate_test_users where id=u)<>'{}'::jsonb then raise exception 'baseline failure mutated state'; end if;
  insert into pg_temp.mva_transition_results values ('activation baseline conflict');
  begin perform pg_temp.mva_sim_activate(u,p,3); raise exception 'unexpected'; exception when raise_exception then if sqlerrm<>'injected_activation_failure' then raise; end if; end;
  if exists(select 1 from pg_temp.mva_gate_test_groups where user_id=u) or (select raw_app_meta_data from pg_temp.mva_gate_test_users where id=u)<>'{}'::jsonb then raise exception 'partial activation survived'; end if;
  insert into pg_temp.mva_transition_results values ('activation failure after three groups');
  perform pg_temp.mva_sim_activate(u,p);
  select jsonb_object_agg(data_type,revision) into revisions from pg_temp.mva_gate_test_groups where user_id=u;
  if (select count(*) from pg_temp.mva_gate_test_groups where user_id=u)<>7 or (select pg_temp.mva_cloud_write_mode(raw_app_meta_data) from pg_temp.mva_gate_test_users where id=u)<>'groups' then raise exception 'activation incomplete'; end if;
  insert into pg_temp.mva_transition_results values ('successful activation all seven groups');
  begin update pg_temp.mva_gate_test_legacy set payload='{}' where user_id=u; raise exception 'unexpected'; exception when raise_exception then if sqlerrm<>'MVA_CLOUD_WRITE_MODE_BLOCKED' then raise; end if; end;
  insert into pg_temp.mva_transition_results values ('old legacy writer after activation blocked');
  begin perform pg_temp.mva_sim_restore(u,'{}',p,restored); raise exception 'unexpected'; exception when raise_exception then if sqlerrm<>'revision_conflict' then raise; end if; end;
  if (select pg_temp.mva_cloud_write_mode(raw_app_meta_data) from pg_temp.mva_gate_test_users where id=u)<>'groups' then raise exception 'revision conflict switched mode'; end if;
  insert into pg_temp.mva_transition_results values ('restore revision conflict');
  begin perform pg_temp.mva_sim_restore(u,revisions,p,restored,true); raise exception 'unexpected'; exception when raise_exception then if sqlerrm<>'injected_restore_failure' then raise; end if; end;
  if (select pg_temp.mva_cloud_write_mode(raw_app_meta_data) from pg_temp.mva_gate_test_users where id=u)<>'groups' or (select payload from pg_temp.mva_gate_test_legacy where user_id=u)<>p then raise exception 'failed restoration changed state'; end if;
  insert into pg_temp.mva_transition_results values ('restore failure after switch rolled back');
  perform pg_temp.mva_sim_restore(u,revisions,p,restored);
  if (select pg_temp.mva_cloud_write_mode(raw_app_meta_data) from pg_temp.mva_gate_test_users where id=u)<>'legacy' or (select payload from pg_temp.mva_gate_test_legacy where user_id=u)<>restored or (select count(*) from pg_temp.mva_gate_test_groups where user_id=u)<>7 then raise exception 'restore inconsistent'; end if;
  insert into pg_temp.mva_transition_results values ('successful restore retains seven groups');
  begin update pg_temp.mva_gate_test_groups set revision=2 where user_id=u and data_type='entries'; raise exception 'unexpected'; exception when raise_exception then if sqlerrm<>'MVA_CLOUD_WRITE_MODE_BLOCKED' then raise; end if; end;
  insert into pg_temp.mva_transition_results values ('old grouped writer after restore blocked');
  begin perform pg_temp.mva_sim_activate(u,restored); raise exception 'unexpected'; exception when raise_exception then if sqlerrm<>'groups_exist' then raise; end if; end;
  insert into pg_temp.mva_transition_results values ('retained groups prevent blind reactivation');
end;
$test$;
select * from pg_temp.mva_transition_results order by label;
rollback;
