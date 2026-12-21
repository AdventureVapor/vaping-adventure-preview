-- Preview Info homepage only. No visitor IDs, IP addresses, cookies or event rows.
create table public.mva_preview_info_counter (
  singleton boolean primary key default true check (singleton),
  total bigint not null default 0 check (total >= 0),
  window_start timestamptz not null default date_trunc('minute', now()),
  window_hits integer not null default 0 check (window_hits between 0 and 60)
);
alter table public.mva_preview_info_counter enable row level security;
revoke all on public.mva_preview_info_counter from public, anon, authenticated;
grant select, update on public.mva_preview_info_counter to service_role;
insert into public.mva_preview_info_counter(singleton) values (true);
create function public.mva_preview_record_info_view()
returns text
language sql
security invoker
set search_path = ''
as $$
  update public.mva_preview_info_counter
  set total = total + case when window_start < date_trunc('minute', statement_timestamp())
                                  or window_hits < 60 then 1 else 0 end,
      window_start = greatest(window_start, date_trunc('minute', statement_timestamp())),
      window_hits = case when window_start < date_trunc('minute', statement_timestamp()) then 1
                         else least(window_hits + 1, 60) end
  where singleton = true
  returning total::text
$$;
revoke all on function public.mva_preview_record_info_view() from public, anon, authenticated;
grant execute on function public.mva_preview_record_info_view() to service_role;
