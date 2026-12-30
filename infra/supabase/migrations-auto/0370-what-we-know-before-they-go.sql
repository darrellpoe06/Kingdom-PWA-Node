-- =============================================================================
-- 0370 -- what we know before they go, and they can go without it (DR-2298)
-- =============================================================================
-- Darrell 2026-12-24: "sometimes crews have to go without any information...
-- we don't want to stop ourselves from being able to work without certain data
-- points, but at the same time, we want to have the place for all of the data
-- points to be before we do anything. So we want prudence".
--
-- MEASURED: a job had a title, a note and pictures. Where the water shuts off,
-- where to park and how to get in lived in people's heads and text messages.
--
--   1. job_facts holds what is known: about the HOME, kept for the next job, and
--      about this JOB. Every one is optional. Nothing reads it to refuse work.
--   2. Whoever runs the job writes it. The crew on the job reads it.
--   3. How to get in goes only to people doing the job, never to someone only
--      asked to look at it. A tenant never reads any of it.
-- IDEMPOTENT.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.job_facts (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES instances(id) ON DELETE CASCADE,
  rental_id   uuid UNIQUE REFERENCES rentals(id) ON DELETE CASCADE,
  request_id  uuid UNIQUE REFERENCES tenant_maintenance_requests(id) ON DELETE CASCADE,
  facts       jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(facts) = 'object' AND length(facts::text) <= 8000),
  updated_by  uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at  timestamptz NOT NULL DEFAULT now(),
  CHECK ((rental_id IS NULL) <> (request_id IS NULL))
);
CREATE INDEX IF NOT EXISTS job_facts_instance_idx ON public.job_facts(instance_id);
ALTER TABLE public.job_facts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.job_facts FROM anon, authenticated;
-- No policy and no grant on purpose: the functions below are the only way in or out.

CREATE OR REPLACE FUNCTION public.facts_for_crew(p_request uuid, p_way_in boolean)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT (coalesce((SELECT f.facts FROM job_facts f WHERE f.rental_id = public.home_of_request(p_request)), '{}'::jsonb)
       || coalesce((SELECT f.facts FROM job_facts f WHERE f.request_id = p_request), '{}'::jsonb))
       - CASE WHEN p_way_in THEN '' ELSE 'way_in' END
$$;
REVOKE ALL ON FUNCTION public.facts_for_crew(uuid, boolean) FROM PUBLIC, anon, authenticated;

/* Whoever runs the job reads all of it; its crew reads what a crew may read. */
CREATE OR REPLACE FUNCTION public.read_job_facts(p_request uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE doing boolean;
BEGIN
  IF coalesce(public.user_runs_request(p_request), false) THEN RETURN public.facts_for_crew(p_request, true); END IF;
  doing := EXISTS (SELECT 1 FROM work_order_crew c WHERE c.request_id = p_request AND c.user_id = auth.uid() AND c.ended_at IS NULL AND c.part <> 'looking')
        OR EXISTS (SELECT 1 FROM tenant_maintenance_requests r WHERE r.id = p_request AND r.assigned_to = auth.uid() AND NOT public.i_was_removed_from(r.instance_id, r.tenancy_id, r.rental_id));
  IF doing OR coalesce(public.user_on_crew(p_request, 'job'), false) THEN RETURN public.facts_for_crew(p_request, doing); END IF;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.read_job_facts(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.read_job_facts(uuid) TO authenticated;

/* Sorted by the database: what belongs to the home stays with the home. */
CREATE OR REPLACE FUNCTION public.save_job_facts(p_request uuid, p_facts jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE inst uuid; home uuid; clean jsonb; of_home text[] := ARRAY['way_in', 'parking', 'water_off', 'power_off', 'gas_off', 'watch_for'];
        of_job text[] := ARRAY['who_is_home', 'best_time', 'bring'];
BEGIN
  IF NOT coalesce(public.user_runs_request(p_request), false) THEN RAISE EXCEPTION 'only whoever runs this job writes this' USING ERRCODE = 'insufficient_privilege'; END IF;
  SELECT r.instance_id INTO inst FROM tenant_maintenance_requests r WHERE r.id = p_request;
  home := public.home_of_request(p_request);
  SELECT coalesce(jsonb_object_agg(k, left(btrim(v), 500)), '{}'::jsonb) INTO clean
    FROM jsonb_each_text(coalesce(p_facts, '{}'::jsonb)) AS e(k, v) WHERE k = ANY (of_home || of_job) AND btrim(coalesce(v, '')) <> '';
  -- With no home on record, everything stays with the job, so nothing typed is lost.
  IF home IS NOT NULL THEN
    INSERT INTO job_facts (instance_id, rental_id, facts, updated_by) VALUES (inst, home, clean - of_job, auth.uid())
      ON CONFLICT (rental_id) DO UPDATE SET facts = excluded.facts, updated_by = excluded.updated_by, updated_at = now();
    clean := clean - of_home;
  END IF;
  INSERT INTO job_facts (instance_id, request_id, facts, updated_by) VALUES (inst, p_request, clean, auth.uid())
    ON CONFLICT (request_id) DO UPDATE SET facts = excluded.facts, updated_by = excluded.updated_by, updated_at = now();
  RETURN public.facts_for_crew(p_request, true);
END $$;
REVOKE ALL ON FUNCTION public.save_job_facts(uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_job_facts(uuid, jsonb) TO authenticated;

-- The page a worker's link opens carries it too (0367, with one line added).
CREATE OR REPLACE FUNCTION public.open_job_look(p_token text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c work_order_crew; r record; h record;
BEGIN
  c := public.job_crew_by_key(p_token);
  IF c.id IS NULL THEN RETURN NULL; END IF;
  UPDATE work_order_crew SET opened_at = coalesce(opened_at, now()) WHERE id = c.id;
  SELECT * INTO r FROM tenant_maintenance_requests WHERE id = c.request_id;
  SELECT * INTO h FROM rentals WHERE id = public.home_of_request(c.request_id);
  RETURN jsonb_build_object(
    'name', c.name, 'part', c.part, 'answer', c.answer,
    'job', jsonb_build_object('title', r.title, 'detail', r.detail, 'area', r.area, 'priority', r.priority, 'status', r.status, 'created_at', r.created_at, 'proof_required', r.proof_required),
    'place', jsonb_build_object('address', h.address, 'unit', h.unit, 'city', h.city, 'state', h.state, 'zip', h.zip),
    'pictures', CASE WHEN c.sees_pictures THEN (SELECT coalesce(jsonb_agg(jsonb_build_object('id', d.id, 'note', d.note, 'at', d.created_at, 'picture', d.image_data IS NOT NULL, 'video', d.has_video) ORDER BY d.created_at), '[]')
       FROM request_documentation d WHERE d.request_id = c.request_id AND (d.image_data IS NOT NULL OR d.has_video)) END,
    'facts', public.facts_for_crew(c.request_id, c.part <> 'looking'),
    'history', CASE WHEN c.sees_history AND h.id IS NOT NULL THEN (SELECT coalesce(jsonb_agg(x ORDER BY x ->> 'at' DESC), '[]') FROM (
       SELECT jsonb_build_object('title', o.title, 'area', o.area, 'status', o.status, 'at', o.created_at, 'did',
                (SELECT string_agg(d.note, ' ' ORDER BY d.created_at) FROM request_documentation d WHERE d.request_id = o.id AND d.outcome IS NOT NULL AND d.note IS NOT NULL)) AS x
         FROM tenant_maintenance_requests o WHERE o.instance_id = c.instance_id AND o.id <> c.request_id AND public.home_of_request(o.id) = h.id
        ORDER BY o.created_at DESC LIMIT 20) q) END);
END $$;
REVOKE ALL ON FUNCTION public.open_job_look(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.open_job_look(text) TO anon, authenticated;

SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
