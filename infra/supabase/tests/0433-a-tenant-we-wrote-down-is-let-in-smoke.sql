-- 0433 SMOKE — a tenant written down on a home is let in when they sign in. Rolls back. PASS prints 'COME HOME SMOKE: PASS'.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0433')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', m, '', '{}'::jsonb, now(), now()
  FROM (VALUES ('a', 'owner0433@test.local'), ('b', 'Ruth0433@test.local'), ('c', '15550100433@phone.poetech.us'), ('d', 'shared0433@test.local'), ('e', 'nobody0433@test.local'), ('f', 'late0433@test.local')) v(k, m);
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('0'), 'home-0433', 'Rentals', 'landlord');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('0'), pg_temp.u('a'), 'owner', 'Amos Field');
-- These wait for a sign-in, as somebody does who makes their account after the home was written down. 0454 is tried on its own.
DO $$ BEGIN ALTER TABLE rental_tenancies DISABLE TRIGGER home_finds_its_tenant_t; EXCEPTION WHEN undefined_object THEN NULL; END $$;
INSERT INTO rental_tenancies (id, instance_id, rental_ref, property_label, tenant_name, tenant_phone, tenant_email, tenant_user_id, status, created_at)
SELECT pg_temp.u(k), pg_temp.u('0'), 'h' || k || '-0433', 'Home ' || k, nm, ph, em, who, 'active', now() - interval '4 days'
  FROM (VALUES ('1', 'Ruth Cole', NULL, ' ruth0433@test.local ', NULL::uuid), ('2', 'Dan Rowe', '(555) 010-0433', NULL, NULL), ('3', 'One Name', NULL, 'shared0433@test.local', NULL), ('4', 'Other Name', NULL, 'shared0433@test.local', NULL),
    ('5', 'Naomi Reed', NULL, 'late0433@test.local', pg_temp.u('e'))) v(k, nm, ph, em, who);
INSERT INTO tenant_messages (instance_id, tenancy_id, sender_user_id, from_role, body, sent_at) VALUES (pg_temp.u('0'), pg_temp.u('1'), pg_temp.u('a'), 'landlord', 'are you there', now() - interval '1 hour');
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'COME HOME SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
DO $$
DECLARE claim text := 'SELECT public.claim_property_access() ->> ''tenancies'''; thread text := 'SELECT coalesce(string_agg(body, '', '' ORDER BY sent_at), ''nothing'') FROM tenant_messages';
BEGIN
  PERFORM pg_temp.want(pg_temp.as_('b', thread), 'nothing', 'before she comes in');
  PERFORM pg_temp.want(pg_temp.as_('b', claim), '1', 'the email on her home lets her in');
  PERFORM pg_temp.want(pg_temp.as_('b', thread), 'are you there', 'and what was sent before is waiting');
  PERFORM pg_temp.as_('b', format('WITH x AS (INSERT INTO tenant_messages (instance_id, tenancy_id, sender_user_id, from_role, body) VALUES (%L, %L, %L, ''tenant'', ''yes I am'') RETURNING 1) SELECT count(*)::text FROM x', pg_temp.u('0'), pg_temp.u('1'), pg_temp.u('b')));
  PERFORM pg_temp.want(pg_temp.as_('a', thread), 'are you there, yes I am', 'and the owner reads her answer');
  PERFORM pg_temp.want(pg_temp.as_('b', claim), '0', 'twice changes nothing');
  PERFORM pg_temp.want(pg_temp.as_('c', claim), '1', 'the cell on his home lets him in');
  PERFORM pg_temp.want((SELECT string_agg(display_name || ' ' || (claimed_by IS NOT NULL), ', ' ORDER BY display_name) FROM property_access_invites WHERE instance_id = pg_temp.u('0')), 'Dan Rowe true, Ruth Cole true', 'People shows them by name');
  PERFORM pg_temp.want(pg_temp.as_('a', 'SELECT count(*)::text FROM property_team_messages WHERE from_role = ''app'' AND body LIKE ''%is in their home now%'''), '2', 'the owners are told');
  -- Left for an owner, or left alone.
  PERFORM pg_temp.want(pg_temp.as_('d', claim), '0', 'one address under two names waits for an owner');
  PERFORM pg_temp.want(pg_temp.as_('f', claim), '0', 'a home with its tenant is not touched');
  PERFORM pg_temp.want(pg_temp.as_('e', thread), 'nothing', 'nobody reads another home');
  PERFORM pg_temp.want(pg_temp.as_('b', 'SELECT public.come_home(auth.uid(), ARRAY[''shared0433@test.local''])::text'), 'refused', 'nobody names their own address');
  PERFORM pg_temp.as_('a', format('WITH x AS (UPDATE property_access_invites SET revoked = true WHERE tenancy_id = %L RETURNING 1) SELECT count(*)::text FROM x', pg_temp.u('1')));
  PERFORM pg_temp.want(pg_temp.as_('b', claim), '0', 'what an owner took away stays away');
  PERFORM pg_temp.want(pg_temp.as_('b', thread), 'nothing', 'and reads nothing');
  RAISE NOTICE 'COME HOME SMOKE: PASS';
END $$;
SELECT 'COME HOME SMOKE: PASS';
ROLLBACK;
