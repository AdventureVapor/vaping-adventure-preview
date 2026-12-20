-- MVA Community 0.3 — published forum post to verified contact (test first).
-- Apply only after forum_schema.sql and the active-session Community migration.
-- This draft is not part of automatic production migrations.
BEGIN;

CREATE FUNCTION mva_community_private.forum_author(p_payload jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
  me uuid := auth.uid();
  post_id uuid;
  post_type text;
  other_id uuid;
  result jsonb;
BEGIN
  -- Reuse the central active-session and eligible-account authorization gate.
  -- No new route may authorize an expired or revoked session.
  PERFORM mva_community_private.dispatch('counts','{}'::jsonb);
  IF p_payload IS NULL OR jsonb_typeof(p_payload)<>'object'
     OR (p_payload - ARRAY['post_type','post_id']::text[])<>'{}'::jsonb
     OR NOT coalesce(pg_catalog.pg_input_is_valid(p_payload->>'post_id','uuid'),false)
     OR coalesce(p_payload->>'post_type','') NOT IN ('topic','reply') THEN
    RAISE EXCEPTION 'MVA_INVALID_PAYLOAD' USING ERRCODE='22023';
  END IF;
  post_id := (p_payload->>'post_id')::uuid;
  post_type := p_payload->>'post_type';
  -- A post, not an arbitrary user id or possibly stale display name, is the source of truth.
  PERFORM mva_community_private.hit(me,'search',120,'hour');
  IF post_type='topic' THEN
    SELECT t.author_id INTO other_id FROM public.mva_forum_topics t
    WHERE t.id=post_id AND t.status='approved';
  ELSE
    SELECT r.author_id INTO other_id FROM public.mva_forum_replies r
    JOIN public.mva_forum_topics t ON t.id=r.topic_id
    WHERE r.id=post_id AND r.status='approved' AND t.status='approved';
  END IF;
  IF other_id IS NULL OR other_id=me THEN RETURN '[]'::jsonb; END IF;
  SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) INTO result FROM (
    SELECT p.user_id,p.nickname,p.accept_requests,
      CASE WHEN rel.status='pending' THEN CASE WHEN rel.requested_by=me THEN 'outgoing' ELSE 'incoming' END
           WHEN rel.status='accepted' THEN 'accepted' ELSE 'none' END AS status
    FROM mva_community_private.profiles p
    LEFT JOIN mva_community_private.relationships rel
      ON rel.user_low=least(me,p.user_id) AND rel.user_high=greatest(me,p.user_id)
    WHERE p.user_id=other_id AND mva_community_private.valid_user(p.user_id)
      AND NOT mva_community_private.is_blocked(me,p.user_id)
  ) x;
  RETURN result;
END $$;

REVOKE ALL ON FUNCTION mva_community_private.forum_author(jsonb) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION mva_community_private.forum_author(jsonb) TO authenticated;

CREATE OR REPLACE FUNCTION public.mva_community(p_action text,p_payload jsonb DEFAULT '{}'::jsonb)
RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path=''
AS $$ SELECT CASE WHEN p_action='forum_author'
  THEN mva_community_private.forum_author(p_payload)
  ELSE mva_community_private.dispatch(p_action,p_payload) END $$;
REVOKE ALL ON FUNCTION public.mva_community(text,jsonb) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.mva_community(text,jsonb) TO authenticated;
COMMIT;
