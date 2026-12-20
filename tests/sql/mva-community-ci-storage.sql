-- Test fixture only: ephemeral Supabase CI stack. Never apply to the shared database.
CREATE TABLE public.mva_saves (
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 payload jsonb NOT NULL,
 updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.mva_saves ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.mva_saves FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.mva_saves TO authenticated;
CREATE POLICY "Users can read own save" ON public.mva_saves FOR SELECT TO authenticated USING (auth.uid()=user_id);
CREATE POLICY "Users can insert own save" ON public.mva_saves FOR INSERT TO authenticated WITH CHECK (auth.uid()=user_id);
CREATE POLICY "Users can update own save" ON public.mva_saves FOR UPDATE TO authenticated USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id);

create table public.mva_data (
  user_id uuid not null references auth.users(id) on delete cascade,
  data_type text not null check (data_type in ('entries','devices','strains','photos','game','controlledVaping','settings')),
  payload jsonb not null,
  updated_at timestamptz not null default now(),
  revision bigint not null default 1,
  primary key (user_id, data_type)
);
alter table public.mva_data enable row level security;
create policy "MVA data select own rows" on public.mva_data for select to authenticated using (auth.uid() = user_id);
create policy "MVA data insert own rows" on public.mva_data for insert to authenticated with check (auth.uid() = user_id);
create policy "MVA data update own rows" on public.mva_data for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "MVA data delete own rows" on public.mva_data for delete to authenticated using (auth.uid() = user_id);
grant select, insert, update, delete on public.mva_data to authenticated;


REVOKE ALL ON public.mva_data FROM anon;
CREATE OR REPLACE FUNCTION public.mva_write_data(p_data_type text, p_payload jsonb, p_expected_revision bigint)
 RETURNS bigint
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
declare v_revision bigint;
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  if p_data_type is null or p_data_type not in ('entries','devices','strains','photos','game','controlledVaping','settings') or p_expected_revision is null or p_expected_revision < 0 then
    raise exception 'Invalid data type or expected revision' using errcode = '22023';
  end if;
  if p_payload is null or jsonb_typeof(p_payload) <> 'object' or p_payload->>'v' <> '1' or p_payload->>'algorithm' <> 'A256GCM' or p_payload->>'revision' is null or p_payload->>'revision' !~ '^[0-9]+$' or coalesce(p_payload->>'iv','') = '' or coalesce(p_payload->>'ciphertext','') = '' then
    raise exception 'Invalid encrypted payload or revision' using errcode = '22023';
  end if;
  if (p_payload->>'revision')::numeric <> p_expected_revision::numeric + 1 then
    raise exception 'Encrypted payload revision mismatch' using errcode = '22023';
  end if;
  if p_expected_revision = 0 then
    insert into public.mva_data(user_id,data_type,payload,revision,updated_at) values(auth.uid(),p_data_type,p_payload,1,now()) on conflict(user_id,data_type) do nothing returning revision into v_revision;
    if found then return v_revision; end if;
  else
    update public.mva_data set payload=p_payload,revision=revision+1,updated_at=now() where user_id=auth.uid() and data_type=p_data_type and revision=p_expected_revision returning revision into v_revision;
    if found then return v_revision; end if;
  end if;
  raise exception 'MVA_REVISION_CONFLICT' using errcode = 'P0001';
end;
$function$
;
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
  for v_item in select value from jsonb_array_elements(p_groups) loop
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
  return v_results;
end;
$function$
;
REVOKE ALL ON FUNCTION public.mva_write_data(text,jsonb,bigint), public.mva_write_data_batch(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mva_write_data(text,jsonb,bigint), public.mva_write_data_batch(jsonb) TO authenticated;
