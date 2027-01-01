-- 0496 smoke: a reader's time is theirs, only the lesson governor sees it beside them, and no device can claim time that did not pass.
\set ON_ERROR_STOP 1
BEGIN;
INSERT INTO auth.users (id, email) VALUES
  ('a0000000-0000-4000-a000-000000000496', 'gov0496@test.local'), ('b0000000-0000-4000-a000-000000000496', 'child0496@test.local'),
  ('c0000000-0000-4000-a000-000000000496', 'other0496@test.local');
CREATE OR REPLACE FUNCTION public.lesson_governor_emails() RETURNS text[] LANGUAGE sql IMMUTABLE AS $$ SELECT ARRAY['gov0496@test.local']::text[] $$;
CREATE OR REPLACE FUNCTION pg_temp.as_user(_who uuid, _mail text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', _who, 'email', _mail, 'role', 'authenticated')::text, true);
  PERFORM set_config('role', 'authenticated', true);
END $$;
GRANT EXECUTE ON FUNCTION pg_temp.as_user(uuid, text) TO authenticated, anon;
DO $$
DECLARE n int; r record; refused boolean := false;
BEGIN
  PERFORM pg_temp.as_user('b0000000-0000-4000-a000-000000000496', 'child0496@test.local');
  PERFORM lesson_reading_add('ll17', 'living-lessons', 'child', 30, 12, 900, 40);
  PERFORM lesson_reading_add('ll17', 'living-lessons', 'child', 9999, 0, 900, 20); -- no time has passed: nearly nothing is added
  SELECT * INTO r FROM lesson_reading_days;
  IF r.seconds NOT BETWEEN 30 AND 33 THEN RAISE EXCEPTION 'time that did not pass was counted: %', r.seconds; END IF;
  IF r.listened <> 12 OR r.reached <> 40 OR r.words <> 900 THEN RAISE EXCEPTION 'the row is not what was told: %', r; END IF;
  BEGIN UPDATE lesson_reading_days SET seconds = 5000; EXCEPTION WHEN insufficient_privilege THEN refused := true; END;
  IF NOT refused THEN RAISE EXCEPTION 'a reader wrote their own time'; END IF;
  PERFORM pg_temp.as_user('c0000000-0000-4000-a000-000000000496', 'other0496@test.local');
  SELECT count(*) INTO n FROM lesson_reading_days; IF n <> 0 THEN RAISE EXCEPTION 'another reader sees it'; END IF;
  PERFORM pg_temp.as_user('a0000000-0000-4000-a000-000000000496', 'gov0496@test.local');
  SELECT count(*) INTO n FROM lesson_reading_days; IF n <> 1 THEN RAISE EXCEPTION 'the lesson governor does not see it: %', n; END IF;
  PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true); PERFORM set_config('role', 'anon', true);
  refused := false;
  BEGIN PERFORM 1 FROM lesson_reading_days; EXCEPTION WHEN insufficient_privilege THEN refused := true; END;
  IF NOT refused THEN RAISE EXCEPTION 'a stranger may ask'; END IF;
  PERFORM set_config('role', 'postgres', true);
END $$;
SELECT '0496 HOW LONG A LESSON WAS READ: PASS';
ROLLBACK;
