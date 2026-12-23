-- Test-only schema in a single transaction; no auth.users/session or application table changes.
begin;
create schema mva_release_rls_fixture_20261223;
create table mva_release_rls_fixture_20261223.accounts (id uuid primary key, invited boolean);
create table mva_release_rls_fixture_20261223.sessions (id uuid primary key, user_id uuid not null, not_after timestamptz);
create table mva_release_rls_fixture_20261223.legacy (user_id uuid primary key, payload jsonb);
create table mva_release_rls_fixture_20261223.groups (user_id uuid, data_type text, payload jsonb, primary key(user_id,data_type));
create table mva_release_rls_fixture_20261223.results (label text primary key);
insert into mva_release_rls_fixture_20261223.accounts values
 ('10000000-0000-0000-0000-000000000001',true),('10000000-0000-0000-0000-000000000002',true),('10000000-0000-0000-0000-000000000003',false),('10000000-0000-0000-0000-000000000004',true);
insert into mva_release_rls_fixture_20261223.sessions values
 ('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001',null),
 ('20000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000002',null),
 ('20000000-0000-0000-0000-000000000003','10000000-0000-0000-0000-000000000003',null),
 ('20000000-0000-0000-0000-000000000004','10000000-0000-0000-0000-000000000004',now()-interval '1 day');
insert into mva_release_rls_fixture_20261223.legacy select id,jsonb_build_object('synthetic',id) from mva_release_rls_fixture_20261223.accounts;
insert into mva_release_rls_fixture_20261223.groups select id,'entries',jsonb_build_object('synthetic',id) from mva_release_rls_fixture_20261223.accounts;
create function mva_release_rls_fixture_20261223.invited_session() returns boolean language sql stable security definer set search_path='' as $f$
 select exists (select 1 from mva_release_rls_fixture_20261223.accounts a join mva_release_rls_fixture_20261223.sessions s on s.user_id=a.id where a.id=auth.uid() and a.invited and s.id=case when pg_catalog.pg_input_is_valid(auth.jwt()->>'session_id','uuid') then (auth.jwt()->>'session_id')::uuid else null end and (s.not_after is null or s.not_after>now()))
$f$;
revoke all on function mva_release_rls_fixture_20261223.invited_session() from public,anon,authenticated;
grant execute on function mva_release_rls_fixture_20261223.invited_session() to authenticated;
grant usage on schema mva_release_rls_fixture_20261223 to authenticated,anon;
grant select,insert,update on mva_release_rls_fixture_20261223.legacy to authenticated;
grant select,insert,update,delete on mva_release_rls_fixture_20261223.groups to authenticated;
grant insert on mva_release_rls_fixture_20261223.results to authenticated,anon;
alter table mva_release_rls_fixture_20261223.legacy enable row level security;
alter table mva_release_rls_fixture_20261223.groups enable row level security;
create policy legacy_select on mva_release_rls_fixture_20261223.legacy for select to authenticated using(auth.uid()=user_id);
create policy legacy_insert on mva_release_rls_fixture_20261223.legacy for insert to authenticated with check(auth.uid()=user_id);
create policy legacy_update on mva_release_rls_fixture_20261223.legacy for update to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy legacy_invited on mva_release_rls_fixture_20261223.legacy as restrictive for all to authenticated using((select mva_release_rls_fixture_20261223.invited_session())) with check((select mva_release_rls_fixture_20261223.invited_session()));
create policy groups_select on mva_release_rls_fixture_20261223.groups for select to authenticated using(auth.uid()=user_id);
create policy groups_insert on mva_release_rls_fixture_20261223.groups for insert to authenticated with check(auth.uid()=user_id);
create policy groups_update on mva_release_rls_fixture_20261223.groups for update to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy groups_delete on mva_release_rls_fixture_20261223.groups for delete to authenticated using(auth.uid()=user_id);
create policy groups_invited on mva_release_rls_fixture_20261223.groups as restrictive for all to authenticated using((select mva_release_rls_fixture_20261223.invited_session())) with check((select mva_release_rls_fixture_20261223.invited_session()));
set local role authenticated;
do $test$
declare a uuid:='10000000-0000-0000-0000-000000000001'; b uuid:='10000000-0000-0000-0000-000000000002'; c uuid:='10000000-0000-0000-0000-000000000003'; d uuid:='10000000-0000-0000-0000-000000000004'; n integer; scenario record;
begin
  perform set_config('request.jwt.claim.sub','',true); perform set_config('request.jwt.claim','',true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',a,'session_id','20000000-0000-0000-0000-000000000001')::text,true);
  if auth.uid() is distinct from a then raise exception 'wrong auth identity'; end if;
  if (select count(*) from mva_release_rls_fixture_20261223.legacy)<>1 or (select count(*) from mva_release_rls_fixture_20261223.groups)<>1 then raise exception 'selection isolation'; end if;
  insert into mva_release_rls_fixture_20261223.results values ('own reads only in both stores');
  update mva_release_rls_fixture_20261223.legacy set payload='{"own":true}' where user_id=a; get diagnostics n=row_count; if n<>1 then raise exception 'own legacy update'; end if;
  update mva_release_rls_fixture_20261223.groups set payload='{"own":true}' where user_id=a; get diagnostics n=row_count; if n<>1 then raise exception 'own group update'; end if;
  insert into mva_release_rls_fixture_20261223.results values ('own updates in both stores');
  update mva_release_rls_fixture_20261223.legacy set payload='{}' where user_id=b; get diagnostics n=row_count; if n<>0 then raise exception 'foreign update'; end if;
  update mva_release_rls_fixture_20261223.groups set payload='{}' where user_id=b; get diagnostics n=row_count; if n<>0 then raise exception 'foreign group update'; end if;
  delete from mva_release_rls_fixture_20261223.groups where user_id=b; get diagnostics n=row_count; if n<>0 then raise exception 'foreign delete'; end if;
  insert into mva_release_rls_fixture_20261223.results values ('foreign update/delete affect zero rows');
  begin insert into mva_release_rls_fixture_20261223.groups values(b,'photos','{}'); raise exception 'foreign insert allowed'; exception when insufficient_privilege then null; end;
  begin update mva_release_rls_fixture_20261223.groups set user_id=c where user_id=a; raise exception 'foreign reassignment allowed'; exception when insufficient_privilege then null; end;
  insert into mva_release_rls_fixture_20261223.results values ('foreign insert and reassignment rejected');
  insert into mva_release_rls_fixture_20261223.groups values(a,'photos','{}');
  delete from mva_release_rls_fixture_20261223.groups where user_id=a and data_type='photos'; get diagnostics n=row_count; if n<>1 then raise exception 'own group delete'; end if;
  insert into mva_release_rls_fixture_20261223.results values ('own group insert/delete succeeds');
  begin delete from mva_release_rls_fixture_20261223.legacy where user_id=a; raise exception 'legacy delete allowed'; exception when insufficient_privilege then null; end;
  insert into mva_release_rls_fixture_20261223.results values ('legacy delete not granted');
  for scenario in select * from (values
    ('uninvited',c::text,'20000000-0000-0000-0000-000000000003'),
    ('expired',d::text,'20000000-0000-0000-0000-000000000004'),
    ('foreign session',a::text,'20000000-0000-0000-0000-000000000002'),
    ('invalid session',a::text,'invalid'),
    ('absent session',a::text,null::text)) s(label,uid,sid)
  loop
    perform set_config('request.jwt.claims',jsonb_build_object('sub',scenario.uid,'session_id',scenario.sid,'app_metadata',jsonb_build_object('mva_community_staging',true))::text,true);
    if (select count(*) from mva_release_rls_fixture_20261223.legacy)<>0 or (select count(*) from mva_release_rls_fixture_20261223.groups)<>0 then raise exception 'unexpected access %',scenario.label; end if;
    begin insert into mva_release_rls_fixture_20261223.groups values(scenario.uid::uuid,'photos','{}'); raise exception 'forbidden insert succeeded'; exception when insufficient_privilege then null; end;
    insert into mva_release_rls_fixture_20261223.results values (scenario.label||' rejected, including stale invitation claim');
  end loop;
  perform set_config('request.jwt.claims',jsonb_build_object('sub',b,'session_id','20000000-0000-0000-0000-000000000002')::text,true);
  if (select count(*) from mva_release_rls_fixture_20261223.legacy)<>1 or not exists(select 1 from mva_release_rls_fixture_20261223.groups where user_id=b) or exists(select 1 from mva_release_rls_fixture_20261223.groups where user_id=a) then raise exception 'second identity isolation'; end if;
  insert into mva_release_rls_fixture_20261223.results values ('second invited identity remains isolated');
end;
$test$;
reset role;
set local role anon;
do $test$
begin
  begin perform 1 from mva_release_rls_fixture_20261223.legacy; raise exception 'anon read allowed'; exception when insufficient_privilege then null; end;
  begin insert into mva_release_rls_fixture_20261223.groups values('10000000-0000-0000-0000-000000000001','photos','{}'); raise exception 'anon write allowed'; exception when insufficient_privilege then null; end;
  insert into mva_release_rls_fixture_20261223.results values ('anonymous read/write rejected');
end;
$test$;
reset role;
select * from mva_release_rls_fixture_20261223.results order by label;
rollback;