-- Candidate only: install after explicit shared-backend approval. No data changes.
-- Exact nickname lookup for the dedicated operator; no emails, no list or prefix search.
-- Privileged logic lives in a separate non-exposed schema; the public wrapper is INVOKER.
create schema mva_preview_operator_private;
revoke all on schema mva_preview_operator_private from public, anon, authenticated, service_role;
grant usage on schema mva_preview_operator_private to authenticated;
create function mva_preview_operator_private.lookup(p_nickname text)
 returns jsonb language plpgsql security definer set search_path to '' as $$
 declare me uuid:=auth.uid(); result jsonb; n text;
 begin
  if not mva_preview_private.member() then
    raise exception 'MVA_AUTH_REQUIRED' using errcode='42501';
  end if;
  if not exists(select 1 from auth.users where id=me and raw_app_meta_data->'mva_preview_message_operator'='true'::jsonb) then
    if p_nickname is null then return jsonb_build_object('operator',false); end if;
    raise exception 'MVA_AUTH_REQUIRED' using errcode='42501';
  end if;
  if p_nickname is null then return jsonb_build_object('operator',true); end if;
  n:=btrim(p_nickname);
  if char_length(n) not between 3 and 40 or n !~ '^[[:alnum:]_. -]+$' then
    raise exception 'MVA_INVALID_PAYLOAD' using errcode='22023';
  end if;
  perform mva_preview_private.hit(me,'official_lookup',60,'hour');
  -- Require exactly one eligible account with the name, including accounts without an activated mailbox.
  select case when count(*)=1 then jsonb_build_object('operator',true,'recipient_id',min(u.id::text),'nickname',min(btrim(u.raw_user_meta_data#>>'{mva_registration,nickname}'))) else jsonb_build_object('operator',true) end
  into result from auth.users u
  where jsonb_typeof(u.raw_user_meta_data#>'{mva_registration,nickname}')='string'
    and lower(btrim(u.raw_user_meta_data#>>'{mva_registration,nickname}'))=lower(n)
    and mva_preview_private.invited(u.id);
  return result;
 end $$;
revoke all on function mva_preview_operator_private.lookup(text) from public, anon, authenticated, service_role;
grant execute on function mva_preview_operator_private.lookup(text) to authenticated;
create function public.mva_preview_official_lookup(p_nickname text default null)
 returns jsonb language sql security invoker set search_path to '' as $$
 select mva_preview_operator_private.lookup(p_nickname)
 $$;
revoke all on function public.mva_preview_official_lookup(text) from public, anon, authenticated, service_role;
grant execute on function public.mva_preview_official_lookup(text) to authenticated;
