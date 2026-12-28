-- 0430 SMOKE — the team is everybody. Rolls back. PASS prints 'EVERYBODY SMOKE: PASS'.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0430')::uuid $$;
CREATE OR REPLACE FUNCTION pg_temp.i() RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT pg_temp.u('0') $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', m, '', d::jsonb, now(), now()
  FROM (VALUES ('a', 'owner06@test.local', '{"name":"Amos Field"}'), ('b', '15550100420@phone.poetech.us', '{}'), ('c', 'wife06@test.local', '{"name":"Abigail Field"}'),
    ('d', 'mgr0430@test.local', '{"name":"Naomi Reed"}'), ('e', 'work0430@test.local', '{"name":"Caleb Stone"}'), ('9', 'far0430@test.local', '{}')) v(k, m, d);
INSERT INTO person_links (primary_user, door_user) VALUES (pg_temp.u('a'), pg_temp.u('b'));
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.i(), 'team-0430', 'Rentals', 'business');
-- The owner has two sign-ins, both seated, and sign-in names for names.
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.i(), pg_temp.u('a'), 'owner', 'owner06'), (pg_temp.i(), pg_temp.u('b'), 'owner', 'owner06'), (pg_temp.i(), pg_temp.u('c'), 'owner', 'wife06');
INSERT INTO property_access_invites (id, instance_id, email, invited_phone, role_label, scope_ref, capabilities, display_name, claimed_at, claimed_by) VALUES
  (pg_temp.u('1'), pg_temp.i(), 'mgr0430@test.local', NULL, 'manager', '*', '{message.tenant}', 'Naomi Reed', NULL, NULL),
  (pg_temp.u('2'), pg_temp.i(), '15550100421@phone.poetech.us', '5550100421', 'field_worker', '*', '{docs.add}', 'Isaac Cole', NULL, NULL),
  (pg_temp.u('3'), pg_temp.i(), 'work0430@test.local', NULL, 'field_worker', '*', '{docs.add}', 'Caleb Stone', now(), pg_temp.u('e'));
INSERT INTO contractors_1099 (instance_id, created_by, slug, name, phone, direction) VALUES (pg_temp.i(), pg_temp.u('a'), 'dan-0430', 'Dan Rowe', '(555) 010-0422', 'pay'), (pg_temp.i(), pg_temp.u('a'), 'isaac-0430', 'Isaac Cole', '555-010-0421', 'pay');
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege OR check_violation THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN coalesce(n, '');
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'EVERYBODY SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
DO $$
DECLARE who text := 'SELECT string_agg(name || '' '' || seat || CASE WHEN in_app THEN '''' ELSE '' waits'' END, '', '' ) FROM public.everybody_i_can_tell(pg_temp.i())'; mail text := 'SELECT string_agg(body, '','') FROM property_team_messages';
BEGIN
  PERFORM pg_temp.want(pg_temp.as_('a', who), 'Abigail Field owner, Naomi Reed manager waits, Caleb Stone worker, Isaac Cole worker waits, Dan Rowe worker waits', 'the owner picks from everybody, once each, by name, and not himself twice');
  PERFORM pg_temp.want(pg_temp.as_('b', who), pg_temp.as_('a', who), 'and by his other sign-in too');
  PERFORM pg_temp.want(pg_temp.as_('a', 'SELECT string_agg(phone, '','' ORDER BY phone) FROM public.everybody_i_can_tell(pg_temp.i()) WHERE NOT in_app AND phone IS NOT NULL'), '5550100421,5550100422', 'with a number to text');
  PERFORM pg_temp.want(pg_temp.as_('e', who), 'Abigail Field owner, Amos Field owner, Naomi Reed manager waits', 'a worker picks from the owners and managers');
  PERFORM pg_temp.want(pg_temp.as_('e', 'SELECT count(phone)::text FROM public.everybody_i_can_tell(pg_temp.i())'), '0', 'and sees no numbers');
  PERFORM pg_temp.want(pg_temp.as_('9', who), '', 'a stranger sees nobody');
  -- The manager has not opened the app. She is told, and it is hers when she comes in. The worker does not see it.
  PERFORM pg_temp.want(pg_temp.as_('a', 'SELECT public.tell_these(pg_temp.i(), ''Meet at nine'', ARRAY[pg_temp.u(''1'')])::text'), '1', 'she is told before she comes in');
  PERFORM pg_temp.want(pg_temp.as_('d', mail), '', 'nothing is open to her yet');
  PERFORM pg_temp.as_('d', 'SELECT public.claim_property_access()::text');
  PERFORM pg_temp.want(pg_temp.as_('d', mail), 'Meet at nine', 'and it is waiting when she does');
  PERFORM pg_temp.want(pg_temp.as_('e', mail), '', 'the worker does not read what was not sent to him');
  PERFORM pg_temp.want((SELECT sender_name || ' to ' || to_names FROM property_team_messages), 'Amos Field to Naomi Reed', 'by name, both ends');
  PERFORM pg_temp.want(pg_temp.as_('a', who), 'Abigail Field owner, Naomi Reed manager, Caleb Stone worker, Isaac Cole worker waits, Dan Rowe worker waits', 'and she is in');
  PERFORM pg_temp.want(pg_temp.as_('9', 'SELECT public.tell_these(pg_temp.i(), ''x'', ARRAY[pg_temp.u(''1'')])::text'), 'refused', 'a stranger tells nobody');
  RAISE NOTICE 'EVERYBODY SMOKE: PASS';
END $$;
ROLLBACK;
