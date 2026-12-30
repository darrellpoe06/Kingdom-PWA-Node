-- 0358 SMOKE -- the tenant form (DR-2246). Needs the chain through 0357
-- with 0275. One transaction, ROLLS BACK. PASS prints 'TENANT FORM SMOKE: PASS'.
BEGIN;
CREATE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0358')::uuid $$;
CREATE FUNCTION pg_temp.as_user(p uuid) RETURNS void LANGUAGE plpgsql AS $$ BEGIN
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated')::text, true); END $$;
CREATE FUNCTION pg_temp.back() RETURNS void LANGUAGE plpgsql AS $$ BEGIN PERFORM set_config('role', 'postgres', true); END $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', e, '', now(), now()
    FROM (VALUES ('a', 'a358@test.local'), ('b', '12175550358@phone.poetech.us'), ('c', 'c358@test.local'), ('d', 'd358@test.local')) v(k, e);  -- a owner, b invited, c not invited, d stranger
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010358', 'form-smoke-358', 'Form Smoke', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ('00000000-0000-4000-b000-000000010358', pg_temp.u('a'), 'owner', 'Owner');
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, property_type, status) VALUES
  ('00000000-0000-4000-c000-0000000a0358', '00000000-0000-4000-b000-000000010358', pg_temp.u('a'), 'F1-358', 'One', '1 Form Way', 'single-family', 'occupied'),
  ('00000000-0000-4000-c000-0000000b0358', '00000000-0000-4000-b000-000000010358', pg_temp.u('a'), 'F2-358', 'Two', '2 Form Way', 'single-family', 'occupied');
INSERT INTO rental_tenancies (id, instance_id, created_by, rental_ref, property_label, tenant_name, tenant_phone, monthly_rent, deposit, status) VALUES
  ('00000000-0000-4000-c000-0000000e0358', '00000000-0000-4000-b000-000000010358', pg_temp.u('a'), 'F1-358', 'One', 'Invited Tenant', NULL, 900, 900, 'active'),
  ('00000000-0000-4000-c000-0000000f0358', '00000000-0000-4000-b000-000000010358', pg_temp.u('a'), 'F2-358', 'Two', 'Other Tenant', NULL, 800, 800, 'active');
INSERT INTO property_access_invites (instance_id, email, role_label, tenancy_id, scope_ref, display_name, invited_by) VALUES
  ('00000000-0000-4000-b000-000000010358', '12175550358@phone.poetech.us', 'tenant', '00000000-0000-4000-c000-0000000e0358', 'F1-358', 'Invited Tenant', pg_temp.u('a'));

DO $$
DECLARE said text; n int; d jsonb; r uuid;
        one uuid := '00000000-0000-4000-c000-0000000a0358'; two uuid := '00000000-0000-4000-c000-0000000b0358';
BEGIN
  -- INVITED: one send, and they are in, with their answers on the tenancy.
  PERFORM pg_temp.as_user(pg_temp.u('b'));
  said := submit_tenant_form(one, 'Invited', 'Tenant', '(217) 555-0358', '', '{"movedIn":"2024-05-01","pets":"one cat","ssn":"000-00-0000"}');
  IF said <> 'in' THEN RAISE EXCEPTION 'an invited tenant was told %', said; END IF;
  SELECT count(*) INTO n FROM rental_tenancies; IF n <> 1 THEN RAISE EXCEPTION 'the invited tenant reads % homes, not 1', n; END IF;
  SELECT details INTO d FROM tenancy_details;
  IF d ->> 'pets' <> 'one cat' OR d ? 'ssn' THEN RAISE EXCEPTION 'the answers were not kept as asked: %', d; END IF;
  -- Sent again, it corrects; it does not fail or double.
  said := submit_tenant_form(one, 'Invited', 'Tenant', '(217) 555-0358', '', '{"pets":"two cats"}');
  SELECT details INTO d FROM tenancy_details;
  IF said <> 'in' OR d ->> 'pets' <> 'two cats' OR d ->> 'movedIn' <> '2024-05-01' THEN RAISE EXCEPTION 'a second send lost something: % %', said, d; END IF;
  PERFORM pg_temp.back();
  SELECT count(*) INTO n FROM rental_tenancies WHERE id = '00000000-0000-4000-c000-0000000e0358' AND tenant_phone = '(217) 555-0358' AND tenant_name = 'Invited Tenant';
  IF n <> 1 THEN RAISE EXCEPTION 'the blank phone was not filled, or the name was changed'; END IF;

  -- NOT INVITED: it waits, opens nothing, and cannot let itself in.
  PERFORM pg_temp.as_user(pg_temp.u('c'));
  said := submit_tenant_form(two, 'Not', 'Invited', '2175550399', '', '{"vehicles":"blue van"}');
  IF said <> 'waiting' THEN RAISE EXCEPTION 'an uninvited person was told %', said; END IF;
  SELECT count(*) INTO n FROM rental_tenancies; IF n <> 0 THEN RAISE EXCEPTION 'a waiting person reads % homes', n; END IF;
  BEGIN
    UPDATE tenant_portal_requests SET status = 'approved', linked_tenancy_id = '00000000-0000-4000-c000-0000000f0358' WHERE requested_by = pg_temp.u('c');
    RAISE EXCEPTION 'they approved themselves';
  EXCEPTION WHEN check_violation OR insufficient_privilege THEN NULL; END;
  BEGIN
    PERFORM save_tenancy_details('00000000-0000-4000-c000-0000000f0358', '{"pets":"x"}'); RAISE EXCEPTION 'a stranger described a home';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM pg_temp.as_user(pg_temp.u('d'));
  SELECT count(*) INTO n FROM tenancy_details; IF n <> 0 THEN RAISE EXCEPTION 'a stranger reads tenants'' answers'; END IF;
  SELECT count(*) INTO n FROM tenant_portal_requests; IF n <> 0 THEN RAISE EXCEPTION 'a stranger reads who asked'; END IF;

  -- THE LANDLORD sees both, says yes to one, and fills in another himself.
  PERFORM pg_temp.as_user(pg_temp.u('a'));
  SELECT count(*) INTO n FROM tenant_portal_requests; IF n < 2 THEN RAISE EXCEPTION 'the landlord reads % forms', n; END IF;
  SELECT id INTO r FROM tenant_portal_requests WHERE requested_by = pg_temp.u('c');
  PERFORM decide_portal_request(r, 'approved', '00000000-0000-4000-c000-0000000f0358');
  PERFORM save_tenancy_details('00000000-0000-4000-c000-0000000f0358', '{"emergencyName":"Aunt Sample"}');
  SELECT details INTO d FROM tenancy_details WHERE tenancy_id = '00000000-0000-4000-c000-0000000f0358';
  IF d ->> 'vehicles' <> 'blue van' OR d ->> 'emergencyName' <> 'Aunt Sample' THEN RAISE EXCEPTION 'the yes did not file the answers: %', d; END IF;
  PERFORM pg_temp.as_user(pg_temp.u('c'));
  SELECT count(*) INTO n FROM rental_tenancies; IF n <> 1 THEN RAISE EXCEPTION 'after the yes they read % homes', n; END IF;
  PERFORM pg_temp.back();
  RAISE NOTICE 'TENANT FORM SMOKE: PASS';
END $$;
ROLLBACK;
