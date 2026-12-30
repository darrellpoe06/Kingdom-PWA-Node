-- 0427 SMOKE — an account holds more than one email. Rolls back. PASS prints 'TWO EMAILS SMOKE: PASS'.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0426')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', m, extensions.crypt(p, extensions.gen_salt('bf', 4)), '{}', now() - (d || ' days')::interval, now()
  FROM (VALUES ('a', 'owner0426@test.local', 'owner-password', 90), ('1', 'home0426@test.local', 'home-password', 60), ('2', 'work0426@test.local', 'work-password', 30), ('3', '15550100426@phone.poetech.us', '135790', 10), ('4', 'else0426@test.local', 'else-password', 5)) v(k, m, p, d);
INSERT INTO auth.identities (id, user_id, provider, provider_id, identity_data, updated_at)
SELECT gen_random_uuid(), u.id, 'email', u.id::text, jsonb_build_object('sub', u.id, 'email', u.email), now() FROM auth.users u WHERE u.email LIKE '%0426@%';
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('f'), 'poe-family', 'Family', 'family') ON CONFLICT (slug) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('e'), 'practice-0426', 'Practice', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT id, pg_temp.u('a'), 'owner', 'Owner' FROM instances WHERE slug = 'poe-family';
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('e'), pg_temp.u('2'), 'admin', 'Lydia');
INSERT INTO property_access_invites (instance_id, email, role_label, scope_ref, capabilities, display_name) VALUES (pg_temp.u('e'), 'work0426@test.local', 'field_worker', '*', ARRAY['docs.add'], 'Lydia');
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'TWO EMAILS SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.opens(who text, secret text) RETURNS text LANGUAGE sql AS $$ SELECT coalesce(either_way_sign_in_check(who, secret, 'here0426') ->> 'user_id', 'no') $$;
DO $$
DECLARE made text; before_ jsonb := (SELECT jsonb_object_agg(id, email || encrypted_password) FROM auth.users WHERE email LIKE '%0426@%');
BEGIN
  made := pg_temp.as_('a', format('SELECT public.admin_same_person(%L, %L) ->> ''joined''', pg_temp.u('2'), pg_temp.u('1')));
  PERFORM pg_temp.want((made IS NOT NULL)::text, 'true', 'two emails are made one');
  PERFORM pg_temp.want((SELECT email FROM auth.users WHERE id = pg_temp.u('1')), 'home0426@test.local', 'the older email stays first');
  PERFORM pg_temp.want(pg_temp.opens('work0426@test.local', 'work-password'), pg_temp.u('1')::text, 'the other email opens it with its own password');
  PERFORM pg_temp.want(pg_temp.opens('work0426@test.local', 'home-password'), 'no', 'and not with a password that is not its own');
  PERFORM pg_temp.want((SELECT role FROM instance_members WHERE instance_id = pg_temp.u('e') AND user_id = pg_temp.u('1')), 'admin', 'the place she had by the other email is hers');
  -- Taken up when the two are made one (0454), or the next time she comes in: either way it is hers.
  PERFORM pg_temp.as_('1', 'SELECT public.claim_property_access() ->> ''claimed''');
  PERFORM pg_temp.want((SELECT count(*)::text FROM property_access_invites WHERE claimed_by = pg_temp.u('1') AND claimed_at >= now()), '1', 'an invitation sent to the other email finds her');
  PERFORM pg_temp.want(pg_temp.as_('1', 'SELECT public.my_ways_in() ->> ''emails'''), '["work0426@test.local"]', 'and she sees it in My profile');
  PERFORM pg_temp.want(account_add_phone(pg_temp.u('1'), '15550100426', '135790', 'x') ->> 'joined' IS NOT NULL || '', 'true', 'her phone joins too');
  PERFORM pg_temp.want(pg_temp.opens('work0426@test.local', '135790'), pg_temp.u('1')::text, 'one PIN opens it by any of the three');
  PERFORM pg_temp.want(pg_temp.opens('15550100426', 'work-password'), pg_temp.u('1')::text, 'and either password by the phone');
  BEGIN
    INSERT INTO auth.users (instance_id, id, aud, role, email, created_at, updated_at) VALUES ('00000000-0000-0000-0000-000000000000', pg_temp.u('9'), 'authenticated', 'authenticated', 'work0426@test.local', now(), now());
    RAISE EXCEPTION 'TWO EMAILS SMOKE FAIL: a second account was made for an email that has one';
  EXCEPTION WHEN unique_violation THEN NULL; END;
  PERFORM pg_temp.want(account_add_email(pg_temp.u('4'), 'work0426@test.local', 'a-wrong-password', 'x') ->> 'reason', 'email-taken', 'nobody else takes that email');
  PERFORM pg_temp.want(account_add_email(pg_temp.u('4'), 'third0426@test.local', 'third-password', 'x') ->> 'added', 'true', 'anyone may add another of their own');
  PERFORM pg_temp.want(pg_temp.as_('1', 'SELECT count(*)::text FROM public.account_emails'), 'refused', 'the table is read by nobody');
  -- Taken apart, last first, everything is as it was.
  PERFORM account_unjoin((SELECT id FROM account_joins WHERE undone_at IS NULL AND retired = pg_temp.u('3')));
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT public.admin_not_same_person(%L)::text', made)), 'true', 'it can be undone');
  PERFORM pg_temp.want((SELECT jsonb_object_agg(id, email || encrypted_password) FROM auth.users WHERE email LIKE '%0426@%')::text, before_::text, 'every address and password is as it was');
  PERFORM pg_temp.want(pg_temp.opens('work0426@test.local', 'home-password'), 'no', 'and each is its own again');
  RAISE NOTICE 'TWO EMAILS SMOKE: PASS';
END $$;
ROLLBACK;
