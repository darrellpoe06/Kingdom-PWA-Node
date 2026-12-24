-- =============================================================================
-- 0368 -- our notes are ours, and the tenant is kept told (DR-2294)
-- =============================================================================
-- Darrell 2026-12-24: "The tenants can read what we allow!!!! We need to have
-- privacy at times so we can decide what to do as a Poe Properties team and
-- those messages are our businesses not tenants... however we... will update the
-- tenants on timelines etc for restoration of the issue".
--
-- MEASURED: 0150 let a tenant and their household read every note on their
-- tenancy and every worker's note and picture on their jobs, unless a note was
-- marked for the family alone (0357).
--
--   1. A tenant or household member reads what they wrote, what their household
--      wrote, and what we chose to show them. RESTRICTIVE: it narrows every
--      other policy, and it holds for what was written before today.
--   2. tell_tenant(): an update for the tenant on a job, with the day it is
--      expected to be done. Whoever runs the job sends it (0367).
--   3. A 1099 worker tells us, not the tenant. "We've had 1099 workers say stuff
--      that wasn't reality... the tenant just needs to know we're taking care of
--      it [and] timelines." What a worker finds is a note to the team; the family
--      or a manager writes to the tenant.
-- The message thread with the tenant is otherwise unchanged: both sides read it.
-- IDEMPOTENT.
-- =============================================================================
ALTER TABLE public.tenancy_notes ADD COLUMN IF NOT EXISTS for_tenant boolean NOT NULL DEFAULT false;
ALTER TABLE public.request_documentation ADD COLUMN IF NOT EXISTS for_tenant boolean NOT NULL DEFAULT false;
ALTER TABLE public.tenant_maintenance_requests ADD COLUMN IF NOT EXISTS expected_on date;

-- True for somebody who is only the tenant's side of this home.
CREATE OR REPLACE FUNCTION public.user_is_tenant_side_only(p_instance uuid, p_tenancy uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(user_is_tenant(p_tenancy) OR user_is_tenancy_household(p_tenancy), false)
     AND coalesce(user_role_in_instance(p_instance), '') NOT IN ('owner', 'admin', 'member')
     AND NOT EXISTS (SELECT 1 FROM delegated_capabilities d WHERE d.instance_id = p_instance AND d.grantee_user_id = auth.uid() AND d.setting = 'allow')
$$;
REVOKE ALL ON FUNCTION public.user_is_tenant_side_only(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.user_is_tenant_side_only(uuid, uuid) TO authenticated;

-- Did the tenant's own side write it?
CREATE OR REPLACE FUNCTION public.written_by_tenant_side(p_tenancy uuid, p_author uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p_author IS NOT NULL AND (EXISTS (SELECT 1 FROM rental_tenancies t WHERE t.id = p_tenancy AND t.tenant_user_id = p_author)
      OR EXISTS (SELECT 1 FROM tenancy_household h WHERE h.tenancy_id = p_tenancy AND h.member_user_id = p_author))
$$;
REVOKE ALL ON FUNCTION public.written_by_tenant_side(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.written_by_tenant_side(uuid, uuid) TO authenticated;

DROP POLICY IF EXISTS tenancy_notes_ours_are_ours ON public.tenancy_notes;
CREATE POLICY tenancy_notes_ours_are_ours ON public.tenancy_notes AS RESTRICTIVE FOR SELECT TO authenticated
  USING (for_tenant OR NOT public.user_is_tenant_side_only(instance_id, tenancy_id) OR public.written_by_tenant_side(tenancy_id, author_user_id));
DROP POLICY IF EXISTS request_documentation_ours_are_ours ON public.request_documentation;
CREATE POLICY request_documentation_ours_are_ours ON public.request_documentation AS RESTRICTIVE FOR SELECT TO authenticated
  USING (for_tenant OR NOT public.user_is_tenant_side_only(instance_id, tenancy_id) OR public.written_by_tenant_side(tenancy_id, author_user_id));

-- Whoever writes on a tenant's thread is the tenant's side, the family, or a
-- manager given messages. A worker's words go to the team, as a note.
DROP POLICY IF EXISTS tenant_messages_not_from_a_worker ON public.tenant_messages;
CREATE POLICY tenant_messages_not_from_a_worker ON public.tenant_messages AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (from_role <> 'worker' AND (coalesce(user_role_in_instance(instance_id), '') IN ('owner', 'admin', 'member')
       OR user_is_tenant(tenancy_id) OR user_is_tenancy_household(tenancy_id) OR user_delegated_can(tenancy_id, 'message.tenant')));

CREATE OR REPLACE FUNCTION public.tell_tenant(p_request uuid, p_body text, p_expected date DEFAULT NULL)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r record; made uuid;
BEGIN
  IF NOT coalesce(public.user_runs_request(p_request), false) THEN RAISE EXCEPTION 'only whoever runs this job updates the tenant' USING ERRCODE = 'insufficient_privilege'; END IF;
  SELECT * INTO r FROM tenant_maintenance_requests WHERE id = p_request;
  IF nullif(btrim(coalesce(p_body, '')), '') IS NULL AND p_expected IS NULL THEN RAISE EXCEPTION 'say something, or give a day' USING ERRCODE = 'check_violation'; END IF;
  UPDATE tenant_maintenance_requests SET expected_on = coalesce(p_expected, expected_on) WHERE id = p_request;
  INSERT INTO tenancy_notes (instance_id, tenancy_id, rental_id, request_id, author_user_id, author_role, body, for_tenant)
  VALUES (r.instance_id, r.tenancy_id, r.rental_id, r.id, auth.uid(), CASE WHEN user_role_in_instance(r.instance_id) IN ('owner', 'admin', 'member') THEN 'landlord' ELSE 'manager' END,
          left(concat_ws(' ', nullif(btrim(coalesce(p_body, '')), ''), 'Expected by ' || to_char(p_expected, 'FMMonth FMDD, YYYY') || '.'), 2000), true)
  RETURNING id INTO made;
  RETURN made;
END $$;
REVOKE ALL ON FUNCTION public.tell_tenant(uuid, text, date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.tell_tenant(uuid, text, date) TO authenticated;

SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
