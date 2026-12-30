-- 0382 SMOKE — rent paid here, every step kept, and how a worker was paid by name
-- (DR-2321). Rolls back. PASS prints 'RENT PAID HERE SMOKE: PASS'.
-- a owner, b tenant, c another tenant, d a worker.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0382')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '382@test.local', '', now(), now() FROM unnest(ARRAY['a','b','c','d']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (slug, display_name, instance_type) SELECT 'poe-properties', 'Poe Properties', 'landlord' WHERE NOT EXISTS (SELECT 1 FROM instances WHERE slug = 'poe-properties');
CREATE OR REPLACE FUNCTION pg_temp.i() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT id FROM public.instances WHERE slug = 'poe-properties' $$;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.i(), pg_temp.u('a'), 'owner', 'Owner') ON CONFLICT DO NOTHING;
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, property_type, status) VALUES (pg_temp.u('1'), pg_temp.i(), pg_temp.u('a'), 'RP-1', 'One', '1 Rent Way', 'single-family', 'paying');
INSERT INTO rental_tenancies (id, instance_id, rental_ref, property_label, tenant_user_id, tenant_name, status, monthly_rent, created_by) VALUES (pg_temp.u('2'), pg_temp.i(), 'RP-1', 'One', pg_temp.u('b'), 'Bea', 'active', 1000, pg_temp.u('a'));
CREATE OR REPLACE FUNCTION pg_temp.say(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege OR check_violation THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'RENT PAID HERE SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.site(q text) RETURNS text LANGUAGE plpgsql AS $$ DECLARE n text; BEGIN BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; END; RETURN n; END $$;
CREATE OR REPLACE FUNCTION pg_temp.step(p uuid, s text, ref text, ev text, cents int, live boolean) RETURNS text LANGUAGE sql AS $$ SELECT public.online_rent_step(p, s, 'stripe', ref, ev, cents, 59, 'cashapp', NULL, live) $$;
DO $$
DECLARE one uuid; two uuid; open text := 'SELECT public.open_online_rent(%L, %L, 60000, ''2026-12'', ''2027-01-05'', ''first half'', ''stripe'', %L)->>''id''';
  rent text := 'SELECT coalesce(string_agg(status || amount::text || method, '','' ORDER BY reported_at), ''none'') FROM rent_records WHERE tenancy_id = pg_temp.u(''2'')';
BEGIN
  PERFORM pg_temp.want(pg_temp.site(format(open, pg_temp.u('b'), pg_temp.u('2'), false)), 'refused', 'nothing opens until the owner turns it on');
  PERFORM pg_temp.want(pg_temp.say('b', 'SELECT public.set_pay_here(pg_temp.i(), true)::text'), 'refused', 'a tenant does not turn it on');
  PERFORM pg_temp.want(pg_temp.say('a', 'SELECT public.set_pay_here(pg_temp.i(), true)::text'), 'true', 'the owner does');
  PERFORM pg_temp.want(pg_temp.site(format(open, pg_temp.u('c'), pg_temp.u('2'), false)), 'refused', 'nobody opens it for a home that is not theirs');
  one := pg_temp.site(format(open, pg_temp.u('b'), pg_temp.u('2'), false))::uuid;
  PERFORM pg_temp.want(pg_temp.site(rent), 'none', 'opening the page is not rent');
  PERFORM pg_temp.want(pg_temp.step(one, 'paying', 'pi_1', 'e1', 60000, true), 'kept', 'a bank payment on its way');
  PERFORM pg_temp.want(pg_temp.site(rent), 'none', 'is not rent yet');
  PERFORM pg_temp.want(pg_temp.step(one, 'paid', 'pi_1', 'e2', 60000, true), 'rent-written', 'paid');
  PERFORM pg_temp.want(pg_temp.step(one, 'paid', 'pi_1', 'e2', 60000, true), 'already-kept', 'said twice, kept once');
  PERFORM pg_temp.want(pg_temp.step(one, 'paid', 'pi_1', 'e3', 60000, true), 'kept', 'and never two rents');
  PERFORM pg_temp.want(pg_temp.site(rent), 'confirmed600.0000000000000000cashapp', 'one rent, confirmed, by its own way');
  PERFORM pg_temp.want((SELECT due_amount::int || '|' || remaining_after::int || '|' || rest_promised_on FROM rent_records WHERE tenancy_id = pg_temp.u('2')), '1000|400|2027-01-05', 'what is left and when it is promised');
  -- Practice, and a wrong amount.
  two := pg_temp.site(format(open, pg_temp.u('b'), pg_temp.u('2'), true))::uuid;
  PERFORM pg_temp.want(pg_temp.step(two, 'paid', 'pi_2', 'e4', 60000, false), 'kept', 'practice is kept');
  two := pg_temp.site(format(open, pg_temp.u('b'), pg_temp.u('2'), false))::uuid;
  PERFORM pg_temp.want(pg_temp.step(two, 'paid', 'pi_3', 'e5', 100, true), 'kept', 'a different amount is kept');
  PERFORM pg_temp.want((SELECT count(*)::text FROM rent_records WHERE tenancy_id = pg_temp.u('2')), '1', 'and neither is rent');
  PERFORM pg_temp.want((SELECT step FROM online_rent_steps WHERE event_id = 'e5'), 'paid-differs', 'it says why');
  -- Money back, found by the processor's own number.
  PERFORM pg_temp.want(public.online_rent_step(NULL, 'refunded', 'stripe', 'pi_1', 'e6', 60000, NULL, NULL, NULL, true), 'kept', 'a refund finds its payment');
  PERFORM pg_temp.want((SELECT status FROM rent_records WHERE tenancy_id = pg_temp.u('2')), 'void', 'and it is not rent any more');
  PERFORM pg_temp.want(public.online_rent_step(NULL, 'disputed', 'stripe', 'pi_other', 'e7', 1, NULL, NULL, NULL, true), 'not-ours', 'another business''s is not ours');
  -- Who reads, and that nobody writes.
  PERFORM pg_temp.want(pg_temp.say('b', 'SELECT count(*)::text FROM online_rent_steps'), '9', 'the tenant reads every step of theirs');
  PERFORM pg_temp.want(pg_temp.say('a', 'SELECT count(*)::text FROM online_rent_steps'), '9', 'so does the family');
  PERFORM pg_temp.want(pg_temp.say('c', 'SELECT count(*)::text FROM online_rent_steps'), '0', 'nobody else');
  PERFORM pg_temp.want(pg_temp.say('a', 'WITH d AS (DELETE FROM online_rent_steps RETURNING 1) SELECT count(*)::text FROM d'), 'refused', 'not even the owner takes a step out');
  PERFORM pg_temp.want(pg_temp.say('b', format('SELECT public.online_rent_step(%L, ''paid'', ''stripe'', ''x'', ''x'', 60000, 0, ''card'', NULL, true)', two)), 'refused', 'and nobody says it is paid but the site');
  -- How a worker was paid.
  PERFORM pg_temp.say('a', format('SELECT public.write_worker_payment(pg_temp.i(), ''n:cal'', ''Cal'', %s, ''2026-03-01'', %L, '''')::text', x.amt, x.how)) FROM (VALUES (100, 'zelle'), (200, 'cashapp'), (300, 'cashapp'), (400, 'card'), (500, 'other')) x(amt, how);
  PERFORM pg_temp.want(pg_temp.say('a', format('SELECT public.say_how_paid(%L, ''cashapp'', true, ''#A1B2'')::text', (SELECT id FROM worker_payments WHERE amount = 300))), 'true', 'one went as a business payment');
  PERFORM pg_temp.want(pg_temp.say('a', 'SELECT (w->>''counted'') || ''|'' || (w->>''not_counted'') || ''|'' || (w->>''how_unknown'') FROM jsonb_array_elements(public.worker_year(pg_temp.i(), 2026)) w'), '800.00|700.00|1', 'Zelle and a personal Cash App count; a business one and a card do not; one is still to be said');
  RAISE NOTICE 'RENT PAID HERE SMOKE: PASS';
END $$;
ROLLBACK;
