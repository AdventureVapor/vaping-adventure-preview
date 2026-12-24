// Generates a rollback-only synthetic SQL test of the exact review candidates.
// Run from repository: node review/cloud-release/adopt-existing-groups-fixture.cjs
const fs = require('node:fs');
const path = require('node:path');
const dir = __dirname;
const transform = s => s.replace(/^begin;\s*$/m, '').replace(/^rollback;\s*$/m, '')
  .replaceAll('auth.users', 'mva_adoption_fixture.users').replaceAll('auth.sessions', 'mva_adoption_fixture.sessions')
  .replaceAll('public.mva_saves', 'mva_adoption_fixture.mva_saves').replaceAll('public.mva_data', 'mva_adoption_fixture.mva_data')
  .replaceAll('public.mva_cloud_write_mode', 'mva_adoption_fixture.mva_cloud_write_mode')
  .replaceAll('public.mva_guard_cloud_write', 'mva_adoption_fixture.mva_guard_cloud_write')
  .replaceAll('public.mva_adopt_existing_groups_review', 'mva_adoption_fixture.mva_adopt_existing_groups_review')
  .replaceAll('mva_community_private.staging_member', 'mva_adoption_fixture.staging_member');
const guard = transform(fs.readFileSync(path.join(dir, 'exclusive-write-guards-nowait-cascade.sql'), 'utf8'));
const adoption = transform(fs.readFileSync(path.join(dir, 'adopt-existing-groups-review.sql'), 'utf8'));
const u='a1000000-0000-4000-8000-000000000001', other='a1000000-0000-4000-8000-000000000002', sid='a2000000-0000-4000-8000-000000000001', osid='a2000000-0000-4000-8000-000000000002', approval='a3000000-0000-4000-8000-000000000001';
const schema='mva_adoption_fixture';
const claim = (account,session) => `select set_config('request.jwt.claim.sub','${account}',true), set_config('request.jwt.claims','${JSON.stringify({sub:account,role:'authenticated',session_id:session})}',true);`;
const call = `${schema}.mva_adopt_existing_groups_review('${approval}')`;
const reject = (statement, message) => `do $test$ begin begin ${statement}; raise exception 'UNEXPECTED_SUCCESS'; exception when others then if sqlerrm <> '${message}' then raise; end if; end; end $test$;`;
const seed = `update ${schema}.users set raw_app_meta_data=raw_app_meta_data||jsonb_build_object('mva_cloud_adoption_review',jsonb_build_object('id','${approval}','target','groups','digest',mva_cloud_adoption_review.locked_baseline(id),'expires_epoch',floor(extract(epoch from clock_timestamp()))+300)) where id in ('${u}','${other}');`;
const config = `begin;
create schema ${schema};
revoke all on schema ${schema} from public,anon,authenticated,service_role;
grant usage on schema ${schema} to authenticated,anon;
create table ${schema}.users(id uuid primary key,email_confirmed_at timestamptz,is_anonymous boolean not null,raw_app_meta_data jsonb,raw_user_meta_data jsonb);
create table ${schema}.sessions(id uuid primary key,user_id uuid references ${schema}.users,not_after timestamptz);
create table ${schema}.mva_saves(user_id uuid primary key references ${schema}.users on delete cascade,payload jsonb not null,updated_at timestamptz not null);
create table ${schema}.mva_data(user_id uuid references ${schema}.users on delete cascade,data_type text,payload jsonb not null,updated_at timestamptz not null,revision bigint not null,primary key(user_id,data_type));
create function ${schema}.staging_member() returns boolean language sql security definer set search_path='' as $$select exists(select 1 from ${schema}.users where id=auth.uid() and raw_app_meta_data->'mva_community_staging'='true'::jsonb)$$;
revoke all on function ${schema}.staging_member() from public,anon,authenticated;
insert into ${schema}.users select id,now(),false,'{"mva_preview_runtime":true,"mva_cloud_transition_allowed":true,"mva_community_staging":true}'::jsonb,'{"mva_preview_password_wrap":"fixture","mva_preview_recovery_wrap":"fixture"}'::jsonb from (values ('${u}'::uuid),('${other}'::uuid)) t(id);
insert into ${schema}.sessions values ('${sid}','${u}',now()+interval '1 hour'),('${osid}','${other}',now()+interval '1 hour');
insert into ${schema}.mva_saves select id,'{"v":1,"salt":"fixture","iv":"fixture","ciphertext":"fixture"}',now() from ${schema}.users;
insert into ${schema}.mva_data select id,k,jsonb_build_object('v',1,'algorithm','A256GCM','revision',n,'iv','fixture','ciphertext','fixture-'||n),now(),n from ${schema}.users cross join unnest(array['controlledVaping','devices','entries','game','photos','settings','strains']) with ordinality t(k,n);
alter table ${schema}.mva_saves enable row level security;
alter table ${schema}.mva_data enable row level security;
create policy owner_only on ${schema}.mva_saves for all to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy owner_only on ${schema}.mva_data for all to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
grant select,insert,update,delete on ${schema}.mva_saves,${schema}.mva_data to authenticated;
`;
// Create mode helper first, leave triggers absent for initial guard test.
const split = guard.indexOf('drop trigger if exists');
if (split < 0) throw Error('guard layout changed');
console.log(config + guard.slice(0,split) + adoption + seed + `
create table ${schema}.before_data as select * from ${schema}.mva_data;
create table ${schema}.before_saves as select * from ${schema}.mva_saves;
set local role authenticated;
${claim(u,sid)}
${reject('perform '+call,'MVA_ADOPTION_GUARDS_REQUIRED')}
reset role;
-- Change other account ciphertext without changing its revision after approval.
update ${schema}.mva_data set payload=jsonb_set(payload,'{ciphertext}','"changed"') where user_id='${other}' and data_type='game';
` + guard.slice(split) + `
set local role authenticated;
${claim(u,osid)}
${reject('perform '+call,'MVA_ADOPTION_UNAUTHORIZED')}
${claim(other,osid)}
${reject('perform '+call,'MVA_ADOPTION_BASELINE_CONFLICT')}
${claim(u,sid)}
${reject(`perform ${schema}.mva_adopt_existing_groups_review('a3000000-0000-4000-8000-000000000002')`,'MVA_ADOPTION_APPROVAL_REQUIRED')}
${reject(`update ${schema}.mva_data set updated_at=now() where user_id='${u}'`,'MVA_CLOUD_WRITE_MODE_BLOCKED')}
${reject(`update ${schema}.mva_saves set updated_at=now() where user_id='${u}'`,'MVA_CLOUD_WRITE_MODE_BLOCKED')}
reset role;
update ${schema}.users set raw_app_meta_data=jsonb_set(raw_app_meta_data,'{mva_cloud_adoption_review,expires_epoch}',to_jsonb(floor(extract(epoch from clock_timestamp()))-1)) where id='${u}';
set local role authenticated;
${claim(u,sid)}
${reject('perform '+call,'MVA_ADOPTION_APPROVAL_EXPIRED')}
reset role;
update ${schema}.users set raw_app_meta_data=jsonb_set(raw_app_meta_data,'{mva_cloud_adoption_review,expires_epoch}',to_jsonb(floor(extract(epoch from clock_timestamp()))+300)) where id='${u}';
set local role anon;
do $test$ begin begin perform ${call}; raise exception 'UNEXPECTED_SUCCESS'; exception when insufficient_privilege then null; end; end $test$;
reset role;
set local role authenticated;
${claim(u,sid)}
do $test$ begin begin perform mva_cloud_adoption_review.locked_baseline('${other}'); raise exception 'UNEXPECTED_SUCCESS'; exception when insufficient_privilege then null; end; end $test$;
do $test$ begin if ${call} is distinct from true then raise exception 'ADOPTION_FAILED'; end if; end $test$;
${reject('perform '+call,'MVA_ADOPTION_WRONG_MODE')}
reset role;
do $test$ begin
 if not exists(select 1 from ${schema}.users where id='${u}' and raw_app_meta_data->'mva_legacy_writes_blocked'='true'::jsonb and not (raw_app_meta_data?'mva_cloud_adoption_review')) then raise exception 'MARKERS_WRONG'; end if;
 if exists((select * from ${schema}.mva_data where user_id='${u}' except select * from ${schema}.before_data where user_id='${u}') union all (select * from ${schema}.before_data where user_id='${u}' except select * from ${schema}.mva_data where user_id='${u}')) then raise exception 'GROUPS_CHANGED'; end if;
 if exists((select * from ${schema}.mva_saves except select * from ${schema}.before_saves) union all (select * from ${schema}.before_saves except select * from ${schema}.mva_saves)) then raise exception 'LEGACY_CHANGED'; end if;
 if not exists(select 1 from ${schema}.users where id='${other}' and not (raw_app_meta_data?'mva_legacy_writes_blocked') and raw_app_meta_data?'mva_cloud_adoption_review') then raise exception 'OTHER_ACCOUNT_CHANGED'; end if;
end $test$;
set local role authenticated;
${claim(u,sid)}
${reject(`update ${schema}.mva_saves set updated_at=now() where user_id='${u}'`,'MVA_CLOUD_WRITE_MODE_BLOCKED')}
do $test$ declare n int; begin update ${schema}.mva_data set updated_at=clock_timestamp() where user_id='${u}'; get diagnostics n=row_count; if n<>7 then raise exception 'GROUP_WRITE_NOT_ALLOWED'; end if; end $test$;
reset role;
select 'PASS: missing guards, foreign session, stale baseline, wrong and expired approval, both pre-transition paths blocked, anon and private helper denied, one-use approval, unchanged snapshots and other account, groups-only post-transition' as result;
rollback;`);
