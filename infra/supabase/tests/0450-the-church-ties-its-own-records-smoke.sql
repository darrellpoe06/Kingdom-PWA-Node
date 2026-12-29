-- 0450 SMOKE: the office is shown a likeness and says yes; nobody ties themselves, and a likeness alone opens nothing. Made-up people. Rolls back.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0450')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '0450@test.local', '', jsonb_build_object('name', n), now() - interval '100 days', now()
  FROM (VALUES ('a', 'Office Zeta'), ('b', 'Bro Quill Zebrano'), ('c', 'Quill Zebrano')) v(k, n);
INSERT INTO instances (id, slug, display_name, instance_type) SELECT pg_temp.u('0'), 'colg', 'The Church', 'church' WHERE NOT EXISTS (SELECT 1 FROM instances WHERE slug = 'colg');
CREATE OR REPLACE FUNCTION pg_temp.ch() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT id FROM instances WHERE slug = 'colg' $$;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.ch(), pg_temp.u('a'), 'admin', 'Office Zeta'), (pg_temp.ch(), pg_temp.u('c'), 'member', 'Quill Zebrano');
INSERT INTO usage_events (owner, kind, name, door) VALUES (pg_temp.u('b'), 'view', 'home', 'lovecorner');
INSERT INTO choir_members (id, instance_id, display_name, section, choir_role) VALUES (pg_temp.u('1'), pg_temp.ch(), 'Quill Zebrano', 'other', 'media');
INSERT INTO ministry_members (id, instance_id, ministry, display_name, team_role) VALUES (pg_temp.u('2'), pg_temp.ch(), 'it', 'Bro. Quill R. Zebrano', 'Technician');
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'SAME NAME SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; WHEN check_violation THEN n := 'not in yet'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
DO $$
DECLARE seen text := format('SELECT coalesce(string_agg(place || '' '' || part, '', '' ORDER BY place), ''none'') FROM church_same_names() WHERE user_id = %L', pg_temp.u('b'));
  tie text := 'SELECT tie_church_record(pg_temp.u(%L), pg_temp.u(%L))';
BEGIN
  PERFORM pg_temp.want(name_likeness('Bro. Quill R. Zebrano') || '|' || name_likeness('QUILL ZEBRANO') || '|' || coalesce(name_likeness('Bishop'), 'nobody'), 'quill zebrano|quill zebrano|nobody', 'a title and a middle letter do not hide a name');
  PERFORM pg_temp.want(pg_temp.as_('a', seen), 'choir media, it Technician', 'the office is shown both lists');
  PERFORM pg_temp.want(pg_temp.as_('b', seen), 'none', 'the person is shown nothing');
  PERFORM pg_temp.want(pg_temp.as_('b', format(tie, 'b', '1')), 'refused', 'and ties nothing by taking a name');
  PERFORM pg_temp.want(pg_temp.as_('c', format(tie, 'c', '1')), 'refused', 'nor does a member');
  PERFORM pg_temp.want(pg_temp.as_('a', format(tie, 'b', '1')), 'not in yet', 'they are brought in first');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT (since < now() - interval ''99 days'')::text FROM church_newcomers_since() WHERE user_id = %L', pg_temp.u('b'))), 'true', 'the day of the account is said');
  PERFORM pg_temp.as_('a', format('SELECT answer_newcomer(%L, ''member'')', pg_temp.u('b')));
  PERFORM pg_temp.want(pg_temp.as_('b', format('SELECT user_in_choir(%L)::text', pg_temp.ch())), 'false', 'a likeness alone opens nothing');
  PERFORM pg_temp.want(pg_temp.as_('a', format(tie, 'b', '1')), 'choir', 'the office says yes');
  PERFORM pg_temp.want(pg_temp.as_('a', format(tie, 'b', '2')), 'it', 'to both');
  PERFORM pg_temp.want(pg_temp.as_('b', format('SELECT user_in_choir(%L)::text', pg_temp.ch())), 'true', 'and the choir list is his');
  PERFORM pg_temp.want(pg_temp.as_('a', format(tie, 'c', '1')), 'refused', 'a record that is somebody''s is offered to nobody else');
  PERFORM pg_temp.want(pg_temp.as_('a', seen), 'none', 'and nothing is left to ask');
END $$;
SELECT 'SAME NAME SMOKE: PASS';
ROLLBACK;
