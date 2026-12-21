-- STAGING ONLY: MVA Migration Test. Never add to automatic production migrations.
-- A dedicated operator account (server-managed operator flag, not ordinary invitation)
-- may send only to explicitly invited non-operator test accounts.
BEGIN;
CREATE TABLE mva_community_private.operator_batches (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 actor uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 mode text NOT NULL CHECK(mode IN ('single','selected','all')),
 recipients uuid[] NOT NULL CHECK(cardinality(recipients) BETWEEN 1 AND 50),
 fingerprint text NOT NULL,
 area text NOT NULL CHECK(area IN ('system','education','adventure')),
 allow_reply boolean NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 sent_at timestamptz
);
CREATE TABLE mva_community_private.operator_reviews (
 item_type text NOT NULL CHECK(item_type IN ('reply','report')),
 item_id uuid NOT NULL,
 actor uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 old_status text NOT NULL CHECK(old_status IN ('pending','reviewed','closed')),
 new_status text NOT NULL CHECK(new_status IN ('reviewed','closed')),
 created_at timestamptz NOT NULL DEFAULT now(),
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY
);
CREATE INDEX ON mva_community_private.operator_batches(actor,created_at DESC);
CREATE INDEX ON mva_community_private.operator_reviews(item_type,item_id,id DESC);
ALTER TABLE mva_community_private.operator_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE mva_community_private.operator_reviews ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON mva_community_private.operator_batches,mva_community_private.operator_reviews FROM PUBLIC,anon,authenticated,service_role;

CREATE FUNCTION mva_community_private.operator_allowed() RETURNS boolean
LANGUAGE sql STABLE SECURITY INVOKER SET search_path=''
AS $$
 SELECT EXISTS (
   SELECT 1 FROM auth.users u JOIN auth.sessions s ON s.user_id=u.id
   WHERE u.id=auth.uid()
     AND u.raw_app_meta_data->'mva_community_staging_operator'='true'::jsonb
     AND u.raw_app_meta_data->'mva_community_staging' IS DISTINCT FROM 'true'::jsonb
     AND mva_community_private.valid_user(u.id)
     AND s.id=CASE WHEN pg_catalog.pg_input_is_valid(auth.jwt()->>'session_id','uuid')
           THEN (auth.jwt()->>'session_id')::uuid ELSE NULL END
     AND (s.not_after IS NULL OR s.not_after>now())
 )
$$;

CREATE FUNCTION mva_community_private.operator_recipients()
RETURNS TABLE(user_id uuid,nickname text) LANGUAGE sql STABLE SECURITY INVOKER SET search_path=''
AS $$
 SELECT u.id,coalesce(p.nickname,'Testkonto '||left(u.id::text,8))
 FROM auth.users u LEFT JOIN mva_community_private.profiles p ON p.user_id=u.id
 WHERE u.raw_app_meta_data->'mva_community_staging'='true'::jsonb
   AND u.raw_app_meta_data->'mva_community_staging_operator' IS DISTINCT FROM 'true'::jsonb
   AND mva_community_private.valid_user(u.id)
$$;

CREATE FUNCTION mva_community_private.operator_dispatch(p_action text,p_payload jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE
 me uuid:=auth.uid();
 mode_name text; area_name text; subject_text text; body_text text;
 reply_allowed boolean; ids uuid[]; eligible uuid[]; fp text; n int;
 bid uuid; batch mva_community_private.operator_batches%ROWTYPE;
 item uuid; item_type_name text; before_status text; target_status text;
 result jsonb; page_offset int:=0; page_size int:=25;
BEGIN
 -- Check current server-managed metadata, independent of JWT app_metadata freshness.
 -- A dedicated account cannot simultaneously be an invited ordinary member.
 IF NOT mva_community_private.operator_allowed() THEN
  RAISE EXCEPTION 'MVA_OPERATOR_ACCESS_REQUIRED' USING ERRCODE='42501';
 END IF;
 IF p_payload IS NULL OR jsonb_typeof(p_payload)<>'object' OR length(p_payload::text)>40000 THEN
  RAISE EXCEPTION 'MVA_INVALID_PAYLOAD' USING ERRCODE='22023';
 END IF;
 IF p_action='status' THEN RETURN jsonb_build_object('allowed',true); END IF;
 IF p_action IN ('recipients','prepare','send') THEN
  -- Freeze existing target account metadata while checking authorization of the batch.
  IF p_action IN ('prepare','send') THEN
   PERFORM u.id FROM auth.users u
   WHERE u.raw_app_meta_data->'mva_community_staging'='true'::jsonb
   ORDER BY u.id FOR SHARE;
  END IF;
  SELECT coalesce(array_agg(user_id ORDER BY user_id),'{}'::uuid[]) INTO eligible
    FROM mva_community_private.operator_recipients();
  IF cardinality(eligible)>50 THEN RAISE EXCEPTION 'MVA_OPERATOR_TOO_MANY_RECIPIENTS' USING ERRCODE='22023'; END IF;
  IF p_action='recipients' THEN
   RETURN coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY lower(x.nickname),x.user_id) FROM mva_community_private.operator_recipients() x),'[]'::jsonb);
  END IF;
  mode_name:=p_payload->>'mode'; area_name:=p_payload->>'area';
  subject_text:=btrim(p_payload->>'subject'); body_text:=btrim(p_payload->>'body');
  IF jsonb_typeof(p_payload->'recipient_ids') IS DISTINCT FROM 'array'
    OR jsonb_typeof(p_payload->'allow_reply') IS DISTINCT FROM 'boolean'
    OR mode_name IS NULL OR mode_name NOT IN ('single','selected','all')
    OR area_name IS NULL OR area_name NOT IN ('system','education','adventure')
    OR coalesce(char_length(subject_text),0) NOT BETWEEN 1 AND 120
    OR coalesce(char_length(body_text),0) NOT BETWEEN 1 AND 5000
  THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD' USING ERRCODE='22023'; END IF;
  reply_allowed:=(p_payload->>'allow_reply')::boolean;
  SELECT coalesce(array_agg(x.id::uuid ORDER BY x.id::uuid),'{}'::uuid[]),count(DISTINCT x.id::uuid)
   INTO ids,n FROM jsonb_array_elements_text(p_payload->'recipient_ids') x(id);
  IF cardinality(ids) NOT BETWEEN 1 AND 50 OR n<>cardinality(ids) OR array_position(ids,NULL::uuid) IS NOT NULL
    OR (mode_name='single' AND n<>1) OR (mode_name='selected' AND n<2)
    OR (reply_allowed AND mode_name<>'single')
  THEN RAISE EXCEPTION 'MVA_INVALID_RECIPIENTS' USING ERRCODE='22023'; END IF;
  fp:=encode(sha256(convert_to(jsonb_build_object('mode',mode_name,'area',area_name,'subject',subject_text,'body',body_text,'reply',reply_allowed,'ids',ids)::text,'UTF8')),'hex');
  IF p_action='send' THEN
   IF p_payload->'confirmed' IS DISTINCT FROM 'true'::jsonb THEN
    RAISE EXCEPTION 'MVA_CONFIRM_REQUIRED' USING ERRCODE='22023';
   END IF;
   bid:=(p_payload->>'batch_id')::uuid;
   SELECT * INTO batch FROM mva_community_private.operator_batches WHERE id=bid AND actor=me FOR UPDATE;
   IF NOT FOUND OR batch.fingerprint<>fp THEN RAISE EXCEPTION 'MVA_PREVIEW_REQUIRED' USING ERRCODE='22023'; END IF;
   IF batch.sent_at IS NOT NULL THEN
    RETURN jsonb_build_object('batch_id',bid,'recipients',cardinality(batch.recipients),'already_sent',true);
   END IF;
   IF batch.created_at<now()-interval '10 minutes' THEN RAISE EXCEPTION 'MVA_PREVIEW_EXPIRED' USING ERRCODE='22023'; END IF;
  END IF;
  -- Explicit list, never a wildcard. An "all" selection must match the current eligible snapshot.
  IF NOT (ids <@ eligible) OR (mode_name='all' AND ids IS DISTINCT FROM eligible) THEN
   RAISE EXCEPTION 'MVA_RECIPIENTS_CHANGED' USING ERRCODE='22023';
  END IF;
  IF p_action='prepare' THEN
   PERFORM mva_community_private.hit(me,'operator_prepare',30,'hour');
   INSERT INTO mva_community_private.operator_batches(actor,mode,recipients,fingerprint,area,allow_reply)
    VALUES(me,mode_name,ids,fp,area_name,reply_allowed) RETURNING id INTO bid;
   SELECT jsonb_agg(to_jsonb(x) ORDER BY lower(x.nickname),x.user_id) INTO result
    FROM mva_community_private.operator_recipients() x WHERE x.user_id=ANY(ids);
   RETURN jsonb_build_object('batch_id',bid,'recipients',result,'count',n,'expires_in',600);
  ELSE
   PERFORM mva_community_private.hit(me,'operator_send',10,'hour');
   -- Existing server-only delivery primitive; no grants are broadened.
   PERFORM mva_community_private.deliver_official(bid,ids,area_name,subject_text,body_text,reply_allowed);
   UPDATE mva_community_private.operator_batches SET sent_at=now() WHERE id=bid;
   RETURN jsonb_build_object('batch_id',bid,'recipients',n,'already_sent',false);
  END IF;
 END IF;

 IF p_payload ? 'offset' THEN page_offset:=(p_payload->>'offset')::int; END IF;
 IF p_payload ? 'limit' THEN page_size:=(p_payload->>'limit')::int; END IF;
 IF page_offset IS NULL OR page_offset NOT BETWEEN 0 AND 100000 OR page_size IS NULL OR page_size NOT BETWEEN 1 AND 50 THEN
  RAISE EXCEPTION 'MVA_INVALID_PAYLOAD' USING ERRCODE='22023';
 END IF;
 IF p_action='sent' THEN
  SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) INTO result FROM (
   SELECT b.id,b.mode,b.area,b.allow_reply,b.sent_at,cardinality(b.recipients) AS recipient_count,
    (SELECT m.subject FROM mva_community_private.messages m WHERE m.client_id=b.id AND m.kind='official' LIMIT 1) AS subject
   FROM mva_community_private.operator_batches b WHERE b.sent_at IS NOT NULL
   ORDER BY b.sent_at DESC,b.id DESC LIMIT page_size OFFSET page_offset
  ) x; RETURN result;
 ELSIF p_action='replies' THEN
  SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) INTO result FROM (
   SELECT m.id,e.nickname,m.official_area,m.reply_to,m.subject,m.body,m.created_at,
    coalesce((SELECT v.new_status FROM mva_community_private.operator_reviews v WHERE v.item_type='reply' AND v.item_id=m.id ORDER BY v.id DESC LIMIT 1),'pending') AS status
   FROM mva_community_private.messages m JOIN mva_community_private.operator_recipients() e ON e.user_id=m.sender_id
   WHERE m.kind='official_reply'
   ORDER BY m.created_at DESC,m.id DESC LIMIT page_size OFFSET page_offset
  ) x; RETURN result;
 ELSIF p_action='reports' THEN
  SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) INTO result FROM (
   SELECT r.id,e.nickname AS reporter_nickname,t.nickname AS reported_nickname,r.reason,r.evidence,r.created_at,r.status
   FROM mva_community_private.reports r
   JOIN mva_community_private.operator_recipients() e ON e.user_id=r.reporter
   LEFT JOIN mva_community_private.operator_recipients() t ON t.user_id=r.reported_user
   ORDER BY r.created_at DESC,r.id DESC LIMIT page_size OFFSET page_offset
  ) x; RETURN result;
 ELSIF p_action='review' THEN
  item:=(p_payload->>'id')::uuid; item_type_name:=p_payload->>'type'; target_status:=p_payload->>'status';
  IF item IS NULL OR item_type_name IS NULL OR item_type_name NOT IN ('reply','report')
    OR target_status IS NULL OR target_status NOT IN ('reviewed','closed')
  THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD' USING ERRCODE='22023'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('mva-operator-review:'||item_type_name||':'||item::text,0));
  IF item_type_name='report' THEN
   SELECT r.status INTO before_status FROM mva_community_private.reports r
   WHERE r.id=item AND EXISTS(SELECT 1 FROM mva_community_private.operator_recipients() e WHERE e.user_id=r.reporter) FOR UPDATE;
  ELSE
   SELECT coalesce((SELECT v.new_status FROM mva_community_private.operator_reviews v WHERE v.item_type='reply' AND v.item_id=item ORDER BY v.id DESC LIMIT 1),'pending')
   INTO before_status FROM mva_community_private.messages m
   WHERE m.id=item AND m.kind='official_reply' AND EXISTS(SELECT 1 FROM mva_community_private.operator_recipients() e WHERE e.user_id=m.sender_id);
  END IF;
  IF before_status IS NULL THEN RAISE EXCEPTION 'MVA_ITEM_NOT_FOUND' USING ERRCODE='22023'; END IF;
  IF before_status=target_status THEN RETURN jsonb_build_object('status',before_status); END IF;
  IF before_status='closed' THEN RAISE EXCEPTION 'MVA_ITEM_CLOSED' USING ERRCODE='22023'; END IF;
  PERFORM mva_community_private.hit(me,'operator_review',60,'hour');
  INSERT INTO mva_community_private.operator_reviews(item_type,item_id,actor,old_status,new_status)
    VALUES(item_type_name,item,me,before_status,target_status);
  IF item_type_name='report' THEN UPDATE mva_community_private.reports SET status=target_status WHERE id=item; END IF;
  RETURN jsonb_build_object('status',target_status);
 END IF;
 RAISE EXCEPTION 'MVA_UNKNOWN_ACTION' USING ERRCODE='22023';
END $$;

CREATE FUNCTION public.mva_community_staging_operator(p_action text,p_payload jsonb DEFAULT '{}'::jsonb)
RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path=''
AS $$ SELECT mva_community_private.operator_dispatch(p_action,p_payload) $$;
REVOKE ALL ON FUNCTION mva_community_private.operator_allowed(),mva_community_private.operator_recipients(),mva_community_private.operator_dispatch(text,jsonb),public.mva_community_staging_operator(text,jsonb) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION mva_community_private.operator_dispatch(text,jsonb),public.mva_community_staging_operator(text,jsonb) TO authenticated;
COMMIT;
