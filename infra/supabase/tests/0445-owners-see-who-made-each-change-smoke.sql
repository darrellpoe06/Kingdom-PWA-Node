-- 0445 SMOKE — an owner reads who made a change; the tenant, a member and a stranger read no name. Made-up people only. Rolls back.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0445')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '0445@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c', 'd']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 'homes-0445', 'Homes', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('1'), pg_temp.u('a'), 'owner', 'June Park'), (pg_temp.u('1'), pg_temp.u('b'), 'member', 'Ray Holt');
INSERT INTO rental_tenancies (id, instance_id, tenant_name, tenant_user_id) VALUES (pg_temp.u('3'), pg_temp.u('1'), 'Tia Cole', pg_temp.u('c'));
INSERT INTO tenancy_details_changes (tenancy_id, instance_id, changes, by_user, by_role) VALUES (pg_temp.u('3'), pg_temp.u('1'), '{"cell": {"was": "", "now": "1"}}', pg_temp.u('a'), 'landlord');
CREATE OR REPLACE FUNCTION pg_temp.reads(k text, expected text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  SELECT coalesce(string_agg(DISTINCT name, ', '), 'none') INTO n FROM who_made_changes(pg_temp.u('3'));
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true);
  IF n <> expected THEN RAISE EXCEPTION 'WHO CHANGED SMOKE FAIL: person % reads %', k, n; END IF;
END $$;
SELECT pg_temp.reads('a', 'June Park'), pg_temp.reads('b', 'none'), pg_temp.reads('c', 'none'), pg_temp.reads('d', 'none');
SELECT 'WHO CHANGED SMOKE: PASS';
ROLLBACK;
