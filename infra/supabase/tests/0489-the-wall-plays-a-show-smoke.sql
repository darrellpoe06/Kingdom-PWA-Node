-- 0489 SMOKE (DR-2636): the church's own video goes up whole, only for who runs the wall and the wall itself; a show inside a part
-- takes its time from the part. Rolls back. PASS prints 'WALL SHOW SMOKE: PASS'.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0489')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '0489@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'd']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 'wall-0489', 'Practice church', 'church'), (pg_temp.u('2'), 'wall-other-0489', 'Another church', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('1'), pg_temp.u('a'), 'owner', 'June Park'), (pg_temp.u('1'), pg_temp.u('b'), 'member', 'Ray Holt'), (pg_temp.u('2'), pg_temp.u('d'), 'owner', 'Lee Moss');
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', CASE WHEN k = 'anon' THEN 'anon' ELSE 'authenticated' END, true);
  PERFORM set_config('request.jwt.claims', CASE WHEN k = 'anon' THEN '{}' ELSE json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text END, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; WHEN check_violation THEN n := 'can not show'; WHEN no_data_found THEN n := 'no such part'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'SHOW SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
DO $$
DECLARE k text; f uuid; half uuid; plan uuid; asks text; b text := encode('\x0102030405'::bytea, 'base64'); pic text := 'data:image/jpeg;base64,AAAA';
  begins text := 'SELECT wall_film_begins(pg_temp.u(''1''), ''Snow'', %L, 10, 2, %L)';
BEGIN
  PERFORM pg_temp.want(pg_temp.as_('b', format(begins, 'video/mp4', pic)), 'refused', 'a member adds no video');
  PERFORM pg_temp.want(pg_temp.as_('d', format(begins, 'video/mp4', pic)), 'refused', 'nor another church''s owner');
  PERFORM pg_temp.want(pg_temp.as_('a', format(begins, 'text/html', pic)), 'can not show', 'only a video');
  f := pg_temp.as_('a', format(begins, 'video/mp4', pic))::uuid;
  PERFORM pg_temp.as_('a', format('SELECT wall_film_part(%L, 0, %L)::text', f, b));
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT wall_film_ends(%L)::text', f)), 'false', 'half a video is not a video');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT coalesce(wall_film(NULL, %L)::text, ''nothing'')', f)), 'nothing', 'and is not played');
  PERFORM pg_temp.want(pg_temp.as_('d', format('SELECT wall_film_part(%L, 1, %L)::text', f, b)), 'refused', 'nobody else adds to it');
  PERFORM pg_temp.as_('a', format('SELECT wall_film_part(%L, 1, %L)::text', f, b));
  PERFORM pg_temp.as_('a', format('SELECT wall_film_part(%L, 1, %L)::text', f, b));
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT wall_film_ends(%L)::text', f)), 'true', 'sent twice is once, and it is whole');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT wall_film_part(%L, 1, %L)::text', f, b)), 'refused', 'a finished one is not changed');
  k := pg_temp.as_('a', 'SELECT wall_connect(pg_temp.u(''1''), ''The iMac'')');
  PERFORM pg_temp.want(pg_temp.as_('anon', format('SELECT wall_film(%L, %L) ->> ''parts''', k, f)), '2', 'the wall reads it with its key');
  PERFORM pg_temp.want(pg_temp.as_('anon', format('SELECT wall_film(%L, %L, 1) ->> ''body''', k, f)), b, 'every piece');
  PERFORM pg_temp.want(coalesce(pg_temp.as_('anon', format('SELECT wall_film(''guess'', %L, 1)::text', f)), 'nothing'), 'nothing', 'a guess reads nothing');
  PERFORM pg_temp.want(coalesce(pg_temp.as_('b', format('SELECT wall_film(NULL, %L, 1)::text', f)), 'nothing'), 'nothing', 'a member without the wall reads nothing');
  plan := pg_temp.as_('a', format('INSERT INTO church_wall_plans (instance_id, name, starts_at, parts) VALUES (pg_temp.u(''1''), ''Sunday'', now(), %L) RETURNING id',
    format('[{"id":"one","title":"Praise","minutes":10,"goes":"press"},{"id":"a","of":"one","title":"Snow","minutes":1.5,"goes":"press","scene":{"kind":"film","piece":"%s"}},{"id":"b","of":"one","title":"Name","minutes":0,"goes":"after","scene":{"kind":"words","title":"Name"}},{"id":"two","title":"Word","minutes":30,"goes":"time"}]', f)))::uuid;
  PERFORM pg_temp.as_('a', format('SELECT wall_go(pg_temp.u(''1''), %L, ''a'')::text', plan));
  PERFORM pg_temp.want((SELECT showing ->> 'playing' FROM church_walls WHERE instance_id = pg_temp.u('1')), 'true', 'a video starts when it goes up');
  PERFORM pg_temp.as_('a', format('SELECT wall_put(pg_temp.u(''1''), ''{"kind":"film","piece":"%s","playing":false,"from":3}'')::text', f));
  PERFORM pg_temp.want((SELECT held::text FROM church_walls WHERE instance_id = pg_temp.u('1')), 'false', 'pausing it does not stop the plan');
  UPDATE church_walls SET plan_since = now() - interval '2 minutes' WHERE instance_id = pg_temp.u('1');
  PERFORM pg_temp.want((SELECT part FROM wall_due(pg_temp.u('1'))), 'b', 'the next goes up by itself when it is done');
  UPDATE church_walls SET plan_part = 'b', plan_since = now() WHERE instance_id = pg_temp.u('1');
  PERFORM pg_temp.want((SELECT round(extract(epoch FROM w.at - p.starts_at) / 60)::text FROM wall_due(pg_temp.u('1')) w JOIN church_wall_plans p ON p.instance_id = pg_temp.u('1')), '10', 'the show does not push the service back');
  RAISE NOTICE 'WALL SHOW SMOKE: PASS';
END $$;
ROLLBACK;
