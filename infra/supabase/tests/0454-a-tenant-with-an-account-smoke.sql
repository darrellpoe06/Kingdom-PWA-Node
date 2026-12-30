-- 0454 SMOKE: a tenant with an account is connected when their address is written on the home, with nobody signing in. Rolls back.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0454')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', m, '', now(), now()
  FROM (VALUES ('a', 'owner0454@test.local'), ('b', 'Ruth0454@test.local'), ('c', '15550100454@phone.poetech.us'), ('d', 'boss0454@test.local'), ('e', 'mgr0454@test.local'), ('f', 'pair0454@test.local')) v(k, m);
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('0'), 'home-0454', 'Rentals', 'landlord');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('0'), pg_temp.u('a'), 'owner', 'Amos Field');
INSERT INTO rentals (instance_id, slug, display_name, address, created_by) VALUES (pg_temp.u('0'), 'h9-0454', '9 Practice Lane', '9 Practice Lane', pg_temp.u('a'));
INSERT INTO property_access_invites (instance_id, email, role_label, scope_ref, display_name, claimed_at, claimed_by) VALUES (pg_temp.u('0'), 'boss0454@test.local', 'manager', '*', 'Bea Lyon', now(), pg_temp.u('d'));
INSERT INTO property_access_invites (instance_id, email, role_label, scope_ref, display_name) VALUES (pg_temp.u('0'), 'boss0454@test.local', 'manager', 'h9-0454', 'Bea Lyon');
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'HAS AN ACCOUNT SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.home(k text, nm text, em text, ph text) RETURNS text LANGUAGE sql AS $$
  INSERT INTO rental_tenancies (id, instance_id, rental_ref, property_label, tenant_name, tenant_email, tenant_phone, status) VALUES (pg_temp.u(k), pg_temp.u('0'), 'h' || k || '-0454', 'Home ' || k, nm, em, ph, 'active');
  SELECT coalesce(right(tenant_user_id::text, 5), 'nobody') FROM rental_tenancies WHERE id = pg_temp.u(k) $$;
CREATE OR REPLACE FUNCTION pg_temp.who(k text) RETURNS text LANGUAGE sql AS $$ SELECT coalesce(right(tenant_user_id::text, 5), 'nobody') FROM rental_tenancies WHERE id = pg_temp.u(k) $$;
DO $$
DECLARE w jsonb;
BEGIN
  PERFORM pg_temp.home('1', 'Ruth Cole', 'ruth0454@test.local', NULL);
  PERFORM pg_temp.want(pg_temp.who('1'), 'b0454', 'her email on the home connects her, and she did not sign in');
  PERFORM pg_temp.home('2', 'Dan Rowe', NULL, NULL);
  PERFORM pg_temp.want(pg_temp.who('2'), 'nobody', 'a home with no cell or email waits');
  UPDATE rental_tenancies SET tenant_phone = '(555) 010-0454' WHERE id = pg_temp.u('2');
  PERFORM pg_temp.want(pg_temp.who('2'), 'c0454', 'and his cell, written later, connects him');
  PERFORM pg_temp.want((SELECT count(*)::text FROM property_team_messages WHERE instance_id = pg_temp.u('0') AND body LIKE '%has an account with the%is in their home now%'), '2', 'the owners are told of both');
  PERFORM pg_temp.home('3', 'Joy Bell', 'nobody0454@test.local', NULL);
  PERFORM pg_temp.want(pg_temp.who('3'), 'nobody', 'an address with no account waits');
  PERFORM pg_temp.home('4', 'Lee Moss', 'owner0454@test.local', NULL);
  PERFORM pg_temp.want(pg_temp.who('4'), 'nobody', 'the owner is not taken for a tenant');
  PERFORM pg_temp.home('5', 'Pat Low', 'boss0454@test.local', NULL);
  PERFORM pg_temp.want(pg_temp.who('5'), 'nobody', 'nor a manager');
  UPDATE property_access_invites SET revoked = true WHERE tenancy_id = pg_temp.u('1');
  UPDATE rental_tenancies SET tenant_user_id = NULL WHERE id = pg_temp.u('1');
  UPDATE rental_tenancies SET tenant_name = 'Ruth  Cole' WHERE id = pg_temp.u('1');
  PERFORM pg_temp.want(pg_temp.who('1'), 'nobody', 'what an owner took away stays away');
  -- Invited by her cell, already in with her email. The cell is kept on her account after: she holds it then, and did not come back.
  INSERT INTO property_access_invites (instance_id, email, invited_phone, role_label, scope_ref, display_name, capabilities, invited_by) VALUES (pg_temp.u('0'), '15550100455@phone.poetech.us', '15550100455', 'manager', '*', 'Ida Moon', ARRAY['message.tenant', 'rentroll.view'], pg_temp.u('a'));
  PERFORM pg_temp.want((SELECT count(*)::text FROM delegated_capabilities WHERE grantee_user_id = pg_temp.u('e')), '0', 'an invitation is not hers until it is known to be hers');
  INSERT INTO account_phones (user_id, phone, pin_hash) VALUES (pg_temp.u('e'), '15550100455', extensions.crypt('111222', extensions.gen_salt('bf', 4)));
  PERFORM pg_temp.want((SELECT string_agg(capability, ',' ORDER BY capability) FROM delegated_capabilities WHERE grantee_user_id = pg_temp.u('e') AND setting = 'allow'), 'message.tenant,rentroll.view', 'then she holds what was given, and only that');
  INSERT INTO property_access_invites (instance_id, email, role_label, scope_ref, display_name, capabilities, invited_by) VALUES (pg_temp.u('0'), 'pair0454@test.local', 'manager', '*', 'Not Yet', ARRAY['message.tenant'], pg_temp.u('a'));
  PERFORM pg_temp.want((SELECT count(*)::text FROM property_access_invites WHERE email = 'pair0454@test.local' AND claimed_at IS NOT NULL), '0', 'inviting an address tells the owner nothing');
  PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u('a'), 'role', 'authenticated')::text, true);
  w := who_is_who(pg_temp.u('0')) -> pg_temp.u('d')::text;
  PERFORM pg_temp.want((SELECT string_agg(x ->> 'where' || ' ' || (x ->> 'tied'), ', ' ORDER BY x ->> 'where') FROM jsonb_array_elements(w) x WHERE x ->> 'kind' = 'invited manager'), '9 Practice Lane true, every home true', 'a manager of every home is not waiting for one of them');
END $$;
SELECT 'HAS AN ACCOUNT SMOKE: PASS';
ROLLBACK;
