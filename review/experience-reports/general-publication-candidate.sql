-- Preview 1.4.1 publication-copy candidate. Default closed; no private report storage is accessed.
CREATE SCHEMA mva_preview_reports_private;
REVOKE ALL ON SCHEMA mva_preview_reports_private FROM PUBLIC, anon, authenticated, service_role;
GRANT USAGE ON SCHEMA mva_preview_reports_private TO authenticated;

CREATE TABLE mva_preview_reports_private.release_gate (
 singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton), enabled boolean NOT NULL DEFAULT false
);
INSERT INTO mva_preview_reports_private.release_gate(singleton) VALUES(true);
ALTER TABLE mva_preview_reports_private.release_gate ENABLE ROW LEVEL SECURITY;
CREATE TABLE mva_preview_reports_private.stories (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 author_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 author_label text NOT NULL CHECK(char_length(author_label) BETWEEN 3 AND 40),
 category text NOT NULL CHECK(category IN ('vaporizer','ecig','heated','cigarette','joint','bong','multiple')),
 title text NOT NULL CHECK(char_length(title) BETWEEN 5 AND 100),
 body text NOT NULL CHECK(char_length(body) BETWEEN 40 AND 6000),
 status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','pending','published','rejected','hidden')),
 revision integer NOT NULL DEFAULT 1 CHECK(revision > 0),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 published_at timestamptz
);
CREATE TABLE mva_preview_reports_private.ratings (
 story_id uuid NOT NULL REFERENCES mva_preview_reports_private.stories(id) ON DELETE CASCADE,
 actor_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 score smallint NOT NULL CHECK(score BETWEEN 1 AND 5),
 PRIMARY KEY(story_id,actor_id)
);
CREATE TABLE mva_preview_reports_private.flags (
 story_id uuid NOT NULL REFERENCES mva_preview_reports_private.stories(id) ON DELETE CASCADE,
 actor_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 reason text NOT NULL CHECK(reason IN ('privacy','advertising','abuse','misinformation','other')),
 created_at timestamptz NOT NULL DEFAULT now(),
 closed boolean NOT NULL DEFAULT false,
 PRIMARY KEY(story_id,actor_id)
);
CREATE TABLE mva_preview_reports_private.quota (
 actor_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 bucket date NOT NULL,
 hits integer NOT NULL CHECK(hits BETWEEN 1 AND 200),
 PRIMARY KEY(actor_id,bucket)
);
CREATE INDEX ON mva_preview_reports_private.stories(status,category,published_at DESC);
CREATE INDEX ON mva_preview_reports_private.stories(author_id,updated_at DESC);
ALTER TABLE mva_preview_reports_private.stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE mva_preview_reports_private.ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE mva_preview_reports_private.flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE mva_preview_reports_private.quota ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA mva_preview_reports_private FROM PUBLIC,anon,authenticated,service_role;

CREATE FUNCTION mva_preview_reports_private.dispatch(p_action text,p_payload jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
 me uuid := auth.uid();
 member_ok boolean;
 operator_ok boolean;
 author_name text;
 item mva_preview_reports_private.stories%ROWTYPE;
 cat text; heading text; narrative text; filter_cat text; search_text text;
 id_value uuid; rev integer; points integer; why text; decision text;
 result jsonb; quota_hits integer; page_offset integer;
BEGIN
 IF me IS NULL THEN RAISE EXCEPTION 'MVA_REPORTS_ACCESS_REQUIRED' USING ERRCODE='42501'; END IF;
 member_ok := exists(select 1 from auth.users u join auth.sessions se on se.user_id=u.id
   where u.id=me and u.email_confirmed_at is not null and u.is_anonymous=false and u.deleted_at is null
   and (u.banned_until is null or u.banned_until<=now()) and se.id::text=auth.jwt()->>'session_id'
   and (se.not_after is null or se.not_after>now()))
   and exists(select 1 from mva_preview_reports_private.release_gate where singleton and enabled);
 operator_ok := member_ok and exists(select 1 from auth.users u where u.id=me
   and u.raw_app_meta_data->'mva_preview_reports_moderator'='true'::jsonb);
 IF NOT coalesce(member_ok,false) AND NOT coalesce(operator_ok,false) THEN
  RAISE EXCEPTION 'MVA_REPORTS_ACCESS_REQUIRED' USING ERRCODE='42501';
 END IF;
 IF p_action IS NULL OR p_payload IS NULL OR jsonb_typeof(p_payload)<>'object' OR length(p_payload::text)>26000 THEN
  RAISE EXCEPTION 'MVA_REPORTS_INVALID' USING ERRCODE='22023';
 END IF;
 -- The nickname is display data only; permissions are derived from the verified account/session.
 SELECT btrim(u.raw_user_meta_data#>>'{mva_registration,nickname}') INTO author_name FROM auth.users u WHERE u.id=me;
 IF author_name IS NULL OR char_length(author_name) NOT BETWEEN 3 AND 40 OR author_name !~ '^[[:alnum:]_. -]+$'
 OR lower(author_name) LIKE 'mva%' OR exists(select 1 from mva_preview_private.profiles p
 WHERE lower(p.nickname)=lower(author_name) AND p.user_id<>me)
 OR exists(select 1 from auth.users u where u.id<>me and u.deleted_at is null and u.email_confirmed_at is not null
 AND lower(btrim(u.raw_user_meta_data#>>'{mva_registration,nickname}'))=lower(author_name)) THEN author_name:=NULL; END IF;
 IF p_action='status' THEN
  RETURN jsonb_build_object('role',CASE WHEN operator_ok THEN 'operator' ELSE 'member' END,'nickname',author_name);
 END IF;
 IF p_action='list' OR p_action='mine' OR p_action='queue' THEN
  IF (p_action='mine' AND NOT member_ok) OR (p_action='queue' AND NOT operator_ok) OR (p_action='list' AND NOT member_ok) THEN
   RAISE EXCEPTION 'MVA_REPORTS_ACCESS_REQUIRED' USING ERRCODE='42501';
  END IF;
  filter_cat:=coalesce(p_payload->>'category','all'); search_text:=lower(btrim(coalesce(p_payload->>'search','')));
  IF filter_cat NOT IN ('all','vaporizer','ecig','heated','cigarette','joint','bong','multiple') OR char_length(search_text)>100 THEN
   RAISE EXCEPTION 'MVA_REPORTS_INVALID' USING ERRCODE='22023';
  END IF;
  page_offset:=coalesce((p_payload->>'offset')::integer,0);
  IF page_offset NOT BETWEEN 0 AND 10000 THEN RAISE EXCEPTION 'MVA_REPORTS_INVALID' USING ERRCODE='22023'; END IF;
  SELECT coalesce(jsonb_agg(x.row_data ORDER BY x.sort_date DESC,x.story_id),'[]'::jsonb) INTO result FROM (
    SELECT s.id AS story_id,CASE WHEN p_action='list' THEN s.published_at ELSE s.updated_at END AS sort_date,
      jsonb_build_object('id',s.id,'author',s.author_label,'category',s.category,'title',s.title,'body',s.body,
        'status',s.status,'revision',s.revision,'mine',s.author_id=me,
        'published_at',s.published_at,'updated_at',s.updated_at,
        'rating_count',a.n,'rating_avg',a.average,
        'my_rating',CASE WHEN p_action='list' THEN (SELECT score FROM mva_preview_reports_private.ratings WHERE story_id=s.id AND actor_id=me) ELSE NULL END,
        'flagged',CASE WHEN p_action='list' THEN EXISTS(SELECT 1 FROM mva_preview_reports_private.flags WHERE story_id=s.id AND actor_id=me) ELSE false END)
      || CASE WHEN p_action='queue' THEN jsonb_build_object('open_flags',
         (SELECT coalesce(jsonb_object_agg(f.reason,f.n),'{}'::jsonb) FROM
          (SELECT reason,count(*) AS n FROM mva_preview_reports_private.flags WHERE story_id=s.id AND NOT closed GROUP BY reason) f)) ELSE '{}'::jsonb END AS row_data
    FROM mva_preview_reports_private.stories s
    CROSS JOIN LATERAL (SELECT count(*) AS n, round(avg(score),1) AS average FROM mva_preview_reports_private.ratings WHERE story_id=s.id) a
    WHERE ((p_action='list' AND s.status='published') OR (p_action='mine' AND s.author_id=me) OR
      (p_action='queue' AND s.status IN ('pending','published','hidden','rejected')))
      AND (filter_cat='all' OR s.category=filter_cat)
      AND (search_text='' OR strpos(lower(s.title),search_text)>0 OR strpos(lower(s.author_label),search_text)>0)
    ORDER BY sort_date DESC NULLS LAST,s.id LIMIT 25 OFFSET page_offset
  ) x;
  RETURN result;
 END IF;
 IF p_action IN ('submit_copy','withdraw','delete','rate','flag') AND NOT member_ok THEN
  RAISE EXCEPTION 'MVA_REPORTS_ACCESS_REQUIRED' USING ERRCODE='42501';
 END IF;
 IF p_action IN ('moderate','close_flags') AND NOT operator_ok THEN
  RAISE EXCEPTION 'MVA_REPORTS_ACCESS_REQUIRED' USING ERRCODE='42501';
 END IF;
 IF p_action NOT IN ('submit_copy','withdraw','delete','rate','flag','moderate','close_flags') THEN
  RAISE EXCEPTION 'MVA_REPORTS_INVALID' USING ERRCODE='22023';
 END IF;
 -- Mutating calls are capped per actor/day, not based on IP or client flags.
 INSERT INTO mva_preview_reports_private.quota(actor_id,bucket,hits) VALUES(me,(now() AT TIME ZONE 'UTC')::date,1)
 ON CONFLICT(actor_id,bucket) DO UPDATE SET hits=mva_preview_reports_private.quota.hits+1
 WHERE mva_preview_reports_private.quota.hits<200 RETURNING hits INTO quota_hits;
 IF quota_hits IS NULL THEN RAISE EXCEPTION 'MVA_REPORTS_LIMIT' USING ERRCODE='P0001'; END IF;
 IF p_action='submit_copy' THEN
  cat:=p_payload->>'category'; heading:=btrim(coalesce(p_payload->>'title','')); narrative:=btrim(coalesce(p_payload->>'body',''));
  IF cat IS NULL OR cat NOT IN ('vaporizer','ecig','heated','cigarette','joint','bong','multiple') OR
     char_length(heading) NOT BETWEEN 5 AND 100 OR char_length(narrative) NOT BETWEEN 40 AND 6000 THEN
   RAISE EXCEPTION 'MVA_REPORTS_INVALID' USING ERRCODE='22023';
  END IF;
 END IF;
 IF p_action='submit_copy' THEN
  IF author_name IS NULL OR p_payload->>'nickname' IS DISTINCT FROM author_name OR p_payload->'consent' IS DISTINCT FROM 'true'::jsonb
    OR (p_payload-ARRAY['id','nickname','consent','category','title','body'])<>'{}'::jsonb
    OR NOT coalesce(pg_catalog.pg_input_is_valid(p_payload->>'id','uuid'),false)
    OR jsonb_typeof(p_payload->'title') IS DISTINCT FROM 'string' OR jsonb_typeof(p_payload->'body') IS DISTINCT FROM 'string'
    OR jsonb_typeof(p_payload->'category') IS DISTINCT FROM 'string' THEN RAISE EXCEPTION 'MVA_REPORTS_INVALID' USING ERRCODE='22023'; END IF;
  id_value:=(p_payload->>'id')::uuid;
  PERFORM pg_advisory_xact_lock(hashtextextended('mva-preview-stories:'||me::text,0));
  SELECT * INTO item FROM mva_preview_reports_private.stories WHERE id=id_value;
  IF FOUND THEN
   IF item.author_id<>me OR item.author_label<>author_name OR item.category<>cat OR item.title<>heading OR item.body<>narrative
    THEN RAISE EXCEPTION 'MVA_REPORTS_UNAVAILABLE'; END IF;
  ELSE
   IF (SELECT count(*) FROM mva_preview_reports_private.stories WHERE author_id=me)>=50 THEN RAISE EXCEPTION 'MVA_REPORTS_LIMIT'; END IF;
   INSERT INTO mva_preview_reports_private.stories(id,author_id,author_label,category,title,body,status)
    VALUES(id_value,me,author_name,cat,heading,narrative,'pending') RETURNING * INTO item;
  END IF;
  RETURN jsonb_build_object('id',item.id,'revision',item.revision,'status',item.status);
 END IF;
 id_value:=(p_payload->>'id')::uuid; rev:=(p_payload->>'revision')::integer;
 SELECT * INTO item FROM mva_preview_reports_private.stories WHERE id=id_value FOR UPDATE;
 IF NOT FOUND OR rev IS NULL OR item.revision<>rev THEN RAISE EXCEPTION 'MVA_REPORTS_UNAVAILABLE' USING ERRCODE='P0001'; END IF;
 IF p_action IN ('withdraw','delete') AND item.author_id<>me THEN
  RAISE EXCEPTION 'MVA_REPORTS_UNAVAILABLE' USING ERRCODE='P0001';
 END IF;
 IF p_action='withdraw' THEN
  IF item.status NOT IN ('pending','published','rejected','hidden') THEN RAISE EXCEPTION 'MVA_REPORTS_STATE' USING ERRCODE='P0001'; END IF;
  UPDATE mva_preview_reports_private.stories SET status='draft',revision=revision+1,updated_at=now(),published_at=NULL WHERE id=id_value RETURNING * INTO item;
  DELETE FROM mva_preview_reports_private.ratings WHERE story_id=id_value;
  DELETE FROM mva_preview_reports_private.flags WHERE story_id=id_value;
 ELSIF p_action='delete' THEN
  DELETE FROM mva_preview_reports_private.stories WHERE id=id_value;
  RETURN jsonb_build_object('deleted',true);
 ELSIF p_action='rate' THEN
  IF item.status<>'published' OR item.author_id=me THEN RAISE EXCEPTION 'MVA_REPORTS_UNAVAILABLE' USING ERRCODE='P0001'; END IF;
  points:=(p_payload->>'score')::integer;
  IF points IS NULL OR points NOT BETWEEN 1 AND 5 THEN RAISE EXCEPTION 'MVA_REPORTS_INVALID' USING ERRCODE='22023'; END IF;
  INSERT INTO mva_preview_reports_private.ratings(story_id,actor_id,score) VALUES(id_value,me,points)
   ON CONFLICT(story_id,actor_id) DO UPDATE SET score=excluded.score;
 ELSIF p_action='flag' THEN
  IF item.status<>'published' OR item.author_id=me THEN RAISE EXCEPTION 'MVA_REPORTS_UNAVAILABLE' USING ERRCODE='P0001'; END IF;
  why:=p_payload->>'reason';
  IF why IS NULL OR why NOT IN ('privacy','advertising','abuse','misinformation','other') THEN RAISE EXCEPTION 'MVA_REPORTS_INVALID' USING ERRCODE='22023'; END IF;
  INSERT INTO mva_preview_reports_private.flags(story_id,actor_id,reason) VALUES(id_value,me,why) ON CONFLICT(story_id,actor_id) DO NOTHING;
 ELSIF p_action='moderate' THEN
  decision:=p_payload->>'decision';
  IF item.author_id=me THEN RAISE EXCEPTION 'MVA_REPORTS_ACCESS_REQUIRED' USING ERRCODE='42501'; END IF;
  IF item.status='pending' AND decision IN ('published','rejected') THEN
   UPDATE mva_preview_reports_private.stories SET status=decision,revision=revision+1,updated_at=now(),published_at=CASE WHEN decision='published' THEN now() ELSE NULL END WHERE id=id_value RETURNING * INTO item;
  ELSIF item.status='published' AND decision='hidden' THEN
   UPDATE mva_preview_reports_private.stories SET status='hidden',revision=revision+1,updated_at=now(),published_at=NULL WHERE id=id_value RETURNING * INTO item;
   DELETE FROM mva_preview_reports_private.ratings WHERE story_id=id_value;
   UPDATE mva_preview_reports_private.flags SET closed=true WHERE story_id=id_value;
  ELSE RAISE EXCEPTION 'MVA_REPORTS_STATE' USING ERRCODE='P0001'; END IF;
 ELSIF p_action='close_flags' THEN
  IF item.status='draft' THEN RAISE EXCEPTION 'MVA_REPORTS_UNAVAILABLE' USING ERRCODE='P0001'; END IF;
  UPDATE mva_preview_reports_private.flags SET closed=true WHERE story_id=id_value;
 END IF;
 RETURN jsonb_build_object('id',item.id,'revision',item.revision,'status',item.status);
END $$;
REVOKE ALL ON FUNCTION mva_preview_reports_private.dispatch(text,jsonb) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION mva_preview_reports_private.dispatch(text,jsonb) TO authenticated;
CREATE FUNCTION public.mva_preview_reports(p_action text,p_payload jsonb DEFAULT '{}'::jsonb)
RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
 SELECT mva_preview_reports_private.dispatch(p_action,p_payload)
$$;
REVOKE ALL ON FUNCTION public.mva_preview_reports(text,jsonb) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.mva_preview_reports(text,jsonb) TO authenticated;
