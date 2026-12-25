-- 0396 SMOKE — a person is a name with their words and what came of them, and no wall is crossed (DR-2386). Rolls back.
-- PASS prints 'WHO THEY ARE SMOKE: PASS'. a owner of poe-family, c a member with two accounts (c, g), d another house's owner, h known only by a phone.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0396')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', e, '', now(), now()
  FROM (VALUES ('a', 'a396@test.local'), ('c', 'c396@test.local'), ('d', 'd396@test.local'), ('0', '12175550396@phone.poetech.us'), ('9', '12175559396@phone.poetech.us')) v(k, e) ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('f'), 'poe-family', 'Family', 'family') ON CONFLICT (slug) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('e'), 'other-0396', 'Other House', 'business') ON CONFLICT DO NOTHING;
CREATE TEMP TABLE fam AS SELECT id FROM instances WHERE slug = 'poe-family'; GRANT SELECT ON fam TO PUBLIC;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ((SELECT id FROM fam), pg_temp.u('a'), 'owner', 'Ann Owner'), ((SELECT id FROM fam), pg_temp.u('c'), 'member', 'Carl Member'), (pg_temp.u('e'), pg_temp.u('d'), 'owner', 'Dee Other') ON CONFLICT DO NOTHING;
INSERT INTO person_links (primary_user, door_user) VALUES (pg_temp.u('c'), pg_temp.u('0')) ON CONFLICT DO NOTHING;
CREATE OR REPLACE FUNCTION pg_temp.say(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; WHEN invalid_parameter_value THEN n := 'not a name'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'WHO THEY ARE SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.of(k text, field text) RETURNS text LANGUAGE sql AS $$
  SELECT format('SELECT coalesce((SELECT e ->> %L FROM jsonb_array_elements(public.who_goes_first()) e WHERE e ->> ''id'' = %L), ''gone'')', field, pg_temp.u(k)) $$;
DO $$
BEGIN
  INSERT INTO feedback (id, instance_id, user_id, display_name, which_tab, feedback_text, triage_status, intake_category, is_confidential) VALUES
    (pg_temp.u('1'), (SELECT id FROM fam), pg_temp.u('c'), 'c396', 'Home', 'The door will not open', 'new', 'fix', false),
    (pg_temp.u('2'), (SELECT id FROM fam), pg_temp.u('0'), '12175550396', 'Learn', 'A like button please', 'new', 'work', false),
    (pg_temp.u('3'), pg_temp.u('e'), pg_temp.u('c'), 'c396', 'Clinic', 'Words of another house', 'new', 'ask', false),
    (pg_temp.u('4'), (SELECT id FROM fam), pg_temp.u('9'), '12175559396', 'Home', 'Hello', 'new', 'ask', false);
  UPDATE feedback SET triage_status = 'new', submitted_at = now() - interval '1 hour' * right(left(id::text, 32), 1)::int WHERE id IN (pg_temp.u('1'), pg_temp.u('2'), pg_temp.u('3'), pg_temp.u('4'));
  UPDATE feedback SET triage_status = 'fixed', outcome_note = 'The door opens now.' WHERE id = pg_temp.u('1');
  PERFORM pg_temp.want(pg_temp.say('a', pg_temp.of('c', 'name')) || '/' || pg_temp.say('a', pg_temp.of('c', 'sent')) || '/' || pg_temp.say('a', pg_temp.of('0', 'sent')), 'Carl Member/3/gone', 'one row and a name for a person with two accounts');
  PERFORM pg_temp.want(pg_temp.say('a', pg_temp.of('c', 'done')) || pg_temp.say('a', pg_temp.of('c', 'waiting')) || pg_temp.say('a', pg_temp.of('c', 'would_go')), '121', 'what came of them, and what putting them first would send on');
  PERFORM pg_temp.want(pg_temp.say('a', pg_temp.of('c', 'ties')), '["Member, ' || (SELECT display_name FROM instances WHERE slug = 'poe-family') || '"]', 'how you know them, from your own spaces only');
  PERFORM pg_temp.want(pg_temp.say('a', format('SELECT string_agg(coalesce(e ->> ''words'', ''kept there'') || ''='' || coalesce(e ->> ''came_of_it'', ''-''), ''; '') FROM jsonb_array_elements(public.person_notes(%L)) e', pg_temp.u('c'))),
    'The door will not open=The door opens now.; A like button please=-; kept there=-', 'their words, newest first; another house''s stay there');
  PERFORM pg_temp.want(pg_temp.say('a', pg_temp.of('9', 'named')) || pg_temp.say('a', pg_temp.of('9', 'name')), 'false2175559396', 'no name is said plainly');
  PERFORM pg_temp.want(pg_temp.say('a', format('SELECT public.name_person(%L, ''2175559396'')', pg_temp.u('9'))) || pg_temp.say('a', format('SELECT public.name_person(%L, '' Nia Cole '')', pg_temp.u('9'))) || pg_temp.say('a', pg_temp.of('9', 'name')), 'not a nameNia ColeNia Cole', 'an owner writes the name');
  PERFORM pg_temp.want(pg_temp.say('a', format('SELECT public.put_first(%L, true)::text', pg_temp.u('c'))), 'true', 'they go first');
  PERFORM pg_temp.want((SELECT count(*)::text FROM priority_people WHERE user_id IN (pg_temp.u('c'), pg_temp.u('0'))), '2', 'with both accounts');
  PERFORM pg_temp.want(pg_temp.say('c', 'SELECT public.who_goes_first()::text') || pg_temp.say('d', format('SELECT public.person_notes(%L)::text', pg_temp.u('c'))) || pg_temp.say('c', format('SELECT public.name_person(%L, ''X Y'')', pg_temp.u('d'))) || pg_temp.say('d', 'SELECT count(*)::text FROM person_names'), 'refusedrefusedrefusedrefused', 'only the owners ask');
  RAISE NOTICE 'WHO THEY ARE SMOKE: PASS';
END $$;
ROLLBACK;
