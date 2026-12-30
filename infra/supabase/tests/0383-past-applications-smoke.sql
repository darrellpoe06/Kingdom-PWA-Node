-- 0383 SMOKE — a past application is the landlord's to open (DR-2324). Rolls back.
-- PASS prints 'PAST APPLICATIONS SMOKE: PASS'. a owner, b manager, c another landlord, d a stranger signed in.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0383')::uuid $$;
CREATE OR REPLACE FUNCTION pg_temp.i(n text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-b000-00000001' || n || '383')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '383@test.local', '', now(), now() FROM unnest(ARRAY['a','b','c','d']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.i('0'), 'pa-0', 'Past Co', 'business'), (pg_temp.i('1'), 'pa-1', 'Other Co', 'business') ON CONFLICT (id) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.i('0'), pg_temp.u('a'), 'owner', 'Owner'), (pg_temp.i('1'), pg_temp.u('c'), 'owner', 'Other') ON CONFLICT DO NOTHING;
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, property_type, status) VALUES (pg_temp.u('1'), pg_temp.i('0'), pg_temp.u('a'), 'PA-1', 'One', '1 Past Way', 'single-family', 'paying');
INSERT INTO rental_tenancies (id, instance_id, rental_ref, property_label, tenant_name, tenant_phone, status, created_by) VALUES (pg_temp.u('2'), pg_temp.i('0'), 'PA-1', 'One', 'Ann Lee', '(217) 555-0100', 'active', pg_temp.u('a'));
INSERT INTO delegated_capabilities (instance_id, grantee_user_id, scope_ref, capability, setting, granted_by, role_label)
VALUES (pg_temp.i('0'), pg_temp.u('b'), '*', 'application.review', 'allow', pg_temp.u('a'), 'manager');
INSERT INTO property_access_invites (instance_id, email, role_label, scope_ref, capabilities, display_name, invited_by, claimed_at, claimed_by)
VALUES (pg_temp.i('0'), 'b383@test.local', 'manager', '*', ARRAY['application.review'], 'Mo', pg_temp.u('a'), now(), pg_temp.u('b'));
INSERT INTO rental_applications (id, instance_id, rental_id, applicant_name, applicant_phone, applicant_email, answers, created_at)
SELECT pg_temp.u(k), pg_temp.i('0'), pg_temp.u('1'), n, p, e, '{"income.employer": "Acme"}', now() - interval '1 year'
  FROM (VALUES ('4', 'Ann Lee', '2175550100', 'ann@x.co'), ('5', 'Ann Lee', '2175550199', ''), ('6', 'Bo Ray', '', 'BO@x.co ')) v(k, n, p, e);
UPDATE rental_applications SET instance_id = pg_temp.i('0'), imported_from = 'past-form', created_at = now() - interval '1 year' WHERE id IN (pg_temp.u('4'), pg_temp.u('5'), pg_temp.u('6'));
CREATE OR REPLACE FUNCTION pg_temp.say(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'PAST APPLICATIONS SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
DO $$
DECLARE one text := 'SELECT answers->>''income.employer'' FROM public.open_past_application(';
  which text := 'SELECT string_agg(right(id::text, 5) || opens, '','' ORDER BY id) FROM public.past_applications_history() WHERE opens IS NOT NULL';
  give text := format('SELECT public.give_past_applications(%L, %L, ', pg_temp.i('0'), pg_temp.u('b'));
  opens text := 'SELECT count(*)::text FROM rental_applications'; hist text := 'SELECT count(*)::text FROM public.past_applications_history()';
  touch text := format('WITH d AS (UPDATE rental_applications SET status = ''reviewing'' WHERE id = %L RETURNING 1) SELECT count(*)::text FROM d', pg_temp.u('5'));
BEGIN
  PERFORM pg_temp.want(pg_temp.say('a', opens), '3', 'the landlord opens every one');
  PERFORM pg_temp.want(pg_temp.say('a', hist), '0', 'and needs no shorter list');
  PERFORM pg_temp.want(pg_temp.say('b', opens), '0', 'a manager opens no past application');
  PERFORM pg_temp.want(pg_temp.say('b', touch), '0', 'or changes one');
  PERFORM pg_temp.want(pg_temp.say('b', hist), '3', 'and still sees that all three applied');
  PERFORM pg_temp.want(pg_temp.say('b', format('SELECT (same_phone = ARRAY[%L]::uuid[])::text || cardinality(other_phone) FROM public.past_applications_history() WHERE id = %L', pg_temp.u('2'), pg_temp.u('4'))), 'true0', 'the one who got the place is known');
  PERFORM pg_temp.want(pg_temp.say('b', format('SELECT cardinality(same_phone)::text || cardinality(other_phone) FROM public.past_applications_history() WHERE id = %L', pg_temp.u('5'))), '01', 'and another person of the same name is not taken for her');
  -- Somebody new, with the same name and nothing else, opens nothing.
  INSERT INTO rental_applications (id, instance_id, rental_id, applicant_name, applicant_phone) VALUES (pg_temp.u('7'), pg_temp.i('0'), pg_temp.u('1'), 'Ann Lee', '2175550111');
  PERFORM pg_temp.want(pg_temp.say('b', opens), '1', 'a new application is the manager''s to review');
  -- She applies again: her old one opens while the new one is being decided, by phone; his by email. Nobody else's does.
  PERFORM pg_temp.want(pg_temp.say('b', one || quote_literal(pg_temp.u('4')) || ')'), 'refused', 'closed until then');
  INSERT INTO rental_applications (id, instance_id, rental_id, applicant_name, applicant_phone, applicant_email)
  VALUES (pg_temp.u('8'), pg_temp.i('0'), pg_temp.u('1'), 'Ann M Lee', '+1 217 555 0100', ''), (pg_temp.u('9'), pg_temp.i('0'), pg_temp.u('1'), 'Bo Ray', '', 'bo@x.co');
  PERFORM pg_temp.want(pg_temp.say('b', which), '40383applied-again,60383applied-again', 'applying again opens their own past one');
  PERFORM pg_temp.want(pg_temp.say('b', one || quote_literal(pg_temp.u('4')) || ')'), 'Acme', 'and the manager reads it whole');
  PERFORM pg_temp.say('b', one || quote_literal(pg_temp.u('4')) || ')');
  PERFORM pg_temp.want(pg_temp.say('b', one || quote_literal(pg_temp.u('5')) || ')'), 'refused', 'the third is still closed');
  UPDATE rental_applications SET status = 'approved', decision_reason = 'the same standard for all' WHERE id = pg_temp.u('8');
  PERFORM pg_temp.want(pg_temp.say('b', which), '60383applied-again', 'once she is decided on, hers closes again');
  -- The landlord gives it, by name, and takes it back.
  PERFORM pg_temp.want(pg_temp.say('b', give || 'true)::text'), 'refused', 'a manager cannot give it to themselves');
  PERFORM pg_temp.want(pg_temp.say('c', give || 'true)::text'), 'refused', 'nor another landlord');
  PERFORM pg_temp.want(pg_temp.say('a', give || 'true)::text'), 'true', 'the landlord can');
  PERFORM pg_temp.want(pg_temp.say('b', which), '40383given,50383given,60383applied-again', 'then every one opens');
  PERFORM pg_temp.want(pg_temp.say('b', one || quote_literal(pg_temp.u('5')) || ')'), 'Acme', 'and is read');
  PERFORM pg_temp.want(pg_temp.say('b', touch), '0', 'and still not changed');
  PERFORM pg_temp.want(pg_temp.say('a', give || 'false)::text'), 'false', 'and it is taken back');
  PERFORM pg_temp.want(pg_temp.say('b', which), '60383applied-again', 'and closes');
  -- What was opened, and why, is the landlord's to read and nobody's to change.
  PERFORM pg_temp.want(pg_temp.say('a', 'SELECT string_agg(by_name || right(application_id::text, 5) || reason, '','' ORDER BY at) FROM past_application_openings'), 'Mo40383applied-again,Mo50383given', 'each opening is written down once');
  PERFORM pg_temp.want(pg_temp.say('b', 'WITH d AS (DELETE FROM past_application_openings RETURNING 1) SELECT count(*)::text FROM d'), 'refused', 'a manager cannot take one out');
  PERFORM pg_temp.want(pg_temp.say('b', format('WITH d AS (INSERT INTO past_application_access (instance_id, person) VALUES (%L, %L) RETURNING 1) SELECT count(*)::text FROM d', pg_temp.i('0'), pg_temp.u('b'))), 'refused', 'or write their own access');
  PERFORM pg_temp.want(pg_temp.say('c', opens) || pg_temp.say('c', hist) || pg_temp.say('c', 'SELECT count(*)::text FROM past_application_openings'), '000', 'another landlord sees nothing');
  PERFORM pg_temp.want(pg_temp.say('d', opens) || pg_temp.say('d', hist), '00', 'nor does anyone else');
  RAISE NOTICE 'PAST APPLICATIONS SMOKE: PASS';
END $$;
ROLLBACK;
