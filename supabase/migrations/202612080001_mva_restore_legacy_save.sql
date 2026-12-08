begin;

-- Keep stale Preview sessions from writing separated groups after rollback.
create or replace function public.mva_guard_data_runtime()
returns trigger
language plpgsql
security definer
set search_path = ''
as $mva_guard$
declare
  previous_user uuid;
  next_user uuid;
  account record;
begin
  if tg_op <> 'INSERT' then previous_user := old.user_id; end if;
  if tg_op <> 'DELETE' then next_user := new.user_id; end if;

  for account in
    select u.raw_app_meta_data
    from auth.users u
    where u.id in (previous_user, next_user)
    order by u.id
    for share
  loop
    if account.raw_app_meta_data -> 'mva_preview_runtime' is distinct from 'true'::jsonb then
      raise exception using
        errcode = 'P0001',
        message = 'MVA_PREVIEW_RUNTIME_DISABLED',
        hint = 'MVACloud-Vorschau ist für dieses Konto nicht freigeschaltet.';
    end if;
  end loop;

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$mva_guard$;

revoke all on function public.mva_guard_data_runtime() from public, anon, authenticated;
drop trigger if exists mva_guard_data_runtime on public.mva_data;
create trigger mva_guard_data_runtime
before insert or update or delete on public.mva_data
for each row execute function public.mva_guard_data_runtime();

-- Atomically restore a current encrypted snapshot and return the account to
-- the legacy app. The caller must pass the exact legacy baseline and all seven
-- group revisions read before encryption. No group rows or media are deleted.
create or replace function public.mva_restore_legacy_save(
  p_payload jsonb,
  p_expected_revisions jsonb,
  p_expected_legacy_payload jsonb
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $mva_restore$
declare
  v_user uuid := auth.uid();
  v_meta jsonb;
  v_count integer;
  v_revisions jsonb;
  v_current_legacy jsonb;
  v_found boolean;
  v_type text;
begin
  if v_user is null then
    raise exception using errcode = '42501', message = 'Authentication required';
  end if;

  if p_payload is null
     or jsonb_typeof(p_payload) <> 'object'
     or coalesce(p_payload->>'iv','') = ''
     or coalesce(p_payload->>'ciphertext','') = ''
     or not (
       (p_payload->>'v' = '1' and coalesce(p_payload->>'salt','') <> '')
       or
       (p_payload->>'v' = '2'
        and p_payload#>>'{envelope,v}' = '1'
        and coalesce(p_payload#>>'{envelope,password,salt}','') <> ''
        and coalesce(p_payload#>>'{envelope,password,iv}','') <> ''
        and coalesce(p_payload#>>'{envelope,password,ciphertext}','') <> ''
        and coalesce(p_payload#>>'{envelope,recovery,salt}','') <> ''
        and coalesce(p_payload#>>'{envelope,recovery,iv}','') <> ''
        and coalesce(p_payload#>>'{envelope,recovery,ciphertext}','') <> '')
     ) then
    raise exception using errcode = '22023', message = 'Invalid encrypted legacy payload';
  end if;

  if p_expected_revisions is null or jsonb_typeof(p_expected_revisions) <> 'object' then
    raise exception using errcode = '22023', message = 'MVA_ROLLBACK_INVALID_REVISIONS_OBJECT';
  end if;
  if (select count(*) from jsonb_each(p_expected_revisions)) <> 7 then
    raise exception using errcode = '22023', message = 'MVA_ROLLBACK_INVALID_REVISIONS_COUNT';
  end if;
  if exists (
    select 1 from jsonb_each(p_expected_revisions) e
    where e.key not in ('entries','devices','strains','photos','game','controlledVaping','settings')
  ) then
    raise exception using errcode = '22023', message = 'MVA_ROLLBACK_INVALID_REVISION_KEY';
  end if;
  if exists (
    select 1 from jsonb_each(p_expected_revisions) e
    where jsonb_typeof(e.value) <> 'number'
  ) then
    raise exception using errcode = '22023', message = 'MVA_ROLLBACK_INVALID_REVISION_TYPE';
  end if;
  if exists (
    select 1 from jsonb_each(p_expected_revisions) e
    where e.value::text !~ '^[1-9][0-9]*$'
  ) then
    raise exception using errcode = '22023', message = 'MVA_ROLLBACK_INVALID_REVISION_VALUE';
  end if;

  -- This account-row lock serializes rollback with both legacy and grouped
  -- writes, whose guards take a share lock on the same row.
  select coalesce(u.raw_app_meta_data, '{}'::jsonb)
    into v_meta
    from auth.users u
   where u.id = v_user
   for update;
  if not found then
    raise exception using errcode = '42501', message = 'Authenticated account is missing';
  end if;
  if v_meta -> 'mva_preview_runtime' is distinct from 'true'::jsonb then
    raise exception using errcode = 'P0001', message = 'MVA_PREVIEW_RUNTIME_NOT_ACTIVE';
  end if;

  perform 1
    from public.mva_data d
   where d.user_id = v_user
   order by d.data_type
   for update;

  select count(*), jsonb_object_agg(d.data_type, d.revision)
    into v_count, v_revisions
    from public.mva_data d
   where d.user_id = v_user;
  if v_count <> 7 or v_revisions is distinct from p_expected_revisions then
    raise exception using errcode = 'P0001', message = 'MVA_ROLLBACK_REVISION_CONFLICT';
  end if;

  select s.payload, true
    into v_current_legacy, v_found
    from public.mva_saves s
   where s.user_id = v_user
   for update;
  if not found then
    v_current_legacy := null;
    v_found := false;
  end if;
  if v_current_legacy is distinct from p_expected_legacy_payload then
    raise exception using errcode = 'P0001', message = 'MVA_LEGACY_BASELINE_CONFLICT';
  end if;

  -- Turn off both server flags inside this transaction. Trigger guards use
  -- current raw_app_meta_data, so stale JWT claims cannot keep either path open.
  update auth.users
     set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
       - 'mva_preview_runtime'
       - 'mva_legacy_writes_blocked'
   where id = v_user;

  insert into public.mva_saves (user_id, payload, updated_at)
  values (v_user, p_payload, now())
  on conflict (user_id) do update
    set payload = excluded.payload,
        updated_at = excluded.updated_at;

  return true;
end;
$mva_restore$;

revoke all on function public.mva_restore_legacy_save(jsonb, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.mva_restore_legacy_save(jsonb, jsonb, jsonb) to authenticated;

commit;
