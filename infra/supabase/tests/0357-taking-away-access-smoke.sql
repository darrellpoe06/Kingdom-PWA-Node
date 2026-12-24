-- 0357 SMOKE -- taking away access takes it away (DR-2222).
-- Needs the door-work chain through 0310, then 0337 and 0357. One transaction,
-- ROLLS BACK. PASS prints 'TAKING AWAY ACCESS SMOKE: PASS'.
BEGIN;
CREATE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0357')::uuid $$;
CREATE FUNCTION pg_temp.as_user(p uuid) RETURNS void LANGUAGE plpgsql AS $$ BEGIN
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated')::text, true); END $$;
CREATE FUNCTION pg_temp.back() RETURNS void LANGUAGE plpgsql AS $$ BEGIN PERFORM set_config('role', 'postgres', true); END $$;
CREATE FUNCTION pg_temp.sees(who uuid, q text, want int, label text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE n int; BEGIN
  PERFORM pg_temp.as_user(who); EXECUTE q INTO n; PERFORM pg_temp.back();
  IF n <> want THEN RAISE EXCEPTION '%: read %, expected %', label, n, want; END IF; END $$;

INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '357@test.local', '', now(), now()
    FROM unnest(ARRAY['a','b','c','d','e']) k;   -- a owner, b manager, c worker, d tenant, e household
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010357', 'access-smoke-357', 'Access Smoke', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ('00000000-0000-4000-b000-000000010357', pg_temp.u('a'), 'owner', 'Owner');
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, property_type, status) VALUES
  ('00000000-0000-4000-c000-0000000a0357', '00000000-0000-4000-b000-000000010357', pg_temp.u('a'), 'D1-357', 'Door One', '1 Access Way', 'single-family', 'occupied');
INSERT INTO rental_tenancies (id, instance_id, created_by, rental_ref, property_label, tenant_name, tenant_user_id, monthly_rent, deposit, status) VALUES
  ('00000000-0000-4000-c000-0000000e0357', '00000000-0000-4000-b000-000000010357', pg_temp.u('a'), 'D1-357', 'Door One', 'Smoke Tenant', pg_temp.u('d'), 900, 900, 'active');
INSERT INTO tenancy_household (instance_id, tenancy_id, member_user_id, display_name) VALUES ('00000000-0000-4000-b000-000000010357', '00000000-0000-4000-c000-0000000e0357', pg_temp.u('e'), 'Family');
-- The manager was invited twice, by email with rent and by phone without.
INSERT INTO property_access_invites (id, instance_id, email, role_label, tenancy_id, scope_ref, capabilities, display_name, invited_by, claimed_at, claimed_by) VALUES
  ('00000000-0000-4000-d000-0000000b0357', '00000000-0000-4000-b000-000000010357', 'b357@test.local', 'manager',      '00000000-0000-4000-c000-0000000e0357', 'D1-357', ARRAY['request.manage','message.tenant','rentroll.view'], 'Manager', pg_temp.u('a'), now(), pg_temp.u('b')),
  ('00000000-0000-4000-d000-0000000b1357', '00000000-0000-4000-b000-000000010357', '15635550357@phone.poetech.us', 'manager',      '00000000-0000-4000-c000-0000000e0357', 'D1-357', ARRAY['request.manage'], 'Manager', pg_temp.u('a'), now(), pg_temp.u('b')),
  ('00000000-0000-4000-d000-0000000c0357', '00000000-0000-4000-b000-000000010357', 'c357@test.local', 'field_worker', '00000000-0000-4000-c000-0000000e0357', 'D1-357', ARRAY['docs.add'], 'Worker', pg_temp.u('a'), now(), pg_temp.u('c')),
  ('00000000-0000-4000-d000-0000000d0357', '00000000-0000-4000-b000-000000010357', 'd357@test.local', 'tenant',       '00000000-0000-4000-c000-0000000e0357', 'D1-357', '{}', 'Tenant', pg_temp.u('a'), now(), pg_temp.u('d')),
  ('00000000-0000-4000-d000-0000000e0357', '00000000-0000-4000-b000-000000010357', 'e357@test.local', 'household',    '00000000-0000-4000-c000-0000000e0357', 'D1-357', '{}', 'Family', pg_temp.u('a'), now(), pg_temp.u('e'));
INSERT INTO tenancy_worker_access (instance_id, tenancy_id, worker_user_id, enabled_by, active) VALUES ('00000000-0000-4000-b000-000000010357', '00000000-0000-4000-c000-0000000e0357', pg_temp.u('c'), pg_temp.u('a'), true);
SELECT sync_property_access(id) FROM property_access_invites WHERE instance_id = '00000000-0000-4000-b000-000000010357';
INSERT INTO tenant_maintenance_requests (id, instance_id, tenancy_id, title, created_by_role, assigned_to, assigned_to_label) VALUES
  ('00000000-0000-4000-e000-0000000a0357', '00000000-0000-4000-b000-000000010357', '00000000-0000-4000-c000-0000000e0357', 'Leak', 'landlord', pg_temp.u('c'), 'Worker');
INSERT INTO tenant_messages (instance_id, tenancy_id, from_role, body, sender_user_id) VALUES ('00000000-0000-4000-b000-000000010357', '00000000-0000-4000-c000-0000000e0357', 'tenant', 'Smoke message', pg_temp.u('d'));
INSERT INTO rent_records (instance_id, tenancy_id, amount, method, for_period, status, reported_by_role) VALUES ('00000000-0000-4000-b000-000000010357', '00000000-0000-4000-c000-0000000e0357', 900, 'cash', '2026-12', 'reported', 'landlord');

DO $$
DECLARE jobs text := 'SELECT count(*) FROM tenant_maintenance_requests'; msgs text := 'SELECT count(*) FROM tenant_messages'; rent text := 'SELECT count(*) FROM rent_records';
        notes text := 'SELECT count(*) FROM tenancy_notes'; mine text := 'SELECT count(*) FROM my_assigned_work_orders()'; n int;
        inst uuid := '00000000-0000-4000-b000-000000010357'; ten uuid := '00000000-0000-4000-c000-0000000e0357';
BEGIN
  PERFORM pg_temp.sees(pg_temp.u('b'), jobs, 1, 'the manager before'); PERFORM pg_temp.sees(pg_temp.u('b'), rent, 1, 'the manager reads rent before');
  PERFORM pg_temp.sees(pg_temp.u('c'), mine, 1, 'the worker before');  PERFORM pg_temp.sees(pg_temp.u('d'), msgs, 1, 'the tenant before');

  -- A family note, and an ordinary one.
  PERFORM pg_temp.as_user(pg_temp.u('a'));
  INSERT INTO tenancy_notes (instance_id, tenancy_id, author_user_id, author_role, body, family_only) VALUES (inst, ten, pg_temp.u('a'), 'landlord', 'Only us', true), (inst, ten, pg_temp.u('a'), 'landlord', 'Everyone', false);
  PERFORM pg_temp.back();
  PERFORM pg_temp.sees(pg_temp.u('a'), notes, 2, 'the owner reads both notes'); PERFORM pg_temp.sees(pg_temp.u('b'), notes, 1, 'the manager reads the family note');
  PERFORM pg_temp.sees(pg_temp.u('c'), notes, 1, 'the worker reads the family note'); PERFORM pg_temp.sees(pg_temp.u('d'), notes, CASE WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'tenancy_notes' AND column_name = 'for_tenant') THEN 0 ELSE 1 END, 'the tenant reads our note'); -- none of ours from 0368
  BEGIN
    PERFORM pg_temp.as_user(pg_temp.u('b'));
    INSERT INTO tenancy_notes (instance_id, tenancy_id, author_user_id, author_role, body, family_only) VALUES (inst, ten, pg_temp.u('b'), 'manager', 'x', true);
    RAISE EXCEPTION 'a manager wrote a family note';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM pg_temp.back();

  -- The owner unchecks rent, through his own seat; the manager cannot check it back.
  PERFORM pg_temp.as_user(pg_temp.u('a'));
  UPDATE property_access_invites SET capabilities = ARRAY['request.manage','message.tenant'] WHERE id = '00000000-0000-4000-d000-0000000b0357';
  PERFORM pg_temp.as_user(pg_temp.u('b'));
  UPDATE property_access_invites SET capabilities = ARRAY['rentroll.view'] WHERE id = '00000000-0000-4000-d000-0000000b0357';
  GET DIAGNOSTICS n = ROW_COUNT; PERFORM pg_temp.back();
  IF n <> 0 THEN RAISE EXCEPTION 'the manager changed her own check marks'; END IF;
  PERFORM pg_temp.sees(pg_temp.u('b'), rent, 0, 'rent after it was unchecked'); PERFORM pg_temp.sees(pg_temp.u('b'), msgs, 1, 'messages still checked');

  -- One of two invitations taken back leaves what the other gives; both leave nothing.
  UPDATE property_access_invites SET revoked = true WHERE id = '00000000-0000-4000-d000-0000000b0357';
  PERFORM pg_temp.sees(pg_temp.u('b'), jobs, 1, 'the second invitation still stands'); PERFORM pg_temp.sees(pg_temp.u('b'), msgs, 0, 'messages came from the first');
  UPDATE property_access_invites SET revoked = true WHERE instance_id = inst;
  PERFORM pg_temp.sees(pg_temp.u('b'), jobs, 0, 'the removed manager reads work'); PERFORM pg_temp.sees(pg_temp.u('b'), notes, 0, 'the removed manager reads notes');
  PERFORM pg_temp.sees(pg_temp.u('c'), jobs, 0, 'the removed worker reads his old job'); PERFORM pg_temp.sees(pg_temp.u('c'), mine, 0, 'the removed worker lists his old job');
  PERFORM pg_temp.sees(pg_temp.u('c'), msgs, 0, 'the removed worker reads messages');
  PERFORM pg_temp.sees(pg_temp.u('d'), msgs, 0, 'the removed tenant reads messages'); PERFORM pg_temp.sees(pg_temp.u('e'), msgs, 0, 'the removed household reads messages');
  SELECT count(*) INTO n FROM tenant_maintenance_requests WHERE assigned_to = pg_temp.u('c');
  IF n <> 1 THEN RAISE EXCEPTION 'the record of who had the job was lost'; END IF;

  -- Given back, it comes back.
  UPDATE property_access_invites SET revoked = false WHERE instance_id = inst;
  PERFORM pg_temp.sees(pg_temp.u('b'), msgs, 1, 'the restored manager'); PERFORM pg_temp.sees(pg_temp.u('c'), mine, 1, 'the restored worker');
  PERFORM pg_temp.sees(pg_temp.u('d'), msgs, 1, 'the restored tenant'); PERFORM pg_temp.sees(pg_temp.u('e'), msgs, 1, 'the restored household');
  RAISE NOTICE 'TAKING AWAY ACCESS SMOKE: PASS';
END $$;
ROLLBACK;
