-- 0464 SMOKE -- somebody can ask before they apply, and nobody else hears it (DR-2582).
-- One transaction, ROLLS BACK. PASS prints 'HOME QUESTION SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0464')::uuid, 'authenticated', 'authenticated', k || '464@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c', 'd']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES
  ('00000000-0000-4000-b000-000000010464', 'ask-smoke-464', 'Ask', 'business'), ('00000000-0000-4000-b000-000000020464', 'ask-other-464', 'Other', 'business') ON CONFLICT (id) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES
  ('00000000-0000-4000-b000-000000010464', '00000000-0000-4000-a000-0000000a0464', 'owner', 'The Owner'),
  ('00000000-0000-4000-b000-000000020464', '00000000-0000-4000-a000-0000000c0464', 'owner', 'Another Landlord') ON CONFLICT DO NOTHING;
INSERT INTO delegated_capabilities (instance_id, grantee_user_id, scope_ref, capability, setting, granted_by)
VALUES ('00000000-0000-4000-b000-000000010464', '00000000-0000-4000-a000-0000000b0464', '*', 'application.review', 'allow', '00000000-0000-4000-a000-0000000a0464');
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, property_type, status, listed_at) VALUES
  ('00000000-0000-4000-c000-0000000a0464', '00000000-0000-4000-b000-000000010464', '00000000-0000-4000-a000-0000000a0464', 'DOOR-464', 'Oak House', '1 Oak', 'single-family', 'vacant', now()),
  ('00000000-0000-4000-c000-0000000b0464', '00000000-0000-4000-b000-000000010464', '00000000-0000-4000-a000-0000000a0464', 'DOOR-465', 'Not Listed', '2 Oak', 'single-family', 'vacant', NULL);
DO $$
DECLARE
  o uuid := '00000000-0000-4000-a000-0000000a0464'; m uuid := '00000000-0000-4000-a000-0000000b0464'; x uuid := '00000000-0000-4000-a000-0000000c0464'; z uuid := '00000000-0000-4000-a000-0000000d0464';
  oak uuid := '00000000-0000-4000-c000-0000000a0464'; hid uuid := '00000000-0000-4000-c000-0000000b0464';
  one uuid := '00000000-0000-4000-d000-0000000a0464'; two uuid := '00000000-0000-4000-d000-0000000b0464';
  j jsonb; n int; who uuid; bad text; r record;
BEGIN
  PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true); PERFORM set_config('role', 'anon', true);
  -- A name, a real number, words, and a home that is listed: without each, nothing is kept.
  FOREACH bad IN ARRAY ARRAY['', '555-0464', '1234567890', '217555046', '21755504640'] LOOP
    BEGIN PERFORM ask_about_a_home(gen_random_uuid(), oak, 'Ada Sample', bad, 'Hi'); RAISE EXCEPTION 'took the number %', bad; EXCEPTION WHEN check_violation THEN NULL; END;
  END LOOP;
  BEGIN PERFORM ask_about_a_home(gen_random_uuid(), oak, '  ', '2175550464', 'Hi'); RAISE EXCEPTION 'took no name'; EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN PERFORM ask_about_a_home(gen_random_uuid(), oak, 'Ada', '2175550464', '  '); RAISE EXCEPTION 'took no words'; EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN PERFORM ask_about_a_home(gen_random_uuid(), hid, 'Ada', '2175550464', 'Hi'); RAISE EXCEPTION 'took a home nobody listed'; EXCEPTION WHEN no_data_found THEN NULL; END;
  -- Asked, and pressing Send twice is one.
  FOR n IN 1..2 LOOP
    IF ask_about_a_home(one, oak, 'Ada Sample', '+1 (217) 555-0464', ' Are pets allowed? ') ->> 'sent' <> 'true' THEN RAISE EXCEPTION 'could not ask'; END IF;
  END LOOP;
  -- The link alone, or a wrong number, opens nothing. The right one, written any way, does.
  IF my_question(one) <> '{"who":"no"}' OR my_question(one, '2175550000') <> '{"who":"no"}' OR my_question(gen_random_uuid(), '2175550464') <> '{"who":"no"}' OR say_on_my_question(one, '', 'x') <> '{"who":"no"}' THEN RAISE EXCEPTION 'the link alone opened it'; END IF;
  IF tell_this_phone_of_an_answer(one, '', 'https://fcm.googleapis.com/z464', 'k', 'a') THEN RAISE EXCEPTION 'a stranger''s phone was added'; END IF;
  j := my_question(one, '217.555.0464');
  IF jsonb_array_length(j -> 'words') <> 1 OR j -> 'words' -> 0 ->> 'body' <> 'Are pets allowed?' THEN RAISE EXCEPTION 'read back wrong: %', j; END IF;
  IF NOT tell_this_phone_of_an_answer(one, '2175550464', 'https://fcm.googleapis.com/x464', 'k', 'a') THEN RAISE EXCEPTION 'their phone could not be told'; END IF;
  FOREACH bad IN ARRAY ARRAY['home_questions', 'home_question_messages', 'home_question_tries', 'home_question_phones'] LOOP
    BEGIN EXECUTE 'SELECT 1 FROM ' || bad; RAISE EXCEPTION 'a stranger read %', bad; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  END LOOP;
  FOREACH bad IN ARRAY ARRAY['is_the_asker(''' || one || ''', ''x'')', 'answer_question(''' || one || ''', ''x'')', 'stop_their_questions(''' || one || ''')', 'question_to_ring(''' || one || ''')', 'question_answered_for(''' || one || ''')', 'answers_questions(''' || one || ''')'] LOOP
    BEGIN EXECUTE 'SELECT * FROM ' || bad; RAISE EXCEPTION 'a stranger ran %', bad; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  END LOOP;
  PERFORM set_config('role', 'postgres', true);

  -- It rings the owner and the manager who reviews, and nobody else.
  SELECT * INTO r FROM question_to_ring(one);
  IF r.side <> 'asker' OR NOT (r.user_ids @> ARRAY[o, m]) OR cardinality(r.user_ids) <> 2 THEN RAISE EXCEPTION 'rang the wrong people: %', r; END IF;
  IF EXISTS (SELECT 1 FROM question_answered_for(one)) THEN RAISE EXCEPTION 'rang them for their own words'; END IF;

  FOREACH who IN ARRAY ARRAY[o, m, x, z] LOOP
    PERFORM set_config('request.jwt.claims', json_build_object('sub', who, 'role', 'authenticated')::text, true); PERFORM set_config('role', 'authenticated', true);
    SELECT (SELECT count(*) FROM home_questions WHERE id = one) + (SELECT count(*) FROM home_question_messages WHERE question_id = one) INTO n;
    IF who IN (o, m) THEN
      IF n < 2 THEN RAISE EXCEPTION '% reads %', who, n; END IF;
      PERFORM no_answer_to_question(one); PERFORM answer_question(one, 'One small dog is fine.');
      BEGIN UPDATE home_question_messages SET body = 'x'; RAISE EXCEPTION 'words were written over'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    ELSE
      IF n <> 0 THEN RAISE EXCEPTION '% reads % of somebody else''s', who, n; END IF;
      BEGIN PERFORM answer_question(one, 'x'); RAISE EXCEPTION '% answered as us', who; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
      BEGIN PERFORM no_answer_to_question(one); RAISE EXCEPTION '% settled it as us', who; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
      BEGIN PERFORM stop_their_questions(one); RAISE EXCEPTION '% stopped it as us', who; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
      IF my_question(one) ->> 'who' <> 'no' THEN RAISE EXCEPTION '% opened it by signing in', who; END IF;
    END IF;
    PERFORM set_config('role', 'postgres', true);
  END LOOP;
  IF (SELECT string_agg(from_role || ':' || sender_name, ',' ORDER BY sent_at) FROM home_question_messages WHERE question_id = one) <> 'asker:Ada Sample,landlord:The Owner,manager:' THEN RAISE EXCEPTION 'who said what is wrong'; END IF;
  IF (SELECT count(*) FROM question_answered_for(one)) <> 1 THEN RAISE EXCEPTION 'their phone is not told'; END IF;

  -- The home is taken: they still read and write on what they asked. A new question about it is refused.
  UPDATE rentals SET listed_at = NULL WHERE id = oak;
  IF say_on_my_question(one, '2175550464', 'Thank you') ->> 'sent' <> 'true' THEN RAISE EXCEPTION 'they lost their conversation'; END IF;
  UPDATE rentals SET listed_at = now() WHERE id = oak;

  -- The daily limit: five from one number (one is already asked), sixty for one landlord.
  FOR i IN 1..4 LOOP PERFORM ask_about_a_home(gen_random_uuid(), oak, 'Ada', '2175550464', 'again'); END LOOP;
  BEGIN PERFORM ask_about_a_home(gen_random_uuid(), oak, 'Ada', '2175550464', 'a sixth'); RAISE EXCEPTION 'a sixth in one day'; EXCEPTION WHEN check_violation THEN NULL; END;
  FOR i IN 1..55 LOOP PERFORM ask_about_a_home(CASE WHEN i = 1 THEN two ELSE gen_random_uuid() END, oak, 'Many', '217666' || (1000 + i), 'x'); END LOOP;
  BEGIN PERFORM ask_about_a_home(gen_random_uuid(), oak, 'One More', '2177770000', 'x'); RAISE EXCEPTION 'past sixty in one day'; EXCEPTION WHEN check_violation THEN NULL; END;
  UPDATE home_questions SET created_at = now() - interval '25 hours';
  PERFORM ask_about_a_home(gen_random_uuid(), oak, 'Next Day', '2175550464', 'x');

  -- Stopped: nothing more from that number, nothing rings, and they are let back.
  PERFORM set_config('request.jwt.claims', json_build_object('sub', o, 'role', 'authenticated')::text, true);
  PERFORM stop_their_questions(one);
  BEGIN PERFORM ask_about_a_home(gen_random_uuid(), oak, 'Ada', '2175550464', 'x'); RAISE EXCEPTION 'a stopped number asked'; EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN PERFORM say_on_my_question(one, '2175550464', 'x'); RAISE EXCEPTION 'a stopped number wrote'; EXCEPTION WHEN no_data_found THEN NULL; END;
  IF EXISTS (SELECT 1 FROM question_to_ring(one)) OR (my_question(one, '2175550464') ->> 'open')::boolean THEN RAISE EXCEPTION 'stopped, and still going'; END IF;
  IF EXISTS (SELECT 1 FROM home_questions WHERE id = two AND stopped_at IS NOT NULL) THEN RAISE EXCEPTION 'somebody else was stopped too'; END IF;
  PERFORM stop_their_questions(one, false);
  IF say_on_my_question(one, '2175550464', 'x') ->> 'sent' <> 'true' THEN RAISE EXCEPTION 'not let back'; END IF;

  -- Thirty messages in a day, and ten wrong tries in an hour.
  BEGIN FOR i IN 1..30 LOOP PERFORM say_on_my_question(one, '2175550464', 'x'); END LOOP; RAISE EXCEPTION 'thirty-first was taken'; EXCEPTION WHEN check_violation THEN NULL; END;
  PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true);
  FOR i IN 1..12 LOOP PERFORM my_question(two, '217555' || (1000 + i)); END LOOP;
  IF my_question(two, '2176661001') ->> 'who' <> 'rest' THEN RAISE EXCEPTION 'guessing was not stopped'; END IF;
  RAISE NOTICE 'HOME QUESTION SMOKE: PASS';
END $$;
ROLLBACK;
