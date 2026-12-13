-- Isolated contact quota. Review and apply manually before enabling contact.
create table if not exists public.mva_contact_quota (
  slot timestamptz primary key,
  attempts integer not null check (attempts between 1 and 20)
);
alter table public.mva_contact_quota enable row level security;
revoke all on public.mva_contact_quota from public, anon, authenticated;
create or replace function public.mva_contact_take_quota()
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  current_slot timestamptz := pg_catalog.date_trunc('hour', pg_catalog.now());
  allowed boolean;
begin
  delete from public.mva_contact_quota where slot < current_slot - interval '24 hours';
  insert into public.mva_contact_quota as q (slot, attempts) values (current_slot, 1)
  on conflict (slot) do update set attempts = q.attempts + 1 where q.attempts < 20
  returning true into allowed;
  return coalesce(allowed, false);
end;
$$;
revoke all on function public.mva_contact_take_quota() from public, anon, authenticated;
grant execute on function public.mva_contact_take_quota() to service_role;
