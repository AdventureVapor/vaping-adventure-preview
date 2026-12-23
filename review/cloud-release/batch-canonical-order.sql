-- REVIEW ONLY: deterministic batch write order; not deployed.
-- Source: actual MVA Migration Test function, 23.12.2026.
-- Preserves original request order in response and all existing validation/revision semantics.
-- Does not establish global deadlock freedom (direct writes and transition locks require separate tests).
begin;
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
rollback;
