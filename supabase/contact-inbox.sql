create table public.mva_contact_messages (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 name text not null default '' check (char_length(name)<=100),
 email text not null check (char_length(email) between 3 and 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
 subject text not null check (char_length(subject) between 1 and 150 and btrim(subject) <> ''),
 message text not null check (char_length(message) between 1 and 4000 and btrim(message) <> ''),
 read_at timestamptz
);
alter table public.mva_contact_messages enable row level security;
revoke all on public.mva_contact_messages from public, anon, authenticated;
grant select,insert,update,delete on public.mva_contact_messages to service_role;
create index mva_contact_messages_created_idx on public.mva_contact_messages (created_at desc);