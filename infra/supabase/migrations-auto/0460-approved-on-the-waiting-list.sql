-- =============================================================================
-- 0460 -- approved, on the waiting list (DR-2566)
-- =============================================================================
-- Darrell, 2026-12-30: an applicant is good, and will not have the first month's
-- rent and the deposit until the 8th. "We want to be able to say approved.
-- However, if someone comes in before that time and has the first month rent and
-- deposit and has a good record... they would obviously get the place."
--   1. A sixth mark, waitlisted: approved, and the home is not promised.
--   2. The day they said they will have it, and the day it came. No amount and
--      no money moves here.
--   3. The applicant reads their own day, whether the home has gone (never to
--      whom), and may change their own day. Their papers and answers stay open.
--   4. An answer to the old form sent since the app's own form opened comes in
--      as a person waiting, not as history.
-- IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
ALTER TABLE public.rental_applications ADD COLUMN IF NOT EXISTS money_on date;
ALTER TABLE public.rental_applications ADD COLUMN IF NOT EXISTS money_in_on date;
ALTER TABLE public.rental_applications ADD COLUMN IF NOT EXISTS money_said_at timestamptz;
ALTER TABLE public.rental_applications DROP CONSTRAINT IF EXISTS rental_applications_status_check;
ALTER TABLE public.rental_applications ADD CONSTRAINT rental_applications_status_check
  CHECK (status IN ('submitted', 'reviewing', 'approved', 'waitlisted', 'declined', 'withdrawn'));
ALTER TABLE public.rental_applications DROP CONSTRAINT IF EXISTS rental_applications_decision_has_reason;
ALTER TABLE public.rental_applications ADD CONSTRAINT rental_applications_decision_has_reason CHECK (
  status NOT IN ('approved', 'waitlisted', 'declined') OR (decision_reason IS NOT NULL AND length(trim(decision_reason)) >= 10));

-- A stranger's insert never carries these (0355's rule), and an application is only ever moved to a home of the same landlord.
CREATE OR REPLACE FUNCTION public.rental_application_money() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN NEW.money_on := NULL; NEW.money_in_on := NULL; NEW.money_said_at := NULL; RETURN NEW; END IF;
  IF NEW.rental_id IS DISTINCT FROM OLD.rental_id AND NEW.rental_id IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM rentals r WHERE r.id = NEW.rental_id AND r.instance_id = NEW.instance_id) THEN
    RAISE EXCEPTION 'that home is not one of yours' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.rental_application_money() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS rental_application_money_t ON public.rental_applications;
CREATE TRIGGER rental_application_money_t BEFORE INSERT OR UPDATE ON public.rental_applications FOR EACH ROW EXECUTE FUNCTION public.rental_application_money();

-- Has this person's home gone to somebody else? Yes or no, and nothing about who.
CREATE OR REPLACE FUNCTION public.home_has_gone(p_application uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM rental_applications a JOIN rental_applications o ON o.rental_id = a.rental_id AND o.id <> a.id
                  WHERE a.id = p_application AND o.status = 'approved' AND o.imported_from IS NULL AND o.decided_at > a.created_at - interval '30 days')
$$;
REVOKE ALL ON FUNCTION public.home_has_gone(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.my_waiting_list(p_application uuid)
RETURNS TABLE (money_on date, home_gone boolean) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT a.money_on, public.home_has_gone(a.id) FROM rental_applications a WHERE a.id = p_application AND a.imported_from IS NULL AND a.status = 'waitlisted'
$$;
REVOKE ALL ON FUNCTION public.my_waiting_list(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.my_waiting_list(uuid) TO anon, authenticated;

-- The applicant changes their own day. Only while they are on the list, and only a day that is still to come.
CREATE OR REPLACE FUNCTION public.my_money_day(p_application uuid, p_day date) RETURNS date LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE today date := (now() AT TIME ZONE 'America/Chicago')::date;
BEGIN
  IF p_day IS NULL OR p_day < today OR p_day > today + 180 THEN RAISE EXCEPTION 'choose today or a day after it' USING ERRCODE = 'check_violation'; END IF;
  UPDATE rental_applications SET money_on = p_day, money_said_at = now() WHERE id = p_application AND imported_from IS NULL AND status = 'waitlisted';
  IF NOT FOUND THEN RAISE EXCEPTION 'that application is not on the waiting list' USING ERRCODE = 'no_data_found'; END IF;
  RETURN p_day;
END $$;
REVOKE ALL ON FUNCTION public.my_money_day(uuid, date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.my_money_day(uuid, date) TO anon, authenticated;

-- What was open to somebody being reviewed stays open to somebody on the list.
CREATE OR REPLACE FUNCTION public.my_application_answered(p_application uuid)
RETURNS TABLE (answered text[], open boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT ARRAY(SELECT e.key FROM jsonb_each_text(a.answers) e WHERE nullif(btrim(e.value), '') IS NOT NULL ORDER BY 1),
         a.status IN ('submitted', 'reviewing', 'waitlisted')
    FROM rental_applications a WHERE a.id = p_application AND a.imported_from IS NULL
$$;
CREATE OR REPLACE FUNCTION public.finish_my_application(p_application uuid, p_answers jsonb)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a record; clean jsonb; n integer;
BEGIN
  SELECT * INTO a FROM rental_applications WHERE id = p_application AND imported_from IS NULL;
  IF a.id IS NULL OR a.status NOT IN ('submitted', 'reviewing', 'waitlisted') THEN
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
      OR (r.instance_id = a.instance_id AND r.imported_from IS NULL AND r.status IN ('submitted', 'reviewing', 'waitlisted')
          AND r.created_at > now() - interval '30 days'
          AND lower(btrim(r.applicant_name)) = lower(btrim(a.applicant_name))
          AND length(regexp_replace(coalesce(a.applicant_phone, ''), '\D', '', 'g')) >= 10
          AND right(regexp_replace(coalesce(r.applicant_phone, ''), '\D', '', 'g'), 10) = right(regexp_replace(a.applicant_phone, '\D', '', 'g'), 10));
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $$;
CREATE OR REPLACE FUNCTION public.send_application_document(p_application uuid, p_kind text, p_title text, p_mime text, p_data text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a record; made uuid;
BEGIN
  -- One at a time per application, so two sends at once cannot pass the limit together.
  SELECT id, instance_id, status INTO a FROM rental_applications WHERE id = p_application AND imported_from IS NULL FOR UPDATE;
  IF a.id IS NULL OR a.status NOT IN ('submitted', 'reviewing', 'waitlisted') THEN
    RAISE EXCEPTION 'that application is not open' USING ERRCODE = 'no_data_found';
  END IF;
  IF p_data IS NULL OR p_data NOT LIKE 'data:' || p_mime || ';base64,%' THEN
    RAISE EXCEPTION 'that file could not be read' USING ERRCODE = 'check_violation';
  END IF;
  IF (SELECT count(*) FROM application_documents d WHERE d.application_id = a.id) >= 12 THEN
    RAISE EXCEPTION 'twelve papers is the most one application holds' USING ERRCODE = 'check_violation';
  END IF;
  INSERT INTO application_documents (application_id, instance_id, kind, title, mime_type, file_data)
  VALUES (a.id, a.instance_id, p_kind, left(coalesce(nullif(btrim(p_title), ''), 'A paper'), 200), p_mime, p_data)
  RETURNING id INTO made;
  RETURN made;
END $$;
CREATE OR REPLACE FUNCTION public.tell_this_phone(p_application uuid, p_endpoint text, p_p256dh text, p_auth text, p_on boolean DEFAULT true)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT coalesce(p_on, true) THEN DELETE FROM application_phones WHERE application_id = p_application AND endpoint = p_endpoint; RETURN true; END IF;
  IF NOT EXISTS (SELECT 1 FROM rental_applications WHERE id = p_application AND imported_from IS NULL AND status IN ('submitted', 'reviewing', 'waitlisted')) THEN RETURN false; END IF;
  IF (SELECT count(*) FROM application_phones WHERE application_id = p_application AND endpoint <> p_endpoint) >= 4 THEN RETURN false; END IF;
  INSERT INTO application_phones (application_id, endpoint, p256dh, auth) VALUES (p_application, p_endpoint, p_p256dh, p_auth)
  ON CONFLICT (application_id, endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth;
  RETURN true;
END $$;
CREATE OR REPLACE FUNCTION public.application_news_for(p_application uuid)
RETURNS TABLE (instance_id uuid, status text, moved_at timestamptz, endpoint text, p256dh text, auth text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT a.instance_id, a.status, a.moved_at, p.endpoint, p.p256dh, p.auth FROM rental_applications a JOIN application_phones p ON p.application_id = a.id
   WHERE a.id = p_application AND a.imported_from IS NULL AND a.moved_at > now() - interval '15 minutes' AND a.status IN ('reviewing', 'approved', 'waitlisted', 'declined')
$$;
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
  VALUES (NEW.id, NEW.instance_id, NEW.status, CASE WHEN NEW.decision_reason IS DISTINCT FROM OLD.decision_reason OR NEW.status IN ('approved', 'waitlisted', 'declined') THEN NEW.decision_reason END, auth.uid(), coalesce(btrim(who), ''));
  RETURN NULL;
END $fn$;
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
    -- Sent while the app's own form was already open: a person waiting to hear, not history. It rings and waits like any other.
    IF coalesce((one ->> 'fresh')::boolean, false) AND nullif(one ->> 'sent_at', '')::timestamptz > now() - interval '60 days' THEN
      UPDATE rental_applications SET imported_from = NULL WHERE id = made;
    END IF;
    added := added + 1;
  END LOOP;
  RETURN added;
END $function$;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
COMMIT;
