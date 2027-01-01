-- 0463 SMOKE -- an applicant and us can talk, and nobody else hears it (DR-2578).
-- One transaction, ROLLS BACK. PASS prints 'APPLICANT TALK SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0463')::uuid, 'authenticated', 'authenticated', k || '463@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c', 'd', 'e']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES
  ('00000000-0000-4000-b000-000000010463', 'talk-smoke-463', 'Talk', 'business'), ('00000000-0000-4000-b000-000000020463', 'talk-other-463', 'Other', 'business') ON CONFLICT (id) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES
  ('00000000-0000-4000-b000-000000010463', '00000000-0000-4000-a000-0000000a0463', 'owner', 'The Owner'),
  ('00000000-0000-4000-b000-000000020463', '00000000-0000-4000-a000-0000000c0463', 'owner', 'Another Landlord') ON CONFLICT DO NOTHING;
INSERT INTO delegated_capabilities (instance_id, grantee_user_id, scope_ref, capability, setting, granted_by)
VALUES ('00000000-0000-4000-b000-000000010463', '00000000-0000-4000-a000-0000000b0463', '*', 'application.review', 'allow', '00000000-0000-4000-a000-0000000a0463');
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, property_type, status) VALUES
  ('00000000-0000-4000-c000-0000000a0463', '00000000-0000-4000-b000-000000010463', '00000000-0000-4000-a000-0000000a0463', 'DOOR-463', 'Oak House', '1 Oak', 'single-family', 'vacant');
INSERT INTO rental_applications (id, rental_id, applicant_name, applicant_phone, applicant_email, answers) VALUES
  ('00000000-0000-4000-d000-0000000a0463', '00000000-0000-4000-c000-0000000a0463', 'Ada Sample', '(217) 555-0463', 'Ada@Test.local', '{}'),
  ('00000000-0000-4000-d000-0000000b0463', '00000000-0000-4000-c000-0000000a0463', 'No Way', NULL, NULL, '{}'),
  ('00000000-0000-4000-d000-0000000c0463', '00000000-0000-4000-c000-0000000a0463', 'Signed In', '2175550464', NULL, '{}');
UPDATE rental_applications SET submitted_by = '00000000-0000-4000-a000-0000000d0463' WHERE id = '00000000-0000-4000-d000-0000000c0463';
INSERT INTO application_phones (application_id, endpoint, p256dh, auth) VALUES ('00000000-0000-4000-d000-0000000a0463', 'https://fcm.googleapis.com/x463', 'k', 'a');
DO $$
DECLARE
  o uuid := '00000000-0000-4000-a000-0000000a0463'; m uuid := '00000000-0000-4000-a000-0000000b0463'; x uuid := '00000000-0000-4000-a000-0000000c0463'; s uuid := '00000000-0000-4000-a000-0000000d0463'; z uuid := '00000000-0000-4000-a000-0000000e0463';
  one uuid := '00000000-0000-4000-d000-0000000a0463'; bare uuid := '00000000-0000-4000-d000-0000000b0463'; three uuid := '00000000-0000-4000-d000-0000000c0463';
  j jsonb; n int; who uuid; r record;
BEGIN
  -- With the link and nothing else, or a wrong number: no words, and the same answer as an application that does not exist.
  PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true); PERFORM set_config('role', 'anon', true);
  IF my_application_talk(one) <> '{"who":"no"}' OR my_application_talk(one, '2175550000') <> '{"who":"no"}' OR my_application_talk(gen_random_uuid(), '2175550463') <> '{"who":"no"}' THEN RAISE EXCEPTION 'the link alone opened it'; END IF;
  IF say_on_my_application(one, '', 'x') <> '{"who":"no"}' THEN RAISE EXCEPTION 'somebody wrote without proof'; END IF;
  -- An application with no number and no email cannot be opened with a blank.
  IF my_application_talk(bare, '') <> '{"who":"no"}' OR my_application_talk(bare, ' ') <> '{"who":"no"}' THEN RAISE EXCEPTION 'a blank opened a blank'; END IF;
  -- Their own cell, written any way, or their email.
  IF say_on_my_application(one, '217.555.0463', ' Can I see it Friday? ') ->> 'sent' <> 'true' THEN RAISE EXCEPTION 'the applicant could not write'; END IF;
  j := my_application_talk(one, 'ada@test.local');
  IF j ->> 'who' <> 'yes' OR j -> 'words' -> 0 ->> 'body' <> 'Can I see it Friday?' OR (j -> 'words' -> 0 ->> 'mine')::boolean IS NOT TRUE THEN RAISE EXCEPTION 'read back wrong: %', j; END IF;
  -- Never by the table, never the parts behind it.
  BEGIN PERFORM * FROM application_messages; RAISE EXCEPTION 'a stranger read the table'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM is_the_applicant(one, '2175550463'); RAISE EXCEPTION 'a stranger asked the lock itself'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM answer_applicant(one, 'x'); RAISE EXCEPTION 'a stranger answered as us'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM * FROM application_talk_to_ring(one); RAISE EXCEPTION 'a stranger asked who is rung'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM set_config('role', 'postgres', true);

  -- It rings the owner and the manager who reviews, and nobody else.
  SELECT * INTO r FROM application_talk_to_ring(one);
  IF r.side <> 'applicant' OR NOT (r.user_ids @> ARRAY[o, m]) OR cardinality(r.user_ids) <> 2 THEN RAISE EXCEPTION 'rang the wrong people: %', r; END IF;
  IF EXISTS (SELECT 1 FROM application_answered_for(one)) THEN RAISE EXCEPTION 'rang them for their own words'; END IF;

  -- The owner and the manager read it and answer; another landlord, an applicant and a stranger with an account do not.
  FOREACH who IN ARRAY ARRAY[o, m, x, s, z] LOOP
    PERFORM set_config('request.jwt.claims', json_build_object('sub', who, 'role', 'authenticated')::text, true); PERFORM set_config('role', 'authenticated', true);
    SELECT count(*) INTO n FROM application_messages WHERE application_id = one;
    IF who IN (o, m) THEN
      IF n < 1 THEN RAISE EXCEPTION '% reads %', who, n; END IF;
      PERFORM no_answer_needed(one); PERFORM answer_applicant(one, 'Friday at 4 works.');
      BEGIN UPDATE application_messages SET body = 'x'; RAISE EXCEPTION 'words were written over'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    ELSE
      IF n <> 0 THEN RAISE EXCEPTION '% reads % of somebody else''s words', who, n; END IF;
      BEGIN PERFORM answer_applicant(one, 'x'); RAISE EXCEPTION '% answered as us', who; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
      BEGIN PERFORM no_answer_needed(one); RAISE EXCEPTION '% settled it as us', who; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
      IF my_application_talk(one) ->> 'who' <> 'no' THEN RAISE EXCEPTION '% opened it by signing in', who; END IF;
    END IF;
    PERFORM set_config('role', 'postgres', true);
  END LOOP;
  IF (SELECT string_agg(from_role || ':' || sender_name, ',' ORDER BY sent_at) FROM application_messages WHERE application_id = one) <> 'applicant:Ada Sample,landlord:The Owner,manager:' THEN RAISE EXCEPTION 'who said what is wrong'; END IF;
  IF (SELECT count(*) FROM application_answered_for(one)) <> 1 THEN RAISE EXCEPTION 'their phone is not told'; END IF;

  -- Signed in on the account that sent it: theirs is listed and opens with no number. Nobody else's is.
  PERFORM set_config('request.jwt.claims', json_build_object('sub', s, 'role', 'authenticated')::text, true); PERFORM set_config('role', 'authenticated', true);
  IF (SELECT array_agg(id) FROM my_applications()) <> ARRAY[three] OR my_application_talk(three) ->> 'who' <> 'yes' THEN RAISE EXCEPTION 'their own was not listed'; END IF;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', z, 'role', 'authenticated')::text, true);
  IF EXISTS (SELECT 1 FROM my_applications()) THEN RAISE EXCEPTION 'a stranger was given a list'; END IF;
  PERFORM set_config('role', 'postgres', true);

  -- Declined: they read it, and write only to answer something we said since.
  UPDATE rental_applications SET status = 'declined', decision_reason = 'Chose from everyone who applied', decided_at = now(), moved_at = clock_timestamp() WHERE id = one;
  UPDATE rental_applications SET moved_at = clock_timestamp() WHERE id = one;
  UPDATE application_messages SET sent_at = now() - interval '1 hour' WHERE application_id = one;
  j := my_application_talk(one, '2175550463');
  IF (j ->> 'open')::boolean OR jsonb_array_length(j -> 'words') <> 3 OR j::text LIKE '%Chose from%' THEN RAISE EXCEPTION 'after a no: %', j; END IF;
  BEGIN PERFORM say_on_my_application(one, '2175550463', 'why'); RAISE EXCEPTION 'a closed one was written on'; EXCEPTION WHEN no_data_found THEN NULL; END;
  INSERT INTO application_messages (application_id, from_role, body) VALUES (one, 'landlord', 'Another home is open.');
  IF say_on_my_application(one, '2175550463', 'Yes please') ->> 'sent' <> 'true' THEN RAISE EXCEPTION 'they could not answer us'; END IF;

  -- Ten wrong tries and it rests, even for the right number; the account that sent it is not held up.
  FOR i IN 1..12 LOOP PERFORM my_application_talk(three, '217555' || (1000 + i)); END LOOP;
  IF my_application_talk(three, '2175550464') ->> 'who' <> 'rest' THEN RAISE EXCEPTION 'guessing was not stopped'; END IF;
  -- Deleting the application takes what was said.
  DELETE FROM rental_applications WHERE id = one;
  IF EXISTS (SELECT 1 FROM application_messages WHERE application_id = one) THEN RAISE EXCEPTION 'words stayed after it was deleted'; END IF;
  RAISE NOTICE 'APPLICANT TALK SMOKE: PASS';
END $$;
ROLLBACK;
