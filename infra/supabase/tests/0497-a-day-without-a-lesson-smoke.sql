-- 0497 smoke: the whole family sees it, only an owner or admin changes it, nobody outside sees any of it, and the days are right.
\set ON_ERROR_STOP 1
BEGIN;
INSERT INTO auth.users (id, email) VALUES ('a0000000-0000-4000-a000-000000000497', 'dad0497@test.local'), ('b0000000-0000-4000-a000-000000000497', 'kid0497@test.local'), ('c0000000-0000-4000-a000-000000000497', 'out0497@test.local');
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('d0000000-0000-4000-a000-000000000497', 'fam-0497', 'A family', 'family'), ('e0000000-0000-4000-a000-000000000497', 'fam-0497b', 'Another', 'family'), ('f0000000-0000-4000-a000-000000000497', 'fam-0497c', 'The child''s own home', 'family');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ('d0000000-0000-4000-a000-000000000497', 'a0000000-0000-4000-a000-000000000497', 'owner', 'Dad Test'),
  ('d0000000-0000-4000-a000-000000000497', 'b0000000-0000-4000-a000-000000000497', 'child', 'Kid Test'), ('e0000000-0000-4000-a000-000000000497', 'c0000000-0000-4000-a000-000000000497', 'owner', 'Out Test'), ('f0000000-0000-4000-a000-000000000497', 'b0000000-0000-4000-a000-000000000497', 'owner', 'Kid Test')
  ON CONFLICT (instance_id, user_id) DO UPDATE SET role = excluded.role, display_name = excluded.display_name;
CREATE OR REPLACE FUNCTION pg_temp.as_user(_who uuid) RETURNS void LANGUAGE plpgsql AS $$
BEGIN PERFORM set_config('request.jwt.claims', json_build_object('sub', _who, 'role', 'authenticated')::text, true); PERFORM set_config('role', 'authenticated', true); END $$;
GRANT EXECUTE ON FUNCTION pg_temp.as_user(uuid) TO authenticated, anon;
-- Yesterday a test at 11:30 at night in Chicago; the day before, only a game.
INSERT INTO learner_lesson_records (user_id, lesson_id, quiz_at, quiz_pct, quiz_passed) VALUES
  ('b0000000-0000-4000-a000-000000000497', 'll17', (((now() AT TIME ZONE 'America/Chicago')::date - 1) + time '23:30') AT TIME ZONE 'America/Chicago', 100, true),
  ('b0000000-0000-4000-a000-000000000497', 'memory-1', (((now() AT TIME ZONE 'America/Chicago')::date - 2) + time '12:00') AT TIME ZONE 'America/Chicago', 100, true);
DO $$
DECLARE j jsonb; t date := (now() AT TIME ZONE 'America/Chicago')::date; no boolean := false; kid uuid := 'b0000000-0000-4000-a000-000000000497'; pid uuid;
BEGIN
  PERFORM pg_temp.as_user('a0000000-0000-4000-a000-000000000497');
  PERFORM family_lesson_days_set(kid, true, t - 3, 500);
  PERFORM pg_temp.as_user(kid);
  BEGIN PERFORM family_lesson_days_set(kid, true, t, 1); EXCEPTION WHEN insufficient_privilege THEN no := true; END;
  IF NOT no THEN RAISE EXCEPTION 'a child set the rule'; END IF;
  PERFORM pg_temp.as_user('a0000000-0000-4000-a000-000000000497');
  j := family_lesson_days();
  IF j #>> '{family,0,child}' IS NULL OR NOT (j ->> 'can_change')::boolean THEN RAISE EXCEPTION 'the owner cannot set it up: %', j; END IF;
  IF j #> '{people,0,done}' <> jsonb_build_array(t - 1) THEN RAISE EXCEPTION 'the days done are wrong: %', j #> '{people,0,done}'; END IF;
  PERFORM family_lesson_days_settle(kid, 'paid', NULL, 500);
  -- Since 0512 grace and mercy wait until it has been seen; the owner says they looked at it together.
  IF to_regprocedure('public.family_lesson_days_say(text,uuid)') IS NOT NULL THEN EXECUTE 'SELECT family_lesson_days_say(''seen'', $1)' USING kid; END IF;
  PERFORM family_lesson_days_settle(kid, 'grace', t - 2);
  PERFORM family_lesson_days_settle(kid, 'mercy', t - 2);
  PERFORM pg_temp.as_user(kid);
  j := family_lesson_days();
  IF jsonb_array_length(j -> 'people') <> 1 OR jsonb_array_length(j #> '{people,0,settled}') <> 2 OR (j ->> 'can_change')::boolean OR jsonb_typeof(j -> 'family') <> 'null' THEN RAISE EXCEPTION 'the child does not see what the family sees: %', j; END IF;
  no := false;
  BEGIN PERFORM family_lesson_days_settle(kid, 'grace', NULL, 99900); EXCEPTION WHEN insufficient_privilege THEN no := true; END;
  IF NOT no THEN RAISE EXCEPTION 'a child gave grace to themselves'; END IF;
  IF NOT j #> '{people,0,settled}' @> jsonb_build_array(jsonb_build_object('kind', 'mercy', 'day', t - 2)) THEN RAISE EXCEPTION 'the day does not say mercy: %', j; END IF;
  pid := (j #>> '{people,0,settled,0,id}')::uuid;
  PERFORM pg_temp.as_user('a0000000-0000-4000-a000-000000000497');
  PERFORM family_lesson_days_settle(NULL, NULL, NULL, NULL, pid);
  IF jsonb_array_length(family_lesson_days() #> '{people,0,settled}') <> 1 THEN RAISE EXCEPTION 'a mistake stays counted'; END IF;
  PERFORM pg_temp.as_user('c0000000-0000-4000-a000-000000000497');
  IF jsonb_array_length(family_lesson_days() -> 'people') <> 0 THEN RAISE EXCEPTION 'another family sees it'; END IF;
  no := false;
  BEGIN PERFORM family_lesson_days_set(kid, true, t, 1); EXCEPTION WHEN invalid_parameter_value THEN no := true; END;
  IF NOT no THEN RAISE EXCEPTION 'another family set it'; END IF;
  PERFORM set_config('role', 'postgres', true);
END $$;
SELECT '0497 A DAY WITHOUT A LESSON SMOKE: PASS';
ROLLBACK;
