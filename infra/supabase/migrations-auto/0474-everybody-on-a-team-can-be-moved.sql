-- =============================================================================
-- 0474 -- everybody on a team can be moved, on every team (DR-2603)
-- =============================================================================
-- Darrell, 2026-12-31: "all the whole team, all these we were able to put the leaders where they need... I want to be able to make sure we
-- can move it around like I asked you before."
--   1. The choir's own list and the bus's own list hold a place and who a person serves with, as the ministries' list does.
--   2. ministry_arrange(): the whole team saved at once, each person's place and the leader they serve with. The office, whoever leads that
--      team, the bus coordinator and the choir's director may; the same people who answer for it (0472).
--   3. teams_i_arrange(): which teams that is, so the page offers it only where it will save.
--   4. ministry_leaders() and ministry_teams() answer with those places too. Who may read them, and every word, stay as they were.
-- IDEMPOTENT. ADDITIVE, but for one tie: serves_with may now name a leader kept on another list, so it no longer points only at its own.
-- =============================================================================
BEGIN;
SET LOCAL check_function_bodies = off;
ALTER TABLE public.ministry_members ADD COLUMN IF NOT EXISTS place smallint;
ALTER TABLE public.ministry_members DROP CONSTRAINT IF EXISTS ministry_members_serves_with_fkey;
ALTER TABLE public.choir_members ADD COLUMN IF NOT EXISTS place smallint, ADD COLUMN IF NOT EXISTS serves_with uuid;
ALTER TABLE public.bus_drivers ADD COLUMN IF NOT EXISTS place smallint, ADD COLUMN IF NOT EXISTS serves_with uuid;

/* Save where everybody on one team stands. p_with[n] is the leader p_ids[n] serves with, or empty for the whole team. */
CREATE OR REPLACE FUNCTION public.ministry_arrange(p_instance uuid, p_ministry text, p_ids uuid[], p_with uuid[]) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE k int := coalesce(array_length(p_ids, 1), 0); moved int := 0; got int;
BEGIN
  IF auth.uid() IS NULL OR NOT coalesce(answers_for_team(p_instance, p_ministry, auth.uid()), false) THEN RETURN false; END IF;
  IF k NOT BETWEEN 1 AND 1000 OR coalesce(array_length(p_with, 1), 0) <> k OR (SELECT count(DISTINCT x) FROM unnest(p_ids) x) <> k THEN RETURN false; END IF;
  UPDATE ministry_members m SET place = o.n, serves_with = CASE WHEN m.job = 'leader' THEN NULL ELSE o.w END
    FROM (SELECT x.id, x.w, x.n::smallint AS n FROM unnest(p_ids, p_with) WITH ORDINALITY x(id, w, n)) o
   WHERE m.id = o.id AND m.instance_id = p_instance AND m.ministry = p_ministry;
  GET DIAGNOSTICS got = ROW_COUNT; moved := moved + got;
  IF p_ministry = 'bus' THEN
    UPDATE bus_drivers d SET place = o.n, serves_with = CASE WHEN d.driver_role = 'coordinator' THEN NULL ELSE o.w END
      FROM (SELECT x.id, x.w, x.n::smallint AS n FROM unnest(p_ids, p_with) WITH ORDINALITY x(id, w, n)) o
     WHERE d.id = o.id AND d.instance_id = p_instance;
    GET DIAGNOSTICS got = ROW_COUNT; moved := moved + got;
  ELSIF p_ministry IN ('choir', 'band') THEN
    UPDATE choir_members c SET place = o.n, serves_with = CASE WHEN c.choir_role = 'director' THEN NULL ELSE o.w END
      FROM (SELECT x.id, x.w, x.n::smallint AS n FROM unnest(p_ids, p_with) WITH ORDINALITY x(id, w, n)) o
     WHERE c.id = o.id AND c.instance_id = p_instance AND (c.choir_role = 'musician') = (p_ministry = 'band');
    GET DIAGNOSTICS got = ROW_COUNT; moved := moved + got;
  END IF;
  RETURN moved > 0;
END $$;

/* The teams the caller may arrange; an asterisk is every one, for the office. */
CREATE OR REPLACE FUNCTION public.teams_i_arrange(p_instance uuid) RETURNS text[] LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN EXISTS (SELECT 1 FROM instance_members m WHERE m.instance_id = p_instance AND m.user_id = auth.uid() AND m.role IN ('owner', 'admin')) THEN ARRAY['*']
    ELSE coalesce((SELECT array_agg(DISTINCT t.x) FROM (SELECT m.ministry AS x FROM ministry_members m WHERE m.instance_id = p_instance AND m.user_id = auth.uid() AND m.job = 'leader'
           UNION SELECT unnest(ARRAY['choir', 'band', 'music', 'bus'])) t WHERE answers_for_team(p_instance, t.x, auth.uid())), '{}') END
$$;
DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['ministry_arrange(uuid, text, uuid[], uuid[])', 'teams_i_arrange(uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;

/* Who leads each ministry, for people who belong to the church, in the order the team was put in. */
CREATE OR REPLACE FUNCTION public.ministry_leaders(p_instance uuid)
RETURNS TABLE (ministry text, name text, job text, duties text, picture text, mine boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT x.ministry, x.name, x.job, x.duties, p.photo_thumb, coalesce(x.person = auth.uid(), false)
    FROM (SELECT m.ministry, m.display_name AS name, m.job, m.duties, m.user_id AS person, m.place FROM ministry_members m
           WHERE m.instance_id = p_instance AND m.job IN ('leader', 'assistant')
          UNION ALL -- the bus keeps its own list (0412)
          SELECT 'bus', d.display_name, CASE d.driver_role WHEN 'coordinator' THEN 'leader' ELSE 'assistant' END, NULL, d.user_id, d.place FROM bus_drivers d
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
           CASE d.driver_role WHEN 'driver' THEN 'Drives' WHEN 'dispatch' THEN 'Dispatch' END, d.user_id, d.serves_with, 1, d.place
      FROM bus_drivers d WHERE d.instance_id = p_instance AND d.active
    UNION ALL
    SELECT CASE WHEN c.choir_role = 'musician' THEN 'band' ELSE 'choir' END, c.id, c.display_name,
           CASE c.choir_role WHEN 'director' THEN 'leader' WHEN 'assistant' THEN 'assistant' ELSE 'member' END,
           CASE WHEN c.choir_role IN ('sound', 'media', 'tech') THEN initcap(c.choir_role) WHEN c.section IS NOT NULL AND c.section <> 'other' THEN initcap(c.section) END, c.user_id, c.serves_with, 1, c.place
      FROM choir_members c WHERE c.instance_id = p_instance)
  SELECT x.ministry, x.id, x.name, x.job, x.part, p.photo_thumb, x.serves_with, coalesce(x.person = auth.uid(), false)
    FROM x LEFT JOIN profiles p ON p.user_id = x.person
   WHERE user_in_instance(p_instance)
     -- One person on two lists of one team is shown once, from the list the ministry keeps for itself.
     AND NOT (x.rank = 1 AND EXISTS (SELECT 1 FROM x y WHERE y.rank = 0 AND y.ministry = x.ministry AND (y.person = x.person OR lower(btrim(y.name)) = lower(btrim(x.name)))))
   ORDER BY x.ministry, x.place NULLS LAST, array_position(ARRAY['leader', 'assistant', 'member'], x.job), x.name LIMIT 1000
$$;
COMMIT;
NOTIFY pgrst, 'reload schema';
