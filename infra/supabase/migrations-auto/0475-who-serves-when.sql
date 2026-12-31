-- =============================================================================
-- 0475 -- who serves when, across every ministry (DR-2606)
-- =============================================================================
-- Darrell, 2026-12-31: "someone could be on the security team that will also be a driver... we'll be able to coordinate where people are
-- when they are, and there's timelines. So if you did the bus, you'd be done by a certain time. You can actually do certain other things
-- in another ministry... help people stack ministries."
--   1. church_shifts: one time one ministry needs people, from when to when, what for, and how many.
--   2. church_shift_people: who is on it: asked, yes, or no. A person with no account yet may be written in by name.
--   3. serving_clash(): where else that person is in those minutes, on any ministry's list, the bus schedule included. Back to back is
--      no clash. Whoever is putting them on is told, and may still do it.
--   4. serving_board(): what everybody in the church sees. Whoever answers for a team (0472) makes its times and puts people on; anybody
--      on the team takes an open place; everybody answers for themselves.
-- No table here is read or written by hand: every road is one of these functions. IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
SET LOCAL check_function_bodies = off;
CREATE TABLE IF NOT EXISTS public.church_shifts (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  ministry    text NOT NULL CHECK (ministry ~ '^[a-z0-9-]{1,40}$'),
  what        text NOT NULL DEFAULT '' CHECK (char_length(what) <= 120),
  starts_at   timestamptz NOT NULL,
  ends_at     timestamptz NOT NULL,
  needs       smallint NOT NULL DEFAULT 1 CHECK (needs BETWEEN 1 AND 200),
  series      uuid,
  made_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid(),
  made_at     timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_at > starts_at AND ends_at <= starts_at + interval '24 hours')
);
CREATE INDEX IF NOT EXISTS church_shifts_idx ON public.church_shifts (instance_id, starts_at);
CREATE TABLE IF NOT EXISTS public.church_shift_people (
  id       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shift_id uuid NOT NULL REFERENCES public.church_shifts(id) ON DELETE CASCADE,
  person   uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  name     text NOT NULL DEFAULT '' CHECK (char_length(name) <= 120),
  answer   text NOT NULL DEFAULT 'asked' CHECK (answer IN ('asked', 'yes', 'no')),
  put_by   uuid REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid(),
  put_at   timestamptz NOT NULL DEFAULT now(),
  CHECK (person IS NOT NULL OR btrim(name) <> '')
);
CREATE UNIQUE INDEX IF NOT EXISTS church_shift_people_once ON public.church_shift_people (shift_id, person) WHERE person IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS church_shift_people_name ON public.church_shift_people (shift_id, lower(btrim(name))) WHERE person IS NULL;
CREATE INDEX IF NOT EXISTS church_shift_people_person ON public.church_shift_people (person);
ALTER TABLE public.church_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_shift_people ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.church_shifts, public.church_shift_people FROM anon, authenticated;

/* 'YYYY-MM-DD' and 'HH:MM' on the church's own clock; NULL when it is not a time. */
CREATE OR REPLACE FUNCTION public.church_moment(p_day date, p_clock text) RETURNS timestamptz LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT CASE WHEN p_clock ~ '^([01]?\d|2[0-3]):[0-5]\d$' THEN (p_day + p_clock::time) AT TIME ZONE 'America/Chicago' END
$$;
/* Every place everybody is, from both lists: the shifts, and the bus schedule the coordinator already keeps. */
CREATE OR REPLACE FUNCTION public.serving_all(p_instance uuid, p_from timestamptz, p_to timestamptz)
RETURNS TABLE (id uuid, ministry text, what text, starts_at timestamptz, ends_at timestamptz, needs int, series uuid, row_id uuid, person uuid, name text, answer text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT s.id, s.ministry, s.what, s.starts_at, s.ends_at, s.needs::int, s.series, p.id, p.person, CASE WHEN p.person IS NULL THEN p.name ELSE name_at_church(p_instance, p.person) END, p.answer
    FROM church_shifts s LEFT JOIN church_shift_people p ON p.shift_id = s.id WHERE s.instance_id = p_instance AND s.starts_at < p_to AND s.ends_at > p_from
  UNION ALL
  SELECT b.id, 'bus', coalesce('Driving ' || nullif(btrim(b.route_name), ''), 'Driving'), b.a, CASE WHEN b.z > b.a THEN b.z ELSE b.z + interval '1 day' END, 1, NULL, NULL, b.who,
         b.called, CASE b.status WHEN 'confirmed' THEN 'yes' WHEN 'covered' THEN 'yes' WHEN 'declined' THEN 'no' ELSE 'asked' END
    FROM (SELECT x.id, x.route_name, x.status, coalesce(x.driver_user_id, d.user_id) AS who, coalesce(nullif(btrim(x.driver_name), ''), d.display_name) AS called,
                 church_moment(x.service_date, x.arrive_time) AS a, church_moment(x.service_date, x.end_time) AS z
            FROM bus_schedule x LEFT JOIN bus_drivers d ON d.id = x.driver_id
           WHERE x.instance_id = p_instance AND x.service_date BETWEEN (p_from AT TIME ZONE 'America/Chicago')::date - 1 AND (p_to AT TIME ZONE 'America/Chicago')::date) b
   WHERE b.a IS NOT NULL AND b.z IS NOT NULL AND b.a < p_to AND CASE WHEN b.z > b.a THEN b.z ELSE b.z + interval '1 day' END > p_from
$$;
/* Where else this person is in those minutes. Somebody who said no to a place is not there. */
CREATE OR REPLACE FUNCTION public.serving_clash(p_instance uuid, p_person uuid, p_name text, p_starts timestamptz, p_ends timestamptz, p_but uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('ministry', a.ministry, 'what', a.what, 'starts_at', a.starts_at, 'ends_at', a.ends_at) ORDER BY a.starts_at), '[]')
    FROM serving_all(p_instance, p_starts, p_ends) a
   WHERE a.id IS DISTINCT FROM p_but AND a.answer <> 'no'
     AND CASE WHEN p_person IS NOT NULL THEN a.person = p_person ELSE a.person IS NULL AND lower(btrim(a.name)) = lower(btrim(p_name)) END
$$;

/* What everybody who belongs to the church sees: each time, who is on it, and what is still open. */
CREATE OR REPLACE FUNCTION public.serving_board(p_instance uuid, p_from date, p_to date) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN auth.uid() IS NULL OR p_to < p_from OR p_to > p_from + 62 OR NOT EXISTS (SELECT 1 FROM instance_members m WHERE m.instance_id = p_instance AND m.user_id = auth.uid()) THEN NULL
  ELSE (SELECT coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'ministry', t.ministry, 'what', t.what, 'starts_at', t.starts_at, 'ends_at', t.ends_at, 'needs', t.needs, 'series', t.series,
                 'from', t.kept, 'runs', t.kept = 'here' AND answers_for_team(p_instance, t.ministry, auth.uid()), 'on_team', on_the_team(p_instance, t.ministry, auth.uid()), 'people', t.people) ORDER BY t.starts_at, t.ministry, t.what), '[]')
          FROM (SELECT a.id, a.ministry, a.what, a.starts_at, a.ends_at, a.needs, a.series, CASE WHEN bool_or(a.row_id IS NULL AND a.name IS NOT NULL) THEN 'bus' ELSE 'here' END AS kept,
                       coalesce(jsonb_agg(jsonb_build_object('id', a.row_id, 'name', a.name, 'answer', a.answer, 'me', coalesce(a.person = auth.uid(), false)) ORDER BY a.answer = 'no', a.name) FILTER (WHERE a.name IS NOT NULL), '[]') AS people
                  FROM serving_all(p_instance, church_moment(p_from, '00:00'), church_moment(p_to + 1, '00:00')) a
                 GROUP BY a.id, a.ministry, a.what, a.starts_at, a.ends_at, a.needs, a.series) t) END
$$;
/* Make a time a ministry needs people, this week and for as many weeks after as asked. */
CREATE OR REPLACE FUNCTION public.shift_make(p_instance uuid, p_ministry text, p_day date, p_from text, p_to text, p_what text, p_needs int, p_weeks int) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE k int; same uuid := CASE WHEN coalesce(p_weeks, 1) > 1 THEN gen_random_uuid() END; a timestamptz; z timestamptz;
BEGIN
  IF auth.uid() IS NULL OR NOT coalesce(answers_for_team(p_instance, p_ministry, auth.uid()), false) THEN RAISE EXCEPTION 'not yours to plan' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_day IS NULL OR church_moment(p_day, p_from) IS NULL OR church_moment(p_day, p_to) IS NULL OR coalesce(p_weeks, 1) NOT BETWEEN 1 AND 52 THEN RETURN 0; END IF;
  FOR k IN 0 .. coalesce(p_weeks, 1) - 1 LOOP
    a := church_moment(p_day + 7 * k, p_from); z := church_moment(p_day + 7 * k, p_to);
    IF z <= a THEN z := church_moment(p_day + 7 * k + 1, p_to); END IF; -- it goes past midnight
    INSERT INTO church_shifts (instance_id, ministry, what, starts_at, ends_at, needs, series) VALUES (p_instance, p_ministry, btrim(coalesce(p_what, '')), a, z, coalesce(p_needs, 1), same);
  END LOOP;
  RETURN coalesce(p_weeks, 1);
END $$;
/* Take a time away: this one, or this one and every later one made with it. */
CREATE OR REPLACE FUNCTION public.shift_drop(p_shift uuid, p_rest boolean) RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE s church_shifts; n int;
BEGIN
  SELECT * INTO s FROM church_shifts WHERE id = p_shift;
  IF NOT FOUND OR auth.uid() IS NULL OR NOT coalesce(answers_for_team(s.instance_id, s.ministry, auth.uid()), false) THEN RETURN 0; END IF;
  DELETE FROM church_shifts x WHERE x.id = s.id OR (p_rest AND s.series IS NOT NULL AND x.series = s.series AND x.starts_at >= s.starts_at);
  GET DIAGNOSTICS n = ROW_COUNT; RETURN n;
END $$;
/*
 * Put somebody on. p_who is their row on the team's own list (ministry_teams), or NULL for yourself. Yourself is a yes; anybody else is asked.
 * Answers {"ok":true}, {"clash":[where else they are]}, {"why":"full"} or {"why":"not-on-the-team"}. p_anyway puts them on through a clash.
 */
CREATE OR REPLACE FUNCTION public.shift_put(p_shift uuid, p_who uuid, p_anyway boolean) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE s church_shifts; me uuid := auth.uid(); person_ uuid; name_ text; hit jsonb; boss boolean;
BEGIN
  SELECT * INTO s FROM church_shifts WHERE id = p_shift FOR UPDATE;
  IF NOT FOUND OR me IS NULL THEN RETURN jsonb_build_object('why', 'gone'); END IF;
  boss := coalesce(answers_for_team(s.instance_id, s.ministry, me), false);
  IF p_who IS NULL THEN
    IF NOT boss AND NOT coalesce(on_the_team(s.instance_id, s.ministry, me), false) THEN RETURN jsonb_build_object('why', 'not-on-the-team'); END IF;
    person_ := me; name_ := '';
  ELSE
    IF NOT boss THEN RETURN jsonb_build_object('why', 'not-yours'); END IF;
    SELECT t.u, t.n INTO person_, name_ FROM (
      SELECT m.user_id AS u, m.display_name AS n FROM ministry_members m WHERE m.id = p_who AND m.instance_id = s.instance_id AND m.ministry = s.ministry
      UNION ALL SELECT d.user_id, d.display_name FROM bus_drivers d WHERE d.id = p_who AND d.instance_id = s.instance_id AND s.ministry = 'bus' AND d.active
      UNION ALL SELECT c.user_id, c.display_name FROM choir_members c WHERE c.id = p_who AND c.instance_id = s.instance_id AND s.ministry IN ('choir', 'band', 'music')) t LIMIT 1;
    IF NOT FOUND THEN RETURN jsonb_build_object('why', 'not-on-the-team'); END IF;
  END IF;
  IF (SELECT count(*) FROM church_shift_people p WHERE p.shift_id = s.id AND p.answer <> 'no' AND p.person IS DISTINCT FROM coalesce(person_, '00000000-0000-0000-0000-000000000000')) >= s.needs AND NOT boss THEN
    RETURN jsonb_build_object('why', 'full'); END IF;
  hit := serving_clash(s.instance_id, person_, name_, s.starts_at, s.ends_at, s.id);
  IF jsonb_array_length(hit) > 0 AND NOT coalesce(p_anyway, false) THEN RETURN jsonb_build_object('clash', hit); END IF;
  IF person_ IS NULL THEN
    INSERT INTO church_shift_people (shift_id, name) VALUES (s.id, btrim(name_)) ON CONFLICT DO NOTHING;
  ELSE
    INSERT INTO church_shift_people (shift_id, person, answer) VALUES (s.id, person_, CASE WHEN person_ = me THEN 'yes' ELSE 'asked' END)
      ON CONFLICT (shift_id, person) WHERE person IS NOT NULL DO UPDATE SET answer = EXCLUDED.answer, put_by = me, put_at = now();
  END IF;
  RETURN jsonb_build_object('ok', true);
END $$;
/* Yes or no for yourself; whoever answers for the team may write it down for somebody. */
CREATE OR REPLACE FUNCTION public.shift_answer(p_row uuid, p_answer text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR p_answer NOT IN ('yes', 'no') THEN RETURN false; END IF;
  UPDATE church_shift_people p SET answer = p_answer FROM church_shifts s
   WHERE p.id = p_row AND s.id = p.shift_id AND (p.person = auth.uid() OR answers_for_team(s.instance_id, s.ministry, auth.uid()));
  RETURN FOUND;
END $$;
/* Take somebody off: themselves, or whoever answers for the team. */
CREATE OR REPLACE FUNCTION public.shift_off(p_row uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN false; END IF;
  DELETE FROM church_shift_people p USING church_shifts s WHERE p.id = p_row AND s.id = p.shift_id AND (p.person = auth.uid() OR answers_for_team(s.instance_id, s.ministry, auth.uid()));
  RETURN FOUND;
END $$;
DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['church_moment(date, text)', 'serving_all(uuid, timestamptz, timestamptz)', 'serving_clash(uuid, uuid, text, timestamptz, timestamptz, uuid)', 'serving_board(uuid, date, date)',
    'shift_make(uuid, text, date, text, text, text, int, int)', 'shift_drop(uuid, boolean)', 'shift_put(uuid, uuid, boolean)', 'shift_answer(uuid, text)', 'shift_off(uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    IF f !~ '^(church_moment|serving_all|serving_clash)' THEN EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f); END IF;
  END LOOP;
END $$;
-- The new tables stand behind the read-only and assistant walls, as every church table does.
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
COMMIT;
NOTIFY pgrst, 'reload schema';
