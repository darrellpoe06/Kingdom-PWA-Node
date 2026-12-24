-- =============================================================================
-- 0373 — The family edits its own listing (DR-2307)
-- =============================================================================
-- Darrell, 2026-12-24: "We should also be able to edit that listing ourselves...
-- our managers... a place where we can edit what it's saying, where it's saying
-- it at, almost like a website back end... with or without AI."
--
-- What a listing said was half on the row and half written into the app. Now:
--   1. rentals.listing_lines — the order, the wording and what is left off, as
--      a list of {id, text?, hide?}. NULL is our usual card, exactly as before.
--   2. listing_for_edit() / save_listing() — an owner's household or a manager
--      they invited reads and saves one listing. Only the listing's own columns
--      can be written, whatever is sent.
--   3. public_listing_lines() — what a stranger's card reads, for exactly the
--      doors public_vacancies() already shows. Nothing else becomes readable.
-- Idempotent.
-- =============================================================================
BEGIN;

CREATE OR REPLACE FUNCTION public.listing_lines_ok(p jsonb) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT p IS NULL OR (jsonb_typeof(p) = 'array' AND jsonb_array_length(p) <= 40 AND length(p::text) <= 12000
    AND NOT EXISTS (
      SELECT 1 FROM jsonb_array_elements(CASE WHEN jsonb_typeof(p) = 'array' THEN p ELSE '[]'::jsonb END) e
       WHERE jsonb_typeof(e) <> 'object'
          OR coalesce(e->>'id', '') !~ '^[a-z0-9-]{1,40}$'
          OR length(coalesce(e->>'text', '')) > 600))
$$;

ALTER TABLE public.rentals ADD COLUMN IF NOT EXISTS listing_lines jsonb;
ALTER TABLE public.rentals DROP CONSTRAINT IF EXISTS rentals_listing_lines_shape;
ALTER TABLE public.rentals ADD CONSTRAINT rentals_listing_lines_shape CHECK (public.listing_lines_ok(listing_lines));
COMMENT ON COLUMN public.rentals.listing_lines IS
  'DR-2307: this door''s public card in the family''s own order and words: [{id, text?, hide?}]. NULL = the usual card.';

CREATE OR REPLACE FUNCTION public.may_edit_listing(p_rental uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM rentals r WHERE r.id = p_rental
       AND (user_in_instance(r.instance_id)
         -- A manager, on the homes they were given; '*' is every home but our own.
         OR EXISTS (SELECT 1 FROM property_access_invites i
                     WHERE i.instance_id = r.instance_id AND i.claimed_by = auth.uid() AND NOT i.revoked AND i.role_label = 'manager'
                       AND (i.scope_ref = r.slug OR (coalesce(i.scope_ref, '*') = '*' AND NOT public.rental_is_own_home(r.status, r.property_type))))))
$$;

CREATE OR REPLACE FUNCTION public.listing_for_edit(p_rental uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
           'display_name', r.display_name, 'monthly_rent', r.monthly_rent, 'listed_note', r.listed_note,
           'building_note', r.building_note, 'utilities_included', r.utilities_included, 'listing_lines', r.listing_lines)
    FROM rentals r WHERE r.id = p_rental AND public.may_edit_listing(p_rental)
$$;

CREATE OR REPLACE FUNCTION public.save_listing(p_rental uuid, p_patch jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  k text;
  line text;
BEGIN
  IF NOT public.may_edit_listing(p_rental) THEN
    RAISE EXCEPTION 'only the family or a manager they invited can change this listing' USING ERRCODE = 'insufficient_privilege';
  END IF;
  FOR k IN SELECT jsonb_object_keys(p_patch) LOOP
    IF k NOT IN ('display_name', 'monthly_rent', 'listed_note', 'building_note', 'utilities_included', 'listing_lines') THEN
      RAISE EXCEPTION 'save_listing: % is not part of a listing', k USING ERRCODE = 'check_violation';
    END IF;
  END LOOP;
  IF p_patch ? 'display_name' AND btrim(coalesce(p_patch->>'display_name', '')) = '' THEN
    RAISE EXCEPTION 'a listing needs a name' USING ERRCODE = 'check_violation';
  END IF;
  IF p_patch ? 'monthly_rent' AND coalesce((p_patch->>'monthly_rent')::numeric, 0) <= 0 THEN
    RAISE EXCEPTION 'the rent is a number above zero' USING ERRCODE = 'check_violation';
  END IF;
  line := format('[%s] Edited — the listing (%s)', to_char(now(), 'YYYY-MM-DD'),
                 (SELECT string_agg(x, ', ' ORDER BY x) FROM jsonb_object_keys(p_patch) x));
  UPDATE rentals r SET
    display_name       = CASE WHEN p_patch ? 'display_name' THEN btrim(p_patch->>'display_name') ELSE r.display_name END,
    monthly_rent       = CASE WHEN p_patch ? 'monthly_rent' THEN (p_patch->>'monthly_rent')::numeric ELSE r.monthly_rent END,
    listed_note        = CASE WHEN p_patch ? 'listed_note' THEN nullif(btrim(p_patch->>'listed_note'), '') ELSE r.listed_note END,
    building_note      = CASE WHEN p_patch ? 'building_note' THEN nullif(btrim(p_patch->>'building_note'), '') ELSE r.building_note END,
    utilities_included = CASE WHEN p_patch ? 'utilities_included' THEN (p_patch->>'utilities_included')::boolean ELSE r.utilities_included END,
    listing_lines      = CASE WHEN p_patch ? 'listing_lines' THEN nullif(p_patch->'listing_lines', 'null'::jsonb) ELSE r.listing_lines END,
    notes              = CASE WHEN rtrim(coalesce(r.notes, '')) LIKE '%' || line THEN r.notes
                              ELSE btrim(rtrim(coalesce(r.notes, '')) || E'\n' || line, E'\n') END
  WHERE r.id = p_rental;
  RETURN public.listing_for_edit(p_rental);
END $$;

CREATE OR REPLACE FUNCTION public.public_listing_lines() RETURNS TABLE (id uuid, lines jsonb)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT r.id, r.listing_lines FROM public.public_vacancies() v JOIN rentals r ON r.id = v.id
   WHERE r.listing_lines IS NOT NULL
$$;

REVOKE ALL ON FUNCTION public.may_edit_listing(uuid), public.listing_for_edit(uuid), public.save_listing(uuid, jsonb), public.public_listing_lines() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.listing_for_edit(uuid), public.save_listing(uuid, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.public_listing_lines() TO anon, authenticated;

NOTIFY pgrst, 'reload schema';
COMMIT;
