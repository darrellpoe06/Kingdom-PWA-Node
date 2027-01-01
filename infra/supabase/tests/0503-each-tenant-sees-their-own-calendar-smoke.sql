-- Each tenant's calendar holds their own home and nobody else's (DR-2667). Darrell, 2027-01-01: "each tenant should only be able to see
-- their own information... I want to validate and verify". Two rented homes with one of every rental thing on each, seven people asking.
-- Asked through calendar_things, and again straight at the tables, because a person can ask either way. Rolls back.
\set ON_ERROR_STOP 1
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '2667')::uuid $$;
-- a owner, b tenant of Maple, c tenant of Cedar, d lives with b, e a stranger, f used to rent Cedar, 9 the worker on Cedar's job
INSERT INTO auth.users (id, email) SELECT pg_temp.u(k), k || '2667@test.local' FROM unnest(ARRAY['a', 'b', 'c', 'd', 'e', 'f', '9']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 'land-2667', 'A landlord', 'family');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('1'), pg_temp.u('a'), 'owner', 'Owner') ON CONFLICT (instance_id, user_id) DO UPDATE SET role = 'owner';
INSERT INTO rentals (id, instance_id, created_by, address, display_name, slug) VALUES (pg_temp.u('2'), pg_temp.u('1'), pg_temp.u('a'), '1 Maple', 'Maple', 'maple-2667'), (pg_temp.u('3'), pg_temp.u('1'), pg_temp.u('a'), '2 Cedar', 'Cedar', 'cedar-2667');
INSERT INTO rental_tenancies (id, instance_id, created_by, rental_ref, property_label, status, tenant_user_id, tenant_from, monthly_rent, rent_due_day, lease_start, lease_end, moving_out_on, created_at)
VALUES (pg_temp.u('4'), pg_temp.u('1'), pg_temp.u('a'), 'maple-2667', 'Maple', 'active', pg_temp.u('b'), now() - interval '9 days', 900, 1, current_date + 1, current_date + 60, current_date + 59, now() - interval '9 days'),
       (pg_temp.u('5'), pg_temp.u('1'), pg_temp.u('a'), 'cedar-2667', 'Cedar', 'active', pg_temp.u('c'), now() - interval '9 days', 700, 1, current_date + 1, current_date + 60, current_date + 59, now() - interval '9 days'),
       (pg_temp.u('6'), pg_temp.u('1'), pg_temp.u('a'), 'cedar-2667', 'Cedar', 'ended', pg_temp.u('f'), '2025-01-01', 650, 1, '2025-01-01', '2026-01-01', NULL, '2025-01-01');
INSERT INTO tenancy_household (instance_id, tenancy_id, member_user_id, display_name, added_by) VALUES (pg_temp.u('1'), pg_temp.u('4'), pg_temp.u('d'), 'Lives there', pg_temp.u('a'));
INSERT INTO rent_records (instance_id, tenancy_id, amount, status, reported_by_role, reported_at, paid_on, for_period, rest_promised_on)
SELECT pg_temp.u('1'), pg_temp.u(k), 100, 'confirmed', 'landlord', now(), (now() AT TIME ZONE 'America/Chicago')::date, '2027-02', current_date + 12 FROM unnest(ARRAY['4', '5']) k;
INSERT INTO tenant_maintenance_requests (instance_id, tenancy_id, created_by, created_by_role, title, created_at, expected_on, assigned_to)
VALUES (pg_temp.u('1'), pg_temp.u('4'), pg_temp.u('a'), 'landlord', 'Maple sink', now(), current_date + 9, NULL), (pg_temp.u('1'), pg_temp.u('5'), pg_temp.u('a'), 'landlord', 'Cedar door', now(), current_date + 9, pg_temp.u('9'));
INSERT INTO property_documents (instance_id, tenancy_id, rental_ref, title, storage_path, uploaded_at, expires_on)
VALUES (pg_temp.u('1'), pg_temp.u('4'), NULL, 'Maple insurance', 'x/m', now(), current_date + 25), (pg_temp.u('1'), pg_temp.u('5'), NULL, 'Cedar insurance', 'x/c', now(), current_date + 25), (pg_temp.u('1'), NULL, pg_temp.u('2'), 'Landlord policy', 'x/l', now(), current_date + 25);
INSERT INTO rental_applications (instance_id, rental_id, applicant_name, created_at) VALUES (pg_temp.u('1'), pg_temp.u('3'), 'Applicant', now());
INSERT INTO property_systems (instance_id, rental_ref, name, warranty_until) VALUES (pg_temp.u('1'), pg_temp.u('3'), 'Cedar furnace', current_date + 26);
INSERT INTO events (instance_id, created_by, title, event_date) VALUES (pg_temp.u('1'), pg_temp.u('a'), 'Owner family dinner', current_date + 14);

CREATE OR REPLACE FUNCTION pg_temp.ask(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE got text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  EXECUTE q INTO got;
  PERFORM set_config('role', 'postgres', true); RETURN coalesce(got, '');
END $$;
CREATE OR REPLACE FUNCTION pg_temp.cal(k text) RETURNS text LANGUAGE sql AS $$ SELECT pg_temp.ask(k, $q$SELECT string_agg(x ->> 'title', '; ' ORDER BY x ->> 'title') FROM jsonb_array_elements(calendar_things(current_date - 3, current_date + 90) -> 'things') x$q$) $$;
DO $$
DECLARE k text; own text; other text; t text; got text;
BEGIN
  FOR k, own, other IN VALUES ('b', 'Maple', 'Cedar'), ('d', 'Maple', 'Cedar'), ('c', 'Cedar', 'Maple') LOOP
    got := pg_temp.cal(k);
    IF got LIKE '%' || other || '%' THEN RAISE EXCEPTION 'OWN CALENDAR SMOKE FAIL: % of % sees the other home: %', k, own, got; END IF;
    IF got ~ 'Owner|Landlord|Application|Warranty' THEN RAISE EXCEPTION 'OWN CALENDAR SMOKE FAIL: % sees the landlord''s own business: %', k, got; END IF;
    FOREACH t IN ARRAY ARRAY['Rent due: ', 'Rent paid: ', 'Rest of the rent promised: ', 'Lease starts: ', 'Lease ends: ', 'Moving out: '] LOOP
      IF got NOT LIKE '%' || t || own || '%' THEN RAISE EXCEPTION 'OWN CALENDAR SMOKE FAIL: % is missing their own "%": %', k, t, got; END IF;
    END LOOP;
    IF got NOT LIKE '%' || own || ' insurance runs out%' OR got NOT LIKE '%Came in: ' || own || '%' THEN RAISE EXCEPTION 'OWN CALENDAR SMOKE FAIL: % is missing their own paper or work: %', k, got; END IF;
  END LOOP;
  IF pg_temp.cal('e') <> '' THEN RAISE EXCEPTION 'OWN CALENDAR SMOKE FAIL: a stranger sees %', pg_temp.cal('e'); END IF;
  IF pg_temp.cal('f') <> '' THEN RAISE EXCEPTION 'OWN CALENDAR SMOKE FAIL: somebody who moved out sees %', pg_temp.cal('f'); END IF;
  IF pg_temp.cal('9') ~ 'Rent|Lease|Moving|insurance|Maple|Application' OR pg_temp.cal('9') NOT LIKE '%Cedar door%' THEN RAISE EXCEPTION 'OWN CALENDAR SMOKE FAIL: the worker sees %', pg_temp.cal('9'); END IF;
  got := pg_temp.cal('a');
  IF got NOT LIKE '%Maple%' OR got NOT LIKE '%Cedar%' OR got NOT LIKE '%Owner family dinner%' OR got NOT LIKE '%Application came in: Cedar%' THEN RAISE EXCEPTION 'OWN CALENDAR SMOKE FAIL: the owner lost something: %', got; END IF;
  -- The same walls when the tables are asked directly, without the calendar.
  FOR k, own IN VALUES ('b', '4'), ('d', '4'), ('c', '5') LOOP
    FOREACH t IN ARRAY ARRAY['rent_records', 'tenant_maintenance_requests', 'property_documents', 'tenancy_notes', 'tenant_messages', 'tenancy_household'] LOOP
      got := pg_temp.ask(k, format('SELECT count(*) FROM %I WHERE tenancy_id IS DISTINCT FROM %L', t, pg_temp.u(own)));
      IF got <> '0' THEN RAISE EXCEPTION 'OWN CALENDAR SMOKE FAIL: % reads % rows of % that are not theirs', k, got, t; END IF;
    END LOOP;
    got := pg_temp.ask(k, format('SELECT (SELECT count(*) FROM rental_tenancies WHERE id <> %L) + (SELECT count(*) FROM rental_applications) + (SELECT count(*) FROM rentals) + (SELECT count(*) FROM property_systems) + (SELECT count(*) FROM instance_members WHERE user_id <> auth.uid())', pg_temp.u(own)));
    IF got <> '0' THEN RAISE EXCEPTION 'OWN CALENDAR SMOKE FAIL: % reads % rows about other homes or people', k, got; END IF;
  END LOOP;
END $$;
SELECT '0503 EACH TENANT SEES THEIR OWN CALENDAR SMOKE: PASS';
ROLLBACK;
