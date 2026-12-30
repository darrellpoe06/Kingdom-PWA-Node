-- =============================================================================
-- 0371 -- our own lease has a place to live (DR-2305)
-- =============================================================================
-- Darrell 2026-12-24: "I'm assuming there's a place for us to actually add all
-- the things... so we can edit whatever... look at the DRs, the ways... make
-- sure it works properly."
--
-- MEASURED: since 2026-08-28 the lease's own file said a landlord's edited lease
-- was "stored per instance (0157)". 0157 is the order of the doors. No table,
-- no save and no load ever existed, so every lease printed the default.
--
-- The papers table already carries who may read a paper, its day and its
-- history, so the lease is one more paper in it: kind 'house-lease', belonging
-- to the business and not to one home. Every save is a new row and the newest
-- one is in force, so the older ones are the record. A manager may read it, so
-- a manager's lease is the same lease; only the family writes it. A tenant and
-- a worker never read it. IDEMPOTENT.
-- =============================================================================
ALTER TABLE public.property_documents DROP CONSTRAINT IF EXISTS property_documents_kind_check;
ALTER TABLE public.property_documents ADD CONSTRAINT property_documents_kind_check
  CHECK (kind IN ('lease','addendum','rules','notice','receipt','inspection','insurance','w9','invoice','permit','correspondence','id-verification','other','house-lease'));
ALTER TABLE public.property_documents DROP CONSTRAINT IF EXISTS property_documents_has_an_anchor;
ALTER TABLE public.property_documents ADD CONSTRAINT property_documents_has_an_anchor
  CHECK ((kind = 'house-lease' AND rental_ref IS NULL AND tenancy_id IS NULL) OR (kind <> 'house-lease' AND (rental_ref IS NOT NULL OR tenancy_id IS NOT NULL)));

/* A manager of this business, today. Asked with the table's own rights, so the answer does not depend on how he signs in. */
CREATE OR REPLACE FUNCTION public.user_manages_properties(p_instance uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (SELECT 1 FROM property_access_invites i
          WHERE i.instance_id = p_instance AND i.claimed_by = auth.uid() AND NOT i.revoked AND i.role_label = 'manager')
$$;
REVOKE ALL ON FUNCTION public.user_manages_properties(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.user_manages_properties(uuid) TO authenticated;

DROP POLICY IF EXISTS property_documents_house_lease_read ON public.property_documents;
CREATE POLICY property_documents_house_lease_read ON public.property_documents FOR SELECT TO authenticated
  USING (kind = 'house-lease' AND public.user_manages_properties(instance_id));
CREATE INDEX IF NOT EXISTS property_documents_house_lease_idx ON public.property_documents(instance_id, uploaded_at DESC) WHERE kind = 'house-lease';
NOTIFY pgrst, 'reload schema';
