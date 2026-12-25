-- 0388 SMOKE — what waits can be opened and answered (DR-2339). Rolls back.
-- PASS prints 'OPEN WHAT WAITS SMOKE: PASS'. a owner of poe-family, b its admin, c a member, d another house's owner.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0388')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '388@test.local', '', now(), now() FROM unnest(ARRAY['a','b','c','d']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('f'), 'poe-family', 'Family', 'family') ON CONFLICT (slug) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('e'), 'other-0388', 'Other', 'business') ON CONFLICT DO NOTHING;
CREATE TEMP TABLE fam AS SELECT id FROM instances WHERE slug = 'poe-family'; GRANT SELECT ON fam TO PUBLIC;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ((SELECT id FROM fam), pg_temp.u('a'), 'owner', 'A'), ((SELECT id FROM fam), pg_temp.u('b'), 'admin', 'B'), ((SELECT id FROM fam), pg_temp.u('c'), 'member', 'C'), (pg_temp.u('e'), pg_temp.u('d'), 'owner', 'D') ON CONFLICT DO NOTHING;
CREATE OR REPLACE FUNCTION pg_temp.say(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege OR check_violation THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'OPEN WHAT WAITS SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.item(key text, id text, field text) RETURNS text LANGUAGE sql AS $$
  SELECT format('SELECT coalesce((SELECT coalesce(e ->> %L, ''hidden'') FROM jsonb_array_elements(public.waiting_items(%L)) e WHERE e ->> ''id'' = %L), ''gone'')', field, key, id) $$;
DO $$
DECLARE one text := pg_temp.u('1')::text; two text := pg_temp.u('2')::text; les text := pg_temp.u('3')::text;
BEGIN
  INSERT INTO feedback (id, instance_id, user_id, display_name, which_tab, feedback_text, triage_status, intake_category, submitted_at)
  VALUES (one::uuid, (SELECT id FROM fam), pg_temp.u('c'), 'C', 'PoeTech request', 'A calendar for the choir', 'new', 'work', now() - interval '20 days'),
         (two::uuid, pg_temp.u('e'), pg_temp.u('d'), 'D', 'Home', 'Another house''s own words', 'new', 'work', now() - interval '20 days');
  -- C and D are on the first-in-line list here (0391); what is not theirs to approve is measured below.
  INSERT INTO priority_people (user_id) VALUES (pg_temp.u('c')), (pg_temp.u('d')) ON CONFLICT DO NOTHING;
  -- The insert guard dates and marks a note by its own rules; the day it was sent is what this measures.
  UPDATE feedback SET submitted_at = now() - interval '20 days', triage_status = 'new' WHERE id IN (one::uuid, two::uuid);
  INSERT INTO agent_inbox (id, instance_id, created_by, body, tags, source, created_at) VALUES (les::uuid, (SELECT id FROM fam), pg_temp.u('a'), 'Teach on patience', '["lesson"]', 'smoke', now() - interval '9 days');
  PERFORM pg_temp.want(pg_temp.say('a', pg_temp.item('requests-not-started', one, 'words')), 'A calendar for the choir', 'an owner reads what was asked for');
  PERFORM pg_temp.want(pg_temp.say('b', pg_temp.item('requests-not-started', one, 'mine')), 'true', 'and an admin may answer it');
  PERFORM pg_temp.want(pg_temp.say('a', pg_temp.item('feedback-not-read', two, 'words')) || pg_temp.say('a', pg_temp.item('feedback-not-read', two, 'mine')), 'hiddenfalse', 'another house''s words stay in that house');
  PERFORM pg_temp.want(pg_temp.say('c', 'SELECT public.waiting_items(''requests-not-started'')::text') || pg_temp.say('d', 'SELECT public.waiting_items(''requests-not-started'')::text') || pg_temp.say('c', 'SELECT public.look_for_gaps()::text'), 'refusedrefusedrefused', 'nobody else opens the list');
  PERFORM pg_temp.want(pg_temp.say('a', pg_temp.item('lessons-not-built', les, 'words')) || pg_temp.say('b', pg_temp.item('lessons-not-built', les, 'words')), 'Teach on patiencehidden', 'a teaching is its writer''s to read');
  PERFORM pg_temp.want(pg_temp.say('b', format('SELECT public.waiting_say(%L, ''first'')::text', les)), 'refused', 'and to move');
  PERFORM pg_temp.say('a', format('SELECT public.waiting_say(%L, ''first'')::text', les));
  PERFORM pg_temp.want((SELECT (tags ? 'build-first')::text || (tags::text ~ 'build:requeued@\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ')::text FROM agent_inbox WHERE id = les::uuid), 'truetrue', 'next in line, with a fresh start');
  PERFORM pg_temp.want(pg_temp.say('a', 'SELECT public.waiting_items(''lessons-not-built'') -> 0 ->> ''id'''), les, 'and it heads the list');
  PERFORM pg_temp.say('a', format('SELECT public.waiting_say(%L, ''not-a-lesson'')::text', les));
  PERFORM pg_temp.want(pg_temp.say('a', pg_temp.item('lessons-not-built', les, 'id')), 'gone', 'not a lesson: it waits no more');
  PERFORM pg_temp.say('a', format('SELECT public.waiting_say(%L, ''undo'')::text', les));
  PERFORM pg_temp.want(pg_temp.say('a', pg_temp.item('lessons-not-built', les, 'id')), les, 'and that can be undone');
  UPDATE agent_inbox SET tags = tags || '["lesson-building"]' WHERE id = les::uuid;
  PERFORM pg_temp.want(pg_temp.say('a', format('SELECT public.waiting_say(%L, ''take-back'')::text', les)), 'refused', 'one being built is left alone');
  -- A yes moves it to a line of its own; it is not forgotten there.
  PERFORM pg_temp.say('a', format('WITH x AS (UPDATE feedback SET triage_status = ''promoted'' WHERE id = %L RETURNING 1) SELECT count(*)::text FROM x', one));
  PERFORM pg_temp.want(pg_temp.say('a', pg_temp.item('requests-not-started', one, 'id')) || pg_temp.say('a', pg_temp.item('requests-approved-not-built', one, 'status')), 'gonepromoted', 'a yes that was not kept is still seen');
  PERFORM pg_temp.say('a', 'SELECT public.look_for_gaps()::text');
  PERFORM pg_temp.want((SELECT bool_and(g.waiting = (SELECT count(*) FROM public.waiting_lines() w WHERE w.key = g.key))::text FROM workflow_gaps g WHERE g.settled_at IS NULL), 'true', 'each count is the length of its list');
  DELETE FROM priority_people WHERE user_id IN (pg_temp.u('c'), pg_temp.u('d'));
  -- An owner is not asked twice; a member's note is still read by a person; a stopped lesson goes again, once a week.
  INSERT INTO feedback (id, instance_id, user_id, display_name, which_tab, feedback_text, triage_status, intake_category) VALUES (pg_temp.u('6'), (SELECT id FROM fam), pg_temp.u('a'), 'A', 'PoeTech request', 'Mine', 'new', 'work'), (pg_temp.u('7'), (SELECT id FROM fam), pg_temp.u('c'), 'C', 'Home', 'Theirs', 'new', 'work'), (pg_temp.u('8'), (SELECT id FROM fam), pg_temp.u('a'), 'A', 'Home', 'Why is it so?', 'new', 'ask');
  UPDATE agent_inbox SET tags = '["lesson","build:failed@2026-01-01T00:00:00Z"]' WHERE id = les::uuid;
  PERFORM public.put_back_through(); PERFORM public.put_back_through();
  PERFORM pg_temp.want((SELECT string_agg(triage_status, ',' ORDER BY id) FROM feedback WHERE id IN (pg_temp.u('6'), pg_temp.u('7'), pg_temp.u('8'))), 'promoted,new,new', 'the asking is the yes, for an owner');
  PERFORM pg_temp.want((SELECT count(*)::text FROM agent_inbox a, jsonb_array_elements_text(a.tags) t WHERE a.id = les::uuid AND t LIKE 'build:requeued@%'), '1', 'offered again, once');
  RAISE NOTICE 'OPEN WHAT WAITS SMOKE: PASS';
END $$;
ROLLBACK;
