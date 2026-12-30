-- 0424 SMOKE — a person on a rental is shown by name (DR-2473). Rolls back. PASS prints 'SHOWN BY NAME SMOKE: PASS'.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0424')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', m, '', now(), now()
  FROM (VALUES ('a', 'owner0424@test.local'), ('b', '15550100424@phone.poetech.us'), ('c', 'rworker740@test.local')) v(k, m);
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('e'), 'rentals-0424', 'Rentals', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('e'), pg_temp.u('a'), 'owner', 'Owner');
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'SHOWN BY NAME SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.name_of(k text) RETURNS text LANGUAGE sql AS $$ SELECT coalesce(display_name, 'none') FROM property_access_invites WHERE id = pg_temp.u(k) $$;
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
DO $$
DECLARE fam uuid; made text;
BEGIN
  INSERT INTO property_access_invites (id, instance_id, email, invited_phone, role_label, scope_ref, capabilities, display_name) VALUES
    (pg_temp.u('1'), pg_temp.u('e'), '15550100424@phone.poetech.us', '5550100424', 'manager', '*', ARRAY['request.manage'], '15550100424@phone.poetech.us'),
    (pg_temp.u('2'), pg_temp.u('e'), 'rworker740@test.local', NULL, 'field_worker', '*', ARRAY['docs.add'], 'rworker740'),
    (pg_temp.u('3'), pg_temp.u('e'), 'marcus@test.local', NULL, 'field_worker', '*', ARRAY['docs.add'], 'Marcus');
  PERFORM pg_temp.want(pg_temp.name_of('1'), 'none', 'a sign-in address is not kept as a name');
  PERFORM pg_temp.want(pg_temp.name_of('2'), 'none', 'nor the front of an address with digits');
  PERFORM pg_temp.want(pg_temp.name_of('3'), 'Marcus', 'a name that matches an address is still a name');
  -- the rows already there when 0424 arrives
  ALTER TABLE property_access_invites DISABLE TRIGGER invited_name_kept;
  UPDATE property_access_invites SET display_name = email WHERE id = pg_temp.u('1');
  ALTER TABLE property_access_invites ENABLE TRIGGER invited_name_kept;
  UPDATE property_access_invites SET display_name = display_name WHERE display_name IS NOT NULL AND NOT coalesce(invited_name_ok(display_name, email), false);
  PERFORM pg_temp.want(pg_temp.name_of('1'), 'none', 'an address already sitting there is cleared');
  INSERT INTO profiles (user_id, display_name) VALUES (pg_temp.u('b'), '(555) 010-0424');
  PERFORM pg_temp.want(pg_temp.as_('b', 'SELECT public.set_my_name(''Ruth'', ''Hill'')::text'), 'true', 'she puts in her own name');
  PERFORM pg_temp.want((SELECT display_name FROM profiles WHERE user_id = pg_temp.u('b')), 'Ruth Hill', 'the number gives way to it');
  PERFORM pg_temp.want(pg_temp.name_of('1'), 'none', 'an owner does not learn a name by inviting an address');
  UPDATE property_access_invites SET claimed_by = pg_temp.u('b'), claimed_at = now() WHERE id = pg_temp.u('1');
  PERFORM pg_temp.want(pg_temp.name_of('1'), 'Ruth Hill', 'she joins and her name is there');
  UPDATE property_access_invites SET claimed_by = pg_temp.u('c'), claimed_at = now() WHERE id = pg_temp.u('2');
  PERFORM pg_temp.as_('c', 'SELECT public.set_my_name(''Reuben'', ''Cole'')::text');
  PERFORM pg_temp.want(pg_temp.name_of('2'), 'Reuben Cole', 'a name put in after joining reaches the rental');
  PERFORM pg_temp.as_('a', format('UPDATE property_access_invites SET display_name = ''Rube Cole'' WHERE id = %L RETURNING display_name', pg_temp.u('2')));
  PERFORM pg_temp.want(pg_temp.name_of('2'), 'Rube Cole', 'an owner writes the name');
  PERFORM pg_temp.as_('c', 'SELECT public.set_my_name(''Reuben'', ''Coleman'')::text');
  PERFORM pg_temp.want(pg_temp.name_of('2'), 'Rube Cole', 'and it is left as the owner wrote it');
  PERFORM pg_temp.want(pg_temp.as_('b', format('WITH x AS (UPDATE property_access_invites SET display_name = ''Not Mine'' WHERE id = %L RETURNING 1) SELECT count(*)::text FROM x', pg_temp.u('2'))), '0', 'a manager renames nobody');
  PERFORM pg_temp.want(pg_temp.as_('b', format('SELECT public.name_they_gave(%L)', pg_temp.u('c'))), 'refused', 'and nobody asks for a name by account');
  -- One person, two accounts: a phone and an email. The rental role was given to the phone; she opens the app with the email.
  INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('f'), 'poe-family', 'Family', 'family') ON CONFLICT (slug) DO NOTHING;
  SELECT id INTO fam FROM instances WHERE slug = 'poe-family';
  INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (fam, pg_temp.u('a'), 'owner', 'Owner');
  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', m, extensions.crypt('111222', extensions.gen_salt('bf', 4)), jsonb_build_object('name', n), now(), now()
    FROM (VALUES ('5', '15550500424@phone.poetech.us', NULL), ('6', 'naomi.reed74@test.local', 'Naomi Reed')) v(k, m, n);
  INSERT INTO property_access_invites (id, instance_id, email, role_label, scope_ref, capabilities, display_name) VALUES
    (pg_temp.u('7'), pg_temp.u('e'), '15550500424@phone.poetech.us', 'manager', '*', ARRAY['request.manage'], '15550500424@phone.poetech.us'),
    (pg_temp.u('8'), pg_temp.u('e'), 'naomi.reed74@test.local', 'field_worker', '*', ARRAY['docs.add'], 'naomi.reed74@test.local');
  PERFORM pg_temp.want(pg_temp.name_of('8'), 'Naomi Reed', 'the name on the account she already has');
  PERFORM pg_temp.want(pg_temp.name_of('7'), 'none', 'her other account never got one');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT (f ->> ''name'') || '' '' || (f ->> ''rental_roles'') FROM (SELECT public.admin_account_facts() -> %L AS f) q', pg_temp.u('6'))),
    'Naomi Reed ["field_worker"]', 'the sign-ups list says who she is and what she does');
  PERFORM pg_temp.want(pg_temp.as_('6', 'SELECT public.admin_account_facts()::text'), 'refused', 'and says it to nobody else');
  PERFORM pg_temp.want(pg_temp.as_('6', format('SELECT public.admin_same_person(%L, %L)::text', pg_temp.u('5'), pg_temp.u('6'))), 'refused', 'nobody else makes accounts one');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT public.admin_same_person(%L, %L) ->> ''reason''', pg_temp.u('a'), pg_temp.u('6'))), 'yours', 'the owner''s own two are joined with a PIN');
  made := pg_temp.as_('a', format('SELECT public.admin_same_person(%L, %L) ->> ''joined''', pg_temp.u('5'), pg_temp.u('6')));
  PERFORM pg_temp.want((made IS NOT NULL)::text, 'true', 'the owner makes them one');
  PERFORM pg_temp.want(pg_temp.name_of('7'), 'Naomi Reed', 'her name reaches the one given to her phone');
  PERFORM pg_temp.want(public.phone_sign_in_check('15550500424', '111222', 'x') ->> 'user_id', pg_temp.u('6')::text, 'her phone and PIN open the one account');
  -- Taken up when the two are made one (0454), or the next time she comes in: either way she holds both.
  PERFORM pg_temp.as_('6', 'SELECT public.claim_property_access() ->> ''claimed''');
  PERFORM pg_temp.want((SELECT count(*)::text FROM property_access_invites WHERE claimed_by = pg_temp.u('6') AND claimed_at >= now()), '2', 'and it holds what both were given');
  PERFORM pg_temp.want(pg_temp.as_('b', format('SELECT public.admin_not_same_person(%L)::text', made)), 'refused', 'nobody else takes it apart');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT public.admin_not_same_person(%L)::text', made)), 'true', 'the owner can take it apart');
  PERFORM pg_temp.want((SELECT email FROM auth.users WHERE id = pg_temp.u('5')), '15550500424@phone.poetech.us', 'and each is as it was');
  RAISE NOTICE 'SHOWN BY NAME SMOKE: PASS';
END $$;
ROLLBACK;
