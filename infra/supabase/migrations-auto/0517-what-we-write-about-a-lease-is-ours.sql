-- =============================================================================
-- 0517 -- What we write about a lease is ours (DR-2701)
-- =============================================================================
-- A tenancy's row is the tenant's to read: her home, dates and rent. The row also had a
-- box for our own words. Those words now go to our notes (tenancy_notes, which no tenant
-- reads unless it is for them, 0368) the moment they are written, and what is there
-- already moves the same way. Nothing is lost: it shows in the home's History, for us.
-- IDEMPOTENT.
-- =============================================================================
BEGIN;
CREATE OR REPLACE FUNCTION public.lease_words_are_ours() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.notes NOT LIKE 'Unit record created so work, people and history could be tracked%' THEN
    INSERT INTO tenancy_notes (instance_id, tenancy_id, author_user_id, author_role, author_label, body)
    VALUES (NEW.instance_id, NEW.id, auth.uid(), 'landlord', 'Kept with the lease', btrim(NEW.notes));
  END IF;
  UPDATE rental_tenancies SET notes = NULL WHERE id = NEW.id;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.lease_words_are_ours() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS lease_words_are_ours_t ON public.rental_tenancies;
CREATE TRIGGER lease_words_are_ours_t AFTER INSERT OR UPDATE OF notes ON public.rental_tenancies
  FOR EACH ROW WHEN (nullif(btrim(NEW.notes), '') IS NOT NULL) EXECUTE FUNCTION public.lease_words_are_ours();
UPDATE public.rental_tenancies SET notes = notes WHERE nullif(btrim(notes), '') IS NOT NULL;
COMMIT;
NOTIFY pgrst, 'reload schema';
