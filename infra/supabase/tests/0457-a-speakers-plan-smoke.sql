-- 0457 SMOKE: a speaker's plan is theirs until they send it, and then the wall's people may read it (DR-2549). Rolls back.
-- a owner of the church, b a member, g a guest who belongs to nothing, d another church's owner.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0457')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '0457@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c', 'd']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 'plan-0457', 'Practice church', 'church'), (pg_temp.u('2'), 'plan-other-0457', 'Another church', 'church');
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
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'SPEAKER PLAN SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.keep(id text, words text, send boolean) RETURNS text LANGUAGE sql AS $$
  SELECT format('SELECT speaker_plan_keep(''plan-0457'', %L, ''Stand'', ''Guest'', current_date + 1, %L, %L) ->> ''id''', id, words, send) $$;
CREATE OR REPLACE FUNCTION pg_temp.sees(box text, church text DEFAULT 'plan-0457') RETURNS text LANGUAGE sql AS $$
  SELECT format('SELECT coalesce(string_agg(x ->> ''words'', '',''), ''none'') FROM jsonb_array_elements(speaker_plans_here(%L) -> %L) x', church, box) $$;
DO $$
DECLARE one text;
BEGIN
  one := pg_temp.as_('c', pg_temp.keep(NULL, 'first words', false));
  PERFORM pg_temp.want(pg_temp.as_('c', pg_temp.sees('mine')), 'first words', 'a guest who belongs to nothing keeps a lesson');
  PERFORM pg_temp.want(pg_temp.as_('a', pg_temp.sees('sent')), 'none', 'nobody reads it before it is sent');
  PERFORM pg_temp.want(pg_temp.as_('c', pg_temp.keep(one, 'second words', true)), one, 'sent');
  PERFORM pg_temp.want(pg_temp.as_('a', pg_temp.sees('sent')), 'second words', 'then the wall''s people read it');
  PERFORM pg_temp.want(pg_temp.as_('b', pg_temp.sees('sent')) || pg_temp.as_('d', pg_temp.sees('sent')) || pg_temp.as_('d', pg_temp.sees('sent', 'plan-other-0457')), 'nonenonenone', 'a member does not, nor another church');
  PERFORM pg_temp.want(pg_temp.as_('a', pg_temp.keep(one, 'changed by another', true)) || pg_temp.as_('a', format('SELECT speaker_plan_delete(%L)::text', one)), 'refusedrefused', 'nobody else changes or deletes it');
  PERFORM pg_temp.as_('c', pg_temp.keep(one, 'third words', true));
  PERFORM pg_temp.want(pg_temp.as_('a', pg_temp.sees('sent')), 'third words', 'a later change reaches the church');
  PERFORM pg_temp.as_('c', pg_temp.keep(one, 'third words', false));
  PERFORM pg_temp.want(pg_temp.as_('a', pg_temp.sees('sent')), 'none', 'and it can be taken back');
  PERFORM pg_temp.want(pg_temp.as_('anon', pg_temp.sees('mine')) || pg_temp.as_('c', 'SELECT count(*)::text FROM speaker_plans'), 'refusedrefused', 'signed out, and the table itself: nothing');
  PERFORM pg_temp.want(pg_temp.as_('c', pg_temp.keep(NULL, repeat('x', 80001), false)), 'too much', 'a lesson has a length');
  PERFORM pg_temp.want(pg_temp.as_('c', 'SELECT speaker_plan_keep(''nowhere'', NULL, ''T'', '''', NULL, ''w'', true)::text'), 'no church', 'only a church that is here');
  INSERT INTO speaker_plans (instance_id, owner, title) SELECT pg_temp.u('1'), pg_temp.u('c'), 'n' || i FROM generate_series(1, 59) i;
  PERFORM pg_temp.want(pg_temp.as_('c', pg_temp.keep(NULL, 'one more', false)), 'too much', 'sixty at most');
  PERFORM pg_temp.want(pg_temp.as_('c', format('SELECT speaker_plan_delete(%L)::text', one)), 'true', 'and the writer may delete');
END $$;
SELECT 'SPEAKER PLAN SMOKE: PASS';
ROLLBACK;
