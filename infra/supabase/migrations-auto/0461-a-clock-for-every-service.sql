-- =============================================================================
-- 0461 -- a clock for every service (DR-2570)
-- =============================================================================
-- Darrell, 2026-12-30: "a countdown to the beginning of service in every service...
-- a counter for the speakers... so he can see clearly what's going on, and we can
-- also see." "Not crazy, but... a key performance indicator."
--   1. church_clocks: each time somebody was timed, what was planned and what it
--      took. One runs at a time in a church.
--   2. church_clock(): the time, what is running and how long it was given, for
--      anybody who belongs to the church. When the wall runs a planned service,
--      its part is the clock with nobody pressing anything.
--   3. wall_next_service(): a wall reads when the next service begins, and nothing else.
-- IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
CREATE TABLE IF NOT EXISTS public.church_clocks (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  title       text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
  minutes     integer NOT NULL CHECK (minutes BETWEEN 1 AND 300),
  began_at    timestamptz NOT NULL DEFAULT now(),
  ended_at    timestamptz,
  started_by  uuid REFERENCES auth.users(id) ON DELETE SET NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS church_clocks_one_runs ON public.church_clocks (instance_id) WHERE ended_at IS NULL;
CREATE INDEX IF NOT EXISTS church_clocks_instance_idx ON public.church_clocks (instance_id, began_at DESC);
ALTER TABLE public.church_clocks ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.runs_the_clock(p_instance uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(runs_the_wall(p_instance) OR church_area(p_instance, 'service'), false)
$$;
REVOKE ALL ON public.church_clocks FROM anon, authenticated;
GRANT SELECT ON public.church_clocks TO authenticated;
DROP POLICY IF EXISTS church_clocks_read ON public.church_clocks;
CREATE POLICY church_clocks_read ON public.church_clocks FOR SELECT TO authenticated USING (public.runs_the_clock(instance_id));

/* The service on now, or the next one within a day: the one that is written in the Order of Service. */
CREATE OR REPLACE FUNCTION public.church_next_service(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object('title', coalesce(nullif(btrim(x.theme), ''), nullif(btrim(x.title), ''), 'Service'), 'starts_at', x.t)
    FROM (SELECT s.title, s.theme, (s.service_date + s.start_time::time) AT TIME ZONE 'America/Chicago' AS t FROM church_service_programs s
           WHERE s.instance_id = p_instance AND s.status <> 'archived' AND s.service_type <> 'rehearsal' AND s.start_time ~ '^([01]?\d|2[0-3]):[0-5]\d$'
             AND s.service_date BETWEEN (now() AT TIME ZONE 'America/Chicago')::date - 1 AND (now() AT TIME ZONE 'America/Chicago')::date + 1) x
   WHERE x.t BETWEEN now() - interval '15 minutes' AND now() + interval '24 hours' ORDER BY x.t LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.church_clock(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN user_role_in_instance(p_instance) IS NOT NULL THEN jsonb_build_object('at', now(), 'may', runs_the_clock(p_instance), 'service', church_next_service(p_instance),
    'running', coalesce(
      (SELECT jsonb_build_object('id', c.id, 'title', c.title, 'minutes', c.minutes, 'since', c.began_at, 'by', 'hand') FROM church_clocks c
        WHERE c.instance_id = p_instance AND c.ended_at IS NULL AND c.began_at > now() - interval '6 hours'),
      (SELECT jsonb_build_object('title', e.v ->> 'title', 'minutes', (e.v ->> 'minutes')::numeric, 'since', w.plan_since, 'by', 'plan')
         FROM church_walls w JOIN church_wall_plans p ON p.id = w.plan_id, jsonb_array_elements(p.parts) e(v)
        WHERE w.instance_id = p_instance AND w.plan_since > now() - interval '6 hours' AND e.v ->> 'id' = w.plan_part AND (e.v ->> 'minutes')::numeric > 0))) END
$$;

CREATE OR REPLACE FUNCTION public.church_clock_start(p_instance uuid, p_title text, p_minutes integer) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE made uuid;
BEGIN
  IF NOT runs_the_clock(p_instance) THEN RAISE EXCEPTION 'the office opens the clock to whoever runs it' USING ERRCODE = 'insufficient_privilege'; END IF;
  UPDATE church_clocks SET ended_at = now() WHERE instance_id = p_instance AND ended_at IS NULL;
  INSERT INTO church_clocks (instance_id, title, minutes, started_by) VALUES (p_instance, left(coalesce(nullif(btrim(p_title), ''), 'The speaker'), 120), p_minutes, auth.uid()) RETURNING id INTO made;
  RETURN made;
END $$;
/* More time, or less, while it runs; or it is done, and what it took is kept. */
CREATE OR REPLACE FUNCTION public.church_clock_set(p_instance uuid, p_minutes integer DEFAULT NULL, p_done boolean DEFAULT false) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
BEGIN
  IF NOT runs_the_clock(p_instance) THEN RAISE EXCEPTION 'the office opens the clock to whoever runs it' USING ERRCODE = 'insufficient_privilege'; END IF;
  UPDATE church_clocks SET minutes = coalesce(p_minutes, minutes), ended_at = CASE WHEN p_done THEN now() END WHERE instance_id = p_instance AND ended_at IS NULL;
END $$;

CREATE OR REPLACE FUNCTION public.wall_next_service(p_key text) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT church_next_service(x.instance_id) FROM church_wall_screens x WHERE x.key_hash = sha256(convert_to(coalesce(p_key, ''), 'UTF8'))
$$;
DO $$
DECLARE f text;
BEGIN
  EXECUTE 'REVOKE ALL ON FUNCTION public.church_next_service(uuid) FROM PUBLIC, anon, authenticated';
  FOREACH f IN ARRAY ARRAY['runs_the_clock(uuid)', 'church_clock(uuid)', 'church_clock_start(uuid, text, integer)', 'church_clock_set(uuid, integer, boolean)', 'wall_next_service(text)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
GRANT EXECUTE ON FUNCTION public.wall_next_service(text) TO anon;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
COMMIT;
