-- Isolated rollback proof only. NEVER run in production; no migration/deployment.
BEGIN;
DO $$ BEGIN
 IF to_regprocedure('public.mva_staging_avatar(text,jsonb)') IS NULL OR to_regprocedure('mva_community_private.staging_member()') IS NULL
 OR position('MVA_STAGING_ACCESS_REQUIRED' in pg_get_functiondef('public.mva_community(text,jsonb)'::regprocedure))=0
 OR to_regclass('mva_community_private.account_poc_nicknames') IS NOT NULL THEN
  RAISE EXCEPTION 'WRONG_ENVIRONMENT_OR_ALREADY_PRESENT';
 END IF;
END $$;
-- Proof of concept for isolated MVA Migration Test only.
-- Existing staging participants lack the canonical flag and remain untouched.
CREATE TABLE mva_community_private.account_poc_nicknames(
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 nickname text NOT NULL CHECK (char_length(nickname) BETWEEN 3 AND 40),
 nickname_key text GENERATED ALWAYS AS (lower(nickname)) STORED UNIQUE
);
ALTER TABLE mva_community_private.account_poc_nicknames ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON mva_community_private.account_poc_nicknames FROM PUBLIC,anon,authenticated;
CREATE FUNCTION mva_community_private.account_poc_member() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=''
AS $$ SELECT mva_community_private.staging_member() AND EXISTS(
 SELECT 1 FROM auth.users u WHERE u.id=auth.uid()
 AND u.raw_app_meta_data->'mva_account_profile_poc'='true'::jsonb) $$;
REVOKE ALL ON FUNCTION mva_community_private.account_poc_member() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION mva_community_private.account_poc_member() TO authenticated;

CREATE FUNCTION mva_community_private.account_poc_nick_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE n text:=nullif(btrim(NEW.raw_user_meta_data#>>'{mva_registration,nickname}'),'');
BEGIN
 IF NEW.raw_app_meta_data->'mva_account_profile_poc' IS DISTINCT FROM 'true'::jsonb THEN
   IF TG_OP='UPDATE' AND OLD.raw_app_meta_data->'mva_account_profile_poc'='true'::jsonb THEN DELETE FROM mva_community_private.account_poc_nicknames WHERE user_id=NEW.id; END IF;
   RETURN NEW;
 END IF;
 IF n IS NOT NULL AND (jsonb_typeof(NEW.raw_user_meta_data#>'{mva_registration,nickname}') IS DISTINCT FROM 'string' OR char_length(n) NOT BETWEEN 3 AND 40 OR n !~ '^[[:alnum:]_. -]+$' OR lower(n) LIKE 'mva%') THEN
   RAISE EXCEPTION 'MVA_INVALID_NICKNAME' USING ERRCODE='22023';
 END IF;
 IF TG_OP='UPDATE' AND EXISTS (SELECT 1 FROM mva_community_private.profiles p WHERE p.user_id=NEW.id) THEN
   IF n IS NULL THEN RAISE EXCEPTION 'MVA_INVALID_NICKNAME' USING ERRCODE='22023'; END IF;
   UPDATE mva_community_private.profiles SET nickname=n,updated_at=now() WHERE user_id=NEW.id AND nickname IS DISTINCT FROM n;
 END IF;
 IF n IS NULL THEN
   DELETE FROM mva_community_private.account_poc_nicknames WHERE user_id=NEW.id;
 ELSE
   INSERT INTO mva_community_private.account_poc_nicknames(user_id,nickname) VALUES(NEW.id,n)
   ON CONFLICT(user_id) DO UPDATE SET nickname=excluded.nickname;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION mva_community_private.account_poc_nick_guard() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER mva_account_poc_nick_guard AFTER INSERT OR UPDATE OF raw_user_meta_data,raw_app_meta_data ON auth.users
FOR EACH ROW EXECUTE FUNCTION mva_community_private.account_poc_nick_guard();

CREATE FUNCTION mva_community_private.account_poc_profile(p_action text,p_payload jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE me uuid:=auth.uid(); n text; p mva_community_private.profiles%ROWTYPE;
BEGIN
 IF NOT mva_community_private.account_poc_member() THEN RAISE EXCEPTION 'MVA_STAGING_ACCESS_REQUIRED' USING ERRCODE='42501'; END IF;
 IF p_payload IS NULL OR jsonb_typeof(p_payload)<>'object' OR length(p_payload::text)>1000 THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
 PERFORM 1 FROM auth.users WHERE id=me FOR UPDATE;
 SELECT nickname INTO n FROM mva_community_private.account_poc_nicknames WHERE user_id=me;
 SELECT * INTO p FROM mva_community_private.profiles WHERE user_id=me;
 IF p_action='account_profile_set' THEN
   IF (p_payload-ARRAY['accept_requests','read_receipts'])<>'{}'::jsonb OR jsonb_typeof(p_payload->'accept_requests') IS DISTINCT FROM 'boolean' OR jsonb_typeof(p_payload->'read_receipts') IS DISTINCT FROM 'boolean' THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
   IF n IS NULL OR char_length(n) NOT BETWEEN 3 AND 40 OR n !~ '^[[:alnum:]_. -]+$' OR lower(n) LIKE 'mva%' THEN RAISE EXCEPTION 'MVA_INVALID_NICKNAME'; END IF;
   PERFORM mva_community_private.hit(me,'profile_set',20,'hour');
   INSERT INTO mva_community_private.profiles(user_id,nickname,accept_requests,read_receipts)
     VALUES(me,n,(p_payload->>'accept_requests')::boolean,(p_payload->>'read_receipts')::boolean)
     ON CONFLICT(user_id) DO UPDATE SET nickname=excluded.nickname,accept_requests=excluded.accept_requests,read_receipts=excluded.read_receipts,updated_at=now()
     RETURNING * INTO p;
 ELSIF p_action<>'account_profile' OR p_payload<>'{}'::jsonb THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD';
 END IF;
 RETURN jsonb_build_object('user_id',me,'identity_source','account','nickname',coalesce(n,''),'active',p.user_id IS NOT NULL AND p.nickname=n,'accept_requests',coalesce(p.accept_requests,false),'read_receipts',coalesce(p.read_receipts,false));
END $$;
REVOKE ALL ON FUNCTION mva_community_private.account_poc_profile(text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION mva_community_private.account_poc_profile(text,jsonb) TO authenticated;

CREATE OR REPLACE FUNCTION public.mva_community(p_action text,p_payload jsonb DEFAULT '{}'::jsonb) RETURNS jsonb
LANGUAGE plpgsql SET search_path=''
AS $$
BEGIN
 IF NOT mva_community_private.staging_member() THEN RAISE EXCEPTION 'MVA_STAGING_ACCESS_REQUIRED' USING ERRCODE='42501'; END IF;
 IF p_action IN ('account_profile','account_profile_set') THEN RETURN mva_community_private.account_poc_profile(p_action,p_payload); END IF;
 IF mva_community_private.account_poc_member() THEN
   IF p_action='profile_set' THEN RAISE EXCEPTION 'MVA_ACCOUNT_PROFILE_REQUIRED' USING ERRCODE='42501'; END IF;
   IF p_action<>'counts' AND (mva_community_private.account_poc_profile('account_profile','{}'::jsonb)->>'active') IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'MVA_PROFILE_REQUIRED' USING ERRCODE='42501'; END IF;
 END IF;
 IF p_action='forum_author' THEN RETURN mva_community_private.forum_author(p_payload); END IF;
 RETURN mva_community_private.dispatch(p_action,p_payload);
END $$;

CREATE FUNCTION public.mva_community_avatar(p_action text,p_payload jsonb DEFAULT '{}'::jsonb) RETURNS jsonb
LANGUAGE plpgsql SET search_path=''
AS $$
BEGIN
 IF NOT mva_community_private.account_poc_member() OR (mva_community_private.account_poc_profile('account_profile','{}'::jsonb)->>'active') IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'MVA_STAGING_ACCESS_REQUIRED' USING ERRCODE='42501'; END IF;
 IF p_payload IS NULL OR jsonb_typeof(p_payload)<>'object' THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
 IF (p_action IN ('own','remove') AND p_payload<>'{}'::jsonb) OR (p_action='get' AND (p_payload-'ids')<>'{}'::jsonb) THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
 RETURN mva_community_private.avatar_dispatch(p_action,p_payload);
END $$;
REVOKE ALL ON FUNCTION public.mva_community_avatar(text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mva_community_avatar(text,jsonb) TO authenticated;
CREATE OR REPLACE FUNCTION mva_community_private.dispatch(p_action text, p_payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  me uuid := auth.uid();
  session_claim text := auth.jwt()->>'session_id';
  active_session_id uuid;
  other_id uuid;
  lo uuid; hi uuid;
  r mva_community_private.relationships%ROWTYPE;
  my_profile mva_community_private.profiles%ROWTYPE;
  msg mva_community_private.messages%ROWTYPE;
  mid uuid; cid uuid;
  q text; s text; b text; area text; operation text;
  page_size integer := 25; page_offset integer := 0;
  result jsonb;
  pref boolean;
BEGIN
  IF me IS NULL OR NOT mva_community_private.valid_user(me) THEN
    RAISE EXCEPTION 'MVA_AUTH_REQUIRED' USING ERRCODE='42501';
  END IF;
  -- A signed JWT can outlive logout. Do not authorize any community action
  -- unless its session still exists, belongs to the actor and has not expired.
  IF session_claim IS NULL OR NOT pg_catalog.pg_input_is_valid(session_claim,'uuid') THEN
    RAISE EXCEPTION 'MVA_AUTH_REQUIRED' USING ERRCODE='42501';
  END IF;
  active_session_id := session_claim::uuid;
  IF NOT EXISTS (
    SELECT 1 FROM auth.sessions ses
    WHERE ses.id=active_session_id AND ses.user_id=me
      AND (ses.not_after IS NULL OR ses.not_after>now())
  ) THEN
    RAISE EXCEPTION 'MVA_AUTH_REQUIRED' USING ERRCODE='42501';
  END IF;
  IF p_payload IS NULL OR jsonb_typeof(p_payload)<>'object' OR length(p_payload::text)>40000 THEN
    RAISE EXCEPTION 'MVA_INVALID_PAYLOAD' USING ERRCODE='22023';
  END IF;
  IF p_action='profile' THEN
    SELECT * INTO my_profile FROM mva_community_private.profiles WHERE user_id=me;
    RETURN jsonb_build_object('nickname',my_profile.nickname,'accept_requests',coalesce(my_profile.accept_requests,false),
      'read_receipts',coalesce(my_profile.read_receipts,false),'email_notifications',coalesce(my_profile.email_notifications,false));
  ELSIF p_action='profile_set' THEN
    IF mva_community_private.account_poc_member() THEN RAISE EXCEPTION 'MVA_ACCOUNT_PROFILE_REQUIRED' USING ERRCODE='42501'; END IF;
    -- Lock the user's settings updates; do not infer a public nickname from their email.
    PERFORM pg_advisory_xact_lock(hashtextextended('mva-community-profile:'||me::text,0));
    SELECT * INTO my_profile FROM mva_community_private.profiles WHERE user_id=me FOR UPDATE;
    q := coalesce(btrim(p_payload->>'nickname'),my_profile.nickname);
    IF q IS NULL OR char_length(q) NOT BETWEEN 3 AND 40 OR q !~ '^[[:alnum:]_. -]+$'
       OR lower(q) LIKE 'mva%' THEN
      RAISE EXCEPTION 'MVA_INVALID_NICKNAME' USING ERRCODE='22023';
    END IF;
    IF (p_payload ? 'accept_requests' AND jsonb_typeof(p_payload->'accept_requests')<>'boolean')
    OR (p_payload ? 'read_receipts' AND jsonb_typeof(p_payload->'read_receipts')<>'boolean')
    OR (p_payload ? 'email_notifications' AND jsonb_typeof(p_payload->'email_notifications')<>'boolean') THEN
      RAISE EXCEPTION 'MVA_INVALID_SETTING' USING ERRCODE='22023';
    END IF;
    PERFORM mva_community_private.hit(me,'profile_set',20,'hour');
    BEGIN
      INSERT INTO mva_community_private.profiles(user_id,nickname,accept_requests,read_receipts,email_notifications)
      VALUES(me,q,coalesce((p_payload->>'accept_requests')::boolean,my_profile.accept_requests,false),
        coalesce((p_payload->>'read_receipts')::boolean,my_profile.read_receipts,false),
        coalesce((p_payload->>'email_notifications')::boolean,my_profile.email_notifications,false))
      ON CONFLICT(user_id) DO UPDATE SET nickname=excluded.nickname,accept_requests=excluded.accept_requests,
        read_receipts=excluded.read_receipts,email_notifications=excluded.email_notifications,updated_at=now();
    EXCEPTION WHEN unique_violation THEN RAISE EXCEPTION 'MVA_NICKNAME_TAKEN' USING ERRCODE='23505';
    END;
    RETURN mva_community_private.dispatch('profile','{}'::jsonb);
  ELSIF p_action='search' THEN
    q:=lower(btrim(coalesce(p_payload->>'nickname','')));
    IF char_length(q) NOT BETWEEN 3 AND 40 THEN RAISE EXCEPTION 'MVA_INVALID_SEARCH' USING ERRCODE='22023'; END IF;
    PERFORM mva_community_private.hit(me,'search',120,'hour');
    SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) INTO result FROM (
      SELECT p.user_id,p.nickname,p.accept_requests,
        CASE WHEN rel.status='pending' THEN CASE WHEN rel.requested_by=me THEN 'outgoing' ELSE 'incoming' END
             WHEN rel.status='accepted' THEN 'accepted' ELSE 'none' END AS status
      FROM mva_community_private.profiles p
      LEFT JOIN mva_community_private.relationships rel ON rel.user_low=least(me,p.user_id) AND rel.user_high=greatest(me,p.user_id)
      WHERE p.user_id<>me AND left(lower(p.nickname),char_length(q))=q
        AND mva_community_private.valid_user(p.user_id) AND NOT mva_community_private.is_blocked(me,p.user_id)
      ORDER BY lower(p.nickname),p.user_id LIMIT 20
    ) x;
    RETURN result;
  ELSIF p_action IN ('request','accept','decline','withdraw','remove','block','unblock','send') THEN
    other_id:=(p_payload->>'user_id')::uuid;
    IF other_id IS NULL OR other_id=me OR NOT mva_community_private.valid_user(other_id) THEN
      RAISE EXCEPTION 'MVA_CONTACT_UNAVAILABLE' USING ERRCODE='P0001';
    END IF;
    lo:=least(me,other_id); hi:=greatest(me,other_id);
    PERFORM mva_community_private.pair_lock(lo,hi);
    SELECT * INTO r FROM mva_community_private.relationships WHERE user_low=lo AND user_high=hi FOR UPDATE;
    IF p_action='block' THEN
      INSERT INTO mva_community_private.blocks(blocker,blocked) VALUES(me,other_id) ON CONFLICT DO NOTHING;
      UPDATE mva_community_private.relationships SET status='removed',updated_at=now()
      WHERE user_low=lo AND user_high=hi AND status IN ('pending','accepted');
      RETURN jsonb_build_object('status','blocked');
    ELSIF p_action='unblock' THEN
      DELETE FROM mva_community_private.blocks WHERE blocker=me AND blocked=other_id;
      RETURN jsonb_build_object('status','none');
    ELSIF mva_community_private.is_blocked(lo,hi) THEN
      RAISE EXCEPTION 'MVA_CONTACT_UNAVAILABLE' USING ERRCODE='P0001';
    END IF;
    IF p_action='request' THEN
      IF NOT EXISTS(SELECT 1 FROM mva_community_private.profiles WHERE user_id=me) THEN
        RAISE EXCEPTION 'MVA_PROFILE_REQUIRED' USING ERRCODE='P0001';
      END IF;
      -- Lock recipient settings against concurrent opt-out for the duration of this action.
      SELECT accept_requests INTO pref FROM mva_community_private.profiles WHERE user_id=other_id FOR SHARE;
      IF pref IS DISTINCT FROM true THEN RAISE EXCEPTION 'MVA_CONTACT_UNAVAILABLE' USING ERRCODE='P0001'; END IF;
      IF r.status='pending' AND r.requested_by=me THEN RETURN jsonb_build_object('status','outgoing'); END IF;
      IF r.status IN ('pending','accepted') THEN RAISE EXCEPTION 'MVA_CONTACT_EXISTS' USING ERRCODE='P0001'; END IF;
      IF r.updated_at>now()-interval '24 hours' THEN RAISE EXCEPTION 'MVA_REQUEST_COOLDOWN' USING ERRCODE='P0001'; END IF;
      PERFORM mva_community_private.hit(me,'request',20,'day');
      INSERT INTO mva_community_private.relationships(user_low,user_high,requested_by,status)
      VALUES(lo,hi,me,'pending')
      ON CONFLICT(user_low,user_high) DO UPDATE SET requested_by=me,status='pending',updated_at=now();
      RETURN jsonb_build_object('status','outgoing');
    ELSIF p_action IN ('accept','decline') THEN
      IF r.status IS DISTINCT FROM 'pending' OR r.requested_by=me THEN RAISE EXCEPTION 'MVA_NOT_INCOMING' USING ERRCODE='P0001'; END IF;
      operation:=CASE WHEN p_action='accept' THEN 'accepted' ELSE 'declined' END;
    ELSIF p_action='withdraw' THEN
      IF r.status IS DISTINCT FROM 'pending' OR r.requested_by<>me THEN RAISE EXCEPTION 'MVA_NOT_OUTGOING' USING ERRCODE='P0001'; END IF;
      operation:='withdrawn';
    ELSIF p_action='remove' THEN
      IF r.status IS DISTINCT FROM 'accepted' THEN RAISE EXCEPTION 'MVA_NOT_CONTACT' USING ERRCODE='P0001'; END IF;
      operation:='removed';
    ELSE -- send
      IF r.status IS DISTINCT FROM 'accepted' THEN RAISE EXCEPTION 'MVA_NOT_CONTACT' USING ERRCODE='P0001'; END IF;
      cid:=(p_payload->>'client_id')::uuid; s:=btrim(p_payload->>'subject'); b:=btrim(p_payload->>'body');
      IF cid IS NULL OR coalesce(char_length(s),0) NOT BETWEEN 1 AND 120 OR coalesce(char_length(b),0) NOT BETWEEN 1 AND 5000 THEN
        RAISE EXCEPTION 'MVA_INVALID_MESSAGE' USING ERRCODE='22023';
      END IF;
      SELECT * INTO msg FROM mva_community_private.messages WHERE sender_id=me AND client_id=cid;
      IF msg.id IS NULL THEN
        PERFORM mva_community_private.hit(me,'send',100,'hour');
        INSERT INTO mva_community_private.messages(client_id,kind,sender_id,recipient_id,subject,body)
        VALUES(cid,'user',me,other_id,s,b) ON CONFLICT DO NOTHING;
        SELECT * INTO msg FROM mva_community_private.messages WHERE sender_id=me AND client_id=cid;
      END IF;
      IF msg.id IS NULL OR msg.kind<>'user' OR msg.recipient_id IS DISTINCT FROM other_id OR msg.subject<>s OR msg.body<>b THEN
        RAISE EXCEPTION 'MVA_IDEMPOTENCY_CONFLICT' USING ERRCODE='P0001';
      END IF;
      RETURN jsonb_build_object('id',msg.id);
    END IF;
    UPDATE mva_community_private.relationships SET status=operation,updated_at=now() WHERE user_low=lo AND user_high=hi;
    RETURN jsonb_build_object('status',operation);
  ELSIF p_action='contacts' THEN
    page_size:=least(50,greatest(1,coalesce((p_payload->>'limit')::int,25)));
    page_offset:=greatest(0,coalesce((p_payload->>'offset')::int,0));
    SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) INTO result FROM (
      SELECT p.user_id,p.nickname,
        CASE WHEN rel.status='accepted' THEN 'accepted' WHEN rel.requested_by=me THEN 'outgoing' ELSE 'incoming' END AS status,
        rel.updated_at
      FROM mva_community_private.relationships rel
      JOIN mva_community_private.profiles p ON p.user_id=CASE WHEN rel.user_low=me THEN rel.user_high ELSE rel.user_low END
      WHERE me IN (rel.user_low,rel.user_high) AND rel.status IN ('pending','accepted')
        AND NOT mva_community_private.is_blocked(me,p.user_id)
      ORDER BY rel.updated_at DESC,p.user_id LIMIT page_size OFFSET page_offset
    ) x;
    RETURN result;
  ELSIF p_action='blocks' THEN
    page_size:=least(50,greatest(1,coalesce((p_payload->>'limit')::int,25)));
    page_offset:=greatest(0,coalesce((p_payload->>'offset')::int,0));
    SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) INTO result FROM (
      SELECT bl.blocked AS user_id,p.nickname,bl.created_at FROM mva_community_private.blocks bl
      LEFT JOIN mva_community_private.profiles p ON p.user_id=bl.blocked WHERE bl.blocker=me
      ORDER BY bl.created_at DESC,bl.blocked LIMIT page_size OFFSET page_offset
    ) x;
    RETURN result;
  ELSIF p_action='counts' THEN
    RETURN jsonb_build_object(
      'unread',(SELECT count(*) FROM mva_community_private.messages WHERE recipient_id=me AND NOT recipient_deleted AND read_at IS NULL),
      'incoming',(SELECT count(*) FROM mva_community_private.relationships WHERE me IN (user_low,user_high) AND requested_by<>me AND status='pending'));
  ELSIF p_action IN ('inbox','sent') THEN
    page_size:=least(50,greatest(1,coalesce((p_payload->>'limit')::int,25)));
    page_offset:=greatest(0,coalesce((p_payload->>'offset')::int,0));
    SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) INTO result FROM (
      SELECT m.id,m.kind,m.subject,m.created_at,
        m.sender_id,m.recipient_id,sp.nickname AS sender_nickname,rp.nickname AS recipient_nickname,m.official_area,m.allow_reply,m.reply_to,
        CASE WHEN m.recipient_id=me OR (m.sender_id=me AND coalesce(rp.read_receipts,false)) THEN m.read_at ELSE NULL END AS read_at
      FROM mva_community_private.messages m
      LEFT JOIN mva_community_private.profiles sp ON sp.user_id=m.sender_id
      LEFT JOIN mva_community_private.profiles rp ON rp.user_id=m.recipient_id
      WHERE (p_action='inbox' AND m.recipient_id=me AND NOT m.recipient_deleted)
         OR (p_action='sent' AND m.sender_id=me AND NOT m.sender_deleted)
      ORDER BY m.created_at DESC,m.id DESC LIMIT page_size OFFSET page_offset
    ) x;
    RETURN result;
  ELSIF p_action IN ('message','flag','reply_official','report_message') THEN
    mid:=(p_payload->>'id')::uuid;
    SELECT * INTO msg FROM mva_community_private.messages m WHERE m.id=mid
      AND ((m.recipient_id=me AND NOT m.recipient_deleted) OR (m.sender_id=me AND NOT m.sender_deleted)) FOR UPDATE;
    IF msg.id IS NULL THEN RAISE EXCEPTION 'MVA_MESSAGE_NOT_FOUND' USING ERRCODE='P0001'; END IF;
    IF p_action='message' THEN
      IF msg.recipient_id=me AND msg.read_at IS NULL THEN
        UPDATE mva_community_private.messages SET read_at=now() WHERE id=mid RETURNING * INTO msg;
      END IF;
      SELECT coalesce(read_receipts,false) INTO pref FROM mva_community_private.profiles WHERE user_id=msg.recipient_id;
      RETURN jsonb_build_object('id',msg.id,'kind',msg.kind,'subject',msg.subject,'body',msg.body,'created_at',msg.created_at,
        'sender_id',msg.sender_id,'recipient_id',msg.recipient_id,'official_area',msg.official_area,'allow_reply',msg.allow_reply,'reply_to',msg.reply_to,
        'sender_nickname',(SELECT nickname FROM mva_community_private.profiles WHERE user_id=msg.sender_id),
        'recipient_nickname',(SELECT nickname FROM mva_community_private.profiles WHERE user_id=msg.recipient_id),
        'read_at',CASE WHEN msg.recipient_id=me OR (msg.sender_id=me AND pref) THEN msg.read_at ELSE NULL END);
    ELSIF p_action='flag' THEN
      operation:=p_payload->>'operation';
      IF operation='delete' THEN
        UPDATE mva_community_private.messages SET sender_deleted=sender_deleted OR coalesce(sender_id=me,false),
          recipient_deleted=recipient_deleted OR coalesce(recipient_id=me,false) WHERE id=mid;
      ELSIF operation IN ('read','unread') AND msg.recipient_id=me THEN
        UPDATE mva_community_private.messages SET read_at=CASE WHEN operation='read' THEN now() ELSE NULL END WHERE id=mid;
      ELSE RAISE EXCEPTION 'MVA_INVALID_MESSAGE_ACTION' USING ERRCODE='22023'; END IF;
      RETURN jsonb_build_object('ok',true);
    ELSIF p_action='report_message' THEN
      q:=btrim(p_payload->>'reason');
      IF coalesce(char_length(q),0) NOT BETWEEN 1 AND 1000 THEN RAISE EXCEPTION 'MVA_INVALID_REPORT' USING ERRCODE='22023'; END IF;
      PERFORM mva_community_private.hit(me,'report',10,'day');
      INSERT INTO mva_community_private.reports(reporter,reported_user,message_id,reason,evidence)
      VALUES(me,CASE WHEN msg.recipient_id=me THEN msg.sender_id ELSE msg.recipient_id END,mid,q,
        jsonb_build_object('kind',msg.kind,'subject',msg.subject,'body',msg.body,'created_at',msg.created_at)) RETURNING id INTO mid;
      RETURN jsonb_build_object('id',mid);
    ELSE -- reply_official
      IF msg.kind<>'official' OR msg.recipient_id IS DISTINCT FROM me OR NOT msg.allow_reply THEN
        RAISE EXCEPTION 'MVA_REPLY_NOT_ALLOWED' USING ERRCODE='P0001';
      END IF;
      area:=msg.official_area;
      cid:=(p_payload->>'client_id')::uuid; s:=btrim(p_payload->>'subject'); b:=btrim(p_payload->>'body');
      IF cid IS NULL OR coalesce(char_length(s),0) NOT BETWEEN 1 AND 120 OR coalesce(char_length(b),0) NOT BETWEEN 1 AND 5000 THEN
        RAISE EXCEPTION 'MVA_INVALID_MESSAGE' USING ERRCODE='22023';
      END IF;
      SELECT * INTO msg FROM mva_community_private.messages WHERE sender_id=me AND client_id=cid;
      IF msg.id IS NULL THEN
        PERFORM mva_community_private.hit(me,'send',100,'hour');
        INSERT INTO mva_community_private.messages(client_id,kind,sender_id,official_area,reply_to,subject,body)
        VALUES(cid,'official_reply',me,area,mid,s,b) ON CONFLICT DO NOTHING;
        SELECT * INTO msg FROM mva_community_private.messages WHERE sender_id=me AND client_id=cid;
      END IF;
      IF msg.id IS NULL OR msg.kind<>'official_reply' OR msg.reply_to IS DISTINCT FROM mid OR msg.subject<>s OR msg.body<>b THEN
        RAISE EXCEPTION 'MVA_IDEMPOTENCY_CONFLICT' USING ERRCODE='P0001';
      END IF;
      RETURN jsonb_build_object('id',msg.id);
    END IF;
  ELSIF p_action='report_user' THEN
    other_id:=(p_payload->>'user_id')::uuid; q:=btrim(p_payload->>'reason');
    IF other_id IS NULL OR other_id=me OR NOT EXISTS(SELECT 1 FROM mva_community_private.profiles WHERE user_id=other_id)
      OR coalesce(char_length(q),0) NOT BETWEEN 1 AND 1000 THEN RAISE EXCEPTION 'MVA_INVALID_REPORT' USING ERRCODE='22023'; END IF;
    PERFORM mva_community_private.hit(me,'report',10,'day');
    INSERT INTO mva_community_private.reports(reporter,reported_user,reason) VALUES(me,other_id,q) RETURNING id INTO mid;
    RETURN jsonb_build_object('id',mid);
  END IF;
  RAISE EXCEPTION 'MVA_UNKNOWN_ACTION' USING ERRCODE='22023';
END $function$
;

INSERT INTO auth.users(id,aud,role,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data)
VALUES ('9c6a2200-0000-4000-8000-000000000001','authenticated','authenticated','qa-canonical-a@example.invalid',now(),'{"mva_community_staging":true,"mva_account_profile_poc":true}','{"mva_registration":{"nickname":"QA Alpha"}}'),
('9c6a2200-0000-4000-8000-000000000002','authenticated','authenticated','qa-canonical-b@example.invalid',now(),'{"mva_community_staging":true,"mva_account_profile_poc":true}','{"mva_registration":{"nickname":"QA Beta"}}'),
('9c6a2200-0000-4000-8000-000000000003','authenticated','authenticated','qa-canonical-c@example.invalid',now(),'{"mva_community_staging":true,"mva_account_profile_poc":true}','{}');
INSERT INTO auth.sessions(id,user_id) VALUES('9c6a2200-0000-4000-9000-000000000001','9c6a2200-0000-4000-8000-000000000001'),('9c6a2200-0000-4000-9000-000000000002','9c6a2200-0000-4000-8000-000000000002'),('9c6a2200-0000-4000-9000-000000000003','9c6a2200-0000-4000-8000-000000000003');

DO $$ BEGIN
 BEGIN UPDATE auth.users SET raw_user_meta_data='{"mva_registration":{"nickname":"qa alpha"}}' WHERE id='9c6a2200-0000-4000-8000-000000000002'; RAISE EXCEPTION 'TEST_FAIL_COLLISION'; EXCEPTION WHEN unique_violation THEN NULL; END;
 BEGIN UPDATE auth.users SET raw_user_meta_data='{"mva_registration":{"nickname":"MVA Fake"}}' WHERE id='9c6a2200-0000-4000-8000-000000000002'; RAISE EXCEPTION 'TEST_FAIL_RESERVED'; EXCEPTION WHEN SQLSTATE '22023' THEN NULL; END;
END $$;
SET LOCAL ROLE authenticated;
DO $$ DECLARE p jsonb; BEGIN
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub','9c6a2200-0000-4000-8000-000000000001','role','authenticated','session_id','9c6a2200-0000-4000-9000-000000000001')::text,true);
 p:=public.mva_community('account_profile','{}'); IF p->>'nickname'<>'QA Alpha' OR p->>'active'<>'false' OR p->>'user_id'<>'9c6a2200-0000-4000-8000-000000000001' THEN RAISE EXCEPTION 'TEST_FAIL_READ'; END IF;
 BEGIN PERFORM public.mva_community('search','{"nickname":"QA"}'); RAISE EXCEPTION 'TEST_FAIL_INACTIVE'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.mva_community('account_profile_set','{"nickname":"Other","accept_requests":true,"read_receipts":false}'); RAISE EXCEPTION 'TEST_FAIL_SPOOF'; EXCEPTION WHEN raise_exception THEN IF SQLERRM<>'MVA_INVALID_PAYLOAD' THEN RAISE; END IF; END;
 p:=public.mva_community('account_profile_set','{"accept_requests":true,"read_receipts":false}'); IF p->>'active'<>'true' OR p->>'nickname'<>'QA Alpha' OR p->>'accept_requests'<>'true' THEN RAISE EXCEPTION 'TEST_FAIL_ACTIVATE'; END IF;
 BEGIN PERFORM public.mva_community('profile_set','{"nickname":"Other"}'); RAISE EXCEPTION 'TEST_FAIL_LEGACY'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM mva_community_private.dispatch('profile_set','{"nickname":"Other"}'); RAISE EXCEPTION 'TEST_FAIL_DIRECT'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub','9c6a2200-0000-4000-8000-000000000002','role','authenticated','session_id','9c6a2200-0000-4000-9000-000000000002')::text,true);
 p:=public.mva_community('account_profile_set','{"accept_requests":true,"read_receipts":false}'); IF p->>'nickname'<>'QA Beta' OR p->>'user_id'<>'9c6a2200-0000-4000-8000-000000000002' THEN RAISE EXCEPTION 'TEST_FAIL_B'; END IF;
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub','9c6a2200-0000-4000-8000-000000000003','role','authenticated','session_id','9c6a2200-0000-4000-9000-000000000003')::text,true);
 p:=public.mva_community('account_profile','{}'); IF p->>'nickname'<>'' OR p->>'active'<>'false' THEN RAISE EXCEPTION 'TEST_FAIL_MISSING'; END IF;
 BEGIN PERFORM public.mva_community('account_profile_set','{"accept_requests":true,"read_receipts":false}'); RAISE EXCEPTION 'TEST_FAIL_MISSING_SET'; EXCEPTION WHEN raise_exception THEN IF SQLERRM<>'MVA_INVALID_NICKNAME' THEN RAISE; END IF; END;
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub','9c6a2200-0000-4000-8000-000000000001','role','authenticated','session_id','9c6a2200-0000-4000-9000-000000000002')::text,true);
 BEGIN PERFORM public.mva_community('account_profile','{}'); RAISE EXCEPTION 'TEST_FAIL_SESSION'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
UPDATE auth.users SET raw_user_meta_data='{"mva_registration":{"nickname":"QA Renamed"}}' WHERE id='9c6a2200-0000-4000-8000-000000000001';
DO $$ BEGIN
 IF (SELECT nickname FROM mva_community_private.profiles WHERE user_id='9c6a2200-0000-4000-8000-000000000001')<>'QA Renamed' THEN RAISE EXCEPTION 'TEST_FAIL_SYNC'; END IF;
 BEGIN UPDATE auth.users SET raw_user_meta_data='{}' WHERE id='9c6a2200-0000-4000-8000-000000000001'; RAISE EXCEPTION 'TEST_FAIL_REMOVE_NAME'; EXCEPTION WHEN SQLSTATE '22023' THEN NULL; END;
END $$;
SET LOCAL ROLE authenticated;
DO $$ DECLARE p jsonb; BEGIN
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub','9c6a2200-0000-4000-8000-000000000001','role','authenticated','session_id','9c6a2200-0000-4000-9000-000000000001')::text,true);
 p:=public.mva_community('account_profile','{}'); IF p->>'nickname'<>'QA Renamed' THEN RAISE EXCEPTION 'TEST_FAIL_RENAMED'; END IF;
 p:=public.mva_community_avatar('own','{}'); IF p->>'visibility'<>'private' OR p->>'jpeg' IS NOT NULL THEN RAISE EXCEPTION 'TEST_FAIL_AVATAR_DEFAULT'; END IF;
 -- Synthetic format-marker only, not a decoded image; this tests access, not actual JPEG decoding.
 PERFORM public.mva_community_avatar('set','{"jpeg":"/9j/2Q==","visibility":"private"}');
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub','9c6a2200-0000-4000-8000-000000000002','role','authenticated','session_id','9c6a2200-0000-4000-9000-000000000002')::text,true);
 p:=public.mva_community_avatar('get','{"ids":["9c6a2200-0000-4000-8000-000000000001"]}'); IF p?'9c6a2200-0000-4000-8000-000000000001' THEN RAISE EXCEPTION 'TEST_FAIL_PRIVATE'; END IF;
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub','9c6a2200-0000-4000-8000-000000000001','role','authenticated','session_id','9c6a2200-0000-4000-9000-000000000001')::text,true);
 PERFORM public.mva_community_avatar('set','{"jpeg":"/9j/2Q==","visibility":"contacts"}');
 PERFORM public.mva_community('request','{"user_id":"9c6a2200-0000-4000-8000-000000000002"}');
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub','9c6a2200-0000-4000-8000-000000000002','role','authenticated','session_id','9c6a2200-0000-4000-9000-000000000002')::text,true);
 p:=public.mva_community_avatar('get','{"ids":["9c6a2200-0000-4000-8000-000000000001"]}'); IF p?'9c6a2200-0000-4000-8000-000000000001' THEN RAISE EXCEPTION 'TEST_FAIL_PENDING'; END IF;
 PERFORM public.mva_community('accept','{"user_id":"9c6a2200-0000-4000-8000-000000000001"}');
 p:=public.mva_community_avatar('get','{"ids":["9c6a2200-0000-4000-8000-000000000001"]}'); IF NOT p?'9c6a2200-0000-4000-8000-000000000001' THEN RAISE EXCEPTION 'TEST_FAIL_CONTACT'; END IF;
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub','9c6a2200-0000-4000-8000-000000000001','role','authenticated','session_id','9c6a2200-0000-4000-9000-000000000001')::text,true);
 PERFORM public.mva_community_avatar('set','{"jpeg":"/9j/2Q==","visibility":"community"}');
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub','9c6a2200-0000-4000-8000-000000000002','role','authenticated','session_id','9c6a2200-0000-4000-9000-000000000002')::text,true);
 p:=public.mva_community_avatar('get','{"ids":["9c6a2200-0000-4000-8000-000000000001"]}'); IF NOT p?'9c6a2200-0000-4000-8000-000000000001' THEN RAISE EXCEPTION 'TEST_FAIL_COMMUNITY'; END IF;
 PERFORM public.mva_community('block','{"user_id":"9c6a2200-0000-4000-8000-000000000001"}');
 p:=public.mva_community_avatar('get','{"ids":["9c6a2200-0000-4000-8000-000000000001"]}'); IF p?'9c6a2200-0000-4000-8000-000000000001' THEN RAISE EXCEPTION 'TEST_FAIL_BLOCK'; END IF;
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub','9c6a2200-0000-4000-8000-000000000001','role','authenticated','session_id','9c6a2200-0000-4000-9000-000000000001')::text,true);
 PERFORM public.mva_community_avatar('remove','{}');p:=public.mva_community_avatar('own','{}'); IF p->>'jpeg' IS NOT NULL THEN RAISE EXCEPTION 'TEST_FAIL_DELETE'; END IF;
 PERFORM set_config('request.jwt.claims',jsonb_build_object('sub','9c6a2200-0000-4000-8000-000000000003','role','authenticated','session_id','9c6a2200-0000-4000-9000-000000000003')::text,true);
 BEGIN PERFORM public.mva_community_avatar('get','{"ids":["9c6a2200-0000-4000-8000-000000000001"]}'); RAISE EXCEPTION 'TEST_FAIL_INACTIVE_AVATAR'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;

ROLLBACK;
SELECT 'all assertions completed' AS result, (SELECT count(*) FROM auth.users) as remaining_users, to_regprocedure('public.mva_community_avatar(text,jsonb)') IS NULL as temporary_rpc_removed;
