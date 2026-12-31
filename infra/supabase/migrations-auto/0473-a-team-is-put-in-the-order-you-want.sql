-- =============================================================================
-- 0473 -- a team is put in the order you want (DR-2599)
-- =============================================================================
-- Darrell, 2026-12-31: "just let the order say what it is... If I pick leader, it's just a leader. In the order, I want to be able to slide
-- and move wherever I want to put them."
--   1. ministry_members.place: where a person stands in their team. Empty means nobody has placed them, and they follow the placed ones.
--   2. ministry_put_in_order(): whoever keeps the team saves the whole order at once.
--   3. ministry_leaders() and ministry_teams() answer in that order, so everybody sees it. Nothing else about them changes.
-- IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
SET LOCAL check_function_bodies = off;
ALTER TABLE public.ministry_members ADD COLUMN IF NOT EXISTS place smallint;

/* Save the order of one team. Rows of any other team are never touched; anyone left out keeps their turn after these. */
CREATE OR REPLACE FUNCTION public.ministry_put_in_order(p_instance uuid, p_ministry text, p_ids uuid[]) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT coalesce(leads_ministry(p_instance, p_ministry), false) THEN RETURN false; END IF;
  IF coalesce(array_length(p_ids, 1), 0) NOT BETWEEN 1 AND 1000 THEN RETURN false; END IF;
  UPDATE ministry_members m SET place = o.n
    FROM (SELECT id, min(ord)::smallint AS n FROM unnest(p_ids) WITH ORDINALITY u(id, ord) GROUP BY id) o
   WHERE m.id = o.id AND m.instance_id = p_instance AND m.ministry = p_ministry;
  RETURN FOUND;
END $$;
REVOKE ALL ON FUNCTION public.ministry_put_in_order(uuid, text, uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ministry_put_in_order(uuid, text, uuid[]) TO authenticated;

/* Who leads each ministry, for people who belong to the church, in the order the team was put in. */
CREATE OR REPLACE FUNCTION public.ministry_leaders(p_instance uuid)
RETURNS TABLE (ministry text, name text, job text, duties text, picture text, mine boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT x.ministry, x.name, x.job, x.duties, p.photo_thumb, coalesce(x.person = auth.uid(), false)
    FROM (SELECT m.ministry, m.display_name AS name, m.job, m.duties, m.user_id AS person, m.place FROM ministry_members m
           WHERE m.instance_id = p_instance AND m.job IN ('leader', 'assistant')
          UNION ALL -- the bus keeps its own list (0412)
          SELECT 'bus', d.display_name, CASE d.driver_role WHEN 'coordinator' THEN 'leader' ELSE 'assistant' END, NULL, d.user_id, NULL FROM bus_drivers d
           WHERE d.instance_id = p_instance AND d.active AND d.driver_role IN ('coordinator', 'assistant')) x
    LEFT JOIN profiles p ON p.user_id = x.person
   WHERE public.user_in_instance(p_instance)
   ORDER BY x.ministry, x.place NULLS LAST, x.job DESC, x.name LIMIT 300
$$;

/* Each team by name and picture, in the order the team was put in. */
CREATE OR REPLACE FUNCTION public.ministry_teams(p_instance uuid)
RETURNS TABLE (ministry text, id uuid, name text, job text, part text, picture text, serves_with uuid, mine boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH x AS (
    SELECT m.ministry, m.id, m.display_name AS name, m.job, coalesce(nullif(btrim(m.duties), ''), CASE WHEN m.team_role <> 'member' THEN m.team_role END) AS part, m.user_id AS person, m.serves_with, 0 AS rank, m.place
      FROM ministry_members m WHERE m.instance_id = p_instance
    UNION ALL
    SELECT 'bus', d.id, d.display_name, CASE d.driver_role WHEN 'coordinator' THEN 'leader' WHEN 'assistant' THEN 'assistant' ELSE 'member' END,
           CASE d.driver_role WHEN 'driver' THEN 'Drives' WHEN 'dispatch' THEN 'Dispatch' END, d.user_id, NULL, 1, NULL
      FROM bus_drivers d WHERE d.instance_id = p_instance AND d.active
    UNION ALL
    SELECT CASE WHEN c.choir_role = 'musician' THEN 'band' ELSE 'choir' END, c.id, c.display_name,
           CASE c.choir_role WHEN 'director' THEN 'leader' WHEN 'assistant' THEN 'assistant' ELSE 'member' END,
           CASE WHEN c.choir_role IN ('sound', 'media', 'tech') THEN initcap(c.choir_role) WHEN c.section IS NOT NULL AND c.section <> 'other' THEN initcap(c.section) END, c.user_id, NULL, 1, NULL
      FROM choir_members c WHERE c.instance_id = p_instance)
  SELECT x.ministry, x.id, x.name, x.job, x.part, p.photo_thumb, x.serves_with, coalesce(x.person = auth.uid(), false)
    FROM x LEFT JOIN profiles p ON p.user_id = x.person
   WHERE user_in_instance(p_instance)
     -- One person on two lists of one team is shown once, from the list the ministry keeps for itself.
     AND NOT (x.rank = 1 AND EXISTS (SELECT 1 FROM x y WHERE y.rank = 0 AND y.ministry = x.ministry AND (y.person = x.person OR lower(btrim(y.name)) = lower(btrim(x.name)))))
   ORDER BY x.ministry, x.place NULLS LAST, array_position(ARRAY['leader', 'assistant', 'member'], x.job), x.name LIMIT 1000
$$;
COMMIT;
