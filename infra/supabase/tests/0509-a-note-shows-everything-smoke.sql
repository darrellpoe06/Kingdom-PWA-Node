-- 0509 SMOKE: the owner reads a waiting note with everything that came with it; another house's note still says nothing. Made-up. Rolls back.
\set ON_ERROR_STOP 1
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0509')::uuid $$;
INSERT INTO auth.users (id, email, raw_user_meta_data) SELECT pg_temp.u(k), k || '0509@test.local', jsonb_build_object('name', n) FROM (VALUES ('a', 'Ann Owner'), ('b', 'Bo Sender'), ('c', 'Cy Elsewhere')) v(k, n);
INSERT INTO instances (id, slug, display_name, instance_type) SELECT pg_temp.u('0'), 'poe-family', 'The Family', 'family' WHERE NOT EXISTS (SELECT 1 FROM instances WHERE slug = 'poe-family');
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('9'), 's0509-other', 'Another House', 'business');
CREATE OR REPLACE FUNCTION pg_temp.fam() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT id FROM instances WHERE slug = 'poe-family' $$;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.fam(), pg_temp.u('a'), 'owner', 'Ann Owner'), (pg_temp.fam(), pg_temp.u('b'), 'member', 'Bo Sender');
INSERT INTO feedback (id, instance_id, user_id, display_name, which_tab, feedback_text, device_label, app_version, sentiment, screenshots, screenshot)
VALUES (pg_temp.u('1'), pg_temp.fam(), pg_temp.u('b'), 'bo0509', 'church', 'Not working: ' || repeat('long words ', 600) || 'THE END', 'Android', 'v28', 'bug', '["data:image/jpeg;base64,AAAA", "data:image/jpeg;base64,BBBB"]', 'data:image/jpeg;base64,AAAA'),
       (pg_temp.u('2'), pg_temp.u('9'), pg_temp.u('c'), 'cy0509', 'overview', 'Their own words', 'iOS', 'v28', NULL, '["data:image/jpeg;base64,CCCC"]', NULL);
UPDATE feedback SET submitted_at = now() - interval '20 days', triage_status = 'new', intake_category = 'fix' WHERE id IN (pg_temp.u('1'), pg_temp.u('2'));
UPDATE feedback SET outcome_note = 'We looked at it' WHERE id = pg_temp.u('1');
INSERT INTO request_talk (feedback_id, by_user, who, kind, words) VALUES (pg_temp.u('1'), pg_temp.u('a'), 'owner', 'say', 'Seen');
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'A NOTE SHOWS EVERYTHING SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
DO $$
DECLARE k text := (SELECT w.key FROM waiting_lines() w WHERE w.id = pg_temp.u('1') LIMIT 1);
  line text := 'SELECT concat_ws(''/'', e ->> ''who'', e ->> ''app'', e ->> ''where'', e ->> ''device'', e ->> ''version'', e ->> ''feeling'', e ->> ''pictures'', e ->> ''talk'', e ->> ''came_of_it'', right(e ->> ''words'', 7)) FROM jsonb_array_elements(%s) e WHERE e ->> ''id'' = %L';
  app text := (SELECT display_name FROM instances WHERE id = pg_temp.fam());
BEGIN
  PERFORM pg_temp.want(pg_temp.as_('a', format(line, format('waiting_items(%L)', k), pg_temp.u('1'))), 'Bo Sender/' || app || '/church/Android/v28/bug/2/1/We looked at it/THE END', 'the waiting list says all of it');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT right(e ->> ''words'', 7) || (e ->> ''pictures'') || (e ->> ''device'') FROM jsonb_array_elements(person_notes(%L)) e', pg_temp.u('b'))), 'THE END2Android', 'so does the list of one person''s notes');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT jsonb_array_length(screenshots)::text FROM feedback WHERE id = %L', pg_temp.u('1'))), '2', 'and the owner opens both pictures');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT coalesce(e ->> ''words'', ''-'') || coalesce(e ->> ''device'', ''-'') || coalesce(e ->> ''app'', ''-'') FROM jsonb_array_elements(waiting_items(%L)) e WHERE e ->> ''id'' = %L', (SELECT w.key FROM waiting_lines() w WHERE w.id = pg_temp.u('2') LIMIT 1), pg_temp.u('2'))), '---', 'another house''s note says nothing new');
  PERFORM pg_temp.want(coalesce(pg_temp.as_('a', format('SELECT id::text FROM feedback WHERE id = %L', pg_temp.u('2'))), 'no row'), 'no row', 'nor shows its picture');
  PERFORM pg_temp.want(pg_temp.as_('b', format('SELECT waiting_items(%L)::text', k)), 'refused', 'and a member reads no list');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT note_context(f, ''owner'')::text FROM feedback f WHERE id = %L', pg_temp.u('1'))), 'refused', 'nobody asks for a note''s context directly');
END $$;
\echo A NOTE SHOWS EVERYTHING SMOKE: PASS
ROLLBACK;
