-- 0431 SMOKE — one inbox: who sees it, since when, and who texted whom. Rolls back. PASS prints 'INBOX SMOKE: PASS'.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0431')::uuid $$;
CREATE OR REPLACE FUNCTION pg_temp.i() RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT pg_temp.u('0') $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', m, '', d::jsonb, now(), now()
  FROM (VALUES ('a', 'owner0431@test.local', '{"name":"Amos Field"}'), ('b', 'mgr0431@test.local', '{"name":"Naomi Reed"}'), ('c', 'new0431@test.local', '{"name":"Ruth Cole"}'),
    ('d', 'work0431@test.local', '{"name":"Caleb Stone"}'), ('e', 'tenant0431@test.local', '{"name":"Dan Rowe"}'), ('9', 'far0431@test.local', '{}')) v(k, m, d);
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.i(), 'inbox-0431', 'Rentals', 'business'), (pg_temp.u('8'), 'far-0431', 'Elsewhere', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.i(), pg_temp.u('a'), 'owner', 'Amos Field'), (pg_temp.u('8'), pg_temp.u('9'), 'owner', 'Far Away');
INSERT INTO rentals (id, instance_id, slug, display_name, created_by, address) VALUES (pg_temp.u('7'), pg_temp.i(), 'one-0431', 'One', pg_temp.u('a'), '1 Practice');
INSERT INTO rental_tenancies (id, instance_id, rental_ref, property_label, tenant_name, tenant_phone, tenant_user_id, status, lease_start, tenant_from)
VALUES (pg_temp.u('6'), pg_temp.i(), 'one-0431', 'One', 'Dan Rowe', '5550100431', pg_temp.u('e'), 'active', current_date - 400, now() - interval '400 days');
INSERT INTO property_access_invites (id, instance_id, email, role_label, scope_ref, capabilities, display_name) VALUES
  (pg_temp.u('1'), pg_temp.i(), 'mgr0431@test.local', 'manager', '*', ARRAY['request.manage', 'message.tenant'], 'Naomi Reed'),
  (pg_temp.u('2'), pg_temp.i(), 'new0431@test.local', 'manager', '*', ARRAY['request.manage', 'message.tenant'], 'Ruth Cole'),
  (pg_temp.u('3'), pg_temp.i(), 'work0431@test.local', 'field_worker', '*', ARRAY['docs.add'], 'Caleb Stone');
INSERT INTO tenant_messages (instance_id, tenancy_id, sender_user_id, from_role, body, sent_at) VALUES
  (pg_temp.i(), pg_temp.u('6'), pg_temp.u('e'), 'tenant', 'long ago', now() - interval '90 days'), (pg_temp.i(), pg_temp.u('6'), pg_temp.u('a'), 'landlord', 'last month', now() - interval '30 days'),
  (pg_temp.i(), pg_temp.u('6'), pg_temp.u('e'), 'tenant', 'today', now());
INSERT INTO property_team_messages (instance_id, audience, sender_user_id, from_role, body, sent_at) VALUES (pg_temp.i(), 'managers', pg_temp.u('a'), 'landlord', 'team long ago', now() - interval '90 days');
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'INBOX SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; WHEN check_violation THEN n := 'not allowed'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.let(k text, person text, how text, f text, t text) RETURNS text LANGUAGE sql AS $$
  SELECT pg_temp.as_(k, format('SELECT coalesce(public.let_them_see(pg_temp.i(), %L, %L, %s, %s)::text, '''')', pg_temp.u(person), how, f, t)) $$;
DO $$
DECLARE read_ text := 'SELECT coalesce(string_agg(body, '', '' ORDER BY sent_at), ''nothing'') FROM (SELECT body, sent_at FROM tenant_messages UNION ALL SELECT body, sent_at FROM property_team_messages) m';
  every_ text := 'long ago, team long ago, last month, today'; r text; one uuid;
BEGIN
  PERFORM pg_temp.as_('b', 'SELECT public.claim_property_access()::text'); PERFORM pg_temp.as_('d', 'SELECT public.claim_property_access()::text');
  UPDATE property_team_messages SET sent_at = now() - interval '89 days';
  -- Nobody chosen for reads as before.
  PERFORM pg_temp.want(pg_temp.as_('b', read_), every_, 'a manager nobody chose for keeps what she has');
  PERFORM pg_temp.want(pg_temp.let('b', 'b', 'all', 'NULL', 'NULL'), 'refused', 'a manager does not choose, not even for herself');
  PERFORM pg_temp.want(pg_temp.let('9', 'b', 'none', 'NULL', 'NULL'), 'refused', 'nor another landlord');
  PERFORM pg_temp.want(pg_temp.let('a', '9', 'all', 'NULL', 'NULL'), 'not allowed', 'nobody from outside is let in');
  -- From a day on, for a season, none, all, and back to usual.
  PERFORM pg_temp.let('a', 'b', 'from', 'now() - interval ''1 hour''', 'NULL');
  PERFORM pg_temp.want(pg_temp.as_('b', read_), 'today', 'only from today');
  PERFORM pg_temp.let('a', 'b', 'season', 'now() - interval ''40 days''', 'now() - interval ''10 days''');
  PERFORM pg_temp.want(pg_temp.as_('b', read_), 'last month', 'only for a season');
  PERFORM pg_temp.want(pg_temp.let('a', 'b', 'season', 'now()', 'NULL'), 'not allowed', 'a season has an end');
  PERFORM pg_temp.let('a', 'b', 'none', 'NULL', 'NULL');
  PERFORM pg_temp.want(pg_temp.as_('b', read_), 'nothing', 'not at all');
  PERFORM pg_temp.as_('a', 'SELECT public.tell_these(pg_temp.i(), ''for Naomi'', ARRAY[pg_temp.u(''b'')])::text');
  PERFORM pg_temp.want(pg_temp.as_('b', read_), 'for Naomi', 'what is sent to her by name she still reads');
  PERFORM pg_temp.want(pg_temp.as_('e', 'SELECT string_agg(body, '', '' ORDER BY sent_at) FROM tenant_messages'), 'long ago, last month, today', 'the tenant keeps their own thread');
  PERFORM pg_temp.want(pg_temp.as_('a', 'SELECT count(*)::text FROM tenant_messages'), '3', 'the owner sees all');
  DELETE FROM property_team_messages WHERE body = 'for Naomi';
  PERFORM pg_temp.let('a', 'b', 'usual', 'NULL', 'NULL');
  PERFORM pg_temp.want(pg_temp.as_('b', read_), every_, 'and back as it was');
  -- Chosen before she comes in.
  PERFORM pg_temp.let('a', '2', 'from', 'now() - interval ''1 hour''', 'NULL');
  PERFORM pg_temp.as_('c', 'SELECT public.claim_property_access()::text');
  PERFORM pg_temp.want(pg_temp.as_('c', read_), 'today', 'the choice made before she came in holds from her first look');
  PERFORM pg_temp.want(pg_temp.as_('b', 'SELECT count(*)::text FROM public.who_sees_the_inbox(pg_temp.i())'), '0', 'only an owner reads who sees what');
  PERFORM pg_temp.want(pg_temp.as_('b', 'SELECT count(*)::text FROM public.property_inbox_access'), 'refused', 'and the table is read by nobody');
  -- Texts. An owner asks Naomi to text the tenant and Caleb.
  PERFORM pg_temp.want(pg_temp.as_('d', 'SELECT public.start_texting(pg_temp.i(), ''x'', ARRAY[pg_temp.u(''6'')], NULL)::text'), 'refused', 'a worker starts no texts to tenants');
  PERFORM pg_temp.want(pg_temp.as_('a', 'SELECT public.start_texting(pg_temp.i(), ''x'', ARRAY[pg_temp.u(''6'')], NULL, pg_temp.u(''d''))::text'), 'not allowed', 'nor is a worker given their numbers');
  r := pg_temp.as_('a', 'SELECT public.start_texting(pg_temp.i(), ''Hi {name}, water is off'', ARRAY[pg_temp.u(''6'')], ARRAY[pg_temp.u(''d'')], pg_temp.u(''b''))::text');
  PERFORM pg_temp.want(pg_temp.as_('b', 'SELECT string_agg(to_name || '': '' || body || coalesce('' '' || phone, '''') || '' '' || mine, ''; '' ORDER BY to_name) FROM public.texts_and_who_sent_them(pg_temp.i())'),
    'Caleb Stone: Hi {name}, water is off true; Dan Rowe: Hi Dan, water is off 5550100431 true', 'she has the list, each with their own words');
  PERFORM pg_temp.want(pg_temp.as_('d', 'SELECT count(*)::text FROM public.texts_and_who_sent_them(pg_temp.i())'), '0', 'the worker has no such list');
  PERFORM pg_temp.want(pg_temp.as_('d', 'SELECT count(*)::text FROM property_texts'), '0', 'nor by the table');
  PERFORM pg_temp.want(pg_temp.as_('e', 'SELECT count(*)::text FROM property_texts'), '0', 'nor the tenant');
  SELECT id INTO one FROM property_texts WHERE tenancy_id IS NOT NULL;
  PERFORM pg_temp.want(pg_temp.as_('c', format('SELECT public.it_was_texted(%L)::text', one)), 'refused', 'another manager does not say it went');
  PERFORM pg_temp.as_('b', format('SELECT public.it_was_texted(%L)::text', one));
  PERFORM pg_temp.want(pg_temp.as_('a', 'SELECT string_agg(to_name || '' by '' || texted_name || coalesce('' '' || phone, ''''), ''; '') FROM public.texts_and_who_sent_them(pg_temp.i()) WHERE texted_at IS NOT NULL'), 'Dan Rowe by Naomi Reed', 'the owner sees who texted whom, and the number is put away');
  PERFORM pg_temp.as_('b', format('SELECT public.it_was_texted(%L, false)::text', one));
  PERFORM pg_temp.want((SELECT count(*)::text FROM property_texts WHERE texted_at IS NOT NULL), '0', 'said by mistake, it is taken back');
  PERFORM pg_temp.want(pg_temp.as_('b', 'WITH x AS (DELETE FROM property_texts RETURNING 1) SELECT count(*)::text FROM x'), 'refused', 'nobody deletes the record');
  RAISE NOTICE 'INBOX SMOKE: PASS';
END $$;
ROLLBACK;
