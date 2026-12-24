-- =============================================================================
-- 0364 -- an applicant sends their pay stubs and papers (DR-2281)
-- =============================================================================
-- Darrell 2026-12-23: "also a place to upload paystubs... etc!!!" The old Google
-- form took them; the app's own form never did (DR-2248 left them in Drive).
--
-- By the application's own id, as everything an applicant does without an account
-- (0359, 0363). At most twelve papers of five megabytes, pictures or PDF only,
-- while the application is open. The sender may see the names of what they sent
-- and nothing back. Whoever may read the application (0152) may open them; the
-- owner may remove one. A driver's license or photo ID has no place here: it is
-- shown in person (intake.js).
-- IDEMPOTENT. ADDITIVE.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.application_documents (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.rental_applications(id) ON DELETE CASCADE,
  instance_id    uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  kind           text NOT NULL CHECK (kind IN ('paystub', 'benefits', 'voucher', 'landlord-letter', 'other')),
  title          text NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
  mime_type      text NOT NULL CHECK (mime_type IN ('application/pdf', 'image/jpeg', 'image/png', 'image/webp')),
  file_data      text NOT NULL CHECK (length(file_data) <= 7000000),
  sent_at        timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX IF NOT EXISTS application_documents_app_idx ON public.application_documents(application_id, sent_at);
COMMENT ON TABLE public.application_documents IS
  'DR-2281: papers an applicant sent with their application. Written only by send_application_document; read under the application''s own rule.';
REVOKE ALL ON public.application_documents FROM anon, authenticated;
GRANT SELECT, DELETE ON public.application_documents TO authenticated;
ALTER TABLE public.application_documents ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS application_documents_read ON public.application_documents;
CREATE POLICY application_documents_read ON public.application_documents FOR SELECT TO authenticated
  USING (user_role_in_instance(instance_id) IN ('owner', 'admin', 'member')
         OR EXISTS (SELECT 1 FROM delegated_capabilities dc
                     WHERE dc.instance_id = application_documents.instance_id AND dc.grantee_user_id = auth.uid()
                       AND dc.capability = 'application.review' AND dc.setting = 'allow'));
DROP POLICY IF EXISTS application_documents_remove ON public.application_documents;
CREATE POLICY application_documents_remove ON public.application_documents FOR DELETE TO authenticated
  USING (user_role_in_instance(instance_id) IN ('owner', 'admin'));

CREATE OR REPLACE FUNCTION public.send_application_document(p_application uuid, p_kind text, p_title text, p_mime text, p_data text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a record; made uuid;
BEGIN
  -- One at a time per application, so two sends at once cannot pass the limit together.
  SELECT id, instance_id, status INTO a FROM rental_applications WHERE id = p_application AND imported_from IS NULL FOR UPDATE;
  IF a.id IS NULL OR a.status NOT IN ('submitted', 'reviewing') THEN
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
REVOKE ALL ON FUNCTION public.send_application_document(uuid, text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.send_application_document(uuid, text, text, text, text) TO anon, authenticated;

-- The names of what was sent, for the one who sent it. Never the papers.
CREATE OR REPLACE FUNCTION public.my_application_papers(p_application uuid)
RETURNS TABLE (kind text, title text, sent_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT d.kind, d.title, d.sent_at FROM application_documents d WHERE d.application_id = p_application ORDER BY d.sent_at
$$;
REVOKE ALL ON FUNCTION public.my_application_papers(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.my_application_papers(uuid) TO anon, authenticated;

SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();

NOTIFY pgrst, 'reload schema';
