-- 0402 SMOKE -- every mark is kept, and the owner deletes one for good (DR-2392). Rolls back.
-- PASS prints 'DELETE AN APPLICATION SMOKE: PASS'. a owner, b manager, c another landlord.
BEGIN;
\set ON_ERROR_STOP 1
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0402')::uuid $$;
CREATE OR REPLACE FUNCTION pg_temp.i(n text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-b000-00000001' || n || '402')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '402@test.local', '', now(), now() FROM unnest(ARRAY['a','b','c']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.i('0'), 'da-0', 'Delete Co', 'business'), (pg_temp.i('1'), 'da-1', 'Other Co', 'business') ON CONFLICT (id) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.i('0'), pg_temp.u('a'), 'owner', 'Olive'), (pg_temp.i('1'), pg_temp.u('c'), 'owner', 'Other') ON CONFLICT DO NOTHING;
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, property_type, status) VALUES (pg_temp.u('1'), pg_temp.i('0'), pg_temp.u('a'), 'DA-1', 'One', '1 Test Way', 'single-family', 'vacant') ON CONFLICT DO NOTHING;
INSERT INTO delegated_capabilities (instance_id, grantee_user_id, scope_ref, capability, setting, granted_by, role_label) VALUES (pg_temp.i('0'), pg_temp.u('b'), '*', 'application.review', 'allow', pg_temp.u('a'), 'manager');
INSERT INTO rental_applications (id, rental_id, applicant_name, applicant_phone, answers) VALUES
  (pg_temp.u('4'), pg_temp.u('1'), 'Test Testing', '2175550101', '{"income.employer": "Acme"}'), (pg_temp.u('5'), pg_temp.u('1'), 'Ann  Lee', '2175550102', '{}');
INSERT INTO application_documents (application_id, instance_id, kind, title, mime_type, file_data) VALUES (pg_temp.u('4'), pg_temp.i('0'), 'paystub', 'p', 'image/png', 'data:image/png;base64,AA');
INSERT INTO application_calls (application_id, instance_id, contact, outcome, by_user) VALUES (pg_temp.u('4'), pg_temp.i('0'), 'landlord-1', 'spoke', pg_temp.u('a'));
INSERT INTO form_signatures (instance_id, form, subject_id, signer_name, words, sent, sent_hash) VALUES (pg_temp.i('0'), 'application', pg_temp.u('4'), 'Test Testing', repeat('I say this is true. ', 4), '{"phone": "2175550101"}', 'x'),
  (pg_temp.i('0'), 'application', pg_temp.u('5'), 'Ann Lee', repeat('I say this is true. ', 4), '{}', 'x');
CREATE OR REPLACE FUNCTION pg_temp.say(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; WHEN check_violation THEN n := 'name'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'DELETE AN APPLICATION SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
DO $$
DECLARE t uuid := pg_temp.u('4'); r uuid := pg_temp.u('5'); x text;
  mark text := 'WITH d AS (UPDATE rental_applications SET status = %L, decision_reason = %L, decided_at = now() WHERE id = %L RETURNING 1) SELECT count(*)::text FROM d';
  del text := 'SELECT public.delete_application(%L, %L, %L)::text'; rows_ jsonb := '[{"key": "old-1", "name": "Old One"}]';
BEGIN
  -- Two decisions, two reasons, both on file, with who.
  PERFORM pg_temp.say('b', format(mark, 'declined', 'the first reason written', r));
  PERFORM pg_temp.say('a', format(mark, 'approved', 'the second reason written', r));
  PERFORM pg_temp.want(pg_temp.say('a', format('SELECT string_agg(status || '':'' || reason || '':'' || by_name, ''|'' ORDER BY at) FROM application_marks WHERE application_id = %L', r)),
    'declined:the first reason written:|approved:the second reason written:Olive', 'both decisions are kept');
  PERFORM pg_temp.want(pg_temp.say('c', 'SELECT count(*)::text FROM application_marks'), '0', 'another landlord reads none');
  PERFORM pg_temp.want(pg_temp.say('a', format('WITH d AS (DELETE FROM application_marks WHERE application_id = %L RETURNING 1) SELECT count(*)::text FROM d', r)), 'refused', 'nobody edits the marks');
  -- Only the owner deletes.
  PERFORM pg_temp.want(pg_temp.say('b', format(del, t, true, '')), 'refused', 'a manager deleted one');
  PERFORM pg_temp.want(pg_temp.say('c', format(del, t, true, '')), 'refused', 'another landlord deleted one');
  PERFORM pg_temp.want(pg_temp.say('a', format(del, r, false, 'Ann')), 'name', 'a real person went without their name');
  PERFORM pg_temp.want((SELECT count(*)::text FROM rental_applications WHERE id IN (t, r)), '2', 'a refusal removed something');
  -- A test goes whole, and nothing of the other one goes with it.
  PERFORM pg_temp.want(pg_temp.say('a', format(del, t, true, '')), '{"calls": 1, "papers": 1, "signed": 1}', 'the test');
  FOREACH x IN ARRAY ARRAY['rental_applications WHERE id', 'application_documents WHERE application_id', 'application_calls WHERE application_id', 'application_marks WHERE application_id',
                           'application_looks WHERE application_id', 'application_phones WHERE application_id', 'form_signatures WHERE subject_id'] LOOP
    EXECUTE format('SELECT count(*)::text FROM %s = %L', x, t) INTO x; PERFORM pg_temp.want(x, '0', 'something of the test was left');
  END LOOP;
  PERFORM pg_temp.want((SELECT count(*)::text FROM form_signatures WHERE subject_id = r), '1', 'the other person''s signed copy went too');
  PERFORM pg_temp.want((SELECT d.was_test || ':' || d.by_name || ':' || (to_jsonb(d)::text ~* 'testing|5550101|acme') FROM application_deletions d WHERE application_id = t), 'true:Olive:false', 'the note that one was deleted');
  -- A real person: by name, spaces and capitals forgiven.
  PERFORM pg_temp.want(pg_temp.say('a', format(del, r, false, 'ann lee')), '{"calls": 0, "papers": 0, "signed": 1}', 'by name');
  -- An old one stays gone when the same file is brought in again.
  PERFORM pg_temp.want(pg_temp.say('a', format('SELECT public.import_past_applications(%L, %L)::text', pg_temp.i('0'), rows_)), '1', 'the old form comes in');
  PERFORM pg_temp.say('a', format(del, (SELECT id FROM rental_applications WHERE import_key = 'old-1' AND instance_id = pg_temp.i('0')), true, ''));
  PERFORM pg_temp.want(pg_temp.say('a', format('SELECT public.import_past_applications(%L, %L)::text', pg_temp.i('0'), rows_)), '0', 'a deleted one came back');
END $$;
\echo DELETE AN APPLICATION SMOKE: PASS
ROLLBACK;
