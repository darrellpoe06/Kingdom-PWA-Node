-- 0441 SMOKE — whose devices, whose history, and whose name. Rolls back. PASS prints 'ONLY THEIRS SMOKE: PASS'.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0441')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', m, '', jsonb_strip_nulls(jsonb_build_object('name', n)), now(), now()
  FROM (VALUES ('a', 'owner0441@test.local', NULL), ('b', 'grace.bell@test.local', 'Grace Bell'), ('c', 'stranger0441@test.local', NULL), ('d', 'friend0441@test.local', NULL), ('e', 'boss0441@test.local', NULL)) v(k, m, n);
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('0'), 'only-0441', 'Rentals', 'landlord');
INSERT INTO instances (id, slug, display_name, instance_type) SELECT pg_temp.u('9'), 'poe-family', 'Family', 'family' WHERE NOT EXISTS (SELECT 1 FROM instances WHERE slug = 'poe-family');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('0'), pg_temp.u('a'), 'owner', 'Amos Field'), (pg_temp.u('0'), pg_temp.u('b'), 'member', 'grace.bell'), ((SELECT id FROM instances WHERE slug = 'poe-family'), pg_temp.u('e'), 'owner', 'The Boss');
DO $$ BEGIN IF to_regclass('public.dm_device_keys') IS NULL THEN CREATE TABLE dm_device_keys (user_id uuid, device_id text, public_jwk jsonb, label text); CREATE TABLE direct_messages (instance_id uuid, sender_user_id uuid, recipient_user_id uuid, sender_name text, body text); END IF; END $$; -- a leg without Messages
INSERT INTO dm_device_keys (user_id, device_id, public_jwk, label) SELECT pg_temp.u(k), 'device-' || k || '-0441', '{}', 'Phone of ' || k FROM unnest(ARRAY['a', 'b', 'c', 'd']) k;
INSERT INTO direct_messages (instance_id, sender_user_id, recipient_user_id, sender_name, body) SELECT pg_temp.u('0'), pg_temp.u('d'), pg_temp.u('b'), 'D', 'x';
INSERT INTO rental_tenancies (id, instance_id, rental_ref, property_label, tenant_name, tenant_user_id, status) VALUES (pg_temp.u('1'), pg_temp.u('0'), 'h1-0441', 'Home 1', 'Grace Bell', pg_temp.u('d'), 'active');
INSERT INTO tenancy_details_changes (tenancy_id, instance_id, changes, by_role) VALUES (pg_temp.u('1'), pg_temp.u('0'), '{"pets": {"now": "hers"}}', 'tenant'), (pg_temp.u('1'), pg_temp.u('0'), '{"pets": {"now": "ours"}}', 'landlord');
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'ONLY THEIRS SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  EXECUTE q INTO n; PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
DO $$
DECLARE d text := 'SELECT coalesce(string_agg(right(label, 1), '','' ORDER BY label), ''none'') FROM dm_device_keys WHERE device_id LIKE ''%-0441'''; h text := 'SELECT coalesce(string_agg(changes #>> ''{pets,now}'', '','' ORDER BY by_role), ''none'') FROM tenancy_details_changes WHERE changes ? ''pets''';
BEGIN
  IF to_regprocedure('public.users_can_dm(uuid,uuid)') IS NOT NULL THEN
  PERFORM pg_temp.want(pg_temp.as_('c', d), 'c', 'a stranger reads only their own devices');
  PERFORM pg_temp.want(pg_temp.as_('a', d), 'a,b', 'an owner can lock a message for a member');
  PERFORM pg_temp.want(pg_temp.as_('b', d), 'a,b,d', 'a member: the owner, and somebody who already wrote to her');
  PERFORM pg_temp.want(pg_temp.as_('d', d), 'b,d', 'and he for her, though they share no space now');
  PERFORM pg_temp.want(pg_temp.as_('e', d), 'a,b,c,d', 'the platform owner sees them for the record of a person');
  PERFORM pg_temp.want((SELECT display_name FROM instance_members WHERE user_id = pg_temp.u('b')), 'Grace Bell', 'she is seated under the name she gave');
  END IF;
  PERFORM pg_temp.want(pg_temp.as_('d', h), 'hers', 'a tenant reads what they told us, not an owner''s line');
  PERFORM pg_temp.want(pg_temp.as_('a', h), 'ours,hers', 'an owner reads both');
  PERFORM pg_temp.want(pg_temp.as_('c', h), 'none', 'a stranger neither');
  PERFORM pg_temp.want((SELECT display_name FROM instance_members WHERE user_id = pg_temp.u('a')), 'Amos Field', 'a name somebody typed stays');
  PERFORM pg_temp.want((SELECT count(*)::text FROM pg_class WHERE relnamespace = 'public'::regnamespace AND relkind = 'r' AND (has_table_privilege('anon', oid, 'TRUNCATE') OR has_table_privilege('authenticated', oid, 'TRUNCATE'))), '0', 'nobody can empty a table');
  RAISE NOTICE 'ONLY THEIRS SMOKE: PASS';
END $$;
SELECT 'ONLY THEIRS SMOKE: PASS';
ROLLBACK;
