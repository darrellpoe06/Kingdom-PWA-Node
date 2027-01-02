-- 0512: the days missed are owed until grace is given, and every day shows its proof (DR-2696; the rule is 0497, DR-2655).
-- Darrell, 2027-01-02: "That tally actually shouldn't be 0... from the start of the app, when they started taking their first lesson,
-- how many have they missed? I want to be able to push a button that says grace and mercy." 0497 wrote grace and mercy on every gap
-- before January 1 by itself, as he had asked that day. Now he gives it. Those rows are taken back, not erased.
-- Only what 0497 wrote in one stroke: one moment, more than one child, before this was asked. What a person marked is never touched.
UPDATE public.lesson_day_settled s SET undone_at = now()
  FROM (SELECT instance_id, settled_at FROM public.lesson_day_settled
         WHERE kind = 'grace and mercy' AND for_day IS NOT NULL AND settled_at < '2027-01-02 15:00+00'
         GROUP BY instance_id, settled_at HAVING count(*) > 10) w
 WHERE s.instance_id = w.instance_id AND s.settled_at = w.settled_at AND s.kind = 'grace and mercy' AND s.for_day IS NOT NULL AND s.undone_at IS NULL;

-- What a day rests on: each lesson, and whether it was read, finished or tested. `copied` is a lesson another person's record holds at the
-- very same moment: a phone they shared once wrote one person's lessons into another's.
CREATE OR REPLACE FUNCTION public.lesson_days_proof(p_user uuid, p_since date) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH all_ AS (
    SELECT user_id, lesson_id, (e ->> 'at')::timestamptz t, 'test' how FROM learner_lesson_records, jsonb_array_elements(quiz_history) e WHERE e ->> 'at' IS NOT NULL
    UNION ALL SELECT user_id, lesson_id, completed_at, 'finished' FROM learner_lesson_records WHERE completed_at IS NOT NULL
    UNION ALL SELECT user_id, lesson_id, read_evidence_at, 'read' FROM learner_lesson_records WHERE read_evidence_at IS NOT NULL),
  mine AS (
    SELECT (t AT TIME ZONE 'America/Chicago')::date d, lesson_id, how,
           EXISTS (SELECT 1 FROM all_ o WHERE o.user_id <> p_user AND o.lesson_id = a.lesson_id AND o.t = a.t) copied
      FROM all_ a WHERE user_id = p_user
    UNION ALL SELECT day, lesson_id, 'read', false FROM lesson_reading_days WHERE user_id = p_user AND reached >= 90)
  SELECT coalesce(jsonb_agg(jsonb_build_object('day', d, 'lesson', lesson_id, 'how', hows, 'copied', copied) ORDER BY d, lesson_id), '[]')
    FROM (SELECT d, lesson_id, array_agg(DISTINCT how ORDER BY how) hows, bool_and(copied) copied FROM mine
           WHERE d >= p_since AND lesson_id !~ '^(storybook|order|memory|whoami|episode)-' GROUP BY d, lesson_id) x $$;
REVOKE ALL ON FUNCTION public.lesson_days_proof(uuid, date) FROM PUBLIC, anon, authenticated;

-- SEEN, OR OWNED, BEFORE IT IS FORGIVEN. Darrell, 2027-01-02: "Grace and mercy has to actually get a admitting of guilt, or they have to see it."
-- One row each time: the person opened what they missed ('seen'), or said it was so ('owned'); with how many days and how much it was then.
CREATE TABLE IF NOT EXISTS public.lesson_day_seen (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind        text NOT NULL CHECK (kind IN ('seen', 'owned')),
  missed      int  NOT NULL,
  cents       int  NOT NULL,
  at          timestamptz NOT NULL DEFAULT now(),
  said_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL);
CREATE INDEX IF NOT EXISTS lesson_day_seen_idx ON public.lesson_day_seen (instance_id, user_id, at DESC);
ALTER TABLE public.lesson_day_seen ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lesson_day_seen FROM PUBLIC, anon, authenticated;

-- The days somebody missed: every day since their first lesson that is over and had none.
CREATE OR REPLACE FUNCTION public.lesson_days_missed(p_family uuid, p_user uuid) RETURNS SETOF date
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT g::date FROM lesson_day_people p, generate_series(p.starts::timestamp, ((now() AT TIME ZONE 'America/Chicago')::date - 1)::timestamp, interval '1 day') g
   WHERE p.instance_id = p_family AND p.user_id = p_user AND g::date NOT IN (SELECT d FROM lesson_days_done(p.user_id, p.starts) d) $$;
REVOKE ALL ON FUNCTION public.lesson_days_missed(uuid, uuid) FROM PUBLIC, anon, authenticated;

-- A person says it of themselves. An owner or admin may say only that they looked at it together.
CREATE OR REPLACE FUNCTION public.family_lesson_days_say(p_kind text, p_user uuid DEFAULT NULL) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE f uuid := my_family(); who uuid := coalesce(p_user, auth.uid()); n int;
BEGIN
  IF auth.uid() IS NULL OR NOT EXISTS (SELECT 1 FROM lesson_day_people WHERE instance_id = f AND user_id = who) THEN RAISE EXCEPTION 'that person is not counted here' USING ERRCODE = '22023'; END IF;
  IF who <> auth.uid() AND (p_kind <> 'seen' OR coalesce(user_role_in_instance(f), '') NOT IN ('owner', 'admin')) THEN RAISE EXCEPTION 'only they can say that' USING ERRCODE = '42501'; END IF;
  n := (SELECT count(*) FROM lesson_days_missed(f, who));
  -- Opening it again the same day, with nothing new, is the same look.
  IF p_kind = 'seen' AND EXISTS (SELECT 1 FROM lesson_day_seen WHERE instance_id = f AND user_id = who AND missed = n AND (at AT TIME ZONE 'America/Chicago')::date = (now() AT TIME ZONE 'America/Chicago')::date) THEN RETURN; END IF;
  INSERT INTO lesson_day_seen (instance_id, user_id, kind, missed, cents, said_by)
  SELECT f, who, p_kind, n, n * cents, auth.uid() FROM lesson_day_people WHERE instance_id = f AND user_id = who;
END $$;
REVOKE ALL ON FUNCTION public.family_lesson_days_say(text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.family_lesson_days_say(text, uuid) TO authenticated;

-- Grace and mercy wait for that. A payment does not. The rest of family_lesson_days_settle is as 0497 made it.
DO $do$
DECLARE src text := pg_get_functiondef('public.family_lesson_days_settle(uuid,text,date,integer,uuid)'::regprocedure);
  a text := 'IF p_day IS NOT NULL THEN UPDATE lesson_day_settled';
BEGIN
  IF position('lesson_day_seen' IN src) > 0 THEN RETURN; END IF;
  IF position(a IN src) = 0 THEN RAISE EXCEPTION '0512: family_lesson_days_settle is not the one this knows'; END IF;
  EXECUTE replace(src, a, $q$IF p_kind <> 'paid' AND NOT EXISTS (SELECT 1 FROM lesson_day_seen w WHERE w.instance_id = f AND w.user_id = p_user
       AND (w.at AT TIME ZONE 'America/Chicago')::date > coalesce(p_day, (SELECT max(d) FROM lesson_days_missed(f, p_user) d), '2000-01-01')) THEN
    RAISE EXCEPTION 'they have to see it, or say it was so, first' USING ERRCODE = '22023'; END IF;
  $q$ || a);
END $do$;
REVOKE ALL ON FUNCTION public.family_lesson_days_settle(uuid, text, date, int, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.family_lesson_days_settle(uuid, text, date, int, uuid) TO authenticated;

-- family_lesson_days says the proof too, and, to whoever sets it up, the day each person's first lesson was. All else in it is as it was.
DO $do$
DECLARE src text := pg_get_functiondef('public.family_lesson_days()'::regprocedure);
  a text := $q$'settled', coalesce($q$;
  b text := $q$'user_id', m.user_id, 'name', m.display_name,$q$;
BEGIN
  IF position('lesson_days_proof' IN src) > 0 THEN RETURN; END IF;
  IF position(a IN src) = 0 OR position(b IN src) = 0 THEN RAISE EXCEPTION '0512: family_lesson_days is not the one this knows'; END IF;
  src := replace(src, a, $q$'proof', lesson_days_proof(p.user_id, p.starts), 'seen', coalesce((SELECT jsonb_agg(jsonb_build_object('kind', w.kind, 'missed', w.missed, 'cents', w.cents, 'at', w.at, 'self', w.said_by = w.user_id) ORDER BY w.at DESC) FROM lesson_day_seen w WHERE w.instance_id = f AND w.user_id = p.user_id), '[]'), $q$ || a);
  -- EVERYBODY IN THE HOUSE HAS THEIR RECORD. "I want everybody in my household to be able to see... for their own record." Days and counts are for the
  -- whole house; which lessons a grown-up read is for that person and whoever runs the house. A second seat of the same name that holds no lesson is left out.
  src := replace(src, $q$'family', CASE WHEN runs$q$, $q$'others', coalesce((SELECT jsonb_agg(o.j ORDER BY o.name) FROM (
      SELECT m.display_name AS name, jsonb_build_object('user_id', m.user_id, 'name', m.display_name, 'starts', d1.first, 'cents', 0, 'settled', '[]'::jsonb, 'seen', '[]'::jsonb, 'done', d1.done,
          'proof', CASE WHEN runs OR m.user_id = auth.uid() THEN lesson_days_proof(m.user_id, d1.first) END) AS j
        FROM instance_members m, LATERAL (SELECT min(d) AS first, coalesce(jsonb_agg(d ORDER BY d), '[]') AS done FROM lesson_days_done(m.user_id, '2026-01-01') d) d1
       WHERE m.instance_id = f AND NOT EXISTS (SELECT 1 FROM lesson_day_people p WHERE p.instance_id = f AND p.user_id = m.user_id)
         AND (d1.first IS NOT NULL OR NOT EXISTS (SELECT 1 FROM instance_members t WHERE t.instance_id = f AND t.user_id <> m.user_id AND lower(t.display_name) = lower(m.display_name)
                AND EXISTS (SELECT 1 FROM learner_lesson_records r WHERE r.user_id = t.user_id)))) o), '[]'),
    'family', CASE WHEN runs$q$);
  src := replace(src, b, b || $q$ 'first', (SELECT min(d) FROM lesson_days_done(m.user_id, '2026-01-01') d),$q$);
  EXECUTE src;
END $do$;
REVOKE ALL ON FUNCTION public.family_lesson_days() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.family_lesson_days() TO authenticated;
NOTIFY pgrst, 'reload schema';
