-- 0512 SMOKE: grace written by itself is taken back, grace a person gave stays, and a day shows its proof. Made-up. Rolls back.
\set ON_ERROR_STOP 1
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0512')::uuid $$;
INSERT INTO auth.users (id, email) SELECT pg_temp.u(k), k || '0512@test.local' FROM unnest(ARRAY['a', 'b', 'c', 'd']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 's0512-fam', 'A family', 'family');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('1'), pg_temp.u('a'), 'owner', 'Dad Test'), (pg_temp.u('1'), pg_temp.u('b'), 'child', 'Kid Test'), (pg_temp.u('1'), pg_temp.u('d'), 'owner', 'dad test')
  ON CONFLICT (instance_id, user_id) DO UPDATE SET role = excluded.role, display_name = excluded.display_name;
INSERT INTO learner_lesson_records (user_id, lesson_id, quiz_at, quiz_pct, quiz_passed) VALUES
  (pg_temp.u('b'), 'll17', '2026-12-01 18:00+00', 100, true), (pg_temp.u('b'), 'll18', '2026-12-03 18:00+00', 100, true), (pg_temp.u('c'), 'll18', '2026-12-03 18:00+00', 100, true), (pg_temp.u('a'), 'll19', '2026-12-10 18:00+00', 100, true), (pg_temp.u('b'), 'memory-1', '2026-12-04 18:00+00', 100, true);
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'DAYS MISSED SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.tried(k text) RETURNS text LANGUAGE plpgsql AS $$
BEGIN PERFORM family_lesson_days_settle(pg_temp.u('b'), k, NULL, 500); RETURN 'done'; EXCEPTION WHEN invalid_parameter_value THEN RETURN 'not yet'; END $$;
DO $$
DECLARE j jsonb;
BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u('a'), 'role', 'authenticated')::text, true); PERFORM set_config('role', 'authenticated', true);
  PERFORM pg_temp.want((SELECT x ->> 'first' FROM jsonb_array_elements(family_lesson_days() -> 'family') x WHERE x ->> 'name' = 'Kid Test'), '2026-12-01', 'whoever sets it up sees the day of the first lesson');
  PERFORM family_lesson_days_set(pg_temp.u('b'), true, '2026-12-01', 500);
  j := family_lesson_days() #> '{people,0,proof}';
  PERFORM pg_temp.want(jsonb_array_length(j)::text, '2', 'a game is not proof of a lesson');
  PERFORM pg_temp.want(concat_ws(' ', j #>> '{0,day}', j #>> '{0,lesson}', j #> '{0,how}' ? 'test', j #>> '{0,copied}'), '2026-12-01 ll17 t false', 'a day says its lesson and how');
  PERFORM pg_temp.want(j #>> '{1,copied}', 'true', 'a lesson two people hold at one moment says it was copied');
  PERFORM pg_temp.want(pg_temp.tried('grace and mercy'), 'not yet', 'grace waits until the one who missed them has seen it');
  PERFORM pg_temp.want(pg_temp.tried('paid'), 'done', 'a payment does not wait');
  BEGIN PERFORM family_lesson_days_say('owned', pg_temp.u('b')); RAISE EXCEPTION 'DAYS MISSED SMOKE FAIL: a parent owned it for a child'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u('b'), 'role', 'authenticated')::text, true);
  j := family_lesson_days() -> 'others';
  PERFORM pg_temp.want(concat_ws(' ', jsonb_array_length(j), j #>> '{0,name}', j #>> '{0,done,0}', jsonb_typeof(j #> '{0,proof}')), '1 Dad Test 2026-12-10 null', 'a child sees a grown-up''s days and not which lessons; an empty second seat is left out');
  PERFORM family_lesson_days_say('seen'); PERFORM family_lesson_days_say('seen'); PERFORM family_lesson_days_say('owned');
  j := family_lesson_days() #> '{people,0}';
  PERFORM pg_temp.want(jsonb_array_length(j -> 'seen')::text, '2', 'seen once today, and owned');
  PERFORM pg_temp.want(j #>> '{seen,0,missed}', ((now() AT TIME ZONE 'America/Chicago')::date - '2026-12-01'::date - 2)::text, 'with how many days it was');
  PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u('a'), 'role', 'authenticated')::text, true);
  PERFORM pg_temp.want(pg_temp.tried('grace and mercy'), 'done', 'and then grace is given');
  PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u('c'), 'role', 'authenticated')::text, true);
  PERFORM pg_temp.want(coalesce(jsonb_array_length(family_lesson_days() -> 'people'), 0)::text, '0', 'nobody outside the family sees any of it');
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO lesson_day_settled (instance_id, user_id, kind, for_day, settled_at) SELECT pg_temp.u('1'), pg_temp.u('b'), 'grace and mercy', d::date, '2027-01-01 22:30+00' FROM generate_series('2026-12-05'::timestamp, '2026-12-20', '1 day') d;
  INSERT INTO lesson_day_settled (instance_id, user_id, kind, for_day, settled_at) VALUES (pg_temp.u('1'), pg_temp.u('b'), 'grace and mercy', '2026-12-25', '2027-01-01 23:10+00'), (pg_temp.u('1'), pg_temp.u('b'), 'grace and mercy', '2026-12-26', '2027-01-03 12:00+00');
END $$;
\ir ../migrations-auto/0512-the-days-missed-are-owed-until-grace-is-given.sql
DO $$
BEGIN
  PERFORM pg_temp.want((SELECT count(*)::text FROM lesson_day_settled WHERE user_id = pg_temp.u('b') AND undone_at IS NULL AND for_day IS NOT NULL), '2', 'what was written by itself is taken back; what a person gave stays');
  PERFORM pg_temp.want((SELECT count(*)::text FROM lesson_day_settled WHERE user_id = pg_temp.u('b') AND for_day IS NOT NULL), '18', 'and nothing is erased');
END $$;
\echo THE DAYS MISSED ARE OWED SMOKE: PASS
ROLLBACK;
