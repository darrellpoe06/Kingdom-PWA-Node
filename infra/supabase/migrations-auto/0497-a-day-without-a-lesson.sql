-- 0497: a day without a lesson (DR-2655).
-- Darrell, 2027-01-01: "$5 for every day that one of my children does not do a lesson on that particular day. Keep track and
-- quantify the totals and keep them somewhere where we can all see them."
-- A day is done when a lesson was read through, finished, or its test taken that day, in Chicago. Today is not counted until it is
-- over. Who counts, from when, how much, and what was paid, or given as grace or mercy, is kept by an owner or admin of the family;
-- the whole family sees it. He also said: "We've already been doing it. Go back for the whole history", and "I want the record to
-- show that we gave grace and mercy for the gaps." So it begins at each child's first lesson, and the gaps before today are written down.
BEGIN;
CREATE TABLE IF NOT EXISTS public.lesson_day_people (
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  starts      date NOT NULL,
  cents       int  NOT NULL DEFAULT 500 CHECK (cents BETWEEN 0 AND 100000),
  set_by      uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  set_at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (instance_id, user_id));
-- How a day, or an amount, was settled: paid, grace, mercy, or grace and mercy. A day is settled once; a mistake taken back stays on the record.
CREATE TABLE IF NOT EXISTS public.lesson_day_settled (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind        text NOT NULL CHECK (kind IN ('paid', 'grace', 'mercy', 'grace and mercy')),
  for_day     date,
  cents       int  CHECK (cents BETWEEN 1 AND 10000000),
  settled_at  timestamptz NOT NULL DEFAULT now(),
  settled_by  uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  undone_at   timestamptz,
  CHECK ((for_day IS NULL) <> (cents IS NULL)));
CREATE INDEX IF NOT EXISTS lesson_day_settled_idx ON public.lesson_day_settled (instance_id, user_id, settled_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS lesson_day_settled_once ON public.lesson_day_settled (instance_id, user_id, for_day) WHERE undone_at IS NULL AND for_day IS NOT NULL;
ALTER TABLE public.lesson_day_people ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_day_settled ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lesson_day_people, public.lesson_day_settled FROM PUBLIC, anon, authenticated;

-- The days somebody did a lesson since a day. Games and storybooks are play, not lessons (DR-2269).
CREATE OR REPLACE FUNCTION public.lesson_days_done(p_user uuid, p_since date) RETURNS SETOF date
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH r AS (SELECT * FROM learner_lesson_records WHERE user_id = p_user AND lesson_id !~ '^(storybook|order|memory|whoami|episode)-')
  SELECT DISTINCT d FROM (
    SELECT ((e ->> 'at')::timestamptz AT TIME ZONE 'America/Chicago')::date FROM r, jsonb_array_elements(r.quiz_history) e WHERE e ->> 'at' IS NOT NULL
    UNION ALL SELECT (completed_at AT TIME ZONE 'America/Chicago')::date FROM r
    UNION ALL SELECT (read_evidence_at AT TIME ZONE 'America/Chicago')::date FROM r
    UNION ALL SELECT day FROM lesson_reading_days WHERE user_id = p_user AND reached >= 90) x(d)
  WHERE d >= p_since $$;
REVOKE ALL ON FUNCTION public.lesson_days_done(uuid, date) FROM PUBLIC, anon, authenticated;

-- The family of whoever asks: the one that counts them, then one where this is kept, then one they run. A child may also have a home of
-- their own, and nothing they set there hides what the family keeps.
CREATE OR REPLACE FUNCTION public.my_family() RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT i.id FROM instances i JOIN instance_members m ON m.instance_id = i.id
   WHERE m.user_id = auth.uid() AND i.instance_type = 'family' 
   ORDER BY EXISTS (SELECT 1 FROM lesson_day_people p WHERE p.instance_id = i.id AND p.user_id = auth.uid() AND m.role NOT IN ('owner', 'admin')) DESC, EXISTS (SELECT 1 FROM lesson_day_people p WHERE p.instance_id = i.id) DESC, m.role IN ('owner', 'admin') DESC, m.joined_at LIMIT 1 $$;
REVOKE ALL ON FUNCTION public.my_family() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.family_lesson_days() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE f uuid := my_family(); today date := (now() AT TIME ZONE 'America/Chicago')::date; runs boolean;
BEGIN
  IF auth.uid() IS NULL OR f IS NULL THEN RETURN NULL; END IF;
  runs := coalesce(user_role_in_instance(f), '') IN ('owner', 'admin');
  RETURN jsonb_build_object('today', today, 'me', auth.uid(), 'can_change', runs,
    'people', coalesce((SELECT jsonb_agg(x.j ORDER BY x.name) FROM (
      SELECT m.display_name AS name, jsonb_build_object('user_id', p.user_id, 'name', m.display_name, 'starts', p.starts, 'cents', p.cents,
        'done', coalesce((SELECT jsonb_agg(d ORDER BY d) FROM lesson_days_done(p.user_id, p.starts) d), '[]'),
        'settled', coalesce((SELECT jsonb_agg(jsonb_build_object('id', y.id, 'kind', y.kind, 'day', y.for_day, 'cents', y.cents, 'at', y.settled_at) ORDER BY y.settled_at DESC, y.for_day DESC)
                               FROM lesson_day_settled y WHERE y.instance_id = f AND y.user_id = p.user_id AND y.undone_at IS NULL), '[]')) AS j
        FROM lesson_day_people p JOIN instance_members m ON m.instance_id = f AND m.user_id = p.user_id WHERE p.instance_id = f) x), '[]'),
    'family', CASE WHEN runs THEN (SELECT jsonb_agg(jsonb_build_object('user_id', m.user_id, 'name', m.display_name,
        'child', m.role = 'child' OR coalesce(m.relationship, '') ~* '\m(son|daughter|child|stepson|stepdaughter)\M') ORDER BY m.display_name) FROM instance_members m WHERE m.instance_id = f) END);
END $$;

-- Who counts, from when, and how much a day. p_on false stops counting; what was settled is kept.
CREATE OR REPLACE FUNCTION public.family_lesson_days_set(p_user uuid, p_on boolean, p_starts date, p_cents int) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE f uuid := my_family();
BEGIN
  IF auth.uid() IS NULL OR coalesce(user_role_in_instance(f), '') NOT IN ('owner', 'admin') THEN RAISE EXCEPTION 'only the family''s owners and admins set this' USING ERRCODE = '42501'; END IF;
  IF NOT EXISTS (SELECT 1 FROM instance_members WHERE instance_id = f AND user_id = p_user) THEN RAISE EXCEPTION 'that person is not in this family' USING ERRCODE = '22023'; END IF;
  IF NOT coalesce(p_on, false) THEN DELETE FROM lesson_day_people WHERE instance_id = f AND user_id = p_user; RETURN; END IF;
  INSERT INTO lesson_day_people (instance_id, user_id, starts, cents, set_by)
  VALUES (f, p_user, coalesce(p_starts, (now() AT TIME ZONE 'America/Chicago')::date), coalesce(p_cents, 500), auth.uid())
  ON CONFLICT (instance_id, user_id) DO UPDATE SET starts = excluded.starts, cents = excluded.cents, set_by = excluded.set_by, set_at = now();
END $$;

-- A day, or an amount, is paid, or given as grace or mercy; or a mistake is taken back. All of it stays on the record.
CREATE OR REPLACE FUNCTION public.family_lesson_days_settle(p_user uuid, p_kind text, p_day date DEFAULT NULL, p_cents int DEFAULT NULL, p_undo uuid DEFAULT NULL) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE f uuid := my_family();
BEGIN
  IF auth.uid() IS NULL OR coalesce(user_role_in_instance(f), '') NOT IN ('owner', 'admin') THEN RAISE EXCEPTION 'only the family''s owners and admins mark this' USING ERRCODE = '42501'; END IF;
  IF p_undo IS NOT NULL THEN UPDATE lesson_day_settled SET undone_at = now() WHERE id = p_undo AND instance_id = f AND undone_at IS NULL; RETURN; END IF;
  IF NOT EXISTS (SELECT 1 FROM lesson_day_people WHERE instance_id = f AND user_id = p_user) THEN RAISE EXCEPTION 'that person is not counted here' USING ERRCODE = '22023'; END IF;
  IF p_day IS NOT NULL THEN UPDATE lesson_day_settled SET undone_at = now() WHERE instance_id = f AND user_id = p_user AND for_day = p_day AND undone_at IS NULL; END IF;
  INSERT INTO lesson_day_settled (instance_id, user_id, kind, for_day, cents, settled_by) VALUES (f, p_user, p_kind, p_day, CASE WHEN p_day IS NULL THEN p_cents END, auth.uid());
END $$;
REVOKE ALL ON FUNCTION public.family_lesson_days(), public.family_lesson_days_set(uuid, boolean, date, int), public.family_lesson_days_settle(uuid, text, date, int, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.family_lesson_days(), public.family_lesson_days_set(uuid, boolean, date, int), public.family_lesson_days_settle(uuid, text, date, int, uuid) TO authenticated;

-- THE HISTORY. His family, his children who have done lessons, from the first lesson that is only theirs (a shared phone once copied a
-- grown-up's lessons into a child's account), $5 a day. Every gap before today: grace and mercy, as he gave it. Runs once.
DO $$
DECLARE f uuid := (SELECT id FROM instances WHERE slug = 'poe-family'); boss uuid; today date := (now() AT TIME ZONE 'America/Chicago')::date;
BEGIN
  IF f IS NULL OR EXISTS (SELECT 1 FROM lesson_day_people WHERE instance_id = f) THEN RETURN; END IF;
  boss := (SELECT user_id FROM instance_members WHERE instance_id = f AND role = 'owner' ORDER BY joined_at LIMIT 1);
  WITH x AS (
    SELECT user_id, lesson_id, (e ->> 'at')::timestamptz t FROM learner_lesson_records, jsonb_array_elements(quiz_history) e WHERE e ->> 'at' IS NOT NULL
    UNION SELECT user_id, lesson_id, completed_at FROM learner_lesson_records WHERE completed_at IS NOT NULL
    UNION SELECT user_id, lesson_id, read_evidence_at FROM learner_lesson_records WHERE read_evidence_at IS NOT NULL)
  INSERT INTO lesson_day_people (instance_id, user_id, starts, cents, set_by)
  SELECT f, m.user_id, (min(x.t) AT TIME ZONE 'America/Chicago')::date, 500, boss
    FROM instance_members m JOIN x ON x.user_id = m.user_id
   WHERE m.instance_id = f AND (m.role = 'child' OR coalesce(m.relationship, '') ~* '\m(son|daughter)\M') AND x.lesson_id !~ '^(storybook|order|memory|whoami|episode)-'
     AND NOT EXISTS (SELECT 1 FROM x y WHERE y.user_id <> x.user_id AND y.lesson_id = x.lesson_id AND y.t = x.t)
   GROUP BY m.user_id;
  INSERT INTO lesson_day_settled (instance_id, user_id, kind, for_day, settled_by)
  SELECT f, p.user_id, 'grace and mercy', g::date, boss FROM lesson_day_people p, generate_series(p.starts::timestamp, (today - 1)::timestamp, interval '1 day') g
   WHERE p.instance_id = f AND g::date NOT IN (SELECT d FROM lesson_days_done(p.user_id, p.starts) d);
END $$;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
COMMIT;
