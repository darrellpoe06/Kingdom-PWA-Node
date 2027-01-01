-- 0500 SMOKE: a lesson's pictures are seen by whoever may read the lesson, and by nobody else (DR-2660). Rolls back.
-- a owner of the church, b a member, c a guest who belongs to nothing, d another church's owner.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0500')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '0500@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c', 'd']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 'plan-0500', 'Practice church', 'church'), (pg_temp.u('2'), 'plan-other-0500', 'Another church', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('1'), pg_temp.u('a'), 'owner', 'June Park'), (pg_temp.u('1'), pg_temp.u('b'), 'member', 'Ray Holt'), (pg_temp.u('2'), pg_temp.u('d'), 'owner', 'Lee Moss');
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', CASE WHEN k = 'anon' THEN 'anon' ELSE 'authenticated' END, true);
  PERFORM set_config('request.jwt.claims', CASE WHEN k = 'anon' THEN '{}' ELSE json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text END, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; WHEN check_violation THEN n := 'too much'; WHEN no_data_found THEN n := 'no church'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'SPEAKER PICTURES SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.keep(id text, words text, send boolean) RETURNS text LANGUAGE sql AS $$
  SELECT format('SELECT speaker_plan_keep(''plan-0500'', %L, ''Stand'', ''Guest'', current_date + 1, %L, %L) ->> ''id''', id, words, send) $$;
CREATE OR REPLACE FUNCTION pg_temp.sees(box text, church text DEFAULT 'plan-0500') RETURNS text LANGUAGE sql AS $$
  SELECT format('SELECT coalesce(string_agg(x ->> ''words'', '',''), ''none'') FROM jsonb_array_elements(speaker_plans_here(%L) -> %L) x', church, box) $$;
CREATE OR REPLACE FUNCTION pg_temp.look(id text, pics jsonb, every boolean DEFAULT true) RETURNS text LANGUAGE sql AS $$ SELECT format('SELECT speaker_plan_look(%L, %L, %L) ->> ''has''', id, every, pics) $$;
CREATE OR REPLACE FUNCTION pg_temp.pics(id text) RETURNS text LANGUAGE sql AS $$ SELECT format('SELECT jsonb_array_length(speaker_plan_pictures_of(%L))::text', id) $$;
DO $$
DECLARE one text; two jsonb := '["data:image/jpeg;base64,AA", "data:image/jpeg;base64,BB"]';
BEGIN
  one := pg_temp.as_('c', pg_temp.keep(NULL, 'words', false));
  PERFORM pg_temp.want(pg_temp.as_('c', pg_temp.look(one, two)), '2', 'the writer keeps two');
  PERFORM pg_temp.want(pg_temp.as_('c', pg_temp.pics(one)), '2', 'and has them back');
  PERFORM pg_temp.want(pg_temp.as_('a', pg_temp.pics(one)), 'refused', 'nobody sees them before it is sent');
  PERFORM pg_temp.as_('c', pg_temp.keep(one, 'words', true));
  PERFORM pg_temp.want(pg_temp.as_('a', pg_temp.pics(one)), '2', 'then the wall''s people do');
  PERFORM pg_temp.want(pg_temp.as_('a', 'SELECT (x ->> ''has'') || (x ->> ''every'') FROM jsonb_array_elements(speaker_plans_here(''plan-0500'') -> ''sent'') x'), '2true', 'and the list says how many, and how much the room sees');
  PERFORM pg_temp.want(pg_temp.as_('b', pg_temp.pics(one)) || pg_temp.as_('d', pg_temp.pics(one)) || pg_temp.as_('anon', pg_temp.pics(one)), 'refusedrefusedrefused', 'not a member, another church, or signed out');
  PERFORM pg_temp.want(pg_temp.as_('a', pg_temp.look(one, '[]')) || pg_temp.as_('d', pg_temp.look(one, '[]')), 'refusedrefused', 'nobody else changes them');
  PERFORM pg_temp.want(pg_temp.as_('c', pg_temp.look(one, '["javascript:alert(1)"]')), 'too much', 'only a picture');
  PERFORM pg_temp.want(pg_temp.as_('c', pg_temp.look(one, (SELECT jsonb_agg('data:image/png;base64,A'::text) FROM generate_series(1, 31)))), 'too much', 'thirty at most');
  PERFORM pg_temp.want(pg_temp.as_('c', pg_temp.look(one, '["data:image/jpeg;base64,CC"]', false)), '1', 'the list given is the whole list');
  PERFORM pg_temp.want(pg_temp.as_('c', 'SELECT count(*)::text FROM speaker_plan_pictures'), 'refused', 'the table itself: nothing');
  PERFORM pg_temp.as_('c', format('SELECT speaker_plan_delete(%L)::text', one));
  PERFORM pg_temp.want((SELECT count(*)::text FROM speaker_plan_pictures WHERE plan_id = one::uuid), '0', 'deleted with the lesson');
END $$;
SELECT 'SPEAKER PICTURES SMOKE: PASS';
ROLLBACK;
