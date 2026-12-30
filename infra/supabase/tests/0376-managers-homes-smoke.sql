-- 0376 SMOKE — a manager's homes, and who opened what (DR-2315). Rolls back.
-- PASS prints 'MANAGERS HOMES SMOKE: PASS'.
-- a owner, b manager (invited on One only), c worker, d tenant of Two, 9 a stranger.
-- One is rented and paid; Two is rented and paid; Adv is advertised; Ours is our own home.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0376')::uuid $$;
CREATE OR REPLACE FUNCTION pg_temp.t(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-c000-0000000' || k || '0376')::uuid $$;
CREATE OR REPLACE FUNCTION pg_temp.i() RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT '00000000-0000-4000-b000-000000010376'::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '376@test.local', '', now(), now() FROM unnest(ARRAY['a','b','c','d','9']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.i(), 'homes-376', 'Homes', 'business') ON CONFLICT (id) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.i(), pg_temp.u('a'), 'owner', 'Owner') ON CONFLICT DO NOTHING;
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, unit, property_type, status, city, state, monthly_rent, listed_at) VALUES
  (pg_temp.t('1'), pg_temp.i(), pg_temp.u('a'), 'HO-1', 'One', '1 Homes Way', '', 'single-family', 'occupied', 'Champaign', 'IL', 900, NULL),
  (pg_temp.t('2'), pg_temp.i(), pg_temp.u('a'), 'HO-2', 'Two', '2 Homes Way', '', 'single-family', 'occupied', 'Champaign', 'IL', 900, now()),
  (pg_temp.t('3'), pg_temp.i(), pg_temp.u('a'), 'HO-3', 'Adv', '3 Homes Way', '', 'single-family', 'vacant', 'Champaign', 'IL', 900, now()),
  (pg_temp.t('4'), pg_temp.i(), pg_temp.u('a'), 'HO-4', 'Ours', '4 Homes Way', '', 'primary-home', 'owner-occupied', 'Champaign', 'IL', 0, NULL);
INSERT INTO rental_tenancies (id, instance_id, created_by, tenant_user_id, rental_ref, property_label, tenant_name, status, monthly_rent, lease_start, tenant_from) VALUES
  (pg_temp.t('c'), pg_temp.i(), pg_temp.u('a'), NULL, 'HO-1', 'One', 'Cee Tenant', 'active', 900, '2026-01-01', '2026-01-01'),
  (pg_temp.t('d'), pg_temp.i(), pg_temp.u('a'), pg_temp.u('d'), 'HO-2', 'Two', 'Dee Tenant', 'active', 900, '2026-01-01', '2026-01-01'),
  (pg_temp.t('e'), pg_temp.i(), pg_temp.u('a'), NULL, 'HO-4', 'Ours', 'Us', 'active', 0, '2026-01-01', '2026-01-01');
-- Both homes are paid, this month and next, and confirmed.
INSERT INTO rent_records (instance_id, tenancy_id, amount, status, for_period, paid_on)
SELECT pg_temp.i(), pg_temp.t(k), 900, 'confirmed', to_char(date_trunc('month', now() AT TIME ZONE 'America/Chicago') + m * interval '1 month', 'YYYY-MM'), (now() AT TIME ZONE 'America/Chicago')::date
  FROM unnest(ARRAY['c','d']) k, unnest(ARRAY[0, 1]) m;
INSERT INTO property_access_invites (instance_id, email, role_label, scope_ref, tenancy_id, capabilities, display_name, invited_by) VALUES
  (pg_temp.i(), 'b376@test.local', 'manager', 'HO-1', pg_temp.t('c'), '{request.manage,rentroll.view,property.history}', 'Manager', pg_temp.u('a')),
  (pg_temp.i(), 'c376@test.local', 'field_worker', '*', NULL, '{docs.add,property.history}', 'Worker', pg_temp.u('a'));
UPDATE property_access_invites SET claimed_by = pg_temp.u(left(email, 1)), claimed_at = now() WHERE instance_id = pg_temp.i();
INSERT INTO property_documents (id, instance_id, tenancy_id, rental_ref, kind, title, storage_path)
VALUES (pg_temp.t('f'), pg_temp.i(), pg_temp.t('d'), pg_temp.t('2'), 'lease', 'Lease of Two', 'data:text/plain;base64,QQ==');

CREATE OR REPLACE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config('role', CASE WHEN k = '' THEN 'postgres' ELSE 'authenticated' END, true);
  PERFORM set_config('request.jwt.claims', CASE WHEN k = '' THEN '{}' ELSE json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text END, true);
END $$;
CREATE OR REPLACE FUNCTION pg_temp.say(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM pg_temp.be(k);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege OR check_violation THEN n := 'refused'; END;
  PERFORM pg_temp.be(''); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'MANAGERS HOMES SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;

DO $$
DECLARE
  homes text := 'SELECT coalesce(string_agg(display_name, '','' ORDER BY display_name), ''none'') FROM rentals WHERE instance_id = pg_temp.i()';
  rent text := 'SELECT count(DISTINCT tenancy_id) FROM rent_records WHERE instance_id = pg_temp.i()';
  papers text := 'SELECT count(*) FROM property_documents WHERE instance_id = pg_temp.i()';
  closed text := 'SELECT coalesce(string_agg(home, '','' ORDER BY home), ''none'') FROM public.homes_closed_to_me(pg_temp.i())';
  log text := 'SELECT coalesce(string_agg(reason, '','' ORDER BY at), ''none'') FROM home_openings WHERE instance_id = pg_temp.i()';
  setit text := 'SELECT public.set_manager_homes(pg_temp.i(), pg_temp.u(''b''), %L, %L::uuid[])::text';
  two text := 'SELECT public.open_home(pg_temp.t(''2''))';
BEGIN
  -- Before anybody chooses, nothing changes.
  PERFORM pg_temp.want(pg_temp.say('b', homes), 'One', 'a manager invited on one home has that home, as before');
  PERFORM pg_temp.want(pg_temp.say('b', closed), 'none', 'and no list of others');

  PERFORM pg_temp.want(pg_temp.say('b', format(setit, 'every', '{}')), 'refused', 'a manager does not give herself homes');
  PERFORM pg_temp.want(pg_temp.say('c', format(setit, 'every', '{}')), 'refused', 'nor does a worker');
  PERFORM pg_temp.want(pg_temp.say('9', format(setit, 'every', '{}')), 'refused', 'nor a stranger');

  -- Every home, always: every rental, and never our own home.
  PERFORM pg_temp.want(pg_temp.say('a', format(setit, 'every', '{}')), 'true', 'the owner gives every home');
  PERFORM pg_temp.want(pg_temp.say('b', homes), 'Adv,One,Two', 'every rental, not our own home');
  PERFORM pg_temp.want(pg_temp.say('b', rent), '2', 'and their rent');
  PERFORM pg_temp.want(pg_temp.say('b', 'SELECT count(*) FROM rental_tenancies WHERE id = pg_temp.t(''e'')'), '0', 'our own home''s record stays ours');

  -- The advertised homes always; the others when there is a reason.
  PERFORM pg_temp.want(pg_temp.say('a', format(setit, 'reason', '{}')), 'true', 'the owner chooses reasons');
  PERFORM pg_temp.want(pg_temp.say('b', homes), 'Adv', 'only the advertised home is open; a listed home somebody lives in is not advertised');
  PERFORM pg_temp.want(pg_temp.say('b', rent), '0', 'no rent of a closed home');
  PERFORM pg_temp.want(pg_temp.say('b', papers), '0', 'no papers of a closed home');
  PERFORM pg_temp.want(pg_temp.say('b', closed), 'One,Two', 'the closed ones are named, and nothing else');
  PERFORM pg_temp.want(pg_temp.say('b', two), 'closed', 'a closed home says closed');
  PERFORM pg_temp.want(pg_temp.say('a', log), 'none', 'and nothing was opened');
  PERFORM pg_temp.want(pg_temp.say('c', 'SELECT count(*) FROM property_documents WHERE id = pg_temp.t(''f'')'), '1', 'a worker''s access is not touched by a manager''s rule');

  -- An issue opens it, and settling the issue closes it.
  INSERT INTO tenant_maintenance_requests (id, instance_id, rental_id, title, status, created_by, created_by_role) VALUES (pg_temp.t('7'), pg_temp.i(), pg_temp.t('2'), 'Sink', 'submitted', pg_temp.u('a'), 'landlord');
  PERFORM pg_temp.want(pg_temp.say('b', homes), 'Adv,Two', 'a job opens that home');
  PERFORM pg_temp.want(pg_temp.say('b', papers), '1', 'and its papers');
  PERFORM pg_temp.want(pg_temp.say('b', two), 'job', 'the reason is said');
  PERFORM pg_temp.want(pg_temp.say('b', two), 'job', 'opened again');
  PERFORM pg_temp.want(pg_temp.say('a', log), 'job', 'one line for one visit');
  UPDATE tenant_maintenance_requests SET status = 'resolved' WHERE id = pg_temp.t('7');
  PERFORM pg_temp.want(pg_temp.say('b', homes), 'Adv', 'fixed, it closes');

  -- Money.
  DELETE FROM rent_records WHERE tenancy_id = pg_temp.t('c');
  PERFORM pg_temp.want(pg_temp.say('b', homes), 'Adv,One', 'no payment written down opens that home');
  PERFORM pg_temp.want(pg_temp.say('b', 'SELECT public.open_home(pg_temp.t(''1''))'), 'rent', 'for the rent');
  INSERT INTO rent_records (instance_id, tenancy_id, amount, status, for_period, paid_on)
  SELECT pg_temp.i(), pg_temp.t('c'), 900, 'confirmed', to_char(date_trunc('month', now() AT TIME ZONE 'America/Chicago') + m * interval '1 month', 'YYYY-MM'), (now() AT TIME ZONE 'America/Chicago')::date FROM unnest(ARRAY[0, 1]) m;
  PERFORM pg_temp.want(pg_temp.say('b', homes), 'Adv', 'paid and confirmed, it closes');
  DELETE FROM rent_records WHERE tenancy_id = pg_temp.t('c') AND for_period = to_char(date_trunc('month', now() AT TIME ZONE 'America/Chicago') + interval '1 month', 'YYYY-MM');
  PERFORM pg_temp.want(public.home_reason(pg_temp.u('b'), pg_temp.t('1'), (date_trunc('month', now() AT TIME ZONE 'America/Chicago') + interval '1 month')::date - 4), 'rent', 'rent coming up in four days opens it');
  PERFORM pg_temp.want(public.home_reason(pg_temp.u('b'), pg_temp.t('1'), (date_trunc('month', now() AT TIME ZONE 'America/Chicago') + interval '1 month')::date - 9), NULL, 'nine days before, it is closed');
  -- Next month is paid again, or the last days of any month open this home for the rent coming up and the
  -- checks below read the calendar instead of the rule (it failed the whole lane on 2026-12-27).
  INSERT INTO rent_records (instance_id, tenancy_id, amount, status, for_period, paid_on)
  SELECT pg_temp.i(), pg_temp.t('c'), 900, 'confirmed', to_char(date_trunc('month', now() AT TIME ZONE 'America/Chicago') + interval '1 month', 'YYYY-MM'), (now() AT TIME ZONE 'America/Chicago')::date;

  -- A tenant writes to us.
  INSERT INTO tenant_messages (instance_id, tenancy_id, sender_user_id, from_role, body) VALUES (pg_temp.i(), pg_temp.t('d'), pg_temp.u('d'), 'tenant', 'The heat is off');
  PERFORM pg_temp.want(pg_temp.say('b', two), 'message', 'a tenant''s message opens it');
  UPDATE tenant_messages SET sent_at = now() - interval '4 days' WHERE instance_id = pg_temp.i();
  PERFORM pg_temp.want(pg_temp.say('b', two), 'closed', 'and it closes after three days');

  -- A reason in her own words, good for a day, in the log.
  PERFORM pg_temp.want(pg_temp.say('b', 'SELECT public.open_home(pg_temp.t(''2''), ''x'')'), 'closed', 'one letter is not a reason');
  PERFORM pg_temp.want(pg_temp.say('b', 'SELECT public.open_home(pg_temp.t(''2''), ''Insurance is asking for the lease'')'), 'said', 'a written reason opens it');
  PERFORM pg_temp.want(pg_temp.say('b', papers), '1', 'and its papers');
  PERFORM pg_temp.want(pg_temp.say('b', 'SELECT CASE WHEN public.property_document_opened(pg_temp.t(''f''), encode(sha256(convert_to(''data:text/plain;base64,QQ=='', ''UTF8'')), ''hex'')) IS NULL THEN ''no'' ELSE ''yes'' END'), 'yes', 'a manager''s reading of a paper is recorded');
  PERFORM pg_temp.want((SELECT reader_role FROM property_document_reads WHERE document_id = pg_temp.t('f')), 'manager', 'as a manager''s');
  PERFORM pg_temp.want(pg_temp.say('a', 'SELECT said FROM home_openings WHERE instance_id = pg_temp.i() AND reason = ''said'''), 'Insurance is asking for the lease', 'the owner reads why');
  PERFORM pg_temp.want(pg_temp.say('b', 'WITH x AS (DELETE FROM home_openings RETURNING 1) SELECT count(*) FROM x'), 'refused', 'nobody erases the log');
  PERFORM pg_temp.want(pg_temp.say('d', log), 'none', 'a tenant does not read the log');
  PERFORM pg_temp.want(pg_temp.say('9', log), 'none', 'nor a stranger');
  UPDATE home_openings SET at = at - interval '25 hours' WHERE instance_id = pg_temp.i();
  PERFORM pg_temp.want(pg_temp.say('b', two), 'closed', 'the next day it is closed');

  -- A home the owner picked is always open; our own home cannot be picked.
  PERFORM pg_temp.want(pg_temp.say('a', format(setit, 'reason', ARRAY[pg_temp.t('2'), pg_temp.t('4')])), 'true', 'the owner picks one more');
  PERFORM pg_temp.want(pg_temp.say('b', homes), 'Adv,Two', 'it is always open, and ours never is');
  PERFORM pg_temp.want(pg_temp.say('b', 'SELECT public.open_home(pg_temp.t(''4''))'), 'none', 'our own home does not open');
  PERFORM pg_temp.want(pg_temp.say('c', two), 'every', 'a worker''s opening is written too');
  PERFORM pg_temp.want(pg_temp.say('a', two), 'landlord', 'the family''s own is not');
  PERFORM pg_temp.want(pg_temp.say('a', 'SELECT count(*) FROM home_openings WHERE instance_id = pg_temp.i() AND person = pg_temp.u(''a'')'), '0', 'the log is about the people we let in');
  PERFORM pg_temp.want(pg_temp.say('b', 'SELECT count(*) FROM public.manager_homes_today(pg_temp.i(), pg_temp.u(''b''))'), '0', 'the owner''s page is the owner''s');

  -- Taking away her access takes it all away.
  UPDATE property_access_invites SET revoked = true WHERE instance_id = pg_temp.i() AND claimed_by = pg_temp.u('b');
  PERFORM pg_temp.want(pg_temp.say('b', homes), 'none', 'removed, nothing is open');
  RAISE NOTICE 'MANAGERS HOMES SMOKE: PASS';
END $$;
ROLLBACK;
