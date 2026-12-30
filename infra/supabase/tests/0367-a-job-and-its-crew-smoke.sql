-- 0367 SMOKE -- a job and its crew (DR-2293). Needs the chain through 0366. One transaction, ROLLS BACK.
-- PASS prints 'A JOB AND ITS CREW SMOKE: PASS'.
BEGIN;
CREATE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0367')::uuid $$;
CREATE FUNCTION pg_temp.as_user(p uuid) RETURNS void LANGUAGE plpgsql AS $$ BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated')::text, true);
  PERFORM set_config('role', 'authenticated', true); END $$;
CREATE FUNCTION pg_temp.stranger() RETURNS void LANGUAGE plpgsql AS $$ BEGIN
  PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true); PERFORM set_config('role', 'anon', true); END $$;
CREATE FUNCTION pg_temp.back() RETURNS void LANGUAGE plpgsql AS $$ BEGIN PERFORM set_config('role', 'postgres', true); END $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '367@test.local', '', now(), now()
    FROM unnest(ARRAY['a','b','c','d']) k;  -- a owner, b the first worker, c the second, d the tenant
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010367', 'crew-smoke-367', 'Crew Smoke', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ('00000000-0000-4000-b000-000000010367', pg_temp.u('a'), 'owner', 'Owner');
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, city, property_type, status, monthly_rent) VALUES
  ('00000000-0000-4000-c000-0000000a0367', '00000000-0000-4000-b000-000000010367', pg_temp.u('a'), 'J1-367', 'One', '1 Job Way', 'Danville', 'single-family', 'paying', 777);
INSERT INTO rental_tenancies (id, instance_id, created_by, rental_ref, property_label, tenant_name, tenant_phone, tenant_user_id, monthly_rent, deposit, status) VALUES
  ('00000000-0000-4000-c000-0000000e0367', '00000000-0000-4000-b000-000000010367', pg_temp.u('a'), 'J1-367', 'One', 'Private Tenant', '2175550367', pg_temp.u('d'), 777, 1, 'active');
INSERT INTO property_access_invites (id, instance_id, email, invited_phone, role_label, scope_ref, capabilities, display_name, invited_by) VALUES
  ('00000000-0000-4000-d000-0000000b0367', '00000000-0000-4000-b000-000000010367', 'b367@test.local', '(217) 555-0001', 'field_worker', '*', '{}', 'First', pg_temp.u('a')),
  ('00000000-0000-4000-d000-0000000c0367', '00000000-0000-4000-b000-000000010367', '12175550002@phone.poetech.us', '(217) 555-0002', 'field_worker', '*', '{}', 'Second', pg_temp.u('a'));
UPDATE property_access_invites SET claimed_at = now(), claimed_by = pg_temp.u('b') WHERE id = '00000000-0000-4000-d000-0000000b0367';
INSERT INTO tenant_maintenance_requests (id, instance_id, tenancy_id, title, detail, created_by, created_by_role, status) VALUES
  ('00000000-0000-4000-e000-000000010367', '00000000-0000-4000-b000-000000010367', '00000000-0000-4000-c000-0000000e0367', 'Leak under the sink', 'Water on the floor', pg_temp.u('d'), 'tenant', 'submitted'),
  ('00000000-0000-4000-e000-000000020367', '00000000-0000-4000-b000-000000010367', '00000000-0000-4000-c000-0000000e0367', 'Old leak', 'Before', pg_temp.u('d'), 'tenant', 'resolved');
INSERT INTO request_documentation (id, instance_id, request_id, tenancy_id, author_user_id, image_data, note) VALUES
  ('00000000-0000-4000-f000-000000010367', '00000000-0000-4000-b000-000000010367', '00000000-0000-4000-e000-000000010367', '00000000-0000-4000-c000-0000000e0367', pg_temp.u('d'), 'data:image/jpeg;base64,AAAA', 'here'),
  ('00000000-0000-4000-f000-000000020367', '00000000-0000-4000-b000-000000010367', '00000000-0000-4000-e000-000000020367', '00000000-0000-4000-c000-0000000e0367', pg_temp.u('d'), 'data:image/jpeg;base64,BBBB', 'other job');

DO $$
DECLARE job uuid := '00000000-0000-4000-e000-000000010367'; pic uuid := '00000000-0000-4000-f000-000000010367'; other uuid := '00000000-0000-4000-f000-000000020367';
        look jsonb; one jsonb; two jsonb; page jsonb; n int;
BEGIN
  -- Asked to look: a stranger to the app, by a key, sees the job and never the tenant.
  PERFORM pg_temp.as_user(pg_temp.u('a')); look := add_to_job(job, 'Maybe Plumber', '217-555-0099', NULL, 'looking', true, false, false);
  PERFORM pg_temp.stranger();
  page := open_job_look(look ->> 'token');
  IF page #>> '{job,title}' <> 'Leak under the sink' OR page #>> '{place,address}' <> '1 Job Way' OR jsonb_array_length(page -> 'pictures') <> 1 OR page -> 'history' <> 'null'::jsonb THEN RAISE EXCEPTION 'the page reads %', page; END IF;
  IF page::text ~ 'Private Tenant|5550367|\m777\M' THEN RAISE EXCEPTION 'the page names the tenant or the rent: %', page; END IF;
  IF job_look_media(look ->> 'token', pic) IS NULL OR job_look_media(look ->> 'token', other) IS NOT NULL OR job_look_media(repeat('0', 64), pic) IS NOT NULL THEN RAISE EXCEPTION 'the pictures are not this job''s'; END IF;
  IF NOT answer_job_look(look ->> 'token', true, '$120', 'Friday', 'I have the part') THEN RAISE EXCEPTION 'the answer was refused'; END IF;
  BEGIN PERFORM 1 FROM work_order_crew; RAISE EXCEPTION 'a stranger reads the crew'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM add_to_job(job, 'x', '1', NULL, 'lead', true, true, true); RAISE EXCEPTION 'a stranger adds to a job'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;

  -- Two workers on one job. The first has a login; the second signs in later.
  PERFORM pg_temp.as_user(pg_temp.u('a'));
  IF (SELECT answer ->> 'price' FROM work_order_crew WHERE id = (look ->> 'id')::uuid) <> '$120' THEN RAISE EXCEPTION 'the owner cannot read the answer'; END IF;
  one := add_to_job(job, 'First', NULL, pg_temp.u('b'), 'lead', true, true, true);
  two := add_to_job(job, 'Second', '(217) 555-0002', NULL, 'helper', false, false, false);
  IF (add_to_job(job, 'Second again', '2175550002', NULL, 'follow-up', false, false, false) ->> 'id') <> (two ->> 'id') THEN RAISE EXCEPTION 'one person is on it twice'; END IF;
  PERFORM pg_temp.back(); UPDATE property_access_invites SET claimed_at = now(), claimed_by = pg_temp.u('c') WHERE id = '00000000-0000-4000-d000-0000000c0367';
  PERFORM pg_temp.as_user(pg_temp.u('b')); SELECT count(*) INTO n FROM my_assigned_work_orders(); IF n <> 1 THEN RAISE EXCEPTION 'the first worker has % jobs', n; END IF;
  SELECT count(*) INTO n FROM request_documentation; IF n <> 1 THEN RAISE EXCEPTION 'the first worker reads % pictures', n; END IF;
  INSERT INTO request_documentation (instance_id, request_id, author_user_id, note) VALUES ('00000000-0000-4000-b000-000000010367', job, pg_temp.u('b'), 'on my way');
  PERFORM pg_temp.as_user(pg_temp.u('c')); SELECT count(*) INTO n FROM my_assigned_work_orders(); IF n <> 1 THEN RAISE EXCEPTION 'the second worker has % jobs after signing in', n; END IF;
  SELECT count(*) INTO n FROM request_documentation; IF n <> 0 THEN RAISE EXCEPTION 'a helper not shown pictures reads %', n; END IF;
  SELECT count(*) INTO n FROM rental_tenancies; IF n <> 0 THEN RAISE EXCEPTION 'a helper reads the tenancy'; END IF;
  BEGIN INSERT INTO request_documentation (instance_id, request_id, author_user_id, note) VALUES ('00000000-0000-4000-b000-000000010367', job, pg_temp.u('c'), 'x'); RAISE EXCEPTION 'a helper not given it documents the job';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM change_job_crew((two ->> 'id')::uuid, 'lead', true, true, true, false); RAISE EXCEPTION 'a helper promoted himself'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;

  -- Shown more, then taken off: it closes at once, and the record keeps that they were there.
  PERFORM pg_temp.as_user(pg_temp.u('a')); PERFORM change_job_crew((two ->> 'id')::uuid, NULL, true, NULL, NULL, false);
  PERFORM pg_temp.as_user(pg_temp.u('c')); SELECT count(*) INTO n FROM request_documentation; IF n <> 2 THEN RAISE EXCEPTION 'shown the pictures he reads %', n; END IF;
  PERFORM pg_temp.back(); UPDATE tenant_maintenance_requests SET assigned_to = pg_temp.u('c'), assigned_to_label = 'Second' WHERE id = job;
  PERFORM pg_temp.as_user(pg_temp.u('a')); PERFORM change_job_crew((two ->> 'id')::uuid, NULL, NULL, NULL, NULL, true);
  PERFORM pg_temp.as_user(pg_temp.u('c')); SELECT (SELECT count(*) FROM my_assigned_work_orders()) + (SELECT count(*) FROM request_documentation) INTO n; IF n <> 0 THEN RAISE EXCEPTION 'taken off, he still reads %', n; END IF;
  PERFORM pg_temp.stranger(); IF open_job_look(two ->> 'token') IS NOT NULL THEN RAISE EXCEPTION 'his link still opens'; END IF;
  IF jsonb_array_length(open_job_look(one ->> 'token') -> 'history') <> 1 THEN RAISE EXCEPTION 'the lead does not see what was done here before'; END IF;

  -- All access to Poe Properties taken away takes him off his jobs. A finished job closes every link.
  PERFORM pg_temp.back(); UPDATE property_access_invites SET revoked = true WHERE id = '00000000-0000-4000-d000-0000000b0367';
  SELECT count(*) INTO n FROM work_order_crew WHERE id = (one ->> 'id')::uuid AND ended_at IS NOT NULL; IF n <> 1 THEN RAISE EXCEPTION 'he kept the job'; END IF;
  UPDATE tenant_maintenance_requests SET status = 'resolved' WHERE id = job;
  PERFORM pg_temp.stranger(); IF open_job_look(look ->> 'token') IS NOT NULL OR answer_job_look(look ->> 'token', true, '', '', '') THEN RAISE EXCEPTION 'a finished job still opens'; END IF;
  PERFORM pg_temp.back(); SELECT count(*) INTO n FROM work_order_crew WHERE request_id = job; IF n <> 3 THEN RAISE EXCEPTION 'the history lost someone: %', n; END IF;
  RAISE NOTICE 'A JOB AND ITS CREW SMOKE: PASS';
END $$;
ROLLBACK;
