-- 0435 SMOKE — a tenant writes before they are connected, and an owner connects them. Rolls back. PASS prints 'CONNECTED SMOKE: PASS'.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0435')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', m, '', '{}'::jsonb, now(), now()
  FROM (VALUES ('a', 'owner0435@test.local'), ('b', 'mgr0435@test.local'), ('c', '15550100435@phone.poetech.us'), ('d', 'mate0435@test.local'), ('e', 'far0435@test.local'), ('f', 'stranger0435@test.local')) v(k, m);
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('0'), 'conn-0435', 'Rentals', 'landlord'), (pg_temp.u('8'), 'far-0435', 'Elsewhere', 'landlord');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('0'), pg_temp.u('a'), 'owner', 'Amos Field'), (pg_temp.u('8'), pg_temp.u('e'), 'owner', 'Far Away');
INSERT INTO rentals (id, instance_id, slug, display_name, created_by, address) VALUES (pg_temp.u('7'), pg_temp.u('0'), 'one-0435', 'One', pg_temp.u('a'), '1 Practice');
-- These wait for a sign-in; being connected at once is tried in 0454's own smoke.
DO $$ BEGIN ALTER TABLE rental_tenancies DISABLE TRIGGER home_finds_its_tenant_t; EXCEPTION WHEN undefined_object THEN NULL; END $$;
INSERT INTO rental_tenancies (id, instance_id, rental_ref, property_label, tenant_name, tenant_phone, status, created_at) VALUES (pg_temp.u('6'), pg_temp.u('0'), 'one-0435', 'One', 'Ruth Cole', '(555) 010-0435', 'active', now() - interval '60 days');
INSERT INTO property_access_invites (instance_id, email, role_label, scope_ref, capabilities, display_name, claimed_by, claimed_at) VALUES (pg_temp.u('0'), 'mgr0435@test.local', 'manager', '*', ARRAY['message.tenant'], 'Naomi Reed', pg_temp.u('b'), now());
INSERT INTO tenant_messages (instance_id, tenancy_id, sender_user_id, from_role, body, sent_at) VALUES (pg_temp.u('0'), pg_temp.u('6'), pg_temp.u('a'), 'landlord', 'are you there', now() - interval '1 day');
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'CONNECTED SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; WHEN check_violation THEN n := 'not allowed'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
DO $$
DECLARE ask uuid; mate uuid; i text := quote_literal(pg_temp.u('0')); t text := quote_literal(pg_temp.u('6')); state text;
  thread text := 'SELECT coalesce(string_agg(body, '', '' ORDER BY sent_at), ''nothing'') FROM tenant_messages';
BEGIN
  state := format('SELECT string_agg(state, '','') FROM public.who_is_in(%s)', i);
  PERFORM pg_temp.want(pg_temp.as_('c', thread), 'nothing', 'before: she reads nothing');
  PERFORM pg_temp.want(pg_temp.as_('a', state), 'found', 'the owner is told her account is there');
  PERFORM pg_temp.want(pg_temp.as_('b', state), 'not asked', 'a manager is not told whose account is whose');
  PERFORM pg_temp.want(pg_temp.as_('e', state), NULL, 'another landlord sees none');
  -- She writes. The number on our record finds the right landlord.
  PERFORM pg_temp.want(pg_temp.as_('c', 'SELECT public.write_about_my_home(''hello'')::text'), 'not allowed', 'a name and a home are asked for');
  ask := pg_temp.as_('c', 'SELECT public.write_about_my_home(''the sink drips'', ''Ruth Cole'', ''1 Practice'')::text')::uuid;
  PERFORM pg_temp.want((SELECT instance_id::text FROM home_asks WHERE id = ask), pg_temp.u('0')::text, 'it reached her own landlord');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT public.people_who_wrote(%s) -> 0 ->> ''match''', i)), pg_temp.u('6')::text, 'with the home that carries her number');
  PERFORM pg_temp.want(pg_temp.as_('b', format('SELECT jsonb_array_length(public.people_who_wrote(%s))::text', i)), '1', 'a manager of every home sees it');
  PERFORM pg_temp.want(pg_temp.as_('e', format('SELECT jsonb_array_length(public.people_who_wrote(%s))::text', i)), '0', 'another landlord does not');
  PERFORM pg_temp.want(pg_temp.as_('f', format('SELECT coalesce(public.answer_somebody(%L, ''hi'')::text, '''')', ask)), 'refused', 'a stranger does not answer');
  PERFORM pg_temp.want(pg_temp.as_('c', 'SELECT count(*)::text FROM public.home_asks'), 'refused', 'the table itself is closed');
  PERFORM pg_temp.as_('b', format('SELECT public.answer_somebody(%L, ''we will come today'')::text', ask));
  UPDATE home_ask_words SET sent_at = sent_at + interval '1 second' WHERE from_role = 'manager';
  PERFORM pg_temp.want(pg_temp.as_('c', 'SELECT public.my_home_ask() -> ''words'' -> 1 ->> ''body'''), 'we will come today', 'she reads the answer before she is connected');
  PERFORM pg_temp.want((SELECT string_agg(side || cardinality(user_ids), ',' ORDER BY side) FROM asks_to_ring(ask)), 'answered1,newcomer2', 'her phone and theirs');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT count(*)::text FROM public.asks_to_ring(%L)', ask)), 'refused', 'only the site asks whose phone rings');
  -- Only an owner's yes.
  PERFORM pg_temp.want(pg_temp.as_('c', format('SELECT coalesce(public.connect_to_home(%s, %L)::text, '''')', t, ask)), 'refused', 'she does not connect herself');
  PERFORM pg_temp.want(pg_temp.as_('b', format('SELECT coalesce(public.connect_to_home(%s, %L)::text, '''')', t, ask)), 'refused', 'nor a manager');
  PERFORM pg_temp.want(pg_temp.as_('e', format('SELECT coalesce(public.connect_to_home(%s, %L)::text, '''')', t, ask)), 'refused', 'nor another landlord');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT coalesce(public.connect_to_home(%s, %L)::text, '''')', t, ask)), '', 'the owner does');
  PERFORM pg_temp.want(pg_temp.as_('c', thread), 'are you there, the sink drips, we will come today', 'and all of it is hers, what was sent before too');
  PERFORM pg_temp.want(pg_temp.as_('a', state), 'in', 'she is in');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT (SELECT string_agg(DISTINCT x ->> ''kind'', '', '' ORDER BY x ->> ''kind'') FROM jsonb_array_elements(public.home_story(%s) -> ''steps'') x)', t)), 'account, asked, came in, from them, no ring, written', 'the home tells what happened');
  PERFORM pg_temp.want(pg_temp.as_('b', format('SELECT public.home_story(%s)::text', t)), 'refused', 'to an owner alone');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT (public.home_story(%s)::text LIKE ''%%sink%%'')::text', t)), 'false', 'and never the words');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT coalesce(public.connect_to_home(%s, NULL, ''household'', %L)::text, '''')', t, pg_temp.u('f'))), 'refused', 'a landlord does not pick from everybody''s accounts');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT jsonb_array_length(public.people_who_wrote(%s))::text', i)), '0', 'nobody waits');
  -- Somebody else in the same home, and a person who is not ours.
  mate := (pg_temp.as_('d', 'SELECT public.write_about_my_home(''I live here too'', ''Dan Rowe'', ''1 Practice'')::text'))::uuid;
  UPDATE home_asks SET instance_id = pg_temp.u('0') WHERE id = mate;
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT coalesce(public.connect_to_home(%s, %L)::text, '''')', t, mate)), 'not allowed', 'one tenant is not put over another');
  PERFORM pg_temp.want(pg_temp.as_('a', format('SELECT coalesce(public.connect_to_home(%s, %L, ''household'')::text, '''')', t, mate)), '', 'he joins the household');
  PERFORM pg_temp.want((SELECT tenant_user_id::text FROM rental_tenancies WHERE id = pg_temp.u('6')), pg_temp.u('c')::text, 'and she is still the tenant');
  mate := (pg_temp.as_('f', 'SELECT public.write_about_my_home(''let me in'', ''Nobody'', ''Nowhere'')::text'))::uuid;
  UPDATE home_asks SET instance_id = pg_temp.u('0') WHERE id = mate;
  PERFORM pg_temp.want(pg_temp.as_('b', format('SELECT coalesce(public.not_one_of_ours(%L)::text, '''')', mate)), 'refused', 'a manager does not turn anyone away');
  PERFORM pg_temp.as_('a', format('SELECT public.not_one_of_ours(%L)::text', mate));
  PERFORM pg_temp.want(pg_temp.as_('f', 'SELECT public.my_home_ask() ->> ''state'''), 'no', 'and he is told');
  PERFORM pg_temp.want(pg_temp.as_('f', thread), 'nothing', 'and reads nothing');
  -- Every way to reach her, kept by an owner, and one emptied is emptied.
  PERFORM pg_temp.as_('a', format('SELECT public.save_tenancy_details(%s, ''{"otherPhone":"5550100777","mailingAddress":"PO Box 1","emergencyName":"Naomi"}'')::text', t));
  PERFORM pg_temp.as_('a', format('SELECT public.save_tenancy_details(%s, ''{"emergencyName":""}'')::text', t));
  PERFORM pg_temp.want((SELECT details::text FROM tenancy_details WHERE tenancy_id = pg_temp.u('6')), '{"otherPhone": "5550100777", "mailingAddress": "PO Box 1"}', 'kept, and emptied');
  -- Taken away the usual way.
  PERFORM pg_temp.as_('a', format('WITH x AS (UPDATE property_access_invites SET revoked = true WHERE tenancy_id = %s AND role_label = ''tenant'' RETURNING 1) SELECT count(*)::text FROM x', t));
  PERFORM pg_temp.want(pg_temp.as_('c', thread), 'nothing', 'access taken away takes it away');
  RAISE NOTICE 'CONNECTED SMOKE: PASS';
END $$;
SELECT 'CONNECTED SMOKE: PASS';
ROLLBACK;
