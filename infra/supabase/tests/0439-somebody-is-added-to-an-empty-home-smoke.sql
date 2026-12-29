-- 0439 + 0438 SMOKE — an owner puts a person in an empty home; anybody reads the owner's rules. Rolls back. PASS prints 'EMPTY HOME SMOKE: PASS'.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0439')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', m, '', '{}'::jsonb, now(), now() FROM (VALUES ('a', 'owner0439@test.local'), ('b', 'other0439@test.local')) v(k, m);
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('0'), 'empty-0439', 'Rentals', 'landlord');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('0'), pg_temp.u('a'), 'owner', 'Amos Field');
INSERT INTO rentals (id, instance_id, slug, display_name, created_by, address, monthly_rent) SELECT pg_temp.u(k), pg_temp.u('0'), n || '-0439', n, pg_temp.u('a'), n, 800 FROM (VALUES ('1', 'Bare'), ('2', 'Blank'), ('3', 'Taken')) v(k, n);
INSERT INTO rental_tenancies (instance_id, rental_ref, property_label, tenant_name, status) VALUES (pg_temp.u('0'), 'Blank-0439', 'Blank', NULL, 'pending'), (pg_temp.u('0'), 'Taken-0439', 'Taken', 'Ruth Cole', 'active');
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'EMPTY HOME SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', CASE WHEN k = '' THEN 'anon' ELSE 'authenticated' END, true); PERFORM set_config('request.jwt.claims', CASE WHEN k = '' THEN '{}' ELSE json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text END, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; WHEN check_violation THEN n := 'taken'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
DO $$
DECLARE list text := format('SELECT coalesce(string_agg(home, '','' ORDER BY home), ''none'') FROM empty_homes(%L)', pg_temp.u('0')); go text := 'SELECT (start_a_tenancy(%L, %L) IS NOT NULL)::text'; fam uuid;
BEGIN
  PERFORM pg_temp.want(pg_temp.as_('a', list), 'Bare,Blank', 'the owner sees the empty ones');
  PERFORM pg_temp.want(pg_temp.as_('b', list), 'none', 'nobody else does');
  PERFORM pg_temp.want(pg_temp.as_('b', format(go, pg_temp.u('1'), 'Eve')), 'refused', 'or puts anybody in');
  PERFORM pg_temp.want(pg_temp.as_('a', format(go, pg_temp.u('3'), 'Eve')), 'taken', 'a taken home is refused');
  PERFORM pg_temp.want(pg_temp.as_('a', format(go, pg_temp.u('1'), 'Eve Marsh')), 'true', 'a bare home');
  PERFORM pg_temp.want(pg_temp.as_('a', format(go, pg_temp.u('2'), 'Dan Rowe')), 'true', 'a home with a blank record');
  PERFORM pg_temp.want((SELECT string_agg(property_label || ' ' || tenant_name || ' ' || monthly_rent::int, ', ' ORDER BY property_label) FROM rental_tenancies WHERE instance_id = pg_temp.u('0')), 'Bare Eve Marsh 800, Blank Dan Rowe 0, Taken Ruth Cole 0', 'one record each');
  PERFORM pg_temp.want(pg_temp.as_('a', list), 'none', 'and none are empty now');
  -- 0438: the rules, read with no account, where that table is here.
  IF to_regclass('public.product_forms') IS NULL THEN RAISE NOTICE 'EMPTY HOME SMOKE: PASS'; RETURN; END IF;
  SELECT id INTO fam FROM instances WHERE slug = 'poe-properties';
  IF fam IS NULL THEN fam := pg_temp.u('9'); INSERT INTO instances (id, slug, display_name, instance_type) VALUES (fam, 'poe-properties', 'Poe Properties', 'landlord'); END IF;
  INSERT INTO product_forms (instance_id, product, key, body) VALUES (fam, 'properties', 'rental-criteria', '{"title": "Ours"}'), (fam, 'properties', 'something-else', '{"title": "Private"}'), (pg_temp.u('0'), 'properties', 'fair-housing', '{"title": "Another landlord"}');
  PERFORM pg_temp.want(pg_temp.as_('', 'SELECT (public_rental_rules() #>> ''{rental-criteria,body,title}'') || '' '' || (SELECT count(*) FROM jsonb_object_keys(public_rental_rules()))'), 'Ours 1', 'the edited rules, and only those');
  RAISE NOTICE 'EMPTY HOME SMOKE: PASS';
END $$;
SELECT 'EMPTY HOME SMOKE: PASS';
ROLLBACK;
