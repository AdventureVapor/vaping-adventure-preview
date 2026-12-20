-- MVA Community foundation 0.1 (20.12.2026)
-- TEST FIRST. Preview and production share a database; do not execute in production without approval.
-- Private schema is NOT to be added to the exposed PostgREST schemas.
CREATE SCHEMA mva_community_private;
REVOKE ALL ON SCHEMA mva_community_private FROM PUBLIC, anon, authenticated, service_role;
GRANT USAGE ON SCHEMA mva_community_private TO authenticated, service_role;

CREATE TABLE mva_community_private.profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nickname text NOT NULL CHECK (char_length(nickname) BETWEEN 3 AND 40 AND nickname = btrim(nickname)),
  accept_requests boolean NOT NULL DEFAULT false,
  read_receipts boolean NOT NULL DEFAULT false,
  email_notifications boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX mva_community_nickname_unique ON mva_community_private.profiles (lower(nickname));
CREATE INDEX mva_community_nickname_prefix ON mva_community_private.profiles (lower(nickname) text_pattern_ops);

CREATE TABLE mva_community_private.relationships (
  user_low uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_high uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  requested_by uuid NOT NULL,
  status text NOT NULL CHECK (status IN ('pending','accepted','declined','withdrawn','removed')),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_low,user_high),
  CHECK (user_low < user_high AND requested_by IN (user_low,user_high))
);
CREATE INDEX mva_community_relationship_high_idx ON mva_community_private.relationships (user_high,status);
CREATE TABLE mva_community_private.blocks (
  blocker uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  blocked uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (blocker,blocked),
  CHECK (blocker <> blocked)
);
CREATE INDEX mva_community_blocked_idx ON mva_community_private.blocks (blocked,blocker);

CREATE TABLE mva_community_private.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Client-generated idempotency UUID (user messages) or server batch UUID (official messages).
  client_id uuid NOT NULL,
  kind text NOT NULL CHECK (kind IN ('user','official','official_reply')),
  sender_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  recipient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  official_area text CHECK (official_area IN ('system','education','adventure')),
  allow_reply boolean NOT NULL DEFAULT false,
  reply_to uuid REFERENCES mva_community_private.messages(id) ON DELETE CASCADE,
  subject text NOT NULL CHECK (char_length(btrim(subject)) BETWEEN 1 AND 120),
  body text NOT NULL CHECK (char_length(btrim(body)) BETWEEN 1 AND 5000),
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz,
  sender_deleted boolean NOT NULL DEFAULT false,
  recipient_deleted boolean NOT NULL DEFAULT false,
  CHECK (
    (kind='user' AND sender_id IS NOT NULL AND recipient_id IS NOT NULL AND sender_id<>recipient_id AND official_area IS NULL AND NOT allow_reply AND reply_to IS NULL)
    OR (kind='official' AND sender_id IS NULL AND recipient_id IS NOT NULL AND official_area IS NOT NULL AND reply_to IS NULL)
    OR (kind='official_reply' AND sender_id IS NOT NULL AND recipient_id IS NULL AND official_area IS NOT NULL AND NOT allow_reply AND reply_to IS NOT NULL)
  )
);
CREATE UNIQUE INDEX mva_community_sender_idempotency ON mva_community_private.messages (sender_id,client_id) WHERE sender_id IS NOT NULL;
CREATE UNIQUE INDEX mva_community_official_idempotency ON mva_community_private.messages (recipient_id,client_id) WHERE kind='official';
CREATE INDEX mva_community_inbox_idx ON mva_community_private.messages (recipient_id,created_at DESC,id DESC) WHERE NOT recipient_deleted;
CREATE INDEX mva_community_sent_idx ON mva_community_private.messages (sender_id,created_at DESC,id DESC) WHERE NOT sender_deleted;
CREATE INDEX mva_community_recipient_fk_idx ON mva_community_private.messages (recipient_id);
CREATE INDEX mva_community_sender_fk_idx ON mva_community_private.messages (sender_id);
CREATE INDEX mva_community_reply_idx ON mva_community_private.messages (reply_to) WHERE reply_to IS NOT NULL;
CREATE TABLE mva_community_private.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reported_user uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  message_id uuid REFERENCES mva_community_private.messages(id) ON DELETE SET NULL,
  reason text NOT NULL CHECK (char_length(btrim(reason)) BETWEEN 1 AND 1000),
  -- Only a message visible to the reporter can be captured. No general moderation access.
  evidence jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','reviewed','closed'))
);
CREATE INDEX mva_community_reports_reporter_idx ON mva_community_private.reports (reporter,created_at DESC);
CREATE INDEX mva_community_reports_target_idx ON mva_community_private.reports (reported_user);
CREATE INDEX mva_community_reports_message_idx ON mva_community_private.reports (message_id);
CREATE TABLE mva_community_private.rate_limits (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action text NOT NULL,
  bucket timestamptz NOT NULL,
  hits integer NOT NULL CHECK (hits>0),
  PRIMARY KEY (user_id,action,bucket)
);

-- Deny all direct reads/writes; no policies intentionally. Only reviewed RPC methods access rows.
ALTER TABLE mva_community_private.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE mva_community_private.relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE mva_community_private.blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE mva_community_private.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE mva_community_private.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE mva_community_private.rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA mva_community_private FROM PUBLIC, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA mva_community_private REVOKE ALL ON TABLES FROM PUBLIC, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA mva_community_private REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC, anon, authenticated, service_role;

-- A verified, non-anonymous, currently unbanned Auth account. No authorization from user_metadata.
CREATE FUNCTION mva_community_private.valid_user(p_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY INVOKER SET search_path=''
AS $$ SELECT EXISTS (
  SELECT 1 FROM auth.users u WHERE u.id=p_id AND NOT u.is_anonymous
  AND u.email_confirmed_at IS NOT NULL AND (u.banned_until IS NULL OR u.banned_until<=now())
) $$;
CREATE FUNCTION mva_community_private.pair_lock(a uuid,b uuid) RETURNS void
LANGUAGE sql SECURITY INVOKER SET search_path=''
AS $$ SELECT pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('mva-community:'||least(a,b)::text||':'||greatest(a,b)::text,0)) $$;
CREATE FUNCTION mva_community_private.is_blocked(a uuid,b uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY INVOKER SET search_path=''
AS $$ SELECT EXISTS(SELECT 1 FROM mva_community_private.blocks x WHERE (x.blocker=a AND x.blocked=b) OR (x.blocker=b AND x.blocked=a)) $$;
CREATE FUNCTION mva_community_private.hit(p_user uuid,p_action text,p_max integer,p_period text) RETURNS void
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE n integer;
BEGIN
  INSERT INTO mva_community_private.rate_limits(user_id,action,bucket,hits)
  VALUES (p_user,p_action,date_trunc(p_period,now()),1)
  ON CONFLICT(user_id,action,bucket) DO UPDATE SET hits=rate_limits.hits+1
  WHERE rate_limits.hits<p_max RETURNING hits INTO n;
  IF n IS NULL THEN RAISE EXCEPTION 'MVA_RATE_LIMIT' USING ERRCODE='P0001'; END IF;
END $$;

-- Central RPC: no client-supplied actor or sender ID is trusted.
CREATE FUNCTION mva_community_private.dispatch(p_action text,p_payload jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
  me uuid := auth.uid();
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
  IF p_payload IS NULL OR jsonb_typeof(p_payload)<>'object' OR length(p_payload::text)>40000 THEN
    RAISE EXCEPTION 'MVA_INVALID_PAYLOAD' USING ERRCODE='22023';
  END IF;
  IF p_action='profile' THEN
    SELECT * INTO my_profile FROM mva_community_private.profiles WHERE user_id=me;
    RETURN jsonb_build_object('nickname',my_profile.nickname,'accept_requests',coalesce(my_profile.accept_requests,false),
      'read_receipts',coalesce(my_profile.read_receipts,false),'email_notifications',coalesce(my_profile.email_notifications,false));
  ELSIF p_action='profile_set' THEN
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
END $$;

-- Separate server-only official delivery. Explicit recipients; no auto-broadcast from browser.
-- A trusted administration service must perform its own operator authorization + audience review.
CREATE FUNCTION mva_community_private.deliver_official(p_batch uuid,p_recipients uuid[],p_area text,p_subject text,p_body text,p_allow_reply boolean)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE n int; s text:=btrim(p_subject); b text:=btrim(p_body);
BEGIN
  n:=cardinality(p_recipients);
  IF p_batch IS NULL OR coalesce(n,0) NOT BETWEEN 1 AND 500 OR p_area IS NULL OR p_area NOT IN ('system','education','adventure')
     OR coalesce(char_length(s),0) NOT BETWEEN 1 AND 120 OR coalesce(char_length(b),0) NOT BETWEEN 1 AND 5000
     OR p_allow_reply IS NULL OR (p_allow_reply AND n<>1)
     OR EXISTS(SELECT 1 FROM unnest(p_recipients) x(id) WHERE x.id IS NULL OR NOT mva_community_private.valid_user(x.id))
     OR n<>(SELECT count(DISTINCT x.id) FROM unnest(p_recipients) x(id)) THEN
    RAISE EXCEPTION 'MVA_INVALID_OFFICIAL_MESSAGE' USING ERRCODE='22023';
  END IF;
  -- Deliberate exceptions to contact/blocked/request preferences, only in this server-only function.
  INSERT INTO mva_community_private.messages(client_id,kind,recipient_id,official_area,allow_reply,subject,body)
  SELECT p_batch,'official',x.id,p_area,p_allow_reply,s,b FROM unnest(p_recipients) x(id)
  ON CONFLICT DO NOTHING;
  IF EXISTS(SELECT 1 FROM mva_community_private.messages m WHERE m.kind='official' AND m.client_id=p_batch
    AND m.recipient_id=ANY(p_recipients) AND (m.subject<>s OR m.body<>b OR m.official_area<>p_area OR m.allow_reply<>p_allow_reply))
    THEN RAISE EXCEPTION 'MVA_IDEMPOTENCY_CONFLICT' USING ERRCODE='P0001'; END IF;
  RETURN jsonb_build_object('recipients',n,'batch_id',p_batch);
END $$;

-- No broad moderation endpoint or service-key exposure. Only official replies are returned.
CREATE FUNCTION mva_community_private.official_replies(p_limit int,p_offset int) RETURNS jsonb
LANGUAGE sql SECURITY DEFINER SET search_path='' AS $$
  SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) FROM (
    SELECT m.id,m.sender_id,p.nickname,m.official_area,m.reply_to,m.subject,m.body,m.created_at
    FROM mva_community_private.messages m LEFT JOIN mva_community_private.profiles p ON p.user_id=m.sender_id
    WHERE m.kind='official_reply' ORDER BY m.created_at DESC,m.id DESC
    LIMIT least(50,greatest(1,coalesce(p_limit,25))) OFFSET greatest(0,coalesce(p_offset,0))
  ) x
$$;

-- Public functions are SECURITY INVOKER wrappers; all definer code is in the private schema.
CREATE FUNCTION public.mva_community(p_action text,p_payload jsonb DEFAULT '{}'::jsonb)
RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path=''
AS $$ SELECT mva_community_private.dispatch(p_action,p_payload) $$;
CREATE FUNCTION public.mva_community_official_send(p_batch uuid,p_recipients uuid[],p_area text,p_subject text,p_body text,p_allow_reply boolean DEFAULT false)
RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path=''
AS $$ SELECT mva_community_private.deliver_official(p_batch,p_recipients,p_area,p_subject,p_body,p_allow_reply) $$;
CREATE FUNCTION public.mva_community_official_replies(p_limit int DEFAULT 25,p_offset int DEFAULT 0)
RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path=''
AS $$ SELECT mva_community_private.official_replies(p_limit,p_offset) $$;

REVOKE ALL ON ALL FUNCTIONS IN SCHEMA mva_community_private FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION mva_community_private.dispatch(text,jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION mva_community_private.deliver_official(uuid,uuid[],text,text,text,boolean) TO service_role;
GRANT EXECUTE ON FUNCTION mva_community_private.official_replies(int,int) TO service_role;

REVOKE ALL ON FUNCTION public.mva_community(text,jsonb) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.mva_community_official_send(uuid,uuid[],text,text,text,boolean) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.mva_community_official_replies(int,int) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.mva_community(text,jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.mva_community_official_send(uuid,uuid[],text,text,text,boolean) TO service_role;
GRANT EXECUTE ON FUNCTION public.mva_community_official_replies(int,int) TO service_role;
