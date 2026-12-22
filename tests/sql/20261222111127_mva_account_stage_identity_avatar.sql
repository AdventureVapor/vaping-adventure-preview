-- Applied ONLY to MVA Migration Test (gnnikcsnqhbuvfjowlmo), never deploy to shared production.
-- Isolated MVA Migration Test only. Dedicated invitations; legacy endpoints untouched.
DO $$ BEGIN
 IF to_regprocedure('public.mva_staging_avatar(text,jsonb)') IS NULL OR to_regprocedure('mva_community_private.staging_member()') IS NULL THEN RAISE EXCEPTION 'MVA_WRONG_ENVIRONMENT'; END IF;
 IF EXISTS(SELECT 1 FROM auth.users WHERE raw_app_meta_data->'mva_account_stage'='true'::jsonb) THEN RAISE EXCEPTION 'MVA_EXISTING_STAGE_INVITES'; END IF;
END $$;
CREATE TABLE mva_community_private.account_stage_names(
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 nickname text NOT NULL CHECK (char_length(nickname) BETWEEN 3 AND 40),
 nickname_key text GENERATED ALWAYS AS (lower(nickname)) STORED UNIQUE
);
CREATE TABLE mva_community_private.account_stage_profiles(
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 accept_requests boolean NOT NULL DEFAULT false,
 read_receipts boolean NOT NULL DEFAULT false
);
CREATE TABLE mva_community_private.account_stage_avatars(
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 jpeg text NOT NULL CHECK (length(jpeg) BETWEEN 16 AND 65536),
 visibility text NOT NULL DEFAULT 'private' CHECK(visibility IN ('private','contacts','community'))
);
ALTER TABLE mva_community_private.account_stage_names ENABLE ROW LEVEL SECURITY;
ALTER TABLE mva_community_private.account_stage_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE mva_community_private.account_stage_avatars ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON mva_community_private.account_stage_names,mva_community_private.account_stage_profiles,mva_community_private.account_stage_avatars FROM PUBLIC,anon,authenticated;

CREATE FUNCTION mva_community_private.account_stage_invited(p_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=''
AS $$ SELECT EXISTS(SELECT 1 FROM auth.users u WHERE u.id=p_id AND u.raw_app_meta_data->'mva_account_stage'='true'::jsonb AND u.raw_app_meta_data->'mva_community_staging' IS DISTINCT FROM 'true'::jsonb AND mva_community_private.valid_user(u.id)) $$;
REVOKE ALL ON FUNCTION mva_community_private.account_stage_invited(uuid) FROM PUBLIC,anon,authenticated;

CREATE FUNCTION mva_community_private.account_stage_member() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=''
AS $$ SELECT mva_community_private.account_stage_invited(auth.uid()) AND EXISTS(
 SELECT 1 FROM auth.sessions s WHERE s.user_id=auth.uid() AND s.id=CASE WHEN pg_catalog.pg_input_is_valid(auth.jwt()->>'session_id','uuid') THEN (auth.jwt()->>'session_id')::uuid ELSE NULL END AND (s.not_after IS NULL OR s.not_after>now())) $$;
REVOKE ALL ON FUNCTION mva_community_private.account_stage_member() FROM PUBLIC,anon,authenticated;

CREATE FUNCTION mva_community_private.account_stage_sync_name() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE n text:=nullif(btrim(NEW.raw_user_meta_data#>>'{mva_registration,nickname}'),'');
BEGIN
 IF NEW.raw_app_meta_data->'mva_account_stage' IS DISTINCT FROM 'true'::jsonb OR NEW.raw_app_meta_data->'mva_community_staging'='true'::jsonb THEN
   IF TG_OP='UPDATE' AND OLD.raw_app_meta_data->'mva_account_stage'='true'::jsonb THEN
     DELETE FROM mva_community_private.account_stage_avatars WHERE user_id=NEW.id;
     DELETE FROM mva_community_private.account_stage_profiles WHERE user_id=NEW.id;
     DELETE FROM mva_community_private.account_stage_names WHERE user_id=NEW.id;
   END IF;
   RETURN NEW;
 END IF;
 IF n IS NOT NULL AND (jsonb_typeof(NEW.raw_user_meta_data#>'{mva_registration,nickname}') IS DISTINCT FROM 'string' OR char_length(n) NOT BETWEEN 3 AND 40 OR n !~ '^[[:alnum:]_. -]+$' OR lower(n) LIKE 'mva%') THEN
   RAISE EXCEPTION 'MVA_INVALID_NICKNAME' USING ERRCODE='22023';
 END IF;
 IF n IS NULL THEN
   IF EXISTS(SELECT 1 FROM mva_community_private.account_stage_profiles WHERE user_id=NEW.id) THEN RAISE EXCEPTION 'MVA_INVALID_NICKNAME' USING ERRCODE='22023'; END IF;
   DELETE FROM mva_community_private.account_stage_names WHERE user_id=NEW.id;
 ELSE
   INSERT INTO mva_community_private.account_stage_names(user_id,nickname) VALUES(NEW.id,n)
   ON CONFLICT(user_id) DO UPDATE SET nickname=excluded.nickname WHERE account_stage_names.nickname IS DISTINCT FROM excluded.nickname;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION mva_community_private.account_stage_sync_name() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER mva_account_stage_sync_name AFTER INSERT OR UPDATE OF raw_user_meta_data,raw_app_meta_data ON auth.users
FOR EACH ROW EXECUTE FUNCTION mva_community_private.account_stage_sync_name();

CREATE FUNCTION mva_community_private.account_stage_profile(p_action text,p_payload jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE me uuid:=auth.uid(); n text; p mva_community_private.account_stage_profiles%ROWTYPE;
BEGIN
 IF NOT mva_community_private.account_stage_member() THEN RAISE EXCEPTION 'MVA_STAGING_ACCESS_REQUIRED' USING ERRCODE='42501'; END IF;
 IF p_payload IS NULL OR jsonb_typeof(p_payload)<>'object' OR length(p_payload::text)>1000 THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
 PERFORM 1 FROM auth.users WHERE id=me FOR UPDATE;
 IF NOT mva_community_private.account_stage_member() THEN RAISE EXCEPTION 'MVA_STAGING_ACCESS_REQUIRED' USING ERRCODE='42501'; END IF;
 SELECT nickname INTO n FROM mva_community_private.account_stage_names WHERE user_id=me;
 SELECT * INTO p FROM mva_community_private.account_stage_profiles WHERE user_id=me;
 IF p_action='account_profile_set' THEN
   IF (p_payload-ARRAY['accept_requests','read_receipts'])<>'{}'::jsonb OR jsonb_typeof(p_payload->'accept_requests') IS DISTINCT FROM 'boolean' OR jsonb_typeof(p_payload->'read_receipts') IS DISTINCT FROM 'boolean' THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
   IF n IS NULL THEN RAISE EXCEPTION 'MVA_INVALID_NICKNAME'; END IF;
   PERFORM mva_community_private.hit(me,'account_stage_profile_set',20,'hour');
   INSERT INTO mva_community_private.account_stage_profiles(user_id,accept_requests,read_receipts)
     VALUES(me,(p_payload->>'accept_requests')::boolean,(p_payload->>'read_receipts')::boolean)
     ON CONFLICT(user_id) DO UPDATE SET accept_requests=excluded.accept_requests,read_receipts=excluded.read_receipts RETURNING * INTO p;
 ELSIF p_action<>'account_profile' OR p_payload<>'{}'::jsonb THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD';
 END IF;
 RETURN jsonb_build_object('user_id',me,'identity_source','account','nickname',coalesce(n,''),'active',p.user_id IS NOT NULL AND n IS NOT NULL,'accept_requests',coalesce(p.accept_requests,false),'read_receipts',coalesce(p.read_receipts,false));
END $$;
REVOKE ALL ON FUNCTION mva_community_private.account_stage_profile(text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION mva_community_private.account_stage_profile(text,jsonb) TO authenticated;
CREATE FUNCTION public.mva_account_stage_profile(p_action text,p_payload jsonb DEFAULT '{}'::jsonb) RETURNS jsonb
LANGUAGE sql SET search_path='' AS $$ SELECT mva_community_private.account_stage_profile(p_action,p_payload) $$;
REVOKE ALL ON FUNCTION public.mva_account_stage_profile(text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mva_account_stage_profile(text,jsonb) TO authenticated;

-- Structural JPEG check (not a general-purpose decoder). Accept the browser's
-- 128x128 baseline/progressive thumbnail, reject oversized or EXIF-bearing input.
CREATE FUNCTION mva_community_private.account_stage_valid_jpeg(p text) RETURNS boolean
LANGUAGE plpgsql IMMUTABLE SET search_path=''
AS $$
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
END $$;
REVOKE ALL ON FUNCTION mva_community_private.account_stage_valid_jpeg(text) FROM PUBLIC,anon,authenticated;

CREATE FUNCTION mva_community_private.account_stage_avatar(p_action text,p_payload jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE me uuid:=auth.uid(); v text; img text; ids uuid[]; result jsonb;
BEGIN
 IF NOT mva_community_private.account_stage_member() THEN RAISE EXCEPTION 'MVA_STAGING_ACCESS_REQUIRED' USING ERRCODE='42501'; END IF;
 PERFORM 1 FROM auth.users WHERE id=me FOR UPDATE;
 IF NOT mva_community_private.account_stage_member() OR NOT EXISTS(SELECT 1 FROM mva_community_private.account_stage_profiles WHERE user_id=me) THEN RAISE EXCEPTION 'MVA_PROFILE_REQUIRED' USING ERRCODE='42501'; END IF;
 IF p_payload IS NULL OR jsonb_typeof(p_payload)<>'object' OR length(p_payload::text)>66000 THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
 IF p_action='own' THEN
   IF p_payload<>'{}'::jsonb THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
   SELECT jsonb_build_object('jpeg',a.jpeg,'visibility',a.visibility) INTO result FROM mva_community_private.account_stage_avatars a WHERE user_id=me;
   RETURN coalesce(result,jsonb_build_object('jpeg',null,'visibility','private'));
 ELSIF p_action='set' THEN
   IF (p_payload-ARRAY['jpeg','visibility'])<>'{}'::jsonb OR jsonb_typeof(p_payload->'jpeg') IS DISTINCT FROM 'string' OR jsonb_typeof(p_payload->'visibility') IS DISTINCT FROM 'string' THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
   v:=p_payload->>'visibility'; img:=p_payload->>'jpeg';
   IF v NOT IN ('private','contacts','community') OR NOT mva_community_private.account_stage_valid_jpeg(img) THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
   PERFORM mva_community_private.hit(me,'account_stage_avatar_set',20,'hour');
   INSERT INTO mva_community_private.account_stage_avatars(user_id,jpeg,visibility) VALUES(me,img,v)
    ON CONFLICT(user_id) DO UPDATE SET jpeg=excluded.jpeg,visibility=excluded.visibility;
   RETURN jsonb_build_object('jpeg',img,'visibility',v);
 ELSIF p_action='remove' THEN
   IF p_payload<>'{}'::jsonb THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
   PERFORM mva_community_private.hit(me,'account_stage_avatar_set',20,'hour');
   DELETE FROM mva_community_private.account_stage_avatars WHERE user_id=me;
   RETURN jsonb_build_object('jpeg',null,'visibility','private');
 ELSIF p_action='get' THEN
   IF (p_payload-'ids')<>'{}'::jsonb OR jsonb_typeof(p_payload->'ids') IS DISTINCT FROM 'array' OR jsonb_array_length(p_payload->'ids')>25 THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
   IF EXISTS(SELECT 1 FROM jsonb_array_elements(p_payload->'ids') x WHERE jsonb_typeof(x)<>'string' OR NOT coalesce(pg_catalog.pg_input_is_valid(x#>>'{}','uuid'),false)) THEN RAISE EXCEPTION 'MVA_INVALID_PAYLOAD'; END IF;
   SELECT array_agg(x::uuid) INTO ids FROM jsonb_array_elements_text(p_payload->'ids') x;
   PERFORM mva_community_private.hit(me,'account_stage_avatar_get',240,'hour');
   SELECT coalesce(jsonb_object_agg(a.user_id::text,a.jpeg),'{}'::jsonb) INTO result
   FROM mva_community_private.account_stage_avatars a JOIN mva_community_private.account_stage_profiles p ON p.user_id=a.user_id
   WHERE a.user_id=ANY(ids) AND mva_community_private.account_stage_invited(a.user_id)
   AND (a.user_id=me OR (NOT mva_community_private.is_blocked(me,a.user_id)
     AND (a.visibility='community' OR (a.visibility='contacts' AND EXISTS (
       SELECT 1 FROM mva_community_private.relationships r WHERE r.user_low=least(me,a.user_id) AND r.user_high=greatest(me,a.user_id) AND r.status='accepted')))));
   RETURN result;
 END IF;
 RAISE EXCEPTION 'MVA_INVALID_PAYLOAD';
END $$;
REVOKE ALL ON FUNCTION mva_community_private.account_stage_avatar(text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION mva_community_private.account_stage_avatar(text,jsonb) TO authenticated;
CREATE FUNCTION public.mva_account_stage_avatar(p_action text,p_payload jsonb DEFAULT '{}'::jsonb) RETURNS jsonb
LANGUAGE sql SET search_path='' AS $$ SELECT mva_community_private.account_stage_avatar(p_action,p_payload) $$;
REVOKE ALL ON FUNCTION public.mva_account_stage_avatar(text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mva_account_stage_avatar(text,jsonb) TO authenticated;
