-- =============================================================================
-- 0367 -- a job and its crew: they see it before they go (DR-2293)
-- =============================================================================
-- Darrell 2026-12-24: "We want our 1099 worker to have thorough understanding of
-- what's going on before they get there... send the information to the potential
-- people doing the work so they can analyze it before they ever even [go]", and
-- "add a second 1099 worker... to do follow-up or to go help... we want to be
-- able to take people out and not allow them to see certain things".
--
-- MEASURED: a job held one worker. Nobody without a login could look at one, and
-- the text a worker got carried words and no pictures.
--
--   1. work_order_crew: everyone on a job, or asked to look at it. Each has a
--      part, what they may see, and a day they came off. A row is never deleted,
--      so the history says who was there.
--   2. Each has a key. The page it opens shows the job, where it is, and, where
--      allowed, the pictures, the video and what was done there before. Never
--      the tenant's name or number, the rent, or a message.
--   3. It closes when they are taken off, when the job closes, or in 60 days.
--   4. They answer on that page: can they, how much, when.
--   5. A crew member with a login finds the job in My jobs, by the same rules.
-- IDEMPOTENT.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.work_order_crew (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id   uuid NOT NULL REFERENCES tenant_maintenance_requests(id) ON DELETE CASCADE,
  instance_id  uuid NOT NULL REFERENCES instances(id) ON DELETE CASCADE,
  user_id      uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  name         text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 120),
  phone        text CHECK (phone IS NULL OR length(phone) <= 40),
  part         text NOT NULL DEFAULT 'looking' CHECK (part IN ('looking', 'lead', 'helper', 'follow-up')),
  sees_pictures boolean NOT NULL DEFAULT true,
  sees_history  boolean NOT NULL DEFAULT false,
  can_document  boolean NOT NULL DEFAULT false,
  token        text NOT NULL UNIQUE CHECK (token ~ '^[0-9a-f]{64}$'),
  added_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  added_at     timestamptz NOT NULL DEFAULT now(),
  opened_at    timestamptz,
  answer       jsonb,
  answered_at  timestamptz,
  ended_at     timestamptz
);
CREATE INDEX IF NOT EXISTS work_order_crew_request_idx ON public.work_order_crew(request_id);
CREATE INDEX IF NOT EXISTS work_order_crew_instance_idx ON public.work_order_crew(instance_id);
CREATE INDEX IF NOT EXISTS work_order_crew_user_idx ON public.work_order_crew(user_id) WHERE ended_at IS NULL;
ALTER TABLE public.work_order_crew ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.work_order_crew FROM anon, authenticated;
GRANT SELECT ON public.work_order_crew TO authenticated;

-- Which home a job is at, whether it was filed on the home or on a tenancy.
CREATE OR REPLACE FUNCTION public.home_of_request(p_request uuid)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(r.rental_id, (SELECT rt.id FROM rental_tenancies t JOIN rentals rt ON rt.instance_id = t.instance_id AND rt.slug = t.rental_ref WHERE t.id = r.tenancy_id))
    FROM tenant_maintenance_requests r WHERE r.id = p_request
$$;
REVOKE ALL ON FUNCTION public.home_of_request(uuid) FROM PUBLIC;

/* Who runs a job: the family, and a manager given work orders on that home. */
CREATE OR REPLACE FUNCTION public.user_runs_request(p_request uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM tenant_maintenance_requests r WHERE r.id = p_request
                    AND user_role_in_instance(r.instance_id) IN ('owner', 'admin', 'member'))
      OR coalesce(public.user_delegated_can_rental(public.home_of_request(p_request), 'request.manage'), false)
$$;
REVOKE ALL ON FUNCTION public.user_runs_request(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.user_runs_request(uuid) TO authenticated;

DROP POLICY IF EXISTS work_order_crew_read ON public.work_order_crew;
CREATE POLICY work_order_crew_read ON public.work_order_crew FOR SELECT TO authenticated USING (public.user_runs_request(request_id));
-- No write policy on purpose: the functions below are the only way in.

-- ---------------------------------------------------------------------------
-- What a crew member with a login may do, asked the same way everywhere.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.user_on_crew(p_request uuid, p_for text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM work_order_crew c WHERE c.request_id = p_request AND c.user_id = auth.uid() AND c.ended_at IS NULL
       AND CASE p_for WHEN 'job' THEN true WHEN 'pictures' THEN c.sees_pictures WHEN 'document' THEN c.can_document ELSE false END)
$$;
REVOKE ALL ON FUNCTION public.user_on_crew(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.user_on_crew(uuid, text) TO authenticated;

DROP POLICY IF EXISTS tenant_maintenance_requests_crew_read ON public.tenant_maintenance_requests;
CREATE POLICY tenant_maintenance_requests_crew_read ON public.tenant_maintenance_requests FOR SELECT TO authenticated USING (public.user_on_crew(id, 'job'));
DROP POLICY IF EXISTS request_documentation_crew_read ON public.request_documentation;
CREATE POLICY request_documentation_crew_read ON public.request_documentation FOR SELECT TO authenticated
  USING (public.user_on_crew(request_id, 'pictures') OR (author_user_id = auth.uid() AND public.user_on_crew(request_id, 'job')));
DROP POLICY IF EXISTS request_documentation_crew_insert ON public.request_documentation;
CREATE POLICY request_documentation_crew_insert ON public.request_documentation FOR INSERT TO authenticated
  WITH CHECK (author_user_id = auth.uid() AND public.user_on_crew(request_id, 'document'));

CREATE OR REPLACE FUNCTION public.my_assigned_work_orders()
RETURNS TABLE (
  id uuid, instance_id uuid, tenancy_id uuid, rental_id uuid,
  title text, detail text, area text, priority text, status text,
  proof_required text, assigned_to_label text,
  created_at timestamptz, updated_at timestamptz,
  door_label text, unit_label text, address text, city text, state text, zip text
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT r.id, r.instance_id, r.tenancy_id, coalesce(r.rental_id, rt.id),
         r.title, r.detail, r.area, r.priority, r.status, r.proof_required, r.assigned_to_label, r.created_at, r.updated_at,
         coalesce(t.property_label, rt.display_name, rt.address), coalesce(t.unit_label, rt.unit), rt.address, rt.city, rt.state, rt.zip
    FROM tenant_maintenance_requests r
    LEFT JOIN rental_tenancies t ON t.id = r.tenancy_id
    LEFT JOIN rentals rt ON rt.id = r.rental_id OR (r.rental_id IS NULL AND rt.instance_id = r.instance_id AND rt.slug = t.rental_ref)
   WHERE auth.uid() IS NOT NULL AND ((r.assigned_to = auth.uid() AND NOT public.i_was_removed_from(r.instance_id, r.tenancy_id, r.rental_id)) OR public.user_on_crew(r.id, 'job'))
   ORDER BY r.created_at DESC
$$;
REVOKE ALL ON FUNCTION public.my_assigned_work_orders() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.my_assigned_work_orders() TO authenticated;

-- ---------------------------------------------------------------------------
-- Put someone on, change what they see, take them off. Whoever runs the job.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.add_to_job(p_request uuid, p_name text, p_phone text, p_user uuid, p_part text, p_pictures boolean, p_history boolean, p_document boolean)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE req record; one record; ten text := right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 10); who uuid;
BEGIN
  IF NOT coalesce(public.user_runs_request(p_request), false) THEN RAISE EXCEPTION 'only whoever runs this job adds to it' USING ERRCODE = 'insufficient_privilege'; END IF;
  SELECT * INTO req FROM tenant_maintenance_requests WHERE id = p_request;
  -- Their login, only when it belongs to somebody already invited here.
  SELECT i.claimed_by INTO who FROM property_access_invites i
   WHERE i.instance_id = req.instance_id AND NOT i.revoked AND i.claimed_by IS NOT NULL
     AND (i.claimed_by = p_user OR (length(ten) = 10 AND right(regexp_replace(coalesce(i.invited_phone, split_part(i.email, '@', 1)), '\D', '', 'g'), 10) = ten))
   ORDER BY (i.claimed_by = p_user) DESC NULLS LAST LIMIT 1;
  -- The same person again is the same row, brought up to date.
  SELECT * INTO one FROM work_order_crew c WHERE c.request_id = p_request AND c.ended_at IS NULL
     AND ((who IS NOT NULL AND c.user_id = who) OR (length(ten) = 10 AND right(regexp_replace(coalesce(c.phone, ''), '\D', '', 'g'), 10) = ten)) LIMIT 1;
  IF one.id IS NOT NULL THEN
    UPDATE work_order_crew SET part = p_part, sees_pictures = coalesce(p_pictures, true), sees_history = coalesce(p_history, false),
           can_document = coalesce(p_document, false), user_id = coalesce(user_id, who) WHERE id = one.id RETURNING * INTO one;
  ELSE
    INSERT INTO work_order_crew (request_id, instance_id, user_id, name, phone, part, sees_pictures, sees_history, can_document, token, added_by)
    VALUES (p_request, req.instance_id, who, left(btrim(p_name), 120), nullif(btrim(coalesce(p_phone, '')), ''), p_part, coalesce(p_pictures, true), coalesce(p_history, false),
            coalesce(p_document, false), replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''), auth.uid()) RETURNING * INTO one;
  END IF;
  RETURN to_jsonb(one);
END $$;
REVOKE ALL ON FUNCTION public.add_to_job(uuid, text, text, uuid, text, boolean, boolean, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.add_to_job(uuid, text, text, uuid, text, boolean, boolean, boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.change_job_crew(p_crew uuid, p_part text, p_pictures boolean, p_history boolean, p_document boolean, p_off boolean)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE one record;
BEGIN
  SELECT * INTO one FROM work_order_crew WHERE id = p_crew;
  IF one.id IS NULL OR NOT coalesce(public.user_runs_request(one.request_id), false) THEN RAISE EXCEPTION 'only whoever runs this job changes it' USING ERRCODE = 'insufficient_privilege'; END IF;
  UPDATE work_order_crew SET part = coalesce(p_part, part), sees_pictures = coalesce(p_pictures, sees_pictures), sees_history = coalesce(p_history, sees_history),
         can_document = coalesce(p_document, can_document), ended_at = CASE WHEN p_off THEN coalesce(ended_at, now()) ELSE ended_at END
   WHERE id = p_crew RETURNING * INTO one;
  -- Off the job is off the job: it is nobody's until it is given again.
  IF p_off THEN
    UPDATE tenant_maintenance_requests SET assigned_to = NULL, assigned_to_label = NULL
     WHERE id = one.request_id AND ((assigned_to IS NOT NULL AND assigned_to = one.user_id) OR (assigned_to IS NULL AND lower(btrim(assigned_to_label)) = lower(btrim(one.name))));
  END IF;
  RETURN to_jsonb(one);
END $$;
REVOKE ALL ON FUNCTION public.change_job_crew(uuid, text, boolean, boolean, boolean, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.change_job_crew(uuid, text, boolean, boolean, boolean, boolean) TO authenticated;

-- ---------------------------------------------------------------------------
-- The page a key opens. No login; nothing but this job, and only what is allowed.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.job_crew_by_key(p_token text)
RETURNS public.work_order_crew LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT c.* FROM work_order_crew c JOIN tenant_maintenance_requests r ON r.id = c.request_id
   WHERE c.token = lower(btrim(p_token)) AND c.ended_at IS NULL AND c.added_at > now() - interval '60 days'
     AND r.status NOT IN ('resolved', 'declined', 'cancelled')
$$;
REVOKE ALL ON FUNCTION public.job_crew_by_key(text) FROM PUBLIC;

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
    'history', CASE WHEN c.sees_history AND h.id IS NOT NULL THEN (SELECT coalesce(jsonb_agg(x ORDER BY x ->> 'at' DESC), '[]') FROM (
       SELECT jsonb_build_object('title', o.title, 'area', o.area, 'status', o.status, 'at', o.created_at, 'did',
                (SELECT string_agg(d.note, ' ' ORDER BY d.created_at) FROM request_documentation d WHERE d.request_id = o.id AND d.outcome IS NOT NULL AND d.note IS NOT NULL)) AS x
         FROM tenant_maintenance_requests o WHERE o.instance_id = c.instance_id AND o.id <> c.request_id AND public.home_of_request(o.id) = h.id
        ORDER BY o.created_at DESC LIMIT 20) q) END);
END $$;
REVOKE ALL ON FUNCTION public.open_job_look(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.open_job_look(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.job_look_media(p_token text, p_doc uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(d.image_data, d.video_data) FROM request_documentation d, public.job_crew_by_key(p_token) c
   WHERE d.id = p_doc AND c.id IS NOT NULL AND c.sees_pictures AND d.request_id = c.request_id
$$;
REVOKE ALL ON FUNCTION public.job_look_media(text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.job_look_media(text, uuid) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.answer_job_look(p_token text, p_can boolean, p_price text, p_when text, p_note text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c work_order_crew;
BEGIN
  c := public.job_crew_by_key(p_token);
  IF c.id IS NULL THEN RETURN false; END IF;
  UPDATE work_order_crew SET answered_at = now(), answer = jsonb_strip_nulls(jsonb_build_object('can', p_can, 'price', nullif(left(btrim(coalesce(p_price, '')), 80), ''),
         'when', nullif(left(btrim(coalesce(p_when, '')), 120), ''), 'note', nullif(left(btrim(coalesce(p_note, '')), 1000), ''))) WHERE id = c.id;
  -- Said once: an answer changed is on the board, and does not ring again.
  IF c.answered_at IS NULL THEN
    BEGIN
      IF to_regclass('public.push_outbox') IS NOT NULL THEN
        EXECUTE 'INSERT INTO public.push_outbox (instance_id, kind, title, body, target_role) VALUES ($1, $2, $3, $4, $5)'
          USING c.instance_id, 'job_look_answered', 'A worker answered about a job', 'Open the Work board for that home to read it.', 'owner_admin';
      END IF;
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
  END IF;
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.answer_job_look(text, boolean, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.answer_job_look(text, boolean, text, text, text) TO anon, authenticated;

-- ---------------------------------------------------------------------------
-- Signing in joins them to the jobs they were already put on; losing all access
-- to Poe Properties takes them off every one.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.property_access_invites_crew()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE ten text;
BEGIN
  IF NEW.claimed_by IS NULL THEN RETURN NULL; END IF;
  IF NOT NEW.revoked AND NEW.claimed_by IS DISTINCT FROM OLD.claimed_by THEN
    ten := right(regexp_replace(coalesce(NEW.invited_phone, split_part(NEW.email, '@', 1)), '\D', '', 'g'), 10);
    IF length(ten) = 10 THEN
      UPDATE work_order_crew SET user_id = NEW.claimed_by WHERE instance_id = NEW.instance_id AND user_id IS NULL AND ended_at IS NULL
         AND right(regexp_replace(coalesce(phone, ''), '\D', '', 'g'), 10) = ten;
    END IF;
  ELSIF NEW.revoked AND NOT OLD.revoked AND NOT EXISTS (SELECT 1 FROM property_access_invites i WHERE i.instance_id = NEW.instance_id AND i.claimed_by = NEW.claimed_by AND NOT i.revoked) THEN
    UPDATE work_order_crew SET ended_at = now() WHERE instance_id = NEW.instance_id AND user_id = NEW.claimed_by AND ended_at IS NULL;
  END IF;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.property_access_invites_crew() FROM PUBLIC;
DROP TRIGGER IF EXISTS property_access_invites_crew ON public.property_access_invites;
CREATE TRIGGER property_access_invites_crew AFTER UPDATE OF claimed_by, revoked ON public.property_access_invites
  FOR EACH ROW EXECUTE FUNCTION public.property_access_invites_crew();

SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
