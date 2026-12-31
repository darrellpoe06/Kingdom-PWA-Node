-- 0478 SMOKE (DR-2609). One transaction, ROLLS BACK. PASS prints 'EVERYBODY KNOWS SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0478')::uuid, 'authenticated', 'authenticated', k || '478@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000000478', 'know-478', 'K', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT '00000000-0000-4000-b000-000000000478', ('00000000-0000-4000-a000-0000000' || k || '0478')::uuid, r, n FROM (VALUES ('a', 'owner', 'Office Ann'), ('b', 'member', 'Coordinator Bo'), ('c', 'member', 'Cam Reed')) v(k, r, n);
INSERT INTO ministry_members (id, instance_id, ministry, user_id, display_name, job) VALUES ('00000000-0000-4000-c000-000000478001', '00000000-0000-4000-b000-000000000478', 'security', '00000000-0000-4000-a000-0000000c0478', 'Cam Reed', 'member');
INSERT INTO bus_drivers (id, instance_id, user_id, display_name, driver_role) VALUES ('00000000-0000-4000-c000-000000478002', '00000000-0000-4000-b000-000000000478', '00000000-0000-4000-a000-0000000c0478', 'Cam Reed', 'driver'),
  ('00000000-0000-4000-c000-000000478003', '00000000-0000-4000-b000-000000000478', '00000000-0000-4000-a000-0000000b0478', 'Coordinator Bo', 'coordinator');
INSERT INTO choir_members (instance_id, user_id, display_name, choir_role) VALUES ('00000000-0000-4000-b000-000000000478', '00000000-0000-4000-a000-0000000c0478', 'Cam Reed', 'member');
CREATE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE sql AS $$ SELECT set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0478', 'role', 'authenticated')::text, true) $$;
CREATE FUNCTION pg_temp.must(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION '0478: %', what; END IF; END $$;
CREATE TEMP TABLE k (what text PRIMARY KEY, id uuid); GRANT ALL ON k TO authenticated;
SET LOCAL ROLE authenticated;
DO $$ DECLARE inst uuid := '00000000-0000-4000-b000-000000000478'; day date := (now() AT TIME ZONE 'America/Chicago')::date + 3; cam uuid := '00000000-0000-4000-c000-000000478001'; drv uuid := '00000000-0000-4000-c000-000000478002'; g uuid; r jsonb; BEGIN
  PERFORM pg_temp.be('a');
  PERFORM shift_make(inst, 'security', day, '10:00', '12:00', 'Front door', 1, 3);
  INSERT INTO k SELECT 'shift', (x ->> 'id')::uuid FROM jsonb_array_elements(serving_board(inst, day, day)) x;
  PERFORM shift_put((SELECT id FROM k WHERE what = 'shift'), cam, false);
  PERFORM pg_temp.be('b');
  r := serving_elsewhere(inst, 'bus', drv, day, '09:45', '13:30', NULL);
  PERFORM pg_temp.must(jsonb_array_length(r) = 1 AND r -> 0 ->> 'ministry' = 'security', 'the bus coordinator is told the driver is on security: ' || r::text);
  PERFORM pg_temp.must(serving_elsewhere(inst, 'bus', drv, day, '07:00', '10:00', NULL) = '[]' AND serving_elsewhere(inst, 'security', cam, day, '10:00', '11:00', NULL) IS NULL, 'done before ten is free, and he asks about no other team');
  PERFORM pg_temp.be('c');
  INSERT INTO choir_absences (instance_id, user_id, member_name, start_date, end_date, reason, created_by) VALUES (inst, auth.uid(), 'Cam Reed', day + 7, day + 7, 'Something private', auth.uid());
  PERFORM pg_temp.must(serving_elsewhere(inst, 'bus', drv, day, '09:45', '13:30', NULL) IS NULL, 'a driver asks about nobody');
  g := clothes_offer(inst, '{"what":"Coat","how":"picked_up"}'); INSERT INTO k VALUES ('gift', g);
  PERFORM pg_temp.must(NOT clothes_pickup(g, day, '14:00'), 'a giver sets no pickup');
  PERFORM pg_temp.be('b');
  r := serving_elsewhere(inst, 'bus', drv, day + 7, '16:00', '17:00', NULL);
  PERFORM pg_temp.must(jsonb_array_length(r) = 1 AND (r -> 0 ->> 'away')::boolean AND r::text NOT LIKE '%private%', 'a day away is said, and never why: ' || r::text);
  PERFORM pg_temp.be('a');
  PERFORM pg_temp.must(clothes_pickup(g, day, '14:00') AND NOT clothes_pickup(g, day, 'later'), 'whoever runs the ministry sets it');
  PERFORM pg_temp.must(clothes_gifts(inst) -> 0 ->> 'pickup_at' IS NOT NULL, 'and sees it');
  PERFORM pg_temp.must(shift_drop((SELECT id FROM k WHERE what = 'shift'), true) = 3 AND shift_drop((SELECT id FROM k WHERE what = 'shift'), true) = 0, 'three weeks are called off, once');
  PERFORM pg_temp.must(serving_board(inst, day, day) = '[]', 'and are off the board');
  PERFORM pg_temp.must(shift_put((SELECT id FROM k WHERE what = 'shift'), cam, true) ->> 'why' = 'gone', 'nobody is put on a time that was called off');
  PERFORM pg_temp.be('c');
  PERFORM pg_temp.must(clothes_i_gave(inst) -> 0 ->> 'pickup_at' IS NOT NULL, 'and the giver sees it');
END $$;
RESET ROLE;
DO $$ DECLARE cam uuid := '00000000-0000-4000-a000-0000000c0478'; BEGIN
  PERFORM pg_temp.must((SELECT count(*) = 1 AND bool_and(side = 'serveoff' AND user_ids = ARRAY[cam]) FROM serve_to_ring((SELECT id FROM k WHERE what = 'shift'))), 'whoever was on it is told once');
  PERFORM pg_temp.must((SELECT count(*) = 1 AND bool_and(side = 'clothespickup' AND user_ids = ARRAY[cam]) FROM clothes_to_ring((SELECT id FROM k WHERE what = 'gift')) WHERE side <> 'clothes'), 'and the giver is told when we are coming');
END $$;
SELECT 'EVERYBODY KNOWS SMOKE: PASS' AS result;
ROLLBACK;
