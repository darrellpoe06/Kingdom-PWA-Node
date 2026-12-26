-- 0404 SMOKE -- everyone, or only the ones you pick (DR-2395). Rolls back.
-- PASS prints 'PICK WHO SMOKE: PASS'.
-- a owner, b manager, c worker, d tenant of One, e tenant of Two, f in d's household, 7 another worker, 9 a stranger.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0404')::uuid $$;
CREATE OR REPLACE FUNCTION pg_temp.t(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-c000-0000000' || k || '0404')::uuid $$;
CREATE OR REPLACE FUNCTION pg_temp.i() RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT '00000000-0000-4000-b000-000000010404'::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '404@test.local', '', now(), now() FROM unnest(ARRAY['a','b','c','7','d','e','f','9']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.i(), 'pick-404', 'Tell', 'business') ON CONFLICT (id) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.i(), pg_temp.u('a'), 'owner', 'Owner') ON CONFLICT DO NOTHING;
INSERT INTO property_access_invites (instance_id, email, role_label, scope_ref, capabilities, display_name, invited_by, claimed_at, claimed_by) VALUES
  (pg_temp.i(), 'b404@test.local', 'manager', '*', '{message.tenant}', 'Manager', pg_temp.u('a'), now(), pg_temp.u('b')),
  (pg_temp.i(), 'c404@test.local', 'field_worker', '*', '{docs.add}', 'Worker', pg_temp.u('a'), now(), pg_temp.u('c')),
  (pg_temp.i(), '7404@test.local', 'field_worker', '*', '{docs.add}', 'Other Worker', pg_temp.u('a'), now(), pg_temp.u('7'));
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
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'PICK WHO SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;

CREATE OR REPLACE FUNCTION pg_temp.say(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM pg_temp.be(k);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege OR check_violation THEN n := 'refused'; END;
  PERFORM pg_temp.be(''); RETURN coalesce(n, '');
END $$;
CREATE OR REPLACE FUNCTION pg_temp.same(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'PICK WHO SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;

DO $$
DECLARE
  mail text := 'SELECT count(*) FROM tenant_messages WHERE instance_id = pg_temp.i()';
  team text := 'SELECT count(*) FROM property_team_messages WHERE instance_id = pg_temp.i()';
BEGIN
  -- One tenant is told, by name. The other has nothing, and nothing says there was another.
  PERFORM pg_temp.want(pg_temp.num('a', 'SELECT public.tell_everyone(pg_temp.i(), ''Hi {name}, the rent for {home} is late.'', ARRAY[pg_temp.t(''e'')])'), 1, 'one home is told');
  PERFORM pg_temp.same(pg_temp.say('e', 'SELECT string_agg(body, ''|'') FROM tenant_messages WHERE instance_id = pg_temp.i()'), 'Hi Eve, the rent for Two is late.', 'in her name');
  PERFORM pg_temp.want(pg_temp.num('d', mail), 0, 'the one not picked has nothing');
  PERFORM pg_temp.want(pg_temp.num('c', 'SELECT public.tell_everyone(pg_temp.i(), ''x'', ARRAY[pg_temp.t(''e'')])'), -1, 'a worker still writes to no tenant');

  -- Who is late: nothing shown for the month. December paid by Dee, November alone by Eve.
  INSERT INTO rent_records (instance_id, tenancy_id, reported_by_role, amount, method, status, reported_at, for_period) VALUES
    (pg_temp.i(), pg_temp.t('d'), 'manager', 900, 'cash', 'confirmed', '2026-12-01', '2026-12'), (pg_temp.i(), pg_temp.t('e'), 'manager', 900, 'cash', 'confirmed', '2026-11-29', '2026-11');
  PERFORM pg_temp.same((SELECT string_agg(tenancy_id::text, ',') FROM public.homes_to_pick_on(pg_temp.i(), '2026-12-20') WHERE why = 'late'), pg_temp.t('e')::text, 'only the home with nothing for December');
  PERFORM pg_temp.want((SELECT count(*)::int FROM public.homes_to_pick_on(pg_temp.i(), '2026-12-01') WHERE why = 'late'), 0, 'nobody is late on the 1st');
  UPDATE rent_records SET remaining_after = 200 WHERE tenancy_id = pg_temp.t('d') AND instance_id = pg_temp.i();
  PERFORM pg_temp.same((SELECT string_agg(tenancy_id::text, ',') FROM public.homes_to_pick_on(pg_temp.i(), '2026-12-20') WHERE why = 'owes-rest'), pg_temp.t('d')::text, 'who still owes the rest');
  PERFORM pg_temp.want(pg_temp.num('c', 'SELECT count(*) FROM public.homes_to_pick(pg_temp.i())'), 0, 'a worker is not shown who is late');
  PERFORM pg_temp.want(pg_temp.num('d', 'SELECT count(*) FROM public.homes_to_pick(pg_temp.i())'), 0, 'nor is a tenant');
  PERFORM pg_temp.want(pg_temp.num('a', 'SELECT count(*) FROM public.homes_to_pick_on(pg_temp.i(), ''2026-12-20'')'), -1, 'the day is not the caller''s to choose');

  -- One worker by name: he reads it, the landlord reads it, the manager and the other worker do not.
  PERFORM pg_temp.same(pg_temp.say('a', 'SELECT string_agg(name || '':'' || seat, '','') FROM public.team_i_can_tell(pg_temp.i())'), 'Manager:manager,Other Worker:worker,Worker:worker', 'who the owner can pick');
  PERFORM pg_temp.same(pg_temp.say('c', 'SELECT string_agg(name, '','') FROM public.team_i_can_tell(pg_temp.i())'), 'Owner,Manager', 'a worker picks from us, not the other workers');
  PERFORM pg_temp.same(pg_temp.say('d', 'SELECT string_agg(name, '','') FROM public.team_i_can_tell(pg_temp.i())'), '', 'a tenant sees none of the team');
  PERFORM pg_temp.want(pg_temp.num('a', 'SELECT public.tell_people(pg_temp.i(), ''Bring the ladder'', ARRAY[pg_temp.u(''c''), pg_temp.u(''d'')])'), 1, 'a tenant is never one of the team');
  PERFORM pg_temp.want(pg_temp.num('c', team), 1, 'the one picked reads it');
  PERFORM pg_temp.want(pg_temp.num('7', team), 0, 'the other worker does not');
  PERFORM pg_temp.want(pg_temp.num('b', team), 0, 'the manager does not, unless picked');
  PERFORM pg_temp.want(pg_temp.num('a', team), 1, 'the owner does');
  PERFORM pg_temp.want(pg_temp.num('a', 'SELECT public.tell_people(pg_temp.i(), ''x'', ARRAY[]::uuid[])'), -1, 'nobody picked, nothing sent');
  PERFORM pg_temp.want(pg_temp.num('c', 'SELECT CASE WHEN public.tell_the_team(pg_temp.i(), ''x'', ''some'') IS NULL THEN 0 ELSE 1 END'), -1, 'some with nobody named is refused');

  -- What the app sends by itself leaves out the home an owner left out, and does not call it told.
  PERFORM pg_temp.num('a', 'SELECT 1 FROM public.save_reminder(pg_temp.i(), ''form-waiting'', true, 3, ''Hi {name}'', ARRAY[pg_temp.t(''e'')])');
  PERFORM pg_temp.want(public.send_reminders_on('2026-12-20 12:00 America/Chicago'), 1, 'only the home not left out');
  PERFORM pg_temp.want((SELECT count(*)::int FROM property_reminder_log WHERE instance_id = pg_temp.i()), 1, 'the one left out is not written down as told');
  PERFORM pg_temp.num('a', 'SELECT 1 FROM public.save_reminder(pg_temp.i(), ''form-waiting'', true, 3, ''Hi {name}'')');
  PERFORM pg_temp.want((SELECT cardinality(leave_out) FROM property_reminder_rules WHERE instance_id = pg_temp.i()), 1, 'an older screen saving the words keeps who is left out');
  PERFORM pg_temp.want(pg_temp.num('b', 'SELECT 1 FROM public.save_reminder(pg_temp.i(), ''form-waiting'', true, 3, ''x'', ''{}'')'), -1, 'a manager does not change it');
  RAISE NOTICE 'PICK WHO SMOKE: PASS';
END $$;
ROLLBACK;
