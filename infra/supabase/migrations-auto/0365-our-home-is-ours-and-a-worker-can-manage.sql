-- =============================================================================
-- 0365 -- our home is ours alone, and a responsibility is given and taken back
-- =============================================================================
-- Darrell 2026-12-24: "One house is mine and should not be showing for others",
-- and: "we want the ability to give and take that responsibility from our
-- manager and even a 1099 worker... which can and should be a manager...
-- however sometimes 1099 only does one job a year or two".
--
-- MEASURED: a person given "every door" (scope '*') was given the family's own
-- home with them. 0156 kept the home off the public shelf; no rule kept it from
-- a manager or a worker. Three live invitations carry '*'. None had signed in.
--
--   1. "Every door" means every RENTAL door. The home needs its own name on the
--      grant. A job at the home still reaches the worker it is sent to (0357).
--   2. A manager may also hold the worker's two check marks, so a 1099 worker
--      who manages still documents jobs.
--   3. A role can change both ways, and the check marks follow at once.
--   4. A worker with no check marks is ON CALL: the jobs sent to them, only.
-- IDEMPOTENT.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.user_delegated_can_rental(p_rental uuid, p_capability text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM rentals r
      JOIN delegated_capabilities dc
        ON dc.instance_id = r.instance_id AND dc.grantee_user_id = auth.uid()
       AND dc.capability = p_capability AND dc.setting = 'allow'
       AND (dc.scope_ref = r.slug OR (dc.scope_ref = '*' AND NOT public.rental_is_own_home(r.status, r.property_type)))
     WHERE r.id = p_rental)
$$;
REVOKE ALL ON FUNCTION public.user_delegated_can_rental(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.user_delegated_can_rental(uuid, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.door_role_of_user(p_rental uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE
    WHEN coalesce(user_role_in_instance(r.instance_id), '') IN ('owner', 'admin', 'member') THEN 'family'
    WHEN EXISTS (SELECT 1 FROM rental_tenancies t
                  WHERE t.instance_id = r.instance_id AND t.rental_ref = r.slug
                    AND t.status IN ('active', 'pending') AND t.tenant_user_id = auth.uid()) THEN 'tenant'
    WHEN EXISTS (SELECT 1 FROM rental_tenancies t JOIN tenancy_household h ON h.tenancy_id = t.id
                  WHERE t.instance_id = r.instance_id AND t.rental_ref = r.slug
                    AND t.status IN ('active', 'pending') AND h.member_user_id = auth.uid() AND h.active = true) THEN 'household'
    WHEN EXISTS (SELECT 1 FROM delegated_capabilities dc
                  WHERE dc.instance_id = r.instance_id AND dc.grantee_user_id = auth.uid() AND dc.setting = 'allow'
                    AND (dc.scope_ref = r.slug OR (dc.scope_ref = '*' AND NOT public.rental_is_own_home(r.status, r.property_type)))
                    AND dc.role_label = 'manager') THEN 'manager'
    WHEN EXISTS (SELECT 1 FROM delegated_capabilities dc
                  WHERE dc.instance_id = r.instance_id AND dc.grantee_user_id = auth.uid() AND dc.setting = 'allow'
                    AND (dc.scope_ref = r.slug OR (dc.scope_ref = '*' AND NOT public.rental_is_own_home(r.status, r.property_type)))) THEN 'worker'
    ELSE NULL END
  FROM rentals r WHERE r.id = p_rental AND auth.uid() IS NOT NULL
$$;
REVOKE ALL ON FUNCTION public.door_role_of_user(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.door_role_of_user(uuid) TO authenticated;

-- ---------------------------------------------------------------------------
-- 2. What each role may ever hold. One place; model.js mirrors it.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.property_role_ceiling(p_role text)
RETURNS text[] LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE p_role
    WHEN 'manager'      THEN ARRAY['request.manage','message.tenant','notice.post','rentroll.view','rent.confirm','rent.adjust','application.review','property.history','docs.add']
    WHEN 'field_worker' THEN ARRAY['property.history','docs.add']
    ELSE ARRAY[]::text[] END
$$;

CREATE OR REPLACE FUNCTION public.sync_property_access(p_invite uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  inv     record;
  v_scope text;
  v_role  text;
  wanted  text[];
BEGIN
  SELECT * INTO inv FROM property_access_invites WHERE id = p_invite;
  IF NOT FOUND OR inv.claimed_by IS NULL THEN RETURN; END IF;
  v_scope := coalesce(inv.scope_ref, '*');

  IF inv.role_label IN ('manager', 'field_worker') THEN
    SELECT coalesce(array_agg(DISTINCT c), ARRAY[]::text[]) INTO wanted
      FROM property_access_invites i, unnest(coalesce(i.capabilities, ARRAY[]::text[])) AS c
     WHERE i.instance_id = inv.instance_id AND i.claimed_by = inv.claimed_by AND NOT i.revoked
       AND coalesce(i.scope_ref, '*') = v_scope
       AND c = ANY (public.property_role_ceiling(i.role_label));
    DELETE FROM delegated_capabilities d
     WHERE d.instance_id = inv.instance_id AND d.grantee_user_id = inv.claimed_by
       AND d.scope_ref = v_scope AND NOT (d.capability = ANY (wanted));
    IF NOT inv.revoked THEN
      INSERT INTO delegated_capabilities (instance_id, grantee_user_id, scope_ref, capability, setting, granted_by, role_label)
      SELECT inv.instance_id, inv.claimed_by, v_scope, c, 'allow', inv.invited_by, inv.role_label
        FROM unnest(wanted) AS c
      ON CONFLICT (instance_id, grantee_user_id, scope_ref, capability) DO NOTHING; -- a deliberate 'deny' stays a deny (DR-1594)
    END IF;
    -- The rows say what the person is now, not what they were first invited as.
    SELECT CASE WHEN bool_or(i.role_label = 'manager') THEN 'manager' ELSE 'field_worker' END INTO v_role
      FROM property_access_invites i
     WHERE i.instance_id = inv.instance_id AND i.claimed_by = inv.claimed_by AND NOT i.revoked
       AND coalesce(i.scope_ref, '*') = v_scope AND i.role_label IN ('manager', 'field_worker');
    UPDATE delegated_capabilities d SET role_label = v_role, updated_at = now()
     WHERE d.instance_id = inv.instance_id AND d.grantee_user_id = inv.claimed_by
       AND d.scope_ref = v_scope AND v_role IS NOT NULL AND d.role_label IS DISTINCT FROM v_role;
  END IF;

  IF inv.tenancy_id IS NULL THEN RETURN; END IF;

  IF inv.role_label IN ('field_worker', 'manager') THEN
    -- The tenant's thread, for a worker on this door. On call is not on the door.
    UPDATE tenancy_worker_access a
       SET active = EXISTS (SELECT 1 FROM property_access_invites i WHERE i.tenancy_id = inv.tenancy_id
             AND i.claimed_by = inv.claimed_by AND i.role_label = 'field_worker' AND NOT i.revoked
             AND coalesce(cardinality(i.capabilities), 0) > 0)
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

-- Signing in counts too: claim_property_access() (0151) knows the old ceilings,
-- so what it hands out is settled here the moment the invitation is claimed.
CREATE OR REPLACE FUNCTION public.property_access_invites_sync()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.claimed_by IS NOT NULL
     AND (NEW.revoked IS DISTINCT FROM OLD.revoked OR NEW.capabilities IS DISTINCT FROM OLD.capabilities
          OR NEW.role_label IS DISTINCT FROM OLD.role_label
          OR (NEW.claimed_by IS DISTINCT FROM OLD.claimed_by AND NEW.role_label IN ('manager', 'field_worker'))) THEN
    PERFORM public.sync_property_access(NEW.id);
  END IF;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.property_access_invites_sync() FROM PUBLIC;
DROP TRIGGER IF EXISTS property_access_invites_sync ON public.property_access_invites;
CREATE TRIGGER property_access_invites_sync
  AFTER UPDATE OF revoked, capabilities, role_label, claimed_by ON public.property_access_invites
  FOR EACH ROW EXECUTE FUNCTION public.property_access_invites_sync();

-- ---------------------------------------------------------------------------
-- 3. Make a worker a manager, set them back, or put them on call. The caller's
--    own rights decide (SECURITY INVOKER): 0150 lets the owner write an
--    invitation, and nobody it was given to. An old row for the same person in
--    the other role is retired, so the change never trips over it.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_property_role(p_invites uuid[], p_role text, p_capabilities text[], p_name text DEFAULT NULL)
RETURNS integer LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE
  inv record;
  v_caps text[];
  n int := 0;
BEGIN
  IF p_role NOT IN ('manager', 'field_worker') THEN
    RAISE EXCEPTION 'only a manager or a 1099 worker is changed this way' USING ERRCODE = 'check_violation';
  END IF;
  SELECT coalesce(array_agg(c), ARRAY[]::text[]) INTO v_caps
    FROM unnest(public.property_role_ceiling(p_role)) AS c WHERE c = ANY (coalesce(p_capabilities, ARRAY[]::text[]));
  IF p_role = 'manager' AND cardinality(v_caps) = 0 THEN
    RAISE EXCEPTION 'a manager holds at least one check mark' USING ERRCODE = 'check_violation';
  END IF;
  FOR inv IN SELECT * FROM property_access_invites
              WHERE id = ANY (p_invites) AND role_label IN ('manager', 'field_worker') AND NOT revoked FOR UPDATE LOOP
    IF coalesce(user_role_in_instance(inv.instance_id), '') NOT IN ('owner', 'admin') THEN CONTINUE; END IF;
    DELETE FROM property_access_invites o
     WHERE o.instance_id = inv.instance_id AND lower(o.email) = lower(inv.email) AND o.id <> inv.id
       AND o.role_label = p_role AND inv.role_label <> p_role AND o.revoked
       AND o.tenancy_id IS NOT DISTINCT FROM inv.tenancy_id AND o.scope_ref IS NOT DISTINCT FROM inv.scope_ref;
    UPDATE property_access_invites
       SET role_label = p_role, capabilities = v_caps,
           display_name = coalesce(nullif(btrim(coalesce(p_name, '')), ''), display_name)
     WHERE id = inv.id;
    IF FOUND THEN n := n + 1; END IF;
  END LOOP;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.set_property_role(uuid[], text, text[], text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_property_role(uuid[], text, text[], text) TO authenticated;

NOTIFY pgrst, 'reload schema';
