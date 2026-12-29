-- 0385 SMOKE — one project board for the whole church (DR-2327). Rolls back.
-- PASS prints 'ONE CHURCH BOARD SMOKE: PASS'. a and b in the office, m a member, x signed in elsewhere.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0385')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '385@test.local', '', now(), now() FROM unnest(ARRAY['a','b','c','d']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 'board-0385', 'Smoke Church', 'church'), (pg_temp.u('2'), 'other-0385', 'Other', 'family') ON CONFLICT DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('1'), pg_temp.u('a'), 'owner', 'A'), (pg_temp.u('1'), pg_temp.u('b'), 'admin', 'B'), (pg_temp.u('1'), pg_temp.u('c'), 'member', 'M'), (pg_temp.u('2'), pg_temp.u('d'), 'owner', 'X') ON CONFLICT DO NOTHING;
INSERT INTO church_projects (instance_id, key, title, area_id, stage, owner, notes) VALUES (pg_temp.u('1'), 'seed-wall', 'Wall', 'worship-av', 'execute', 'A/V', 'start'), (pg_temp.u('1'), 'seed-bus', 'Bus', 'ministries', 'plan', 'Lead', 'routes');
CREATE OR REPLACE FUNCTION pg_temp.say(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  IF k = 'nobody' THEN PERFORM set_config('role', 'anon', true); PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true);
  ELSE PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true); END IF;
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'ONE CHURCH BOARD SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
DO $$
DECLARE board text := format('SELECT (public.church_board(%L) -> ''projects'')::text', pg_temp.u('1'));
  flags text := format('SELECT (b ->> ''member'') || (b ->> ''can_edit'') FROM public.church_board(%L) b', pg_temp.u('1'));
  bring text := 'SELECT public.bring_church_projects(' || quote_literal(pg_temp.u('1')) || ', %L)::text';
  move text := format('WITH d AS (UPDATE church_projects SET stage = %%L WHERE instance_id = %L AND key = %%L RETURNING 1) SELECT count(*)::text FROM d', pg_temp.u('1'));
BEGIN
  -- What his phone held comes in: a moved starting project, and one of his own.
  PERFORM pg_temp.want(pg_temp.say('a', format(bring, '[{"id":"seed-wall","title":"Wall","areaId":"worship-av","stage":"done","owner":"A/V","notes":"start"},{"id":"cproj-x1","title":"Control room","areaId":"worship-av","stage":"execute","owner":"Media Team","dueOn":"2026-12-28T00:00:00.000Z","notes":"meet"}]')),
    '{"brought": 2, "already_changed": 0}', 'a steward''s own changes come in');
  -- A second phone still holding something older does not undo it, and asking twice changes nothing.
  PERFORM pg_temp.want(pg_temp.say('b', format(bring, '[{"id":"seed-wall","title":"Wall","areaId":"worship-av","stage":"plan"},{"id":"seed-bus","title":"Bus","areaId":"ministries","stage":"execute"}]')), '{"brought": 1, "already_changed": 1}', 'and are never written over');
  -- One board: everybody in the church reads the very same thing.
  PERFORM pg_temp.want(pg_temp.say('a', board), pg_temp.say('b', board), 'both stewards read the same');
  PERFORM pg_temp.want(pg_temp.say('c', board), pg_temp.say('a', board), 'and so does a member');
  PERFORM pg_temp.want(pg_temp.say('a', flags) || pg_temp.say('c', flags) || pg_temp.say('nobody', flags), 'truetruetruefalsefalsefalse', 'who may change it');
  -- Outside the church: the same projects, without the people or the notes.
  PERFORM pg_temp.want((pg_temp.say('nobody', board)::jsonb #>> '{0,title}') || (pg_temp.say('nobody', board) LIKE '%Media Team%')::text || (pg_temp.say('d', board) LIKE '%notes%')::text, (pg_temp.say('a', board)::jsonb #>> '{0,title}') || 'falsefalse', 'a visitor reads no name and no note');
  -- A change by one is the change for all.
  PERFORM pg_temp.want(pg_temp.say('b', format(move, 'done', 'seed-bus')), '1', 'the office moves one');
  PERFORM pg_temp.want((SELECT p ->> 'stage' FROM jsonb_array_elements(pg_temp.say('c', board)::jsonb) p WHERE p ->> 'id' = 'seed-bus'), 'done', 'and the member sees it moved');
  PERFORM pg_temp.want(pg_temp.say('c', format(move, 'parked', 'seed-bus')), '0', 'a member moves nothing');
  PERFORM pg_temp.want(pg_temp.say('c', format(bring, '[]')), 'refused', 'or brings anything in');
  PERFORM pg_temp.want(pg_temp.say('d', format('SELECT count(*)::text FROM church_projects WHERE instance_id = %L', pg_temp.u('1'))), '0', 'another owner reads no row');
  PERFORM pg_temp.want(pg_temp.say('nobody', 'SELECT count(*)::text FROM church_projects'), 'refused', 'nor a stranger');
  -- Removed: gone for everybody, kept underneath, and an old phone cannot bring it back.
  PERFORM pg_temp.say('a', format('WITH d AS (UPDATE church_projects SET removed_at = now() WHERE instance_id = %L AND key = ''cproj-x1'' RETURNING 1) SELECT count(*)::text FROM d', pg_temp.u('1')));
  PERFORM pg_temp.say('b', format(bring, '[{"id":"cproj-x1","title":"Control room"}]'));
  PERFORM pg_temp.want((pg_temp.say('c', board) LIKE '%Control room%')::text, 'false', 'a removed one stays removed');
  -- Finished: the day is written by itself, the office may correct it, and everybody reads it (0448).
  PERFORM pg_temp.want((SELECT p ->> 'doneOn' FROM jsonb_array_elements(pg_temp.say('nobody', board)::jsonb) p WHERE p ->> 'id' = 'seed-bus'), (now() AT TIME ZONE 'America/Chicago')::date::text, 'the day it was marked done');
  PERFORM pg_temp.say('a', format('WITH d AS (UPDATE church_projects SET done_on = ''2026-07-03'', notes = ''x'' WHERE instance_id = %L AND key = ''seed-bus'' RETURNING 1) SELECT count(*)::text FROM d', pg_temp.u('1')));
  PERFORM pg_temp.want((SELECT p ->> 'doneOn' FROM jsonb_array_elements(pg_temp.say('c', board)::jsonb) p WHERE p ->> 'id' = 'seed-bus'), '2026-07-03', 'the office sets the true day');
  RAISE NOTICE 'ONE CHURCH BOARD SMOKE: PASS';
END $$;
ROLLBACK;
