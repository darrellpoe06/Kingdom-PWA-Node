-- 0415 smoke: where each invite stands, and who sees the bus team. One transaction; ROLLS BACK.
-- a is the office, b becomes coordinator, c drives, d is a member who rides, 9 is signed in and not in the church.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0415')::uuid, 'authenticated', 'authenticated', k || '0415@test.local', '', now(), now(), now()
  FROM unnest(ARRAY['a', 'b', 'c', 'd', '9']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010415', 'smoke-0415', 'Team Smoke Church', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name)
SELECT '00000000-0000-4000-b000-000000010415', ('00000000-0000-4000-a000-0000000' || k || '0415')::uuid, r, 'Person ' || k FROM (VALUES ('a', 'owner'), ('c', 'member'), ('d', 'member')) v(k, r);
INSERT INTO profiles (user_id, display_name, photo_thumb) VALUES ('00000000-0000-4000-a000-0000000c0415', 'Driver', 'data:image/jpeg;base64,AAAA')
ON CONFLICT (user_id) DO UPDATE SET photo_thumb = excluded.photo_thumb;

CREATE OR REPLACE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  IF k = '' THEN PERFORM set_config('role', 'postgres', true); RETURN; END IF;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0415', 'role', 'authenticated')::text, true);
  PERFORM set_config('request.jwt.claim.sub', '00000000-0000-4000-a000-0000000' || k || '0415', true);
  PERFORM set_config('role', 'authenticated', true);
END $$;
CREATE OR REPLACE FUNCTION pg_temp.ok(yes boolean, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF yes IS NOT TRUE THEN RAISE EXCEPTION '0415: %', what; END IF; END $$;

DO $$
DECLARE i uuid := '00000000-0000-4000-b000-000000010415'; dea uuid; drv uuid; r bus_drivers; t text; seen text;
BEGIN
  PERFORM pg_temp.be('a');
  INSERT INTO bus_drivers (instance_id, display_name, driver_role, phone, invite_sent_at, connected_at) VALUES (i, 'Deacon', 'coordinator', '1', now(), now()) RETURNING * INTO r;
  dea := r.id;
  PERFORM pg_temp.ok(r.invite_sent_at IS NULL AND r.connected_at IS NULL, 'a person typed that it was sent');
  PERFORM pg_temp.ok(NOT bus_invite_handed(dea, 'text'), 'handed over before there was an invite');
  t := bus_invite(dea) ->> 'token';
  SELECT * INTO r FROM bus_drivers WHERE id = dea;
  PERFORM pg_temp.ok(r.invite_made_at IS NOT NULL AND r.invite_sent_at IS NULL, 'made, not sent');
  PERFORM pg_temp.ok(bus_invite_handed(dea, 'text') AND NOT bus_invite_handed(dea, 'shouted'), 'handed over');
  SELECT * INTO r FROM bus_drivers WHERE id = dea;
  PERFORM pg_temp.ok(r.invite_sent_at IS NOT NULL AND r.invite_sent_by = 'text', 'it says how');
  UPDATE bus_drivers SET notes = 'x', invite_sent_at = NULL WHERE id = dea;
  PERFORM pg_temp.ok((SELECT invite_sent_at IS NOT NULL FROM bus_drivers WHERE id = dea), 'an edit wiped it');
  t := bus_invite(dea) ->> 'token';
  PERFORM pg_temp.ok((SELECT invite_sent_at IS NULL FROM bus_drivers WHERE id = dea), 'a new invite still reads as sent');
  PERFORM pg_temp.be('d');
  PERFORM pg_temp.ok(NOT bus_invite_handed(dea, 'text'), 'a rider marks it sent');
  PERFORM pg_temp.be('b');
  PERFORM pg_temp.ok((bus_accept(t) ->> 'connected')::boolean, 'he opens it');
  PERFORM pg_temp.be('a');
  PERFORM pg_temp.ok((SELECT connected_at IS NOT NULL FROM bus_drivers WHERE id = dea), 'the day he connected');
  INSERT INTO bus_drivers (instance_id, display_name, driver_role, user_id) VALUES (i, 'Driver', 'driver', '00000000-0000-4000-a000-0000000c0415') RETURNING id INTO drv;

  PERFORM pg_temp.be('d');
  SELECT string_agg(name || ':' || (picture IS NOT NULL) || ':' || mine, ' ') INTO seen FROM bus_team('smoke-0415');
  PERFORM pg_temp.ok(seen = 'Deacon:false:false Driver:true:false', 'a member sees the team: ' || coalesce(seen, 'nothing'));
  PERFORM pg_temp.be('9');
  SELECT string_agg(name || ':' || (picture IS NOT NULL), ' ') INTO seen FROM bus_team('smoke-0415');
  PERFORM pg_temp.ok(seen = 'Deacon:false', 'someone outside sees only who runs it: ' || coalesce(seen, 'nothing'));
  PERFORM ask_for_a_ride('{"rider_name":"New","rider_phone":"1","pickup_address":"1 Main"}', 'smoke-0415');
  PERFORM pg_temp.be('b');
  UPDATE bus_ride_requests SET status = 'scheduled', assigned_driver_id = drv, assigned_driver_name = 'Driver' WHERE instance_id = i;
  PERFORM pg_temp.be('9');
  SELECT string_agg(name || ':' || (picture IS NOT NULL) || ':' || mine, ' ') INTO seen FROM bus_team('smoke-0415');
  PERFORM pg_temp.ok(seen = 'Deacon:false:false Driver:true:true', 'the rider sees who is coming: ' || coalesce(seen, 'nothing'));
  PERFORM pg_temp.ok(NOT EXISTS (SELECT 1 FROM bus_drivers), 'the list itself opened');
END $$;
SELECT '0415 THE BUS TEAM SMOKE: PASS' AS result;
ROLLBACK;
