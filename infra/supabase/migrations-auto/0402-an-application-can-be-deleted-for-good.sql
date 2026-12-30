-- =============================================================================
-- 0402 -- every mark on an application is kept, and the owner can delete one for good
--         (DR-2392)
-- =============================================================================
-- Darrell 2026-12-25: "how the data is saved or not in each situation?!!!!! Also how
-- to permanently delete test etc."
-- MEASURED: nothing in the app could delete an application. And a second decision wrote
-- over the first one's reason, so only the last was ever on file.
--   1. application_marks: one row each time the status or its reason changes, by the
--      database itself. Never written over.
--   2. delete_application(): the owner only. It takes the application, its papers, its
--      calls, its marks, who opened it, the phones it rings and the signed copy, in one
--      step. A real person's needs their name typed; a test does not.
--   3. What stays is that one was deleted: when, by whom, test or not. No name, phone,
--      answer or reason. An old one brought in from the old form does not come back when
--      the same file is brought in again.
-- A tenant's own home record is not an application and is not touched. IDEMPOTENT.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.application_marks (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  application_id uuid NOT NULL REFERENCES public.rental_applications(id) ON DELETE CASCADE,
  instance_id    uuid REFERENCES public.instances(id) ON DELETE CASCADE,
  status         text NOT NULL,
  reason         text,
  by_user        uuid,
  by_name        text NOT NULL DEFAULT '',
  at             timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX IF NOT EXISTS application_marks_app_idx ON public.application_marks(application_id, at);
CREATE TABLE IF NOT EXISTS public.application_deletions (
  application_id uuid PRIMARY KEY,
  instance_id    uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  was_test       boolean NOT NULL,
  import_hash    text,
  by_user        uuid NOT NULL,
  by_name        text NOT NULL DEFAULT '',
  at             timestamptz NOT NULL DEFAULT clock_timestamp()
);
REVOKE ALL ON public.application_marks, public.application_deletions FROM anon, authenticated;
GRANT SELECT ON public.application_marks, public.application_deletions TO authenticated;
ALTER TABLE public.application_marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_deletions ENABLE ROW LEVEL SECURITY;
-- Whoever reads the application reads its marks: the application's own wall decides.
DROP POLICY IF EXISTS application_marks_read ON public.application_marks;
CREATE POLICY application_marks_read ON public.application_marks FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM rental_applications a WHERE a.id = application_id));
DROP POLICY IF EXISTS application_deletions_read ON public.application_deletions;
CREATE POLICY application_deletions_read ON public.application_deletions FOR SELECT TO authenticated
  USING (coalesce(user_role_in_instance(instance_id), '') IN ('owner', 'admin'));

CREATE OR REPLACE FUNCTION public.application_marked()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE who text;
BEGIN
  IF NEW.status IS NOT DISTINCT FROM OLD.status AND NEW.decision_reason IS NOT DISTINCT FROM OLD.decision_reason THEN RETURN NULL; END IF;
  -- The decision from before this table existed is written down first, so it is not lost now.
  IF OLD.decided_at IS NOT NULL AND NOT EXISTS (SELECT 1 FROM application_marks m WHERE m.application_id = OLD.id) THEN
    INSERT INTO application_marks (application_id, instance_id, status, reason, by_user, at) VALUES (OLD.id, OLD.instance_id, OLD.status, OLD.decision_reason, OLD.decided_by, OLD.decided_at);
  END IF;
  SELECT m.display_name INTO who FROM instance_members m WHERE m.instance_id = NEW.instance_id AND m.user_id = auth.uid() LIMIT 1;
  IF nullif(btrim(who), '') IS NULL THEN
    SELECT i.display_name INTO who FROM property_access_invites i WHERE i.instance_id = NEW.instance_id AND i.claimed_by = auth.uid() AND nullif(btrim(i.display_name), '') IS NOT NULL LIMIT 1;
  END IF;
  INSERT INTO application_marks (application_id, instance_id, status, reason, by_user, by_name)
  VALUES (NEW.id, NEW.instance_id, NEW.status, CASE WHEN NEW.decision_reason IS DISTINCT FROM OLD.decision_reason OR NEW.status IN ('approved', 'declined') THEN NEW.decision_reason END, auth.uid(), coalesce(btrim(who), ''));
  RETURN NULL;
END $fn$;
REVOKE ALL ON FUNCTION public.application_marked() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS application_marked_t ON public.rental_applications;
CREATE TRIGGER application_marked_t AFTER UPDATE ON public.rental_applications FOR EACH ROW EXECUTE FUNCTION public.application_marked();

CREATE OR REPLACE FUNCTION public.delete_application(p_application uuid, p_test boolean, p_name text DEFAULT '')
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE a rental_applications%ROWTYPE; who text; papers int; calls int; signed int;
BEGIN
  SELECT * INTO a FROM rental_applications WHERE id = p_application FOR UPDATE;
  IF a.id IS NULL OR auth.uid() IS NULL OR coalesce(user_role_in_instance(a.instance_id), '') NOT IN ('owner', 'admin') THEN
    RAISE EXCEPTION 'only the owner deletes an application' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF p_test IS NOT TRUE AND lower(regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g')) <> lower(regexp_replace(btrim(a.applicant_name), '\s+', ' ', 'g')) THEN
    RAISE EXCEPTION 'type their name as it is on the application' USING ERRCODE = 'check_violation';
  END IF;
  SELECT m.display_name INTO who FROM instance_members m WHERE m.instance_id = a.instance_id AND m.user_id = auth.uid() LIMIT 1;
  SELECT count(*) INTO papers FROM application_documents WHERE application_id = a.id;
  SELECT count(*) INTO calls FROM application_calls WHERE application_id = a.id;
  DELETE FROM form_signatures WHERE subject_id = a.id AND form IN ('application', 'application-more');
  GET DIAGNOSTICS signed = ROW_COUNT;
  INSERT INTO application_deletions (application_id, instance_id, was_test, import_hash, by_user, by_name)
  VALUES (a.id, a.instance_id, coalesce(p_test, false), md5(a.import_key), auth.uid(), coalesce(btrim(who), ''));
  DELETE FROM rental_applications WHERE id = a.id; -- its papers, calls, marks, openings and phones go with it
  RETURN jsonb_build_object('papers', papers, 'calls', calls, 'signed', signed);
END $fn$;
REVOKE ALL ON FUNCTION public.delete_application(uuid, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_application(uuid, boolean, text) TO authenticated;

-- 0359's import, with one line more: what the owner deleted stays deleted.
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
    CONTINUE WHEN EXISTS (SELECT 1 FROM application_deletions d WHERE d.instance_id = p_instance AND d.import_hash = md5(k));
    SELECT r.id INTO door FROM rentals r WHERE r.id = nullif(one ->> 'rental_id', '')::uuid AND r.instance_id = p_instance;
    INSERT INTO rental_applications (rental_id, applicant_name, applicant_email, applicant_phone, answers)
    VALUES (door, coalesce(left(btrim(one ->> 'name'), 200), ''), left(nullif(btrim(one ->> 'email'), ''), 200),
            left(nullif(btrim(one ->> 'phone'), ''), 60),
            coalesce(one -> 'answers', '{}'::jsonb) - 'applicant.ssn' - 'applicant.driversLicense')
    RETURNING id INTO made;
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

SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
