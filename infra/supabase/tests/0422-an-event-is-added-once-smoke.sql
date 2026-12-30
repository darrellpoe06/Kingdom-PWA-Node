-- 0422: the same send, tried again, is one event; and who may add is still 0343's answer.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-00000000' || n || '422')::uuid, 'authenticated', 'authenticated', n || '0422@test.local', '', now(), now() FROM unnest(ARRAY['1', '2', '3']) n;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000000422', 'church-0422', 'Test Church', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES
  ('00000000-0000-4000-b000-000000000422', '00000000-0000-4000-a000-000000001422', 'member', 'Choir Lead'),
  ('00000000-0000-4000-b000-000000000422', '00000000-0000-4000-a000-000000002422', 'member', 'A Member'),
  ('00000000-0000-4000-b000-000000000422', '00000000-0000-4000-a000-000000003422', 'admin', 'The Office');
INSERT INTO church_calendar_leads (instance_id, user_id, unit) VALUES ('00000000-0000-4000-b000-000000000422', '00000000-0000-4000-a000-000000001422', 'Choir');
CREATE FUNCTION pg_temp.sends(who text, send text, title text, unit text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE got text;
BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-00000000' || who || '422', 'role', 'authenticated')::text, true);
  PERFORM set_config('role', 'authenticated', true);
  BEGIN
    got := church_calendar_post_once(('00000000-0000-4000-c000-00000000' || send || '422')::uuid, '00000000-0000-4000-b000-000000000422', title, DATE '2027-01-31', NULL, unit, NULL)::text;
  EXCEPTION WHEN insufficient_privilege THEN got := 'no';
  END;
  PERFORM set_config('role', 'postgres', true);
  RETURN got;
END $$;
DO $$
DECLARE a text; n int;
BEGIN
  a := pg_temp.sends('1', '1', 'Choir Night', 'Choir');
  IF a = 'no' THEN RAISE EXCEPTION '0422: the leader could not add their event'; END IF;
  IF pg_temp.sends('1', '1', 'Choir Night', 'Choir') <> a THEN RAISE EXCEPTION '0422: a second try was a second event'; END IF;
  IF pg_temp.sends('1', '2', 'Choir Night Two', 'Choir') = a THEN RAISE EXCEPTION '0422: a new send was taken for the old one'; END IF;
  SELECT count(*) INTO n FROM ministry_ops WHERE instance_id = '00000000-0000-4000-b000-000000000422';
  IF n <> 2 THEN RAISE EXCEPTION '0422: % events, not 2', n; END IF;
  -- The office took it off. A late second try does not bring it back.
  DELETE FROM ministry_ops WHERE id = a::uuid;
  PERFORM pg_temp.sends('1', '1', 'Choir Night', 'Choir');
  IF EXISTS (SELECT 1 FROM ministry_ops WHERE instance_id = '00000000-0000-4000-b000-000000000422' AND title = 'Choir Night') THEN RAISE EXCEPTION '0422: a removed event came back'; END IF;
  IF pg_temp.sends('2', '3', 'Mine', 'Choir') <> 'no' THEN RAISE EXCEPTION '0422: a member added an event'; END IF;
  IF pg_temp.sends('2', '1', 'Choir Night', 'Choir') <> 'no' THEN RAISE EXCEPTION '0422: a member read a send that is not theirs'; END IF;
  IF pg_temp.sends('3', '4', 'Church Dinner', NULL) = 'no' THEN RAISE EXCEPTION '0422: the office could not add'; END IF;
  IF has_table_privilege('authenticated', 'public.church_calendar_sends', 'select') OR has_function_privilege('anon', 'public.church_calendar_post_once(uuid, uuid, text, date, text, text, uuid)', 'execute')
    THEN RAISE EXCEPTION '0422: the sends are open'; END IF;
END $$;
SELECT '0422 ADDED ONCE SMOKE: PASS' AS result;
ROLLBACK;
