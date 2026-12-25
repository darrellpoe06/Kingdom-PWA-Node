-- 0384 SMOKE — what was checked reaches the list, and gaps are found (DR-2326). Rolls back.
-- PASS prints 'NOTHING CHECKED IS LOST SMOKE: PASS'. a owner of poe-family, b another family's owner.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0384')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '384@test.local', '', now(), now() FROM unnest(ARRAY['a','b']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('f'), 'poe-family', 'Family', 'family') ON CONFLICT (slug) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('e'), 'other-0384', 'Other', 'family') ON CONFLICT DO NOTHING;
CREATE TEMP TABLE fam AS SELECT id FROM instances WHERE slug = 'poe-family'; GRANT SELECT ON fam TO PUBLIC;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ((SELECT id FROM fam), pg_temp.u('a'), 'owner', 'A'), (pg_temp.u('e'), pg_temp.u('b'), 'owner', 'B') ON CONFLICT DO NOTHING;
CREATE OR REPLACE FUNCTION pg_temp.say(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  IF k = 'nobody' THEN PERFORM set_config('role', 'anon', true); PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true);
  ELSE PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true); END IF;
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'NOTHING CHECKED IS LOST SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.put(k text, tags jsonb, body text, ago interval) RETURNS void LANGUAGE sql AS $$
  INSERT INTO agent_inbox (id, instance_id, created_by, body, tags, source, created_at) VALUES (pg_temp.u(k), (SELECT id FROM fam), pg_temp.u('a'), body, tags, 'smoke', now() - ago) $$;
DO $$
DECLARE mine text := format('SELECT count(*)::text FROM feedback WHERE user_id = %L', pg_temp.u('a'));
BEGIN
  -- Real rows may already wait here: each line is measured by what this adds to it.
  PERFORM public.find_workflow_gaps();
  CREATE TEMP TABLE before AS SELECT key, waiting FROM workflow_gaps WHERE settled_at IS NULL;
  -- Research files a build request: it is on the list, dated the day it was asked.
  PERFORM pg_temp.put('1', '["tell-poetech","poetech-app","from-research","research-source:x"]', 'Build request from research: a small database in the browser', interval '3 days');
  PERFORM pg_temp.want(pg_temp.say('a', mine || ' AND which_tab = ''PoeTech request'' AND triage_status = ''new'' AND intake_category = ''work'' AND submitted_at < now() - interval ''2 days'''), '1', 'a checked box reaches the list');
  PERFORM public.put_build_request_on_the_list(pg_temp.u('1'));
  PERFORM pg_temp.want(pg_temp.say('a', mine), '1', 'and only once');
  -- The other door already sent the same words.
  INSERT INTO feedback (instance_id, user_id, display_name, feedback_text) VALUES ((SELECT id FROM fam), pg_temp.u('a'), 'a', 'The same words, from the chip');
  PERFORM pg_temp.put('2', '["tell-poetech","poetech-app"]', 'The same words, from the chip', interval '0');
  PERFORM public.put_build_request_on_the_list(pg_temp.u('2'));
  PERFORM pg_temp.want(pg_temp.say('a', mine), '2', 'the same words are not listed twice');
  -- Checked and never filed: the finder puts it on the list itself. One checked today is given its day.
  PERFORM pg_temp.put('3', '["research","create:build","research-answered"]', 'https://youtu.be/xyz', interval '9 days');
  PERFORM pg_temp.put('4', '["research","create:build"]', 'https://youtu.be/new', interval '1 hour');
  PERFORM pg_temp.put('5', '["research"]', 'a question', interval '3 days');
  PERFORM pg_temp.put('6', '["lesson"]', 'a teaching', interval '9 days');
  PERFORM public.find_workflow_gaps();
  PERFORM pg_temp.want(pg_temp.say('a', mine || ' AND feedback_text LIKE ''Checked "Features%'''), '1', 'the one never filed is on the list now');
  PERFORM pg_temp.want((SELECT string_agg(g.key || (g.waiting - coalesce(b.waiting, 0)), ' ' ORDER BY g.key) FROM workflow_gaps g LEFT JOIN before b USING (key) WHERE g.settled_at IS NULL AND g.waiting > coalesce(b.waiting, 0) AND g.key NOT LIKE 'requests-%'), -- an owner's own request no longer waits to be approved (0388)
    'lessons-not-built1 research-not-answered1 research-not-filed1', 'each line, by name and count');
  -- Put right: it settles, and says so.
  UPDATE agent_inbox SET tags = tags || '["lesson-captured"]' WHERE id = pg_temp.u('6');
  UPDATE workflow_gaps SET last_seen = now() - interval '1 hour';
  PERFORM public.find_workflow_gaps();
  PERFORM pg_temp.want((SELECT g.waiting::text || (g.settled_at IS NOT NULL) FROM workflow_gaps g WHERE key = 'lessons-not-built'),
    (SELECT coalesce(max(waiting), 0)::text || (count(*) = 0) FROM before WHERE key = 'lessons-not-built'), 'a line that moves goes back down, and settles at none');
  -- Who reads it, and who cannot run or write it.
  PERFORM pg_temp.want(pg_temp.say('a', 'SELECT count(*)::text FROM workflow_gaps'), (SELECT count(*)::text FROM workflow_gaps), 'the family reads it');
  PERFORM pg_temp.want(pg_temp.say('b', 'SELECT count(*)::text FROM workflow_gaps'), '0', 'another family does not');
  PERFORM pg_temp.want(pg_temp.say('a', 'SELECT public.find_workflow_gaps()::text'), 'refused', 'only the house runs it');
  PERFORM pg_temp.want(pg_temp.say('a', format('SELECT public.put_build_request_on_the_list(%L)::text', pg_temp.u('1'))), 'refused', 'nobody lists a row by hand');
  PERFORM pg_temp.want(pg_temp.say('nobody', 'SELECT count(*)::text FROM workflow_gaps'), 'refused', 'a stranger reads no row');
  PERFORM pg_temp.want(pg_temp.say('nobody', 'SELECT (public.workflow_gaps_receipt()::text ~ ''a teaching|youtu.be|smaller words'')::text'), 'false', 'and the counts outside carry nobody''s words');
  RAISE NOTICE 'NOTHING CHECKED IS LOST SMOKE: PASS';
END $$;
ROLLBACK;
