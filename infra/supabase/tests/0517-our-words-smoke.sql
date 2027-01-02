-- 0517 SMOKE -- what we write about a lease is not on the row a tenant reads (DR-2701). Rolls back.
-- PASS prints 'OUR WORDS SMOKE: PASS'.
BEGIN;
CREATE TABLE IF NOT EXISTS public.push_subscriptions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), instance_id uuid NOT NULL, user_id uuid NOT NULL, endpoint text NOT NULL, p256dh text NOT NULL, auth text NOT NULL, topics text[] NOT NULL DEFAULT ARRAY['live','message']::text[], disabled_at timestamptz);
CREATE TABLE IF NOT EXISTS public.person_links (primary_user uuid NOT NULL, door_user uuid NOT NULL);
-- The house has both of these (0181, 0398); a small proving copy gets the columns this reads.
CREATE TABLE IF NOT EXISTS public.push_sends (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), instance_id uuid NOT NULL, topic text NOT NULL, dedupe_key text NOT NULL, title text NOT NULL, UNIQUE (instance_id, dedupe_key));
CREATE TABLE IF NOT EXISTS public.arrival_choices (user_id uuid PRIMARY KEY, rings jsonb NOT NULL DEFAULT '{}'::jsonb, quiet_days int[] NOT NULL DEFAULT '{}');
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0517')::uuid $$;
CREATE OR REPLACE FUNCTION pg_temp.t(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-c000-0000000' || k || '0517')::uuid $$;
CREATE OR REPLACE FUNCTION pg_temp.i() RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT '00000000-0000-4000-b000-000000010517'::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '517@test.local', '', now(), now() FROM unnest(ARRAY['a','b','c','7','d','e','f','9']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.i(), 'pick-517', 'Tell', 'business') ON CONFLICT (id) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.i(), pg_temp.u('a'), 'owner', 'Owner') ON CONFLICT DO NOTHING;
INSERT INTO property_access_invites (instance_id, email, role_label, scope_ref, capabilities, display_name, invited_by, claimed_at, claimed_by) VALUES
  (pg_temp.i(), 'b517@test.local', 'manager', '*', '{message.tenant}', 'Manager', pg_temp.u('a'), now(), pg_temp.u('b')),
  (pg_temp.i(), 'c517@test.local', 'field_worker', '*', '{docs.add}', 'Worker', pg_temp.u('a'), now(), pg_temp.u('c')),
  (pg_temp.i(), '7517@test.local', 'field_worker', '*', '{docs.add}', 'Other Worker', pg_temp.u('a'), now(), pg_temp.u('7'));
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, unit, property_type, status, city, state, monthly_rent) VALUES
  (pg_temp.t('1'), pg_temp.i(), pg_temp.u('a'), 'TE-1', 'One', '1 Tell Way', '', 'single-family', 'occupied', 'Champaign', 'IL', 900),
  (pg_temp.t('2'), pg_temp.i(), pg_temp.u('a'), 'TE-2', 'Two', '2 Tell Way', '', 'single-family', 'occupied', 'Champaign', 'IL', 900),
  (pg_temp.t('3'), pg_temp.i(), pg_temp.u('a'), 'TE-3', 'Ours', '3 Tell Way', '', 'primary-home', 'owner-occupied', 'Champaign', 'IL', 0);
INSERT INTO rental_tenancies (id, instance_id, created_by, tenant_user_id, rental_ref, property_label, tenant_name, status, monthly_rent, lease_start, tenant_from) VALUES
  (pg_temp.t('d'), pg_temp.i(), pg_temp.u('a'), pg_temp.u('d'), 'TE-1', 'One', 'Dee Tenant', 'active', 900, '2026-01-01', '2026-01-01'),
  (pg_temp.t('e'), pg_temp.i(), pg_temp.u('a'), pg_temp.u('e'), 'TE-2', 'Two', 'Eve Tenant', 'active', 900, '2026-01-01', '2026-01-01'),
  (pg_temp.t('9'), pg_temp.i(), pg_temp.u('a'), NULL, 'TE-3', 'Ours', 'Us', 'active', 0, '2026-01-01', '2026-01-01');
INSERT INTO tenancy_household (instance_id, tenancy_id, member_user_id, active) VALUES (pg_temp.i(), pg_temp.t('d'), pg_temp.u('f'), true);

CREATE OR REPLACE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config('role', CASE WHEN k = '' THEN 'postgres' ELSE 'authenticated' END, true);
  PERFORM set_config('request.jwt.claims', CASE WHEN k = '' THEN '{}' ELSE json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text END, true);
END $$;
CREATE OR REPLACE FUNCTION pg_temp.num(k text, q text) RETURNS integer LANGUAGE plpgsql AS $$
DECLARE n integer;
BEGIN
  PERFORM pg_temp.be(k);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege OR check_violation THEN n := -1; END;
  PERFORM pg_temp.be(''); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got integer, expected integer, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'OUR WORDS SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;

CREATE OR REPLACE FUNCTION pg_temp.say(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM pg_temp.be(k);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege OR check_violation THEN n := 'refused'; END;
  PERFORM pg_temp.be(''); RETURN coalesce(n, '');
END $$;
CREATE OR REPLACE FUNCTION pg_temp.same(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'OUR WORDS SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;

INSERT INTO delegated_capabilities (instance_id, grantee_user_id, scope_ref, capability, setting, granted_by, role_label)
SELECT pg_temp.i(), pg_temp.u('b'), '*', 'message.tenant', 'allow', pg_temp.u('a'), 'manager'
 WHERE NOT EXISTS (SELECT 1 FROM delegated_capabilities WHERE instance_id = pg_temp.i() AND grantee_user_id = pg_temp.u('b') AND capability = 'message.tenant');
DO $$
DECLARE hers text := 'SELECT coalesce((SELECT notes FROM rental_tenancies WHERE id = pg_temp.t(''d'')), ''nothing'') || '':'' || (SELECT count(*) FROM tenancy_notes WHERE tenancy_id = pg_temp.t(''d''))';
BEGIN
  PERFORM pg_temp.say('a', 'UPDATE rental_tenancies SET notes = ''Pays late; watch this'' WHERE id = pg_temp.t(''d'') RETURNING ''ok''');
  PERFORM pg_temp.same(pg_temp.say('d', hers), 'nothing:0', 'the tenant reads none of our words');
  PERFORM pg_temp.same(pg_temp.say('f', hers), 'nothing:0', 'nor does her household');
  PERFORM pg_temp.same(pg_temp.say('a', hers), 'nothing:1', 'we still have them, in our notes');
  PERFORM pg_temp.same(pg_temp.say('a', 'SELECT body FROM tenancy_notes WHERE tenancy_id = pg_temp.t(''d'')'), 'Pays late; watch this', 'word for word');
  INSERT INTO rental_tenancies (id, instance_id, created_by, rental_ref, property_label, tenant_name, status, monthly_rent, notes)
  VALUES (pg_temp.t('8'), pg_temp.i(), pg_temp.u('a'), 'TE-1', 'One', 'New', 'ended', 900, 'Voucher');
  PERFORM pg_temp.want((SELECT count(*)::int FROM tenancy_notes WHERE tenancy_id = pg_temp.t('8') AND body = 'Voucher'), 1, 'written with a new lease, it moves too');
  PERFORM pg_temp.want((SELECT count(*)::int FROM rental_tenancies WHERE nullif(btrim(notes), '') IS NOT NULL), 0, 'none is left on any row');
END $$;
\echo OUR WORDS SMOKE: PASS
ROLLBACK;
