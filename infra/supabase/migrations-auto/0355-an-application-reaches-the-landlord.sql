-- =============================================================================
-- 0355 -- an application reaches the landlord (DR-2214)
-- =============================================================================
-- Darrell 2026-12-22: "can a tenant or future tenants apply and get through to
-- us yet?!!!!!"
--
-- MEASURED: no. The public form sends the door it is for and no instance_id, so
-- the row belonged to no one: rental_applications_read asks for a role in
-- instance_id, and NULL is nobody's. (The form's own Send was refused as well;
-- that half is submitApplication in modules/properties/cloud.js.)
--
-- The database now says whose application it is, from the door it names; with no
-- door, from the Poe Properties space. What the sender claims is not used. And a
-- stranger cannot file an application that is already decided.
-- IDEMPOTENT. No table, no column, no new grant. Only the insert is touched: a
-- decision is an UPDATE and keeps 0152's policy and its reason rule.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.rental_application_belongs()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_instance uuid;
BEGIN
  SELECT r.instance_id INTO v_instance FROM public.rentals r WHERE r.id = NEW.rental_id;
  IF v_instance IS NULL THEN
    NEW.rental_id := NULL;
    SELECT i.id INTO v_instance FROM public.instances i WHERE i.slug = 'poe-properties';
  END IF;
  NEW.instance_id := v_instance;
  NEW.status := 'submitted';
  NEW.decision_reason := NULL;
  NEW.decided_by := NULL;
  NEW.decided_at := NULL;
  NEW.submitted_by := auth.uid();
  NEW.created_at := now();
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.rental_application_belongs() FROM PUBLIC;

DROP TRIGGER IF EXISTS rental_application_belongs ON public.rental_applications;
CREATE TRIGGER rental_application_belongs
  BEFORE INSERT ON public.rental_applications
  FOR EACH ROW EXECUTE FUNCTION public.rental_application_belongs();

-- Any application already here with no owner is given its door's.
UPDATE public.rental_applications a
   SET instance_id = coalesce((SELECT r.instance_id FROM public.rentals r WHERE r.id = a.rental_id),
                              (SELECT i.id FROM public.instances i WHERE i.slug = 'poe-properties'))
 WHERE a.instance_id IS NULL;
