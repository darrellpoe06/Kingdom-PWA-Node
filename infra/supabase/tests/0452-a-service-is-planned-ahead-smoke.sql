-- 0452 SMOKE: a service planned ahead goes up on time, waits when somebody puts something up by hand, and is nobody else's. Rolls back.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0452')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '0452@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'd']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 'wall-0452', 'Practice church', 'church'), (pg_temp.u('2'), 'wall-other-0452', 'Another church', 'church');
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
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'PLAN SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
DO $$
DECLARE k text; plan uuid; other uuid; asks text; add text := 'INSERT INTO church_wall_plans (instance_id, name, starts_at, parts, by_itself) VALUES (pg_temp.u(%L), ''Sunday'', %L, %L, %L) RETURNING id';
  parts text := '[{"id":"one","title":"Welcome","minutes":10,"goes":"press","scene":{"kind":"words","title":"One"}},{"id":"two","title":"Song","minutes":5,"goes":"after","scene":{"kind":"words","title":"Two"}},
    {"id":"three","title":"Prayer","minutes":5,"goes":"press"},{"id":"four","title":"Message","minutes":30,"goes":"time","scene":{"kind":"video","video":"abcdefghijk"}}]';
BEGIN
  PERFORM pg_temp.want(pg_temp.as_('b', format(add, '1', now(), parts, false)), 'refused', 'a member plans nothing');
  PERFORM pg_temp.want(pg_temp.as_('d', format(add, '1', now(), parts, false)), 'refused', 'nor another church''s owner');
  PERFORM pg_temp.want(pg_temp.as_('a', format(add, '1', now(), '[{"id":"x","minutes":1,"goes":"press","scene":{"kind":"page"}}]', false)), 'can not show', 'a plan holds only what the wall can show');
  PERFORM pg_temp.want(pg_temp.as_('a', format(add, '1', now(), '[{"id":"x","minutes":1,"goes":"press"},{"id":"x","minutes":1,"goes":"press"}]', false)), 'can not show', 'and each part once');
  k := pg_temp.as_('a', 'SELECT wall_connect(pg_temp.u(''1''), ''The iMac'')');
  asks := format('SELECT x -> ''run'' ->> ''part'' || '' '' || coalesce(x -> ''showing'' ->> ''title'', x -> ''showing'' ->> ''kind'') FROM wall_asks(%L) x', k);
  plan := pg_temp.as_('a', format(add, '1', now() + interval '1 day', parts, true))::uuid;
  PERFORM pg_temp.want(pg_temp.as_('a', 'SELECT coalesce(wall_now(pg_temp.u(''1'')) -> ''run'' ->> ''plan'', ''none'')'), 'none', 'nothing starts before its time');
  PERFORM pg_temp.want(pg_temp.as_('anon', format('SELECT wall_asks(%L) -> ''run'' -> ''load'' ->> ''id''', k)), plan::text, 'the wall loads it the day before');
  PERFORM pg_temp.want(pg_temp.as_('anon', format('SELECT jsonb_array_length(wall_plan(%L, %L) -> ''parts'')::text', k, plan)), '4', 'all of it');
  PERFORM pg_temp.want(coalesce(pg_temp.as_('anon', format('SELECT wall_plan(''guess'', %L)::text', plan)), 'nothing'), 'nothing', 'and a guess loads nothing');
  UPDATE church_wall_plans SET starts_at = now() - interval '1 minute' WHERE id = plan;
  PERFORM pg_temp.want(pg_temp.as_('anon', asks), 'one One', 'it starts by itself at its time');
  UPDATE church_walls SET plan_since = now() - interval '11 minutes' WHERE instance_id = pg_temp.u('1');
  PERFORM pg_temp.want(pg_temp.as_('anon', asks), 'two Two', 'the part after goes up when the one before is done');
  UPDATE church_walls SET plan_since = now() - interval '11 minutes' WHERE instance_id = pg_temp.u('1');
  PERFORM pg_temp.want(pg_temp.as_('anon', asks), 'two Two', 'one that waits for Next waits');
  PERFORM pg_temp.as_('a', format('SELECT wall_go(pg_temp.u(''1''), %L, ''three'')::text', plan));
  PERFORM pg_temp.want(pg_temp.as_('anon', asks), 'three Two', 'Next moves it, and a part with nothing chosen leaves up what is there');
  PERFORM pg_temp.as_('a', 'SELECT wall_put(pg_temp.u(''1''), ''{"kind":"words","title":"A car has its lights on"}'')::text');
  UPDATE church_wall_plans SET starts_at = now() - interval '25 minutes', began_at = now() WHERE id = plan;
  UPDATE church_wall_plans SET began_at = now() WHERE id = plan;
  PERFORM pg_temp.want(pg_temp.as_('anon', asks), 'three A car has its lights on', 'put up by hand, the plan waits');
  PERFORM pg_temp.as_('a', 'SELECT wall_hold(pg_temp.u(''1''), false)::text');
  PERFORM pg_temp.want(pg_temp.as_('anon', asks), 'four video', 'let go, the part whose time has come goes up');
  PERFORM pg_temp.want(pg_temp.as_('anon', format('SELECT abs((x -> ''showing'' ->> ''since'')::numeric / 1000 - extract(epoch FROM now() - interval ''5 minutes'')) < 2 FROM wall_asks(%L) x', k)), 'true', 'and its video is where it should be by now');
  PERFORM pg_temp.want(pg_temp.as_('b', format('SELECT wall_go(pg_temp.u(''1''), %L, ''one'')::text', plan)), 'refused', 'a member moves nothing');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT wall_go(pg_temp.u(''1''), %L, ''nine'')::text', plan)), 'no such part', 'nor to a part that is not there');
  PERFORM pg_temp.want(pg_temp.as_('anon', format('SELECT wall_pressed(%L, %L, ''one'')::text', k, plan)), 'true', 'a key on the wall computer moves it');
  PERFORM pg_temp.want(pg_temp.as_('anon', format('SELECT wall_pressed(%L, %L, ''two'', now() - interval ''5 minutes'')::text', k, plan)), 'false', 'an old press does not undo a newer one');
  PERFORM pg_temp.want(pg_temp.as_('anon', format('SELECT wall_pressed(''guess'', %L, ''one'')::text', plan)), 'false', 'nor does a guess');
  other := pg_temp.as_('d', format(add, '2', now(), parts, false))::uuid;
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT wall_go(pg_temp.u(''1''), %L, ''one'')::text', other)), 'no such part', 'nor another church''s plan');
  PERFORM pg_temp.as_('a', 'SELECT wall_plan_ends(pg_temp.u(''1''))::text');
  PERFORM pg_temp.want(pg_temp.as_('a', 'SELECT coalesce(wall_now(pg_temp.u(''1'')) -> ''run'' ->> ''plan'', ''none'') || '' '' || (wall_now(pg_temp.u(''1'')) -> ''showing'' ->> ''title'')'), 'none One', 'ended, what is up stays');
  PERFORM pg_temp.want(pg_temp.as_('b', 'SELECT count(*)::text FROM church_wall_plans'), '0', 'a member reads no plan');
  PERFORM pg_temp.want(pg_temp.as_('a', 'SELECT wall_catch_up(pg_temp.u(''1''))::text'), 'refused', 'the inside parts are nobody''s to call');
END $$;
SELECT 'PLAN SMOKE: PASS';
ROLLBACK;
