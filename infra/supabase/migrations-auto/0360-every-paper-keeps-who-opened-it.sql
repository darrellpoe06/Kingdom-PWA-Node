-- =============================================================================
-- 0360 -- every paper keeps who opened it, and when (DR-2275)
-- =============================================================================
-- Darrell 2026-12-23: "Do we have it so that each one will be able to prove that
-- they actually read it, or at least they signed it... they had the opportunity
-- at least to read it, and that we can have that as a record every single time
-- they do it?" and "All documents...".
--
-- 0263 kept the signature, the words agreed to and the exact version. It kept
-- nothing about the reading, so "I have read it" could be ticked with no record
-- that the paper was ever opened.
--
--   1. property_document_reads: one row EVERY time a tenant or the family opens
--      a paper, signed or not: who, which exact version, when, whether they
--      reached the end, and how long it stood open.
--   2. A tenant's signature is refused until that same person has opened that
--      same version, and the signature keeps the reading it rests on.
--
-- WHAT THIS PROVES, SAID PLAINLY: that the paper was opened on that person's own
-- login, how far it was taken, and what they agreed to. No record can prove what
-- a person understood.
--
-- The rule on signing is a trigger, so running 0263 again cannot take it away.
-- Written only by the functions below. IDEMPOTENT. ADDITIVE.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.property_document_reads (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id    uuid NOT NULL REFERENCES public.property_documents(id) ON DELETE CASCADE,
  instance_id    uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  reader_user_id uuid NOT NULL,
  reader_role    text NOT NULL CHECK (reader_role IN ('tenant', 'landlord')),
  doc_version    text NOT NULL,
  opened_at      timestamptz NOT NULL DEFAULT clock_timestamp(),
  reached_end_at timestamptz,
  seconds_open   integer NOT NULL DEFAULT 0 CHECK (seconds_open >= 0),
  device_at      timestamptz
);
CREATE INDEX IF NOT EXISTS property_document_reads_doc_idx ON public.property_document_reads(document_id, opened_at);
COMMENT ON TABLE public.property_document_reads IS
  'DR-2275: one row each time a person opens a paper: the exact version, when, whether they reached the end, how long it was open. Written only by functions; nobody edits or deletes one.';
REVOKE ALL ON public.property_document_reads FROM anon, authenticated;
GRANT SELECT ON public.property_document_reads TO authenticated;
ALTER TABLE public.property_document_reads ENABLE ROW LEVEL SECURITY;
-- Your own readings; and the family sees everyone's. Not a worker, not a household member.
DROP POLICY IF EXISTS property_document_reads_read ON public.property_document_reads;
CREATE POLICY property_document_reads_read ON public.property_document_reads FOR SELECT TO authenticated
  USING (reader_user_id = auth.uid() OR coalesce(user_role_in_instance(instance_id), '') IN ('owner', 'admin', 'member'));

ALTER TABLE public.property_document_signatures ADD COLUMN IF NOT EXISTS read_id uuid REFERENCES public.property_document_reads(id);

CREATE OR REPLACE FUNCTION public.property_document_opened(p_doc uuid, p_doc_version text, p_device_at timestamptz DEFAULT NULL)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE d record; who text; made uuid;
BEGIN
  SELECT id, instance_id, tenancy_id, storage_path, archived_at INTO d FROM property_documents WHERE id = p_doc;
  IF d.id IS NOT NULL AND d.tenancy_id IS NOT NULL AND user_is_tenant(d.tenancy_id) THEN who := 'tenant';
  ELSIF d.id IS NOT NULL AND coalesce(user_role_in_instance(d.instance_id), '') IN ('owner', 'admin', 'member') THEN who := 'landlord';
  ELSE RAISE EXCEPTION 'that paper is not yours to open' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF d.archived_at IS NOT NULL THEN RAISE EXCEPTION 'that paper has been removed'; END IF;
  IF p_doc_version IS DISTINCT FROM encode(sha256(convert_to(d.storage_path, 'UTF8')), 'hex') THEN
    RAISE EXCEPTION 'the paper changed or did not load completely; open it again';
  END IF;
  INSERT INTO property_document_reads (document_id, instance_id, reader_user_id, reader_role, doc_version, device_at)
  VALUES (d.id, d.instance_id, auth.uid(), who, p_doc_version, p_device_at) RETURNING id INTO made;
  RETURN made;
END $$;
REVOKE ALL ON FUNCTION public.property_document_opened(uuid, text, timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.property_document_opened(uuid, text, timestamptz) TO authenticated;

-- How far this reading went. Only the reader's own; it only moves forward, and
-- never claims more time than the server's own clock saw pass.
CREATE OR REPLACE FUNCTION public.property_document_read_so_far(p_read uuid, p_end boolean, p_seconds integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE property_document_reads
     SET reached_end_at = CASE WHEN coalesce(p_end, false) THEN coalesce(reached_end_at, clock_timestamp()) ELSE reached_end_at END,
         seconds_open = greatest(seconds_open, least(greatest(coalesce(p_seconds, 0), 0), ceil(extract(epoch FROM clock_timestamp() - opened_at))::integer))
   WHERE id = p_read AND reader_user_id = auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'that is not your reading' USING ERRCODE = 'insufficient_privilege'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.property_document_read_so_far(uuid, boolean, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.property_document_read_so_far(uuid, boolean, integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.property_document_signature_rests_on_a_reading()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  SELECT r.id INTO NEW.read_id FROM property_document_reads r
   WHERE r.document_id = NEW.document_id AND r.reader_user_id = NEW.signer_user_id AND r.doc_version = NEW.doc_version
   ORDER BY (r.reached_end_at IS NOT NULL) DESC, r.opened_at DESC LIMIT 1;
  IF NEW.signer_role = 'tenant' AND NOT EXISTS (SELECT 1 FROM property_document_reads r WHERE r.id = NEW.read_id AND r.reached_end_at IS NOT NULL) THEN
    RAISE EXCEPTION 'open the paper and go to its end before signing it';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS property_document_signature_reading ON public.property_document_signatures;
CREATE TRIGGER property_document_signature_reading BEFORE INSERT ON public.property_document_signatures
  FOR EACH ROW EXECUTE FUNCTION public.property_document_signature_rests_on_a_reading();

SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();

NOTIFY pgrst, 'reload schema';
