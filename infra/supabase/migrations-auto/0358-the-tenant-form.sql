-- =============================================================================
-- 0358 -- the tenant form: one link, one page, and they are in (DR-2246)
-- =============================================================================
-- Darrell 2026-12-23: "send our tenants, the current tenants, the form to fill
-- out, so that way we can at least have documentation and information directly
-- from them, and they can have access and log into the system... without having
-- any issues or even needing anything from us."
--
-- 0275 built the asking and the yes (DR-0957) and no screen ever used it. This
-- adds what the form needs:
--
--   1. tenancy_details: what a tenant told us about their home and household,
--      one row per tenancy, read by the family, by the tenant themselves, and
--      by a manager the family allowed to review applications. Never an SSN, a
--      driver's license or a bank number: unknown keys are dropped here.
--   2. submit_tenant_form(): signed in, one call. If the landlord invited this
--      number or email, the invitation is claimed and they are IN. Otherwise
--      the form waits for the landlord's yes, exactly as DR-0957 has it.
--   3. save_tenancy_details(): the landlord fills it in for them, or the tenant
--      corrects their own.
--   4. A yes files the form's answers on the tenancy.
-- IDEMPOTENT.
-- =============================================================================
ALTER TABLE public.tenant_portal_requests ADD COLUMN IF NOT EXISTS details jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE TABLE IF NOT EXISTS public.tenancy_details (
  tenancy_id   uuid PRIMARY KEY REFERENCES rental_tenancies(id) ON DELETE CASCADE,
  instance_id  uuid NOT NULL REFERENCES instances(id) ON DELETE CASCADE,
  details      jsonb NOT NULL DEFAULT '{}'::jsonb,
  filled_by    uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  filled_role  text NOT NULL DEFAULT 'tenant' CHECK (filled_role IN ('tenant', 'landlord')),
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS tenancy_details_instance_idx ON public.tenancy_details(instance_id);
ALTER TABLE public.tenancy_details ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.tenancy_details FROM anon;
GRANT SELECT ON public.tenancy_details TO authenticated;
DROP POLICY IF EXISTS tenancy_details_read ON public.tenancy_details;
CREATE POLICY tenancy_details_read ON public.tenancy_details FOR SELECT TO authenticated
  USING (user_role_in_instance(instance_id) IN ('owner', 'admin', 'member')
         OR EXISTS (SELECT 1 FROM rental_tenancies t WHERE t.id = tenancy_id AND t.tenant_user_id = auth.uid())
         OR public.user_can_review_portal_requests(instance_id));
-- No write policy on purpose: every write goes through the functions below.

-- The questions the form asks, and nothing else, each at most 400 characters.
CREATE OR REPLACE FUNCTION public.clean_tenant_details(p jsonb)
RETURNS jsonb LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT coalesce(jsonb_object_agg(k, left(btrim(p ->> k), 400)), '{}'::jsonb)
    FROM unnest(ARRAY['movedIn', 'rentAmount', 'rentDueDay', 'howYouPay', 'household', 'emergencyName', 'emergencyPhone',
                      'emergencyRelation', 'vehicles', 'pets', 'renterInsurance', 'needsFixing', 'anythingElse']) AS k
   WHERE jsonb_typeof(p) = 'object' AND nullif(btrim(p ->> k), '') IS NOT NULL
$$;

CREATE OR REPLACE FUNCTION public.file_tenant_details(p_tenancy uuid, p_details jsonb, p_by uuid, p_role text)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO tenancy_details (tenancy_id, instance_id, details, filled_by, filled_role)
  SELECT t.id, t.instance_id, clean_tenant_details(p_details), p_by, p_role FROM rental_tenancies t WHERE t.id = p_tenancy
  ON CONFLICT (tenancy_id) DO UPDATE
    SET details = tenancy_details.details || EXCLUDED.details, filled_by = EXCLUDED.filled_by, filled_role = EXCLUDED.filled_role, updated_at = now()
$$;
REVOKE ALL ON FUNCTION public.file_tenant_details(uuid, jsonb, uuid, text) FROM PUBLIC;

-- The 0275 guard, with one door more: a person who ALREADY holds the tenancy
-- (their invitation was claimed) needs no yes. It opens nothing: the test is
-- the very column that a yes would have set.
CREATE OR REPLACE FUNCTION public.tenant_portal_request_guard()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  is_landlord boolean;
  holds_it    boolean;
BEGIN
  NEW.details := public.clean_tenant_details(NEW.details);
  IF TG_OP = 'INSERT' THEN
    NEW.status := 'pending';
    NEW.linked_tenancy_id := NULL;
    NEW.decided_by := NULL;
    NEW.decided_at := NULL;
    NEW.verified_email_at := NULL;
    NEW.verified_phone_at := NULL;
    RETURN NEW;
  END IF;

  is_landlord := coalesce(user_role_in_instance(NEW.instance_id) IN ('owner', 'admin'), false)
                 OR coalesce(public.user_can_review_portal_requests(NEW.instance_id), false);
  holds_it := NEW.status = 'approved' AND NEW.decided_by IS NULL
              AND NEW.requested_by IS NOT DISTINCT FROM OLD.requested_by
              AND NEW.instance_id  IS NOT DISTINCT FROM OLD.instance_id
              AND NEW.verified_email_at IS NOT DISTINCT FROM OLD.verified_email_at
              AND NEW.verified_phone_at IS NOT DISTINCT FROM OLD.verified_phone_at
              AND EXISTS (SELECT 1 FROM rental_tenancies t WHERE t.id = NEW.linked_tenancy_id
                             AND t.instance_id = NEW.instance_id AND t.tenant_user_id = NEW.requested_by);

  IF NOT is_landlord AND NOT coalesce(holds_it, false) THEN
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      RAISE EXCEPTION 'only the landlord decides a registration request' USING ERRCODE = 'check_violation';
    END IF;
    IF NEW.linked_tenancy_id IS DISTINCT FROM OLD.linked_tenancy_id
       OR NEW.matched_tenancy_id IS DISTINCT FROM OLD.matched_tenancy_id
       OR NEW.decided_by IS DISTINCT FROM OLD.decided_by
       OR NEW.verified_email_at IS DISTINCT FROM OLD.verified_email_at
       OR NEW.verified_phone_at IS DISTINCT FROM OLD.verified_phone_at
       OR NEW.instance_id IS DISTINCT FROM OLD.instance_id
       OR NEW.requested_by IS DISTINCT FROM OLD.requested_by THEN
      RAISE EXCEPTION 'a requester may correct only their own details' USING ERRCODE = 'check_violation';
    END IF;
  END IF;

  NEW.updated_at := now();
  RETURN NEW;
END $$;

-- A yes, or an invitation already claimed, files the answers on the tenancy
-- and fills a contact the landlord had left blank. It overwrites nothing.
CREATE OR REPLACE FUNCTION public.file_approved_tenant_form()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'approved' AND NEW.linked_tenancy_id IS NOT NULL THEN
    PERFORM public.file_tenant_details(NEW.linked_tenancy_id, NEW.details, NEW.requested_by, 'tenant');
    UPDATE rental_tenancies t
       SET tenant_phone = coalesce(nullif(btrim(t.tenant_phone), ''), nullif(btrim(NEW.phone), '')),
           tenant_email = coalesce(nullif(btrim(t.tenant_email), ''), nullif(btrim(NEW.email), '')),
           tenant_name  = coalesce(nullif(btrim(t.tenant_name), ''), btrim(NEW.first_name) || ' ' || btrim(NEW.last_name)),
           updated_at = now()
     WHERE t.id = NEW.linked_tenancy_id;
  END IF;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.file_approved_tenant_form() FROM PUBLIC;
DROP TRIGGER IF EXISTS file_approved_tenant_form_t ON public.tenant_portal_requests;
CREATE TRIGGER file_approved_tenant_form_t AFTER UPDATE OF status, details ON public.tenant_portal_requests
  FOR EACH ROW EXECUTE FUNCTION public.file_approved_tenant_form();

-- One call. Answers 'in' or 'waiting', and never whether a record matched.
CREATE OR REPLACE FUNCTION public.submit_tenant_form(
  p_rental uuid, p_first text, p_last text, p_phone text, p_email text, p_details jsonb DEFAULT '{}'::jsonb)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  uid  uuid := auth.uid();
  door record;
  held uuid;
  req  uuid;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'sign in first' USING ERRCODE = 'insufficient_privilege'; END IF;
  SELECT r.id, r.instance_id, r.slug, r.unit INTO door FROM rentals r
   WHERE r.id = p_rental AND r.portal_registration_enabled AND NOT public.rental_is_own_home(r.status, r.property_type);
  IF door.id IS NULL THEN RAISE EXCEPTION 'that home is not taking forms' USING ERRCODE = 'no_data_found'; END IF;

  PERFORM public.claim_property_access();
  SELECT t.id INTO held FROM rental_tenancies t
   WHERE t.instance_id = door.instance_id AND t.rental_ref = door.slug AND t.tenant_user_id = uid
   ORDER BY (t.status = 'active') DESC, t.created_at DESC LIMIT 1;

  SELECT q.id INTO req FROM tenant_portal_requests q
   WHERE q.instance_id = door.instance_id AND q.requested_by = uid AND q.status IN ('pending', 'more-info');
  IF req IS NULL THEN
    INSERT INTO tenant_portal_requests (instance_id, requested_by, first_name, last_name, phone, email, rental_id, unit_label, details)
    VALUES (door.instance_id, uid, p_first, p_last, nullif(btrim(p_phone), ''), nullif(btrim(p_email), ''), door.id, door.unit, coalesce(p_details, '{}'))
    RETURNING id INTO req;
  ELSE
    UPDATE tenant_portal_requests SET first_name = p_first, last_name = p_last, phone = nullif(btrim(p_phone), ''),
           email = nullif(btrim(p_email), ''), rental_id = door.id, unit_label = door.unit, details = coalesce(p_details, '{}')
     WHERE id = req;
  END IF;
  IF held IS NULL THEN RETURN 'waiting'; END IF;
  UPDATE tenant_portal_requests SET status = 'approved', linked_tenancy_id = held, decided_at = now() WHERE id = req;
  RETURN 'in';
END $$;
REVOKE ALL ON FUNCTION public.submit_tenant_form(uuid, text, text, text, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_tenant_form(uuid, text, text, text, text, jsonb) TO authenticated;

CREATE OR REPLACE FUNCTION public.save_tenancy_details(p_tenancy uuid, p_details jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t record;
BEGIN
  SELECT id, instance_id, tenant_user_id INTO t FROM rental_tenancies WHERE id = p_tenancy;
  IF t.id IS NOT NULL AND coalesce(user_role_in_instance(t.instance_id) IN ('owner', 'admin'), false) THEN
    PERFORM public.file_tenant_details(p_tenancy, p_details, auth.uid(), 'landlord');
  ELSIF t.id IS NOT NULL AND auth.uid() IS NOT NULL AND coalesce(t.tenant_user_id = auth.uid(), false) THEN
    PERFORM public.file_tenant_details(p_tenancy, p_details, auth.uid(), 'tenant');
  ELSE
    RAISE EXCEPTION 'that is not your home to describe' USING ERRCODE = 'insufficient_privilege';
  END IF;
END $$;
REVOKE ALL ON FUNCTION public.save_tenancy_details(uuid, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.save_tenancy_details(uuid, jsonb) TO authenticated;

-- A viewer reads and never writes; the assistant keeps to its office (0241, 0130).
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();

NOTIFY pgrst, 'reload schema';
