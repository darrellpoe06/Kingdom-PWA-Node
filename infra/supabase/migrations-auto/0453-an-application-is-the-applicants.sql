-- 0453: an application belongs to whoever applied, not to whoever brought it in (DR-2531).
--   The old Google form's applications came in through the landlord's own account, and the insert rule (0355) writes the account that
--   is signed in as the one who sent it. So every one of them stood under the owner's name as "Applied for a home. Connected".
--   Who brought it in is kept in its own column. An application is tied to its applicant by the cell or email on it, as before.
ALTER TABLE public.rental_applications ADD COLUMN IF NOT EXISTS imported_by uuid REFERENCES auth.users(id) ON DELETE SET NULL;
COMMENT ON COLUMN public.rental_applications.imported_by IS 'Who brought a past application in. submitted_by is only ever the applicant.';
CREATE OR REPLACE FUNCTION public.import_past_applications(p_instance uuid, p_rows jsonb)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    CONTINUE WHEN EXISTS (SELECT 1 FROM application_deletions d WHERE d.instance_id = p_instance AND d.import_hash = md5(k));
    SELECT r.id INTO door FROM rentals r WHERE r.id = nullif(one ->> 'rental_id', '')::uuid AND r.instance_id = p_instance;
    INSERT INTO rental_applications (rental_id, applicant_name, applicant_email, applicant_phone, answers)
    VALUES (door, coalesce(left(btrim(one ->> 'name'), 200), ''), left(nullif(btrim(one ->> 'email'), ''), 200),
            left(nullif(btrim(one ->> 'phone'), ''), 60),
            coalesce(one -> 'answers', '{}'::jsonb) - 'applicant.ssn' - 'applicant.driversLicense')
    RETURNING id INTO made;
    UPDATE rental_applications
       SET instance_id = p_instance, imported_from = 'past-form', import_key = k, submitted_by = NULL, imported_by = auth.uid(),
           created_at = coalesce(nullif(one ->> 'sent_at', '')::timestamptz, created_at)
     WHERE id = made;
    added := added + 1;
  END LOOP;
  RETURN added;
END $function$;
REVOKE ALL ON FUNCTION public.import_past_applications(uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.import_past_applications(uuid, jsonb) TO authenticated;
UPDATE public.rental_applications SET imported_by = submitted_by, submitted_by = NULL
 WHERE imported_from IS NOT NULL AND imported_by IS NULL AND submitted_by IS NOT NULL;
NOTIFY pgrst, 'reload schema';
