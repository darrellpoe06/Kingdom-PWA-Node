-- 0452: what goes on the church's wall is planned before the day, watched before the day, and goes up on time (DR-2530).
--   A plan is a list of parts, one for each part of the service. Each part has what the wall shows and how it goes up: when
--   somebody presses Next, at its own time, or when the part before it is done.
CREATE OR REPLACE FUNCTION public.wall_parts_ok(p jsonb) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT CASE WHEN jsonb_typeof(p) = 'array' AND jsonb_array_length(p) <= 200 THEN
    NOT EXISTS (SELECT 1 FROM jsonb_array_elements(p) x WHERE NOT coalesce(
      (x ->> 'id') ~ '^[A-Za-z0-9-]{1,40}$' AND char_length(coalesce(x ->> 'title', '')) <= 200 AND (x ->> 'goes') IN ('press', 'time', 'after')
      AND (x ->> 'minutes') ~ '^\d{1,3}(\.\d{1,2})?$' AND (coalesce(jsonb_typeof(x -> 'scene'), 'null') = 'null' OR wall_scene_ok(x -> 'scene')), false))
    AND (SELECT count(*) = count(DISTINCT x ->> 'id') FROM jsonb_array_elements(p) x) ELSE false END
$$;
CREATE TABLE IF NOT EXISTS public.church_wall_plans (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  program_id  uuid REFERENCES public.church_service_programs(id) ON DELETE SET NULL,
  name        text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 160),
  starts_at   timestamptz NOT NULL,
  parts       jsonb NOT NULL DEFAULT '[]' CHECK (public.wall_parts_ok(parts)),
  by_itself   boolean NOT NULL DEFAULT false,
  began_at    timestamptz,
  version     bigint NOT NULL DEFAULT 1,
  made_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid(),
  changed_at  timestamptz NOT NULL DEFAULT now()
);
COMMENT ON COLUMN public.church_wall_plans.by_itself IS 'It starts at starts_at with nobody pressing anything.';
CREATE INDEX IF NOT EXISTS church_wall_plans_instance_idx ON public.church_wall_plans (instance_id, starts_at DESC);
ALTER TABLE public.church_wall_plans ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.church_wall_plans FROM anon, authenticated;
GRANT SELECT, DELETE ON public.church_wall_plans TO authenticated;
GRANT INSERT (instance_id, program_id, name, starts_at, parts, by_itself), UPDATE (program_id, name, starts_at, parts, by_itself) ON public.church_wall_plans TO authenticated;
DROP POLICY IF EXISTS church_wall_plans_all ON public.church_wall_plans;
CREATE POLICY church_wall_plans_all ON public.church_wall_plans FOR ALL TO authenticated USING (public.runs_the_wall(instance_id)) WITH CHECK (public.runs_the_wall(instance_id));
/* Each change counts up, so two people do not write over each other and the wall knows to load it again. A new start time may begin again. */
CREATE OR REPLACE FUNCTION public.church_wall_plans_touch() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF (NEW.name, NEW.starts_at, NEW.parts, NEW.by_itself, NEW.program_id) IS DISTINCT FROM (OLD.name, OLD.starts_at, OLD.parts, OLD.by_itself, OLD.program_id) THEN
    NEW.version := OLD.version + 1; NEW.changed_at := now();
    IF NEW.starts_at IS DISTINCT FROM OLD.starts_at THEN NEW.began_at := NULL; END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS church_wall_plans_touch ON public.church_wall_plans;
CREATE TRIGGER church_wall_plans_touch BEFORE UPDATE ON public.church_wall_plans FOR EACH ROW EXECUTE FUNCTION public.church_wall_plans_touch();

ALTER TABLE public.church_walls ADD COLUMN IF NOT EXISTS plan_id uuid REFERENCES public.church_wall_plans(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS plan_part text, ADD COLUMN IF NOT EXISTS plan_since timestamptz, ADD COLUMN IF NOT EXISTS held boolean NOT NULL DEFAULT false;

/* Put one part of a plan up. A part with nothing chosen for it leaves up what is there. */
CREATE OR REPLACE FUNCTION public.wall_part_up(p_instance uuid, p_plan uuid, p_part text, p_by uuid, p_at timestamptz DEFAULT now()) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE s jsonb;
BEGIN
  SELECT CASE WHEN jsonb_typeof(x -> 'scene') = 'object' THEN x -> 'scene' END INTO s
    FROM church_wall_plans p, jsonb_array_elements(p.parts) x WHERE p.id = p_plan AND p.instance_id = p_instance AND x ->> 'id' = p_part;
  IF NOT FOUND THEN RAISE EXCEPTION 'that part is not in this plan' USING ERRCODE = 'no_data_found'; END IF;
  IF s ->> 'kind' = 'video' THEN
    s := s || jsonb_build_object('since', floor(extract(epoch FROM p_at) * 1000), 'playing', true, 'from', coalesce(s -> 'from', '0')); END IF;
  INSERT INTO church_walls (instance_id) VALUES (p_instance) ON CONFLICT DO NOTHING;
  UPDATE church_walls SET showing = coalesce(s, showing), version = version + 1, put_by = p_by, put_at = now(), plan_id = p_plan, plan_part = p_part, plan_since = p_at, held = false WHERE instance_id = p_instance;
  UPDATE church_wall_plans SET began_at = coalesce(began_at, now()) WHERE id = p_plan;
END $$;

/* What goes up next with nobody pressing, and when. The wall computer has the same rule, for when the internet is away (church-wall-plan.js). */
CREATE OR REPLACE FUNCTION public.wall_due(p_instance uuid) RETURNS TABLE (plan uuid, part text, at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE w church_walls; p church_wall_plans;
BEGIN
  SELECT * INTO w FROM church_walls WHERE instance_id = p_instance;
  SELECT * INTO p FROM church_wall_plans WHERE id = w.plan_id;
  RETURN QUERY
    WITH x AS (SELECT e.v ->> 'id' AS id, e.v ->> 'goes' AS goes, (e.v ->> 'minutes')::numeric AS mins, e.n,
        coalesce(sum((e.v ->> 'minutes')::numeric) OVER (ORDER BY e.n ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 0) AS before FROM jsonb_array_elements(p.parts) WITH ORDINALITY e(v, n)),
      here AS (SELECT n, mins FROM x WHERE id = w.plan_part),
      may AS (
        SELECT p.id AS plan, x.id AS part, x.n, CASE WHEN x.goes = 'time' THEN p.starts_at + x.before * interval '1 minute' ELSE w.plan_since + here.mins * interval '1 minute' END AS t
          FROM x, here WHERE NOT w.held AND ((x.goes = 'time' AND x.n > here.n) OR (x.goes = 'after' AND x.n = here.n + 1))
        UNION ALL -- A plan that starts by itself. One that is being run is not taken over; one left from another day is.
        SELECT q.id, q.parts -> 0 ->> 'id', 0, q.starts_at FROM church_wall_plans q
          WHERE q.instance_id = p_instance AND q.by_itself AND q.began_at IS NULL AND q.starts_at > now() - interval '3 hours' AND jsonb_array_length(q.parts) > 0
            AND (w.plan_id IS NULL OR w.plan_since < q.starts_at - interval '1 hour'))
    SELECT may.plan, may.part, may.t FROM may ORDER BY may.t, may.n LIMIT 1;
END $$;
/* Bring the wall up to now: each part whose time has come goes up. */
CREATE OR REPLACE FUNCTION public.wall_catch_up(p_instance uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE d record;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM wall_due(p_instance) x WHERE x.at <= now()) THEN RETURN; END IF;
  INSERT INTO church_walls (instance_id) VALUES (p_instance) ON CONFLICT DO NOTHING;
  PERFORM 1 FROM church_walls WHERE instance_id = p_instance FOR UPDATE;
  FOR i IN 1..200 LOOP
    SELECT * INTO d FROM wall_due(p_instance) x WHERE x.at <= now();
    EXIT WHEN d.part IS NULL;
    PERFORM wall_part_up(p_instance, d.plan, d.part, NULL, d.at);
  END LOOP;
END $$;

/* The person at the controls: a part goes up; the plan waits or goes on; the plan ends and what is up stays. */
CREATE OR REPLACE FUNCTION public.wall_go(p_instance uuid, p_plan uuid, p_part text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
BEGIN
  IF NOT runs_the_wall(p_instance) THEN RAISE EXCEPTION 'only IT, AI, media and the office run the wall' USING ERRCODE = 'insufficient_privilege'; END IF;
  PERFORM wall_part_up(p_instance, p_plan, p_part, auth.uid());
END $$;
CREATE OR REPLACE FUNCTION public.wall_hold(p_instance uuid, p_held boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
BEGIN
  IF NOT runs_the_wall(p_instance) THEN RAISE EXCEPTION 'only IT, AI, media and the office run the wall' USING ERRCODE = 'insufficient_privilege'; END IF;
  UPDATE church_walls SET held = p_held, version = version + 1 WHERE instance_id = p_instance AND plan_id IS NOT NULL;
END $$;
CREATE OR REPLACE FUNCTION public.wall_plan_ends(p_instance uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
BEGIN
  IF NOT runs_the_wall(p_instance) THEN RAISE EXCEPTION 'only IT, AI, media and the office run the wall' USING ERRCODE = 'insufficient_privilege'; END IF;
  UPDATE church_walls SET plan_id = NULL, plan_part = NULL, plan_since = NULL, held = false, version = version + 1 WHERE instance_id = p_instance;
END $$;

/* Something put up by hand while a plan runs: the plan waits, so it does not take it down. Steering the video that is up is not that. */
CREATE OR REPLACE FUNCTION public.wall_put(p_instance uuid, p_scene jsonb) RETURNS bigint
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE v bigint;
BEGIN
  IF NOT runs_the_wall(p_instance) THEN RAISE EXCEPTION 'only IT, AI, media and the office run the wall' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF NOT wall_scene_ok(p_scene) OR (p_scene ? 'piece' AND NOT EXISTS (SELECT 1 FROM church_wall_pieces x WHERE x.id = (p_scene ->> 'piece')::uuid AND x.instance_id = p_instance)) THEN
    RAISE EXCEPTION 'the wall can not show that' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO church_walls AS w (instance_id, showing, put_by) VALUES (p_instance, p_scene, auth.uid())
    ON CONFLICT (instance_id) DO UPDATE SET showing = EXCLUDED.showing, version = w.version + 1, put_by = EXCLUDED.put_by, put_at = now(),
      held = w.plan_id IS NOT NULL AND (w.held OR (p_scene ->> 'video') IS DISTINCT FROM (w.showing ->> 'video') OR p_scene ->> 'kind' <> 'video')
    RETURNING version INTO v;
  RETURN v;
END $$;

/* Where the plan is: the part that is up, what goes up next by itself and when, and which plan a wall computer should have loaded. */
CREATE OR REPLACE FUNCTION public.wall_run(p_instance uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object('plan', w.plan_id, 'part', w.plan_part, 'since', w.plan_since, 'held', coalesce(w.held, false),
    'due', (SELECT jsonb_build_object('plan', d.plan, 'part', d.part, 'at', d.at) FROM wall_due(p_instance) d),
    'load', (SELECT jsonb_build_object('id', p.id, 'version', p.version) FROM church_wall_plans p WHERE p.instance_id = p_instance
       AND (p.id = w.plan_id AND w.plan_since > now() - interval '6 hours' OR p.starts_at BETWEEN now() - interval '6 hours' AND now() + interval '14 days')
       ORDER BY (p.id = w.plan_id AND w.plan_since > now() - interval '6 hours') DESC NULLS LAST, p.began_at IS NOT NULL, p.starts_at LIMIT 1))
    FROM (SELECT 1) one LEFT JOIN church_walls w ON w.instance_id = p_instance
$$;
CREATE OR REPLACE FUNCTION public.wall_asks(p_key text, p_says jsonb DEFAULT '{}') RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE s record; told jsonb := CASE WHEN jsonb_typeof(p_says) = 'object' AND char_length(p_says::text) <= 1000 THEN p_says ELSE '{}' END;
BEGIN
  SELECT x.id, x.instance_id, x.seen_at, x.says INTO s FROM church_wall_screens x WHERE x.key_hash = sha256(convert_to(coalesce(p_key, ''), 'UTF8'));
  IF s.id IS NULL THEN RETURN NULL; END IF;
  IF s.seen_at IS NULL OR s.seen_at < now() - interval '4 seconds' OR s.says IS DISTINCT FROM told THEN
    UPDATE church_wall_screens SET seen_at = now(), says = told WHERE id = s.id; END IF;
  PERFORM wall_catch_up(s.instance_id);
  RETURN (SELECT jsonb_build_object('version', w.version, 'showing', w.showing, 'bell', w.bell, 'at', now(), 'run', wall_run(s.instance_id)) FROM church_walls w WHERE w.instance_id = s.instance_id);
END $$;
/* The wall computer loads the plan ahead, and a key pressed on it (next, back) moves the plan along. */
CREATE OR REPLACE FUNCTION public.wall_plan(p_key text, p_plan uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object('id', p.id, 'version', p.version, 'name', p.name, 'starts_at', p.starts_at, 'by_itself', p.by_itself, 'parts', p.parts)
    FROM church_wall_plans p JOIN church_wall_screens x ON x.instance_id = p.instance_id
   WHERE p.id = p_plan AND x.key_hash = sha256(convert_to(coalesce(p_key, ''), 'UTF8')) LIMIT 1
$$;
CREATE OR REPLACE FUNCTION public.wall_pressed(p_key text, p_plan uuid, p_part text, p_at timestamptz DEFAULT now()) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE i uuid;
BEGIN
  SELECT x.instance_id INTO i FROM church_wall_screens x JOIN church_wall_plans p ON p.instance_id = x.instance_id AND p.id = p_plan
    WHERE x.key_hash = sha256(convert_to(coalesce(p_key, ''), 'UTF8'));
  IF i IS NULL THEN RETURN false; END IF;
  -- Pressed while the internet was away: somebody may have moved it since, and theirs stands.
  IF EXISTS (SELECT 1 FROM church_walls w WHERE w.instance_id = i AND w.put_at > p_at) THEN RETURN false; END IF;
  PERFORM wall_part_up(i, p_plan, p_part, NULL, least(p_at, now()));
  RETURN true;
END $$;
CREATE OR REPLACE FUNCTION public.wall_now(p_instance uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  SELECT CASE WHEN runs_the_wall(p_instance) THEN jsonb_build_object(
    'at', now(), 'showing', coalesce(w.showing, '{"kind": "welcome"}'), 'version', coalesce(w.version, 0), 'bell', w.bell, 'put_at', w.put_at, 'run', wall_run(p_instance),
    'put_by', CASE WHEN w.put_by IS NOT NULL THEN coalesce(name_they_gave(w.put_by), 'Somebody') END,
    'screens', coalesce((SELECT jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'seen_at', x.seen_at, 'says', x.says) ORDER BY x.seen_at DESC NULLS LAST) FROM church_wall_screens x WHERE x.instance_id = p_instance), '[]')) END
    FROM (SELECT 1) one LEFT JOIN church_walls w ON w.instance_id = p_instance
$$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['wall_part_up(uuid, uuid, text, uuid, timestamptz)', 'wall_due(uuid)', 'wall_catch_up(uuid)', 'wall_run(uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
  END LOOP;
  FOREACH f IN ARRAY ARRAY['wall_parts_ok(jsonb)', 'wall_go(uuid, uuid, text)', 'wall_hold(uuid, boolean)', 'wall_plan_ends(uuid)', 'wall_plan(text, uuid)', 'wall_pressed(text, uuid, text, timestamptz)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
GRANT EXECUTE ON FUNCTION public.wall_plan(text, uuid), public.wall_pressed(text, uuid, text, timestamptz) TO anon;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
