-- STAGING ONLY: MVA Migration Test; never apply to the shared production database.
-- This restricts the isolated forum, mailbox and diary to individually invited
-- accounts. The contact-form/operator tables and existing Auth accounts are untouched.
-- Requires Community 0.1/0.2/0.3, Forum schema and forum-identity-guard-draft.sql.
BEGIN;

CREATE FUNCTION mva_community_private.staging_member() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=''
AS $$
 SELECT EXISTS (
   SELECT 1 FROM auth.users u
   JOIN auth.sessions s ON s.user_id=u.id
   WHERE u.id=auth.uid()
     AND u.raw_app_meta_data->'mva_community_staging'='true'::jsonb
     AND mva_community_private.valid_user(u.id)
     AND s.id=CASE WHEN pg_catalog.pg_input_is_valid(auth.jwt()->>'session_id','uuid')
           THEN (auth.jwt()->>'session_id')::uuid ELSE NULL END
     AND (s.not_after IS NULL OR s.not_after>now())
 )
$$;
REVOKE ALL ON FUNCTION mva_community_private.staging_member() FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION mva_community_private.staging_member() TO authenticated;

-- The real allowlist is always read from current, server-managed app metadata,
-- not from a possibly stale token or user-editable metadata. This wrapper exists
-- only in the isolated project. Existing private Community authorization remains.
CREATE OR REPLACE FUNCTION public.mva_community(p_action text,p_payload jsonb DEFAULT '{}'::jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=''
AS $$
BEGIN
 IF NOT mva_community_private.staging_member() THEN
   RAISE EXCEPTION 'MVA_STAGING_ACCESS_REQUIRED' USING ERRCODE='42501';
 END IF;
 IF p_action='forum_author' THEN
   RETURN mva_community_private.forum_author(p_payload);
 END IF;
 RETURN mva_community_private.dispatch(p_action,p_payload);
END $$;
REVOKE ALL ON FUNCTION public.mva_community(text,jsonb) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.mva_community(text,jsonb) TO authenticated;

-- Restrictive policies are ANDed with current permissive policies. They never
-- broaden per-account or moderation permissions, even with API requests.
CREATE POLICY "MVA staging invited accounts only" ON public.mva_saves
 AS RESTRICTIVE FOR ALL TO authenticated
 USING ((SELECT mva_community_private.staging_member()))
 WITH CHECK ((SELECT mva_community_private.staging_member()));
CREATE POLICY "MVA staging invited accounts only" ON public.mva_data
 AS RESTRICTIVE FOR ALL TO authenticated
 USING ((SELECT mva_community_private.staging_member()))
 WITH CHECK ((SELECT mva_community_private.staging_member()));
CREATE POLICY "MVA staging invited accounts only" ON public.mva_forum_topics
 AS RESTRICTIVE FOR ALL TO authenticated
 USING ((SELECT mva_community_private.staging_member()))
 WITH CHECK ((SELECT mva_community_private.staging_member()));
CREATE POLICY "MVA staging invited accounts only" ON public.mva_forum_replies
 AS RESTRICTIVE FOR ALL TO authenticated
 USING ((SELECT mva_community_private.staging_member()))
 WITH CHECK ((SELECT mva_community_private.staging_member()));
CREATE POLICY "MVA staging no public guest forum" ON public.mva_forum_topics
 AS RESTRICTIVE FOR SELECT TO anon USING (false);
CREATE POLICY "MVA staging no public guest forum" ON public.mva_forum_replies
 AS RESTRICTIVE FOR SELECT TO anon USING (false);
COMMIT;
