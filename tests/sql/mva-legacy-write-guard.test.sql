\ir mva-legacy-write-guard-setup.sql
\ir ../../supabase/migrations/202612030001_guard_mva_legacy_writes.sql

set role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);

do $$
declare
  statement text;
begin
  if (select payload from public.mva_saves where user_id = auth.uid())
      is distinct from '{"state":"original"}'::jsonb then
    raise exception 'Guard must preserve reads of the existing legacy payload';
  end if;

  foreach statement in array array[
    'insert into public.mva_saves values (auth.uid(), ''{}'') on conflict (user_id) do update set payload = excluded.payload',
    'update public.mva_saves set payload = ''{}'' where user_id = auth.uid()',
    'delete from public.mva_saves where user_id = auth.uid()'
  ] loop
    begin
      execute statement;
      raise exception 'Blocked account wrote legacy data: %', statement;
    exception when sqlstate 'P0001' then
      if sqlerrm <> 'MVA_LEGACY_WRITE_BLOCKED' then raise; end if;
    end;
  end loop;

  if (select payload from public.mva_saves where user_id = auth.uid())
      is distinct from '{"state":"original"}'::jsonb then
    raise exception 'Legacy payload changed';
  end if;

  if public.mva_write_data('entries',
      '{"v":1,"algorithm":"A256GCM","revision":3,"iv":"aXY=","ciphertext":"Y2lwaGVy"}', 2) <> 3 then
    raise exception 'The separated save path must still write';
  end if;
end $$;

select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false);

do $$
begin
  if exists (select from public.mva_saves) then
    raise exception 'Guard changed RLS visibility';
  end if;

  insert into public.mva_saves values (auth.uid(), '{"state":"created"}');
  insert into public.mva_saves values (auth.uid(), '{"state":"updated"}')
    on conflict (user_id) do update set payload = excluded.payload;

  if (select payload from public.mva_saves where user_id = auth.uid())
      is distinct from '{"state":"updated"}'::jsonb then
    raise exception 'Unflagged account could not save';
  end if;
end $$;
reset role;

-- Simulate an existing session whose JWT still has the old app metadata.
-- The guard must use current server-side metadata, not stale JWT claims.
set role authenticated;
select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false);
select set_config('request.jwt.claims','{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated","app_metadata":{"mva_legacy_writes_blocked":false}}',false);
reset role;
update auth.users set raw_app_meta_data = '{"mva_legacy_writes_blocked":true}'
where id = '22222222-2222-4222-8222-222222222222';
set role authenticated;
do $$
begin
  begin
    update public.mva_saves set payload = '{"state":"stale session"}' where user_id = auth.uid();
    raise exception 'Stale session bypassed guard';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'MVA_LEGACY_WRITE_BLOCKED' then raise; end if;
  end;
  if (select payload from public.mva_saves where user_id = auth.uid())
      is distinct from '{"state":"updated"}'::jsonb then
    raise exception 'Stale session changed legacy payload';
  end if;
end $$;
reset role;
-- Verify that removing the server flag restores writes for this account.
-- This tests permissions only, not conversion of newer grouped data.
update auth.users set raw_app_meta_data = '{}'::jsonb
where id = '22222222-2222-4222-8222-222222222222';
set role authenticated;
update public.mva_saves set payload = '{"state":"unblocked"}' where user_id = auth.uid();
do $$
begin
  if (select payload from public.mva_saves where user_id = auth.uid())
      is distinct from '{"state":"unblocked"}'::jsonb then
    raise exception 'Unblocked account could not save';
  end if;
end $$;
reset role;
select set_config('request.jwt.claims','{}',false);

-- Deleting an Auth account still cascades: its metadata row is already gone.
delete from auth.users where id = '11111111-1111-4111-8111-111111111111';
do $$
begin
  if exists (select from public.mva_saves where user_id = '11111111-1111-4111-8111-111111111111') then
    raise exception 'The guard blocked the account deletion cascade';
  end if;
end $$;
