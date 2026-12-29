-- 0440 SMOKE — the first, the latest and all between, whoever changed it. Rolls back. PASS prints 'FIRST AND LATEST SMOKE: PASS'.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0440')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', m, '', '{}'::jsonb, now(), now() FROM (VALUES ('a', 'owner0440@test.local'), ('b', 'ruth0440@test.local'), ('c', 'other0440@test.local')) v(k, m);
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('0'), 'home-0440', 'Rentals', 'landlord');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('0'), pg_temp.u('a'), 'owner', 'Amos Field');
INSERT INTO rental_tenancies (id, instance_id, rental_ref, property_label, tenant_name, tenant_phone, tenant_email, tenant_user_id, status) VALUES
  (pg_temp.u('1'), pg_temp.u('0'), 'h1-0440', 'Home 1', 'Ruth Cole', '(555) 010-0440', 'ruth0440@test.local', pg_temp.u('b'), 'active'), (pg_temp.u('2'), pg_temp.u('0'), 'h2-0440', 'Home 2', 'Dan Rowe', '5550100438', NULL, pg_temp.u('c'), 'active');
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'FIRST AND LATEST SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; WHEN check_violation THEN n := 'not whole'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
DO $$
DECLARE h1 uuid := pg_temp.u('1'); fix text := 'WITH x AS (UPDATE rental_tenancies SET %s WHERE id = %L RETURNING 1) SELECT count(*)::text FROM x';
  story text := 'SELECT string_agg(coalesce(changes #>> ''{%s,now}'', ''-'') || '' '' || by_role, '', '' ORDER BY at, id) FROM tenancy_details_changes WHERE changes ? %L AND tenancy_id = %L';
BEGIN
  PERFORM pg_temp.want(pg_temp.as_('a', format(story, 'cell', 'cell', h1)), '(555) 010-0440 record', 'the first is kept when the home is written');
  PERFORM pg_temp.want(pg_temp.as_('a', format(fix, 'tenant_phone = ''5550100440'', tenant_email = ''RUTH0440@test.local''', h1)), '1', 'the same number and email written another way');
  PERFORM pg_temp.want((SELECT count(*)::text FROM tenancy_details_changes WHERE tenancy_id = h1), '1', 'is not a change');
  UPDATE tenancy_details_changes SET at = now() - interval '2 days' WHERE tenancy_id = h1;
  PERFORM pg_temp.want(pg_temp.as_('a', format(fix, 'tenant_phone = ''5550100441'', tenant_name = ''Ruth Cole Hill''', h1)), '1', 'an owner corrects the cell and the name');
  UPDATE tenancy_details_changes SET at = now() - interval '1 day' WHERE tenancy_id = h1 AND by_role = 'landlord';
  PERFORM pg_temp.want(pg_temp.as_('b', format('SELECT public.change_how_to_reach_me(%L, %L, %L)::text', h1, '5550100442', '')), '', 'and she corrects the cell');
  PERFORM pg_temp.want(pg_temp.as_('a', format(story, 'cell', 'cell', h1)), '(555) 010-0440 record, 5550100441 landlord, 5550100442 tenant', 'all three, in order, with who');
  PERFORM pg_temp.want(pg_temp.as_('a', format(story, 'name', 'name', h1)), 'Ruth Cole record, Ruth Cole Hill landlord', 'both names');
  PERFORM pg_temp.want(pg_temp.as_('a', 'WITH x AS (UPDATE tenancy_details_changes SET changes = ''{}'' RETURNING 1) SELECT count(*)::text FROM x'), 'refused', 'nobody rewrites it');
  PERFORM pg_temp.want(pg_temp.as_('a', 'WITH x AS (DELETE FROM tenancy_details_changes RETURNING 1) SELECT count(*)::text FROM x'), 'refused', 'or takes a line out');
  PERFORM pg_temp.want(pg_temp.as_('c', format(story, 'cell', 'cell', h1)), NULL, 'and another tenant reads none of it');
  RAISE NOTICE 'FIRST AND LATEST SMOKE: PASS';
END $$;
SELECT 'FIRST AND LATEST SMOKE: PASS';
ROLLBACK;
