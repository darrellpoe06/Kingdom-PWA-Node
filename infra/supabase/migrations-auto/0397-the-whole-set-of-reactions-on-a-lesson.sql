-- =============================================================================
-- 0397 -- the whole set of reactions, on a lesson and a decision record (DR-2379)
-- =============================================================================
-- Darrell 2026-12-25: "the whole liking process needs to be... easy, kind of like a
-- Facebook... Instagram, all those that have these likes and hearts." The app's own set
-- (Lion of Judah, Lamb of God, the Dove, a heart) is already in lib/reactions.js.
--   react_to(kind, id, key)   the person's one reaction; NULL takes it back
--   liked(kind)               adds which one is mine, and how many of each
-- "Wrestling" (thumbs-down) is kept and shown, and is never counted as a like.
-- Who gave which is still never in the answer. IDEMPOTENT. Nothing is removed.
-- =============================================================================
DROP FUNCTION IF EXISTS public.liked(text);
CREATE FUNCTION public.liked(p_kind text)
RETURNS TABLE (id text, likes bigint, mine boolean, my_key text, kinds jsonb) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  WITH one AS (SELECT DISTINCT ON (content_id, user_id) content_id, user_id, reaction_key FROM content_reactions
                WHERE content_type = p_kind AND p_kind = ANY (like_kinds()) ORDER BY content_id, user_id, coalesce(updated_at, created_at) DESC),
       n AS (SELECT content_id, reaction_key, count(*) AS c FROM one GROUP BY 1, 2)
  SELECT o.content_id, count(*) FILTER (WHERE o.reaction_key <> 'thumbs-down'), coalesce(bool_or(o.user_id = auth.uid()), false),
         max(o.reaction_key) FILTER (WHERE o.user_id = auth.uid()), (SELECT jsonb_object_agg(n.reaction_key, n.c) FROM n WHERE n.content_id = o.content_id)
    FROM one o GROUP BY o.content_id
$fn$;

CREATE OR REPLACE FUNCTION public.react_to(p_kind text, p_id text, p_key text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE me uuid := auth.uid(); home uuid;
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'sign-in-required' USING ERRCODE = '42501'; END IF;
  IF NOT p_kind = ANY (like_kinds()) OR p_id !~ '^[A-Za-z0-9][A-Za-z0-9/_.:-]{0,199}$' OR (p_key IS NOT NULL AND p_key !~ '^[a-z][a-z-]{0,39}$') THEN RAISE EXCEPTION 'bad-input' USING ERRCODE = '22023'; END IF;
  IF p_key IS NULL THEN
    DELETE FROM content_reactions WHERE user_id = me AND content_type = p_kind AND content_id = p_id;
  ELSE
    SELECT i.id INTO home FROM instances i WHERE i.slug = 'colg';
    INSERT INTO content_reactions (instance_id, content_type, content_id, user_id, reaction_key) VALUES (home, p_kind, p_id, me, p_key)
    ON CONFLICT (instance_id, content_type, content_id, user_id) DO UPDATE SET reaction_key = excluded.reaction_key;
  END IF;
  RETURN (SELECT to_jsonb(l) FROM public.liked(p_kind) l WHERE l.id = p_id);
END $fn$;
REVOKE ALL ON FUNCTION public.react_to(text, text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.liked(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.react_to(text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.liked(text) TO anon, authenticated;
NOTIFY pgrst, 'reload schema';
