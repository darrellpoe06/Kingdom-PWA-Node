-- 0406 SMOKE -- a message rings the phone it is for, once, and no other (DR-2400). Rolls back.
-- PASS prints 'PHONES RING SMOKE: PASS'.
-- a owner, b manager, c worker, 7 another worker, d tenant of One, f in d's household, e tenant of Two.
BEGIN;
-- The house has both of these (0181, 0398); a small proving copy gets the columns this reads.
CREATE TABLE IF NOT EXISTS public.push_sends (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), instance_id uuid NOT NULL, topic text NOT NULL, dedupe_key text NOT NULL, title text NOT NULL, UNIQUE (instance_id, dedupe_key));
CREATE TABLE IF NOT EXISTS public.arrival_choices (user_id uuid PRIMARY KEY, rings jsonb NOT NULL DEFAULT '{}'::jsonb, quiet_days int[] NOT NULL DEFAULT '{}');
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0406')::uuid $$;
CREATE OR REPLACE FUNCTION pg_temp.t(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-c000-0000000' || k || '0406')::uuid $$;
CREATE OR REPLACE FUNCTION pg_temp.i() RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT '00000000-0000-4000-b000-000000010406'::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '406@test.local', '', now(), now() FROM unnest(ARRAY['a','b','c','7','d','e','f','9']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.i(), 'pick-406', 'Tell', 'business') ON CONFLICT (id) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.i(), pg_temp.u('a'), 'owner', 'Owner') ON CONFLICT DO NOTHING;
INSERT INTO property_access_invites (instance_id, email, role_label, scope_ref, capabilities, display_name, invited_by, claimed_at, claimed_by) VALUES
  (pg_temp.i(), 'b406@test.local', 'manager', '*', '{message.tenant}', 'Manager', pg_temp.u('a'), now(), pg_temp.u('b')),
  (pg_temp.i(), 'c406@test.local', 'field_worker', '*', '{docs.add}', 'Worker', pg_temp.u('a'), now(), pg_temp.u('c')),
  (pg_temp.i(), '7406@test.local', 'field_worker', '*', '{docs.add}', 'Other Worker', pg_temp.u('a'), now(), pg_temp.u('7'));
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
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'PHONES RING SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;

CREATE OR REPLACE FUNCTION pg_temp.say(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM pg_temp.be(k);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege OR check_violation THEN n := 'refused'; END;
  PERFORM pg_temp.be(''); RETURN coalesce(n, '');
END $$;
CREATE OR REPLACE FUNCTION pg_temp.same(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'PHONES RING SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;

INSERT INTO delegated_capabilities (instance_id, grantee_user_id, scope_ref, capability, setting, granted_by, role_label)
SELECT pg_temp.i(), pg_temp.u('b'), '*', 'message.tenant', 'allow', pg_temp.u('a'), 'manager'
 WHERE NOT EXISTS (SELECT 1 FROM delegated_capabilities WHERE instance_id = pg_temp.i() AND grantee_user_id = pg_temp.u('b') AND capability = 'message.tenant');
-- Who rings, in letters: 'tenant:df' is the tenant side, d and f.
CREATE OR REPLACE FUNCTION pg_temp.rings(k uuid) RETURNS text LANGUAGE sql AS $$
  SELECT coalesce(string_agg(x, ' ' ORDER BY x), '') FROM (
    SELECT r.side || ':' || (SELECT string_agg(substr(u::text, 32, 1), '' ORDER BY u) FROM unnest(r.user_ids) u) AS x FROM phones_to_ring(k) r) q
$$;
DO $$
DECLARE one uuid := pg_temp.t('d'); m text := 'INSERT INTO tenant_messages (instance_id, tenancy_id, sender_user_id, from_role, body) VALUES (pg_temp.i(), pg_temp.t(''%s''), pg_temp.u(''%s''), ''%s'', ''secret'')';
BEGIN
  PERFORM pg_temp.same(pg_temp.rings(pg_temp.i()), '', 'nothing written, nothing rings');
  -- Two late tenants are told; the household hears it with them. The landlord does not ring himself.
  PERFORM pg_temp.want(pg_temp.num('a', 'SELECT public.tell_everyone(pg_temp.i(), ''late'', ARRAY[pg_temp.t(''e''), pg_temp.t(''d'')])'), 2, 'two homes are told');
  PERFORM pg_temp.same(pg_temp.rings(pg_temp.i()), 'tenant:df tenant:e', 'each tenant''s own phone');
  PERFORM pg_temp.same(pg_temp.rings(one), 'tenant:df', 'one home by its own key');
  IF EXISTS (SELECT 1 FROM phones_to_ring(pg_temp.i()) r WHERE r::text ~ 'late|One|Dee') THEN RAISE EXCEPTION 'PHONES RING SMOKE FAIL: words or a name left with it'; END IF;
  -- Said once.
  INSERT INTO push_sends (instance_id, topic, dedupe_key, title) SELECT r.instance_id, 'rental', r.once, 't' FROM phones_to_ring(pg_temp.i()) r;
  PERFORM pg_temp.same(pg_temp.rings(pg_temp.i()), '', 'a phone rings once for one message');
  -- A tenant writes: the owner and the manager hear it, no worker, not the other tenant, not the writer.
  EXECUTE format(m, 'd', 'd', 'tenant');
  PERFORM pg_temp.same(pg_temp.rings(one), 'office:ab', 'the office hears a tenant');
  DELETE FROM tenant_messages WHERE instance_id = pg_temp.i();
  -- Somebody who chose quiet is left alone; old words do not ring.
  INSERT INTO arrival_choices (user_id, rings) VALUES (pg_temp.u('f'), '{"people": false}');
  EXECUTE format(m, 'd', 'a', 'landlord');
  PERFORM pg_temp.same(pg_temp.rings(one), 'tenant:d', 'quiet is kept');
  UPDATE tenant_messages SET sent_at = now() - interval '20 minutes' WHERE instance_id = pg_temp.i();
  PERFORM pg_temp.same(pg_temp.rings(one), '', 'old words do not ring');
  -- The team: only the ones it was written to.
  PERFORM pg_temp.num('a', 'SELECT public.tell_people(pg_temp.i(), ''x'', ARRAY[pg_temp.u(''c'')])');
  PERFORM pg_temp.same(pg_temp.rings(pg_temp.i()), 'team:c', 'one worker by name');
  DELETE FROM property_team_messages WHERE instance_id = pg_temp.i();
  PERFORM pg_temp.say('b', 'SELECT public.tell_the_team(pg_temp.i(), ''x'', ''managers'')');
  PERFORM pg_temp.same(pg_temp.rings(pg_temp.i()), 'team:a', 'managers'' talk stays with managers');
  -- Nobody but the site's own sender may ask who is told.
  PERFORM pg_temp.want(pg_temp.num('a', 'SELECT count(*) FROM phones_to_ring(pg_temp.i())'), -1, 'a person asked who is told');
END $$;
\echo PHONES RING SMOKE: PASS
ROLLBACK;
