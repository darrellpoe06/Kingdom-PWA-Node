-- 0405 SMOKE -- only an owner deletes or puts out, and it is written down (DR-2396). Rolls back.
-- PASS prints 'OWNER DELETES SMOKE: PASS'.
-- a owner, b manager, c worker, d tenant of One, e tenant of Two, f in d's household, 7 a member, 8 an admin, 9 a stranger.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0405')::uuid $$;
CREATE OR REPLACE FUNCTION pg_temp.t(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-c000-0000000' || k || '0405')::uuid $$;
CREATE OR REPLACE FUNCTION pg_temp.i() RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT '00000000-0000-4000-b000-000000010405'::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '405@test.local', '', now(), now() FROM unnest(ARRAY['a','b','c','7','8','d','e','f','9']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.i(), 'own-405', 'Tell', 'business') ON CONFLICT (id) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.i(), pg_temp.u('a'), 'owner', 'Owner'), (pg_temp.i(), pg_temp.u('8'), 'admin', 'Wife'), (pg_temp.i(), pg_temp.u('7'), 'member', 'Member') ON CONFLICT DO NOTHING;
INSERT INTO property_access_invites (instance_id, email, role_label, scope_ref, capabilities, display_name, invited_by, claimed_at, claimed_by) VALUES
  (pg_temp.i(), 'b405@test.local', 'manager', '*', '{message.tenant}', 'Manager', pg_temp.u('a'), now(), pg_temp.u('b')),
  (pg_temp.i(), 'c405@test.local', 'field_worker', '*', '{docs.add}', 'Worker', pg_temp.u('a'), now(), pg_temp.u('c'));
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
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'OWNER DELETES SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;

CREATE OR REPLACE FUNCTION pg_temp.say(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM pg_temp.be(k);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; WHEN check_violation THEN n := 'name'; END;
  PERFORM pg_temp.be(''); RETURN coalesce(n, '');
END $$;
CREATE OR REPLACE FUNCTION pg_temp.same(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'OWNER DELETES SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
-- One build's small copy of the database has no workers' table; there the worker checks are left out.
DO $$ BEGIN IF to_regclass('public.contractors_1099') IS NOT NULL THEN
  INSERT INTO contractors_1099 (id, instance_id, created_by, slug, name, direction) VALUES (pg_temp.t('7'), pg_temp.i(), pg_temp.u('a'), 'w-405', 'Worker', 'outbound');
END IF; END $$;
INSERT INTO rent_records (id, instance_id, tenancy_id, reported_by_role, amount, method, memo, status, reported_at, for_period) VALUES
  (pg_temp.t('5'), pg_temp.i(), pg_temp.t('d'), 'tenant', 900, 'cash', 'Dee paid me', 'confirmed', '2026-12-01', '2026-12'), (pg_temp.t('6'), pg_temp.i(), pg_temp.t('e'), 'manager', 900, 'cash', NULL, 'confirmed', '2026-12-01', '2026-12');
INSERT INTO tenant_maintenance_requests (id, instance_id, tenancy_id, created_by, created_by_role, title, status) VALUES (pg_temp.t('8'), pg_temp.i(), pg_temp.t('d'), pg_temp.u('d'), 'tenant', 'Sink leaks', 'resolved');
INSERT INTO tenant_messages (instance_id, tenancy_id, sender_user_id, from_role, body) VALUES (pg_temp.i(), pg_temp.t('d'), pg_temp.u('d'), 'tenant', 'Hello from Dee');
INSERT INTO property_documents (instance_id, tenancy_id, kind, title, storage_path) VALUES (pg_temp.i(), pg_temp.t('d'), 'lease', 'Dee lease', 'data:text/plain;base64,AA');

DO $$
DECLARE
  gone text := 'WITH x AS (DELETE FROM %s WHERE id = %L RETURNING 1) SELECT count(*)::text FROM x';
  ends text := 'WITH x AS (UPDATE rental_tenancies SET status = ''ended'', lease_end = ''2026-12-20'' WHERE id = %L RETURNING 1) SELECT count(*)::text FROM x';
  del  text := 'SELECT public.delete_tenant(%L, %L, %L)::text';
  who text; got jsonb;
BEGIN
  -- Nobody but an owner or an admin, by any road.
  FOREACH who IN ARRAY ARRAY['7', 'b', 'c', 'd', '9'] LOOP
    PERFORM pg_temp.same(replace(pg_temp.say(who, format(gone, 'rentals', pg_temp.t('1'))), 'refused', '0'), '0', 'a home, by ' || who);
    IF to_regclass('public.contractors_1099') IS NOT NULL THEN
      PERFORM pg_temp.same(replace(pg_temp.say(who, format(gone, 'contractors_1099', pg_temp.t('7'))), 'refused', '0'), '0', 'a worker record, by ' || who);
    END IF;
    PERFORM pg_temp.same(replace(pg_temp.say(who, format(gone, 'rental_tenancies', pg_temp.t('d'))), 'refused', '0'), '0', 'a tenant, by ' || who);
    PERFORM pg_temp.same(replace(pg_temp.say(who, format(ends, pg_temp.t('d'))), 'refused', '0'), '0', 'ended, by ' || who);
    PERFORM pg_temp.same(pg_temp.say(who, format(del, pg_temp.t('d'), true, '')), 'refused', 'the button, by ' || who);
    PERFORM pg_temp.same(replace(pg_temp.say(who, 'SELECT count(*)::text FROM put_out_log'), 'refused', '0'), '0', 'the log, by ' || who);
  END LOOP;
  -- Even with the policy opened by mistake one day, the wall under it holds.
  EXECUTE 'CREATE POLICY oops ON rentals FOR DELETE TO authenticated USING (true)';
  PERFORM pg_temp.same(pg_temp.say('7', format(gone, 'rentals', pg_temp.t('1'))), 'refused', 'a member, with the policy open');
  EXECUTE 'DROP POLICY oops ON rentals';
  -- A member still does the everyday things: a phone number, a rent amount.
  PERFORM pg_temp.same(pg_temp.say('7', format('WITH x AS (UPDATE rental_tenancies SET tenant_phone = ''2175550100'' WHERE id = %L RETURNING 1) SELECT count(*)::text FROM x', pg_temp.t('d'))), '1', 'a member keeps the everyday edits');

  -- Moved out, by the admin: done, and written with who it was.
  PERFORM pg_temp.same(pg_temp.say('8', format(ends, pg_temp.t('d'))), '1', 'an admin ends it');
  PERFORM pg_temp.same(pg_temp.say('a', 'SELECT string_agg(what || '':'' || place || '':'' || person || '':'' || by_name, ''|'' ORDER BY id) FROM put_out_log'), 'moved out:One:Dee Tenant:Wife', 'it is written down');
  UPDATE property_access_invites SET revoked = false WHERE instance_id = pg_temp.i();
  PERFORM pg_temp.say('a', 'WITH x AS (UPDATE property_access_invites SET revoked = true WHERE instance_id = pg_temp.i() AND role_label = ''field_worker'' RETURNING 1) SELECT count(*)::text FROM x');
  PERFORM pg_temp.same(pg_temp.say('a', 'SELECT person || '':'' || by_name FROM put_out_log WHERE what = ''access taken away'''), 'Worker:Owner', 'a worker put out is written down');

  -- A real person goes by name. The money and the repair stay with the home, without them.
  PERFORM pg_temp.same(pg_temp.say('a', format(del, pg_temp.t('d'), false, 'Dee')), 'name', 'half a name');
  got := pg_temp.say('a', format(del, pg_temp.t('d'), false, 'dee  tenant'))::jsonb;
  PERFORM pg_temp.same((got ->> 'papers') || (got ->> 'messages') || (got ->> 'payments') || (got ->> 'jobs') || (got ->> 'kept'), '1111true', 'what went and what stayed');
  PERFORM pg_temp.same((SELECT tenant_name || ':' || status || ':' || (tenant_user_id IS NULL) || ':' || (tenant_phone IS NULL) FROM rental_tenancies WHERE id = pg_temp.t('d')), 'A former tenant:ended:true:true', 'the person is gone from the home');
  PERFORM pg_temp.want((SELECT count(*)::int FROM rent_records WHERE id = pg_temp.t('5') AND amount = 900 AND memo IS NULL), 1, 'the rent amount stays, without their words');
  PERFORM pg_temp.want((SELECT count(*)::int FROM tenant_maintenance_requests WHERE id = pg_temp.t('8')), 1, 'the repair stays with the home');
  PERFORM pg_temp.want((SELECT count(*)::int FROM tenant_messages WHERE tenancy_id = pg_temp.t('d')) + (SELECT count(*)::int FROM property_documents WHERE tenancy_id = pg_temp.t('d')) + (SELECT count(*)::int FROM tenancy_household WHERE tenancy_id = pg_temp.t('d')), 0, 'messages, papers and household');
  -- An id can hold the letters d-e-e by chance, so ids are left out of the looking (2026-12-28).
  PERFORM pg_temp.want((SELECT count(*)::int FROM put_out_log l WHERE regexp_replace(to_jsonb(l)::text, '[0-9a-f]{8}-[0-9a-f-]{27}', '', 'g') ILIKE '%dee%' AND instance_id = pg_temp.i()), 0, 'the log no longer names them');
  PERFORM pg_temp.want((SELECT count(*)::int FROM door_events e WHERE e.instance_id = pg_temp.i() AND regexp_replace(e.detail::text, '[0-9a-f]{8}-[0-9a-f-]{27}', '', 'g') ILIKE '%dee%'), 0, 'nor does the home''s history');

  -- A test goes whole, written once, and the home is empty again.
  PERFORM pg_temp.same(pg_temp.say('8', format('SELECT public.delete_tenant(%L, true) ->> ''kept''', pg_temp.t('e'))), 'false', 'an admin deletes a test');
  PERFORM pg_temp.want((SELECT count(*)::int FROM rental_tenancies WHERE id = pg_temp.t('e')) + (SELECT count(*)::int FROM rent_records WHERE id = pg_temp.t('6')), 0, 'all of it');
  PERFORM pg_temp.same((SELECT status FROM rentals WHERE id = pg_temp.t('2')), 'vacant', 'the home is empty again');
  PERFORM pg_temp.want((SELECT count(*)::int FROM put_out_log WHERE instance_id = pg_temp.i() AND what = 'tenant deleted'), 2, 'each deletion is written once');
  PERFORM pg_temp.want((SELECT count(*)::int FROM put_out_log WHERE instance_id = pg_temp.i()), 4, 'and nothing else was');
  -- A home, by the owner.
  PERFORM pg_temp.same(pg_temp.say('a', format(gone, 'rentals', pg_temp.t('2'))), '1', 'the owner deletes a home');
  PERFORM pg_temp.same((SELECT what || ':' || place || ':' || by_name FROM put_out_log WHERE instance_id = pg_temp.i() ORDER BY id DESC LIMIT 1), 'home deleted:Two:Owner', 'and it is written down');
  PERFORM pg_temp.same(replace(pg_temp.say('a', 'WITH x AS (DELETE FROM put_out_log RETURNING 1) SELECT count(*)::text FROM x'), 'refused', '0'), '0', 'nobody rubs out the log');
  RAISE NOTICE 'OWNER DELETES SMOKE: PASS';
END $$;
ROLLBACK;
