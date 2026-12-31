-- =============================================================================
-- 0476 -- every ministry has its own space, and people are told (DR-2607)
-- =============================================================================
-- Darrell, 2026-12-31: "just create the spaces and make sure that we have the ability to do it... Take the workflows and understand them
-- and make sure that those work."
--   1. Somebody a leader said yes to is on the team even when they hold no seat in the church's app yet. They now see their own team, its
--      times and its space, and nothing of any other team. Everybody with a seat sees what they saw.
--   2. ministry_notes: what a team writes to one another, read by that team, whoever answers for it, and the office.
--   3. team_space(): one ministry's guidelines and notes, and what this person may do there.
--   4. serve_to_ring(), notes_to_ring(): who hears that they were asked to serve, that somebody cannot, that they serve tomorrow, or that
--      their team wrote. The site's own sender asks; it carries no name and no word of it. Quiet days and choices are kept (0398).
-- Kept from 0475: who may plan, put on and answer. IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
SET LOCAL check_function_bodies = off;
ALTER TABLE public.church_shift_people ADD COLUMN IF NOT EXISTS answered_at timestamptz, ADD COLUMN IF NOT EXISTS answered_by uuid REFERENCES auth.users(id) ON DELETE SET NULL;
CREATE TABLE IF NOT EXISTS public.ministry_notes (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  ministry    text NOT NULL CHECK (ministry ~ '^[a-z0-9-]{1,40}$'),
  sender      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
  body        text NOT NULL CHECK (char_length(btrim(body)) BETWEEN 1 AND 2000),
  at          timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ministry_notes_idx ON public.ministry_notes (instance_id, ministry, at DESC);
ALTER TABLE public.ministry_notes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ministry_notes FROM anon, authenticated; -- every road is a function below

/* Each team by name and picture: for people who belong to the church, and each team for whoever is on it. */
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
   WHERE (user_in_instance(p_instance) OR on_the_team(p_instance, x.ministry, auth.uid()))
     -- One person on two lists of one team is shown once, from the list the ministry keeps for itself.
     AND NOT (x.rank = 1 AND EXISTS (SELECT 1 FROM x y WHERE y.rank = 0 AND y.ministry = x.ministry AND (y.person = x.person OR lower(btrim(y.name)) = lower(btrim(x.name)))))
   ORDER BY x.ministry, x.place NULLS LAST, array_position(ARRAY['leader', 'assistant', 'member'], x.job), x.name LIMIT 1000
$$;

/* What everybody who belongs to the church sees; and for somebody on a team with no seat yet, their own teams. */
CREATE OR REPLACE FUNCTION public.serving_board(p_instance uuid, p_from date, p_to date) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN auth.uid() IS NULL OR p_to < p_from OR p_to > p_from + 62 OR NOT (user_in_instance(p_instance) OR EXISTS (SELECT 1 FROM ministry_members m WHERE m.instance_id = p_instance AND m.user_id = auth.uid())) THEN NULL
  ELSE (SELECT coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'ministry', t.ministry, 'what', t.what, 'starts_at', t.starts_at, 'ends_at', t.ends_at, 'needs', t.needs, 'series', t.series,
                 'from', t.kept, 'runs', t.kept = 'here' AND answers_for_team(p_instance, t.ministry, auth.uid()), 'on_team', on_the_team(p_instance, t.ministry, auth.uid()), 'people', t.people) ORDER BY t.starts_at, t.ministry, t.what), '[]')
          FROM (SELECT a.id, a.ministry, a.what, a.starts_at, a.ends_at, a.needs, a.series, CASE WHEN bool_or(a.row_id IS NULL AND a.name IS NOT NULL) THEN 'bus' ELSE 'here' END AS kept,
                       coalesce(jsonb_agg(jsonb_build_object('id', a.row_id, 'name', a.name, 'answer', a.answer, 'me', coalesce(a.person = auth.uid(), false)) ORDER BY a.answer = 'no', a.name) FILTER (WHERE a.name IS NOT NULL), '[]') AS people
                  FROM serving_all(p_instance, church_moment(p_from, '00:00'), church_moment(p_to + 1, '00:00')) a
                 GROUP BY a.id, a.ministry, a.what, a.starts_at, a.ends_at, a.needs, a.series) t
         WHERE user_in_instance(p_instance) OR on_the_team(p_instance, t.ministry, auth.uid())) END
$$;

/* Yes or no for yourself; whoever answers for the team may write it down for somebody. */
CREATE OR REPLACE FUNCTION public.shift_answer(p_row uuid, p_answer text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR p_answer NOT IN ('yes', 'no') THEN RETURN false; END IF;
  UPDATE church_shift_people p SET answer = p_answer, answered_at = now(), answered_by = auth.uid() FROM church_shifts s
   WHERE p.id = p_row AND s.id = p.shift_id AND (p.person = auth.uid() OR answers_for_team(s.instance_id, s.ministry, auth.uid()));
  RETURN FOUND;
END $$;

/* One ministry's own space: how it does things, what its people wrote, and what I may do here. NULL for somebody it is not for. */
CREATE OR REPLACE FUNCTION public.team_space(p_instance uuid, p_ministry text) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH me AS (SELECT coalesce(answers_for_team(p_instance, p_ministry, auth.uid()), false) AS runs, coalesce(on_the_team(p_instance, p_ministry, auth.uid()), false) AS on_it)
  SELECT CASE WHEN auth.uid() IS NOT NULL AND (runs OR on_it OR user_in_instance(p_instance)) THEN jsonb_build_object('runs', runs, 'on_team', on_it,
      'guidelines', (SELECT g.guidelines FROM ministry_guides g WHERE g.instance_id = p_instance AND g.ministry = p_ministry),
      'notes', CASE WHEN runs OR on_it THEN (SELECT coalesce(jsonb_agg(jsonb_build_object('id', n.id, 'name', name_at_church(p_instance, n.sender), 'picture', (SELECT p.photo_thumb FROM profiles p WHERE p.user_id = n.sender),
                  'mine', n.sender = auth.uid(), 'body', n.body, 'at', n.at) ORDER BY n.at), '[]')
                FROM (SELECT * FROM ministry_notes x WHERE x.instance_id = p_instance AND x.ministry = p_ministry ORDER BY x.at DESC LIMIT 100) n) END) END FROM me
$$;
/* Write to the team. */
CREATE OR REPLACE FUNCTION public.team_say(p_instance uuid, p_ministry text, p_words text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE made uuid;
BEGIN
  IF auth.uid() IS NULL OR char_length(btrim(coalesce(p_words, ''))) NOT BETWEEN 1 AND 2000 OR p_ministry !~ '^[a-z0-9-]{1,40}$'
     OR NOT coalesce(answers_for_team(p_instance, p_ministry, auth.uid()) OR on_the_team(p_instance, p_ministry, auth.uid()), false)
     OR (SELECT count(*) FROM ministry_notes n WHERE n.sender = auth.uid() AND n.at > now() - interval '1 hour') >= 60 THEN RETURN NULL; END IF;
  INSERT INTO ministry_notes (instance_id, ministry, body) VALUES (p_instance, p_ministry, btrim(p_words)) RETURNING id INTO made;
  RETURN made;
END $$;
/* Take a note back: your own, or any on a team you answer for. */
CREATE OR REPLACE FUNCTION public.team_unsay(p_note uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN false; END IF;
  DELETE FROM ministry_notes n WHERE n.id = p_note AND (n.sender = auth.uid() OR answers_for_team(n.instance_id, n.ministry, auth.uid()));
  RETURN FOUND;
END $$;

/* Who may be rung now, once for each piece of news: not on their quiet day, and not if they turned news about people off. */
CREATE OR REPLACE FUNCTION public.may_ring(p_instance uuid, p_person uuid, p_once text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT NOT EXISTS (SELECT 1 FROM push_sends s WHERE s.instance_id = p_instance AND s.dedupe_key = p_once)
     AND NOT EXISTS (SELECT 1 FROM arrival_choices c WHERE c.user_id = p_person AND (NOT coalesce((c.rings ->> 'people')::boolean, true) OR extract(dow FROM now() AT TIME ZONE 'America/Chicago')::int = ANY (coalesce(c.quiet_days, '{}'))))
$$;
/*
 * A time's id: whoever was just asked hears it, and whoever leads hears that somebody cannot. No id is the house clock: whoever serves in the
 * next day hears it once, between nine in the morning and eight at night.
 */
CREATE OR REPLACE FUNCTION public.serve_to_ring(p_key uuid) RETURNS TABLE (instance_id uuid, once text, side text, home_id uuid, user_ids uuid[]) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH x AS (SELECT s.instance_id AS inst, s.ministry, s.starts_at, p.* FROM church_shift_people p JOIN church_shifts s ON s.id = p.shift_id WHERE s.starts_at > now() AND (p_key IS NULL OR s.id = p_key)),
  news AS (
    SELECT inst, 'serve-ask:' || id || ':' || extract(epoch FROM put_at)::bigint AS once, 'serve'::text AS side, person FROM x
     WHERE p_key IS NOT NULL AND answer = 'asked' AND person IS DISTINCT FROM put_by AND put_at > now() - interval '15 minutes'
    UNION ALL
    SELECT x.inst, 'serve-no:' || x.id || ':' || extract(epoch FROM x.answered_at)::bigint, 'servenot', m.user_id FROM x JOIN ministry_members m ON m.instance_id = x.inst AND m.ministry = x.ministry AND m.job = 'leader'
     WHERE p_key IS NOT NULL AND x.answer = 'no' AND x.answered_at > now() - interval '15 minutes' AND x.answered_by = x.person AND m.user_id IS DISTINCT FROM x.person
    UNION ALL
    SELECT inst, 'serve-soon:' || id, 'servesoon', person FROM x
     WHERE p_key IS NULL AND answer <> 'no' AND starts_at < now() + interval '24 hours' AND put_at < now() - interval '3 hours' AND extract(hour FROM now() AT TIME ZONE 'America/Chicago') BETWEEN 9 AND 19)
  SELECT n.inst, n.once, n.side, NULL::uuid, array_agg(DISTINCT n.person) FROM news n WHERE n.person IS NOT NULL AND may_ring(n.inst, n.person, n.once) GROUP BY n.inst, n.once, n.side LIMIT 100
$$;
/* A note's id: the rest of that team hears that it wrote, once an hour at most. */
CREATE OR REPLACE FUNCTION public.notes_to_ring(p_key uuid) RETURNS TABLE (instance_id uuid, once text, side text, home_id uuid, user_ids uuid[]) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT n.instance_id, o.once, 'teamnote', NULL::uuid, array_agg(DISTINCT t.person)
    FROM ministry_notes n CROSS JOIN LATERAL (SELECT 'team-note:' || n.ministry || ':' || to_char(n.at AT TIME ZONE 'UTC', 'YYYYMMDDHH24') AS once) o
    JOIN LATERAL (SELECT m.user_id AS person FROM ministry_members m WHERE m.instance_id = n.instance_id AND m.ministry = n.ministry
                  UNION SELECT d.user_id FROM bus_drivers d WHERE d.instance_id = n.instance_id AND n.ministry = 'bus' AND d.active
                  UNION SELECT c.user_id FROM choir_members c WHERE c.instance_id = n.instance_id AND n.ministry IN ('choir', 'band', 'music') AND on_the_team(n.instance_id, n.ministry, c.user_id)) t ON true
   WHERE n.id = p_key AND n.at > now() - interval '15 minutes' AND t.person IS NOT NULL AND t.person <> n.sender AND may_ring(n.instance_id, t.person, o.once) GROUP BY n.instance_id, o.once
$$;
DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['team_space(uuid, text)', 'team_say(uuid, text, text)', 'team_unsay(uuid)', 'may_ring(uuid, uuid, text)', 'serve_to_ring(uuid)', 'notes_to_ring(uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    IF f LIKE 'team_%' THEN EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f); END IF;
    IF f LIKE '%_to_ring%' THEN EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO service_role', f); END IF;
  END LOOP;
END $$;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
COMMIT;
NOTIFY pgrst, 'reload schema';
