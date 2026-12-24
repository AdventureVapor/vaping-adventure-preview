-- Release 1.4.1 candidate: apply only after explicit shared-backend rollout approval.
-- Existing tables, session checks, grants, profiles, contacts and messages remain unchanged.
-- Default is pilot-only. Change the private setting only after the preview build is ready.
create table mva_preview_private.release_gate (
 singleton boolean primary key default true check(singleton),
 general_access boolean not null default false
);
alter table mva_preview_private.release_gate enable row level security;
revoke all on mva_preview_private.release_gate from public, anon, authenticated, service_role;
insert into mva_preview_private.release_gate(singleton) values(true);
create or replace function mva_preview_private.invited(p_id uuid)
 returns boolean language sql stable set search_path to '' as $$
 select exists(select 1 from auth.users u where u.id=p_id and u.is_anonymous=false and u.deleted_at is null
 and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until<=now())
 and (u.raw_app_meta_data->'mva_community_preview'='true'::jsonb
 or exists(select 1 from mva_preview_private.release_gate g where g.singleton and g.general_access)))
$$;
revoke all on function mva_preview_private.invited(uuid) from public, anon, authenticated;
-- Official messages: explicitly authorized operator only, no contact prerequisite.
-- No service key or operator flag is exposed in the browser; app_metadata is server-managed.
create function public.mva_preview_send_official(p_recipient uuid,p_client_id uuid,p_area text,p_subject text,p_body text)
 returns jsonb language plpgsql security definer set search_path to '' as $$
 declare me uuid:=auth.uid(); m mva_preview_private.messages%rowtype;
 begin
  if not mva_preview_private.member() or not exists(select 1 from auth.users
    where id=me and raw_app_meta_data->'mva_preview_message_operator'='true'::jsonb) then
    raise exception 'MVA_AUTH_REQUIRED' using errcode='42501';
  end if;
  if p_recipient is null or not mva_preview_private.invited(p_recipient)
    or p_client_id is null or p_area is null or p_area not in ('system','education','adventure')
    or coalesce(char_length(btrim(p_subject)),0) not between 1 and 120
    or coalesce(char_length(btrim(p_body)),0) not between 1 and 5000 then
    raise exception 'MVA_INVALID_PAYLOAD' using errcode='22023';
  end if;
  perform mva_preview_private.hit(me,'official_send',30,'hour');
  insert into mva_preview_private.messages(client_id,kind,recipient_id,official_area,subject,body)
  values(p_client_id,'official',p_recipient,p_area,btrim(p_subject),btrim(p_body)) on conflict do nothing;
  select * into m from mva_preview_private.messages where kind='official' and recipient_id=p_recipient and client_id=p_client_id;
  if m.id is null or m.official_area is distinct from p_area or m.subject is distinct from btrim(p_subject)
    or m.body is distinct from btrim(p_body) then raise exception 'MVA_IDEMPOTENCY_CONFLICT'; end if;
  return jsonb_build_object('id',m.id);
 end $$;
revoke all on function public.mva_preview_send_official(uuid,uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.mva_preview_send_official(uuid,uuid,text,text,text) to authenticated;
