-- 0356 SMOKE -- one door's town is corrected and no other (DR-2214).
-- One transaction, ROLLS BACK. PASS prints 'HOLLY HILL TOWN SMOKE: PASS'.
-- Run from the repository's root: it runs the migration on seeded doors.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at) VALUES
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000a0356', 'authenticated','authenticated','owner356@test.local','', now(), now());
INSERT INTO instances (id, slug, display_name, instance_type) VALUES
  ('00000000-0000-4000-b000-000000010356', 'town-smoke-356', 'Town Smoke', 'business');
INSERT INTO rentals (instance_id, created_by, slug, display_name, address, city, state, property_type, status)
  SELECT '00000000-0000-4000-b000-000000010356', '00000000-0000-4000-a000-0000000a0356', a, a, a, c, 'IL', 'single-family', 'vacant'
  FROM (VALUES ('1508 Holly Hill', 'Danville'), ('1508 Holly Hillside', 'Danville'), ('1513 Holly Hill Drive', 'Champaign'), ('709 Commercial St', 'Danville')) v(a, c);
\i infra/supabase/migrations-auto/0356-1508-holly-hill-is-in-champaign.sql
\i infra/supabase/migrations-auto/0356-1508-holly-hill-is-in-champaign.sql
DO $$ DECLARE v text; n int; BEGIN
  SELECT city INTO v FROM rentals WHERE slug = '1508 Holly Hill';
  IF v <> 'Champaign' THEN RAISE EXCEPTION '1508 Holly Hill still says %', v; END IF;
  SELECT count(*) INTO n FROM rentals WHERE instance_id = '00000000-0000-4000-b000-000000010356' AND city = 'Danville';
  IF n <> 2 THEN RAISE EXCEPTION 'another door changed: % of 2 still in Danville', n; END IF;
  SELECT count(*) INTO n FROM rentals WHERE slug = '1508 Holly Hill' AND notes LIKE '%Edited%Edited%';
  IF n <> 0 THEN RAISE EXCEPTION 'a second run wrote again'; END IF;
  RAISE NOTICE 'HOLLY HILL TOWN SMOKE: PASS';
END $$;
ROLLBACK;
