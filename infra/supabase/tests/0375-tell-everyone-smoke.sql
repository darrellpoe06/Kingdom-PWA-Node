-- 0375 SMOKE — tell everyone at once, and remind by itself (DR-2310). Rolls back.
-- PASS prints 'TELL EVERYONE SMOKE: PASS'.
-- a owner, b manager, c worker, d tenant of One, e tenant of Two, f in d's household, 9 a stranger.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0375')::uuid $$;
CREATE OR REPLACE FUNCTION pg_temp.t(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-c000-0000000' || k || '0375')::uuid $$;
CREATE OR REPLACE FUNCTION pg_temp.i() RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT '00000000-0000-4000-b000-000000010375'::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '375@test.local', '', now(), now() FROM unnest(ARRAY['a','b','c','d','e','f','9']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.i(), 'tell-375', 'Tell', 'business') ON CONFLICT (id) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.i(), pg_temp.u('a'), 'owner', 'Owner') ON CONFLICT DO NOTHING;
INSERT INTO property_access_invites (instance_id, email, role_label, scope_ref, capabilities, display_name, invited_by, claimed_at, claimed_by) VALUES
  (pg_temp.i(), 'b375@test.local', 'manager', '*', '{message.tenant}', 'Manager', pg_temp.u('a'), now(), pg_temp.u('b')),
  (pg_temp.i(), 'c375@test.local', 'field_worker', '*', '{docs.add}', 'Worker', pg_temp.u('a'), now(), pg_temp.u('c'));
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
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'TELL EVERYONE SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;

DO $$
DECLARE
  mail text := 'SELECT count(*) FROM tenant_messages WHERE instance_id = pg_temp.i()';
  team text := 'SELECT count(*) FROM property_team_messages WHERE instance_id = pg_temp.i()';
  tell text := 'SELECT public.tell_everyone(pg_temp.i(), ''Water is off Tuesday, 9 to 11.'', ARRAY[pg_temp.t(''d''), pg_temp.t(''e''), pg_temp.t(''9'')])';
  noon timestamptz := '2026-12-05 12:00 America/Chicago';
BEGIN
  -- One message, a private copy in each rented home; our own house is not a tenant.
  PERFORM pg_temp.want(pg_temp.num('a', tell), 2, 'the owner tells every tenant');
  PERFORM pg_temp.want(pg_temp.num('d', mail), 1, 'a tenant reads only their own copy');
  PERFORM pg_temp.want(pg_temp.num('f', mail), 1, 'their household reads it too');
  PERFORM pg_temp.want(pg_temp.num('9', mail), 0, 'a stranger reads nothing');
  PERFORM pg_temp.want(pg_temp.num('c', tell), -1, 'a worker does not write to every tenant');
  PERFORM pg_temp.want(pg_temp.num('d', tell), -1, 'a tenant does not write to every tenant');
  PERFORM pg_temp.want(pg_temp.num('b', tell), 2, 'the manager tells every tenant');
  -- A household talks inside its own home, and the other home never sees it.
  PERFORM pg_temp.want(pg_temp.num('f', 'WITH x AS (INSERT INTO tenant_messages (instance_id, tenancy_id, sender_user_id, from_role, body) VALUES (pg_temp.i(), pg_temp.t(''d''), auth.uid(), ''household'', ''I will be home'') RETURNING 1) SELECT count(*) FROM x'), 1, 'someone in the household answers');
  PERFORM pg_temp.want(pg_temp.num('d', mail), 3, 'the tenant reads their household');
  PERFORM pg_temp.want(pg_temp.num('e', mail), 2, 'the other home does not');

  -- Team talk: managers by default, workers when asked, tenants never.
  PERFORM pg_temp.want(pg_temp.num('a', 'SELECT CASE WHEN public.tell_the_team(pg_temp.i(), ''Between us'') IS NULL THEN 0 ELSE 1 END'), 1, 'the owner writes to the managers');
  PERFORM pg_temp.want(pg_temp.num('b', team), 1, 'a manager reads it');
  PERFORM pg_temp.want(pg_temp.num('c', team), 0, 'a worker does not');
  PERFORM pg_temp.want(pg_temp.num('c', 'SELECT CASE WHEN public.tell_the_team(pg_temp.i(), ''The roof at One leaks'') IS NULL THEN 0 ELSE 1 END'), 1, 'a worker writes to us');
  PERFORM pg_temp.want(pg_temp.num('c', team), 1, 'and reads their own');
  PERFORM pg_temp.want(pg_temp.num('a', 'SELECT CASE WHEN public.tell_the_team(pg_temp.i(), ''All hands'', ''team'') IS NULL THEN 0 ELSE 1 END'), 1, 'the owner writes to everyone who works with us');
  PERFORM pg_temp.want(pg_temp.num('c', team), 2, 'a worker reads that one');
  PERFORM pg_temp.want(pg_temp.num('d', team), 0, 'a tenant never reads team talk');
  PERFORM pg_temp.want(pg_temp.num('d', 'SELECT CASE WHEN public.tell_the_team(pg_temp.i(), ''x'') IS NULL THEN 0 ELSE 1 END'), -1, 'nor writes in it');

  -- Reminders. Off sends nothing. Only an owner turns one on.
  PERFORM pg_temp.want(public.send_reminders_on(noon), 0, 'nothing is on');
  PERFORM pg_temp.want(pg_temp.num('b', 'SELECT 1 FROM public.save_reminder(pg_temp.i(), ''rent-not-seen'', true, 4, ''x'')'), -1, 'a manager does not turn one on');
  PERFORM pg_temp.want(pg_temp.num('a', 'SELECT 1 FROM public.save_reminder(pg_temp.i(), ''rent-not-seen'', true, 4, ''Hi {name}, we do not show {about} rent for {home} yet.'')'), 1, 'the owner does');
  -- Dee paid in cash and the manager wrote it down with no month on it: seen.
  INSERT INTO rent_records (instance_id, tenancy_id, reported_by_role, amount, method, status, reported_at, paid_on) VALUES (pg_temp.i(), pg_temp.t('d'), 'manager', 900, 'cash', 'reported', '2026-11-28', '2026-11-28');
  PERFORM pg_temp.want(public.send_reminders_on('2026-12-05 06:00 America/Chicago'), 0, 'nobody is told at six in the morning');
  PERFORM pg_temp.want(public.send_reminders_on('2026-12-04 12:00 America/Chicago'), 0, 'not before the day');
  PERFORM pg_temp.want(public.send_reminders_on(noon), 1, 'only the home with no payment');
  PERFORM pg_temp.want((SELECT count(*)::int FROM tenant_messages WHERE tenancy_id = pg_temp.t('e') AND body LIKE 'Hi Eve, we do not show December rent for Two yet.%' AND sender_user_id IS NULL), 1, 'in the family''s words');
  PERFORM pg_temp.want(public.send_reminders_on(noon), 0, 'once, however often it runs');
  PERFORM pg_temp.want(public.send_reminders_on('2026-12-08 12:00 America/Chicago'), 0, 'and not again that month');
  -- To us, not to a tenant: a tenant is waiting on an answer.
  UPDATE tenant_messages SET sent_at = '2026-12-01' WHERE instance_id = pg_temp.i();
  INSERT INTO tenant_messages (instance_id, tenancy_id, sender_user_id, from_role, body, sent_at) VALUES (pg_temp.i(), pg_temp.t('e'), pg_temp.u('e'), 'tenant', 'Any word on the heater?', '2026-12-02');
  PERFORM pg_temp.num('a', 'SELECT 1 FROM public.save_reminder(pg_temp.i(), ''tenant-waiting'', true, 2, ''{home} is waiting: {about}'')');
  PERFORM pg_temp.want(public.send_reminders_on('2026-12-09 12:00 America/Chicago'), 1, 'we are told who is waiting');
  PERFORM pg_temp.want(pg_temp.num('b', 'SELECT count(*) FROM property_team_messages WHERE from_role = ''app'' AND body = ''Two is waiting: Any word on the heater?'''), 1, 'in team talk');
  PERFORM pg_temp.want(pg_temp.num('c', 'SELECT count(*) FROM public.reminders_due(pg_temp.i(), ''tenant-waiting'', 0)'), 0, 'a worker is not shown who is behind');
  RAISE NOTICE 'TELL EVERYONE SMOKE: PASS';
END $$;
ROLLBACK;
