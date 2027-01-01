-- 0482 SMOKE -- a home for rent says pending (DR-2620). One transaction, ROLLS BACK. PASS prints 'PENDING SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  VALUES ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000a0482', 'authenticated', 'authenticated', 'owner482@test.local', '', now(), now());
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000000482', 'pend-482', 'Pend', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ('00000000-0000-4000-b000-000000000482', '00000000-0000-4000-a000-0000000a0482', 'owner', 'Owner');
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, property_type, status, listed_at)
  SELECT ('00000000-0000-4000-c000-0000000' || k || '0482')::uuid, '00000000-0000-4000-b000-000000000482', '00000000-0000-4000-a000-0000000a0482', 'PEND-' || k, 'Home ' || k, k || ' Pending Way', 'single-family', 'vacant', CASE WHEN k <> 'c' THEN now() END
    FROM unnest(ARRAY['a', 'b', 'c']) k;
CREATE FUNCTION pg_temp.must(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION '0482: %', what; END IF; END $$;
CREATE FUNCTION pg_temp.be(p text) RETURNS void LANGUAGE sql AS $$ SELECT set_config('request.jwt.claims', p, true) $$;
CREATE FUNCTION pg_temp.shown() RETURNS text LANGUAGE sql AS $$ SELECT coalesce(string_agg(substr(id::text, 32, 1), '' ORDER BY id), '') FROM public_pending_homes() WHERE id::text LIKE '%0482' $$;
CREATE TEMP TABLE seen (n int, homes text); GRANT ALL ON seen TO anon, authenticated;

SELECT pg_temp.be('{"role":"anon"}'); SET LOCAL ROLE anon;
INSERT INTO rental_applications (id, rental_id, applicant_name, applicant_phone, answers)
  SELECT ('00000000-0000-4000-d000-0000000' || k || '0482')::uuid, ('00000000-0000-4000-c000-0000000' || h || '0482')::uuid, 'Pend ' || k, '217555048' || n, '{}' FROM (VALUES ('a', 'a', 1), ('b', 'a', 2), ('c', 'c', 3), ('d', 'b', 4)) x(k, h, n);
SELECT pg_temp.must(pg_temp.shown() = '', 'somebody only applied: nothing says pending');
RESET ROLE;
SELECT pg_temp.be('{"sub":"00000000-0000-4000-a000-0000000a0482","role":"authenticated"}'); SET LOCAL ROLE authenticated;
UPDATE rental_applications SET status = 'waitlisted', decision_reason = 'Meets our standard for this home.' WHERE id IN ('00000000-0000-4000-d000-0000000a0482', '00000000-0000-4000-d000-0000000c0482');
UPDATE rental_applications SET status = 'reviewing' WHERE id = '00000000-0000-4000-d000-0000000d0482';
RESET ROLE;
SELECT pg_temp.be('{"role":"anon"}'); SET LOCAL ROLE anon;
SELECT pg_temp.must(pg_temp.shown() = 'a', 'a stranger sees the one home pending: not one being reviewed, and not one off the shelf (' || pg_temp.shown() || ')');
SELECT pg_temp.must(pg_get_function_result('public.public_pending_homes()'::regprocedure) = 'TABLE(id uuid)', 'and nothing but which home');
SELECT pg_temp.must((SELECT count(*) = 0 FROM rental_applications), 'and still reads no application');
SELECT pg_temp.must((SELECT count(*) = 2 FROM public_vacancies() WHERE id::text LIKE '%0482'), 'a pending home stays on the shelf');
INSERT INTO rental_applications (rental_id, applicant_name, applicant_phone, answers) VALUES ('00000000-0000-4000-c000-0000000a0482', 'Pend Sooner', '2175550485', '{}');
RESET ROLE;
-- Somebody else brings it first: the home has gone, and it stops saying pending.
SELECT pg_temp.be('{"sub":"00000000-0000-4000-a000-0000000a0482","role":"authenticated"}'); SET LOCAL ROLE authenticated;
UPDATE rental_applications SET status = 'approved', decision_reason = 'Meets our standard and brought both.', decided_at = now(), money_in_on = current_date WHERE id = '00000000-0000-4000-d000-0000000b0482';
SELECT pg_temp.must(pg_temp.shown() = '', 'given to somebody is not pending');
UPDATE rental_applications SET status = 'declined', decision_reason = 'It fell through for them.' WHERE id = '00000000-0000-4000-d000-0000000b0482';
SELECT pg_temp.must(pg_temp.shown() = 'a', 'and says it again when that falls through');
UPDATE rental_applications SET status = 'withdrawn' WHERE id = '00000000-0000-4000-d000-0000000a0482';
SELECT pg_temp.must(pg_temp.shown() = '', 'nobody left waiting, and it is gone');
RESET ROLE;
SELECT 'PENDING SMOKE: PASS' AS result;
ROLLBACK;
