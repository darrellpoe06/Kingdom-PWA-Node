-- 0506 SMOKE: a leader who signs in a new way is shown to the office as somebody already here; the office's no is kept; "I have been here
-- before" joins only with the right PIN or password, and never adds a number nobody has. Made-up people. Rolls back.
\set ON_ERROR_STOP 1
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0506')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', m, CASE WHEN pw = '' THEN '' ELSE extensions.crypt(pw, extensions.gen_salt('bf', 4)) END, jsonb_build_object('name', n), now() - make_interval(days => d), now()
  FROM (VALUES ('a', 'a0506@test.local', 'Office Zeta', '', 200), ('b', '12175550506@phone.poetech.us', 'Bro Quill Zebrano', '246810', 100), ('c', 'c0506@test.local', 'Quill Zebrano', '', 0),
               ('d', 'd0506@test.local', 'Dana Oldmail', 'long-password', 90), ('e', 'e0506@test.local', 'Dana Newmail', '', 0), ('f', 'f0506@test.local', 'Ora Member', '', 50)) v(k, m, n, pw, d);
INSERT INTO instances (id, slug, display_name, instance_type) SELECT pg_temp.u('0'), 'colg', 'The Church', 'church' WHERE NOT EXISTS (SELECT 1 FROM instances WHERE slug = 'colg');
INSERT INTO instances (id, slug, display_name, instance_type) SELECT pg_temp.u('1'), 'poe-family', 'The Family', 'family' WHERE NOT EXISTS (SELECT 1 FROM instances WHERE slug = 'poe-family');
CREATE OR REPLACE FUNCTION pg_temp.ch() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT id FROM instances WHERE slug = 'colg' $$;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.ch(), pg_temp.u('a'), 'admin', 'Office Zeta'), (pg_temp.ch(), pg_temp.u('b'), 'member', 'Bro Quill Zebrano'), (pg_temp.ch(), pg_temp.u('f'), 'member', 'Ora Member');
INSERT INTO ministry_members (instance_id, ministry, user_id, display_name, team_role, job) VALUES (pg_temp.ch(), 'it', pg_temp.u('b'), 'Bro Quill Zebrano', 'Technology', 'leader');
INSERT INTO usage_events (owner, kind, name, door) VALUES (pg_temp.u('c'), 'view', 'home', 'lovecorner');
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'ALREADY HERE SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
DO $$
DECLARE seen text := 'SELECT coalesce(string_agg(name || ''>'' || member_name || '' '' || array_to_string(serves, ''+'') || '' '' || waiting || '' '' || mine_to_join, ''; ''), ''none'') FROM church_already_here() WHERE name ILIKE ''%zebrano''';
  no_ text := format('SELECT church_say_two_people(%L, %L)::text', pg_temp.u('c'), pg_temp.u('b')); r jsonb;
BEGIN
  PERFORM pg_temp.want(pg_temp.as_('a', seen), 'Quill Zebrano>Bro Quill Zebrano it:leader true false', 'the office is told he already leads IT, before he is brought in');
  PERFORM pg_temp.want(pg_temp.as_('f', seen), 'none', 'a member is told nothing');
  PERFORM pg_temp.want(pg_temp.as_('c', seen), 'none', 'nor is the person');
  PERFORM pg_temp.want(pg_temp.as_('f', no_), 'refused', 'a member answers nothing');
  PERFORM pg_temp.want(pg_temp.as_('f', format('SELECT account_been_here(%L, ''12175550506'', ''246810'', '''')::text', pg_temp.u('f'))), 'refused', 'nobody asks the database for a join directly');
  -- Brought in all the same, as happened: both are in the church, and it is still asked, once.
  PERFORM pg_temp.as_('a', format('SELECT answer_newcomer(%L, ''member'')', pg_temp.u('c')));
  PERFORM pg_temp.want(pg_temp.as_('a', seen), 'Quill Zebrano>Bro Quill Zebrano it:leader false false', 'two seats of one name are still asked about, once');
  INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT id, pg_temp.u('a'), 'owner', 'Office Zeta' FROM instances WHERE slug = 'poe-family';
  PERFORM pg_temp.want(pg_temp.as_('a', 'SELECT bool_and(mine_to_join)::text FROM church_already_here() WHERE name ILIKE ''%zebrano'''), 'true', 'the platform''s owner may make them one there');
  PERFORM pg_temp.want(pg_temp.as_('a', no_), 'true', 'or say they are two people');
  PERFORM pg_temp.want(pg_temp.as_('a', seen), 'none', 'and it is not asked again');
  -- The person is asked, once, and told nothing of what was found.
  PERFORM pg_temp.want(pg_temp.as_('c', 'SELECT ask_been_here()::text'), 'true', 'the same full name on an account a PIN opens: asked');
  PERFORM pg_temp.want(pg_temp.as_('b', 'SELECT ask_been_here()::text'), 'false', 'the other one has no PIN or password to prove: not asked');
  PERFORM pg_temp.want(pg_temp.as_('f', 'SELECT ask_been_here()::text'), 'false', 'nobody like her: not asked');
  UPDATE auth.users SET raw_user_meta_data = raw_user_meta_data || '{"contact_email": "d0506@test.local"}' WHERE id = pg_temp.u('e');
  PERFORM pg_temp.want(pg_temp.as_('e', 'SELECT ask_been_here()::text'), 'true', 'the email she gave opens another account: asked');
  UPDATE auth.users SET raw_app_meta_data = '{"providers": ["google"]}' WHERE id = pg_temp.u('f');
  PERFORM pg_temp.want(pg_temp.as_('f', 'SELECT ask_been_here()::text'), 'false', 'Google, weeks ago: not asked');
  UPDATE auth.users SET created_at = now() WHERE id = pg_temp.u('f');
  PERFORM pg_temp.want(pg_temp.as_('f', 'SELECT ask_been_here()::text'), 'true', 'an account Google just made: asked');
  PERFORM pg_temp.want(pg_temp.as_('f', 'SELECT say_been_here(''new'')::text'), 'true', 'she says she is new');
  PERFORM pg_temp.want(pg_temp.as_('f', 'SELECT ask_been_here()::text'), 'false', 'and is not asked again');
  -- The person's own way.
  PERFORM pg_temp.want(account_been_here(pg_temp.u('c'), '12175550506', '111111', 'x') ->> 'reason', 'no-match', 'a wrong PIN joins nothing');
  PERFORM pg_temp.want(account_been_here(pg_temp.u('c'), '12175559999', '246810', 'x') ->> 'reason', 'no-match', 'a number nobody has is not added');
  PERFORM pg_temp.want((SELECT count(*)::text FROM account_phones WHERE user_id = pg_temp.u('c')), '0', 'and nothing stuck');
  r := account_been_here(pg_temp.u('c'), '12175550506', '246810', 'x');
  PERFORM pg_temp.want((r ? 'joined')::text, 'true', 'his own PIN joins them');
  PERFORM pg_temp.want((SELECT user_id::text FROM ministry_members WHERE instance_id = pg_temp.ch() AND display_name = 'Bro Quill Zebrano'), pg_temp.u('c')::text, 'he leads IT on the account he is in');
  PERFORM pg_temp.want(phone_sign_in_check('12175550506', '246810', 'x') ->> 'user_id', pg_temp.u('c')::text, 'and his PIN opens it');
  PERFORM pg_temp.want(account_been_here(pg_temp.u('e'), 'D0506@test.local', 'wrong-password', 'x') ->> 'reason', 'no-match', 'a wrong password joins nothing');
  PERFORM pg_temp.want((account_been_here(pg_temp.u('e'), 'D0506@test.local', 'long-password', 'x') ? 'joined')::text, 'true', 'another email with its password');
END $$;
SELECT '0506 ALREADY HERE SMOKE: PASS';
ROLLBACK;
