-- 0455 SMOKE — whoever runs a space sees how it is used, by everyone in it. Rolls back. PASS prints 'APP USE SMOKE: PASS'.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0455')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', m, 'x', '{}', now(), now()
  FROM (VALUES ('a', 'platform0455@test.local'), ('b', 'landlord0455@test.local'), ('1', 'manager0455@test.local'), ('2', 'tenant0455@test.local'), ('3', 'far0455@test.local'), ('4', 'gone0455@test.local')) v(k, m);
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('f'), 'poe-family', 'Family', 'family') ON CONFLICT (slug) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('e'), 'practice-0455', 'Practice', 'business'), (pg_temp.u('d'), 'elsewhere-0455', 'Elsewhere', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT id, pg_temp.u('a'), 'owner', 'Owner' FROM instances WHERE slug = 'poe-family';
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('e'), pg_temp.u('b'), 'owner', 'Landlord'), (pg_temp.u('d'), pg_temp.u('3'), 'owner', 'Far');
INSERT INTO property_access_invites (instance_id, email, role_label, scope_ref, capabilities, claimed_by, claimed_at, revoked) VALUES
  (pg_temp.u('e'), 'manager0455@test.local', 'manager', '*', ARRAY['message.tenant'], pg_temp.u('1'), now(), false), (pg_temp.u('e'), 'gone0455@test.local', 'manager', '*', ARRAY['message.tenant'], pg_temp.u('4'), now(), true);
INSERT INTO rental_tenancies (instance_id, rental_ref, tenant_name, status, tenant_user_id) VALUES (pg_temp.u('e'), 'r-0455', 'Tess', 'active', pg_temp.u('2'));
INSERT INTO usage_events (owner, kind, name, at, door) VALUES
  (pg_temp.u('1'), 'view', 'properties/board', now() - interval '3 days', 'properties'), (pg_temp.u('1'), 'view', 'properties/board', now(), 'properties'), (pg_temp.u('1'), 'view', 'properties/rent', now(), 'properties'),
  (pg_temp.u('1'), 'trouble', 'properties/rent', now(), 'properties'), (pg_temp.u('1'), 'lesson', 'lesson/living-lessons/ll1-x', now(), 'lovecorner'),
  (pg_temp.u('2'), 'view', 'properties/work', now(), 'properties'), (pg_temp.u('2'), 'view', 'session-notes', now(), 'tlc'), (pg_temp.u('4'), 'view', 'church', now(), 'lovecorner');
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'APP USE SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.use_(k text, who text) RETURNS text LANGUAGE sql AS $$
  SELECT pg_temp.as_(k, format('SELECT coalesce(string_agg(name || views, '','' ORDER BY name), ''nothing'') FROM public.user_usage_metrics(%L)', pg_temp.u(who))) $$;
CREATE OR REPLACE FUNCTION pg_temp.group_(want_role text, what text) RETURNS text LANGUAGE sql AS $$
  SELECT pg_temp.as_('a', format('SELECT (SELECT coalesce(string_agg((x ->> ''name'') || (x ->> ''n''), '','' ORDER BY x ->> ''name''), ''none'') FROM jsonb_array_elements(g -> %L) x) FROM jsonb_array_elements(public.admin_app_pattern(''properties'', 30) -> ''groups'') g WHERE g ->> ''role'' = %L', what, want_role)) $$;
DO $$
BEGIN
  PERFORM pg_temp.want(pg_temp.use_('b', '1'), 'properties/board2,properties/rent1', 'a landlord sees a manager who came in by an invitation');
  PERFORM pg_temp.want(pg_temp.use_('b', '2'), 'properties/work1', 'and a tenant; never what they opened in the therapy app');
  PERFORM pg_temp.want(pg_temp.use_('2', '2'), 'properties/work1,session-notes1', 'a person sees all of their own');
  PERFORM pg_temp.want(pg_temp.use_('a', '4'), 'church1', 'the owner of the platform sees everybody');
  PERFORM pg_temp.want(pg_temp.use_('b', '4'), 'refused', 'an invitation taken away gives a landlord nothing');
  PERFORM pg_temp.want(pg_temp.use_('3', '1'), 'refused', 'the owner of another space sees nothing');
  PERFORM pg_temp.want(pg_temp.use_('1', '2'), 'refused', 'nor does a manager');
  PERFORM pg_temp.want(pg_temp.as_('b', format('SELECT (r ->> ''total'') || '' '' || (r -> ''visits'' -> 0 ->> ''name'') || '' '' || ((r -> ''visits'' -> 0 ->> ''at'') > (r -> ''visits'' -> 1 ->> ''at''))::text FROM public.user_visits(%L, ''properties/board'') r', pg_temp.u('1'))), '2 properties/board true', 'the visits behind a count, newest first');
  PERFORM pg_temp.want(pg_temp.as_('b', format('SELECT (r ->> ''total'') || '' '' || jsonb_array_length(r -> ''visits'') FROM public.user_visits(%L, NULL, 30, 2) r', pg_temp.u('1'))), '4 2', 'everything they opened, the lesson too, and how many there are when only some are shown');
  PERFORM pg_temp.want(pg_temp.as_('3', format('SELECT public.user_visits(%L)::text', pg_temp.u('1'))), 'refused', 'and not to a stranger');
  PERFORM pg_temp.want(pg_temp.group_('manager', 'opened'), 'properties/board2,properties/rent1', 'what managers open');
  PERFORM pg_temp.want(pg_temp.group_('manager', 'trouble'), 'properties/rent1', 'and where it broke for them');
  PERFORM pg_temp.want(pg_temp.group_('tenant', 'opened'), 'properties/work1', 'what tenants open');
  PERFORM pg_temp.want(pg_temp.as_('a', 'SELECT (SELECT string_agg(g ->> ''opened'', '''') FROM jsonb_array_elements(public.admin_app_pattern(''tlc'', 30) -> ''groups'') g)'), '[]', 'the therapy app says that they came and not what they opened');
  PERFORM pg_temp.want(pg_temp.as_('b', 'SELECT public.admin_app_pattern(''properties'')::text'), 'refused', 'the whole app is read by the owner of the platform');
  UPDATE auth.users SET raw_user_meta_data = '{"signup_door": "lovecorner"}' WHERE id = pg_temp.u('1');
  UPDATE auth.users SET created_at = '2026-07-05' WHERE id = pg_temp.u('3');
  UPDATE auth.users SET created_at = '2026-08-20' WHERE id = pg_temp.u('b');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT string_agg((r -> k ->> ''signed_up_in'') || '' '' || (r -> k ->> ''signed_up_how''), '', '' ORDER BY k) FROM public.admin_signed_up_in() r, unnest(ARRAY[%L, %L, %L]) k', pg_temp.u('1'), pg_temp.u('3'), pg_temp.u('4'))),
    'lovecorner said, poetech only app, lovecorner first visit', 'which app each one signed up in, and how we know');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT coalesce(public.admin_signed_up_in() -> %L ->> ''signed_up_in'', ''not known'')', pg_temp.u('b'))), 'not known', 'and never a guess');
  PERFORM pg_temp.want(pg_temp.as_('b', 'SELECT public.admin_signed_up_in()::text'), 'refused', 'read by the owner of the platform');
  RAISE NOTICE 'APP USE SMOKE: PASS';
END $$;
ROLLBACK;
