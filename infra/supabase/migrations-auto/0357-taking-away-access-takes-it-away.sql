-- =============================================================================
-- 0357 -- taking away access takes it away (DR-2222)
-- =============================================================================
-- Darrell 2026-12-22: "we can manage the managers and we can manage the 1099
-- workers... and we also have check marks on those... she's not able to see
-- what we're doing... unless we say she can see".
--
-- MEASURED: "Take away access" marked the INVITATION revoked and nothing else.
-- What a person holds is in delegated_capabilities (0075), tenancy_worker_access,
-- tenancy_household and rental_tenancies.tenant_user_id, all written when they
-- first signed in (claim_property_access, 0151). Once claimed, a revoked
-- invitation took back none of it, and a changed one changed none of it.
--
--   1. The invitation is the one source. When it is revoked, restored, or its
--      check marks change, what the person holds is rebuilt from every live
--      invitation they claimed on that door.
--   2. A job sent to a worker by hand (0337) stops being readable when they
--      have been removed from that door, or from the business.
--   3. tenancy_notes.family_only: a note the family keeps to itself. Nobody
--      else reads it, whatever they hold, and nobody else can write one.
--   4. Everyone already removed before today is removed now.
--
-- Records stay: who did which job, who wrote what, who paid. IDEMPOTENT.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.sync_property_access(p_invite uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  inv     record;
  v_scope text;
  ceiling text[];
  wanted  text[];
BEGIN
  SELECT * INTO inv FROM property_access_invites WHERE id = p_invite;
  IF NOT FOUND OR inv.claimed_by IS NULL THEN RETURN; END IF;
  v_scope := coalesce(inv.scope_ref, '*');

  IF inv.role_label IN ('manager', 'field_worker') THEN
    -- The same ceilings claim_property_access() enforces (0151), role by role.
    SELECT coalesce(array_agg(DISTINCT c), ARRAY[]::text[]) INTO wanted
      FROM property_access_invites i, unnest(coalesce(i.capabilities, ARRAY[]::text[])) AS c
     WHERE i.instance_id = inv.instance_id AND i.claimed_by = inv.claimed_by AND NOT i.revoked
       AND coalesce(i.scope_ref, '*') = v_scope
       AND c = ANY (CASE i.role_label
             WHEN 'manager'      THEN ARRAY['request.manage','message.tenant','notice.post','rentroll.view','rent.confirm','rent.adjust','application.review']
             WHEN 'field_worker' THEN ARRAY['property.history','docs.add']
             ELSE ARRAY[]::text[] END);
    DELETE FROM delegated_capabilities d
     WHERE d.instance_id = inv.instance_id AND d.grantee_user_id = inv.claimed_by
       AND d.scope_ref = v_scope AND NOT (d.capability = ANY (wanted));
    IF NOT inv.revoked THEN
      INSERT INTO delegated_capabilities (instance_id, grantee_user_id, scope_ref, capability, setting, granted_by, role_label)
      SELECT inv.instance_id, inv.claimed_by, v_scope, c, 'allow', inv.invited_by, inv.role_label
        FROM unnest(wanted) AS c
      ON CONFLICT (instance_id, grantee_user_id, scope_ref, capability) DO NOTHING; -- a deliberate 'deny' stays a deny (DR-1594)
    END IF;
  END IF;

  IF inv.tenancy_id IS NULL THEN RETURN; END IF;

  IF inv.role_label = 'field_worker' THEN
    UPDATE tenancy_worker_access a
       SET active = EXISTS (SELECT 1 FROM property_access_invites i WHERE i.tenancy_id = inv.tenancy_id
             AND i.claimed_by = inv.claimed_by AND i.role_label = 'field_worker' AND NOT i.revoked)
     WHERE a.tenancy_id = inv.tenancy_id AND a.worker_user_id = inv.claimed_by;
  ELSIF inv.role_label = 'household' THEN
    UPDATE tenancy_household h
       SET active = EXISTS (SELECT 1 FROM property_access_invites i WHERE i.tenancy_id = inv.tenancy_id
             AND i.claimed_by = inv.claimed_by AND i.role_label = 'household' AND NOT i.revoked)
     WHERE h.tenancy_id = inv.tenancy_id AND h.member_user_id = inv.claimed_by;
  ELSIF inv.role_label = 'tenant' THEN
    IF inv.revoked THEN
      UPDATE rental_tenancies t SET tenant_user_id = NULL, updated_at = now()
       WHERE t.id = inv.tenancy_id AND t.tenant_user_id = inv.claimed_by
         AND NOT EXISTS (SELECT 1 FROM property_access_invites i WHERE i.tenancy_id = inv.tenancy_id
               AND i.claimed_by = inv.claimed_by AND i.role_label = 'tenant' AND NOT i.revoked);
    ELSE
      UPDATE rental_tenancies t SET tenant_user_id = inv.claimed_by, updated_at = now()
       WHERE t.id = inv.tenancy_id AND t.tenant_user_id IS NULL;
    END IF;
  END IF;
END $$;
REVOKE ALL ON FUNCTION public.sync_property_access(uuid) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.property_access_invites_sync()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.claimed_by IS NOT NULL
     AND (NEW.revoked IS DISTINCT FROM OLD.revoked OR NEW.capabilities IS DISTINCT FROM OLD.capabilities) THEN
    PERFORM public.sync_property_access(NEW.id);
  END IF;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.property_access_invites_sync() FROM PUBLIC;
DROP TRIGGER IF EXISTS property_access_invites_sync ON public.property_access_invites;
CREATE TRIGGER property_access_invites_sync
  AFTER UPDATE OF revoked, capabilities ON public.property_access_invites
  FOR EACH ROW EXECUTE FUNCTION public.property_access_invites_sync();

-- ---------------------------------------------------------------------------
-- 2. A removed worker no longer reads the jobs that were sent to them. Someone
--    never invited, or still on the door, or still in the business and sent a
--    job on a door they were never on, reads as before.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.i_was_removed_from(p_instance uuid, p_tenancy uuid, p_rental uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH door AS (
    SELECT '*'::text AS ref
    UNION SELECT t.rental_ref FROM rental_tenancies t WHERE t.id = p_tenancy
    UNION SELECT r.slug FROM rentals r WHERE r.id = p_rental
    UNION SELECT r.id::text FROM rentals r WHERE r.id = p_rental
  ), mine AS (
    SELECT i.revoked, coalesce(i.scope_ref, '*') IN (SELECT ref FROM door WHERE ref IS NOT NULL) AS here
      FROM property_access_invites i WHERE i.instance_id = p_instance AND i.claimed_by = auth.uid()
  )
  SELECT EXISTS (SELECT 1 FROM mine WHERE revoked)
     AND (NOT EXISTS (SELECT 1 FROM mine WHERE NOT revoked)
          OR (EXISTS (SELECT 1 FROM mine WHERE revoked AND here) AND NOT EXISTS (SELECT 1 FROM mine WHERE NOT revoked AND here)))
$$;
REVOKE ALL ON FUNCTION public.i_was_removed_from(uuid, uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.i_was_removed_from(uuid, uuid, uuid) TO authenticated;

DROP POLICY IF EXISTS tenant_maintenance_requests_assigned_read ON public.tenant_maintenance_requests;
CREATE POLICY tenant_maintenance_requests_assigned_read ON public.tenant_maintenance_requests
  FOR SELECT TO authenticated
  USING (assigned_to IS NOT NULL AND assigned_to = auth.uid() AND NOT public.i_was_removed_from(instance_id, tenancy_id, rental_id));

CREATE OR REPLACE FUNCTION public.user_is_assigned_to_request(p_request uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p_request IS NOT NULL AND EXISTS (
    SELECT 1 FROM tenant_maintenance_requests r
     WHERE r.id = p_request AND r.assigned_to IS NOT NULL AND r.assigned_to = auth.uid()
       AND NOT public.i_was_removed_from(r.instance_id, r.tenancy_id, r.rental_id))
$$;
REVOKE ALL ON FUNCTION public.user_is_assigned_to_request(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.user_is_assigned_to_request(uuid) TO authenticated;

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
         r.title, r.detail, r.area, r.priority, r.status,
         r.proof_required, r.assigned_to_label,
         r.created_at, r.updated_at,
         coalesce(t.property_label, rt.display_name, rt.address), t.unit_label,
         rt.address, rt.city, rt.state, rt.zip
    FROM tenant_maintenance_requests r
    LEFT JOIN rental_tenancies t ON t.id = r.tenancy_id
    LEFT JOIN rentals rt
      ON rt.id = r.rental_id
      OR (r.rental_id IS NULL AND rt.instance_id = r.instance_id AND rt.slug = t.rental_ref)
   WHERE auth.uid() IS NOT NULL
     AND r.assigned_to = auth.uid()
     AND NOT public.i_was_removed_from(r.instance_id, r.tenancy_id, r.rental_id)
   ORDER BY r.created_at DESC
$$;
REVOKE ALL ON FUNCTION public.my_assigned_work_orders() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.my_assigned_work_orders() TO authenticated;

-- ---------------------------------------------------------------------------
-- 3. A note only the family reads. RESTRICTIVE: it narrows every other policy
--    on the table, whatever a person has been given.
-- ---------------------------------------------------------------------------
ALTER TABLE public.tenancy_notes ADD COLUMN IF NOT EXISTS family_only boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN public.tenancy_notes.family_only IS 'DR-2222: read by the family alone; a manager, worker, tenant or household member never reads it.';
DROP POLICY IF EXISTS tenancy_notes_family_only_read ON public.tenancy_notes;
CREATE POLICY tenancy_notes_family_only_read ON public.tenancy_notes AS RESTRICTIVE FOR SELECT TO authenticated
  USING (NOT family_only OR user_role_in_instance(instance_id) IN ('owner','admin','member'));
DROP POLICY IF EXISTS tenancy_notes_family_only_insert ON public.tenancy_notes;
CREATE POLICY tenancy_notes_family_only_insert ON public.tenancy_notes AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (NOT family_only OR user_role_in_instance(instance_id) IN ('owner','admin','member'));

-- ---------------------------------------------------------------------------
-- 4. Everyone the family already took off a door is taken off it now.
-- ---------------------------------------------------------------------------
DO $$
DECLARE v record;
BEGIN
  -- A tenant let back in through the waiting list (0275) keeps their place.
  FOR v IN SELECT i.id FROM public.property_access_invites i WHERE i.revoked AND i.claimed_by IS NOT NULL
             AND NOT (i.role_label = 'tenant' AND EXISTS (SELECT 1 FROM public.tenant_portal_requests q
                       WHERE q.requested_by = i.claimed_by AND q.instance_id = i.instance_id AND q.status = 'approved')) LOOP
    PERFORM public.sync_property_access(v.id);
  END LOOP;
END $$;

NOTIFY pgrst, 'reload schema';
