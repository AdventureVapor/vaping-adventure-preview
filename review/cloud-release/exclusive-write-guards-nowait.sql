-- REVIEW ONLY: NOWAIT candidate. Default rollback; do not run on live tables.
-- Tested only against private synthetic fixture schema, not actual Auth or public tables.
-- A busy account lock returns 55P03; client must not confirm a save or blindly retry.
-- Still requires transition RPC, deletion/cascade, RLS/grants, batch ordering and media tests.
-- Atomic activation / restoration RPCs, account deletion and permissions require further tests.
begin;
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
rollback;
