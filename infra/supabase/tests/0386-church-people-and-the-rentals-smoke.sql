-- SMOKE — nobody in a church hears about a landlord's rentals (DR-2329). Rolls back.
-- PASS prints 'CHURCH AND RENTALS SMOKE: PASS'. o landlord; a church owner, b church admin,
-- c church member, d church viewer, e signed in and in no church, n not signed in.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-c000-00000' || lpad(to_hex(ascii(k)), 3, '0') || '2329')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '2329@test.local', '', now(), now() FROM unnest(ARRAY['o','a','b','c','d','e']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 'rent-2329', 'Homes Co', 'landlord'), (pg_temp.u('2'), 'church-2329', 'Smoke Church', 'church') ON CONFLICT DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('1'), pg_temp.u('o'), 'owner', 'O'), (pg_temp.u('2'), pg_temp.u('o'), 'owner', 'O'),
  (pg_temp.u('2'), pg_temp.u('a'), 'owner', 'A'), (pg_temp.u('2'), pg_temp.u('b'), 'admin', 'B'), (pg_temp.u('2'), pg_temp.u('c'), 'member', 'C'), (pg_temp.u('2'), pg_temp.u('d'), 'viewer', 'D') ON CONFLICT DO NOTHING;
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, property_type, status) VALUES (pg_temp.u('3'), pg_temp.u('1'), pg_temp.u('o'), 'R-2329', 'One', '1 Smoke Way', 'single-family', 'paying');
INSERT INTO rental_applications (id, instance_id, rental_id, applicant_name, answers) VALUES (pg_temp.u('4'), pg_temp.u('1'), pg_temp.u('3'), 'Ann Lee', '{}');
INSERT INTO tenant_portal_requests (instance_id, requested_by, first_name, last_name, phone) VALUES (pg_temp.u('1'), pg_temp.u('o'), 'Ann', 'Lee', '2175550100');
CREATE OR REPLACE FUNCTION pg_temp.sees(k text, t text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', CASE WHEN k = 'n' THEN 'anon' ELSE 'authenticated' END, true);
  PERFORM set_config('request.jwt.claims', CASE WHEN k = 'n' THEN '{}' ELSE json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text END, true);
  BEGIN EXECUTE format('SELECT count(*)::text FROM %I WHERE instance_id = %L', t, pg_temp.u('1')) INTO n; EXCEPTION WHEN insufficient_privilege THEN n := '0'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
DO $$
DECLARE k text; t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['rental_applications', 'tenant_portal_requests', 'rentals'] LOOP
    IF pg_temp.sees('o', t) <> '1' THEN RAISE EXCEPTION 'CHURCH AND RENTALS SMOKE FAIL: the landlord does not read their own %', t; END IF;
    FOREACH k IN ARRAY ARRAY['a', 'b', 'c', 'd', 'e', 'n'] LOOP
      IF pg_temp.sees(k, t) <> '0' THEN RAISE EXCEPTION 'CHURCH AND RENTALS SMOKE FAIL: % reads %', k, t; END IF;
    END LOOP;
  END LOOP;
  RAISE NOTICE 'CHURCH AND RENTALS SMOKE: PASS';
END $$;
ROLLBACK;
