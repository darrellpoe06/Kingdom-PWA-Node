-- =============================================================================
-- 0379 -- a yes on a form is a signature, and is kept like one (DR-2318)
-- =============================================================================
-- Darrell, 2026-12-24: "people understand just submitting them within saying yes,
-- or check mark of saying yes, is like a signature, and that is something that is
-- described specifically... hold them accountable to it, and it's something that
-- we can use in court when it's time."
--
-- A paper has been signed properly since 0263 and 0360. A FORM had only Send: no
-- words saying what Send meant, and no copy of what was sent that a later
-- correction could not change.
--
-- form_signatures: one row each time a person signs a form. The words they agreed
-- to, their name, an exact copy of what they sent with its fingerprint, their
-- device's clock and ours, and their login when they had one. Written only by the
-- functions here, in the same step as the form itself, so one is never without
-- the other. Nobody edits or deletes one.
--
-- WHAT THIS PROVES, SAID PLAINLY: what was sent, under which words, when, and from
-- which login or application. Who was holding the phone is shown the way it always
-- is, by everything around it (815 ILCS 333/9). IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
CREATE TABLE IF NOT EXISTS public.form_signatures (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id         uuid,
  form                text NOT NULL CHECK (form IN ('application', 'application-more', 'tenant-form', 'home-details', 'job-answer')),
  subject_id          uuid NOT NULL,
  signer_user_id      uuid,
  signer_name         text NOT NULL CHECK (length(btrim(signer_name)) BETWEEN 2 AND 160),
  words               text NOT NULL CHECK (length(btrim(words)) BETWEEN 40 AND 2000),
  sent                jsonb NOT NULL,
  sent_hash           text NOT NULL,
  signed_on_device_at timestamptz,
  signed_at           timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX IF NOT EXISTS form_signatures_subject_idx ON public.form_signatures(subject_id, signed_at);
CREATE INDEX IF NOT EXISTS form_signatures_instance_idx ON public.form_signatures(instance_id, signed_at);
REVOKE ALL ON public.form_signatures FROM anon, authenticated;
GRANT SELECT ON public.form_signatures TO authenticated;
ALTER TABLE public.form_signatures ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS form_signatures_read ON public.form_signatures;
CREATE POLICY form_signatures_read ON public.form_signatures FOR SELECT TO authenticated
  USING (signer_user_id = auth.uid()
         OR coalesce(user_role_in_instance(instance_id), '') IN ('owner', 'admin', 'member')
         OR (form IN ('application', 'application-more')
             AND EXISTS (SELECT 1 FROM delegated_capabilities d WHERE d.instance_id = form_signatures.instance_id AND d.grantee_user_id = auth.uid()
                            AND d.capability = 'application.review' AND d.setting = 'allow')));

-- The one place a row is written. Nobody but the functions below may call it.
CREATE OR REPLACE FUNCTION public.keep_form_signature(p_instance uuid, p_form text, p_subject uuid, p_name text, p_words text, p_sent jsonb, p_device timestamptz)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE made uuid;
BEGIN
  INSERT INTO form_signatures (instance_id, form, subject_id, signer_user_id, signer_name, words, sent, sent_hash, signed_on_device_at)
  VALUES (p_instance, p_form, p_subject, auth.uid(), btrim(p_name), btrim(p_words), p_sent, encode(sha256(convert_to(p_sent::text, 'UTF8')), 'hex'), p_device)
  RETURNING id INTO made;
  RETURN made;
END $$;
REVOKE ALL ON FUNCTION public.keep_form_signature(uuid, text, uuid, text, text, jsonb, timestamptz) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.signed_day(p text) RETURNS timestamptz LANGUAGE plpgsql STABLE AS $$
BEGIN RETURN p::timestamptz; EXCEPTION WHEN OTHERS THEN RETURN NULL; END $$;

-- AN APPLICATION. It goes in as a row, so its signature rides with its answers and
-- is taken out here. The name sorts last: 0355 has said whose it is by then. Our own
-- people filling one in for someone never sign for them.
CREATE OR REPLACE FUNCTION public.rental_application_signed()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE said text := NEW.answers ->> 'signed.words'; at_device timestamptz := public.signed_day(NEW.answers ->> 'signed.device');
BEGIN
  NEW.answers := NEW.answers - 'signed.words' - 'signed.device';
  IF said IS NOT NULL AND NEW.imported_from IS NULL AND coalesce(user_role_in_instance(NEW.instance_id), '') NOT IN ('owner', 'admin', 'member') THEN
    PERFORM public.keep_form_signature(NEW.instance_id, 'application', NEW.id, NEW.applicant_name, said,
      jsonb_build_object('name', NEW.applicant_name, 'phone', NEW.applicant_phone, 'email', NEW.applicant_email, 'home', NEW.rental_id, 'answers', NEW.answers), at_device);
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.rental_application_signed() FROM PUBLIC;
DROP TRIGGER IF EXISTS zz_rental_application_signed ON public.rental_applications;
CREATE TRIGGER zz_rental_application_signed BEFORE INSERT ON public.rental_applications FOR EACH ROW EXECUTE FUNCTION public.rental_application_signed();

-- What they add later is signed by itself.
CREATE OR REPLACE FUNCTION public.finish_my_application_signed(p_application uuid, p_answers jsonb, p_words text, p_device timestamptz DEFAULT NULL)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a record; n integer;
BEGIN
  n := public.finish_my_application(p_application, p_answers);
  SELECT instance_id, applicant_name INTO a FROM rental_applications WHERE id = p_application;
  PERFORM public.keep_form_signature(a.instance_id, 'application-more', p_application, a.applicant_name, p_words, p_answers - 'applicant.ssn' - 'applicant.driversLicense', p_device);
  RETURN n;
END $$;

CREATE OR REPLACE FUNCTION public.submit_tenant_form_signed(p_rental uuid, p_first text, p_last text, p_phone text, p_email text, p_details jsonb, p_words text, p_device timestamptz DEFAULT NULL)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE said text; q record;
BEGIN
  said := public.submit_tenant_form(p_rental, p_first, p_last, p_phone, p_email, p_details);
  SELECT id, instance_id INTO q FROM tenant_portal_requests WHERE requested_by = auth.uid() AND rental_id = p_rental ORDER BY updated_at DESC LIMIT 1;
  PERFORM public.keep_form_signature(q.instance_id, 'tenant-form', q.id, btrim(p_first) || ' ' || btrim(p_last), p_words,
    jsonb_build_object('name', btrim(p_first) || ' ' || btrim(p_last), 'phone', p_phone, 'email', p_email, 'home', p_rental, 'answers', public.clean_tenant_details(coalesce(p_details, '{}'))), p_device);
  RETURN said;
END $$;

-- "Is this still right?": the tenant's own yes. The family correcting it is not a signature.
CREATE OR REPLACE FUNCTION public.save_tenancy_details_signed(p_tenancy uuid, p_details jsonb, p_words text, p_device timestamptz DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t record;
BEGIN
  PERFORM public.save_tenancy_details(p_tenancy, p_details);
  SELECT instance_id, tenant_name, tenant_user_id INTO t FROM rental_tenancies WHERE id = p_tenancy;
  IF t.tenant_user_id IS DISTINCT FROM auth.uid() THEN RETURN; END IF;
  PERFORM public.keep_form_signature(t.instance_id, 'home-details', p_tenancy, coalesce(nullif(btrim(t.tenant_name), ''), 'Tenant'), p_words, public.clean_tenant_details(p_details), p_device);
END $$;

CREATE OR REPLACE FUNCTION public.answer_job_look_signed(p_token text, p_can boolean, p_price text, p_when text, p_note text, p_words text, p_device timestamptz DEFAULT NULL)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c work_order_crew;
BEGIN
  IF NOT public.answer_job_look(p_token, p_can, p_price, p_when, p_note) THEN RETURN false; END IF;
  c := public.job_crew_by_key(p_token);
  PERFORM public.keep_form_signature(c.instance_id, 'job-answer', c.id, CASE WHEN length(btrim(c.name)) < 2 THEN btrim(c.name) || ' (worker)' ELSE btrim(c.name) END, p_words, coalesce(c.answer, '{}'::jsonb) || jsonb_build_object('job', c.request_id), p_device);
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.finish_my_application_signed(uuid, jsonb, text, timestamptz), public.submit_tenant_form_signed(uuid, text, text, text, text, jsonb, text, timestamptz),
  public.save_tenancy_details_signed(uuid, jsonb, text, timestamptz), public.answer_job_look_signed(text, boolean, text, text, text, text, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.finish_my_application_signed(uuid, jsonb, text, timestamptz), public.answer_job_look_signed(text, boolean, text, text, text, text, timestamptz) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_tenant_form_signed(uuid, text, text, text, text, jsonb, text, timestamptz), public.save_tenancy_details_signed(uuid, jsonb, text, timestamptz) TO authenticated;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
COMMIT;
