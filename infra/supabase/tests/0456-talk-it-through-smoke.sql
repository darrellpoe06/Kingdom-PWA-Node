-- 0456 SMOKE: a request is talked through, then built (DR-2548). Rolls back.
-- PASS prints 'TALK IT THROUGH SMOKE: PASS'. a owner of poe-family, b its admin, c a member, d another house's owner.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0456')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '456@test.local', '', now(), now() FROM unnest(ARRAY['a','b','c','d']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('f'), 'poe-family', 'Family', 'family') ON CONFLICT (slug) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('e'), 'other-0456', 'Other', 'business') ON CONFLICT DO NOTHING;
CREATE TEMP TABLE fam AS SELECT id FROM instances WHERE slug = 'poe-family';
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ((SELECT id FROM fam), pg_temp.u('a'), 'owner', 'A'), ((SELECT id FROM fam), pg_temp.u('b'), 'admin', 'B'),
  ((SELECT id FROM fam), pg_temp.u('c'), 'member', 'C'), (pg_temp.u('e'), pg_temp.u('d'), 'owner', 'D') ON CONFLICT DO NOTHING;
CREATE OR REPLACE FUNCTION pg_temp.say(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege OR check_violation THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'TALK IT THROUGH SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.has(key text, id text) RETURNS text LANGUAGE sql AS $$ SELECT format('SELECT count(*)::text FROM jsonb_array_elements(public.waiting_items(%L)) e WHERE e ->> ''id'' = %L', key, id) $$;
CREATE OR REPLACE FUNCTION pg_temp.add(id text, kind text, words text, house boolean DEFAULT false) RETURNS text LANGUAGE sql AS $$ SELECT format('SELECT jsonb_array_length(public.request_talk_add(%L, %L, %L, %L) -> ''talk'')::text', id, kind, words, house) $$;
DO $$
DECLARE one text := pg_temp.u('1')::text; two text := pg_temp.u('2')::text; k text;
BEGIN
  INSERT INTO feedback (id, instance_id, user_id, display_name, which_tab, feedback_text, triage_status, intake_category) VALUES
    (one::uuid, (SELECT id FROM fam), pg_temp.u('a'), 'A', 'PoeTech request', 'A trivia game each week', 'new', 'work'),
    (two::uuid, pg_temp.u('e'), pg_temp.u('d'), 'D', 'Home', 'Another house''s own words', 'new', 'work');
  UPDATE feedback SET submitted_at = now() - interval '30 days', triage_status = 'promoted' WHERE id = one::uuid;
  -- Who may.
  FOREACH k IN ARRAY ARRAY['c', 'd'] LOOP
    PERFORM pg_temp.want(pg_temp.say(k, format('SELECT public.request_talk_of(%L)::text', one)) || pg_temp.say(k, pg_temp.add(one, 'go', 'x')), 'refusedrefused', 'a member and another house read and say nothing: ' || k);
  END LOOP;
  PERFORM pg_temp.want(pg_temp.say('a', pg_temp.add(two, 'ask', 'x')), 'refused', 'another house''s request is not ours to talk over');
  PERFORM pg_temp.want(pg_temp.say('a', 'SELECT count(*)::text FROM public.request_talk'), 'refused', 'nobody reads the table itself');
  -- Back and forth.
  PERFORM pg_temp.want(pg_temp.say('a', pg_temp.add(one, 'plan', 'Plan this.')), '1', 'an owner asks for a plan');
  PERFORM pg_temp.want(pg_temp.say('a', pg_temp.has('asked-not-answered', one)), '1', 'asked, and it waits for an answer');
  PERFORM pg_temp.want(pg_temp.say('a', pg_temp.add(one, 'plan', 'First, second, third.', true)), '2', 'our machine answers');
  PERFORM pg_temp.want(pg_temp.say('a', pg_temp.has('asked-not-answered', one)), '0', 'answered, it waits no more');
  PERFORM pg_temp.want(pg_temp.say('b', pg_temp.add(one, 'say', 'Make it weekly.')), '3', 'an admin joins in');
  PERFORM pg_temp.want(pg_temp.say('b', format('SELECT public.request_talk_of(%L) -> ''talk'' -> 1 ->> ''who''', one)), 'house', 'and each line says who spoke');
  -- The word.
  PERFORM pg_temp.want(pg_temp.say('a', pg_temp.add(one, 'go', 'Do it.', true)), 'refused', 'a machine never gives the word');
  PERFORM pg_temp.want(pg_temp.say('a', pg_temp.has('requests-approved-not-built', one)) || pg_temp.say('a', pg_temp.has('do-right-away', one)), '10', 'before the word it is on the ordinary list');
  PERFORM pg_temp.say('a', pg_temp.add(one, 'go', 'Do it.'));
  PERFORM pg_temp.want(pg_temp.say('a', pg_temp.has('requests-approved-not-built', one)) || pg_temp.say('a', pg_temp.has('do-right-away', one)), '01', 'after it, first in line, and counted once');
  PERFORM pg_temp.want((SELECT waiting::text FROM workflow_gaps WHERE key = 'do-right-away'), '1', 'and the builder is told at once');
  PERFORM pg_temp.say('a', pg_temp.add(one, 'hold', 'Wait.'));
  PERFORM pg_temp.want(pg_temp.say('a', pg_temp.has('do-right-away', one)) || (SELECT triage_status FROM feedback WHERE id = one::uuid), '0promoted', 'held: still approved, not rushed');
  PERFORM pg_temp.say('a', pg_temp.add(one, 'go', 'Now.'));
  UPDATE feedback SET triage_status = 'fixed' WHERE id = one::uuid;
  PERFORM pg_temp.want(pg_temp.say('a', pg_temp.has('do-right-away', one)), '0', 'built, it leaves the line');
  RAISE NOTICE 'TALK IT THROUGH SMOKE: PASS';
END $$;
ROLLBACK;
