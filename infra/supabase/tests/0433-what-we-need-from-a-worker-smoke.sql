-- 0433 SMOKE — what we need from a worker. Rolls back. PASS prints 'WORKER INFO SMOKE: PASS'.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0433')::uuid $$;
CREATE OR REPLACE FUNCTION pg_temp.i() RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT pg_temp.u('0') $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', m, '', d::jsonb, now(), now()
  FROM (VALUES ('a', 'owner0433@test.local', '{"name":"Amos Field"}'), ('b', 'mgr0433@test.local', '{"name":"Naomi Reed"}'), ('c', 'work0433@test.local', '{"name":"Caleb Stone"}'), ('d', 'late0433@test.local', '{"name":"Dan Rowe"}'), ('9', 'far0433@test.local', '{}')) v(k, m, d);
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.i(), 'info-0433', 'Rentals', 'business'), (pg_temp.u('8'), 'far-0433', 'Elsewhere', 'business');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.i(), pg_temp.u('a'), 'owner', 'Amos Field'), (pg_temp.u('8'), pg_temp.u('9'), 'owner', 'Far');
INSERT INTO property_access_invites (id, instance_id, email, role_label, scope_ref, capabilities, display_name) VALUES
  (pg_temp.u('1'), pg_temp.i(), 'mgr0433@test.local', 'manager', '*', ARRAY['request.manage'], 'Naomi Reed'), (pg_temp.u('2'), pg_temp.i(), 'work0433@test.local', 'field_worker', '*', ARRAY['docs.add'], 'Caleb Stone'),
  (pg_temp.u('3'), pg_temp.i(), 'late0433@test.local', 'field_worker', '*', ARRAY['docs.add'], 'Dan Rowe');
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'WORKER INFO SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; WHEN check_violation THEN n := 'not that'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.put(k text, who text, patch text) RETURNS text LANGUAGE sql AS $$ SELECT pg_temp.as_(k, format('SELECT coalesce(public.save_worker_info(pg_temp.i(), %L, %L)::text, '''')', pg_temp.u(who), patch)) $$;
CREATE OR REPLACE FUNCTION pg_temp.reads(k text) RETURNS text LANGUAGE sql AS $$ SELECT pg_temp.as_(k, 'SELECT string_agg(name || '' '' || details::text, ''; '' ORDER BY name) FROM public.worker_info(pg_temp.i())') $$;
DO $$
BEGIN
  PERFORM pg_temp.as_('b', 'SELECT public.claim_property_access()::text'); PERFORM pg_temp.as_('c', 'SELECT public.claim_property_access()::text');
  PERFORM pg_temp.want(pg_temp.put('c', 'c', '{"work":["Plumbing"],"payHow":"zelle","payTo":"217-555-0188","emergencyPhone":"(217) 555-0199"}'), '', 'he writes his own, phone numbers and all');
  PERFORM pg_temp.want(pg_temp.put('b', 'c', '{"days":"Mon"}'), 'refused', 'a manager does not write it for him');
  PERFORM pg_temp.want(pg_temp.put('9', 'c', '{"days":"Mon"}'), 'refused', 'nor another landlord');
  PERFORM pg_temp.want(pg_temp.put('c', 'c', '{"anythingElse":"my social is 123-45-6789"}'), 'not that', 'a Social Security number is refused');
  PERFORM pg_temp.want(pg_temp.put('c', 'c', '{"payTo":"000123456789"}'), 'not that', 'and an account number');
  PERFORM pg_temp.want(pg_temp.put('c', 'c', '{"license":"12-3456789"}'), 'not that', 'and an employer number');
  PERFORM pg_temp.want(pg_temp.put('c', 'c', '{"ssn":"no"}'), 'not that', 'and a box this form does not have');
  PERFORM pg_temp.want(pg_temp.reads('b'), 'Caleb Stone {"work": ["Plumbing"], "emergencyPhone": "(217) 555-0199"}; Dan Rowe {}; Naomi Reed {}', 'a manager sees what a job needs, and not how he is paid');
  PERFORM pg_temp.want(pg_temp.reads('c'), 'Caleb Stone {"work": ["Plumbing"], "payTo": "217-555-0188", "payHow": "zelle", "emergencyPhone": "(217) 555-0199"}', 'he sees his own and nobody else''s');
  PERFORM pg_temp.want(coalesce(pg_temp.reads('9'), 'nothing'), 'nothing', 'another landlord sees nothing');
  PERFORM pg_temp.want(pg_temp.put('c', 'c', '{"mailTo":"1 Practice St, Champaign IL 61820-1234"}'), '', 'an address with its long ZIP code is an address');
  -- An owner fills it in for someone who has not come in, and it is theirs when they do.
  PERFORM pg_temp.want(pg_temp.put('a', '3', '{"work":["Lawn"],"days":"Sat"}'), '', 'an owner writes it for him');
  PERFORM pg_temp.want(pg_temp.put('a', '3', '{"agreedOn":"2026-12-28"}'), 'refused', 'but does not say yes for him');
  PERFORM pg_temp.as_('d', 'SELECT public.claim_property_access()::text');
  PERFORM pg_temp.want(pg_temp.reads('d'), 'Dan Rowe {"days": "Sat", "work": ["Lawn"]}', 'it waited for him');
  PERFORM pg_temp.want(pg_temp.put('d', 'd', '{"agreedOn":"2026-12-28","agreedName":"Dan Rowe","days":""}'), '', 'he says yes, and takes out a day');
  PERFORM pg_temp.want((SELECT (details ? 'days')::text || ' ' || (was -> 0 -> 'was' ->> 'days') FROM worker_details WHERE person = pg_temp.u('d')), 'false Sat', 'what it was is kept');
  PERFORM pg_temp.want(pg_temp.as_('d', 'SELECT count(*)::text FROM public.worker_details'), 'refused', 'the table is read by nobody');
  RAISE NOTICE 'WORKER INFO SMOKE: PASS';
END $$;
ROLLBACK;
