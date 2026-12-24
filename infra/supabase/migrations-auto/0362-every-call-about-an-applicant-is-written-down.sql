-- =============================================================================
-- 0362 -- every call about an applicant is written down (DR-2283)
-- =============================================================================
-- Darrell 2026-12-23: "The process should be to call the landlord, call the
-- references, and take notes about everything that they say. Ask questions,
-- specific questions about the history and how they know each other in the
-- timeline..."
--
-- And: "make sure the landlord is the landlord... verify who paid taxes at the
-- actual building... the parcel number". Looking up the tax record is kept the same
-- way, as its own row.
--
-- One row per call: who was called, who answered, what each question got, and
-- which of us called, stamped by the server. A second call is a second row, so
-- nothing anybody said is written over. Whoever may read the application (0152)
-- may read its calls and record one; the applicant and everyone else may not.
-- IDEMPOTENT. ADDITIVE.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.application_calls (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.rental_applications(id) ON DELETE CASCADE,
  instance_id    uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  contact        text NOT NULL CHECK (contact ~ '^(applicant|work|(owner|landlord|reference)-[1-4])$'),
  outcome        text NOT NULL CHECK (outcome IN ('spoke', 'no-answer', 'left-message', 'would-not-say')),
  spoke_to       text NOT NULL DEFAULT '' CHECK (length(spoke_to) <= 200),
  answers        jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(answers) = 'object' AND length(answers::text) <= 40000),
  notes          text NOT NULL DEFAULT '' CHECK (length(notes) <= 8000),
  by_user        uuid NOT NULL,
  by_name        text NOT NULL DEFAULT '',
  called_at      timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX IF NOT EXISTS application_calls_app_idx ON public.application_calls(application_id, called_at);
COMMENT ON TABLE public.application_calls IS
  'DR-2283: one row per call made about an applicant, never written over. Written only by record_application_call.';
REVOKE ALL ON public.application_calls FROM anon, authenticated;
GRANT SELECT ON public.application_calls TO authenticated;
ALTER TABLE public.application_calls ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS application_calls_read ON public.application_calls;
CREATE POLICY application_calls_read ON public.application_calls FOR SELECT TO authenticated
  USING (user_role_in_instance(instance_id) IN ('owner', 'admin', 'member')
         OR EXISTS (SELECT 1 FROM delegated_capabilities dc
                     WHERE dc.instance_id = application_calls.instance_id AND dc.grantee_user_id = auth.uid()
                       AND dc.capability = 'application.review' AND dc.setting = 'allow'));

CREATE OR REPLACE FUNCTION public.record_application_call(
  p_application uuid, p_contact text, p_outcome text, p_spoke_to text, p_answers jsonb, p_notes text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE inst uuid; made uuid; who text;
BEGIN
  SELECT a.instance_id INTO inst FROM rental_applications a WHERE a.id = p_application;
  IF inst IS NULL OR auth.uid() IS NULL OR NOT (
       coalesce(user_role_in_instance(inst) IN ('owner', 'admin', 'member'), false)
       OR EXISTS (SELECT 1 FROM delegated_capabilities dc WHERE dc.instance_id = inst AND dc.grantee_user_id = auth.uid()
                   AND dc.capability = 'application.review' AND dc.setting = 'allow')) THEN
    RAISE EXCEPTION 'that application is not yours to review' USING ERRCODE = 'insufficient_privilege';
  END IF;
  SELECT m.display_name INTO who FROM instance_members m WHERE m.instance_id = inst AND m.user_id = auth.uid() LIMIT 1;
  IF nullif(btrim(who), '') IS NULL THEN
    SELECT i.display_name INTO who FROM property_access_invites i WHERE i.instance_id = inst AND i.claimed_by = auth.uid() AND nullif(btrim(i.display_name), '') IS NOT NULL LIMIT 1;
  END IF;
  INSERT INTO application_calls (application_id, instance_id, contact, outcome, spoke_to, answers, notes, by_user, by_name)
  VALUES (p_application, inst, p_contact, p_outcome, coalesce(btrim(p_spoke_to), ''), coalesce(p_answers, '{}'::jsonb), coalesce(btrim(p_notes), ''), auth.uid(), coalesce(btrim(who), ''))
  RETURNING id INTO made;
  RETURN made;
END $$;
REVOKE ALL ON FUNCTION public.record_application_call(uuid, text, text, text, jsonb, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_application_call(uuid, text, text, text, jsonb, text) TO authenticated;

SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();

NOTIFY pgrst, 'reload schema';
