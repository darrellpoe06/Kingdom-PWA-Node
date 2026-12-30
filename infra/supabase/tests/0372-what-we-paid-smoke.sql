-- 0372 SMOKE -- what we paid for a job (DR-2303). Needs the chain through 0371. One transaction, ROLLS BACK.
-- PASS prints 'WHAT WE PAID SMOKE: PASS'.
BEGIN;
CREATE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0372')::uuid $$;
CREATE FUNCTION pg_temp.as_user(p uuid) RETURNS void LANGUAGE plpgsql AS $$ BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated')::text, true);
  PERFORM set_config('role', 'authenticated', true); END $$;
CREATE FUNCTION pg_temp.stranger() RETURNS void LANGUAGE plpgsql AS $$ BEGIN
  PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true); PERFORM set_config('role', 'anon', true); END $$;
CREATE FUNCTION pg_temp.back() RETURNS void LANGUAGE plpgsql AS $$ BEGIN PERFORM set_config('role', 'postgres', true); END $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '372@test.local', '', now(), now()
    FROM unnest(ARRAY['a','b','c','d']) k;  -- a owner, b the first worker, c the second, d the tenant
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010372', 'crew-smoke-372', 'Crew Smoke', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ('00000000-0000-4000-b000-000000010372', pg_temp.u('a'), 'owner', 'Owner');
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, city, property_type, status, monthly_rent) VALUES
  ('00000000-0000-4000-c000-0000000a0372', '00000000-0000-4000-b000-000000010372', pg_temp.u('a'), 'J1-372', 'One', '1 Job Way', 'Danville', 'single-family', 'paying', 777);
INSERT INTO rental_tenancies (id, instance_id, created_by, rental_ref, property_label, tenant_name, tenant_phone, tenant_user_id, monthly_rent, deposit, status) VALUES
  ('00000000-0000-4000-c000-0000000e0372', '00000000-0000-4000-b000-000000010372', pg_temp.u('a'), 'J1-372', 'One', 'Private Tenant', '2175550372', pg_temp.u('d'), 777, 1, 'active');
INSERT INTO property_access_invites (id, instance_id, email, invited_phone, role_label, scope_ref, capabilities, display_name, invited_by) VALUES
  ('00000000-0000-4000-d000-0000000b0372', '00000000-0000-4000-b000-000000010372', 'b372@test.local', '(217) 555-0001', 'field_worker', '*', '{}', 'First', pg_temp.u('a')),
  ('00000000-0000-4000-d000-0000000c0372', '00000000-0000-4000-b000-000000010372', '12175550002@phone.poetech.us', '(217) 555-0002', 'field_worker', '*', '{}', 'Second', pg_temp.u('a'));
UPDATE property_access_invites SET claimed_at = now(), claimed_by = pg_temp.u('b') WHERE id = '00000000-0000-4000-d000-0000000b0372';
INSERT INTO tenant_maintenance_requests (id, instance_id, tenancy_id, title, detail, created_by, created_by_role, status) VALUES
  ('00000000-0000-4000-e000-000000010372', '00000000-0000-4000-b000-000000010372', '00000000-0000-4000-c000-0000000e0372', 'Leak under the sink', 'Water on the floor', pg_temp.u('d'), 'tenant', 'submitted'),
  ('00000000-0000-4000-e000-000000020372', '00000000-0000-4000-b000-000000010372', '00000000-0000-4000-c000-0000000e0372', 'Old leak', 'Before', pg_temp.u('d'), 'tenant', 'resolved');
INSERT INTO request_documentation (id, instance_id, request_id, tenancy_id, author_user_id, image_data, note) VALUES
  ('00000000-0000-4000-f000-000000010372', '00000000-0000-4000-b000-000000010372', '00000000-0000-4000-e000-000000010372', '00000000-0000-4000-c000-0000000e0372', pg_temp.u('d'), 'data:image/jpeg;base64,AAAA', 'here'),
  ('00000000-0000-4000-f000-000000020372', '00000000-0000-4000-b000-000000010372', '00000000-0000-4000-e000-000000020372', '00000000-0000-4000-c000-0000000e0372', pg_temp.u('d'), 'data:image/jpeg;base64,BBBB', 'other job');

UPDATE property_access_invites SET role_label = 'manager', claimed_at = now(), claimed_by = pg_temp.u('c') WHERE id = '00000000-0000-4000-d000-0000000c0372';
DO $$
DECLARE job uuid := '00000000-0000-4000-e000-000000010372'; one jsonb; n int; got record;
BEGIN
  PERFORM pg_temp.as_user(pg_temp.u('a')); one := add_to_job(job, 'First Worker', NULL, pg_temp.u('b'), 'lead', true, true, true);
  PERFORM pay_job_crew((one ->> 'id')::uuid, 120, '2026-12-20');
  SELECT * INTO got FROM unposted_job_pay();
  IF got.paid_amount <> 120 OR got.name <> 'First Worker' OR got.rental_id <> '00000000-0000-4000-c000-0000000a0372' OR got.title <> 'Leak under the sink' THEN RAISE EXCEPTION 'the books are handed %', got; END IF;
  -- The worker, a manager and the tenant neither write it nor are handed it, and his own page never says it.
  FOR n IN 1..3 LOOP
    PERFORM pg_temp.as_user(pg_temp.u((ARRAY['b', 'c', 'd'])[n]));
    BEGIN PERFORM pay_job_crew((one ->> 'id')::uuid, 999, NULL); RAISE EXCEPTION 'someone else wrote the pay'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    IF EXISTS (SELECT 1 FROM unposted_job_pay()) OR job_pay_posted((one ->> 'id')::uuid, 'x') THEN RAISE EXCEPTION 'someone else was handed the pay'; END IF;
  END LOOP;
  PERFORM pg_temp.stranger(); IF open_job_look(one ->> 'token')::text ~ '120' THEN RAISE EXCEPTION 'the link says what we paid'; END IF;
  -- Taken once, and settled.
  PERFORM pg_temp.as_user(pg_temp.u('a'));
  IF NOT job_pay_posted((one ->> 'id')::uuid, 'jobpay-1') OR job_pay_posted((one ->> 'id')::uuid, 'jobpay-2') THEN RAISE EXCEPTION 'it was not taken exactly once'; END IF;
  IF EXISTS (SELECT 1 FROM unposted_job_pay()) THEN RAISE EXCEPTION 'it is handed over again'; END IF;
  BEGIN PERFORM pay_job_crew((one ->> 'id')::uuid, 5, NULL); RAISE EXCEPTION 'changed after it was in the books'; EXCEPTION WHEN check_violation THEN NULL; END;
  PERFORM pg_temp.back(); RAISE NOTICE 'WHAT WE PAID SMOKE: PASS';
END $$;
ROLLBACK;
