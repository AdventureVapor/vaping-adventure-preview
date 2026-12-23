-- Candidate for a fresh Preview schema. Run in one transaction. No grants to individual users.
create schema mva_preview_private;
revoke all on schema mva_preview_private from public, anon, authenticated;
create table mva_preview_private.avatars (
  user_id uuid not null ,
  jpeg text not null ,
  visibility text default 'private'::text not null,
  CHECK (((length(jpeg) >= 16) AND (length(jpeg) <= 65536))),
  PRIMARY KEY (user_id),
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CHECK ((visibility = ANY (ARRAY['private'::text, 'contacts'::text, 'community'::text])))
);
alter table mva_preview_private.avatars enable row level security;
create table mva_preview_private.blocks (
  blocker uuid not null ,
  blocked uuid not null ,
  created_at timestamptz default now() not null,
  FOREIGN KEY (blocked) REFERENCES auth.users(id) ON DELETE CASCADE,
  FOREIGN KEY (blocker) REFERENCES auth.users(id) ON DELETE CASCADE,
  CHECK ((blocker <> blocked)),
  PRIMARY KEY (blocker, blocked)
);
alter table mva_preview_private.blocks enable row level security;
create table mva_preview_private.messages (
  id uuid default gen_random_uuid() not null ,
  client_id uuid not null ,
  kind text not null ,
  sender_id uuid ,
  recipient_id uuid ,
  official_area text ,
  allow_reply bool default false not null ,
  reply_to uuid ,
  subject text not null ,
  body text not null ,
  created_at timestamptz default now() not null ,
  read_at timestamptz ,
  sender_deleted bool default false not null ,
  recipient_deleted bool default false not null,
  CHECK (((char_length(btrim(body)) >= 1) AND (char_length(btrim(body)) <= 5000))),
  CHECK ((((kind = 'user'::text) AND (sender_id IS NOT NULL) AND (recipient_id IS NOT NULL) AND (sender_id <> recipient_id) AND (official_area IS NULL) AND (NOT allow_reply) AND (reply_to IS NULL)) OR ((kind = 'official'::text) AND (sender_id IS NULL) AND (recipient_id IS NOT NULL) AND (official_area IS NOT NULL) AND (reply_to IS NULL)) OR ((kind = 'official_reply'::text) AND (sender_id IS NOT NULL) AND (recipient_id IS NULL) AND (official_area IS NOT NULL) AND (NOT allow_reply) AND (reply_to IS NOT NULL)))),
  CHECK ((kind = ANY (ARRAY['user'::text, 'official'::text, 'official_reply'::text]))),
  CHECK ((official_area = ANY (ARRAY['system'::text, 'education'::text, 'adventure'::text]))),
  PRIMARY KEY (id),
  FOREIGN KEY (recipient_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  FOREIGN KEY (reply_to) REFERENCES mva_preview_private.messages(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CHECK (((char_length(btrim(subject)) >= 1) AND (char_length(btrim(subject)) <= 120)))
);
alter table mva_preview_private.messages enable row level security;
create table mva_preview_private.profiles (
  user_id uuid not null ,
  nickname text not null ,
  accept_requests bool default false not null ,
  read_receipts bool default false not null ,
  email_notifications bool default false not null ,
  updated_at timestamptz default now() not null,
  CHECK ((((char_length(nickname) >= 3) AND (char_length(nickname) <= 40)) AND (nickname = btrim(nickname)))),
  PRIMARY KEY (user_id),
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);
alter table mva_preview_private.profiles enable row level security;
create table mva_preview_private.rate_limits (
  user_id uuid not null ,
  action text not null ,
  bucket timestamptz not null ,
  hits int4 not null,
  CHECK ((hits > 0)),
  PRIMARY KEY (user_id, action, bucket),
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);
alter table mva_preview_private.rate_limits enable row level security;
create table mva_preview_private.relationships (
  user_low uuid not null ,
  user_high uuid not null ,
  requested_by uuid not null ,
  status text not null ,
  updated_at timestamptz default now() not null,
  CHECK (((user_low < user_high) AND ((requested_by = user_low) OR (requested_by = user_high)))),
  PRIMARY KEY (user_low, user_high),
  CHECK ((status = ANY (ARRAY['pending'::text, 'accepted'::text, 'declined'::text, 'withdrawn'::text, 'removed'::text]))),
  FOREIGN KEY (user_high) REFERENCES auth.users(id) ON DELETE CASCADE,
  FOREIGN KEY (user_low) REFERENCES auth.users(id) ON DELETE CASCADE
);
alter table mva_preview_private.relationships enable row level security;
create table mva_preview_private.reports (
  id uuid default gen_random_uuid() not null ,
  reporter uuid not null ,
  reported_user uuid ,
  message_id uuid ,
  reason text not null ,
  evidence jsonb ,
  created_at timestamptz default now() not null ,
  status text default 'pending'::text not null,
  FOREIGN KEY (message_id) REFERENCES mva_preview_private.messages(id) ON DELETE SET NULL,
  PRIMARY KEY (id),
  CHECK (((char_length(btrim(reason)) >= 1) AND (char_length(btrim(reason)) <= 1000))),
  FOREIGN KEY (reported_user) REFERENCES auth.users(id) ON DELETE SET NULL,
  FOREIGN KEY (reporter) REFERENCES auth.users(id) ON DELETE CASCADE,
  CHECK ((status = ANY (ARRAY['pending'::text, 'reviewed'::text, 'closed'::text])))
);
alter table mva_preview_private.reports enable row level security;
create unique index preview_sender_key on mva_preview_private.messages(sender_id,client_id) where sender_id is not null;
create unique index preview_official_key on mva_preview_private.messages(recipient_id,client_id) where kind='official';
create unique index preview_name_key on mva_preview_private.profiles(lower(nickname));
create index preview_received on mva_preview_private.messages(recipient_id,created_at desc);
create index preview_sent on mva_preview_private.messages(sender_id,created_at desc);
alter table mva_preview_private.profiles add column activated_at timestamptz not null default now();
revoke all on all tables in schema mva_preview_private from public,anon,authenticated;

create function mva_preview_private.invited(p_id uuid) returns boolean language sql stable set search_path='' as $$
 select exists(select 1 from auth.users u where u.id=p_id and u.is_anonymous=false and u.deleted_at is null
 and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until<=now())
 and u.raw_app_meta_data->'mva_community_preview'='true'::jsonb)
$$;
create function mva_preview_private.member() returns boolean language sql stable set search_path='' as $$
 select mva_preview_private.invited(auth.uid()) and exists(select from auth.sessions s where
 s.user_id=auth.uid() and s.id::text=auth.jwt()->>'session_id' and (s.not_after is null or s.not_after>now()))
$$;
create function mva_preview_private.valid_user(p_id uuid) returns boolean language sql stable set search_path='' as $$
 select mva_preview_private.invited(p_id) and exists(select from mva_preview_private.profiles p
 join auth.users u on u.id=p.user_id where p.user_id=p_id and p.nickname=btrim(u.raw_user_meta_data#>>'{mva_registration,nickname}'))
$$;

CREATE FUNCTION mva_preview_private.hit(p_user uuid, p_action text, p_max integer, p_period text)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
DECLARE n integer;
BEGIN
  INSERT INTO mva_preview_private.rate_limits(user_id,action,bucket,hits)
  VALUES (p_user,p_action,date_trunc(p_period,now()),1)
  ON CONFLICT(user_id,action,bucket) DO UPDATE SET hits=rate_limits.hits+1
  WHERE rate_limits.hits<p_max RETURNING hits INTO n;
  IF n IS NULL THEN RAISE EXCEPTION 'MVA_RATE_LIMIT' USING ERRCODE='P0001'; END IF;
END $function$
;
CREATE FUNCTION mva_preview_private.pair_lock(a uuid, b uuid)
 RETURNS void
 LANGUAGE sql
 SET search_path TO ''
AS $function$ SELECT pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('mva-community:'||least(a,b)::text||':'||greatest(a,b)::text,0)) $function$
;
CREATE FUNCTION mva_preview_private.is_blocked(a uuid, b uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$ SELECT EXISTS(SELECT 1 FROM mva_preview_private.blocks x WHERE (x.blocker=a AND x.blocked=b) OR (x.blocker=b AND x.blocked=a)) $function$
;
CREATE FUNCTION mva_preview_private.valid_jpeg(p text)
 RETURNS boolean
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
DECLARE b bytea; n int; i int:=2; marker int; seg int; found boolean:=false; h int; w int;
BEGIN
 IF p IS NULL OR length(p) NOT BETWEEN 16 AND 65536 OR p !~ '^[A-Za-z0-9+/]+={0,2}$' THEN RETURN false; END IF;
 b:=decode(p,'base64'); n:=octet_length(b);
 IF n<16 OR n>49152 OR get_byte(b,0)<>255 OR get_byte(b,1)<>216 OR get_byte(b,n-2)<>255 OR get_byte(b,n-1)<>217 THEN RETURN false; END IF;
 WHILE i<n-2 LOOP
   IF get_byte(b,i)<>255 THEN RETURN false; END IF;
   WHILE i<n-2 AND get_byte(b,i)=255 LOOP i:=i+1; END LOOP;
   IF i>=n-2 THEN RETURN false; END IF;
   marker:=get_byte(b,i);i:=i+1;
   IF i+1>=n-2 THEN RETURN false; END IF;
   seg:=get_byte(b,i)*256+get_byte(b,i+1);
   IF seg<2 OR i+seg>n-2 THEN RETURN false; END IF;
   IF marker IN (192,194) THEN
     IF found OR seg<8 OR get_byte(b,i+2)<>8 THEN RETURN false; END IF;
     h:=get_byte(b,i+3)*256+get_byte(b,i+4); w:=get_byte(b,i+5)*256+get_byte(b,i+6);
     IF h<>128 OR w<>128 THEN RETURN false; END IF;
     found:=true;
   ELSIF marker=218 THEN
     RETURN found AND i+seg<n-2;
   ELSIF marker NOT IN (196,219,221,224,238) THEN RETURN false;
   END IF;
   i:=i+seg;
 END LOOP;
 RETURN false;
EXCEPTION WHEN OTHERS THEN RETURN false;
END $function$
;
CREATE FUNCTION mva_preview_private.dispatch(p_action text, p_payload jsonb)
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
  r mva_preview_private.relationships%ROWTYPE;
  my_profile mva_preview_private.profiles%ROWTYPE;
  msg mva_preview_private.messages%ROWTYPE;
  mid uuid; cid uuid;
  q text; s text; b text; area text; operation text;
  page_size integer := 25; page_offset integer := 0;
  result jsonb;
  pref boolean;
BEGIN
  IF me IS NULL OR NOT mva_preview_private.valid_user(me) THEN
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
    SELECT * INTO my_profile FROM mva_preview_private.profiles WHERE user_id=me;
    RETURN jsonb_build_object('nickname',my_profile.nickname,'accept_requests',coalesce(my_profile.accept_requests,false),
      'read_receipts',coalesce(my_profile.read_receipts,false),'email_notifications',coalesce(my_profile.email_notifications,false));
  ELSIF p_action='profile_set' THEN
    -- Lock the user's settings updates; do not infer a public nickname from their email.
    PERFORM pg_advisory_xact_lock(hashtextextended('mva-community-profile:'||me::text,0));
    SELECT * INTO my_profile FROM mva_preview_private.profiles WHERE user_id=me FOR UPDATE;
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
    PERFORM mva_preview_private.hit(me,'profile_set',20,'hour');
    BEGIN
      INSERT INTO mva_preview_private.profiles(user_id,nickname,accept_requests,read_receipts,email_notifications)
      VALUES(me,q,coalesce((p_payload->>'accept_requests')::boolean,my_profile.accept_requests,false),
        coalesce((p_payload->>'read_receipts')::boolean,my_profile.read_receipts,false),
        coalesce((p_payload->>'email_notifications')::boolean,my_profile.email_notifications,false))
      ON CONFLICT(user_id) DO UPDATE SET nickname=excluded.nickname,accept_requests=excluded.accept_requests,
        read_receipts=excluded.read_receipts,email_notifications=excluded.email_notifications,updated_at=now();
    EXCEPTION WHEN unique_violation THEN RAISE EXCEPTION 'MVA_NICKNAME_TAKEN' USING ERRCODE='23505';
    END;
    RETURN mva_preview_private.dispatch('profile','{}'::jsonb);
  ELSIF p_action='search' THEN
    q:=lower(btrim(coalesce(p_payload->>'nickname','')));
    IF char_length(q) NOT BETWEEN 3 AND 40 THEN RAISE EXCEPTION 'MVA_INVALID_SEARCH' USING ERRCODE='22023'; END IF;
    PERFORM mva_preview_private.hit(me,'search',120,'hour');
    SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) INTO result FROM (
      SELECT p.user_id,p.nickname,p.accept_requests,
        CASE WHEN rel.status='pending' THEN CASE WHEN rel.requested_by=me THEN 'outgoing' ELSE 'incoming' END
             WHEN rel.status='accepted' THEN 'accepted' ELSE 'none' END AS status
      FROM mva_preview_private.profiles p
      LEFT JOIN mva_preview_private.relationships rel ON rel.user_low=least(me,p.user_id) AND rel.user_high=greatest(me,p.user_id)
      WHERE p.user_id<>me AND left(lower(p.nickname),char_length(q))=q
        AND mva_preview_private.valid_user(p.user_id) AND NOT mva_preview_private.is_blocked(me,p.user_id)
      ORDER BY lower(p.nickname),p.user_id LIMIT 20
    ) x;
    RETURN result;
  ELSIF p_action IN ('request','accept','decline','withdraw','remove','block','unblock','send') THEN
    other_id:=(p_payload->>'user_id')::uuid;
    IF other_id IS NULL OR other_id=me OR NOT mva_preview_private.valid_user(other_id) THEN
      RAISE EXCEPTION 'MVA_CONTACT_UNAVAILABLE' USING ERRCODE='P0001';
    END IF;
    lo:=least(me,other_id); hi:=greatest(me,other_id);
    PERFORM mva_preview_private.pair_lock(lo,hi);
    SELECT * INTO r FROM mva_preview_private.relationships WHERE user_low=lo AND user_high=hi FOR UPDATE;
    IF p_action='block' THEN
      INSERT INTO mva_preview_private.blocks(blocker,blocked) VALUES(me,other_id) ON CONFLICT DO NOTHING;
      UPDATE mva_preview_private.relationships SET status='removed',updated_at=now()
      WHERE user_low=lo AND user_high=hi AND status IN ('pending','accepted');
      RETURN jsonb_build_object('status','blocked');
    ELSIF p_action='unblock' THEN
      DELETE FROM mva_preview_private.blocks WHERE blocker=me AND blocked=other_id;
      RETURN jsonb_build_object('status','none');
    ELSIF mva_preview_private.is_blocked(lo,hi) THEN
      RAISE EXCEPTION 'MVA_CONTACT_UNAVAILABLE' USING ERRCODE='P0001';
    END IF;
    IF p_action='request' THEN
      IF NOT EXISTS(SELECT 1 FROM mva_preview_private.profiles WHERE user_id=me) THEN
        RAISE EXCEPTION 'MVA_PROFILE_REQUIRED' USING ERRCODE='P0001';
      END IF;
      -- Lock recipient settings against concurrent opt-out for the duration of this action.
      SELECT accept_requests INTO pref FROM mva_preview_private.profiles WHERE user_id=other_id FOR SHARE;
      IF pref IS DISTINCT FROM true THEN RAISE EXCEPTION 'MVA_CONTACT_UNAVAILABLE' USING ERRCODE='P0001'; END IF;
      IF r.status='pending' AND r.requested_by=me THEN RETURN jsonb_build_object('status','outgoing'); END IF;
      IF r.status IN ('pending','accepted') THEN RAISE EXCEPTION 'MVA_CONTACT_EXISTS' USING ERRCODE='P0001'; END IF;
      IF r.updated_at>now()-interval '24 hours' THEN RAISE EXCEPTION 'MVA_REQUEST_COOLDOWN:%', ceil(extract(epoch from (r.updated_at + interval '24 hours' - now())))::integer USING ERRCODE='P0001'; END IF;
      PERFORM mva_preview_private.hit(me,'request',20,'day');
      INSERT INTO mva_preview_private.relationships(user_low,user_high,requested_by,status)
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
      SELECT * INTO msg FROM mva_preview_private.messages WHERE sender_id=me AND client_id=cid;
      IF msg.id IS NULL THEN
        PERFORM mva_preview_private.hit(me,'send',100,'hour');
        INSERT INTO mva_preview_private.messages(client_id,kind,sender_id,recipient_id,subject,body)
        VALUES(cid,'user',me,other_id,s,b) ON CONFLICT DO NOTHING;
        SELECT * INTO msg FROM mva_preview_private.messages WHERE sender_id=me AND client_id=cid;
      END IF;
      IF msg.id IS NULL OR msg.kind<>'user' OR msg.recipient_id IS DISTINCT FROM other_id OR msg.subject<>s OR msg.body<>b THEN
        RAISE EXCEPTION 'MVA_IDEMPOTENCY_CONFLICT' USING ERRCODE='P0001';
      END IF;
      RETURN jsonb_build_object('id',msg.id);
    END IF;
    UPDATE mva_preview_private.relationships SET status=operation,updated_at=now() WHERE user_low=lo AND user_high=hi;
    RETURN jsonb_build_object('status',operation);
  ELSIF p_action='contacts' THEN
    page_size:=least(50,greatest(1,coalesce((p_payload->>'limit')::int,25)));
    page_offset:=greatest(0,coalesce((p_payload->>'offset')::int,0));
    SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) INTO result FROM (
      SELECT p.user_id,p.nickname,
        CASE WHEN rel.status='accepted' THEN 'accepted' WHEN rel.requested_by=me THEN 'outgoing' ELSE 'incoming' END AS status,
        rel.updated_at
      FROM mva_preview_private.relationships rel
      JOIN mva_preview_private.profiles p ON p.user_id=CASE WHEN rel.user_low=me THEN rel.user_high ELSE rel.user_low END
      WHERE me IN (rel.user_low,rel.user_high) AND mva_preview_private.valid_user(p.user_id) AND rel.status IN ('pending','accepted')
        AND NOT mva_preview_private.is_blocked(me,p.user_id)
      ORDER BY rel.updated_at DESC,p.user_id LIMIT page_size OFFSET page_offset
    ) x;
    RETURN result;
  ELSIF p_action='blocks' THEN
    page_size:=least(50,greatest(1,coalesce((p_payload->>'limit')::int,25)));
    page_offset:=greatest(0,coalesce((p_payload->>'offset')::int,0));
    SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) INTO result FROM (
      SELECT bl.blocked AS user_id,p.nickname,bl.created_at FROM mva_preview_private.blocks bl
      LEFT JOIN mva_preview_private.profiles p ON p.user_id=bl.blocked WHERE bl.blocker=me
      ORDER BY bl.created_at DESC,bl.blocked LIMIT page_size OFFSET page_offset
    ) x;
    RETURN result;
  ELSIF p_action='counts' THEN
    RETURN jsonb_build_object(
      'unread',(SELECT count(*) FROM mva_preview_private.messages WHERE recipient_id=me AND NOT recipient_deleted AND read_at IS NULL),
      'incoming',(SELECT count(*) FROM mva_preview_private.relationships WHERE me IN (user_low,user_high) AND requested_by<>me AND status='pending'));
  ELSIF p_action IN ('inbox','sent') THEN
    page_size:=least(50,greatest(1,coalesce((p_payload->>'limit')::int,25)));
    page_offset:=greatest(0,coalesce((p_payload->>'offset')::int,0));
    SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) INTO result FROM (
      SELECT m.id,m.kind,m.subject,m.created_at,
        m.sender_id,m.recipient_id,sp.nickname AS sender_nickname,rp.nickname AS recipient_nickname,m.official_area,m.allow_reply,m.reply_to,
        CASE WHEN m.recipient_id=me OR (m.sender_id=me AND coalesce(rp.read_receipts,false)) THEN m.read_at ELSE NULL END AS read_at
      FROM mva_preview_private.messages m
      LEFT JOIN mva_preview_private.profiles sp ON sp.user_id=m.sender_id
      LEFT JOIN mva_preview_private.profiles rp ON rp.user_id=m.recipient_id
      WHERE (p_action='inbox' AND m.recipient_id=me AND NOT m.recipient_deleted)
         OR (p_action='sent' AND m.sender_id=me AND NOT m.sender_deleted)
      ORDER BY m.created_at DESC,m.id DESC LIMIT page_size OFFSET page_offset
    ) x;
    RETURN result;
  ELSIF p_action IN ('message','flag','reply_official','report_message') THEN
    mid:=(p_payload->>'id')::uuid;
    SELECT * INTO msg FROM mva_preview_private.messages m WHERE m.id=mid
      AND ((m.recipient_id=me AND NOT m.recipient_deleted) OR (m.sender_id=me AND NOT m.sender_deleted)) FOR UPDATE;
    IF msg.id IS NULL THEN RAISE EXCEPTION 'MVA_MESSAGE_NOT_FOUND' USING ERRCODE='P0001'; END IF;
    IF p_action='message' THEN
      IF msg.recipient_id=me AND msg.read_at IS NULL THEN
        UPDATE mva_preview_private.messages SET read_at=now() WHERE id=mid RETURNING * INTO msg;
      END IF;
      SELECT coalesce(read_receipts,false) INTO pref FROM mva_preview_private.profiles WHERE user_id=msg.recipient_id;
      RETURN jsonb_build_object('id',msg.id,'kind',msg.kind,'subject',msg.subject,'body',msg.body,'created_at',msg.created_at,
        'sender_id',msg.sender_id,'recipient_id',msg.recipient_id,'official_area',msg.official_area,'allow_reply',msg.allow_reply,'reply_to',msg.reply_to,
        'sender_nickname',(SELECT nickname FROM mva_preview_private.profiles WHERE user_id=msg.sender_id),
        'recipient_nickname',(SELECT nickname FROM mva_preview_private.profiles WHERE user_id=msg.recipient_id),
        'read_at',CASE WHEN msg.recipient_id=me OR (msg.sender_id=me AND pref) THEN msg.read_at ELSE NULL END);
    ELSIF p_action='flag' THEN
      operation:=p_payload->>'operation';
      IF operation='delete' THEN
        UPDATE mva_preview_private.messages SET sender_deleted=sender_deleted OR coalesce(sender_id=me,false),
          recipient_deleted=recipient_deleted OR coalesce(recipient_id=me,false) WHERE id=mid;
      ELSIF operation IN ('read','unread') AND msg.recipient_id=me THEN
        UPDATE mva_preview_private.messages SET read_at=CASE WHEN operation='read' THEN now() ELSE NULL END WHERE id=mid;
      ELSE RAISE EXCEPTION 'MVA_INVALID_MESSAGE_ACTION' USING ERRCODE='22023'; END IF;
      RETURN jsonb_build_object('ok',true);
    ELSIF p_action='report_message' THEN
      q:=btrim(p_payload->>'reason');
      IF coalesce(char_length(q),0) NOT BETWEEN 1 AND 1000 THEN RAISE EXCEPTION 'MVA_INVALID_REPORT' USING ERRCODE='22023'; END IF;
      PERFORM mva_preview_private.hit(me,'report',10,'day');
      INSERT INTO mva_preview_private.reports(reporter,reported_user,message_id,reason,evidence)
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
      SELECT * INTO msg FROM mva_preview_private.messages WHERE sender_id=me AND client_id=cid;
      IF msg.id IS NULL THEN
        PERFORM mva_preview_private.hit(me,'send',100,'hour');
        INSERT INTO mva_preview_private.messages(client_id,kind,sender_id,official_area,reply_to,subject,body)
        VALUES(cid,'official_reply',me,area,mid,s,b) ON CONFLICT DO NOTHING;
        SELECT * INTO msg FROM mva_preview_private.messages WHERE sender_id=me AND client_id=cid;
      END IF;
      IF msg.id IS NULL OR msg.kind<>'official_reply' OR msg.reply_to IS DISTINCT FROM mid OR msg.subject<>s OR msg.body<>b THEN
        RAISE EXCEPTION 'MVA_IDEMPOTENCY_CONFLICT' USING ERRCODE='P0001';
      END IF;
      RETURN jsonb_build_object('id',msg.id);
    END IF;
  ELSIF p_action='report_user' THEN
    other_id:=(p_payload->>'user_id')::uuid; q:=btrim(p_payload->>'reason');
    IF other_id IS NULL OR other_id=me OR NOT EXISTS(SELECT 1 FROM mva_preview_private.profiles WHERE user_id=other_id)
      OR coalesce(char_length(q),0) NOT BETWEEN 1 AND 1000 THEN RAISE EXCEPTION 'MVA_INVALID_REPORT' USING ERRCODE='22023'; END IF;
    PERFORM mva_preview_private.hit(me,'report',10,'day');
    INSERT INTO mva_preview_private.reports(reporter,reported_user,reason) VALUES(me,other_id,q) RETURNING id INTO mid;
    RETURN jsonb_build_object('id',mid);
  END IF;
  RAISE EXCEPTION 'MVA_UNKNOWN_ACTION' USING ERRCODE='22023';
END $function$
;
CREATE FUNCTION mva_preview_private.avatar(p_action text, p_payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE me uuid:=auth.uid(); v text; img text; ids uuid[]; result jsonb;
BEGIN
 IF NOT mva_preview_private.member() THEN RAISE EXCEPTION 'MVA_STAGING_ACCESS_REQUIRED' USING ERRCODE='42501'; END IF;
 PERFORM 1 FROM auth.users WHERE id=me FOR UPDATE;
 IF NOT mva_preview_private.member() OR NOT EXISTS(SELECT 1 FROM mva_preview_private.profiles WHERE user_id=me) THEN RAISE EXCEPTION 'MVA_PROFILE_REQUIRED' USING ERRCODE='42501'; END IF;
 IF p_payload IS NULL OR jsonb_typeof(p_payload)<>'object' OR length(p_payload::text)>66000 THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
 IF p_action='own' THEN
   IF p_payload<>'{}'::jsonb THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
   SELECT jsonb_build_object('jpeg',a.jpeg,'visibility',a.visibility) INTO result FROM mva_preview_private.avatars a WHERE user_id=me;
   RETURN coalesce(result,jsonb_build_object('jpeg',null,'visibility','private'));
 ELSIF p_action='set' THEN
   IF (p_payload-ARRAY['jpeg','visibility'])<>'{}'::jsonb OR jsonb_typeof(p_payload->'jpeg') IS DISTINCT FROM 'string' OR jsonb_typeof(p_payload->'visibility') IS DISTINCT FROM 'string' THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
   v:=p_payload->>'visibility'; img:=p_payload->>'jpeg';
   IF v NOT IN ('private','contacts','community') OR NOT mva_preview_private.valid_jpeg(img) THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
   PERFORM mva_preview_private.hit(me,'avatar_set',20,'hour');
   INSERT INTO mva_preview_private.avatars(user_id,jpeg,visibility) VALUES(me,img,v)
    ON CONFLICT(user_id) DO UPDATE SET jpeg=excluded.jpeg,visibility=excluded.visibility;
   RETURN jsonb_build_object('jpeg',img,'visibility',v);
 ELSIF p_action='remove' THEN
   IF p_payload<>'{}'::jsonb THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
   PERFORM mva_preview_private.hit(me,'avatar_set',20,'hour');
   DELETE FROM mva_preview_private.avatars WHERE user_id=me;
   RETURN jsonb_build_object('jpeg',null,'visibility','private');
 ELSIF p_action='get' THEN
   IF (p_payload-'ids')<>'{}'::jsonb OR jsonb_typeof(p_payload->'ids') IS DISTINCT FROM 'array' OR jsonb_array_length(p_payload->'ids')>25 THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
   IF EXISTS(SELECT 1 FROM jsonb_array_elements(p_payload->'ids') x WHERE jsonb_typeof(x)<>'string' OR NOT coalesce(pg_catalog.pg_input_is_valid(x#>>'{}','uuid'),false)) THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
   SELECT array_agg(x::uuid) INTO ids FROM jsonb_array_elements_text(p_payload->'ids') x;
   PERFORM mva_preview_private.hit(me,'avatar_get',240,'hour');
   SELECT coalesce(jsonb_object_agg(a.user_id::text,a.jpeg),'{}'::jsonb) INTO result
   FROM mva_preview_private.avatars a JOIN mva_preview_private.profiles p ON p.user_id=a.user_id
   WHERE a.user_id=ANY(ids) AND mva_preview_private.valid_user(a.user_id)
   AND (a.user_id=me OR (NOT mva_preview_private.is_blocked(me,a.user_id)
     AND (a.visibility='community' OR (a.visibility='contacts' AND EXISTS (
       SELECT 1 FROM mva_preview_private.relationships r WHERE r.user_low=least(me,a.user_id) AND r.user_high=greatest(me,a.user_id) AND r.status='accepted')))));
   RETURN result;
 END IF;
 RAISE EXCEPTION 'MVA_INVALID_PAYLOAD';
END $function$
;

-- Only these wrappers are callable. Eligibility is checked against the current Auth record.
revoke all on all functions in schema mva_preview_private from public,anon,authenticated;
create function public.mva_preview_community(p_action text,p_payload jsonb default '{}')
 returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); n text; active boolean;
begin
 if not mva_preview_private.member() then raise exception 'MVA_AUTH_REQUIRED' using errcode='42501'; end if;
 if jsonb_typeof(p_payload) is distinct from 'object' or length(p_payload::text)>12000 then raise exception 'MVA_INVALID_PAYLOAD'; end if;
 if p_action in ('status','activate') then
  select btrim(raw_user_meta_data#>>'{mva_registration,nickname}') into n from auth.users
    where id=me and jsonb_typeof(raw_user_meta_data#>'{mva_registration,nickname}')='string' for update;
  if not mva_preview_private.member() then raise exception 'MVA_AUTH_REQUIRED' using errcode='42501'; end if;
  active:=mva_preview_private.valid_user(me);
  if p_action='status' then return jsonb_build_object('active',active,'nickname',n); end if;
  if n is null or char_length(n) not between 3 and 40 or n !~ '^[[:alnum:]_. -]+$' or lower(n) like 'mva%' then raise exception 'MVA_INVALID_NICKNAME'; end if;
  if p_payload is distinct from jsonb_build_object('confirm',true,'nickname',n) then raise exception 'MVA_CONFIRMATION_REQUIRED'; end if;
  if not active then
   perform mva_preview_private.hit(me,'activation',10,'hour');
   begin
    insert into mva_preview_private.profiles(user_id,nickname) values(me,n)
    on conflict(user_id) do update set nickname=excluded.nickname,updated_at=now(),activated_at=now();
   exception when unique_violation then raise exception 'MVA_NICKNAME_TAKEN';
   end;
  end if;
  return jsonb_build_object('active',true,'nickname',n);
 end if;
 if not mva_preview_private.valid_user(me) then raise exception 'MVA_PROFILE_REQUIRED'; end if;
 if p_action='profile_set' and (p_payload-array['accept_requests','read_receipts'])<>'{}'::jsonb then raise exception 'MVA_INVALID_SETTING'; end if;
 return mva_preview_private.dispatch(p_action,p_payload);
end $$;
create function public.mva_preview_avatar(p_action text,p_payload jsonb default '{}')
 returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not mva_preview_private.member() or not mva_preview_private.valid_user(auth.uid()) then
  raise exception 'MVA_AUTH_REQUIRED' using errcode='42501';
 end if;
 return mva_preview_private.avatar(p_action,p_payload);
end $$;
revoke all on function public.mva_preview_community(text,jsonb), public.mva_preview_avatar(text,jsonb) from public,anon,authenticated;
grant execute on function public.mva_preview_community(text,jsonb), public.mva_preview_avatar(text,jsonb) to authenticated;
