-- =============================================================================
-- 0482 -- a home for rent says pending while somebody approved is getting the money together (DR-2620)
-- =============================================================================
-- Darrell, 2026-12-31: "say pending for one of the apartments if there is someone we have approved and we're waiting on first month rent
-- and deposit... not necessarily a name, of course, just pending, so that people who would want to try to get it in sooner than them will
-- be motivated".
--   The ids of homes on the public shelf with somebody on the waiting list (0460), and nothing else: not who, how many, or what day.
--   A home already given to somebody is not pending; a home not on the shelf is not named. Reads public_vacancies() (0288) as it stands.
-- IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
CREATE OR REPLACE FUNCTION public.public_pending_homes() RETURNS TABLE (id uuid) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT v.id FROM public_vacancies() v
   WHERE EXISTS (SELECT 1 FROM rental_applications a WHERE a.rental_id = v.id AND a.status = 'waitlisted' AND a.imported_from IS NULL AND NOT home_has_gone(a.id))
$$;
REVOKE ALL ON FUNCTION public.public_pending_homes() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_pending_homes() TO anon, authenticated;
COMMIT;
NOTIFY pgrst, 'reload schema';
