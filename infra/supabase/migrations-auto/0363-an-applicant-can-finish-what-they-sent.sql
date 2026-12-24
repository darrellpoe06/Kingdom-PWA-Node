-- =============================================================================
-- 0363 -- an applicant can finish the application they sent (DR-2280)
-- =============================================================================
-- Darrell 2026-12-23: "We dont have all the answers from the form?!" and "there's
-- some sort of drop down that makes it confusing, so applicants don't fill out
-- all the information."
--
-- Applications came in with seven answers because the rest were folded away. The
-- person who sent one may now add what is missing, by the same proof that shows
-- them where it stands (0359): its own id, made on their phone.
--
--   my_application_answered(): which questions already have an answer. The names
--     of the questions only, never what was written.
--   finish_my_application(): fills blanks and nothing else. What was already
--     said is never changed, and a decided application is closed to it. It fills
--     the same person's other undecided applications from the last thirty days,
--     by the same name and phone, so nobody types it twice.
-- An SSN or license number is dropped here as everywhere. IDEMPOTENT.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.my_application_answered(p_application uuid)
RETURNS TABLE (answered text[], open boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT ARRAY(SELECT e.key FROM jsonb_each_text(a.answers) e WHERE nullif(btrim(e.value), '') IS NOT NULL ORDER BY 1),
         a.status IN ('submitted', 'reviewing')
    FROM rental_applications a WHERE a.id = p_application AND a.imported_from IS NULL
$$;
REVOKE ALL ON FUNCTION public.my_application_answered(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.my_application_answered(uuid) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.finish_my_application(p_application uuid, p_answers jsonb)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a record; clean jsonb; n integer;
BEGIN
  SELECT * INTO a FROM rental_applications WHERE id = p_application AND imported_from IS NULL;
  IF a.id IS NULL OR a.status NOT IN ('submitted', 'reviewing') THEN
    RAISE EXCEPTION 'that application is not open' USING ERRCODE = 'no_data_found';
  END IF;
  IF jsonb_typeof(p_answers) IS DISTINCT FROM 'object' OR length(p_answers::text) > 60000 THEN
    RAISE EXCEPTION 'those answers could not be read' USING ERRCODE = 'check_violation';
  END IF;
  SELECT coalesce(jsonb_object_agg(e.key, left(btrim(e.value), 3000)), '{}'::jsonb) INTO clean
    FROM jsonb_each_text(p_answers) e
   WHERE e.key ~ '^[A-Za-z]{1,40}\.[A-Za-z]{1,40}$' AND nullif(btrim(e.value), '') IS NOT NULL
     AND e.key NOT IN ('applicant.ssn', 'applicant.driversLicense');
  UPDATE rental_applications r
     SET answers = (clean || (SELECT coalesce(jsonb_object_agg(o.key, o.value), '{}'::jsonb) FROM jsonb_each(r.answers) o
                               WHERE nullif(btrim(r.answers ->> o.key), '') IS NOT NULL AND o.key <> 'other.leftBlank'))
   WHERE r.id = a.id
      OR (r.instance_id = a.instance_id AND r.imported_from IS NULL AND r.status IN ('submitted', 'reviewing')
          AND r.created_at > now() - interval '30 days'
          AND lower(btrim(r.applicant_name)) = lower(btrim(a.applicant_name))
          AND length(regexp_replace(coalesce(a.applicant_phone, ''), '\D', '', 'g')) >= 10
          AND right(regexp_replace(coalesce(r.applicant_phone, ''), '\D', '', 'g'), 10) = right(regexp_replace(a.applicant_phone, '\D', '', 'g'), 10));
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.finish_my_application(uuid, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.finish_my_application(uuid, jsonb) TO anon, authenticated;

NOTIFY pgrst, 'reload schema';
