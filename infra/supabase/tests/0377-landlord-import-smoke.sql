-- 0377 SMOKE — a landlord brings in their records (DR-2316). Rolls back.
-- PASS prints 'LANDLORD IMPORT SMOKE: PASS'.
-- a a new landlord with nothing, b another landlord.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0377')::uuid $$;
CREATE OR REPLACE FUNCTION pg_temp.i(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-b000-0000000' || k || '0377')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '377@test.local', '', now(), now() FROM unnest(ARRAY['a','b']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) SELECT pg_temp.i(k), 'bring-377-' || k, 'Bring', 'landlord' FROM unnest(ARRAY['a','b']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT pg_temp.i(k), pg_temp.u(k), 'owner', 'Owner' FROM unnest(ARRAY['a','b']) k ON CONFLICT DO NOTHING;
CREATE OR REPLACE FUNCTION pg_temp.say(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege OR check_violation OR raise_exception THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true);
  RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'LANDLORD IMPORT SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.recs() RETURNS jsonb LANGUAGE sql AS $$ SELECT '[
 {"kind":"payment","key":"p1","home":"r-1oak","name":"Ann Lee","on":"2026-03-02","amount":"800","method":"Check"},
 {"kind":"payment","key":"p2","home":"r-1oak","on":"2024-05-01","amount":"700"},
 {"kind":"payment","key":"p3","home":"r-1oak","on":"2026-03-02","amount":"800","name":"Ann Lee"},
 {"kind":"home","key":"r-1oak","home":"r-1oak","address":"1 Oak St","city":"Urbana","state":"IL","name":"1 Oak St","rent":"800"},
 {"kind":"home","key":"r-2elm","home":"r-2elm","address":"2 Elm St","name":"2 Elm St"},
 {"kind":"tenant","key":"t1","home":"r-1oak","name":"Ann Lee","start":"2025-01-01","rent":"800","deposit":"800","phone":"2175550100","more":"Pet: cat"},
 {"kind":"tenant","key":"t0","home":"r-1oak","name":"Bo Past","start":"2023-01-01","end":"2024-12-31","rent":"700","ended":true},
 {"kind":"tenant","key":"t2","home":"r-1oak","name":"Second Person","start":"2025-06-01","rent":"800","line":9},
 {"kind":"repair","key":"r1","home":"r-2elm","title":"Roof patched","on":"2024-08-01"},
 {"kind":"repair","key":"r2","home":"r-nowhere","title":"Lost","on":"2024-08-01","line":11}
]'::jsonb $$;
DO $$
DECLARE
  bring text := 'SELECT (public.import_landlord_records(pg_temp.i(''a''), ''mine.xlsx'', pg_temp.recs()))::text';
  r jsonb; imp uuid;
BEGIN
  PERFORM pg_temp.want(pg_temp.say('b', bring), 'refused', 'another landlord cannot put records in this space');
  r := pg_temp.say('a', bring)::jsonb; imp := (r->>'import')::uuid;
  PERFORM pg_temp.want(r->>'added', '{"home": 2, "repair": 1, "tenant": 2, "payment": 3}', 'homes first, whatever order the file is in');
  PERFORM pg_temp.want(jsonb_array_length(r->'left_out')::text, '2', 'a second tenant in one home and an unknown home are left out, and said');
  PERFORM pg_temp.want((SELECT count(*)::text FROM rent_records WHERE instance_id = pg_temp.i('a') AND paid_on = '2026-03-02'), '2', 'two real payments on one day in one file are two payments');
  PERFORM pg_temp.want((SELECT t.tenant_name FROM rent_records x JOIN rental_tenancies t ON t.id = x.tenancy_id WHERE x.instance_id = pg_temp.i('a') AND x.paid_on = '2024-05-01'), 'Bo Past', 'an old payment belongs to who lived there then');
  PERFORM pg_temp.want((SELECT status FROM rentals WHERE instance_id = pg_temp.i('a') AND slug = 'r-1oak'), 'occupied', 'a home with a tenant is lived in');
  PERFORM pg_temp.want((SELECT status FROM tenant_maintenance_requests WHERE instance_id = pg_temp.i('a')), 'resolved', 'a past repair is not open work');
  PERFORM pg_temp.want((SELECT family_only::text FROM tenancy_notes WHERE instance_id = pg_temp.i('a')), 'true', 'what has no place is kept, for the family alone');
  PERFORM pg_temp.want((SELECT count(*)::text FROM property_access_invites WHERE instance_id = pg_temp.i('a')), '0', 'nobody is invited');
  -- The same file again.
  r := pg_temp.say('a', bring)::jsonb;
  PERFORM pg_temp.want(r->>'added', '{"home": 0, "repair": 0, "tenant": 0, "payment": 0}', 'the same file twice adds nothing');
  PERFORM pg_temp.want(pg_temp.say('b', 'SELECT count(*) FROM record_imports'), '0', 'another landlord does not see the list of files');
  PERFORM pg_temp.want(pg_temp.say('b', format('SELECT public.undo_landlord_import(%L)::text', imp)), 'refused', 'nor take one out');
  -- A line that is wrong files nothing at all.
  PERFORM pg_temp.want(pg_temp.say('a', 'SELECT public.import_landlord_records(pg_temp.i(''a''), ''bad'', ''[{"kind":"home","key":"r-9x","home":"r-9x","address":"9 X","name":"9 X"},{"kind":"payment","key":"pz","home":"r-9x","on":"2026-01-01","amount":"-5"}]'')::text'), 'refused', 'a payment below zero is refused');
  PERFORM pg_temp.want((SELECT count(*)::text FROM rentals WHERE instance_id = pg_temp.i('a')), '2', 'and nothing of that file stays');
  -- Taking it out keeps what somebody has worked on.
  INSERT INTO tenant_messages (instance_id, tenancy_id, sender_user_id, from_role, body) SELECT pg_temp.i('a'), id, pg_temp.u('a'), 'landlord', 'Hello' FROM rental_tenancies WHERE instance_id = pg_temp.i('a') AND tenant_name = 'Ann Lee';
  r := pg_temp.say('a', format('SELECT public.undo_landlord_import(%L)::text', imp))::jsonb;
  PERFORM pg_temp.want(r::text, '{"gone": 6, "kept": 2}', 'the tenant we wrote to and their home stay; the rest goes');
  PERFORM pg_temp.want((SELECT string_agg(slug, ',') FROM rentals WHERE instance_id = pg_temp.i('a')), 'r-1oak', 'the untouched home is gone');
  RAISE NOTICE 'LANDLORD IMPORT SMOKE: PASS';
END $$;
ROLLBACK;
