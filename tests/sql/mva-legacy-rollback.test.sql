\ir ../../supabase/migrations/202612080001_mva_restore_legacy_save.sql

-- All writes use the ephemeral CI database. No Supabase connection is configured.
update auth.users
   set raw_app_meta_data = '{"mva_preview_runtime":true,"mva_legacy_writes_blocked":true}'
 where id = '11111111-1111-4111-8111-111111111111';

set role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated","app_metadata":{"mva_preview_runtime":true,"mva_legacy_writes_blocked":true}}',false);

do $rollback_test$
declare
  revisions jsonb;
  stale_revisions jsonb;
  old_payload jsonb;
  new_payload jsonb := '{"v":2,"envelope":{"v":1,"password":{"salt":"c2FsdA==","iv":"aXY=","ciphertext":"cHc="},"recovery":{"salt":"c2FsdA==","iv":"aXY=","ciphertext":"cmM="}},"iv":"aXY=","ciphertext":"c25hcHNob3Q="}'::jsonb;
begin
  select jsonb_object_agg(data_type,revision) into revisions
    from public.mva_data where user_id=auth.uid();
  select payload into old_payload from public.mva_saves where user_id=auth.uid();

  if jsonb_typeof(revisions) <> 'object'
     or (select count(*) from jsonb_each(revisions)) <> 7
     or old_payload is distinct from '{"state":"original"}'::jsonb then
    raise exception 'Rollback fixture does not contain user 1 legacy save plus seven groups';
  end if;

  stale_revisions := jsonb_set(revisions,'{entries}',to_jsonb((revisions->>'entries')::bigint-1));
  begin
    perform public.mva_restore_legacy_save(new_payload,stale_revisions,old_payload);
    raise exception 'stale group revision unexpectedly restored' using errcode='XX000';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'MVA_ROLLBACK_REVISION_CONFLICT' then raise; end if;
  end;

  begin
    perform public.mva_restore_legacy_save(new_payload,revisions,'{"state":"stale baseline"}'::jsonb);
    raise exception 'stale legacy baseline unexpectedly restored' using errcode='XX000';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'MVA_LEGACY_BASELINE_CONFLICT' then raise; end if;
  end;

  if public.mva_restore_legacy_save(new_payload,revisions,old_payload) is not true then
    raise exception 'restore RPC did not confirm success';
  end if;

  if (select payload from public.mva_saves where user_id=auth.uid()) is distinct from new_payload then
    raise exception 'legacy payload was not restored';
  end if;
  if (select count(*) from public.mva_data where user_id=auth.uid()) <> 7 then
    raise exception 'rollback removed separated data';
  end if;

  begin
    update public.mva_data set payload=payload
     where user_id=auth.uid() and data_type='entries';
    raise exception 'stale Preview session still wrote grouped data' using errcode='XX000';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'MVA_PREVIEW_RUNTIME_DISABLED' then raise; end if;
  end;

  update public.mva_saves
     set payload='{"state":"legacy app remains writable"}'
   where user_id=auth.uid();
  if (select payload from public.mva_saves where user_id=auth.uid())
      is distinct from '{"state":"legacy app remains writable"}'::jsonb then
    raise exception 'legacy app cannot continue after rollback';
  end if;
end
$rollback_test$;

reset role;
select set_config('request.jwt.claims','{}',false);

do $rollback_metadata_test$
declare meta jsonb;
begin
  select raw_app_meta_data into meta from auth.users
   where id='11111111-1111-4111-8111-111111111111';
  if meta ? 'mva_preview_runtime' or meta ? 'mva_legacy_writes_blocked' then
    raise exception 'rollback did not clear server flags atomically';
  end if;
end
$rollback_metadata_test$;

-- Account deletion must still cascade through the separated and legacy rows.
delete from auth.users where id='11111111-1111-4111-8111-111111111111';
do $rollback_cascade_test$
begin
  if exists (select from public.mva_saves where user_id='11111111-1111-4111-8111-111111111111')
     or exists (select from public.mva_data where user_id='11111111-1111-4111-8111-111111111111') then
    raise exception 'The guard blocked the account deletion cascade';
  end if;
end
$rollback_cascade_test$;
