-- 0436 SMOKE — who somebody is, from each record, to the ones who keep it. Rolls back. PASS prints 'WHO IS WHO SMOKE: PASS'.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0436')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', m, '', '{}'::jsonb, now(), now()
  FROM (VALUES ('a', 'owner0436@test.local'), ('b', 'pastor0436@test.local'), ('c', '15550100436@phone.poetech.us'), ('d', 'ruth0436@test.local'), ('e', 'nobody0436@test.local')) v(k, m);
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('0'), 'homes-0436', 'Homes', 'landlord'), (pg_temp.u('8'), 'church-0436', 'Church', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('0'), pg_temp.u('a'), 'owner', 'Amos Field'), (pg_temp.u('8'), pg_temp.u('b'), 'owner', 'Pastor');
INSERT INTO rentals (id, instance_id, slug, display_name, created_by, address) VALUES (pg_temp.u('7'), pg_temp.u('0'), 'one-0436', 'One', pg_temp.u('a'), '1 Practice');
INSERT INTO rental_applications (instance_id, rental_id, applicant_name, applicant_email, applicant_phone, answers) VALUES (pg_temp.u('0'), pg_temp.u('7'), 'Ruth Cole', 'Ruth0436@test.local', '(555) 010-0999', '{}');
INSERT INTO contractors_1099 (instance_id, created_by, slug, name, phone) VALUES (pg_temp.u('0'), pg_temp.u('a'), 'dan-0436', 'Dan Rowe', '(555) 010-0436');
INSERT INTO parishioners (instance_id, created_by, display_name, contact_phone) VALUES (pg_temp.u('8'), pg_temp.u('b'), 'Dan Rowe', '555-010-0436');
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'WHO IS WHO SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.sees(k text, who text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  SELECT string_agg((r ->> 'app') || ' ' || (r ->> 'kind') || ' ' || (r ->> 'tied'), ', ' ORDER BY r ->> 'app', r ->> 'kind') INTO n FROM jsonb_array_elements(public.who_is_who() -> pg_temp.u(who)::text) r;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
DO $$
BEGIN
  PERFORM pg_temp.want(pg_temp.sees('a', 'd'), 'Homes applicant false', 'she applied with that email, and is not connected');
  PERFORM pg_temp.want(pg_temp.sees('a', 'c'), 'Homes worker false', 'his cell is on the worker list, and the church roll is not told to a landlord');
  PERFORM pg_temp.want(pg_temp.sees('b', 'c'), 'Church church roll false', 'nor the worker list to the church');
  PERFORM pg_temp.want(pg_temp.sees('b', 'd'), NULL, 'the church has nothing on her');
  PERFORM pg_temp.want(pg_temp.sees('e', 'd'), NULL, 'somebody who runs nothing is told nothing');
  PERFORM pg_temp.want(pg_temp.sees('c', 'c'), NULL, 'nor a worker, about himself');
  UPDATE rental_applications SET submitted_by = pg_temp.u('d') WHERE instance_id = pg_temp.u('0');
  INSERT INTO property_access_invites (instance_id, email, invited_phone, role_label, scope_ref, display_name, claimed_by, claimed_at) VALUES (pg_temp.u('0'), '15550100436@phone.poetech.us', '15550100436', 'field_worker', '*', 'Dan Rowe', pg_temp.u('c'), now());
  PERFORM pg_temp.want(pg_temp.sees('a', 'd'), 'Homes applicant true', 'tied once her account is on it');
  PERFORM pg_temp.want(pg_temp.sees('a', 'c'), 'Homes invited field_worker true, Homes worker true', 'and he is in');
  RAISE NOTICE 'WHO IS WHO SMOKE: PASS';
END $$;
SELECT 'WHO IS WHO SMOKE: PASS';
ROLLBACK;
