-- =============================================================================
-- 0354 -- one house has one rent, whichever tab it is typed in (DR-2212)
-- =============================================================================
-- Darrell 2026-12-22, 1508 Holly Hill: "Properties tab and Real Estate tabs...
-- should be connected... when the rental amount changes on either it does not
-- change the other... it should".
--
-- MEASURED IN THE CODE. rentals carries two figures: monthly_rent, which both
-- editors write, and listed_rent, copied from it when a door is first
-- advertised. public_vacancies() shows listed_rent first (0152 .. 0288). The
-- Properties form carries an edit onto it (DR-1239); the Real Estate form does
-- not, so the shelf kept the old price. A rule every writer must remember is
-- held here instead, once.
--
-- 1. A new monthly_rent carries the advertised price with it, on a door that
--    has ever been listed. A writer that sets listed_rent itself is obeyed. A
--    0 is "not entered" in this app (DR-2177) and never blanks a price.
-- 2. A rent changed on a home's ONE active lease becomes the door's rent. A
--    door with several active leases is let by the room, and no one room's rent
--    is the door's. The other way is NOT carried: a figure typed on the door
--    never changes what a lease says a tenant owes.
-- 3. Doors whose two figures already differ take the editable one.
-- Idempotent. Adds no column, grants nothing.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.rentals_listed_rent_follows()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.monthly_rent IS DISTINCT FROM OLD.monthly_rent
     AND NEW.listed_rent IS NOT DISTINCT FROM OLD.listed_rent
     AND coalesce(NEW.monthly_rent, 0) > 0
     AND (NEW.listed_at IS NOT NULL OR NEW.listed_rent IS NOT NULL) THEN
    NEW.listed_rent := NEW.monthly_rent;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS rentals_listed_rent_follows ON public.rentals;
CREATE TRIGGER rentals_listed_rent_follows
  BEFORE UPDATE ON public.rentals
  FOR EACH ROW EXECUTE FUNCTION public.rentals_listed_rent_follows();

-- SECURITY DEFINER: whoever may set the rent on the lease has set the rent. It
-- writes one figure on the one door that lease names, in that lease's instance.
CREATE OR REPLACE FUNCTION public.tenancy_rent_reaches_the_door()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.monthly_rent IS DISTINCT FROM OLD.monthly_rent
     AND coalesce(NEW.monthly_rent, 0) > 0
     AND NEW.status = 'active'
     AND NOT EXISTS (
       SELECT 1 FROM public.rental_tenancies t
        WHERE t.instance_id = NEW.instance_id AND t.rental_ref = NEW.rental_ref
          AND t.status = 'active' AND t.id <> NEW.id
     ) THEN
    UPDATE public.rentals r
       SET monthly_rent = NEW.monthly_rent, updated_at = now()
     WHERE r.instance_id = NEW.instance_id AND r.slug = NEW.rental_ref
       AND r.monthly_rent IS DISTINCT FROM NEW.monthly_rent;
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.tenancy_rent_reaches_the_door() FROM PUBLIC;

DROP TRIGGER IF EXISTS tenancy_rent_reaches_the_door ON public.rental_tenancies;
CREATE TRIGGER tenancy_rent_reaches_the_door
  AFTER UPDATE ON public.rental_tenancies
  FOR EACH ROW EXECUTE FUNCTION public.tenancy_rent_reaches_the_door();

UPDATE public.rentals
   SET listed_rent = monthly_rent
 WHERE listed_rent IS NOT NULL
   AND coalesce(monthly_rent, 0) > 0
   AND listed_rent IS DISTINCT FROM monthly_rent;
