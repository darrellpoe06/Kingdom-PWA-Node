-- 0428 SMOKE — a manager adds and corrects, and removes nothing. Rolls back. PASS prints 'ONLY THE OWNERS SMOKE: PASS'.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0428')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '0428@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c', 'd']) k;
-- a owns it, b is the other owner's seat (admin), c manages every rental, d is the tenant
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('e'), 'rentals-0428', 'Rentals', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('e'), pg_temp.u('a'), 'owner', 'A'), (pg_temp.u('e'), pg_temp.u('b'), 'admin', 'B');
INSERT INTO rentals (id, instance_id, created_by, slug, address) VALUES (pg_temp.u('1'), pg_temp.u('e'), pg_temp.u('a'), 'r-0428', '1 Sample Street');
INSERT INTO rental_tenancies (id, instance_id, rental_ref, tenant_name, tenant_phone, tenant_user_id) VALUES (pg_temp.u('2'), pg_temp.u('e'), 'r-0428', 'Dana Reed', '5550100428', pg_temp.u('d'));
INSERT INTO tenancy_details (tenancy_id, instance_id, details) VALUES (pg_temp.u('2'), pg_temp.u('e'), '{"emergency":{"name":"Lee","phone":"5550100429"},"pets":["cat","dog"]}');
INSERT INTO rental_applications (id, instance_id, rental_id, applicant_name, applicant_phone, answers) VALUES (pg_temp.u('3'), pg_temp.u('e'), pg_temp.u('1'), 'Sam Hill', '5550100430', '{"income":"4000","notes":""}');
INSERT INTO property_documents (id, instance_id, rental_ref, tenancy_id, kind, title, storage_path) VALUES (pg_temp.u('4'), pg_temp.u('e'), pg_temp.u('1'), pg_temp.u('2'), 'other', 'Lease', 'data:text/plain;base64,eA==');
INSERT INTO tenant_maintenance_requests (id, instance_id, tenancy_id, rental_id, title, detail) VALUES (pg_temp.u('5'), pg_temp.u('e'), pg_temp.u('2'), pg_temp.u('1'), 'Leak', 'Under the sink');
INSERT INTO property_access_invites (instance_id, email, role_label, scope_ref, capabilities, display_name, claimed_by, claimed_at)
VALUES (pg_temp.u('e'), 'c0428@test.local', 'manager', '*', ARRAY['request.manage','message.tenant','notice.post','rentroll.view','rent.confirm','rent.adjust','application.review','property.history','docs.add'], 'Cora', pg_temp.u('c'), now());
INSERT INTO delegated_capabilities (instance_id, grantee_user_id, scope_ref, capability, setting, granted_by, role_label)
SELECT pg_temp.u('e'), pg_temp.u('c'), '*', c, 'allow', pg_temp.u('a'), 'manager' FROM unnest(ARRAY['request.manage','message.tenant','notice.post','rentroll.view','rent.confirm','rent.adjust','application.review','property.history','docs.add']) c
ON CONFLICT DO NOTHING;
-- The walls below are the subject, so the doors above them stand open for this test: a policy opened by mistake must not matter.
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['rental_tenancies', 'tenancy_details', 'rental_applications', 'property_documents', 'tenant_maintenance_requests', 'rentals'] LOOP
    EXECUTE format('CREATE POLICY open_0428 ON public.%I FOR ALL TO authenticated USING (true) WITH CHECK (true)', t); EXECUTE format('GRANT ALL ON public.%I TO authenticated', t);
  END LOOP; END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'ONLY THE OWNERS SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.does(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n int;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q; GET DIAGNOSTICS n = ROW_COUNT; EXCEPTION WHEN insufficient_privilege THEN n := -1; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true);
  RETURN CASE n WHEN -1 THEN 'refused' WHEN 0 THEN 'nothing' ELSE 'done' END;
END $$;
DO $$
DECLARE q text;
BEGIN
  FOREACH q IN ARRAY ARRAY[
    format('DELETE FROM rental_applications WHERE id = %L', pg_temp.u('3')), format('DELETE FROM rental_tenancies WHERE id = %L', pg_temp.u('2')),
    format('DELETE FROM tenancy_details WHERE tenancy_id = %L', pg_temp.u('2')), format('DELETE FROM property_documents WHERE id = %L', pg_temp.u('4')),
    format('DELETE FROM tenant_maintenance_requests WHERE id = %L', pg_temp.u('5')), format('DELETE FROM rentals WHERE id = %L', pg_temp.u('1')),
    format('UPDATE property_documents SET archived_at = now() WHERE id = %L', pg_temp.u('4')),
    format('UPDATE rental_tenancies SET tenant_phone = NULL WHERE id = %L', pg_temp.u('2')), format('UPDATE rental_tenancies SET tenant_name = '' '' WHERE id = %L', pg_temp.u('2')),
    format('UPDATE tenancy_details SET details = details - ''emergency'' WHERE tenancy_id = %L', pg_temp.u('2')),
    format('UPDATE tenancy_details SET details = jsonb_set(details, ''{emergency,phone}'', ''""'') WHERE tenancy_id = %L', pg_temp.u('2')),
    format('UPDATE tenancy_details SET details = jsonb_set(details, ''{pets}'', ''["cat"]'') WHERE tenancy_id = %L', pg_temp.u('2')),
    format('UPDATE rental_applications SET answers = ''{}'' WHERE id = %L', pg_temp.u('3')), format('UPDATE rental_applications SET applicant_phone = '''' WHERE id = %L', pg_temp.u('3')),
    format('UPDATE tenant_maintenance_requests SET detail = NULL WHERE id = %L', pg_temp.u('5'))] LOOP
    PERFORM pg_temp.want(pg_temp.does('c', q), 'refused', 'a manager: ' || q);
  END LOOP;
  -- The work goes on: a correction, an addition, a job moved along, a decision on an application.
  FOREACH q IN ARRAY ARRAY[
    format('UPDATE rental_tenancies SET tenant_phone = ''5550100499'' WHERE id = %L', pg_temp.u('2')), format('UPDATE tenancy_details SET details = details || ''{"car":"blue"}'' WHERE tenancy_id = %L', pg_temp.u('2')),
    format('UPDATE tenant_maintenance_requests SET status = ''in-progress'', assigned_to_label = NULL WHERE id = %L', pg_temp.u('5')),
    format('UPDATE rental_applications SET status = ''reviewing'' WHERE id = %L', pg_temp.u('3')), format('UPDATE property_documents SET title = ''Signed lease'' WHERE id = %L', pg_temp.u('4'))] LOOP
    PERFORM pg_temp.want(pg_temp.does('c', q), 'done', 'a manager still works: ' || q);
  END LOOP;
  PERFORM pg_temp.want(pg_temp.does('d', format('UPDATE tenancy_details SET details = details - ''car'' WHERE tenancy_id = %L', pg_temp.u('2'))), 'done', 'a tenant keeps their own details');
  PERFORM pg_temp.want(pg_temp.does('a', format('UPDATE property_documents SET archived_at = now() WHERE id = %L', pg_temp.u('4'))), 'done', 'an owner puts away');
  PERFORM pg_temp.want(pg_temp.does('b', format('UPDATE rental_tenancies SET tenant_phone = NULL WHERE id = %L', pg_temp.u('2'))), 'done', 'and so does the other');
  PERFORM pg_temp.want(pg_temp.does('b', format('DELETE FROM rental_applications WHERE id = %L', pg_temp.u('3'))), 'done', 'and deletes');
  RAISE NOTICE 'ONLY THE OWNERS SMOKE: PASS';
END $$;
ROLLBACK;
