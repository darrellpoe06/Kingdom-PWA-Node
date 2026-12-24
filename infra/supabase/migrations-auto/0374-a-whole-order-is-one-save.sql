-- 0374 — A whole order of pictures is one save (DR-2308).
-- Darrell, 2026-12-24: "Why does it take so long to move a listing picture in
-- the order you want?" Each move was a write per picture and a page reload per
-- write. This writes one home's order in one statement. SECURITY INVOKER: who may
-- arrange a home's pictures is decided by the rules already on property_photos.
BEGIN;
CREATE OR REPLACE FUNCTION public.arrange_photos(p_rental uuid, p_ids uuid[], p_start integer DEFAULT 10) RETURNS integer
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE n integer;
BEGIN
  IF coalesce(array_length(p_ids, 1), 0) NOT BETWEEN 1 AND 2000 THEN
    RAISE EXCEPTION 'arrange_photos: between 1 and 2000 pictures' USING ERRCODE = 'check_violation';
  END IF;
  UPDATE property_photos p SET sort_order = p_start + (o.n::integer - 1) * 10
    FROM unnest(p_ids) WITH ORDINALITY AS o(id, n)
   WHERE p.id = o.id AND p.rental_ref = p_rental;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.arrange_photos(uuid, uuid[], integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.arrange_photos(uuid, uuid[], integer) TO authenticated;
NOTIFY pgrst, 'reload schema';
COMMIT;
