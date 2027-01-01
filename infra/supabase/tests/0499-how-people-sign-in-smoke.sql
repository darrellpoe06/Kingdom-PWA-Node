-- 0499 smoke: only the platform's owner reads how people sign in; each way is counted apart, with the tries that did not get in.
\set ON_ERROR_STOP 1
BEGIN;
INSERT INTO auth.users (id, email) VALUES ('a0000000-0000-4000-a000-000000000499', 'a0499@test.local'), ('b0000000-0000-4000-a000-000000000499', '12175550199@phone.poetech.us');
INSERT INTO audit_log (user_id, action, entity_type, entity_id) SELECT u::uuid, a, 'auth', u::uuid FROM (VALUES ('a0000000-0000-4000-a000-000000000499', 'login'), ('b0000000-0000-4000-a000-000000000499', 'login'), ('b0000000-0000-4000-a000-000000000499', 'login'), ('b0000000-0000-4000-a000-000000000499', 'failed-auth')) v(u, a);
DO $$
DECLARE j jsonb;
BEGIN
  PERFORM set_config('request.jwt.claims', '{"sub":"a0000000-0000-4000-a000-000000000499","role":"authenticated"}', true); PERFORM set_config('role', 'authenticated', true);
  IF how_people_sign_in() IS NOT NULL THEN RAISE EXCEPTION 'anybody can read it'; END IF;
  PERFORM set_config('role', 'postgres', true);
  CREATE OR REPLACE FUNCTION public.is_lesson_governor() RETURNS boolean LANGUAGE sql STABLE AS 'SELECT true';
  j := how_people_sign_in();
  IF NOT j -> 'ways' @> '[{"way":"phone","not":1}]' OR NOT j -> 'ways' @> '[{"way":"email"}]' THEN RAISE EXCEPTION 'the ways are not counted apart: %', j -> 'ways'; END IF;
  IF j::text LIKE '%2175550199%' OR j::text LIKE '%a0499@test%' THEN RAISE EXCEPTION 'a number or an address is in it'; END IF;
END $$;
SELECT '0499 HOW PEOPLE SIGN IN SMOKE: PASS';
ROLLBACK;
