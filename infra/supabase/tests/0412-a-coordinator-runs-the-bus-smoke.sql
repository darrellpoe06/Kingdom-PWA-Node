-- 0412 smoke: a coordinator runs the bus ministry and nothing else. One transaction; ROLLS BACK.
-- A is the church's office. B becomes coordinator by phone. C drives. D is a rider. E holds the right by its box. 9 is a stranger.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0412')::uuid, 'authenticated', 'authenticated', e, '', now(), jsonb_build_object('name', 'Typed ' || k), now(), now()
  FROM (VALUES ('a','a0412@test.local'), ('b','12175550412@phone.poetech.us'), ('c','c0412@test.local'), ('d','d0412@test.local'), ('e','e0412@test.local'), ('9','90412@test.local')) v(k, e);
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010412', 'smoke-0412', 'Bus Smoke Church', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name)
SELECT '00000000-0000-4000-b000-000000010412', ('00000000-0000-4000-a000-0000000' || k || '0412')::uuid, r, 'Person ' || k FROM (VALUES ('a','owner'), ('d','member'), ('e','member')) v(k, r);

CREATE OR REPLACE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  IF k = 'anon' THEN PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true); PERFORM set_config('role', 'anon', true); RETURN; END IF;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0412', 'role', 'authenticated')::text, true);
  PERFORM set_config('request.jwt.claim.sub', '00000000-0000-4000-a000-0000000' || k || '0412', true);
  PERFORM set_config('role', 'authenticated', true);
END $$;
CREATE OR REPLACE FUNCTION pg_temp.ok(yes boolean, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF yes IS NOT TRUE THEN RAISE EXCEPTION '0412: %', what; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.refused(q text) RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE n int;
BEGIN EXECUTE q; GET DIAGNOSTICS n = ROW_COUNT; RETURN n = 0;
EXCEPTION WHEN insufficient_privilege OR check_violation THEN RETURN true; END $$;

DO $$
DECLARE i uuid := '00000000-0000-4000-b000-000000010412'; b uuid := '00000000-0000-4000-a000-0000000b0412'; c uuid := '00000000-0000-4000-a000-0000000c0412';
  dea uuid; drv uuid; ride uuid; r jsonb; other uuid;
BEGIN
  PERFORM pg_temp.be('d');
  INSERT INTO bus_ride_requests (instance_id, requested_by, rider_name, rider_phone, pickup_address) VALUES (i, auth.uid(), 'Rider', '1', '1 Main') RETURNING id INTO ride;
  PERFORM pg_temp.ok(NOT user_runs_bus(i) AND pg_temp.refused(format('INSERT INTO bus_routes (instance_id, name) VALUES (%L, ''x'')', i)), 'a rider changes the routes');

  -- The office types his number. Nothing opens until it looks at who that is and says yes.
  PERFORM pg_temp.be('a');
  INSERT INTO bus_drivers (instance_id, display_name, phone, driver_role) VALUES (i, 'Deacon', '(217) 555-0412', 'coordinator') RETURNING id INTO dea;
  r := bus_connect(dea);
  PERFORM pg_temp.ok(r ->> 'found' = b::text AND r ->> 'name' = 'Typed b', 'it says who it found: ' || r::text);
  PERFORM pg_temp.be('b');
  PERFORM pg_temp.ok(NOT user_runs_bus(i) AND NOT EXISTS (SELECT 1 FROM bus_ride_requests), 'a number alone opens it');
  PERFORM pg_temp.ok(bus_connect(dea, b) ->> 'reason' = 'not-yours', 'he connects himself');
  PERFORM pg_temp.be('a');
  PERFORM pg_temp.ok(bus_connect(dea, c) ->> 'found' IS NOT NULL, 'a yes to somebody else connects');
  PERFORM pg_temp.ok((bus_connect(dea, b) ->> 'connected')::boolean, 'yes connects him');
  PERFORM pg_temp.ok((SELECT role = 'member' FROM instance_members WHERE instance_id = i AND user_id = b), 'he is a member, not an admin');

  -- He runs all of it.
  PERFORM pg_temp.be('b');
  PERFORM pg_temp.ok(user_runs_bus(i) AND NOT church_office(i), 'he runs the bus and is not the office');
  INSERT INTO bus_routes (instance_id, name) VALUES (i, 'Urbana');
  INSERT INTO bus_vans (instance_id, name) VALUES (i, 'Van 1');
  INSERT INTO bus_drivers (instance_id, display_name, email) VALUES (i, 'Driver', 'C0412@test.local') RETURNING id INTO drv;
  INSERT INTO bus_schedule (instance_id, service_date, driver_id, driver_name) VALUES (i, current_date, drv, 'Driver');
  INSERT INTO bus_reminders (instance_id, service_date, driver_name, send_on) VALUES (i, current_date, 'Driver', current_date);
  PERFORM pg_temp.ok(NOT pg_temp.refused(format('UPDATE bus_ride_requests SET status = ''scheduled'', assigned_driver_id = %L WHERE id = %L', drv, ride)), 'he sets a ride');

  -- And nothing past it.
  PERFORM pg_temp.ok(pg_temp.refused(format('INSERT INTO bus_drivers (instance_id, display_name, driver_role) VALUES (%L, ''x'', ''coordinator'')', i)), 'he makes a coordinator');
  PERFORM pg_temp.ok(pg_temp.refused(format('UPDATE bus_drivers SET driver_role = ''coordinator'' WHERE id = %L', drv)), 'he raises a driver');
  PERFORM pg_temp.ok(pg_temp.refused(format('DELETE FROM bus_drivers WHERE id = %L', dea)), 'he takes off a coordinator');
  PERFORM pg_temp.ok(pg_temp.refused(format('UPDATE bus_drivers SET user_id = %L WHERE id = %L', c, drv)), 'he sets a sign-in by hand');
  PERFORM pg_temp.ok(bus_connect(drv) ->> 'reason' = 'ask-office', 'he brings someone into the church');
  PERFORM pg_temp.ok(pg_temp.refused(format('UPDATE instance_members SET role = ''admin'' WHERE instance_id = %L AND user_id = auth.uid()', i)), 'he makes himself admin');
  BEGIN
    PERFORM set_member_capability(i, '00000000-0000-4000-a000-0000000d0412', 'write:choir', true);
    RAISE EXCEPTION '0412: he gives out rights';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM LIKE '0412:%' THEN RAISE; END IF; END;

  PERFORM pg_temp.be('a');
  PERFORM pg_temp.ok((bus_connect(drv, c) ->> 'connected')::boolean, 'the office connects a driver by email');
  PERFORM pg_temp.ok(bus_connect(drv, c) ->> 'reason' = 'connected', 'twice');
  PERFORM pg_temp.be('c');
  PERFORM pg_temp.ok((SELECT count(*) = 1 FROM bus_schedule WHERE driver_user_id = auth.uid()), 'a driver finds the run already given him');
  PERFORM pg_temp.ok(NOT pg_temp.refused('UPDATE bus_schedule SET status = ''confirmed'' WHERE driver_user_id = auth.uid()') AND NOT user_runs_bus(i), 'a driver answers and does not run it');
  PERFORM pg_temp.ok(pg_temp.refused(format('UPDATE bus_ride_requests SET status = ''new'' WHERE id = %L', ride)), 'a driver changes a request');
  -- He makes that driver his dispatch, who then helps run it and cannot touch him.
  PERFORM pg_temp.be('b');
  PERFORM pg_temp.ok(NOT pg_temp.refused(format('UPDATE bus_drivers SET driver_role = ''dispatch'' WHERE id = %L', drv)), 'he names his dispatch');
  PERFORM pg_temp.be('c');
  PERFORM pg_temp.ok(NOT pg_temp.refused(format('UPDATE bus_ride_requests SET status = ''acknowledged'' WHERE id = %L', ride)), 'dispatch answers a rider');
  PERFORM pg_temp.ok(pg_temp.refused(format('DELETE FROM bus_drivers WHERE id = %L', dea)) AND NOT church_office(i), 'dispatch removes the coordinator');

  -- By invite: a link sent to the person's own phone. It opens once, for whoever holds it, and only the office makes one.
  PERFORM pg_temp.be('a');
  INSERT INTO bus_drivers (instance_id, display_name, phone, driver_role) VALUES (i, 'Second', '2175550499', 'coordinator') RETURNING id INTO other;
  r := bus_invite(other);
  PERFORM pg_temp.ok(bus_accept(r ->> 'token') ->> 'reason' = 'office', 'the office takes the seat by trying the link');
  PERFORM pg_temp.ok(length(r ->> 'token') = 64 AND NOT EXISTS (SELECT 1 FROM bus_drivers WHERE invite_hash = r ->> 'token'), 'the link itself is kept');
  PERFORM pg_temp.be('b');
  PERFORM pg_temp.ok(bus_invite(other) ->> 'reason' = 'ask-office', 'a coordinator invites');
  PERFORM pg_temp.ok(pg_temp.refused(format('INSERT INTO bus_drivers (instance_id, display_name, invite_hash, invite_until) VALUES (%L, ''x'', ''y'', now())', i)), 'a coordinator writes an invite by hand');
  PERFORM pg_temp.ok(pg_temp.refused(format('SELECT bus_seat(x, %L, ''z'') FROM bus_drivers x LIMIT 1', c)), 'the seat is taken from outside');
  PERFORM pg_temp.be('9');
  PERFORM pg_temp.ok(bus_accept('wrong') ->> 'reason' = 'ended' AND bus_accept(NULL) ->> 'reason' = 'ended', 'a guessed link');
  PERFORM pg_temp.ok((bus_accept(r ->> 'token') ->> 'connected')::boolean, 'the link seats whoever holds it');
  PERFORM pg_temp.ok(user_runs_bus(i) AND NOT church_office(i), 'the link opens the bus and no more');
  PERFORM pg_temp.be('d');
  PERFORM pg_temp.ok(bus_accept(r ->> 'token') ->> 'reason' = 'ended' AND NOT user_runs_bus(i), 'the link opens twice');
  PERFORM set_config('role', 'none', true);
  DELETE FROM instance_members WHERE instance_id = i AND user_id = '00000000-0000-4000-a000-000000090412';
  DELETE FROM bus_drivers WHERE id = other;
  INSERT INTO bus_drivers (instance_id, display_name, invite_hash, invite_until) VALUES (i, 'Late', encode(sha256('late'::bytea), 'hex'), now() - interval '1 minute');
  PERFORM pg_temp.be('9');
  PERFORM pg_temp.ok(bus_accept('late') ->> 'reason' = 'ended', 'an old link opens');

  -- The box under Members does what it says.
  PERFORM pg_temp.be('a');
  PERFORM set_member_capability(i, '00000000-0000-4000-a000-0000000e0412', 'write:bus', true);
  PERFORM pg_temp.be('e');
  PERFORM pg_temp.ok(user_runs_bus(i) AND user_in_bus_ministry(i), 'the box opens the bus ministry');

  -- Taken off the church, he runs nothing. A stranger never did.
  PERFORM set_config('role', 'none', true);
  DELETE FROM instance_members WHERE instance_id = i AND user_id = b;
  PERFORM pg_temp.be('b');
  PERFORM pg_temp.ok(NOT user_runs_bus(i), 'he still runs it after leaving the church');
  PERFORM pg_temp.be('9');
  PERFORM pg_temp.ok(NOT EXISTS (SELECT 1 FROM bus_ride_requests) AND bus_connect(dea) ->> 'reason' = 'not-yours', 'a stranger reads the riders');
  PERFORM pg_temp.be('anon');
  PERFORM pg_temp.ok(pg_temp.refused(format('SELECT bus_connect(%L)', dea)), 'a phone with no sign-in asks');
  PERFORM set_config('role', 'none', true);
END $$;
ROLLBACK;
SELECT '0412 A COORDINATOR RUNS THE BUS SMOKE: PASS' AS result;
