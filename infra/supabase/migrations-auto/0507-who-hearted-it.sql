-- 0507: who hearted a lesson, a course or a series, by name (DR-2670).
--
--   0395 told everybody how many and nobody who. Darrell asked for the names, so that one person's heart gives another a
--   reason to read. A name is told only to somebody signed in who shares a church or a family with them: never to a visitor,
--   never through a landlord's, a business's or a therapy practice's space (being there is the person's own business).
--   A child's name is told to their own family only. Anybody can turn their own name off. Wrestling with a lesson is never named.
BEGIN;
CREATE TABLE IF NOT EXISTS public.heart_names_off (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  at      timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.heart_names_off ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.heart_names_off FROM PUBLIC, anon, authenticated;

/* Per thing: the names the reader may see, the newest first, and how many more there are. The reader is in neither. */
CREATE OR REPLACE FUNCTION public.hearted_by(p_kind text)
RETURNS TABLE (id text, names jsonb, more integer) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $fn$
  WITH me AS (SELECT unnest(accounts_of_person(auth.uid())) AS acct WHERE auth.uid() IS NOT NULL),
  one AS (SELECT DISTINCT ON (r.content_id, r.user_id) r.content_id, r.user_id, r.reaction_key, coalesce(r.updated_at, r.created_at) AS at
            FROM content_reactions r WHERE r.content_type = p_kind AND p_kind IN ('lesson', 'course', 'series')
           ORDER BY r.content_id, r.user_id, coalesce(r.updated_at, r.created_at) DESC),
  hearts AS (SELECT * FROM one o WHERE o.reaction_key <> 'thumbs-down' AND o.user_id NOT IN (SELECT acct FROM me)),
  who AS (SELECT DISTINCT h.user_id FROM hearts h WHERE EXISTS (SELECT 1 FROM me)),
  known AS (
    SELECT w.user_id, t.family, t.church,
           EXISTS (SELECT 1 FROM instance_members k WHERE k.user_id = ANY (a.accts) AND k.role = 'child')
             OR EXISTS (SELECT 1 FROM family_member_profiles f WHERE f.member_user_id = ANY (a.accts) AND f.minor_tier <> 'adult') AS child,
           EXISTS (SELECT 1 FROM heart_names_off n WHERE n.user_id = ANY (a.accts)) AS off, a.accts[1] AS person
      FROM who w CROSS JOIN LATERAL (SELECT accounts_of_person(w.user_id) AS accts) a
      CROSS JOIN LATERAL (
        SELECT coalesce(bool_or(i.instance_type = 'family'), false) AS family, (array_agg(i.id) FILTER (WHERE i.instance_type = 'church'))[1] AS church
          FROM instance_members t JOIN instances i ON i.id = t.instance_id AND i.instance_type IN ('church', 'family')
          JOIN instance_members m ON m.instance_id = i.id AND m.user_id IN (SELECT acct FROM me) WHERE t.user_id = ANY (a.accts)) t),
  named AS (
    SELECT k.user_id, k.person, n.name FROM known k
      CROSS JOIN LATERAL (SELECT coalesce((SELECT m.display_name FROM instance_members m WHERE m.instance_id = k.church AND m.user_id = k.user_id AND invited_name_ok(m.display_name, NULL) AND NOT looks_like_a_sign_in(m.display_name)),
                                          name_they_gave(k.user_id)) AS name) n
     WHERE NOT k.off AND (k.family OR (k.church IS NOT NULL AND NOT k.child)) AND n.name IS NOT NULL AND NOT looks_like_a_sign_in(n.name)),
  people AS (SELECT DISTINCT ON (h.content_id, n.person) h.content_id, n.name, h.reaction_key, h.at FROM hearts h JOIN named n ON n.user_id = h.user_id ORDER BY h.content_id, n.person, h.at DESC)
  SELECT c.content_id, coalesce((SELECT jsonb_agg(jsonb_build_object('name', p.name, 'key', p.reaction_key) ORDER BY p.at DESC, p.name) FROM people p WHERE p.content_id = c.content_id), '[]'),
         (count(*) FILTER (WHERE c.user_id NOT IN (SELECT user_id FROM named)))::int
    FROM hearts c WHERE EXISTS (SELECT 1 FROM me) GROUP BY c.content_id
$fn$;

/* Is my own name told? With a yes or a no, it is set first. */
CREATE OR REPLACE FUNCTION public.my_heart_name(p_shown boolean DEFAULT NULL) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'sign-in-required' USING ERRCODE = '42501'; END IF;
  IF p_shown THEN DELETE FROM heart_names_off WHERE user_id = ANY (accounts_of_person(auth.uid()));
  ELSIF NOT p_shown THEN INSERT INTO heart_names_off (user_id) VALUES (auth.uid()) ON CONFLICT DO NOTHING; END IF;
  RETURN NOT EXISTS (SELECT 1 FROM heart_names_off WHERE user_id = ANY (accounts_of_person(auth.uid())));
END $fn$;
REVOKE ALL ON FUNCTION public.hearted_by(text), public.my_heart_name(boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hearted_by(text), public.my_heart_name(boolean) TO authenticated;
NOTIFY pgrst, 'reload schema';
COMMIT;
