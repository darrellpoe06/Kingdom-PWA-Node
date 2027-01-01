-- 0502 smoke: the 5th is the last day, the fee is ten percent and its own line, Urbana's is five, a tenant sees it only when the lease has it,
-- it can be forgiven, and nobody else reads or sets any of it (DR-2662). Rolls back.
\set ON_ERROR_STOP 1
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0502')::uuid $$;
INSERT INTO auth.users (id, email) SELECT pg_temp.u(k), k || '0502@test.local' FROM unnest(ARRAY['a', 'b', 'c', 'e']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 'll-0502', 'A landlord', 'landlord'), (pg_temp.u('2'), 'll2-0502', 'Another', 'landlord');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('1'), pg_temp.u('a'), 'owner', 'Boss Test'), (pg_temp.u('2'), pg_temp.u('e'), 'owner', 'Other Boss');
INSERT INTO rentals (id, instance_id, created_by, slug, address, city) VALUES (pg_temp.u('3'), pg_temp.u('1'), pg_temp.u('a'), 'door-0502', '1 Test St', 'Champaign'), (pg_temp.u('4'), pg_temp.u('1'), pg_temp.u('a'), 'door2-0502', '2 Test St', 'Urbana');
INSERT INTO rental_tenancies (id, instance_id, created_by, tenant_user_id, rental_ref, property_label, tenant_name, monthly_rent, status, lease_start, tenant_from) VALUES
  (pg_temp.u('5'), pg_temp.u('1'), pg_temp.u('a'), pg_temp.u('b'), 'door-0502', '1 Test St', 'Secret Name', 888, 'active', '2026-01-01', '2026-01-01'),
  (pg_temp.u('6'), pg_temp.u('1'), pg_temp.u('a'), pg_temp.u('c'), 'door2-0502', '2 Test St', 'Secret Name', 600, 'active', '2026-01-01', '2026-01-01');
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', CASE WHEN k = 'anon' THEN 'anon' ELSE 'authenticated' END, true);
  PERFORM set_config('request.jwt.claims', CASE WHEN k = 'anon' THEN '{}' ELSE json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text END, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; WHEN check_violation THEN n := 'too much'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'LATE FEE SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
-- fee / total / left
CREATE OR REPLACE FUNCTION pg_temp.bill(k text, home text, day date, period text DEFAULT '2027-02') RETURNS text LANGUAGE sql AS $$
  SELECT pg_temp.as_(k, format('SELECT (b ->> ''fee'')::numeric::float || ''/'' || (b ->> ''total'')::numeric::float || ''/'' || (b ->> ''left'')::numeric::float FROM rent_bill(%L, %L, %L) b', pg_temp.u(home), period, day)) $$;
-- A payment on a day to come is refused (rightly); these days are made up, so the guards stand aside for them alone.
SET LOCAL session_replication_role = replica;
DO $$
BEGIN
  PERFORM pg_temp.want(pg_temp.bill('a', '5', '2027-02-05'), '0/888/888', 'the 5th itself is in time');
  PERFORM pg_temp.want(pg_temp.bill('a', '5', '2027-02-06'), '88.8/888/888', 'on the 6th we see ten percent, and nobody owes it until the lease says so');
  PERFORM pg_temp.want(pg_temp.bill('b', '5', '2027-02-06'), '0/888/888', 'the tenant is shown nothing until then');
  PERFORM pg_temp.want(pg_temp.as_('b', format('SELECT set_late_fee(%L, 5, 0, true)::text', pg_temp.u('5'))) || pg_temp.as_('b', 'SELECT late_fee_in_every_lease(' || quote_literal(pg_temp.u('1')) || ')::text') || pg_temp.as_('b', format('SELECT forgive_late_fee(%L, ''2027-02'', true)::text', pg_temp.u('5'))), 'refusedrefusedrefused', 'a tenant sets and forgives nothing');
  PERFORM pg_temp.want(pg_temp.as_('e', 'SELECT late_fee_in_every_lease(' || quote_literal(pg_temp.u('1')) || ')::text') || pg_temp.bill('e', '5', '2027-02-06') || pg_temp.bill('c', '5', '2027-02-06') || coalesce(pg_temp.bill('anon', '5', '2027-02-06'), 'refused'), 'refusedrefusedrefusedrefused', 'nor another landlord, another tenant, or anybody signed out');
  PERFORM pg_temp.want(pg_temp.as_('a', 'SELECT late_fee_in_every_lease(' || quote_literal(pg_temp.u('1')) || ')::text'), '2', 'one button, every home');
  UPDATE rental_tenancies SET late_fee_in_lease_at = '2027-01-02' WHERE instance_id = pg_temp.u('1');
  PERFORM pg_temp.want(pg_temp.bill('b', '5', '2027-02-06'), '88.8/976.8/976.8', 'then it is a line of its own, and in the total');
  PERFORM pg_temp.want(pg_temp.as_('b', format('SELECT (rent_bill(%L, ''2027-02'', ''2027-02-02'') ->> ''if_late'')::numeric::float::text', pg_temp.u('5'))), '88.8', 'and before the day it says what waiting would cost');
  PERFORM pg_temp.want(pg_temp.bill('c', '6', '2027-02-06'), '30/630/630', 'in Urbana it is five percent');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT set_late_fee(%L, 5, 10, true)::text', pg_temp.u('6'))), 'too much', 'and cannot be set to ten there');
  PERFORM pg_temp.want(pg_temp.bill('b', '5', '2027-01-20', '2026-12'), '0/888/888', 'no month before the rule is charged');
  INSERT INTO rent_records (instance_id, tenancy_id, amount, for_period, status, paid_on) VALUES (pg_temp.u('1'), pg_temp.u('5'), 400, '2027-02', 'confirmed', '2027-02-03');
  PERFORM pg_temp.want(pg_temp.bill('b', '5', '2027-02-06'), '88.8/976.8/576.8', 'part of it in time is not all of it');
  INSERT INTO rent_records (instance_id, tenancy_id, amount, for_period, status, paid_on) VALUES (pg_temp.u('1'), pg_temp.u('5'), 488, '2027-02', 'confirmed', '2027-02-05');
  PERFORM pg_temp.want(pg_temp.bill('b', '5', '2027-02-20'), '0/888/0', 'all of it by the 5th, whenever it is looked at');
  INSERT INTO rent_records (instance_id, tenancy_id, amount, for_period, status, paid_on) VALUES (pg_temp.u('1'), pg_temp.u('5'), 888, '2027-03', 'confirmed', '2027-03-09');
  PERFORM pg_temp.want(pg_temp.bill('b', '5', '2027-03-20', '2027-03'), '88.8/976.8/88.8', 'paid on the 9th, the fee is what is left');
  PERFORM pg_temp.as_('a', format('SELECT forgive_late_fee(%L, ''2027-03'', true)::text', pg_temp.u('5')));
  PERFORM pg_temp.want(pg_temp.bill('b', '5', '2027-03-20', '2027-03'), '0/888/0', 'forgiven');
  PERFORM pg_temp.as_('a', format('SELECT forgive_late_fee(%L, ''2027-03'', false)::text', pg_temp.u('5')));
  PERFORM pg_temp.want(pg_temp.bill('b', '5', '2027-03-20', '2027-03'), '88.8/976.8/88.8', 'and taken back');
  PERFORM pg_temp.want(pg_temp.as_('a', 'SELECT string_agg(x ->> ''title'' || '' '' || (x ->> ''day''), ''; '' ORDER BY x ->> ''title'') FROM jsonb_array_elements(calendar_things(''2027-04-01'', ''2027-04-30'') -> ''things'') x WHERE x ->> ''title'' LIKE ''Last day for rent%'''),
    'Last day for rent before the late fee: 1 Test St 2027-04-05; Last day for rent before the late fee: 2 Test St 2027-04-05', 'the 5th is on the calendar for both');
  PERFORM pg_temp.want(pg_temp.as_('a', 'SELECT (calendar_things(''2027-04-01'', ''2027-04-30'')::text LIKE ''%Secret%'')::text'), 'false', 'with no name');
  PERFORM pg_temp.want(pg_temp.as_('a', 'SELECT count(*)::text FROM rent_late_fees_forgiven'), 'refused', 'the table itself: nothing');
END $$;
SELECT '0502 THE FIFTH IS THE LAST DAY SMOKE: PASS';
ROLLBACK;
