-- 0365 SMOKE -- our home is ours alone; a responsibility is given and taken back (DR-2288, DR-2289).
-- Needs the door-work chain, then 0151, 0337, 0357 and 0365. One transaction, ROLLS BACK.
-- PASS prints 'OUR HOME AND RESPONSIBILITY SMOKE: PASS'.
BEGIN;
CREATE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0365')::uuid $$;
CREATE FUNCTION pg_temp.as_user(p uuid) RETURNS void LANGUAGE plpgsql AS $$ BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated', 'email', (SELECT email FROM auth.users WHERE id = p))::text, true);
  PERFORM set_config('role', 'authenticated', true); END $$;
CREATE FUNCTION pg_temp.back() RETURNS void LANGUAGE plpgsql AS $$ BEGIN PERFORM set_config('role', 'postgres', true); END $$;
CREATE FUNCTION pg_temp.sees(who uuid, q text, want int, label text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE n int; BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', who, 'role', 'authenticated')::text, true);
  PERFORM set_config('role', 'authenticated', true); EXECUTE q INTO n; PERFORM pg_temp.back();
  IF n <> want THEN RAISE EXCEPTION '%: read %, expected %', label, n, want; END IF; END $$;

INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '365@test.local', '', now(), now()
    FROM unnest(ARRAY['a','b','c']) k;   -- a owner, b manager, c 1099 worker
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010365', 'home-smoke-365', 'Home Smoke', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ('00000000-0000-4000-b000-000000010365', pg_temp.u('a'), 'owner', 'Owner');
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, property_type, status) VALUES
  ('00000000-0000-4000-c000-0000000a0365', '00000000-0000-4000-b000-000000010365', pg_temp.u('a'), 'D1-365', 'Door One', '1 Rental Way', 'single-family', 'occupied'),
  ('00000000-0000-4000-c000-0000000b0365', '00000000-0000-4000-b000-000000010365', pg_temp.u('a'), 'HOME-365', 'Home', '1 Our Way', 'primary-home', 'owner-occupied');
INSERT INTO property_access_invites (id, instance_id, email, role_label, scope_ref, capabilities, display_name, invited_by) VALUES
  ('00000000-0000-4000-d000-0000000b0365', '00000000-0000-4000-b000-000000010365', 'b365@test.local', 'manager',      '*', ARRAY['request.manage','message.tenant','application.review'], 'Manager', pg_temp.u('a')),
  ('00000000-0000-4000-d000-0000000c0365', '00000000-0000-4000-b000-000000010365', 'c365@test.local', 'field_worker', '*', ARRAY['property.history','docs.add'], 'Worker', pg_temp.u('a')),
  -- he was a manager once, and it was taken back
  ('00000000-0000-4000-d000-0000000c1365', '00000000-0000-4000-b000-000000010365', 'c365@test.local', 'manager',      '*', ARRAY['request.manage'], 'Worker', pg_temp.u('a'));
UPDATE property_access_invites SET revoked = true WHERE id = '00000000-0000-4000-d000-0000000c1365';
UPDATE property_access_invites SET claimed_at = now(), claimed_by = pg_temp.u('b') WHERE id = '00000000-0000-4000-d000-0000000b0365';
UPDATE property_access_invites SET claimed_at = now(), claimed_by = pg_temp.u('c') WHERE id = '00000000-0000-4000-d000-0000000c0365';
INSERT INTO rental_applications (rental_id, applicant_name, applicant_phone)
  SELECT '00000000-0000-4000-c000-0000000a0365', 'Smoke Applicant', '2175550100' WHERE to_regclass('public.rental_applications') IS NOT NULL;

DO $$
DECLARE doors text := 'SELECT count(*) FROM rentals'; home text := 'SELECT count(*) FROM rentals WHERE slug = ''HOME-365''';
        apps text := 'SELECT count(*) FROM rental_applications'; jobs text := 'SELECT count(*) FROM my_assigned_work_orders()';
        inst uuid := '00000000-0000-4000-b000-000000010365'; w uuid[] := ARRAY['00000000-0000-4000-d000-0000000c0365'::uuid]; n int; r text;
BEGIN
  -- "Every door" is every rental door.
  PERFORM pg_temp.sees(pg_temp.u('a'), doors, 2, 'the owner'); PERFORM pg_temp.sees(pg_temp.u('b'), doors, 1, 'the manager of every door');
  PERFORM pg_temp.sees(pg_temp.u('b'), home, 0, 'the manager reads the home'); PERFORM pg_temp.sees(pg_temp.u('c'), home, 0, 'the worker reads the home');
  PERFORM pg_temp.as_user(pg_temp.u('b')); SELECT door_role_of_user('00000000-0000-4000-c000-0000000b0365') INTO r; PERFORM pg_temp.back();
  IF r IS NOT NULL THEN RAISE EXCEPTION 'the manager is % at the home', r; END IF;

  -- The worker is made a manager by the owner, and by nobody else.
  PERFORM pg_temp.sees(pg_temp.u('c'), apps, 0, 'a worker reads applications');
  PERFORM pg_temp.as_user(pg_temp.u('c')); SELECT set_property_role(w, 'manager', ARRAY['application.review']) INTO n; PERFORM pg_temp.back();
  IF n <> 0 THEN RAISE EXCEPTION 'a worker made himself a manager'; END IF;
  PERFORM pg_temp.as_user(pg_temp.u('b')); SELECT set_property_role(w, 'manager', ARRAY['application.review']) INTO n; PERFORM pg_temp.back();
  IF n <> 0 THEN RAISE EXCEPTION 'a manager made a manager'; END IF;
  PERFORM pg_temp.as_user(pg_temp.u('a'));
  SELECT set_property_role(w, 'manager', ARRAY['request.manage','application.review','docs.add','property.history','books.read'], 'Coby') INTO n; PERFORM pg_temp.back();
  IF n <> 1 THEN RAISE EXCEPTION 'the owner could not make a manager'; END IF;
  PERFORM pg_temp.sees(pg_temp.u('c'), apps, 1, 'the new manager reads applications'); PERFORM pg_temp.sees(pg_temp.u('c'), home, 0, 'the new manager reads the home');
  SELECT string_agg(DISTINCT role_label, ',') || ':' || count(*) INTO r FROM delegated_capabilities WHERE grantee_user_id = pg_temp.u('c');
  IF r <> 'manager:4' THEN RAISE EXCEPTION 'he holds %', r; END IF;

  -- Set back: the applications close at once.
  PERFORM pg_temp.as_user(pg_temp.u('a')); PERFORM set_property_role(w, 'field_worker', ARRAY['property.history','docs.add','application.review']); PERFORM pg_temp.back();
  PERFORM pg_temp.sees(pg_temp.u('c'), apps, 0, 'taken back'); PERFORM pg_temp.sees(pg_temp.u('c'), doors, 1, 'still a worker');
  SELECT string_agg(DISTINCT role_label, ',') || ':' || count(*) INTO r FROM delegated_capabilities WHERE grantee_user_id = pg_temp.u('c');
  IF r <> 'field_worker:2' THEN RAISE EXCEPTION 'set back he holds %', r; END IF;

  -- On call: no door, until a job is sent; a job at the home reaches him, and only the job.
  PERFORM pg_temp.as_user(pg_temp.u('a')); PERFORM set_property_role(w, 'field_worker', ARRAY[]::text[]); PERFORM pg_temp.back();
  PERFORM pg_temp.sees(pg_temp.u('c'), doors, 0, 'on call reads doors'); PERFORM pg_temp.sees(pg_temp.u('c'), jobs, 0, 'on call with no job');
  INSERT INTO tenant_maintenance_requests (instance_id, rental_id, title, created_by_role, assigned_to, assigned_to_label)
    VALUES (inst, '00000000-0000-4000-c000-0000000b0365', 'Furnace', 'landlord', pg_temp.u('c'), 'Worker');
  PERFORM pg_temp.sees(pg_temp.u('c'), jobs, 1, 'on call is sent a job'); PERFORM pg_temp.sees(pg_temp.u('c'), home, 0, 'the job opened the home');

  -- A manager with nothing checked is refused.
  BEGIN
    PERFORM pg_temp.as_user(pg_temp.u('a')); PERFORM set_property_role(w, 'manager', ARRAY[]::text[]);
    RAISE EXCEPTION 'a manager of nothing';
  EXCEPTION WHEN check_violation THEN NULL; END;
  PERFORM pg_temp.back();
  RAISE NOTICE 'OUR HOME AND RESPONSIBILITY SMOKE: PASS';
END $$;
ROLLBACK;
