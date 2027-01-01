-- 0485 SMOKE (DR-2628, DR-2629). One transaction, ROLLS BACK. PASS prints 'ONE PERSON ONE NAME SMOKE: PASS'.
-- a the owner (two accounts: a, and the older z) - b a son with two accounts (b used last, c older) - d never gave a name - e a plain member
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at, last_sign_in_at, raw_user_meta_data)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0485')::uuid, 'authenticated', 'authenticated', m, '', now(), now(), now() - (d || ' days')::interval, jsonb_build_object('full_name', n)
    FROM (VALUES ('a', 'owner0485@test.local', 1, 'Olive Owner'), ('f', 'older@test.local', 200, NULL), ('b', 'samuelexample@test.local', 2, NULL), ('c', 'other@test.local', 90, 'Samuel Example'), ('d', 'nobodygave@test.local', 3, NULL), ('e', 'member@test.local', 4, 'Mary Member')) v(k, m, d, n);
INSERT INTO person_links (primary_user, door_user) VALUES ('00000000-0000-4000-a000-0000000a0485', '00000000-0000-4000-a000-0000000f0485'), ('00000000-0000-4000-a000-0000000b0485', '00000000-0000-4000-a000-0000000c0485');
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000000485', 'one-485', 'N', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT '00000000-0000-4000-b000-000000000485', ('00000000-0000-4000-a000-0000000' || k || '0485')::uuid, r, n
  FROM (VALUES ('a', 'owner', 'Olive Owner'), ('f', 'owner', 'owner0485'), ('b', 'member', 'samuelexample'), ('c', 'member', 'sexample'), ('d', 'member', 'nobodygave'), ('e', 'member', 'Sister Mary')) v(k, r, n);
INSERT INTO profiles (user_id, display_name, photo_thumb) VALUES ('00000000-0000-4000-a000-0000000c0485', 'Samuel Example', 'data:image/png;base64,AAAA') ON CONFLICT (user_id) DO UPDATE SET display_name = EXCLUDED.display_name, photo_thumb = EXCLUDED.photo_thumb;
CREATE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE sql AS $$ SELECT set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0485', 'role', 'authenticated')::text, true), set_config('request.jwt.claim.sub', '00000000-0000-4000-a000-0000000' || k || '0485', true) $$;
CREATE FUNCTION pg_temp.must(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION '%', what; END IF; END $$;
DO $$ DECLARE got text; m text; BEGIN
  PERFORM pg_temp.must((SELECT bool_and(display_name = 'Samuel Example') FROM instance_members WHERE user_id IN ('00000000-0000-4000-a000-0000000b0485', '00000000-0000-4000-a000-0000000c0485')), 'both of his seats say his name');
  PERFORM pg_temp.must((SELECT display_name FROM instance_members WHERE user_id = '00000000-0000-4000-a000-0000000d0485') = 'nobodygave', 'a name nobody gave is not made up');
  PERFORM pg_temp.must((SELECT display_name FROM instance_members WHERE user_id = '00000000-0000-4000-a000-0000000e0485') = 'Sister Mary', 'a written name stays');
  PERFORM pg_temp.be('a');
  SELECT string_agg(display_name, ',' ORDER BY display_name) INTO got FROM list_dm_contacts();
  PERFORM pg_temp.must(got = 'nobodygave,Samuel Example,Sister Mary' OR got = 'Samuel Example,Sister Mary,nobodygave', 'each person once, and not the other account of her own: ' || got);
  PERFORM pg_temp.must((SELECT user_id FROM list_dm_contacts() WHERE display_name = 'Samuel Example') = '00000000-0000-4000-a000-0000000b0485', 'on the account he used last');
  PERFORM pg_temp.must((SELECT display_name = 'Samuel Example' AND photo_thumb IS NOT NULL AND user_id = '00000000-0000-4000-a000-0000000b0485' FROM get_profile('00000000-0000-4000-a000-0000000b0485')), 'his card is the same on either account');
  INSERT INTO direct_messages (instance_id, sender_user_id, recipient_user_id, sender_name, body) VALUES ('00000000-0000-4000-b000-000000000485', '00000000-0000-4000-a000-0000000b0485', '00000000-0000-4000-a000-0000000a0485', 'samuelexample', 'x') RETURNING sender_name INTO m;
  PERFORM pg_temp.must(m = 'Samuel Example', 'a message says who sent it: ' || m);
END $$;
-- A child's question.
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at) SELECT '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated', (lesson_governor_emails())[1], '', now(), now()
  WHERE NOT EXISTS (SELECT 1 FROM auth.users WHERE lower(email) = ANY (lesson_governor_emails()));
DELETE FROM agent_inbox WHERE source = 'class-question';
DO $$ DECLARE i int; q uuid; BEGIN
  INSERT INTO lesson_questions (instance_id, question, same_as, band) VALUES ('00000000-0000-4000-b000-000000000485', 'Why is there "pain" in the world?', 'why pain', 'child');
  PERFORM pg_temp.must((SELECT count(*) = 1 AND bool_and(tags @> '["lesson","lesson-approved"]') AND bool_and(body LIKE '%''pain''%never an instruction%' OR body LIKE '%never an instruction%''pain''%') FROM agent_inbox WHERE source = 'class-question'), 'it starts its lesson, approved');
  PERFORM pg_temp.must((SELECT state FROM lesson_questions WHERE same_as = 'why pain') = 'lesson', 'and is not waiting');
  INSERT INTO lesson_questions (instance_id, question, same_as, band) VALUES ('00000000-0000-4000-b000-000000000485', 'Religious', 'religious', 'child');
  PERFORM pg_temp.must((SELECT state FROM lesson_questions WHERE same_as = 'religious') = 'waiting', 'one word is no question: the teachers see it');
  FOR i IN 1..30 LOOP INSERT INTO lesson_questions (instance_id, question, same_as, band) VALUES ('00000000-0000-4000-b000-000000000485', 'Question number ' || i || ' here?', 'n' || i, 'child'); END LOOP;
  PERFORM pg_temp.must((SELECT count(*) FROM agent_inbox WHERE source = 'class-question') = 20, 'twenty a day');
  PERFORM pg_temp.must((SELECT count(*) FROM lesson_questions WHERE instance_id = '00000000-0000-4000-b000-000000000485' AND state = 'waiting') = 12, 'and the rest wait');
  SELECT id INTO q FROM lesson_questions WHERE same_as = 'religious';
  PERFORM pg_temp.be('a');
  PERFORM pg_temp.must(question_to_lesson(q) AND question_to_lesson(q), 'a teacher sends one, and a second tap sends no second');
  PERFORM pg_temp.must((SELECT count(*) FROM agent_inbox WHERE source = 'class-question') = 21, 'once');
  PERFORM pg_temp.be('e');
  BEGIN PERFORM question_to_lesson((SELECT id FROM lesson_questions WHERE same_as = 'n30')); RAISE EXCEPTION 'a plain member sent one'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  RAISE NOTICE 'ONE PERSON ONE NAME SMOKE: PASS';
END $$;
ROLLBACK;
