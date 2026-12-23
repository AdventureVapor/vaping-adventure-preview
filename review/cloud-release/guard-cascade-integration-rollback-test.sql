-- ISOLATED MVA Migration Test ONLY. Artificial accounts; all changes rolled back.
-- Tests original failure then corrected guard; never run on production.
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
  if not found then raise exception using errcode='P0001', message='MVA_CLOUD_ACCOUNT_MISSING'; end if;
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
CREATE OR REPLACE FUNCTION public.mva_write_data_batch(p_groups jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
declare v_item jsonb; v_type text; v_expected bigint; v_payload jsonb; v_revision bigint; v_results jsonb := '[]'::jsonb;
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  if jsonb_typeof(p_groups) is distinct from 'array' then raise exception 'Invalid batch payload' using errcode = '22023'; end if;
  if jsonb_array_length(p_groups) < 1 or jsonb_array_length(p_groups) > 7 then raise exception 'Invalid batch size' using errcode = '22023'; end if;
  if (select count(*) from jsonb_array_elements(p_groups)) <> (select count(distinct value->>'p_data_type') from jsonb_array_elements(p_groups)) then raise exception 'Duplicate data type in batch' using errcode = '22023'; end if;
  for v_item in select value from jsonb_array_elements(p_groups) loop
    v_type := v_item->>'p_data_type';
    if v_type is null or v_type not in ('entries','devices','strains','photos','game','controlledVaping','settings') or coalesce(v_item->>'p_expected_revision','') !~ '^[0-9]+$' then raise exception 'Invalid data type or expected revision' using errcode = '22023'; end if;
    v_expected := (v_item->>'p_expected_revision')::bigint; v_payload := v_item->'p_payload';
    if jsonb_typeof(v_payload) is distinct from 'object' or v_payload->>'v' is distinct from '1' or v_payload->>'algorithm' is distinct from 'A256GCM' or coalesce(v_payload->>'revision','') !~ '^[0-9]+$' or coalesce(v_payload->>'iv','') = '' or coalesce(v_payload->>'ciphertext','') = '' or (v_payload->>'revision')::numeric <> v_expected::numeric + 1 then raise exception 'Invalid encrypted payload or revision' using errcode = '22023'; end if;
  end loop;
  -- Acquire group row locks in a canonical, locale-independent order.
  for v_item in select value from jsonb_array_elements(p_groups)
                order by (value->>'p_data_type') collate "C" loop
    v_type := v_item->>'p_data_type'; v_expected := (v_item->>'p_expected_revision')::bigint; v_payload := v_item->'p_payload';
    if v_expected = 0 then
      insert into public.mva_data(user_id,data_type,payload,revision,updated_at) values(auth.uid(),v_type,v_payload,1,now()) on conflict(user_id,data_type) do nothing returning revision into v_revision;
      if not found then raise exception 'MVA_REVISION_CONFLICT' using errcode = 'P0001'; end if;
    else
      update public.mva_data set payload=v_payload,revision=revision+1,updated_at=now() where user_id=auth.uid() and data_type=v_type and revision=v_expected returning revision into v_revision;
      if not found then raise exception 'MVA_REVISION_CONFLICT' using errcode = 'P0001'; end if;
    end if;
    v_results := v_results || jsonb_build_array(jsonb_build_object('data_type',v_type,'revision',v_revision));
  end loop;
  -- Keep the response order identical to the incoming request.
  return (select jsonb_agg(r.value order by q.ord)
          from jsonb_array_elements(p_groups) with ordinality as q(value,ord)
          join jsonb_array_elements(v_results) as r(value)
            on r.value->>'data_type' = q.value->>'p_data_type');
end;
$function$;
insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at) values
('c0f92c42-bd77-45a3-b7e8-841b4ff10001','mva-cascade-fixture-10001@example.invalid',now(),'{"mva_community_staging":true,"mva_preview_runtime":false,"mva_legacy_writes_blocked":false}','{}',now(),now()),
('c0f92c42-bd77-45a3-b7e8-841b4ff10002','mva-cascade-fixture-10002@example.invalid',now(),'{"mva_community_staging":true,"mva_preview_runtime":false,"mva_legacy_writes_blocked":false}','{}',now(),now());
insert into auth.sessions(id,user_id,created_at,updated_at,not_after) values ('c0f92c42-bd77-45a3-b7e8-841b4ff10011','c0f92c42-bd77-45a3-b7e8-841b4ff10001',now(),now(),now()+interval '1 hour'),('c0f92c42-bd77-45a3-b7e8-841b4ff10012','c0f92c42-bd77-45a3-b7e8-841b4ff10002',now(),now(),now()+interval '1 hour');
set local role authenticated;
select set_config('request.jwt.claim.sub','',true),set_config('request.jwt.claim','',true),set_config('request.jwt.claims','{"sub":"c0f92c42-bd77-45a3-b7e8-841b4ff10001","session_id":"c0f92c42-bd77-45a3-b7e8-841b4ff10011"}',true);
insert into public.mva_saves(user_id,payload) values(auth.uid(),'{"synthetic":"A"}');
select set_config('request.jwt.claim.sub','',true),set_config('request.jwt.claim','',true),set_config('request.jwt.claims','{"sub":"c0f92c42-bd77-45a3-b7e8-841b4ff10002","session_id":"c0f92c42-bd77-45a3-b7e8-841b4ff10012"}',true);
insert into public.mva_saves(user_id,payload) values(auth.uid(),'{"synthetic":"B"}');
do $t$
begin
  if exists(select 1 from public.mva_saves where user_id='c0f92c42-bd77-45a3-b7e8-841b4ff10001') then raise exception 'foreign save visible'; end if;
  begin
    perform public.mva_write_data('entries','{"v":1,"algorithm":"A256GCM","revision":1,"iv":"fixture","ciphertext":"fixture"}',0);
    raise exception 'legacy user unexpectedly wrote groups';
  exception when raise_exception then if sqlerrm<>'MVA_CLOUD_WRITE_MODE_BLOCKED' then raise; end if; end;
end $t$;
reset role;
update auth.users set raw_app_meta_data='{"mva_community_staging":true,"mva_preview_runtime":true,"mva_legacy_writes_blocked":true}' where id='c0f92c42-bd77-45a3-b7e8-841b4ff10001';
set local role authenticated;
select set_config('request.jwt.claim.sub','',true),set_config('request.jwt.claim','',true),set_config('request.jwt.claims','{"sub":"c0f92c42-bd77-45a3-b7e8-841b4ff10001","session_id":"c0f92c42-bd77-45a3-b7e8-841b4ff10011"}',true);
do $t$
declare p jsonb:='{"v":1,"algorithm":"A256GCM","revision":1,"iv":"fixture","ciphertext":"fixture"}'; batch jsonb; outp jsonb;
begin
  begin update public.mva_saves set payload='{"synthetic":"bad"}' where user_id=auth.uid(); raise exception 'group user unexpectedly wrote legacy';
  exception when raise_exception then if sqlerrm<>'MVA_CLOUD_WRITE_MODE_BLOCKED' then raise; end if; end;
  select jsonb_agg(jsonb_build_object('p_data_type',t,'p_expected_revision',0,'p_payload',p) order by ord) into batch from unnest(array['photos','entries','settings','devices','strains','game','controlledVaping']) with ordinality q(t,ord);
  outp:=public.mva_write_data_batch(batch);
  if jsonb_array_length(outp)<>7 or outp->0->>'data_type'<>'photos' or (select count(*) from public.mva_data where user_id=auth.uid())<>7 then raise exception 'group batch failed'; end if;
  if (select payload->>'synthetic' from public.mva_saves where user_id=auth.uid()) is distinct from 'A' then raise exception 'legacy snapshot changed'; end if;
end $t$;
select set_config('request.jwt.claim.sub','',true),set_config('request.jwt.claim','',true),set_config('request.jwt.claims','{"sub":"c0f92c42-bd77-45a3-b7e8-841b4ff10002","session_id":"c0f92c42-bd77-45a3-b7e8-841b4ff10012"}',true);
do $t$ begin
  if exists(select 1 from public.mva_data where user_id='c0f92c42-bd77-45a3-b7e8-841b4ff10001') then raise exception 'foreign groups visible'; end if;
end $t$;
reset role;
do $t$
begin
  begin delete from auth.users where id='c0f92c42-bd77-45a3-b7e8-841b4ff10001'; raise exception 'old cascade unexpectedly succeeded';
  exception when raise_exception then if sqlerrm<>'MVA_CLOUD_ACCOUNT_MISSING' then raise; end if; end;
  if not exists(select 1 from auth.users where id='c0f92c42-bd77-45a3-b7e8-841b4ff10001') or (select count(*) from public.mva_data where user_id='c0f92c42-bd77-45a3-b7e8-841b4ff10001')<>7 then raise exception 'cascade rollback failed'; end if;
end $t$;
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

delete from auth.users where id='c0f92c42-bd77-45a3-b7e8-841b4ff10001';
do $t$ begin
  if exists(select 1 from auth.users where id='c0f92c42-bd77-45a3-b7e8-841b4ff10001') or exists(select 1 from auth.sessions where user_id='c0f92c42-bd77-45a3-b7e8-841b4ff10001') or exists(select 1 from public.mva_data where user_id='c0f92c42-bd77-45a3-b7e8-841b4ff10001') or exists(select 1 from public.mva_saves where user_id='c0f92c42-bd77-45a3-b7e8-841b4ff10001') then raise exception 'fixed cascade failed'; end if;
  if not exists(select 1 from auth.users where id='c0f92c42-bd77-45a3-b7e8-841b4ff10002') or not exists(select 1 from auth.sessions where user_id='c0f92c42-bd77-45a3-b7e8-841b4ff10002') or not exists(select 1 from public.mva_saves where user_id='c0f92c42-bd77-45a3-b7e8-841b4ff10002' and payload->>'synthetic'='B') then raise exception 'second fixture affected'; end if;
end $t$;
select 'PASS: exclusive modes, owner isolation, 7-group canonical batch, original cascade defect, fixed cascade, second account intact' as outcome;
rollback;
