-- 0432 SMOKE — an owner edits a person from any list. Rolls back. PASS prints 'EDIT ANYWHERE SMOKE: PASS'.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0432')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', m, extensions.crypt(p, extensions.gen_salt('bf', 4)), '{}', now(), now()
  FROM (VALUES ('a', 'owner0432@test.local', 'owner-password'), ('1', 'amos0432@test.local', 'amos-password'), ('2', '15550100432@phone.poetech.us', '135790'), ('3', 'far0432@test.local', 'far-password')) v(k, m, p);
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('f'), 'poe-family', 'Family', 'family') ON CONFLICT (slug) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('e'), 'practice-0432', 'Practice', 'business'), (pg_temp.u('d'), 'elsewhere-0432', 'Elsewhere', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT id, pg_temp.u('a'), 'owner', 'Owner' FROM instances WHERE slug = 'poe-family';
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('e'), pg_temp.u('a'), 'owner', 'Owner'), (pg_temp.u('d'), pg_temp.u('3'), 'owner', 'Far');
INSERT INTO property_access_invites (id, instance_id, email, role_label, scope_ref, capabilities) VALUES
  (pg_temp.u('b'), pg_temp.u('e'), 'amos0432@test.local', 'field_worker', '*', ARRAY['docs.add']), (pg_temp.u('c'), pg_temp.u('d'), 'amos0432@test.local', 'field_worker', '*', ARRAY['docs.add']);
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'EDIT ANYWHERE SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.put(k text, who text, f text, l text, ph text, em text) RETURNS text LANGUAGE sql AS $$
  SELECT pg_temp.as_(k, format('SELECT coalesce(r ->> ''reason'', ''saved'') FROM public.admin_write_person(%L, %L, %L, %L, %L) r', pg_temp.u(who), f, l, ph, em)) $$;
DO $$
BEGIN
  PERFORM pg_temp.want(pg_temp.put('3', '1', 'X', 'Y', NULL, NULL), 'refused', 'the owner of another space edits nobody');
  PERFORM pg_temp.want(pg_temp.put('1', '1', 'X', 'Y', NULL, NULL), 'refused', 'nor does a person by this road');
  PERFORM pg_temp.want(pg_temp.put('a', '1', 'Amos', 'Reed', '555-010-1432', NULL), 'saved', 'name and number');
  PERFORM pg_temp.want((SELECT first_name || ' ' || last_name || ', ' || display_name FROM profiles WHERE user_id = pg_temp.u('1')), 'Amos Reed, Amos Reed', 'the name is his everywhere');
  PERFORM pg_temp.want((SELECT display_name || ' ' || invited_phone FROM property_access_invites WHERE id = pg_temp.u('b')), 'Amos Reed 15550101432', 'and on the rental');
  PERFORM pg_temp.want((SELECT coalesce(invited_phone, 'none') FROM property_access_invites WHERE id = pg_temp.u('c')), 'none', 'another landlord''s list is not touched');
  PERFORM pg_temp.want(either_way_sign_in_check('15550101432', 'amos-password', 'x') ->> 'user_id', pg_temp.u('1')::text, 'the number opens his account');
  PERFORM pg_temp.want(pg_temp.put('a', '1', NULL, NULL, '5550102432', NULL), 'saved', 'the number alone');
  PERFORM pg_temp.want((SELECT string_agg(phone, ',') FROM account_phones WHERE user_id = pg_temp.u('1')), '15550102432', 'the wrong one lets go');
  PERFORM pg_temp.want((SELECT first_name FROM profiles WHERE user_id = pg_temp.u('1')), 'Amos', 'and his name is left as it is');
  PERFORM pg_temp.want(pg_temp.put('a', '1', NULL, NULL, '5550100432', NULL), 'two-accounts', 'a number that is somebody''s is said');
  PERFORM pg_temp.want(pg_temp.put('a', '1', NULL, NULL, NULL, ''), 'only-way', 'his way in is not emptied');
  PERFORM pg_temp.want(pg_temp.put('a', '1', '555', '1234', NULL, NULL), 'bad-name', 'a number is not a name');
  PERFORM pg_temp.want(pg_temp.put('a', '2', 'Ruth', 'Cole', NULL, 'ruth0432@test.local'), 'saved', 'an email beside a phone account');
  PERFORM pg_temp.want((SELECT raw_user_meta_data ->> 'contact_email' FROM auth.users WHERE id = pg_temp.u('2')), 'ruth0432@test.local', 'is kept');
  PERFORM pg_temp.want((SELECT email FROM auth.users WHERE id = pg_temp.u('2')), '15550100432@phone.poetech.us', 'and how she signs in is hers');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT string_agg(role_label || '' '' || place, '', '') FROM public.persons_rental_places(%L)', pg_temp.u('1'))), 'field_worker Every rental', 'his place in our rentals');
  PERFORM pg_temp.want(pg_temp.as_('1', format('SELECT count(*)::text FROM public.persons_rental_places(%L)', pg_temp.u('1'))), '0', 'read by owners');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT public.person_as_written(%L)::text', pg_temp.u('2'))), '{"name": "Ruth Cole", "email": "ruth0432@test.local", "phones": ["5550100432"]}', 'the form reads her as she is');
  PERFORM pg_temp.want(pg_temp.as_('1', format('SELECT public.person_as_written(%L)::text', pg_temp.u('2'))), 'refused', 'and nobody else reads it');
  -- Who, when, which app, and what.
  INSERT INTO usage_events (owner, kind, name, at, door) VALUES (pg_temp.u('1'), 'view', 'work', now() - interval '2 days', 'properties'), (pg_temp.u('1'), 'view', 'work', now(), 'properties'),
    (pg_temp.u('1'), 'view', 'rent', now() - interval '60 days', 'properties'), (pg_temp.u('1'), 'view', 'session-notes', now(), 'tlc'), (pg_temp.u('1'), 'view', 'old', now() - interval '300 days', NULL);
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT string_agg((p ->> ''door'') || '' '' || (p ->> ''name'') || '' '' || (p ->> ''opens'') || '' '' || (p ->> ''days'') || '' '' || coalesce((SELECT string_agg((s ->> ''name'') || (s ->> ''n''), '','') FROM jsonb_array_elements(p -> ''screens'') s), ''none''), ''; '' ORDER BY p ->> ''door'') FROM jsonb_array_elements(public.admin_app_use(30) -> ''people'') p WHERE p ->> ''user_id'' = %L', pg_temp.u('1'))),
    'properties Amos Reed 2 2 work2; tlc Amos Reed 1 1 none', 'each app with what was opened, and never what was opened in the therapy app');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT ((public.admin_where_and_since() -> %L ->> ''since'')::timestamptz < now() - interval ''299 days'')::text', pg_temp.u('1'))), 'true', 'since the first thing on record, not since this sign-in was made');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT public.admin_where_and_since() -> %L -> ''places'' -> 0 ->> ''name''', pg_temp.u('3'))), 'Elsewhere', 'and the place a person holds, by its name');
  PERFORM pg_temp.want(pg_temp.as_('3', 'SELECT public.admin_app_use(30)::text'), 'refused', 'nobody else reads who used what');
  PERFORM pg_temp.want(pg_temp.as_('3', 'SELECT public.admin_where_and_since()::text'), 'refused', 'nor since when');
  RAISE NOTICE 'EDIT ANYWHERE SMOKE: PASS';
END $$;
ROLLBACK;
