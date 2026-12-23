-- Temporary fixtures only. No auth.users or public table reads/writes. Rollback at end.
begin;
create temp table mva_gate_test_users(id uuid primary key, raw_app_meta_data jsonb) on commit drop;
create temp table mva_gate_test_legacy(user_id uuid primary key, payload jsonb) on commit drop;
create temp table mva_gate_test_groups(user_id uuid primary key, payload jsonb) on commit drop;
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
create trigger mva_gate_test_legacy_trigger before insert or update or delete on mva_gate_test_legacy for each row execute function pg_temp.mva_guard_cloud_write('legacy');
create trigger mva_gate_test_groups_trigger before insert or update or delete on mva_gate_test_groups for each row execute function pg_temp.mva_guard_cloud_write('groups');
create temp table mva_gate_results(label text, cases integer) on commit drop;
do $test$
declare
  vals jsonb[] := array[null::jsonb,'false'::jsonb,'true'::jsonb,'"true"'::jsonb,'null'::jsonb,'1'::jsonb];
  expected text[][] := array[
    ['legacy','legacy','stop','stop','stop','stop'],
    ['legacy','legacy','stop','stop','stop','stop'],
    ['stop','stop','groups','stop','stop','stop'],
    ['stop','stop','stop','stop','stop','stop'],
    ['stop','stop','stop','stop','stop','stop'],
    ['stop','stop','stop','stop','stop','stop']];
  i integer; j integer; k integer; n integer := 0;
  m jsonb; uid uuid; ok boolean; wanted text; target text;
begin
  for i in 1..6 loop for j in 1..6 loop
    m := '{}'::jsonb;
    if vals[i] is not null then m:=m||jsonb_build_object('mva_preview_runtime',vals[i]); end if;
    if vals[j] is not null then m:=m||jsonb_build_object('mva_legacy_writes_blocked',vals[j]); end if;
    wanted:=expected[i][j];
    if pg_temp.mva_cloud_write_mode(m) is distinct from wanted then raise exception 'matrix mismatch %, %',i,j; end if;
    uid:=md5(i::text||':'||j::text)::uuid;
    insert into pg_temp.mva_gate_test_users values(uid,m);
    for k in 1..2 loop
      target:=case when k=1 then 'legacy' else 'groups' end;
      ok:=false;
      begin
        if k=1 then insert into pg_temp.mva_gate_test_legacy values(uid,'{}');
        else insert into pg_temp.mva_gate_test_groups values(uid,'{}'); end if;
        ok:=true;
      exception when raise_exception then
        if sqlerrm <> 'MVA_CLOUD_WRITE_MODE_BLOCKED' then raise; end if;
      end;
      if ok is distinct from (wanted=target) then raise exception 'trigger mismatch %, %, %',i,j,k; end if;
      n:=n+1;
    end loop;
  end loop; end loop;
  if (select count(*) from pg_temp.mva_gate_test_legacy)<>4 or (select count(*) from pg_temp.mva_gate_test_groups)<>1 then raise exception 'wrong stored totals'; end if;
  insert into pg_temp.mva_gate_results values ('mode matrix',36),('insert trigger checks',n);
end;
$test$;
do $test$
declare legacy_id uuid:=md5('1:1')::uuid; group_id uuid:=md5('3:3')::uuid; missing_id uuid:=md5('not-a-fixture')::uuid;
begin
  update pg_temp.mva_gate_test_legacy set payload='{"valid":true}' where user_id=legacy_id;
  update pg_temp.mva_gate_test_groups set payload='{"valid":true}' where user_id=group_id;
  begin update pg_temp.mva_gate_test_legacy set user_id=missing_id where user_id=legacy_id; raise exception 'unexpected owner reassignment'; exception when raise_exception then if sqlerrm<>'MVA_CLOUD_OWNER_CHANGE_BLOCKED' then raise; end if; end;
  begin insert into pg_temp.mva_gate_test_groups values(missing_id,'{}'); raise exception 'unexpected missing owner'; exception when raise_exception then if sqlerrm<>'MVA_CLOUD_ACCOUNT_MISSING' then raise; end if; end;
  update pg_temp.mva_gate_test_users set raw_app_meta_data='{"mva_preview_runtime":true,"mva_legacy_writes_blocked":true}' where id=legacy_id;
  update pg_temp.mva_gate_test_users set raw_app_meta_data='{}' where id=group_id;
  begin update pg_temp.mva_gate_test_legacy set payload='{}' where user_id=legacy_id; raise exception 'unexpected legacy update'; exception when raise_exception then if sqlerrm<>'MVA_CLOUD_WRITE_MODE_BLOCKED' then raise; end if; end;
  begin delete from pg_temp.mva_gate_test_legacy where user_id=legacy_id; raise exception 'unexpected legacy delete'; exception when raise_exception then if sqlerrm<>'MVA_CLOUD_WRITE_MODE_BLOCKED' then raise; end if; end;
  begin update pg_temp.mva_gate_test_groups set payload='{}' where user_id=group_id; raise exception 'unexpected grouped update'; exception when raise_exception then if sqlerrm<>'MVA_CLOUD_WRITE_MODE_BLOCKED' then raise; end if; end;
  begin delete from pg_temp.mva_gate_test_groups where user_id=group_id; raise exception 'unexpected grouped delete'; exception when raise_exception then if sqlerrm<>'MVA_CLOUD_WRITE_MODE_BLOCKED' then raise; end if; end;
  if (select payload from pg_temp.mva_gate_test_legacy where user_id=legacy_id) <> '{"valid":true}'::jsonb or (select payload from pg_temp.mva_gate_test_groups where user_id=group_id) <> '{"valid":true}'::jsonb then raise exception 'denied operations changed data'; end if;
  insert into pg_temp.mva_gate_results values ('update/delete/owner checks',8);
end;
$test$;
select * from pg_temp.mva_gate_results order by label;
rollback;
