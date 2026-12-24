-- 0366 SMOKE -- one living record for every tenant (DR-2291). Needs the chain through 0358, 0357 and 0365.
-- One transaction, ROLLS BACK. PASS prints 'ONE LIVING RECORD SMOKE: PASS'.
BEGIN;
CREATE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0366')::uuid $$;
CREATE FUNCTION pg_temp.as_user(p uuid) RETURNS void LANGUAGE plpgsql AS $$ BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated')::text, true);
  PERFORM set_config('role', 'authenticated', true); END $$;
CREATE FUNCTION pg_temp.back() RETURNS void LANGUAGE plpgsql AS $$ BEGIN PERFORM set_config('role', 'postgres', true); END $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '366@test.local', '', now(), now()
    FROM unnest(ARRAY['a','b','c','d','e']) k;  -- a owner, b manager with tenant contact, c manager without it, d tenant, e another tenant
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010366', 'record-smoke-366', 'Record Smoke', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ('00000000-0000-4000-b000-000000010366', pg_temp.u('a'), 'owner', 'Owner');
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, property_type, status) VALUES
  ('00000000-0000-4000-c000-0000000a0366', '00000000-0000-4000-b000-000000010366', pg_temp.u('a'), 'L1-366', 'One', '1 Record Way', 'single-family', 'paying');
INSERT INTO rental_tenancies (id, instance_id, created_by, rental_ref, property_label, tenant_name, tenant_user_id, monthly_rent, deposit, status) VALUES
  ('00000000-0000-4000-c000-0000000e0366', '00000000-0000-4000-b000-000000010366', pg_temp.u('a'), 'L1-366', 'One', 'Sample Tenant', pg_temp.u('d'), 1, 1, 'active');
INSERT INTO delegated_capabilities (instance_id, grantee_user_id, scope_ref, capability, setting, granted_by, role_label) VALUES
  ('00000000-0000-4000-b000-000000010366', pg_temp.u('b'), '*', 'notice.post', 'allow', pg_temp.u('a'), 'manager'),
  ('00000000-0000-4000-b000-000000010366', pg_temp.u('c'), '*', 'request.manage', 'allow', pg_temp.u('a'), 'manager');

DO $$
DECLARE one uuid := '00000000-0000-4000-c000-0000000e0366'; r record; n int;
BEGIN
  PERFORM pg_temp.as_user(pg_temp.u('a')); PERFORM save_tenancy_details(one, '{"pets":"one cat","vehicles":"blue van","emergencyName":"Aunt"}');
  -- The tenant changes one answer, empties one, and leaves one alone.
  PERFORM pg_temp.as_user(pg_temp.u('d')); PERFORM save_tenancy_details(one, '{"pets":"two cats","vehicles":""}');
  SELECT * INTO r FROM tenancy_details WHERE tenancy_id = one;
  IF r.details <> '{"pets":"two cats","emergencyName":"Aunt"}'::jsonb OR r.filled_role <> 'tenant' THEN RAISE EXCEPTION 'the record reads % by %', r.details, r.filled_role; END IF;
  -- What it was is kept, with who changed it.
  SELECT count(*) INTO n FROM tenancy_details_changes WHERE by_role = 'tenant'
     AND changes = '{"pets":{"was":"one cat","now":"two cats"},"vehicles":{"was":"blue van","now":null}}'::jsonb;
  IF n <> 1 THEN RAISE EXCEPTION 'the change was not kept: %', (SELECT jsonb_agg(changes) FROM tenancy_details_changes); END IF;
  -- Nothing changed is a check, and the writer of the answers stays who it was.
  PERFORM pg_temp.back(); UPDATE tenancy_details SET checked_at = now() - interval '400 days', updated_at = now() - interval '400 days';
  PERFORM pg_temp.as_user(pg_temp.u('b')); PERFORM save_tenancy_details(one, '{"pets":"two cats"}');
  SELECT * INTO r FROM tenancy_details WHERE tenancy_id = one;
  IF r.checked_at < now() - interval '1 day' OR r.checked_role <> 'manager' OR r.filled_role <> 'tenant' OR r.updated_at > now() - interval '399 days' THEN RAISE EXCEPTION 'a check was filed as %', r; END IF;
  -- The manager corrects it under their own name.
  PERFORM save_tenancy_details(one, '{"emergencyPhone":"2175550366"}');
  SELECT count(*) INTO n FROM tenancy_details_changes WHERE by_role = 'manager' AND by_user = pg_temp.u('b'); IF n <> 2 THEN RAISE EXCEPTION 'the manager left % marks', n; END IF;
  BEGIN UPDATE tenancy_details_changes SET changes = '{}'; RAISE EXCEPTION 'a manager rewrote history'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  -- A manager not given tenant contact, and another tenant: nothing read, nothing written.
  FOREACH r.checked_role IN ARRAY ARRAY['c','e'] LOOP
    PERFORM pg_temp.as_user(pg_temp.u(r.checked_role));
    SELECT (SELECT count(*) FROM tenancy_details) + (SELECT count(*) FROM tenancy_details_changes) INTO n; IF n <> 0 THEN RAISE EXCEPTION '% reads % rows', r.checked_role, n; END IF;
    BEGIN PERFORM save_tenancy_details(one, '{"pets":"x"}'); RAISE EXCEPTION '% wrote it', r.checked_role; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  END LOOP;
  PERFORM pg_temp.back();
  RAISE NOTICE 'ONE LIVING RECORD SMOKE: PASS';
END $$;
ROLLBACK;
