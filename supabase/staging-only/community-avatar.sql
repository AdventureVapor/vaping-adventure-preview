-- Isolated MVA Migration Test only. Never apply on the shared production database.
CREATE TABLE mva_community_private.avatars (
 user_id uuid PRIMARY KEY REFERENCES mva_community_private.profiles(user_id) ON DELETE CASCADE,
 jpeg text NOT NULL CHECK (length(jpeg) BETWEEN 4 AND 65536 AND jpeg ~ '^[A-Za-z0-9+/]+={0,2}$' AND left(jpeg,4)='/9j/'),
 visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private','contacts','community'))
);
ALTER TABLE mva_community_private.avatars ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON mva_community_private.avatars FROM PUBLIC, anon, authenticated, service_role;
CREATE FUNCTION mva_community_private.avatar_dispatch(p_action text,p_payload jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE me uuid := auth.uid(); v text; img text; ids uuid[]; result jsonb;
BEGIN
 IF NOT mva_community_private.staging_member() THEN RAISE EXCEPTION 'MVA_STAGING_ACCESS_REQUIRED' USING ERRCODE='42501'; END IF;
 IF p_payload IS NULL OR jsonb_typeof(p_payload)<>'object' OR length(p_payload::text)>66000 THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
 IF p_action='own' THEN
   SELECT jsonb_build_object('jpeg',a.jpeg,'visibility',a.visibility) INTO result FROM mva_community_private.avatars a WHERE user_id=me;
   RETURN coalesce(result,jsonb_build_object('jpeg',null,'visibility','private'));
 ELSIF p_action='set' THEN
   IF NOT EXISTS (SELECT 1 FROM mva_community_private.profiles WHERE user_id=me) THEN RAISE EXCEPTION 'MVA_PROFILE_REQUIRED'; END IF;
   IF (p_payload-ARRAY['jpeg','visibility'])<>'{}'::jsonb THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
   v:=p_payload->>'visibility'; img:=p_payload->>'jpeg';
   IF v IS NULL OR v NOT IN ('private','contacts','community') OR img IS NULL OR length(img) NOT BETWEEN 4 AND 65536 OR img !~ '^[A-Za-z0-9+/]+={0,2}$' OR left(img,4)<>'/9j/' THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
   IF octet_length(decode(img,'base64'))>49152 THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
   PERFORM mva_community_private.hit(me,'avatar_set',20,'hour');
   INSERT INTO mva_community_private.avatars(user_id,jpeg,visibility) VALUES(me,img,v)
    ON CONFLICT(user_id) DO UPDATE SET jpeg=excluded.jpeg,visibility=excluded.visibility;
   RETURN jsonb_build_object('jpeg',img,'visibility',v);
 ELSIF p_action='remove' THEN
   PERFORM mva_community_private.hit(me,'avatar_set',20,'hour');
   DELETE FROM mva_community_private.avatars WHERE user_id=me;
   RETURN jsonb_build_object('jpeg',null,'visibility','private');
 ELSIF p_action='get' THEN
   IF jsonb_typeof(p_payload->'ids') IS DISTINCT FROM 'array' OR jsonb_array_length(p_payload->'ids')>25 THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
   IF EXISTS(SELECT 1 FROM jsonb_array_elements_text(p_payload->'ids') x WHERE NOT coalesce(pg_catalog.pg_input_is_valid(x,'uuid'),false)) THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
   SELECT array_agg(x::uuid) INTO ids FROM jsonb_array_elements_text(p_payload->'ids') x;
   PERFORM mva_community_private.hit(me,'avatar_get',240,'hour');
   SELECT coalesce(jsonb_object_agg(a.user_id::text,a.jpeg),'{}'::jsonb) INTO result
   FROM mva_community_private.avatars a JOIN auth.users u ON u.id=a.user_id
   WHERE a.user_id=ANY(ids) AND mva_community_private.valid_user(a.user_id)
   AND u.raw_app_meta_data->'mva_community_staging'='true'::jsonb
   AND (a.user_id=me OR (NOT mva_community_private.is_blocked(me,a.user_id)
     AND (a.visibility='community' OR (a.visibility='contacts' AND EXISTS (
       SELECT 1 FROM mva_community_private.relationships r WHERE r.user_low=least(me,a.user_id) AND r.user_high=greatest(me,a.user_id) AND r.status='accepted')))));
   RETURN result;
 END IF;
 RAISE EXCEPTION 'MVA_INVALID_PAYLOAD';
END $$;
REVOKE ALL ON FUNCTION mva_community_private.avatar_dispatch(text,jsonb) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION mva_community_private.avatar_dispatch(text,jsonb) TO authenticated;
CREATE FUNCTION public.mva_staging_avatar(p_action text,p_payload jsonb DEFAULT '{}'::jsonb) RETURNS jsonb
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$ SELECT mva_community_private.avatar_dispatch(p_action,p_payload) $$;
REVOKE ALL ON FUNCTION public.mva_staging_avatar(text,jsonb) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.mva_staging_avatar(text,jsonb) TO authenticated;
