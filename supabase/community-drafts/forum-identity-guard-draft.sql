-- MVA Community 0.4: verified forum identity and least-privilege API access.
-- Review/test only; not an automatic migration. Apply after forum_schema.sql
-- and the Community active-session + forum-author drafts. Never run on the
-- shared production database until legacy forum authors are reviewed.
BEGIN;

CREATE FUNCTION mva_community_private.forum_identity_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
  actor uuid := auth.uid();
  db_role text := current_setting('role', true);
  trusted boolean := false;
  nick text;
BEGIN
  -- PostgREST sets the database role from the verified JWT. Direct trusted
  -- administrative SQL is allowed, but ordinary clients cannot select these roles.
  trusted := coalesce(db_role='service_role' AND auth.jwt()->>'role'='service_role',false)
    OR (session_user IN ('postgres','supabase_admin')
        AND coalesce(db_role,'none') IN ('none','postgres','supabase_admin')
        AND actor IS NULL);
  IF NOT trusted THEN
    -- Centralized guard checks real, confirmed/nonbanned account and active session.
    PERFORM mva_community_private.dispatch('counts','{}'::jsonb);
  END IF;

  IF TG_OP='UPDATE' THEN
    IF NEW.id IS DISTINCT FROM OLD.id OR NEW.author_id IS DISTINCT FROM OLD.author_id
       OR NEW.display_name IS DISTINCT FROM OLD.display_name
       OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
      RAISE EXCEPTION 'MVA_FORUM_IDENTITY_IMMUTABLE' USING ERRCODE='42501';
    END IF;
    IF TG_TABLE_NAME='mva_forum_replies' THEN
      IF NEW.topic_id IS DISTINCT FROM OLD.topic_id THEN
        RAISE EXCEPTION 'MVA_FORUM_IDENTITY_IMMUTABLE' USING ERRCODE='42501';
      END IF;
    END IF;
    -- RLS still checks current row/operation and JWT claims; additionally verify
    -- a moderator's server-owned role NOW, not solely a potentially stale JWT.
    IF NOT trusted AND NOT (actor=OLD.author_id AND OLD.status='pending' AND NEW.status='pending') THEN
      IF NOT EXISTS (
        SELECT 1 FROM auth.users u WHERE u.id=actor
        AND u.raw_app_meta_data->>'forum_role' IN ('moderator','admin')
      ) THEN
        RAISE EXCEPTION 'MVA_FORUM_MODERATION_REQUIRED' USING ERRCODE='42501';
      END IF;
    END IF;
    NEW.updated_at := now();
    -- Preserve the historical name captured when the post was originally written.
    RETURN NEW;
  END IF;

  IF NOT trusted AND NEW.author_id IS DISTINCT FROM actor THEN
    RAISE EXCEPTION 'MVA_FORUM_AUTHOR_MISMATCH' USING ERRCODE='42501';
  END IF;
  -- The only trusted source is the unique Community profile. Never use a
  -- submitted nickname, auth user_metadata or an email address as a fallback.
  SELECT p.nickname INTO nick FROM mva_community_private.profiles p
  WHERE p.user_id=NEW.author_id AND mva_community_private.valid_user(p.user_id)
  FOR SHARE;
  IF nick IS NULL THEN
    RAISE EXCEPTION 'MVA_PROFILE_REQUIRED' USING ERRCODE='42501';
  END IF;
  NEW.display_name := nick;
  NEW.created_at := now();
  NEW.updated_at := NEW.created_at;
  RETURN NEW;
END $$;

REVOKE ALL ON FUNCTION mva_community_private.forum_identity_guard() FROM PUBLIC, anon, authenticated, service_role;
CREATE TRIGGER mva_forum_topic_identity_guard
BEFORE INSERT OR UPDATE ON public.mva_forum_topics
FOR EACH ROW EXECUTE FUNCTION mva_community_private.forum_identity_guard();
CREATE TRIGGER mva_forum_reply_identity_guard
BEFORE INSERT OR UPDATE ON public.mva_forum_replies
FOR EACH ROW EXECUTE FUNCTION mva_community_private.forum_identity_guard();

-- Keep existing RLS visibility and moderation policies. Remove default
-- table-level privileges and explicitly expose only the required operations.
REVOKE ALL ON public.mva_forum_topics, public.mva_forum_replies FROM PUBLIC, anon, authenticated;
REVOKE SELECT (author_id) ON public.mva_forum_topics FROM PUBLIC, anon;
REVOKE SELECT (author_id) ON public.mva_forum_replies FROM PUBLIC, anon;
GRANT SELECT (id,category,title,body,display_name,status,created_at,updated_at)
  ON public.mva_forum_topics TO anon;
GRANT SELECT (id,topic_id,body,display_name,status,created_at,updated_at)
  ON public.mva_forum_replies TO anon;
-- Registered users may resolve authors of approved forum posts, and RLS still
-- limits pending/rejected rows. The gated client needs author_id to omit own links.
GRANT SELECT ON public.mva_forum_topics, public.mva_forum_replies TO authenticated;
GRANT INSERT (author_id,display_name,category,title,body,status)
  ON public.mva_forum_topics TO authenticated;
GRANT INSERT (author_id,display_name,topic_id,body,status)
  ON public.mva_forum_replies TO authenticated;
GRANT UPDATE (category,title,body,status,updated_at)
  ON public.mva_forum_topics TO authenticated;
GRANT UPDATE (body,status,updated_at)
  ON public.mva_forum_replies TO authenticated;
COMMIT;
