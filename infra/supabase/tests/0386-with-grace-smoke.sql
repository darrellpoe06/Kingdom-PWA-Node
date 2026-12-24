-- 0386 SMOKE — With Grace (DR-2328). Rolls back. PASS prints 'WITH GRACE SMOKE: PASS'.
-- a owner, b admin, c and d members, e a member never confirmed, f outside the church.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0386')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '386@test.local', '', now(), now() FROM unnest(ARRAY['a','b','c','d','e','f']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 'grace-0386', 'Smoke Church', 'church'), (pg_temp.u('2'), 'fam-0386', 'Family', 'family') ON CONFLICT DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('1'), pg_temp.u('a'), 'owner', 'A'), (pg_temp.u('1'), pg_temp.u('b'), 'admin', 'B'), (pg_temp.u('1'), pg_temp.u('c'), 'member', 'C'),
  (pg_temp.u('1'), pg_temp.u('d'), 'member', 'D'), (pg_temp.u('1'), pg_temp.u('e'), 'member', 'E'), (pg_temp.u('2'), pg_temp.u('f'), 'owner', 'F'), (pg_temp.u('2'), pg_temp.u('c'), 'member', 'C') ON CONFLICT DO NOTHING;
CREATE OR REPLACE FUNCTION pg_temp.say(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege OR check_violation THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'WITH GRACE SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.send(f text, t text, i text DEFAULT '1') RETURNS text LANGUAGE sql AS $$
  SELECT pg_temp.say(f, format('WITH s AS (INSERT INTO direct_messages (id, instance_id, sender_user_id, recipient_user_id, sender_name, body) VALUES (gen_random_uuid(), %L, %L, %L, ''x'', ''hello'') RETURNING 1) SELECT ''sent'' FROM s', pg_temp.u(i), pg_temp.u(f), pg_temp.u(t))) $$;
DO $$
DECLARE ch text := quote_literal(pg_temp.u('1')); list text := 'SELECT coalesce(string_agg(right(user_id::text, 5), '','' ORDER BY user_id), '''') FROM (SELECT DISTINCT user_id FROM public.list_dm_contacts() WHERE instance_id = ' || quote_literal(pg_temp.u('1')) || ') x';
  mid uuid; other uuid; hid text;
BEGIN
  -- As before: a member and a leader; not member to member.
  PERFORM pg_temp.want(pg_temp.send('c', 'a') || pg_temp.send('a', 'c') || pg_temp.send('c', 'd'), 'sentsentrefused', 'who may write to whom is as it was');
  -- Member to member: both adults, both willing, both confirmed.
  PERFORM pg_temp.want(pg_temp.say('c', 'SELECT (public.with_grace_say(' || ch || ', NULL, true, NULL)).open_to_members::text'), 'refused', 'not without saying they are an adult');
  PERFORM pg_temp.say('c', 'SELECT (public.with_grace_say(' || ch || ', true, true, true)).open_to_members::text');
  PERFORM pg_temp.say('d', 'SELECT (public.with_grace_say(' || ch || ', true, true, true)).open_to_members::text');
  PERFORM pg_temp.say('e', 'SELECT (public.with_grace_say(' || ch || ', true, true, true)).open_to_members::text');
  PERFORM pg_temp.want(pg_temp.send('c', 'd'), 'refused', 'nor on their own word alone');
  PERFORM pg_temp.want(pg_temp.say('c', format('SELECT public.confirm_adult_member(%s, %L, true)::text', ch, pg_temp.u('c'))), 'refused', 'nobody confirms themselves');
  PERFORM pg_temp.want(pg_temp.say('b', format('SELECT public.confirm_adult_member(%s, %L, true)::text', ch, pg_temp.u('c'))) || pg_temp.say('b', format('SELECT public.confirm_adult_member(%s, %L, true)::text', ch, pg_temp.u('d'))), 'truetrue', 'the office does');
  PERFORM pg_temp.want(pg_temp.send('c', 'd') || pg_temp.send('c', 'e'), 'sentrefused', 'then the two can, and one not confirmed cannot be reached');
  -- A record: read, it stays. Not read yet, it can be taken back.
  SELECT id INTO mid FROM direct_messages WHERE sender_user_id = pg_temp.u('c') AND recipient_user_id = pg_temp.u('d');
  UPDATE direct_messages SET read_at = now() WHERE id = mid;
  PERFORM pg_temp.want(pg_temp.say('c', format('WITH d AS (DELETE FROM direct_messages WHERE id = %L RETURNING 1) SELECT count(*)::text FROM d', mid)), '0', 'what was read stays');
  PERFORM pg_temp.send('c', 'd');
  PERFORM pg_temp.want(pg_temp.say('c', format('WITH d AS (DELETE FROM direct_messages WHERE sender_user_id = %L AND recipient_user_id = %L AND read_at IS NULL RETURNING 1) SELECT count(*)::text FROM d', pg_temp.u('c'), pg_temp.u('d'))), '1', 'one not read can be taken back');
  PERFORM pg_temp.send('c', 'f', '2'); UPDATE direct_messages SET read_at = now() WHERE recipient_user_id = pg_temp.u('f');
  PERFORM pg_temp.want(pg_temp.say('c', format('WITH d AS (DELETE FROM direct_messages WHERE recipient_user_id = %L RETURNING 1) SELECT count(*)::text FROM d', pg_temp.u('f'))), '1', 'a family''s own messages are as they were');
  -- Help: chosen messages, from this conversation, to an office that is not the one it is about.
  PERFORM pg_temp.want(pg_temp.say('d', format('SELECT (public.ask_for_help(%s, %L, ''He spoke down to me'', ''[{"id":"%s","text":"hello"}]'') IS NOT NULL)::text', ch, pg_temp.u('c'), mid)), 'true', 'one of the two asks');
  SELECT id INTO other FROM direct_messages WHERE recipient_user_id = pg_temp.u('a') LIMIT 1;
  PERFORM pg_temp.want(pg_temp.say('d', format('SELECT public.ask_for_help(%s, %L, ''x'', ''[{"id":"%s","text":"y"}]'')::text', ch, pg_temp.u('c'), other)), 'refused', 'nobody hands over somebody else''s conversation');
  PERFORM pg_temp.want(pg_temp.say('b', 'SELECT (messages #>> ''{0,text}'') || (messages #>> ''{0,from}'' = ' || quote_literal(pg_temp.u('c')) || ')::text FROM dm_help'), 'hellotrue', 'the office reads what was handed to it, and who the record says wrote it');
  PERFORM pg_temp.want(pg_temp.say('c', 'SELECT count(*)::text FROM dm_help') || pg_temp.say('e', 'SELECT count(*)::text FROM dm_help') || pg_temp.say('f', 'SELECT count(*)::text FROM dm_help'), '000', 'nobody else does');
  PERFORM pg_temp.want(pg_temp.say('b', format('SELECT count(*)::text FROM direct_messages WHERE id = %L', mid)), '0', 'and the office never opens the conversation itself');
  PERFORM pg_temp.say('d', format('SELECT public.ask_for_help(%s, %L, ''About a leader'')::text', ch, pg_temp.u('b')));
  PERFORM pg_temp.want(pg_temp.say('b', 'SELECT count(*)::text FROM dm_help') || pg_temp.say('a', 'SELECT count(*)::text FROM dm_help'), '12', 'one about a leader goes to the others');
  SELECT id::text INTO hid FROM dm_help WHERE about_user = pg_temp.u('b');
  PERFORM pg_temp.want(pg_temp.say('b', format('SELECT public.help_moves(%L, ''settled'')::text', hid)) || pg_temp.say('a', format('SELECT public.help_moves(%L, ''with-someone'', ''We will sit down Sunday'')::text', hid)), 'refusedtrue', 'who may answer it');
  PERFORM pg_temp.want(pg_temp.say('d', format('SELECT status || note FROM dm_help WHERE id = %L', hid)), 'with-someoneWe will sit down Sunday', 'the one who asked reads the answer');
  -- Cut off: by themselves, anybody, both ways, and only theirs to open again.
  PERFORM pg_temp.want(pg_temp.say('d', format('SELECT public.cut_off(%L, true)::text', pg_temp.u('c'))), 'true', 'she cuts him off');
  PERFORM pg_temp.want(pg_temp.send('c', 'd') || pg_temp.send('d', 'c'), 'refusedrefused', 'and nothing passes');
  PERFORM pg_temp.want(pg_temp.say('c', 'SELECT count(*)::text FROM dm_cut_offs') || pg_temp.say('a', 'SELECT count(*)::text FROM dm_cut_offs') || pg_temp.say('d', 'SELECT count(*)::text FROM dm_cut_offs'), '001', 'and it is hers alone to see');
  PERFORM pg_temp.say('c', format('SELECT public.cut_off(%L, false)::text', pg_temp.u('d')));
  PERFORM pg_temp.want(pg_temp.send('c', 'd'), 'refused', 'he cannot undo it');
  PERFORM pg_temp.say('d', format('SELECT public.cut_off(%L, true)::text', pg_temp.u('a')));
  PERFORM pg_temp.want(pg_temp.send('a', 'd'), 'refused', 'a leader can be cut off too');
  PERFORM pg_temp.say('d', format('SELECT public.cut_off(%L, false)::text', pg_temp.u('c')));
  PERFORM pg_temp.want(pg_temp.send('c', 'd'), 'sent', 'she can');
  -- The list is the gate, name for name.
  PERFORM pg_temp.want(pg_temp.say('d', 'SELECT bool_and(public.users_can_dm(instance_id, user_id))::text || count(*) FROM public.list_dm_contacts()'), 'true2', 'the list offers exactly who can be written to');
  RAISE NOTICE 'WITH GRACE SMOKE: PASS';
END $$;
ROLLBACK;
