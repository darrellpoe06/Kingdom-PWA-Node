-- =============================================================================
-- 0395 -- anyone can like a lesson, and see what is liked most (DR-2379)
-- =============================================================================
-- Darrell 2026-12-25, passing on his family's question: "Is there a way to add a like
-- button to the lessons?" And: "we also are supposed to be allowed to see what others
-- like the most". The one reaction table (0064) already holds a tap per person per item.
--   like_it(kind, id, on)   the signed-in person's own like, on or off; answers the count
--   liked(kind)             how many like each item, and whether the caller does
-- Everyone reads the counts, signed in or not. Who liked what is never in the answer.
-- A like is filed under the church's own space, so a person with no church seat can like
-- a lesson too. IDEMPOTENT. Adds only.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.like_kinds()
RETURNS text[] LANGUAGE sql IMMUTABLE SET search_path = public AS $fn$ SELECT ARRAY['lesson', 'decision-record'] $fn$;

-- 0397 gives this one more columns; a replay of this file must not stop on that.
DROP FUNCTION IF EXISTS public.liked(text);
CREATE OR REPLACE FUNCTION public.liked(p_kind text)
RETURNS TABLE (id text, likes bigint, mine boolean) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  SELECT content_id, count(DISTINCT user_id), coalesce(bool_or(user_id = auth.uid()), false)
    FROM content_reactions
   WHERE content_type = p_kind AND p_kind = ANY (like_kinds())
   GROUP BY content_id
$fn$;

CREATE OR REPLACE FUNCTION public.like_it(p_kind text, p_id text, p_on boolean)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE me uuid := auth.uid(); home uuid;
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'sign-in-required' USING ERRCODE = '42501'; END IF;
  IF NOT p_kind = ANY (like_kinds()) OR p_id !~ '^[A-Za-z0-9][A-Za-z0-9/_.:-]{0,199}$' THEN RAISE EXCEPTION 'bad-input' USING ERRCODE = '22023'; END IF;
  IF p_on THEN
    SELECT i.id INTO home FROM instances i WHERE i.slug = 'colg';
    INSERT INTO content_reactions (instance_id, content_type, content_id, user_id, reaction_key)
    VALUES (home, p_kind, p_id, me, 'like') ON CONFLICT (instance_id, content_type, content_id, user_id) DO NOTHING;
  ELSE
    DELETE FROM content_reactions WHERE user_id = me AND content_type = p_kind AND content_id = p_id;
  END IF;
  RETURN (SELECT count(DISTINCT user_id) FROM content_reactions WHERE content_type = p_kind AND content_id = p_id);
END $fn$;
REVOKE ALL ON FUNCTION public.like_it(text, text, boolean) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.liked(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.like_it(text, text, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.liked(text) TO anon, authenticated;
NOTIFY pgrst, 'reload schema';
