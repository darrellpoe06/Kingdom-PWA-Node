-- 0416 smoke: each area opens itself and nothing else. One transaction; ROLLS BACK.
-- a is the owner, b an administrator of the whole church, c a member given areas one at a time, 9 outside the church.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0416')::uuid, 'authenticated', 'authenticated', k || '0416@test.local', '', now(), now(), now()
  FROM unnest(ARRAY['a', 'b', 'c', '9']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES
  ('00000000-0000-4000-b000-000000010416', 'smoke-0416', 'Area Smoke Church', 'church'), ('00000000-0000-4000-b000-000000020416', 'smoke-0416f', 'Area Smoke Home', 'family');
INSERT INTO instance_members (instance_id, user_id, role, display_name)
SELECT i, ('00000000-0000-4000-a000-0000000' || k || '0416')::uuid, r, 'Person ' || k
  FROM (VALUES ('a', 'owner'), ('b', 'admin'), ('c', 'member')) v(k, r), unnest(ARRAY['00000000-0000-4000-b000-000000010416', '00000000-0000-4000-b000-000000020416']::uuid[]) i;

CREATE OR REPLACE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  IF k = '' THEN PERFORM set_config('role', 'postgres', true); RETURN; END IF;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0416', 'role', 'authenticated')::text, true);
  PERFORM set_config('request.jwt.claim.sub', '00000000-0000-4000-a000-0000000' || k || '0416', true);
  PERFORM set_config('role', 'authenticated', true);
END $$;
CREATE OR REPLACE FUNCTION pg_temp.ok(yes boolean, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF yes IS NOT TRUE THEN RAISE EXCEPTION '0416: %', what; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.did(q text) RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE n int;
BEGIN EXECUTE q; GET DIAGNOSTICS n = ROW_COUNT; RETURN n > 0;
EXCEPTION WHEN insufficient_privilege OR check_violation OR raise_exception THEN RETURN false; END $$;
/* What c can do right now, area by area. */
CREATE OR REPLACE FUNCTION pg_temp.opens(i uuid) RETURNS text LANGUAGE plpgsql AS $$
DECLARE out text[] := '{}';
BEGIN
  PERFORM pg_temp.be('c');
  IF pg_temp.did(format('INSERT INTO choir_songs (instance_id, title) VALUES (%L, ''s'')', i)) THEN out := out || 'choir'::text; END IF;
  IF (church_calendar_can_post(i) ->> 'office')::boolean THEN out := out || 'calendar'::text; END IF;
  IF pg_temp.did(format('INSERT INTO church_classes (instance_id, name) VALUES (%L, ''k'')', i)) THEN out := out || 'classes'::text; END IF;
  IF pg_temp.did(format('INSERT INTO ministry_members (instance_id, ministry, display_name) VALUES (%L, ''ushers'', ''u'')', i)) THEN out := out || 'ministries'::text; END IF;
  IF (church_board(i) ->> 'can_edit')::boolean THEN out := out || 'projects'::text; END IF;
  IF pg_temp.did(format('INSERT INTO church_speakers (instance_id, canonical_name, name_key) VALUES (%L, ''p'', gen_random_uuid()::text)', i)) THEN out := out || 'media'::text; END IF;
  IF user_runs_bus(i) THEN out := out || 'bus'::text; END IF;
  IF church_office(i) OR pg_temp.did(format('INSERT INTO sermon_prep (instance_id, sermon_id) VALUES (%L, gen_random_uuid())', i)) THEN out := out || 'OFFICE'::text; END IF;
  PERFORM pg_temp.be('');
  RETURN array_to_string(out, ' ');
END $$;

DO $$
DECLARE i uuid := '00000000-0000-4000-b000-000000010416'; home uuid := '00000000-0000-4000-b000-000000020416'; c uuid := '00000000-0000-4000-a000-0000000c0416';
  k text; got text; no boolean := false;
BEGIN
  PERFORM pg_temp.ok(pg_temp.opens(i) = '', 'a member opens: ' || pg_temp.opens(i));
  FOREACH k IN ARRAY ARRAY['choir', 'calendar', 'classes', 'ministries', 'projects', 'media', 'bus'] LOOP
    PERFORM pg_temp.be('a');
    PERFORM set_member_capability(i, c, 'write:' || k, true);
    got := pg_temp.opens(i);
    PERFORM pg_temp.ok(got = k, k || ' opens: ' || got);
    PERFORM pg_temp.be('c');
    PERFORM pg_temp.ok(church_role_in_area(i, k) = 'admin' AND church_role_in_area(i, CASE k WHEN 'choir' THEN 'media' ELSE 'choir' END) = 'member', k || ': what the screen is told');
    PERFORM pg_temp.be('a');
    PERFORM set_member_capability(i, c, 'write:' || k, false);
    PERFORM pg_temp.ok(pg_temp.opens(i) = '', k || ' stayed open after it was taken back');
  END LOOP;
  -- Every other condition stays: somebody outside the church is not named a leader, by an area holder or by the owner.
  FOREACH k IN ARRAY ARRAY['a', 'c'] LOOP
    PERFORM pg_temp.be('a'); PERFORM set_member_capability(i, c, 'write:calendar', true);
    PERFORM pg_temp.be(k);
    PERFORM pg_temp.ok(NOT pg_temp.did(format('INSERT INTO church_calendar_leads (instance_id, user_id, unit) VALUES (%L, %L, ''choir'')', i, '00000000-0000-4000-a000-000000090416')), k || ' named an outsider');
    PERFORM pg_temp.ok(pg_temp.did(format('INSERT INTO church_calendar_leads (instance_id, user_id, unit) VALUES (%L, %L, %L)', i, c, 'unit-' || k)), k || ' names a member');
  END LOOP;
  -- An area is not the power to hand out areas.
  PERFORM pg_temp.be('a'); PERFORM set_member_capability(i, c, 'write:calendar', true);
  PERFORM pg_temp.be('c');
  BEGIN PERFORM set_member_capability(i, '00000000-0000-4000-a000-0000000b0416', 'write:choir', true); EXCEPTION WHEN OTHERS THEN no := true; END;
  PERFORM pg_temp.ok(no, 'an area holder gives areas');
  -- The same box in a family's space opens no church area there.
  PERFORM pg_temp.be('a'); PERFORM set_member_capability(home, c, 'write:choir', true);
  PERFORM pg_temp.be('c');
  PERFORM pg_temp.ok(NOT church_area(home, 'choir') AND NOT pg_temp.did(format('INSERT INTO choir_songs (instance_id, title) VALUES (%L, ''s'')', home)), 'it opened in a home');
  PERFORM pg_temp.be('b');
  PERFORM pg_temp.ok(church_area(i, 'choir') AND church_area(i, 'media') AND church_role_in_area(i, 'media') = 'admin', 'an administrator of everything lost something');
END $$;
SELECT '0416 THE OWNER CHOOSES SMOKE: PASS' AS result;
ROLLBACK;
