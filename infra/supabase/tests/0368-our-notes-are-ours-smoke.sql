-- 0368 SMOKE -- our notes are ours, and the tenant is kept told (DR-2294). Needs the chain through 0367.
-- One transaction, ROLLS BACK. PASS prints 'OUR NOTES ARE OURS SMOKE: PASS'.
BEGIN;
CREATE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0368')::uuid $$;
CREATE FUNCTION pg_temp.as_user(p uuid) RETURNS void LANGUAGE plpgsql AS $$ BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated')::text, true);
  PERFORM set_config('role', 'authenticated', true); END $$;
CREATE FUNCTION pg_temp.back() RETURNS void LANGUAGE plpgsql AS $$ BEGIN PERFORM set_config('role', 'postgres', true); END $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '368@test.local', '', now(), now()
    FROM unnest(ARRAY['a','b','c','d','e']) k;  -- a owner, b manager, c worker, d tenant, e their household
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010368', 'ours-smoke-368', 'Ours Smoke', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ('00000000-0000-4000-b000-000000010368', pg_temp.u('a'), 'owner', 'Owner');
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, property_type, status) VALUES
  ('00000000-0000-4000-c000-0000000a0368', '00000000-0000-4000-b000-000000010368', pg_temp.u('a'), 'N1-368', 'One', '1 Note Way', 'single-family', 'paying');
INSERT INTO rental_tenancies (id, instance_id, created_by, rental_ref, property_label, tenant_name, tenant_user_id, monthly_rent, deposit, status, lease_start) VALUES
  ('00000000-0000-4000-c000-0000000e0368', '00000000-0000-4000-b000-000000010368', pg_temp.u('a'), 'N1-368', 'One', 'Sample', pg_temp.u('d'), 1, 1, 'active', current_date - 400);
INSERT INTO tenancy_household (tenancy_id, instance_id, member_user_id, active) VALUES ('00000000-0000-4000-c000-0000000e0368', '00000000-0000-4000-b000-000000010368', pg_temp.u('e'), true);
INSERT INTO delegated_capabilities (instance_id, grantee_user_id, scope_ref, capability, setting, granted_by, role_label)
  SELECT '00000000-0000-4000-b000-000000010368'::uuid, pg_temp.u('b'), '*', c, 'allow', pg_temp.u('a'), 'manager' FROM unnest(ARRAY['request.manage', 'message.tenant']) c
  UNION ALL SELECT '00000000-0000-4000-b000-000000010368'::uuid, pg_temp.u('c'), '*', c, 'allow', pg_temp.u('a'), 'field_worker' FROM unnest(ARRAY['property.history', 'docs.add']) c;
INSERT INTO tenant_maintenance_requests (id, instance_id, tenancy_id, title, created_by, created_by_role, status) VALUES
  ('00000000-0000-4000-e000-000000010368', '00000000-0000-4000-b000-000000010368', '00000000-0000-4000-c000-0000000e0368', 'Stain on the ceiling', pg_temp.u('d'), 'tenant', 'submitted');
INSERT INTO tenancy_notes (instance_id, tenancy_id, request_id, author_user_id, author_role, body) VALUES
  ('00000000-0000-4000-b000-000000010368', '00000000-0000-4000-c000-0000000e0368', '00000000-0000-4000-e000-000000010368', pg_temp.u('c'), 'worker', 'Could be the roof, could be nothing'),
  ('00000000-0000-4000-b000-000000010368', '00000000-0000-4000-c000-0000000e0368', NULL, pg_temp.u('a'), 'landlord', 'Decide after we look'),
  ('00000000-0000-4000-b000-000000010368', '00000000-0000-4000-c000-0000000e0368', NULL, pg_temp.u('d'), 'tenant', 'Mine');
INSERT INTO request_documentation (instance_id, request_id, tenancy_id, author_user_id, note) VALUES
  ('00000000-0000-4000-b000-000000010368', '00000000-0000-4000-e000-000000010368', '00000000-0000-4000-c000-0000000e0368', pg_temp.u('d'), 'my picture'),
  ('00000000-0000-4000-b000-000000010368', '00000000-0000-4000-e000-000000010368', '00000000-0000-4000-c000-0000000e0368', pg_temp.u('c'), 'a guess');

DO $$
DECLARE job uuid := '00000000-0000-4000-e000-000000010368'; ten uuid := '00000000-0000-4000-c000-0000000e0368'; inst uuid := '00000000-0000-4000-b000-000000010368';
        k text; n int; m int; b text;
BEGIN
  -- The tenant's side reads its own words and nothing of ours, old notes included.
  FOREACH k IN ARRAY ARRAY['d', 'e'] LOOP
    PERFORM pg_temp.as_user(pg_temp.u(k)); SELECT count(*) INTO n FROM tenancy_notes; SELECT count(*) INTO m FROM request_documentation;
    IF n <> 1 OR m <> 1 THEN RAISE EXCEPTION 'the tenant side (%) reads % notes and % job notes', k, n, m; END IF;
  END LOOP;
  -- The team reads all of it.
  FOREACH k IN ARRAY ARRAY['a', 'b', 'c'] LOOP
    PERFORM pg_temp.as_user(pg_temp.u(k)); SELECT count(*) INTO n FROM tenancy_notes; SELECT count(*) INTO m FROM request_documentation;
    IF n <> 3 OR m <> 2 THEN RAISE EXCEPTION 'the team (%) reads % notes and % job notes', k, n, m; END IF;
  END LOOP;
  -- A worker does not write to the tenant, whatever role he writes it as. A manager does.
  FOREACH b IN ARRAY ARRAY['worker', 'manager'] LOOP
    BEGIN PERFORM pg_temp.as_user(pg_temp.u('c')); INSERT INTO tenant_messages (instance_id, tenancy_id, sender_user_id, from_role, body) VALUES (inst, ten, pg_temp.u('c'), b, 'The roof is gone'); RAISE EXCEPTION 'a worker wrote to the tenant as %', b;
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  END LOOP;
  PERFORM pg_temp.as_user(pg_temp.u('b')); INSERT INTO tenant_messages (instance_id, tenancy_id, sender_user_id, from_role, body) VALUES (inst, ten, pg_temp.u('b'), 'manager', 'We are on it');
  -- The update reaches the tenant, with the day. A worker and the tenant cannot send one.
  PERFORM tell_tenant(job, 'We are taking care of it.', DATE '2027-01-04');
  PERFORM pg_temp.as_user(pg_temp.u('d')); SELECT count(*), max(body) FILTER (WHERE for_tenant) INTO n, b FROM tenancy_notes;
  IF n <> 2 OR b <> 'We are taking care of it. Expected by January 4, 2027.' THEN RAISE EXCEPTION 'the tenant reads % and "%"', n, b; END IF;
  IF (SELECT expected_on FROM tenant_maintenance_requests WHERE id = job) <> DATE '2027-01-04' THEN RAISE EXCEPTION 'the day was not kept'; END IF;
  FOREACH k IN ARRAY ARRAY['c', 'd'] LOOP
    BEGIN PERFORM pg_temp.as_user(pg_temp.u(k)); PERFORM tell_tenant(job, 'x', NULL); RAISE EXCEPTION '% updated the tenant', k; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  END LOOP;
  PERFORM pg_temp.back(); RAISE NOTICE 'OUR NOTES ARE OURS SMOKE: PASS';
END $$;
ROLLBACK;
