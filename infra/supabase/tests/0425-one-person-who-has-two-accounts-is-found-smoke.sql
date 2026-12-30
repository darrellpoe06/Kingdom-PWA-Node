-- 0425 SMOKE — one person with two accounts is found, and two people are not (DR-2473). Rolls back. PASS prints 'FOUND SMOKE: PASS'.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0425')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', m, extensions.crypt('111222', extensions.gen_salt('bf', 4)), d::jsonb, now() - (g || ' days')::interval, now()
  FROM (VALUES ('a', 'owner0425@test.local', '{}', 90), ('1', '15550110425@phone.poetech.us', '{}', 8), ('2', 'naomi.reed74@test.local', '{"name":"Naomi Reed"}', 8),
    ('3', '15550120425@phone.poetech.us', '{"name":"Caleb Stone"}', 60), ('4', 'cstone@test.local', '{"name":"Caleb Stone"}', 30),
    ('5', '15550130425@phone.poetech.us', '{"name":"Ruth Hill"}', 20), ('6', 'anna.cole@test.local', '{"name":"Anna Cole"}', 40), ('7', 'other@test.local', '{"name":"Joel West"}', 50)) v(k, m, d, g);
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('f'), 'poe-family', 'Family', 'family') ON CONFLICT (slug) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('e'), 'rentals-0425', 'Rentals', 'business'), (pg_temp.u('d'), 'stranger-0425', 'Other landlord', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT id, pg_temp.u('a'), 'owner', 'Owner' FROM instances WHERE slug IN ('poe-family', 'rentals-0425');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('d'), pg_temp.u('7'), 'owner', 'Joel');
INSERT INTO contacts (owner_id, contact_key, name, phones, emails) VALUES (pg_temp.u('a'), 'n', 'Naomi Reed', ARRAY['(555) 011-0425'], '{}');
-- Ruth and Anna share a home's internet and nothing else. Naomi's two were opened on one phone.
INSERT INTO account_places (user_id, from_hash) VALUES (pg_temp.u('5'), 'home0425'), (pg_temp.u('6'), 'home0425');
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'FOUND SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
DO $$
DECLARE pair text := 'SELECT coalesce((SELECT e ->> ''why'' FROM jsonb_array_elements(public.admin_likely_same()) e WHERE e ->> ''one'' = %L AND e ->> ''two'' = %L), ''no'')';
BEGIN
  PERFORM pg_temp.want(pg_temp.as_('1', 'SELECT public.account_on_this_phone(''a-mark-made-on-this-phone'')::text'), '[]', 'the first account on a phone sees nobody');
  PERFORM pg_temp.want(pg_temp.as_('2', 'SELECT public.account_on_this_phone(''a-mark-made-on-this-phone'')::text'), '[{"ends": "0425", "kind": "phone"}]', 'the second is asked about the first, by its end only');
  PERFORM pg_temp.want(pg_temp.as_('a', format(pair, pg_temp.u('1'), pg_temp.u('2'))), '["name", "mail-name", "phone-in-hand", "days"]', 'Naomi''s two are found, and why');
  PERFORM pg_temp.want(pg_temp.as_('a', format(pair, pg_temp.u('3'), pg_temp.u('4'))), '["name"]', 'the same whole name is enough to ask');
  PERFORM pg_temp.want(pg_temp.as_('a', format(pair, pg_temp.u('5'), pg_temp.u('6'))), 'no', 'one home''s internet does not make two people one');
  PERFORM pg_temp.want(pg_temp.as_('2', 'SELECT public.admin_likely_same()::text'), 'refused', 'nobody else looks across accounts');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT name || '' '' || email FROM public.people_to_place(%L) WHERE user_id = %L', pg_temp.u('e'), pg_temp.u('2'))), 'Naomi Reed naomi.reed74@test.local', 'the owner picks from the people he sees');
  PERFORM pg_temp.want(pg_temp.as_('7', format('SELECT count(*)::text FROM public.people_to_place(%L)', pg_temp.u('d'))), '1', 'another landlord sees only his own');
  PERFORM pg_temp.want(pg_temp.as_('7', format('SELECT count(*)::text FROM public.people_to_place(%L)', pg_temp.u('e'))), '0', 'and nothing of ours');
  INSERT INTO property_access_invites (instance_id, email, other_email, role_label, scope_ref, capabilities, display_name)
  VALUES (pg_temp.u('e'), '15550110425@phone.poetech.us', 'naomi.reed74@test.local', 'manager', '*', ARRAY['request.manage'], 'Naomi Reed');
  PERFORM pg_temp.want(pg_temp.as_('2', 'SELECT public.claim_property_access() ->> ''claimed'''), '1', 'an invitation with both opens by either');
  RAISE NOTICE 'FOUND SMOKE: PASS';
END $$;
ROLLBACK;
