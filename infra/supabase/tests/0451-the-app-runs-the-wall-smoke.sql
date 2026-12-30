-- 0451 SMOKE: IT, AI, media and the office run the wall; nobody else does; the wall reads with its own key and no sign-in. Rolls back.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0451')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '0451@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c', 'd']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 'wall-0451', 'Practice church', 'church'), (pg_temp.u('2'), 'wall-other-0451', 'Another church', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('1'), pg_temp.u('a'), 'owner', 'June Park'), (pg_temp.u('1'), pg_temp.u('b'), 'member', 'Ray Holt'), (pg_temp.u('1'), pg_temp.u('c'), 'member', 'Pat Low'), (pg_temp.u('2'), pg_temp.u('d'), 'owner', 'Lee Moss');
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', CASE WHEN k = 'anon' THEN 'anon' ELSE 'authenticated' END, true);
  PERFORM set_config('request.jwt.claims', CASE WHEN k = 'anon' THEN '{}' ELSE json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text END, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; WHEN check_violation THEN n := 'can not show'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'WALL SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
DO $$
DECLARE k text; piece uuid; area text;
  put text := 'SELECT (wall_put(pg_temp.u(''1''), %L) > 0)::text';
  words text := format('SELECT (wall_put(pg_temp.u(''1''), %L) > 0)::text', '{"kind":"words","title":"Good morning"}');
BEGIN
  PERFORM pg_temp.want(pg_temp.as_('b', words), 'refused', 'a member does not run the wall');
  PERFORM pg_temp.want(pg_temp.as_('d', words), 'refused', 'nor another church''s owner');
  PERFORM pg_temp.want(pg_temp.as_('anon', words), 'refused', 'nor a stranger');
  FOREACH area IN ARRAY ARRAY['write:it', 'write:ai', 'write:media'] LOOP
    PERFORM pg_temp.as_('a', format('SELECT set_member_capability(pg_temp.u(''1''), pg_temp.u(''b''), %L, true)::text', area));
    PERFORM pg_temp.want(pg_temp.as_('b', words), 'true', area || ' runs it');
    PERFORM pg_temp.as_('a', format('SELECT set_member_capability(pg_temp.u(''1''), pg_temp.u(''b''), %L, false)::text', area));
    PERFORM pg_temp.want(pg_temp.as_('b', words), 'refused', area || ' taken back shuts it');
  END LOOP;
  PERFORM pg_temp.want(pg_temp.as_('a', words), 'true', 'the office runs it');
  PERFORM pg_temp.want(pg_temp.as_('a', format(put, '{"kind":"video","video":"javascript:"}')), 'can not show', 'only a YouTube video');
  PERFORM pg_temp.want(pg_temp.as_('a', format(put, '{"kind":"picture","src":"https://elsewhere.example/x.jpg"}')), 'can not show', 'only the church''s own pictures');
  PERFORM pg_temp.want(pg_temp.as_('a', format(put, '{"kind":"page","src":"/x"}')), 'can not show', 'and nothing else');
  k := pg_temp.as_('b', 'SELECT wall_connect(pg_temp.u(''1''), ''x'')');
  PERFORM pg_temp.want(k, 'refused', 'a member connects no screen');
  k := pg_temp.as_('a', 'SELECT wall_connect(pg_temp.u(''1''), ''The iMac'')');
  PERFORM pg_temp.want(char_length(k)::text, '64', 'the iMac gets its key');
  PERFORM pg_temp.want(pg_temp.as_('anon', format('SELECT wall_asks(%L, ''{"sound":true}'') -> ''showing'' ->> ''title''', k)), 'Good morning', 'it reads the wall with nobody signed in');
  PERFORM pg_temp.want(coalesce(pg_temp.as_('anon', 'SELECT wall_asks(''guess'')::text'), 'nothing'), 'nothing', 'a guess reads nothing');
  PERFORM pg_temp.want(pg_temp.as_('a', 'SELECT (wall_now(pg_temp.u(''1'')) -> ''screens'' -> 0 ->> ''name'') || '' '' || (wall_now(pg_temp.u(''1'')) -> ''screens'' -> 0 -> ''says'' ->> ''sound'')'), 'The iMac true', 'and the office sees it listening');
  PERFORM pg_temp.want(pg_temp.as_('b', 'SELECT coalesce(wall_now(pg_temp.u(''1''))::text, ''nothing'')'), 'nothing', 'a member sees no controls');
  PERFORM pg_temp.want(pg_temp.as_('a', 'SELECT count(key_hash)::text FROM church_wall_screens'), 'refused', 'nobody reads the key''s print');
  EXECUTE 'INSERT INTO church_wall_pieces (instance_id, name, scene, picture) VALUES (pg_temp.u(''1''), ''Flyer'', ''{"kind":"picture"}'', ''data:image/png;base64,AAAA'') RETURNING id' INTO piece;
  PERFORM pg_temp.want(pg_temp.as_('a', format(put, json_build_object('kind', 'picture', 'piece', piece))), 'true', 'a kept picture goes up');
  PERFORM pg_temp.want(pg_temp.as_('anon', format('SELECT wall_picture(%L, %L)', k, piece)), 'data:image/png;base64,AAAA', 'and the wall reads it');
  PERFORM pg_temp.want(coalesce(pg_temp.as_('anon', format('SELECT wall_picture(''guess'', %L)', piece)), 'nothing'), 'nothing', 'and a guess does not');
  PERFORM pg_temp.want(pg_temp.as_('c', 'SELECT count(*)::text FROM church_wall_pieces'), '0', 'a member reads no pieces');
  PERFORM pg_temp.as_('a', 'SELECT wall_disconnect((wall_now(pg_temp.u(''1'')) -> ''screens'' -> 0 ->> ''id'')::uuid)::text');
  PERFORM pg_temp.want(coalesce(pg_temp.as_('anon', format('SELECT wall_asks(%L)::text', k)), 'nothing'), 'nothing', 'taken off, its key opens nothing');
END $$;
SELECT 'WALL SMOKE: PASS';
ROLLBACK;
