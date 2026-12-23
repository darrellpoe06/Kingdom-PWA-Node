-- =============================================================================
-- 0356 -- 1508 Holly Hill is in Champaign (DR-2214)
-- =============================================================================
-- Darrell 2026-12-22, on its picture in the Properties tab: "This says Danville
-- instead of Champaign". The town was typed as Danville on 2026-08-28. The
-- geocoder never found this house there (complete-address.js), and 1513 Holly
-- Hill Drive across the street is Champaign 61821.
--
-- One door, by its own number, street and the wrong town, so a replay and any
-- other door change nothing. The map circle and nearby lines were looked up for
-- the wrong town: they are cleared, and place-doors.yml places the door again
-- after the deploy. The time is stamped so Real Estate takes the correction.
-- =============================================================================
UPDATE public.rentals
   SET city = 'Champaign', area_lat = NULL, area_lng = NULL, nearby = '[]'::jsonb, updated_at = now(),
       notes = btrim(coalesce(notes, '') || E'\n[2026-12-22] Edited — City: Danville → Champaign')
 WHERE address ~* '^\s*1508\s+(holly\s+hill|hh)\y'
   AND lower(btrim(city)) = 'danville';
