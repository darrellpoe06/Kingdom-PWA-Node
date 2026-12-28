-- 0429 SMOKE — an owner writes a person's cell and email. Rolls back. PASS prints 'CELL AND EMAIL SMOKE: PASS'.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0429')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', m, extensions.crypt(p, extensions.gen_salt('bf', 4)), '{}', now(), now()
  FROM (VALUES ('a', 'owner0429@test.local', 'owner-password'), ('1', 'worker0429@test.local', 'worker-password'), ('2', '15550100429@phone.poetech.us', '135790'), ('3', 'manager0429@test.local', 'manager-password'), ('4', 'landlord0429@test.local', 'landlord-password')) v(k, m, p);
INSERT INTO auth.identities (id, user_id, provider, provider_id, identity_data, updated_at)
SELECT gen_random_uuid(), u.id, 'email', u.id::text, jsonb_build_object('sub', u.id, 'email', u.email), now() FROM auth.users u WHERE u.email LIKE '%0429@%';
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('f'), 'poe-family', 'Family', 'family') ON CONFLICT (slug) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('e'), 'practice-0429', 'Practice', 'business'), (pg_temp.u('d'), 'elsewhere-0429', 'Elsewhere', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT id, pg_temp.u('a'), 'owner', 'Owner' FROM instances WHERE slug = 'poe-family';
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('e'), pg_temp.u('a'), 'owner', 'Owner'), (pg_temp.u('d'), pg_temp.u('4'), 'owner', 'Another landlord');
INSERT INTO property_access_invites (id, instance_id, email, role_label, scope_ref, capabilities, display_name, claimed_by, claimed_at) VALUES
  (pg_temp.u('b'), pg_temp.u('e'), 'worker0429@test.local', 'field_worker', '*', ARRAY['docs.add'], 'Amos Reed', NULL, NULL),
  (pg_temp.u('c'), pg_temp.u('e'), 'manager0429@test.local', 'manager', '*', ARRAY['request.manage'], 'Joel Reed', pg_temp.u('3'), now()),
  (pg_temp.u('5'), pg_temp.u('d'), 'nobody0429@test.local', 'field_worker', '*', ARRAY['docs.add'], 'Silas Reed', NULL, NULL);
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'CELL AND EMAIL SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.put(k text, row_ text, ph text, em text) RETURNS text LANGUAGE sql AS $$
  SELECT pg_temp.as_(k, format('SELECT coalesce(r ->> ''reason'', ''saved'') FROM public.write_their_contact(ARRAY[%L]::uuid[], %L, %L) r', pg_temp.u(row_), ph, em)) $$;
CREATE OR REPLACE FUNCTION pg_temp.opens(who text, secret text) RETURNS text LANGUAGE sql AS $$ SELECT coalesce(either_way_sign_in_check(who, secret, 'here0429') ->> 'user_id', 'no') $$;
DO $$
BEGIN
  PERFORM pg_temp.want(pg_temp.put('3', 'c', '555-010-1429', NULL), 'refused', 'a manager does not write it, not even on their own row');
  PERFORM pg_temp.want(pg_temp.put('4', 'b', '555-010-1429', NULL), 'refused', 'nor the owner of another house');
  PERFORM pg_temp.want(pg_temp.put('a', 'b', '555-010', NULL), 'bad-phone', 'a number with digits missing');
  -- A worker with an account by email, given a number.
  PERFORM pg_temp.want(pg_temp.put('a', 'b', '(555) 010-1429', NULL), 'saved', 'the owner writes the number');
  PERFORM pg_temp.want((SELECT invited_phone || ' ' || other_email || ' ' || email FROM property_access_invites WHERE id = pg_temp.u('b')), '15550101429 15550101429@phone.poetech.us worker0429@test.local', 'it is beside the email, which stays');
  PERFORM pg_temp.want(pg_temp.opens('15550101429', 'worker-password'), pg_temp.u('1')::text, 'the number opens his account with his own password');
  BEGIN
    INSERT INTO auth.users (instance_id, id, aud, role, email, created_at, updated_at) VALUES ('00000000-0000-0000-0000-000000000000', pg_temp.u('9'), 'authenticated', 'authenticated', '15550101429@phone.poetech.us', now(), now());
    RAISE EXCEPTION 'CELL AND EMAIL SMOKE FAIL: the number made a second account';
  EXCEPTION WHEN unique_violation THEN NULL; END;
  -- A wrong number is corrected, and the wrong one lets go.
  PERFORM pg_temp.want(pg_temp.put('a', 'b', '5550102429', NULL), 'saved', 'corrected');
  PERFORM pg_temp.want((SELECT string_agg(phone, ',') FROM account_phones WHERE user_id = pg_temp.u('1')), '15550102429', 'only the right number is on the account');
  PERFORM pg_temp.want(account_add_phone(pg_temp.u('1'), '15550102429', '246802', 'x') ->> 'added', 'true', 'he sets his own PIN');
  PERFORM pg_temp.want(pg_temp.put('a', 'b', '', NULL), 'saved', 'the owner clears the number');
  PERFORM pg_temp.want((SELECT string_agg(phone, ',') FROM account_phones WHERE user_id = pg_temp.u('1')), '15550102429', 'and a number the person made theirs stays on their account');
  -- A number that opens somebody's account is said, and nothing is written.
  PERFORM pg_temp.want(pg_temp.put('a', 'c', '5550100429', NULL), 'two-accounts', 'the number has an account of its own');
  PERFORM pg_temp.want((SELECT coalesce(invited_phone, 'none') FROM property_access_invites WHERE id = pg_temp.u('c')), 'none', 'nothing was written');
  -- Someone signed in keeps the address they came in by.
  PERFORM pg_temp.want(pg_temp.put('a', 'c', '5550103429', 'joel0429@test.local'), 'saved', 'both at once');
  PERFORM pg_temp.want((SELECT email || ' ' || other_email || ' ' || invited_phone FROM property_access_invites WHERE id = pg_temp.u('c')), 'manager0429@test.local joel0429@test.local 15550103429', 'the way in stays, the new email and number are kept');
  -- An email that was typed wrong before anyone came in.
  PERFORM pg_temp.want(pg_temp.put('a', 'b', NULL, 'amos0429@test.local'), 'saved', 'the email is corrected');
  PERFORM pg_temp.want(pg_temp.put('a', 'b', '5550104429', ''), 'only-way', 'the only way in is not emptied');
  PERFORM pg_temp.want((SELECT coalesce(invited_phone, 'none') FROM property_access_invites WHERE id = pg_temp.u('b')), 'none', 'and nothing beside it was half written');
  -- Another landlord writes their own person's number, and learns nothing about whose account it opens.
  PERFORM pg_temp.want(pg_temp.put('4', '5', '5550100429', NULL), 'saved', 'another landlord writes a number');
  PERFORM pg_temp.want((SELECT user_id::text FROM account_phones WHERE phone = '15550100429'), NULL, 'and no account is touched');
  PERFORM pg_temp.want(pg_temp.as_('2', 'SELECT public.claim_property_access() ->> ''claimed'''), '1', 'the person with that number comes in by it');
  PERFORM pg_temp.want(pg_temp.as_('2', 'SELECT string_agg(display_name, '','') FROM property_access_invites'), 'Silas Reed', 'and reads their own invitation, and nobody else''s');
  RAISE NOTICE 'CELL AND EMAIL SMOKE: PASS';
END $$;
ROLLBACK;
