begin;

-- Install without activating any account. Only server-managed app metadata
-- opts an account in. Legacy reads still provide the encryption envelope.
create or replace function public.mva_guard_legacy_save()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  previous_user uuid;
  next_user uuid;
  account record;
begin
  if tg_op <> 'INSERT' then
    previous_user := old.user_id;
  end if;
  if tg_op <> 'DELETE' then
    next_user := new.user_id;
  end if;

  -- Serialize writes against changes to the account flag. Lock both owners
  -- on UPDATE so even a privileged reassignment cannot bypass the guard.
  for account in
    select u.raw_app_meta_data
    from auth.users u
    where u.id in (previous_user, next_user)
    order by u.id
    for share
  loop
    if account.raw_app_meta_data -> 'mva_legacy_writes_blocked' = 'true'::jsonb then
      raise exception using
        errcode = 'P0001',
        message = 'MVA_LEGACY_WRITE_BLOCKED',
        hint = 'Bitte öffne die aktuelle App-Version mit dem neuen Cloud-Speicher.';
    end if;
  end loop;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

revoke all on function public.mva_guard_legacy_save() from public, anon, authenticated;

drop trigger if exists mva_guard_legacy_save on public.mva_saves;
create trigger mva_guard_legacy_save
before insert or update or delete on public.mva_saves
for each row execute function public.mva_guard_legacy_save();

commit;
