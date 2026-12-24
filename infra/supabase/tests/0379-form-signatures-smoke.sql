-- 0379 + 0380 SMOKE — a yes is kept as a signature; an applicant is told, and we
-- see what they see (DR-2318, DR-2319). Rolls back. PASS prints 'FORM SIGNATURES SMOKE: PASS'.
-- a owner, b tenant, c another landlord. An applicant has no account.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0379')::uuid $$;
CREATE OR REPLACE FUNCTION pg_temp.i(n text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-b000-00000001' || n || '379')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '379@test.local', '', now(), now() FROM unnest(ARRAY['a','b','c']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.i('0'), 'sg-0', 'Sign Co', 'business'), (pg_temp.i('1'), 'sg-1', 'Other Co', 'business') ON CONFLICT (id) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.i('0'), pg_temp.u('a'), 'owner', 'Owner'), (pg_temp.i('1'), pg_temp.u('c'), 'owner', 'Other') ON CONFLICT DO NOTHING;
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, property_type, status, listed_at, portal_registration_enabled) VALUES (pg_temp.u('1'), pg_temp.i('0'), pg_temp.u('a'), 'SG-1', 'One', '1 Sign Way', 'single-family', 'vacant', now(), true);
INSERT INTO rental_tenancies (id, instance_id, rental_ref, property_label, tenant_user_id, tenant_name, status, created_by) VALUES (pg_temp.u('2'), pg_temp.i('0'), 'SG-1', 'One', pg_temp.u('b'), 'Bea Tenant', 'active', pg_temp.u('a'));
INSERT INTO tenant_maintenance_requests (id, instance_id, rental_id, title, status, created_by, created_by_role) VALUES (pg_temp.u('3'), pg_temp.i('0'), pg_temp.u('1'), 'Roof', 'submitted', pg_temp.u('a'), 'landlord');
INSERT INTO work_order_crew (request_id, instance_id, name, part, token, added_by) VALUES (pg_temp.u('3'), pg_temp.i('0'), 'Cal', 'looking', repeat('b', 64), pg_temp.u('a'));
CREATE OR REPLACE FUNCTION pg_temp.say(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  IF k = 'nobody' THEN PERFORM set_config('role', 'anon', true); PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true);
  ELSE PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true); END IF;
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege OR check_violation OR not_null_violation THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'FORM SIGNATURES SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.apply(k text, n text, signed boolean) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  IF k = 'nobody' THEN PERFORM set_config('role', 'anon', true); PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true);
  ELSE PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true); END IF;
  INSERT INTO rental_applications (id, rental_id, applicant_name, applicant_phone, answers) VALUES (pg_temp.u(n), pg_temp.u('1'), 'Ann Applicant', '2175550100',
    '{"income.employer": "Acme"}'::jsonb || CASE WHEN signed THEN jsonb_build_object('signed.words', repeat('I sign this. ', 5), 'signed.device', '2026-12-24T18:00:00Z') ELSE '{}'::jsonb END);
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true);
END $$;
DO $$
DECLARE w text := repeat('I sign this. ', 5); s record;
BEGIN
  -- An application: no account, one step, one copy.
  PERFORM pg_temp.apply('nobody', '4', true);
  SELECT * INTO s FROM form_signatures WHERE subject_id = pg_temp.u('4');
  PERFORM pg_temp.want(s.signer_name || '|' || (s.sent #>> '{answers,income.employer}') || '|' || (s.instance_id = pg_temp.i('0')), 'Ann Applicant|Acme|true', 'what was sent is kept with the name');
  PERFORM pg_temp.want(s.sent_hash, encode(sha256(convert_to(s.sent::text, 'UTF8')), 'hex'), 'and its fingerprint');
  PERFORM pg_temp.want((SELECT (answers ? 'signed.words')::text FROM rental_applications WHERE id = pg_temp.u('4')), 'false', 'the words are not left among the answers');
  UPDATE rental_applications SET answers = '{"income.employer": "Changed"}' WHERE id = pg_temp.u('4');
  PERFORM pg_temp.want((SELECT sent #>> '{answers,income.employer}' FROM form_signatures WHERE subject_id = pg_temp.u('4')), 'Acme', 'a later change does not touch what was signed');
  PERFORM pg_temp.apply('a', '5', true);
  PERFORM pg_temp.want((SELECT count(*)::text FROM form_signatures WHERE subject_id = pg_temp.u('5')), '0', 'the landlord never signs for them');
  PERFORM pg_temp.apply('nobody', '6', false);
  PERFORM pg_temp.want((SELECT count(*)::text FROM form_signatures WHERE subject_id = pg_temp.u('6')), '0', 'no words, no signature claimed');
  PERFORM pg_temp.say('nobody', format('SELECT public.finish_my_application_signed(%L, ''{"references.name": "Rae", "applicant.ssn": "1"}'', %L)::text', pg_temp.u('4'), w));
  PERFORM pg_temp.want((SELECT (sent->>'references.name') || '|' || (sent ? 'applicant.ssn') FROM form_signatures WHERE form = 'application-more'), 'Rae|false', 'what was added is signed by itself, with no such number');
  -- A tenant, and a worker.
  PERFORM pg_temp.want(pg_temp.say('b', format('SELECT public.submit_tenant_form_signed(%L, ''Bea'', ''Tenant'', ''2175550101'', '''', ''{"pets": "none"}'', %L)', pg_temp.u('1'), w)), 'in', 'the tenant form goes in');
  PERFORM pg_temp.want(pg_temp.say('b', format('SELECT public.save_tenancy_details_signed(%L, ''{"pets": "a cat"}'', %L)::text', pg_temp.u('2'), w)), '', 'and is corrected');
  PERFORM pg_temp.want((SELECT string_agg(form || ':' || coalesce(sent #>> '{answers,pets}', sent->>'pets'), ' ' ORDER BY signed_at) FROM form_signatures WHERE signer_user_id = pg_temp.u('b')), 'tenant-form:none home-details:a cat', 'each yes has its own copy');
  PERFORM pg_temp.want(pg_temp.say('nobody', format('SELECT public.answer_job_look_signed(%L, true, ''$90'', ''Monday'', '''', %L)::text', repeat('b', 64), w)), 'true', 'a worker answers');
  PERFORM pg_temp.want((SELECT signer_name || (sent->>'price') FROM form_signatures WHERE form = 'job-answer'), 'Cal$90', 'and it is kept');
  -- Who reads, and that nobody writes.
  PERFORM pg_temp.want(pg_temp.say('a', 'SELECT count(*)::text FROM form_signatures'), '5', 'the family reads them all');
  PERFORM pg_temp.want(pg_temp.say('b', 'SELECT count(*)::text FROM form_signatures'), '2', 'a signer reads their own');
  PERFORM pg_temp.want(pg_temp.say('c', 'SELECT count(*)::text FROM form_signatures'), '0', 'another landlord reads none');
  PERFORM pg_temp.want(pg_temp.say('nobody', 'SELECT count(*)::text FROM form_signatures'), 'refused', 'nor a stranger');
  PERFORM pg_temp.want(pg_temp.say('a', 'WITH d AS (DELETE FROM form_signatures RETURNING 1) SELECT count(*)::text FROM d'), 'refused', 'the owner cannot take one out');
  PERFORM pg_temp.want(pg_temp.say('a', 'WITH d AS (UPDATE form_signatures SET signer_name = ''X Y'' RETURNING 1) SELECT count(*)::text FROM d'), 'refused', 'or change one');
  PERFORM pg_temp.want(pg_temp.say('a', format('SELECT public.keep_form_signature(%L, ''application'', %L, ''Ann'', %L, ''{}'', now())::text', pg_temp.i('0'), pg_temp.u('4'), w)), 'refused', 'or make one up');
  -- 0380: what she sees, and what we know of it.
  PERFORM pg_temp.say('nobody', format('SELECT public.i_looked_at_my_application(%L)::text', pg_temp.u('4')));
  PERFORM pg_temp.say('a', format('SELECT public.i_looked_at_my_application(%L)::text', pg_temp.u('4')));
  PERFORM pg_temp.want(pg_temp.say('a', format('SELECT it_showed || times || will_be_told FROM public.what_they_know(%L)', pg_temp.u('4'))), 'submitted1false', 'she looked once; our own look is not hers');
  PERFORM pg_temp.want(pg_temp.say('c', format('SELECT it_showed FROM public.what_they_know(%L)', pg_temp.u('4'))), NULL, 'another landlord learns nothing');
  PERFORM pg_temp.want(pg_temp.say('nobody', format('SELECT public.tell_this_phone(%L, ''https://fcm.googleapis.com/x'', ''k'', ''a'')::text', pg_temp.u('4'))), 'true', 'her phone asks to be told');
  PERFORM pg_temp.want(pg_temp.say('nobody', format('SELECT public.tell_this_phone(%L, ''https://example.com/x'', ''k'', ''a'')::text', pg_temp.u('4'))), 'refused', 'only a phone maker''s own address');
  PERFORM pg_temp.want((SELECT count(*)::text FROM public.application_news_for(pg_temp.u('4'))), '0', 'nothing has moved, nobody is told');
  PERFORM pg_temp.say('a', format('WITH m AS (UPDATE rental_applications SET status = ''reviewing'' WHERE id = %L RETURNING 1) SELECT count(*)::text FROM m', pg_temp.u('4')));
  PERFORM pg_temp.want((SELECT status || count(*) FROM public.application_news_for(pg_temp.u('4')) GROUP BY status), 'reviewing1', 'it moved, and her phone is told');
  PERFORM pg_temp.want(pg_temp.say('a', format('SELECT count(*)::text FROM public.application_news_for(%L)', pg_temp.u('4'))), 'refused', 'only the site asks who');
  PERFORM pg_temp.want(pg_temp.say('nobody', 'SELECT count(*)::text FROM application_phones'), 'refused', 'no phone is ever read');
  RAISE NOTICE 'FORM SIGNATURES SMOKE: PASS';
END $$;
ROLLBACK;
