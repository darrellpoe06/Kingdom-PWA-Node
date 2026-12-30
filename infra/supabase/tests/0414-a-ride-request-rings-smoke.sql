-- 0414 smoke: a ride request rings whoever runs the bus, once, and a newcomer can ask. One transaction; ROLLS BACK.
-- a is the office, b the coordinator, c a driver, d a member who rides, 9 is signed in and not in the church.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0414')::uuid, 'authenticated', 'authenticated', k || '0414@test.local', '', now(), now(), now()
  FROM unnest(ARRAY['a', 'b', 'c', 'd', '9']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010414', 'smoke-0414', 'Ride Smoke Church', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name)
SELECT '00000000-0000-4000-b000-000000010414', ('00000000-0000-4000-a000-0000000' || k || '0414')::uuid, r, 'Person ' || k
  FROM (VALUES ('a', 'owner'), ('b', 'member'), ('c', 'member'), ('d', 'member')) v(k, r);

CREATE OR REPLACE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  IF k = '' THEN PERFORM set_config('role', 'postgres', true); RETURN; END IF;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0414', 'role', 'authenticated')::text, true);
  PERFORM set_config('request.jwt.claim.sub', '00000000-0000-4000-a000-0000000' || k || '0414', true);
  PERFORM set_config('role', 'authenticated', true);
END $$;
CREATE OR REPLACE FUNCTION pg_temp.ok(yes boolean, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF yes IS NOT TRUE THEN RAISE EXCEPTION '0414: %', what; END IF; END $$;
-- Who rings, in letters: 'bus:b' is the coordinator.
CREATE OR REPLACE FUNCTION pg_temp.rings() RETURNS text LANGUAGE sql AS $$
  SELECT coalesce(string_agg(x, ' ' ORDER BY x), '') FROM (
    SELECT r.side || ':' || (SELECT string_agg(substr(u::text, 32, 1), '' ORDER BY u) FROM unnest(r.user_ids) u) AS x
      FROM bus_to_ring('00000000-0000-4000-b000-000000010414') r) q $$;

DO $$
DECLARE i uuid := '00000000-0000-4000-b000-000000010414'; ride uuid; r jsonb; no boolean := false;
  ask jsonb := '{"rider_name":"New Person","rider_phone":"1","pickup_address":"1 Main","service_date":"2026-12-30","passengers":"2"}';
BEGIN
  PERFORM pg_temp.ok(pg_temp.rings() = '', 'nothing was asked and somebody rings');
  PERFORM pg_temp.be('d');
  INSERT INTO bus_ride_requests (instance_id, requested_by, rider_name, rider_phone, pickup_address) VALUES (i, auth.uid(), 'Rider', '1', '1 Main') RETURNING id INTO ride;
  BEGIN PERFORM * FROM bus_to_ring(i); EXCEPTION WHEN insufficient_privilege THEN no := true; END;
  PERFORM pg_temp.ok(no, 'a member can ask who runs the bus');
  PERFORM pg_temp.be('');
  PERFORM pg_temp.ok(pg_temp.rings() = 'bus:a', 'with nobody seated the office hears: ' || pg_temp.rings());

  INSERT INTO bus_drivers (instance_id, user_id, display_name, driver_role) VALUES
    (i, '00000000-0000-4000-a000-0000000b0414', 'Deacon', 'coordinator'), (i, '00000000-0000-4000-a000-0000000c0414', 'Driver', 'driver');
  PERFORM pg_temp.ok(pg_temp.rings() = 'bus:b', 'the coordinator hears, not the driver or the office: ' || pg_temp.rings());
  INSERT INTO arrival_choices (user_id, rings) VALUES ('00000000-0000-4000-a000-0000000b0414', '{"people": false}') ON CONFLICT (user_id) DO UPDATE SET rings = excluded.rings;
  PERFORM pg_temp.ok(pg_temp.rings() = '', 'his own choice of quiet is kept');
  UPDATE arrival_choices SET rings = '{}' WHERE user_id = '00000000-0000-4000-a000-0000000b0414';
  INSERT INTO push_sends (instance_id, topic, dedupe_key, title) VALUES (i, 'message', 'ride:' || ride, 'x');
  PERFORM pg_temp.ok(pg_temp.rings() = '', 'one ride rings once');

  -- He sets the pickup: the rider hears.
  PERFORM pg_temp.be('b');
  UPDATE bus_ride_requests SET status = 'scheduled', updated_by = auth.uid() WHERE id = ride;
  PERFORM pg_temp.be('');
  PERFORM pg_temp.ok(pg_temp.rings() = 'rider:d', 'the rider hears it moved: ' || pg_temp.rings());

  -- Somebody new asks, and is nothing more than a rider for it.
  PERFORM pg_temp.be('9');
  r := ask_for_a_ride(ask, 'smoke-0414');
  PERFORM pg_temp.ok((r ->> 'saved')::boolean AND (SELECT count(*) = 1 FROM bus_ride_requests), 'a newcomer asks and reads only their own: ' || r::text);
  PERFORM pg_temp.ok(NOT EXISTS (SELECT 1 FROM bus_drivers) AND NOT coalesce(user_in_instance(i), false), 'asking opened the church');
  PERFORM pg_temp.ok(ask_for_a_ride('{"rider_name":"x"}', 'smoke-0414') ->> 'skipped' = 'incomplete', 'half a request is taken');
  PERFORM ask_for_a_ride(ask, 'smoke-0414'); PERFORM ask_for_a_ride(ask, 'smoke-0414');
  PERFORM pg_temp.ok(ask_for_a_ride(ask, 'smoke-0414') ->> 'skipped' = 'enough-today', 'four in a day');
  PERFORM pg_temp.be('');
  PERFORM pg_temp.ok(pg_temp.rings() = 'bus:b bus:b bus:b rider:d', 'the coordinator hears each of them: ' || pg_temp.rings());
END $$;
SELECT '0414 A RIDE RINGS SMOKE: PASS' AS result;
ROLLBACK;
