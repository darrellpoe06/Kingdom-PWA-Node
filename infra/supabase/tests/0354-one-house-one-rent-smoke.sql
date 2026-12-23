-- 0354 SMOKE -- one house has one rent (DR-2212). Needs rentals, rental_tenancies
-- and 0354. One transaction, ROLLS BACK. PASS prints 'ONE HOUSE ONE RENT SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at) VALUES
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000a0354', 'authenticated','authenticated','owner354@test.local','', now(), now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES
  ('00000000-0000-4000-b000-000000010354', 'one-rent-smoke-354', 'One Rent Smoke', 'business') ON CONFLICT (id) DO NOTHING;
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, property_type, status, monthly_rent, listed_at, listed_rent) VALUES
  ('00000000-0000-4000-c000-0000000a0354', '00000000-0000-4000-b000-000000010354', '00000000-0000-4000-a000-0000000a0354', 'DOOR-A-354', 'Listed', '1 Smoke Way', 'single-family', 'vacant', 1300, now(), 1300),
  ('00000000-0000-4000-c000-0000000b0354', '00000000-0000-4000-b000-000000010354', '00000000-0000-4000-a000-0000000a0354', 'DOOR-B-354', 'Never listed', '2 Smoke Way', 'single-family', 'vacant', 900, NULL, NULL);
DO $$
DECLARE a uuid := '00000000-0000-4000-c000-0000000a0354'; b uuid := '00000000-0000-4000-c000-0000000b0354';
        t1 uuid := '00000000-0000-4000-c000-0000000e0354'; i uuid := '00000000-0000-4000-b000-000000010354';
        u uuid := '00000000-0000-4000-a000-0000000a0354'; m numeric; l numeric;
BEGIN
  UPDATE rentals SET monthly_rent = 1400 WHERE id = a;                 -- the Real Estate save, exactly
  SELECT listed_rent INTO l FROM rentals WHERE id = a;
  IF l IS DISTINCT FROM 1400 THEN RAISE EXCEPTION 'the advertised price stayed at %', l; END IF;
  UPDATE rentals SET monthly_rent = 0 WHERE id = a;                    -- 0 is not entered
  SELECT listed_rent INTO l FROM rentals WHERE id = a;
  IF l IS DISTINCT FROM 1400 THEN RAISE EXCEPTION 'a blank rent changed the price to %', l; END IF;
  UPDATE rentals SET monthly_rent = 1500, listed_rent = 1450 WHERE id = a; -- a writer that names both
  SELECT listed_rent INTO l FROM rentals WHERE id = a;
  IF l IS DISTINCT FROM 1450 THEN RAISE EXCEPTION 'an explicit price was overruled: %', l; END IF;
  UPDATE rentals SET monthly_rent = 950 WHERE id = b;
  SELECT listed_rent INTO l FROM rentals WHERE id = b;
  IF l IS NOT NULL THEN RAISE EXCEPTION 'a door never listed gained a price: %', l; END IF;

  INSERT INTO rental_tenancies (id, instance_id, created_by, rental_ref, property_label, tenant_name, monthly_rent, status)
    VALUES (t1, i, u, 'DOOR-A-354', 'Listed', 'One', 1500, 'active');
  UPDATE rental_tenancies SET monthly_rent = 1600 WHERE id = t1;       -- the lease reaches the door and the shelf
  SELECT monthly_rent, listed_rent INTO m, l FROM rentals WHERE id = a;
  IF m IS DISTINCT FROM 1600 OR l IS DISTINCT FROM 1600 THEN RAISE EXCEPTION 'the lease rent did not reach the door: % / %', m, l; END IF;
  UPDATE rentals SET monthly_rent = 1700 WHERE id = a;                 -- the door never rewrites a lease
  SELECT monthly_rent INTO m FROM rental_tenancies WHERE id = t1;
  IF m IS DISTINCT FROM 1600 THEN RAISE EXCEPTION 'a door edit changed what a tenant owes: %', m; END IF;
  INSERT INTO rental_tenancies (instance_id, created_by, rental_ref, property_label, tenant_name, monthly_rent, status)
    VALUES (i, u, 'DOOR-A-354', 'Listed', 'Two', 700, 'active');
  UPDATE rental_tenancies SET monthly_rent = 800 WHERE id = t1;        -- let by the room
  SELECT monthly_rent INTO m FROM rentals WHERE id = a;
  IF m IS DISTINCT FROM 1700 THEN RAISE EXCEPTION 'one room''s rent became the door''s: %', m; END IF;
  RAISE NOTICE 'ONE HOUSE ONE RENT SMOKE: PASS';
END $$;
ROLLBACK;
