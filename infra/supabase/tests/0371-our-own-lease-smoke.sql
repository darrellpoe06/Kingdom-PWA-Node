-- 0371 SMOKE -- our own lease (DR-2305). Needs the chain through 0370. One transaction, ROLLS BACK.
-- PASS prints 'OUR OWN LEASE SMOKE: PASS'.
BEGIN;
CREATE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0371')::uuid $$;
CREATE FUNCTION pg_temp.as_user(p uuid) RETURNS void LANGUAGE plpgsql AS $$ BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated')::text, true);
  PERFORM set_config('role', 'authenticated', true); END $$;
CREATE FUNCTION pg_temp.stranger() RETURNS void LANGUAGE plpgsql AS $$ BEGIN
  PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true); PERFORM set_config('role', 'anon', true); END $$;
CREATE FUNCTION pg_temp.back() RETURNS void LANGUAGE plpgsql AS $$ BEGIN PERFORM set_config('role', 'postgres', true); END $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '371@test.local', '', now(), now()
    FROM unnest(ARRAY['a','b','c','d']) k;  -- a owner, b the first worker, c the second, d the tenant
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010371', 'crew-smoke-371', 'Crew Smoke', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ('00000000-0000-4000-b000-000000010371', pg_temp.u('a'), 'owner', 'Owner');
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, city, property_type, status, monthly_rent) VALUES
  ('00000000-0000-4000-c000-0000000a0371', '00000000-0000-4000-b000-000000010371', pg_temp.u('a'), 'J1-371', 'One', '1 Job Way', 'Danville', 'single-family', 'paying', 777);
INSERT INTO rental_tenancies (id, instance_id, created_by, rental_ref, property_label, tenant_name, tenant_phone, tenant_user_id, monthly_rent, deposit, status) VALUES
  ('00000000-0000-4000-c000-0000000e0371', '00000000-0000-4000-b000-000000010371', pg_temp.u('a'), 'J1-371', 'One', 'Private Tenant', '2175550371', pg_temp.u('d'), 777, 1, 'active');
INSERT INTO property_access_invites (id, instance_id, email, invited_phone, role_label, scope_ref, capabilities, display_name, invited_by) VALUES
  ('00000000-0000-4000-d000-0000000b0371', '00000000-0000-4000-b000-000000010371', 'b371@test.local', '(217) 555-0001', 'field_worker', '*', '{}', 'First', pg_temp.u('a')),
  ('00000000-0000-4000-d000-0000000c0371', '00000000-0000-4000-b000-000000010371', '12175550002@phone.poetech.us', '(217) 555-0002', 'field_worker', '*', '{}', 'Second', pg_temp.u('a'));
UPDATE property_access_invites SET claimed_at = now(), claimed_by = pg_temp.u('b') WHERE id = '00000000-0000-4000-d000-0000000b0371';
INSERT INTO tenant_maintenance_requests (id, instance_id, tenancy_id, title, detail, created_by, created_by_role, status) VALUES
  ('00000000-0000-4000-e000-000000010371', '00000000-0000-4000-b000-000000010371', '00000000-0000-4000-c000-0000000e0371', 'Leak under the sink', 'Water on the floor', pg_temp.u('d'), 'tenant', 'submitted'),
  ('00000000-0000-4000-e000-000000020371', '00000000-0000-4000-b000-000000010371', '00000000-0000-4000-c000-0000000e0371', 'Old leak', 'Before', pg_temp.u('d'), 'tenant', 'resolved');
INSERT INTO request_documentation (id, instance_id, request_id, tenancy_id, author_user_id, image_data, note) VALUES
  ('00000000-0000-4000-f000-000000010371', '00000000-0000-4000-b000-000000010371', '00000000-0000-4000-e000-000000010371', '00000000-0000-4000-c000-0000000e0371', pg_temp.u('d'), 'data:image/jpeg;base64,AAAA', 'here'),
  ('00000000-0000-4000-f000-000000020371', '00000000-0000-4000-b000-000000010371', '00000000-0000-4000-e000-000000020371', '00000000-0000-4000-c000-0000000e0371', pg_temp.u('d'), 'data:image/jpeg;base64,BBBB', 'other job');

UPDATE property_access_invites SET role_label = 'manager', claimed_at = now(), claimed_by = pg_temp.u('c') WHERE id = '00000000-0000-4000-d000-0000000c0371';
DO $$
DECLARE inst uuid := '00000000-0000-4000-b000-000000010371'; n int; got text;
BEGIN
  PERFORM pg_temp.as_user(pg_temp.u('a'));
  INSERT INTO property_documents (instance_id, kind, title, storage_path, uploaded_at) VALUES (inst, 'house-lease', 'Our lease', 'one', now() - interval '1 day'), (inst, 'house-lease', 'Our lease', 'two', now());
  SELECT storage_path INTO got FROM property_documents WHERE kind = 'house-lease' ORDER BY uploaded_at DESC LIMIT 1;
  IF got <> 'two' THEN RAISE EXCEPTION 'the newest lease is not the one in force: %', got; END IF;
  BEGIN INSERT INTO property_documents (instance_id, kind, title, storage_path) VALUES (inst, 'notice', 'x', 'x'); RAISE EXCEPTION 'a paper with no home was kept'; EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN INSERT INTO property_documents (instance_id, kind, title, storage_path, tenancy_id) VALUES (inst, 'house-lease', 'x', 'x', '00000000-0000-4000-c000-0000000e0371'); RAISE EXCEPTION 'the house lease was put where a tenant reads'; EXCEPTION WHEN check_violation THEN NULL; END;

  -- A manager writes leases with it and cannot change it.
  PERFORM pg_temp.as_user(pg_temp.u('c')); SELECT count(*) INTO n FROM property_documents WHERE kind = 'house-lease'; IF n <> 2 THEN RAISE EXCEPTION 'the manager reads % house leases', n; END IF;
  BEGIN INSERT INTO property_documents (instance_id, kind, title, storage_path) VALUES (inst, 'house-lease', 'x', 'x'); RAISE EXCEPTION 'a manager rewrote our lease'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  -- A worker and a tenant never read it.
  PERFORM pg_temp.as_user(pg_temp.u('b')); SELECT count(*) INTO n FROM property_documents WHERE kind = 'house-lease'; IF n <> 0 THEN RAISE EXCEPTION 'a worker reads it'; END IF;
  PERFORM pg_temp.as_user(pg_temp.u('d')); SELECT count(*) INTO n FROM property_documents WHERE kind = 'house-lease'; IF n <> 0 THEN RAISE EXCEPTION 'a tenant reads it'; END IF;
  -- Taken off, the manager stops reading it.
  PERFORM pg_temp.back(); UPDATE property_access_invites SET revoked = true WHERE id = '00000000-0000-4000-d000-0000000c0371';
  PERFORM pg_temp.as_user(pg_temp.u('c')); SELECT count(*) INTO n FROM property_documents WHERE kind = 'house-lease'; IF n <> 0 THEN RAISE EXCEPTION 'a removed manager still reads it'; END IF;
  PERFORM pg_temp.back(); RAISE NOTICE 'OUR OWN LEASE SMOKE: PASS';
END $$;
ROLLBACK;
