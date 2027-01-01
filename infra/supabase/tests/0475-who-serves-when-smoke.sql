-- 0475 SMOKE (DR-2606). One transaction, ROLLS BACK. PASS prints 'WHO SERVES WHEN SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0475')::uuid, 'authenticated', 'authenticated', k || '475@test.local', '', now(), now()
    FROM unnest(ARRAY['a', 'b', 'c', 'd']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000000475', 'serve-475', 'S', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT '00000000-0000-4000-b000-000000000475', ('00000000-0000-4000-a000-0000000' || k || '0475')::uuid, r, n
  FROM (VALUES ('a', 'owner', 'Office Ann'), ('b', 'member', 'Lead Bo'), ('c', 'member', 'Cam Reed')) v(k, r, n);
INSERT INTO ministry_members (id, instance_id, ministry, user_id, display_name, job) VALUES
  ('00000000-0000-4000-c000-000000475001', '00000000-0000-4000-b000-000000000475', 'security', '00000000-0000-4000-a000-0000000b0475', 'Lead Bo', 'leader'),
  ('00000000-0000-4000-c000-000000475002', '00000000-0000-4000-b000-000000000475', 'security', '00000000-0000-4000-a000-0000000c0475', 'Cam Reed', 'member'),
  ('00000000-0000-4000-c000-000000475003', '00000000-0000-4000-b000-000000000475', 'security', NULL, 'No Account', 'member'),
  ('00000000-0000-4000-c000-000000475004', '00000000-0000-4000-b000-000000000475', 'children', '00000000-0000-4000-a000-0000000c0475', 'Cam Reed', 'member');
INSERT INTO bus_drivers (id, instance_id, user_id, display_name, driver_role) VALUES ('00000000-0000-4000-c000-000000475005', '00000000-0000-4000-b000-000000000475', '00000000-0000-4000-a000-0000000c0475', 'Cam Reed', 'driver');
INSERT INTO bus_schedule (instance_id, service_date, driver_id, driver_name, route_name, arrive_time, end_time) VALUES ('00000000-0000-4000-b000-000000000475', '2027-01-10', '00000000-0000-4000-c000-000000475005', 'Cam Reed', 'North', '09:00', '10:30');
CREATE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE sql AS $$ SELECT set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0475', 'role', 'authenticated')::text, true) $$;
CREATE FUNCTION pg_temp.must(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION '0475: %', what; END IF; END $$;
CREATE FUNCTION pg_temp.shift(w text) RETURNS jsonb LANGUAGE sql AS $$ SELECT x FROM jsonb_array_elements(serving_board('00000000-0000-4000-b000-000000000475', '2027-01-10', '2027-01-10')) x WHERE x ->> 'what' = w $$;
SET LOCAL ROLE authenticated;
DO $$ DECLARE inst uuid := '00000000-0000-4000-b000-000000000475'; cam uuid := '00000000-0000-4000-c000-000000475002'; r jsonb; row_ uuid; BEGIN
  PERFORM pg_temp.be('b');
  PERFORM pg_temp.must(shift_make(inst, 'security', '2027-01-10', '10:00', '11:00', 'Early door', 1, 1) = 1, 'a leader makes a time for their team');
  PERFORM pg_temp.must(shift_make(inst, 'security', '2027-01-10', '10:30', '13:00', 'Front door', 1, 3) = 3, 'and for three weeks at once');
  PERFORM pg_temp.must(shift_make(inst, 'security', '2027-01-10', '22:30', '00:30', 'Watch night', 1, 1) = 1, 'and past midnight');
  BEGIN PERFORM shift_make(inst, 'children', '2027-01-10', '10:00', '11:00', 'Nursery', 1, 1); RAISE EXCEPTION '0475: a leader planned another team'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  r := shift_put((pg_temp.shift('Early door') ->> 'id')::uuid, cam, false);
  PERFORM pg_temp.must(r -> 'clash' -> 0 ->> 'ministry' = 'bus' AND jsonb_array_length(r -> 'clash') = 1, 'driving until 10:30 is in the way of 10:00: ' || r::text);
  PERFORM pg_temp.must(jsonb_array_length(pg_temp.shift('Early door') -> 'people') = 0, 'and nobody is put on through a clash by itself');
  PERFORM pg_temp.must(shift_put((pg_temp.shift('Front door') ->> 'id')::uuid, cam, false) = '{"ok": true}', 'and done driving at 10:30 is free at 10:30');
  PERFORM pg_temp.must(shift_put((pg_temp.shift('Early door') ->> 'id')::uuid, cam, true) = '{"ok": true}', 'whoever leads may still do it');
  PERFORM pg_temp.must(shift_put((pg_temp.shift('Watch night') ->> 'id')::uuid, '00000000-0000-4000-c000-000000475003', false) = '{"ok": true}', 'somebody with no account is written in by name');
  PERFORM pg_temp.must(pg_temp.shift('Watch night') -> 'people' -> 0 ->> 'name' = 'No Account', 'and shows by name');
  PERFORM pg_temp.must(shift_put((pg_temp.shift('Front door') ->> 'id')::uuid, '00000000-0000-4000-c000-000000475004', false) ->> 'why' = 'not-on-the-team', 'a row from another team is not this team''s');
  PERFORM pg_temp.be('c');
  PERFORM pg_temp.must((pg_temp.shift('Front door') -> 'people' -> 0 ->> 'me')::boolean AND pg_temp.shift('Front door') -> 'people' -> 0 ->> 'answer' = 'asked' AND NOT (pg_temp.shift('Front door') ->> 'runs')::boolean, 'Cam sees she was asked');
  PERFORM pg_temp.must(pg_temp.shift('Driving North') ->> 'from' = 'bus', 'and sees her bus run on the same day');
  row_ := (pg_temp.shift('Front door') -> 'people' -> 0 ->> 'id')::uuid;
  PERFORM pg_temp.must(shift_answer(row_, 'yes') AND pg_temp.shift('Front door') -> 'people' -> 0 ->> 'answer' = 'yes', 'and answers for herself');
  PERFORM pg_temp.must(shift_put((pg_temp.shift('Watch night') ->> 'id')::uuid, NULL, false) ->> 'why' = 'full', 'a full time is full');
  PERFORM pg_temp.must(shift_put((pg_temp.shift('Watch night') ->> 'id')::uuid, cam, false) ->> 'why' = 'not-yours', 'and somebody who only serves puts nobody else on');
  PERFORM pg_temp.must(shift_drop((pg_temp.shift('Front door') ->> 'id')::uuid, true) = 0, 'nor takes a time away');
  PERFORM pg_temp.be('d');
  PERFORM pg_temp.must(serving_board(inst, '2027-01-10', '2027-01-10') IS NULL AND NOT shift_answer(row_, 'no'), 'a stranger to the church sees nothing and answers for nobody');
  PERFORM pg_temp.be('b');
  PERFORM pg_temp.must(shift_drop((pg_temp.shift('Front door') ->> 'id')::uuid, true) = 3, 'the leader takes all three weeks away');
  BEGIN PERFORM 1 FROM church_shift_people; RAISE EXCEPTION '0475: the list was read by hand'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SELECT 'WHO SERVES WHEN SMOKE: PASS' AS result;
ROLLBACK;
