-- 0391 SMOKE — the people chosen go first, everyone else informs (DR-2343), and a finished lesson leaves the line. Rolls back.
-- PASS prints 'GO FIRST SMOKE: PASS'. a owner of poe-family, b its admin, c a member, d another house's owner.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0391')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '391@test.local', '', now(), now() FROM unnest(ARRAY['a','b','c','d']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('f'), 'poe-family', 'Family', 'family') ON CONFLICT (slug) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('e'), 'other-0391', 'Other', 'business') ON CONFLICT DO NOTHING;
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
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'GO FIRST SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.item(key text, id text, field text) RETURNS text LANGUAGE sql AS $$
  SELECT format('SELECT coalesce((SELECT coalesce(e ->> %L, ''hidden'') FROM jsonb_array_elements(public.waiting_items(%L)) e WHERE e ->> ''id'' = %L), ''gone'')', field, key, id) $$;
DO $$
DECLARE les uuid := pg_temp.u('9'); k text;
BEGIN
  INSERT INTO feedback (id, instance_id, user_id, display_name, which_tab, feedback_text, triage_status, intake_category) VALUES
    (pg_temp.u('1'), (SELECT id FROM fam), pg_temp.u('a'), 'A', 'PoeTech request', 'Owner asks', 'new', 'work'),
    (pg_temp.u('2'), (SELECT id FROM fam), pg_temp.u('c'), 'C', 'PoeTech request', 'Member asks', 'new', 'work'),
    (pg_temp.u('3'), (SELECT id FROM fam), pg_temp.u('c'), 'C', 'Home', 'It is broken', 'new', 'fix'),
    (pg_temp.u('4'), (SELECT id FROM fam), pg_temp.u('c'), 'C', 'Home', 'A question', 'new', 'ask');
  UPDATE feedback SET triage_status = 'new', submitted_at = now() - interval '9 days' WHERE id IN (pg_temp.u('1'), pg_temp.u('2'), pg_temp.u('3'), pg_temp.u('4'));
  PERFORM pg_temp.want(pg_temp.say('b', 'SELECT public.look_for_gaps()::text IS NOT NULL')::text, 'true', 'an admin looks');
  PERFORM pg_temp.want((SELECT string_agg(triage_status, ',' ORDER BY id) FROM feedback WHERE id IN (pg_temp.u('1'), pg_temp.u('2'), pg_temp.u('3'), pg_temp.u('4'))), 'promoted,new,new,new', 'the owner''s goes on, the member''s informs');
  PERFORM pg_temp.want((SELECT string_agg(DISTINCT w.key, ',') FROM public.waiting_lines() w WHERE w.id IN (pg_temp.u('2'), pg_temp.u('3'), pg_temp.u('4'))), 'from-everyone-else', 'and is on no alarm');
  PERFORM pg_temp.want(pg_temp.say('a', 'SELECT public.waiting_items(''from-everyone-else'') -> 0 ->> ''words'''), 'It is broken', 'what is broken is read first');
  PERFORM pg_temp.want(pg_temp.say('c', 'SELECT public.who_goes_first()::text') || pg_temp.say('d', format('SELECT public.put_first(%L, true)::text', pg_temp.u('d'))) || pg_temp.say('c', 'SELECT count(*)::text FROM priority_people'), 'refusedrefused0', 'nobody puts themselves first');
  PERFORM pg_temp.want(pg_temp.say('a', format('SELECT public.put_first(%L, true)::text', pg_temp.u('c'))), 'true', 'an owner puts C first');
  PERFORM pg_temp.want((SELECT string_agg(triage_status, ',' ORDER BY id) FROM feedback WHERE id IN (pg_temp.u('2'), pg_temp.u('3'), pg_temp.u('4'))), 'promoted,promoted,new', 'C''s asking is the yes now; a question is still answered');
  PERFORM pg_temp.want(pg_temp.say('a', format('SELECT (e ->> ''first'') || (e ->> ''always'') FROM jsonb_array_elements(public.who_goes_first()) e WHERE e ->> ''id'' = %L', pg_temp.u('c'))), 'truefalse', 'and it shows');
  PERFORM pg_temp.want(pg_temp.say('a', format('SELECT public.put_first(%L, false)::text', pg_temp.u('c'))), 'false', 'and can be taken back');
  INSERT INTO agent_inbox (id, instance_id, created_by, body, tags, source) VALUES (les, (SELECT id FROM fam), pg_temp.u('a'), 'Teach', '["lesson","lesson-building","build-failed"]', 'smoke');
  PERFORM pg_temp.want(public.lesson_is_built(les, 'll1-x', '2026-12-20')::text || public.lesson_is_built(les, 'll1-x', '2026-12-20')::text, 'truefalse', 'marked once');
  PERFORM pg_temp.want((SELECT (tags ? 'lesson-captured')::text || (tags ? 'lesson-id:ll1-x')::text || (tags ? 'build:published@2026-12-20T12:00:00Z')::text || (tags ? 'lesson-building')::text FROM agent_inbox WHERE id = les), 'truetruetruefalse', 'with the day it was built');
  PERFORM pg_temp.want(pg_temp.say('a', format('SELECT public.lesson_is_built(%L, ''x'', now()::date)::text', les)), 'refused', 'only the builder marks');
  RAISE NOTICE 'GO FIRST SMOKE: PASS';
END $$;
ROLLBACK;
