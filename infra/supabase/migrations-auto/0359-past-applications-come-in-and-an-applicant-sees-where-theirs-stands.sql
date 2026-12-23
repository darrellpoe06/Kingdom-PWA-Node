-- =============================================================================
-- 0359 -- past applications come in, and an applicant sees where theirs stands
--         (DR-2248)
-- =============================================================================
-- Darrell 2026-12-23: "Do they see that it's being reviewed when we press that
-- button?" They did not. And: "We have everybody's application who's ever
-- applied inside of our Google Docs space. Can we pull that data... we wanted
-- our own form we already created... just the historical data".
--
--   1. import_past_applications(): the landlord files old applications with the
--      day they were really sent. Marked as history, so the bell stays quiet.
--      The same one brought in twice is filed once.
--   2. my_application_status(): whoever holds an application's own id reads one
--      word about it. Never the reason, never a name, never another row.
--   3. A stranger cannot mark a new application as history to hide it.
-- IDEMPOTENT.
-- =============================================================================
ALTER TABLE public.rental_applications ADD COLUMN IF NOT EXISTS imported_from text;
ALTER TABLE public.rental_applications ADD COLUMN IF NOT EXISTS import_key text;
CREATE UNIQUE INDEX IF NOT EXISTS rental_applications_import_key
  ON public.rental_applications(instance_id, import_key) WHERE import_key IS NOT NULL;

-- 0355's rule, with the two new columns held to it as well.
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
  NEW.imported_from := NULL;
  NEW.import_key := NULL;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.rental_application_belongs() FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.import_past_applications(p_instance uuid, p_rows jsonb)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  one   jsonb;
  k     text;
  door  uuid;
  made  uuid;
  added integer := 0;
BEGIN
  IF NOT coalesce(user_role_in_instance(p_instance) IN ('owner', 'admin'), false) THEN
    RAISE EXCEPTION 'only the landlord brings in past applications' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF jsonb_typeof(p_rows) IS DISTINCT FROM 'array' OR jsonb_array_length(p_rows) > 1000 THEN
    RAISE EXCEPTION 'bring in up to 1000 at a time' USING ERRCODE = 'check_violation';
  END IF;
  FOR one IN SELECT value FROM jsonb_array_elements(p_rows) LOOP
    k := left(nullif(btrim(one ->> 'key'), ''), 300);
    CONTINUE WHEN k IS NULL OR EXISTS (SELECT 1 FROM rental_applications a WHERE a.instance_id = p_instance AND a.import_key = k);
    SELECT r.id INTO door FROM rentals r WHERE r.id = nullif(one ->> 'rental_id', '')::uuid AND r.instance_id = p_instance;
    INSERT INTO rental_applications (rental_id, applicant_name, applicant_email, applicant_phone, answers)
    VALUES (door, coalesce(left(btrim(one ->> 'name'), 200), ''), left(nullif(btrim(one ->> 'email'), ''), 200),
            left(nullif(btrim(one ->> 'phone'), ''), 60),
            coalesce(one -> 'answers', '{}'::jsonb) - 'applicant.ssn' - 'applicant.driversLicense')
    RETURNING id INTO made;
    -- After the insert, because the insert rule rightly trusts nobody's word for these.
    UPDATE rental_applications
       SET instance_id = p_instance, imported_from = 'past-form', import_key = k,
           created_at = coalesce(nullif(one ->> 'sent_at', '')::timestamptz, created_at)
     WHERE id = made;
    added := added + 1;
  END LOOP;
  RETURN added;
END $$;
REVOKE ALL ON FUNCTION public.import_past_applications(uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.import_past_applications(uuid, jsonb) TO authenticated;

-- The id is made on the applicant's own phone and is in nobody else's hands
-- (0158 already opens the street address on the same proof).
CREATE OR REPLACE FUNCTION public.my_application_status(p_application uuid)
RETURNS TABLE (status text, sent_at timestamptz, decided_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT a.status, a.created_at, a.decided_at FROM rental_applications a
   WHERE a.id = p_application AND a.imported_from IS NULL
$$;
REVOKE ALL ON FUNCTION public.my_application_status(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.my_application_status(uuid) TO anon, authenticated;

NOTIFY pgrst, 'reload schema';
