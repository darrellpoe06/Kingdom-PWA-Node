-- =============================================================================
-- 0405 -- Only an owner deletes for good or puts somebody out, and it is written down (DR-2396)
-- =============================================================================
-- Darrell 2026-12-25: "Only people who can delete tenants and information for good is me and
-- my wife, or admin, meaning like one of us. We want to log it. We want to be the ones that
-- push out anybody that we need."
-- MEASURED: any member of the business could delete a home (and everything under it) or a
-- 1099 worker's record, and could mark a tenant as moved out. Christina, an admin, could
-- not delete a lease or a payment. Nothing but an application left a word behind.
--   1. owner_only_delete(): on every table that holds a home, a tenant, a worker or their
--      papers. It stands under the policies, so a function or a later policy cannot open it.
--   2. put_out_log: what was deleted or who was put out, by whom, when. An owner reads it,
--      nobody writes to it. A deletion keeps no name; putting somebody out keeps theirs.
--   3. Ending a tenancy, or taking away a tenant's sign-in, is an owner's to do.
--   4. delete_tenant(): the owner's way to delete one. A test goes whole. A real person's
--      name, phone, messages, papers, notes and sign-in go; the rent amounts and the
--      repairs stay with the home under "A former tenant", because they are the home's
--      and the tax record's.
-- The app's own background work (no person signed in) is not held. IDEMPOTENT.
-- =============================================================================
BEGIN;

CREATE TABLE IF NOT EXISTS public.put_out_log (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  what        text NOT NULL,
  about       uuid,
  place       text NOT NULL DEFAULT '',
  person      text NOT NULL DEFAULT '',
  by_user     uuid,
  by_name     text NOT NULL DEFAULT '',
  at          timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX IF NOT EXISTS put_out_log_when ON public.put_out_log (instance_id, at DESC);
ALTER TABLE public.put_out_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.put_out_log FROM anon, authenticated;
GRANT SELECT ON public.put_out_log TO authenticated;
DROP POLICY IF EXISTS put_out_log_read ON public.put_out_log;
CREATE POLICY put_out_log_read ON public.put_out_log FOR SELECT TO authenticated
  USING (coalesce(user_role_in_instance(instance_id), '') IN ('owner', 'admin'));

-- A person using the app, whatever function they came through. The caretaker's own hands
-- (a migration, a scheduled step) are not.
CREATE OR REPLACE FUNCTION public.a_person_is_here() RETURNS boolean
LANGUAGE sql STABLE SET search_path = public AS $$ SELECT auth.uid() IS NOT NULL AND coalesce(current_setting('role', true), '') = 'authenticated' $$;

CREATE OR REPLACE FUNCTION public.write_put_out(p_instance uuid, p_what text, p_about uuid, p_place text, p_person text) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO put_out_log (instance_id, what, about, place, person, by_user, by_name)
  SELECT p_instance, p_what, p_about, coalesce(btrim(p_place), ''), coalesce(btrim(p_person), ''), auth.uid(),
         coalesce((SELECT btrim(m.display_name) FROM instance_members m WHERE m.instance_id = p_instance AND m.user_id = auth.uid() LIMIT 1), '')
   WHERE EXISTS (SELECT 1 FROM instances i WHERE i.id = p_instance)
$$;
REVOKE ALL ON FUNCTION public.write_put_out(uuid, text, uuid, text, text) FROM PUBLIC, anon, authenticated;

-- TG_ARGV[0], when there is one, is the word the log keeps for that table. A row that goes
-- because its parent went (a payment under a tenancy) is checked, and not written twice.
CREATE OR REPLACE FUNCTION public.owner_only_delete() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o jsonb := to_jsonb(OLD); inst uuid := nullif(o ->> 'instance_id', '')::uuid;
BEGIN
  IF NOT public.a_person_is_here() THEN RETURN OLD; END IF;
  IF coalesce(user_role_in_instance(inst), '') NOT IN ('owner', 'admin') THEN
    RAISE EXCEPTION 'only an owner deletes this for good' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF TG_NARGS > 0 AND pg_trigger_depth() = 1 AND inst IS NOT NULL AND coalesce(current_setting('poe.deleting', true), '') <> 'yes' THEN
    PERFORM public.write_put_out(inst, TG_ARGV[0], (o ->> 'id')::uuid,
      coalesce(nullif(o ->> 'property_label', ''), CASE WHEN TG_TABLE_NAME = 'rentals' THEN coalesce(nullif(o ->> 'display_name', ''), o ->> 'address') END,
               (SELECT coalesce(nullif(t.property_label, ''), t.rental_ref) FROM rental_tenancies t WHERE t.id = nullif(o ->> 'tenancy_id', '')::uuid), ''), '');
  END IF;
  RETURN OLD;
END $$;
REVOKE ALL ON FUNCTION public.owner_only_delete() FROM PUBLIC, anon, authenticated;

DO $$
DECLARE t text; w text;
BEGIN
  FOR t, w IN SELECT * FROM (VALUES
      ('rentals', 'home deleted'), ('rental_tenancies', 'tenant deleted'), ('tenancy_household', 'household member deleted'), ('renters', 'tenant deleted'),
      ('renter_household_members', 'household member deleted'), ('leases', 'lease deleted'), ('rent_records', 'payment deleted'), ('rent_payments', 'payment deleted'),
      ('maintenance_requests', 'repair deleted'), ('tenant_maintenance_requests', 'repair deleted'), ('tenant_notices', 'notice deleted'), ('tenant_messages', 'message deleted'),
      ('tenancy_notes', 'note deleted'), ('property_notes', 'note deleted'), ('property_documents', NULL), ('property_photos', NULL), ('rental_applications', NULL),
      ('application_documents', NULL), ('online_rent', NULL), ('contractors_1099', 'worker record deleted'), ('property_access_invites', 'invitation deleted')) v(a, b) LOOP
    IF to_regclass('public.' || t) IS NULL THEN CONTINUE; END IF;
    EXECUTE format('DROP TRIGGER IF EXISTS owner_only_delete_t ON public.%I', t);
    EXECUTE format('CREATE TRIGGER owner_only_delete_t BEFORE DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.owner_only_delete(%s)', t, coalesce(quote_literal(w), ''));
  END LOOP;
  -- The policies say the same: a member no longer, an admin like the owner.
  FOR t, w IN SELECT * FROM (VALUES ('rentals', 'rentals_owner_delete'), ('contractors_1099', 'contractors_member_delete'), ('leases', 'leases_owner_delete'),
      ('maintenance_requests', 'maint_req_owner_delete'), ('rent_payments', 'rent_pay_owner_delete'), ('renters', 'renters_owner_delete'),
      ('renter_household_members', 'renter_hh_member_owner_delete')) v(a, b) LOOP
    IF to_regclass('public.' || t) IS NULL THEN CONTINUE; END IF;
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', w, t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR DELETE TO authenticated USING (coalesce(user_role_in_instance(instance_id), '''') IN (''owner'', ''admin''))', w, t);
  END LOOP;
END $$;
DROP POLICY IF EXISTS rentals_delete ON public.rentals;

-- ---------------------------------------------------------------------------
-- Putting somebody out: their time here ended, their sign-in or their access taken.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.owner_only_put_out() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE ended boolean := NEW.status = 'ended' AND OLD.status IS DISTINCT FROM 'ended';
        shut  boolean := OLD.tenant_user_id IS NOT NULL AND NEW.tenant_user_id IS NULL;
BEGIN
  IF NOT public.a_person_is_here() OR NOT (ended OR shut) THEN RETURN NEW; END IF;
  IF coalesce(user_role_in_instance(OLD.instance_id), '') NOT IN ('owner', 'admin') THEN
    RAISE EXCEPTION 'only an owner ends a tenant''s time or takes away their sign-in' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF coalesce(current_setting('poe.deleting', true), '') <> 'yes' THEN
    PERFORM public.write_put_out(OLD.instance_id, CASE WHEN ended THEN 'moved out' ELSE 'tenant sign-in taken away' END, OLD.id, coalesce(nullif(OLD.property_label, ''), OLD.rental_ref), OLD.tenant_name);
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.owner_only_put_out() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS owner_only_put_out_t ON public.rental_tenancies;
CREATE TRIGGER owner_only_put_out_t BEFORE UPDATE OF status, tenant_user_id ON public.rental_tenancies FOR EACH ROW EXECUTE FUNCTION public.owner_only_put_out();

CREATE OR REPLACE FUNCTION public.access_taken_is_written() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.revoked AND NOT OLD.revoked THEN
    PERFORM public.write_put_out(NEW.instance_id, 'access taken away', NEW.id, coalesce(NEW.scope_ref, ''), coalesce(nullif(btrim(NEW.display_name), ''), NEW.role_label));
  END IF;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.access_taken_is_written() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS access_taken_is_written_t ON public.property_access_invites;
CREATE TRIGGER access_taken_is_written_t AFTER UPDATE OF revoked ON public.property_access_invites FOR EACH ROW EXECUTE FUNCTION public.access_taken_is_written();

-- ---------------------------------------------------------------------------
-- One tenant, deleted by an owner.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.delete_tenant(p_tenancy uuid, p_test boolean, p_name text DEFAULT '') RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t rental_tenancies%ROWTYPE; papers int; messages int; payments int; jobs int; place text;
BEGIN
  SELECT * INTO t FROM rental_tenancies WHERE id = p_tenancy FOR UPDATE;
  IF t.id IS NULL OR auth.uid() IS NULL OR coalesce(user_role_in_instance(t.instance_id), '') NOT IN ('owner', 'admin') THEN
    RAISE EXCEPTION 'only an owner deletes a tenant' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF p_test IS NOT TRUE AND lower(regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g')) <> lower(regexp_replace(btrim(coalesce(t.tenant_name, '')), '\s+', ' ', 'g')) THEN
    RAISE EXCEPTION 'type their name as it is on the home' USING ERRCODE = 'check_violation';
  END IF;
  place := coalesce(nullif(t.property_label, ''), t.rental_ref, '');
  SELECT count(*) INTO messages FROM tenant_messages WHERE tenancy_id = t.id;
  SELECT count(*) INTO payments FROM rent_records WHERE tenancy_id = t.id;
  SELECT count(*) INTO jobs FROM tenant_maintenance_requests WHERE tenancy_id = t.id;
  PERFORM set_config('poe.deleting', 'yes', true);

  DELETE FROM property_documents WHERE tenancy_id = t.id;
  GET DIAGNOSTICS papers = ROW_COUNT;
  DELETE FROM form_signatures WHERE subject_id IN (SELECT r.id FROM tenant_portal_requests r WHERE t.id IN (r.linked_tenancy_id, r.matched_tenancy_id)) OR subject_id = t.id;
  DELETE FROM tenant_portal_requests WHERE t.id IN (linked_tenancy_id, matched_tenancy_id);
  UPDATE rentals SET tenant_name = NULL WHERE instance_id = t.instance_id AND slug = t.rental_ref AND lower(btrim(tenant_name)) = lower(btrim(t.tenant_name));
  UPDATE put_out_log SET person = '' WHERE instance_id = t.instance_id AND (about = t.id OR about IN (SELECT i.id FROM property_access_invites i WHERE i.tenancy_id = t.id AND i.role_label IN ('tenant', 'household')));

  IF p_test IS TRUE THEN
    DELETE FROM property_photos WHERE tenancy_id = t.id;
    DELETE FROM rent_balance_adjustments WHERE tenancy_id = t.id;
    DELETE FROM rental_tenancies WHERE id = t.id; -- its rent, repairs, messages, notes and invitations go with it
  ELSE
    DELETE FROM tenant_messages WHERE tenancy_id = t.id;
    DELETE FROM tenancy_notes WHERE tenancy_id = t.id AND request_id IS NULL;
    DELETE FROM tenant_notices WHERE tenancy_id = t.id;
    DELETE FROM tenancy_household WHERE tenancy_id = t.id;
    DELETE FROM tenancy_details_changes WHERE tenancy_id = t.id;
    DELETE FROM tenancy_details WHERE tenancy_id = t.id;
    DELETE FROM property_access_invites WHERE tenancy_id = t.id AND role_label IN ('tenant', 'household');
    UPDATE door_events SET detail = detail - 'memo' WHERE subject = 'rent' AND subject_id IN (SELECT id FROM rent_records WHERE tenancy_id = t.id);
    UPDATE rent_records SET memo = NULL WHERE tenancy_id = t.id AND memo IS NOT NULL;
    UPDATE online_rent SET note = NULL WHERE tenancy_id = t.id AND note IS NOT NULL;
    UPDATE rental_tenancies SET tenant_name = 'A former tenant', tenant_email = NULL, tenant_phone = NULL, notes = NULL, tenant_user_id = NULL, moving_out_on = NULL,
           lease_end = CASE WHEN status = 'ended' THEN lease_end ELSE least(coalesce(lease_end, (now() AT TIME ZONE 'America/Chicago')::date), (now() AT TIME ZONE 'America/Chicago')::date) END,
           status = 'ended'
     WHERE id = t.id;
  END IF;
  PERFORM public.write_put_out(t.instance_id, 'tenant deleted', t.id, place, ''); -- one line, however much went with them
  -- The home shows as empty when nobody else lives there.
  UPDATE rentals r SET status = 'vacant' WHERE r.instance_id = t.instance_id AND r.slug = t.rental_ref AND t.status = 'active' AND r.status = 'occupied'
     AND NOT EXISTS (SELECT 1 FROM rental_tenancies o WHERE o.instance_id = t.instance_id AND o.rental_ref = t.rental_ref AND o.status = 'active');
  PERFORM set_config('poe.deleting', '', true);
  RETURN jsonb_build_object('papers', papers, 'messages', messages, 'payments', payments, 'jobs', jobs, 'kept', p_test IS NOT TRUE);
END $$;
REVOKE ALL ON FUNCTION public.delete_tenant(uuid, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_tenant(uuid, boolean, text) TO authenticated;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
COMMIT;
