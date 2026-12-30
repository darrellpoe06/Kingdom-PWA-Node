-- 0437 SMOKE — a tenant changes how we reach them; what it said before stays. Rolls back. PASS prints 'OWN INFORMATION SMOKE: PASS'.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0437')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', m, '', '{}'::jsonb, now(), now() FROM (VALUES ('a', 'owner0437@test.local'), ('b', 'ruth0437@test.local'), ('c', 'other0437@test.local')) v(k, m);
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('0'), 'home-0437', 'Rentals', 'landlord');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('0'), pg_temp.u('a'), 'owner', 'Amos Field');
INSERT INTO rental_tenancies (id, instance_id, rental_ref, property_label, tenant_name, tenant_phone, tenant_email, tenant_user_id, status) VALUES
  (pg_temp.u('1'), pg_temp.u('0'), 'h1-0437', 'Home 1', 'Ruth Cole', '(555) 010-0437', 'ruth0437@test.local', pg_temp.u('b'), 'active'), (pg_temp.u('2'), pg_temp.u('0'), 'h2-0437', 'Home 2', 'Dan Rowe', '5550100438', NULL, pg_temp.u('c'), 'active');
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'OWN INFORMATION SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; WHEN check_violation THEN n := 'not whole'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
DO $$
DECLARE tell text := 'SELECT public.change_how_to_reach_me(%L, %L, %L)::text'; kept text := 'SELECT coalesce(string_agg(changes::text, '' '' ORDER BY at), ''nothing'') FROM tenancy_details_changes'; h1 uuid := pg_temp.u('1');
BEGIN
  PERFORM pg_temp.want(pg_temp.as_('b', format(tell, h1, '555-010-0499', 'Ruth.New@test.local')), '', 'she changes her cell and email');
  PERFORM pg_temp.want((SELECT tenant_phone || ' ' || tenant_email || ' ' || tenant_name FROM rental_tenancies WHERE id = h1), '5550100499 ruth.new@test.local Ruth Cole', 'the home says the new ones, and the name stands');
  PERFORM pg_temp.want((pg_temp.as_('b', kept) LIKE '%(555) 010-0437%')::text, 'true', 'what it said before is kept');
  PERFORM pg_temp.want(pg_temp.as_('b', format(tell, h1, '', '')), '', 'empty boxes');
  PERFORM pg_temp.want((SELECT tenant_phone FROM rental_tenancies WHERE id = h1), '5550100499', 'take nothing away');
  PERFORM pg_temp.want((SELECT count(*)::text FROM tenancy_details_changes WHERE tenancy_id = h1 AND by_role = 'tenant'), '1', 'the same again writes nothing');
  PERFORM pg_temp.want(pg_temp.as_('b', format(tell, h1, '12345', '')), 'not whole', 'half a number is refused');
  PERFORM pg_temp.want(pg_temp.as_('b', format(tell, h1, '', 'ruth@')), 'not whole', 'half an email is refused');
  PERFORM pg_temp.want(pg_temp.as_('c', format(tell, h1, '5550100000', '')), 'refused', 'another tenant cannot');
  PERFORM pg_temp.want(pg_temp.as_('a', format(tell, h1, '5550100000', '')), 'refused', 'and nobody else tells it for her this way');
  PERFORM pg_temp.want(pg_temp.as_('c', kept || ' WHERE tenancy_id = ' || quote_literal(h1)), 'nothing', 'another tenant reads none of it');
  PERFORM pg_temp.as_('b', format('SELECT public.save_tenancy_details(%L, ''{"pets": "One cat"}'')::text', h1));
  PERFORM pg_temp.want(pg_temp.as_('a', 'SELECT string_agg(body, '' | '' ORDER BY body) FROM property_team_messages WHERE from_role = ''app'''),
    'Ruth Cole at Home 1 updated their information: cell phone, email. | Ruth Cole at Home 1 updated their information: pets.', 'the owners are told what kind, not the words');
  PERFORM pg_temp.want(pg_temp.as_('b', 'SELECT count(*)::text FROM property_team_messages'), '0', 'and a tenant does not read the team''s talk');
  UPDATE rental_tenancies SET status = 'ended' WHERE id = h1;
  PERFORM pg_temp.want(pg_temp.as_('b', format(tell, h1, '5550100001', '')), 'refused', 'once they have left it is history');
  RAISE NOTICE 'OWN INFORMATION SMOKE: PASS';
END $$;
SELECT 'OWN INFORMATION SMOKE: PASS';
ROLLBACK;
