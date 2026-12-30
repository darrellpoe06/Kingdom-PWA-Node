-- 0369 SMOKE -- we deal in respect (DR-2295). Needs the chain through 0368.
-- One transaction, ROLLS BACK. PASS prints 'WE DEAL IN RESPECT SMOKE: PASS'.
BEGIN;
CREATE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0369')::uuid $$;
CREATE FUNCTION pg_temp.as_user(p uuid) RETURNS void LANGUAGE plpgsql AS $$ BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated')::text, true);
  PERFORM set_config('role', 'authenticated', true); END $$;
CREATE FUNCTION pg_temp.back() RETURNS void LANGUAGE plpgsql AS $$ BEGIN PERFORM set_config('role', 'postgres', true); END $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '369@test.local', '', now(), now()
    FROM unnest(ARRAY['a','b','c','d','e']) k;  -- a owner, b manager, c worker, d tenant, e their household
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010369', 'respect-smoke-369', 'Respect Smoke', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ('00000000-0000-4000-b000-000000010369', pg_temp.u('a'), 'owner', 'Owner');
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, property_type, status) VALUES
  ('00000000-0000-4000-c000-0000000a0369', '00000000-0000-4000-b000-000000010369', pg_temp.u('a'), 'N1-369', 'One', '1 Note Way', 'single-family', 'paying');
INSERT INTO rental_tenancies (id, instance_id, created_by, rental_ref, property_label, tenant_name, tenant_user_id, monthly_rent, deposit, status, lease_start) VALUES
  ('00000000-0000-4000-c000-0000000e0369', '00000000-0000-4000-b000-000000010369', pg_temp.u('a'), 'N1-369', 'One', 'Sample', pg_temp.u('d'), 1, 1, 'active', current_date - 400);
INSERT INTO tenancy_household (tenancy_id, instance_id, member_user_id, active) VALUES ('00000000-0000-4000-c000-0000000e0369', '00000000-0000-4000-b000-000000010369', pg_temp.u('e'), true);
INSERT INTO delegated_capabilities (instance_id, grantee_user_id, scope_ref, capability, setting, granted_by, role_label)
  SELECT '00000000-0000-4000-b000-000000010369'::uuid, pg_temp.u('b'), '*', c, 'allow', pg_temp.u('a'), 'manager' FROM unnest(ARRAY['request.manage', 'message.tenant']) c
  UNION ALL SELECT '00000000-0000-4000-b000-000000010369'::uuid, pg_temp.u('c'), '*', c, 'allow', pg_temp.u('a'), 'field_worker' FROM unnest(ARRAY['property.history', 'docs.add']) c;
INSERT INTO tenant_messages (id, instance_id, tenancy_id, sender_user_id, from_role, body) VALUES
  ('00000000-0000-4000-f000-0000000b0369', '00000000-0000-4000-b000-000000010369', '00000000-0000-4000-c000-0000000e0369', pg_temp.u('b'), 'manager', 'You people never listen'),
  ('00000000-0000-4000-f000-0000000d0369', '00000000-0000-4000-b000-000000010369', '00000000-0000-4000-c000-0000000e0369', pg_temp.u('d'), 'tenant', 'Shut up');

DO $$
DECLARE hers uuid := '00000000-0000-4000-f000-0000000b0369'; his uuid := '00000000-0000-4000-f000-0000000d0369'; n int;
BEGIN
  -- Each side marks the other's words, and never their own.
  PERFORM pg_temp.as_user(pg_temp.u('d')); PERFORM write_message_mark(hers, 'She talks down to us', false);
  PERFORM pg_temp.as_user(pg_temp.u('b')); PERFORM write_message_mark(his, NULL, false);
  BEGIN PERFORM write_message_mark(hers, NULL, false); RAISE EXCEPTION 'a manager marked herself'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  -- The manager reads the mark she made, and is not told about the one on her.
  SELECT count(*) INTO n FROM message_marks; IF n <> 1 THEN RAISE EXCEPTION 'the manager reads % marks', n; END IF;
  SELECT count(*) INTO n FROM message_marks WHERE message_id = hers; IF n <> 0 THEN RAISE EXCEPTION 'the manager reads who marked her'; END IF;
  -- The owner reads both.
  PERFORM pg_temp.as_user(pg_temp.u('a')); SELECT count(*) INTO n FROM message_marks; IF n <> 2 THEN RAISE EXCEPTION 'the owner reads % marks', n; END IF;
  -- Written only through the function, taken back by whoever made it, closed to someone not on the thread.
  BEGIN PERFORM pg_temp.as_user(pg_temp.u('d')); DELETE FROM message_marks; RAISE EXCEPTION 'marks are deleted by hand'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM pg_temp.as_user(pg_temp.u('d')); PERFORM write_message_mark(hers, NULL, true); PERFORM pg_temp.back(); SELECT count(*) INTO n FROM message_marks WHERE message_id = hers; IF n <> 0 THEN RAISE EXCEPTION 'the mark stayed'; END IF;
  UPDATE rental_tenancies SET tenant_user_id = NULL WHERE id = '00000000-0000-4000-c000-0000000e0369';
  BEGIN PERFORM pg_temp.as_user(pg_temp.u('d')); PERFORM write_message_mark(hers, NULL, false); RAISE EXCEPTION 'someone off the thread marked it'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM pg_temp.back(); RAISE NOTICE 'WE DEAL IN RESPECT SMOKE: PASS';
END $$;
ROLLBACK;
