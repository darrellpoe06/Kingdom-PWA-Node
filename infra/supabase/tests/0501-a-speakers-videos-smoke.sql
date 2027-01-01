-- 0501 SMOKE: a speaker's videos are added by the speaker alone and played by whoever may read the lesson (DR-2660). Rolls back.
-- a owner of the church, b a member, c a guest who belongs to nothing, d another church's owner.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0501')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '0501@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c', 'd']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 'plan-0501', 'Practice church', 'church'), (pg_temp.u('2'), 'plan-other-0501', 'Another church', 'church');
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
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'SPEAKER FILMS SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.keep(id text, words text, send boolean) RETURNS text LANGUAGE sql AS $$
  SELECT format('SELECT speaker_plan_keep(''plan-0501'', %L, ''Stand'', ''Guest'', current_date + 1, %L, %L) ->> ''id''', id, words, send) $$;
CREATE OR REPLACE FUNCTION pg_temp.sees(box text, church text DEFAULT 'plan-0501') RETURNS text LANGUAGE sql AS $$
  SELECT format('SELECT coalesce(string_agg(x ->> ''words'', '',''), ''none'') FROM jsonb_array_elements(speaker_plans_here(%L) -> %L) x', church, box) $$;
CREATE OR REPLACE FUNCTION pg_temp.begin_(plan text, bytes bigint, kind text DEFAULT 'video/mp4') RETURNS text LANGUAGE sql AS $$ SELECT format('SELECT speaker_film_begins(%L, ''Clip'', %L, %s, 2, 4, '''')::text', plan, kind, bytes) $$;
CREATE OR REPLACE FUNCTION pg_temp.part(film text, n int, body text) RETURNS text LANGUAGE sql AS $$ SELECT format('SELECT coalesce(speaker_film_part(%L, %s, %L)::text, '''')', film, n, body) $$;
CREATE OR REPLACE FUNCTION pg_temp.ends(film text) RETURNS text LANGUAGE sql AS $$ SELECT format('SELECT speaker_film_ends(%L)::text', film) $$;
CREATE OR REPLACE FUNCTION pg_temp.plays(film text, n text DEFAULT '1') RETURNS text LANGUAGE sql AS $$ SELECT format('SELECT coalesce(speaker_film(%L, %s) ->> ''body'', ''nothing'')', film, n) $$;
DO $$
DECLARE one text; f text;
BEGIN
  one := pg_temp.as_('c', pg_temp.keep(NULL, 'words', false));
  PERFORM pg_temp.want(pg_temp.as_('a', pg_temp.begin_(one, 6)) || pg_temp.as_('anon', pg_temp.begin_(one, 6)), 'refusedrefused', 'only the writer adds to it');
  f := pg_temp.as_('c', pg_temp.begin_(one, 6));
  PERFORM pg_temp.as_('c', pg_temp.part(f, 0, 'AAAA'));
  PERFORM pg_temp.want(pg_temp.as_('c', pg_temp.ends(f)), 'false', 'half of it is not whole');
  PERFORM pg_temp.want(pg_temp.as_('a', pg_temp.part(f, 1, 'BBBB')), 'refused', 'nobody else sends a piece');
  PERFORM pg_temp.as_('c', pg_temp.part(f, 1, 'BBBB'));
  PERFORM pg_temp.want(pg_temp.as_('c', pg_temp.ends(f)), 'true', 'then it is');
  PERFORM pg_temp.want(pg_temp.as_('c', pg_temp.part(f, 1, 'CCCC')), 'refused', 'and it does not change after');
  PERFORM pg_temp.want(pg_temp.as_('c', pg_temp.plays(f)), 'BBBB', 'the writer plays it');
  PERFORM pg_temp.want(pg_temp.as_('a', pg_temp.plays(f)), 'nothing', 'the church does not, before it is sent');
  PERFORM pg_temp.as_('c', pg_temp.keep(one, 'words', true));
  PERFORM pg_temp.want(pg_temp.as_('a', pg_temp.plays(f)), 'BBBB', 'and does after');
  PERFORM pg_temp.want(pg_temp.as_('b', pg_temp.plays(f)) || pg_temp.as_('d', pg_temp.plays(f)) || pg_temp.as_('anon', pg_temp.plays(f)), 'nothingnothingrefused', 'a member, another church, signed out: nothing');
  PERFORM pg_temp.want(pg_temp.as_('a', 'SELECT x -> ''films'' -> 0 ->> ''name'' FROM jsonb_array_elements(speaker_plans_here(''plan-0501'') -> ''sent'') x'), 'Clip', 'the list names it');
  PERFORM pg_temp.want(pg_temp.as_('c', pg_temp.begin_(one, 6, 'text/html')) || pg_temp.as_('c', pg_temp.begin_(one, 600000000)), 'too muchtoo much', 'only video and sound, and no bigger than 500 MB');
  PERFORM pg_temp.as_('c', pg_temp.begin_(one, 524288000)) FROM generate_series(1, 4);
  PERFORM pg_temp.want(pg_temp.as_('c', pg_temp.begin_(one, 524288000)), 'too much', '2 GB for one person');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT speaker_film_away(%L)::text', f)) || pg_temp.as_('c', format('SELECT speaker_film_away(%L)::text', f)), 'falsetrue', 'only the writer takes it away');
  PERFORM pg_temp.want((SELECT count(*)::text FROM speaker_plan_film_parts WHERE film_id = f::uuid), '0', 'and all of it goes');
END $$;
SELECT 'SPEAKER FILMS SMOKE: PASS';
ROLLBACK;
