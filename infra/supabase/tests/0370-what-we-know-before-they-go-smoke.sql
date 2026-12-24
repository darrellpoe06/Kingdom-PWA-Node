-- 0370 SMOKE -- what we know before they go (DR-2298). Needs the chain through 0369. One transaction, ROLLS BACK.
-- PASS prints 'WHAT WE KNOW SMOKE: PASS'.
BEGIN;
CREATE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0370')::uuid $$;
CREATE FUNCTION pg_temp.as_user(p uuid) RETURNS void LANGUAGE plpgsql AS $$ BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated')::text, true);
  PERFORM set_config('role', 'authenticated', true); END $$;
CREATE FUNCTION pg_temp.stranger() RETURNS void LANGUAGE plpgsql AS $$ BEGIN
  PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true); PERFORM set_config('role', 'anon', true); END $$;
CREATE FUNCTION pg_temp.back() RETURNS void LANGUAGE plpgsql AS $$ BEGIN PERFORM set_config('role', 'postgres', true); END $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '370@test.local', '', now(), now()
    FROM unnest(ARRAY['a','b','c','d']) k;  -- a owner, b the first worker, c the second, d the tenant
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010370', 'crew-smoke-370', 'Crew Smoke', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ('00000000-0000-4000-b000-000000010370', pg_temp.u('a'), 'owner', 'Owner');
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, city, property_type, status, monthly_rent) VALUES
  ('00000000-0000-4000-c000-0000000a0370', '00000000-0000-4000-b000-000000010370', pg_temp.u('a'), 'J1-370', 'One', '1 Job Way', 'Danville', 'single-family', 'paying', 777);
INSERT INTO rental_tenancies (id, instance_id, created_by, rental_ref, property_label, tenant_name, tenant_phone, tenant_user_id, monthly_rent, deposit, status) VALUES
  ('00000000-0000-4000-c000-0000000e0370', '00000000-0000-4000-b000-000000010370', pg_temp.u('a'), 'J1-370', 'One', 'Private Tenant', '2175550370', pg_temp.u('d'), 777, 1, 'active');
INSERT INTO property_access_invites (id, instance_id, email, invited_phone, role_label, scope_ref, capabilities, display_name, invited_by) VALUES
  ('00000000-0000-4000-d000-0000000b0370', '00000000-0000-4000-b000-000000010370', 'b370@test.local', '(217) 555-0001', 'field_worker', '*', '{}', 'First', pg_temp.u('a')),
  ('00000000-0000-4000-d000-0000000c0370', '00000000-0000-4000-b000-000000010370', '12175550002@phone.poetech.us', '(217) 555-0002', 'field_worker', '*', '{}', 'Second', pg_temp.u('a'));
UPDATE property_access_invites SET claimed_at = now(), claimed_by = pg_temp.u('b') WHERE id = '00000000-0000-4000-d000-0000000b0370';
INSERT INTO tenant_maintenance_requests (id, instance_id, tenancy_id, title, detail, created_by, created_by_role, status) VALUES
  ('00000000-0000-4000-e000-000000010370', '00000000-0000-4000-b000-000000010370', '00000000-0000-4000-c000-0000000e0370', 'Leak under the sink', 'Water on the floor', pg_temp.u('d'), 'tenant', 'submitted'),
  ('00000000-0000-4000-e000-000000020370', '00000000-0000-4000-b000-000000010370', '00000000-0000-4000-c000-0000000e0370', 'Old leak', 'Before', pg_temp.u('d'), 'tenant', 'resolved');
INSERT INTO request_documentation (id, instance_id, request_id, tenancy_id, author_user_id, image_data, note) VALUES
  ('00000000-0000-4000-f000-000000010370', '00000000-0000-4000-b000-000000010370', '00000000-0000-4000-e000-000000010370', '00000000-0000-4000-c000-0000000e0370', pg_temp.u('d'), 'data:image/jpeg;base64,AAAA', 'here'),
  ('00000000-0000-4000-f000-000000020370', '00000000-0000-4000-b000-000000010370', '00000000-0000-4000-e000-000000020370', '00000000-0000-4000-c000-0000000e0370', pg_temp.u('d'), 'data:image/jpeg;base64,BBBB', 'other job');

DO $$
DECLARE job uuid := '00000000-0000-4000-e000-000000010370'; next uuid := '00000000-0000-4000-e000-000000020370'; look jsonb; lead jsonb; page jsonb; n int;
BEGIN
  -- Nothing known: they are still sent, and the page still opens.
  PERFORM pg_temp.as_user(pg_temp.u('a'));
  IF read_job_facts(job) <> '{}'::jsonb THEN RAISE EXCEPTION 'a new job already knows something'; END IF;
  look := add_to_job(job, 'Maybe Plumber', '2175550099', NULL, 'looking', true, false, false);
  lead := add_to_job(job, 'First', NULL, pg_temp.u('b'), 'lead', true, true, true);
  PERFORM pg_temp.stranger(); page := open_job_look(lead ->> 'token');
  IF page #>> '{job,title}' IS NULL OR page -> 'facts' <> '{}'::jsonb THEN RAISE EXCEPTION 'a job with nothing known did not open: %', page; END IF;

  -- Written once: the home's part is there for the next job at that home, the job's part is not.
  PERFORM pg_temp.as_user(pg_temp.u('a'));
  PERFORM save_job_facts(job, '{"way_in":"Side door, code 4821","water_off":"Under the stairs","bring":"P-trap","parking":"  ","rent":"777"}');
  IF read_job_facts(job) <> '{"way_in":"Side door, code 4821","water_off":"Under the stairs","bring":"P-trap"}'::jsonb THEN RAISE EXCEPTION 'saved as %', read_job_facts(job); END IF;
  IF read_job_facts(next) <> '{"way_in":"Side door, code 4821","water_off":"Under the stairs"}'::jsonb THEN RAISE EXCEPTION 'the next job at this home reads %', read_job_facts(next); END IF;

  -- How to get in: to whoever does the job, never to someone only asked to look.
  PERFORM pg_temp.stranger();
  IF open_job_look(lead ->> 'token') #>> '{facts,way_in}' IS NULL THEN RAISE EXCEPTION 'the worker cannot see how to get in'; END IF;
  page := open_job_look(look ->> 'token'); IF page::text ~ '4821' OR page #>> '{facts,water_off}' IS NULL THEN RAISE EXCEPTION 'someone only looking reads %', page -> 'facts'; END IF;
  BEGIN PERFORM read_job_facts(job); RAISE EXCEPTION 'a stranger reads the facts'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM facts_for_crew(job, true); RAISE EXCEPTION 'a stranger calls the inner read'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM 1 FROM job_facts; RAISE EXCEPTION 'a stranger reads the table'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;

  -- The worker with a login reads it and does not write it. The tenant does neither.
  PERFORM pg_temp.as_user(pg_temp.u('b')); IF read_job_facts(job) ->> 'way_in' IS NULL THEN RAISE EXCEPTION 'the signed-in worker reads nothing'; END IF;
  BEGIN PERFORM save_job_facts(job, '{}'); RAISE EXCEPTION 'a worker wrote it'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM pg_temp.as_user(pg_temp.u('d')); IF read_job_facts(job) IS NOT NULL THEN RAISE EXCEPTION 'the tenant reads %', read_job_facts(job); END IF;
  BEGIN PERFORM save_job_facts(job, '{}'); RAISE EXCEPTION 'the tenant wrote it'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;

  -- Taken off, he no longer reads it.
  PERFORM pg_temp.as_user(pg_temp.u('a')); PERFORM change_job_crew((lead ->> 'id')::uuid, NULL, NULL, NULL, NULL, true);
  PERFORM pg_temp.as_user(pg_temp.u('b')); IF read_job_facts(job) IS NOT NULL THEN RAISE EXCEPTION 'taken off, he still reads it'; END IF;
  PERFORM pg_temp.back(); SELECT count(*) INTO n FROM job_facts; IF n < 2 THEN RAISE EXCEPTION 'the record is gone'; END IF;
  RAISE NOTICE 'WHAT WE KNOW SMOKE: PASS';
END $$;
ROLLBACK;
