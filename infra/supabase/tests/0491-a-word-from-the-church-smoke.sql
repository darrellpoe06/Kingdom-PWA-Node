-- 0491 SMOKE (DR-2640): a word to everybody. One transaction, ROLLS BACK. PASS prints 'CHURCH WORD SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0491')::uuid, 'authenticated', 'authenticated', k || '491@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c', 'd', 'e']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000000491', 'word-491', 'W', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT '00000000-0000-4000-b000-000000000491', ('00000000-0000-4000-a000-0000000' || k || '0491')::uuid, r, n FROM (VALUES ('a', 'owner', 'Office Ann'), ('b', 'member', 'Mia Member'), ('c', 'member', 'Quiet Quinn')) v(k, r, n);
INSERT INTO push_subscriptions (instance_id, user_id, endpoint, p256dh, auth) VALUES ('00000000-0000-4000-b000-000000000491', '00000000-0000-4000-a000-0000000d0491', 'https://push.test/491', 'p', 'a'); -- a visitor who said yes to notifications
INSERT INTO arrival_choices (user_id, rings) VALUES ('00000000-0000-4000-a000-0000000c0491', '{"church": false}');
CREATE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE sql AS $$ SELECT set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0491', 'role', 'authenticated')::text, true) $$;
CREATE FUNCTION pg_temp.must(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION '0491: %', what; END IF; END $$;
CREATE TEMP TABLE k (what text PRIMARY KEY, id uuid); GRANT ALL ON k TO authenticated, anon, service_role;
INSERT INTO ministry_ops (id, instance_id, ministry, title, detail, week_of, member_visible, community, picture_site, created_at) VALUES
  ('ab12cd34-0000-4000-c000-000000000491', '00000000-0000-4000-b000-000000000491', 'calendar', 'Free Haircuts', E'Time: 12:30 PM – 2:30 PM\nAfter service.', (now() AT TIME ZONE 'America/Chicago')::date + 9, true, true, '/uploads/6/0/6/7/6067835/a.jpg', now() - interval '1 day'),
  ('bb12cd34-0000-4000-c000-000000000491', '00000000-0000-4000-b000-000000000491', 'calendar', 'Leaders only', '', (now() AT TIME ZONE 'America/Chicago')::date + 9, false, false, NULL, now());
SELECT pg_temp.must(church_when('2027-01-03', E'Where: here\nTime: 12:30 PM – 2:30 PM') = 'Sunday, January 3 at 12:30 PM' AND church_when('2027-01-03', '') = 'Sunday, January 3', 'the day and time in words');
SET LOCAL ROLE authenticated;
DO $$ DECLARE inst uuid := '00000000-0000-4000-b000-000000000491'; ev uuid := 'ab12cd34-0000-4000-c000-000000000491'; w uuid; BEGIN
  PERFORM pg_temp.be('b');
  BEGIN PERFORM church_word_send(inst, ev, current_date, 'Hello there', 'bishop'); RAISE EXCEPTION '0491: a member sent one'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM church_word_rule(inst, true); RAISE EXCEPTION '0491: a member turned it on'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM pg_temp.must(church_words_office(inst) IS NULL, 'a member does not see the office page');
  PERFORM pg_temp.be('a');
  BEGIN PERFORM church_word_send(inst, 'bb12cd34-0000-4000-c000-000000000491', current_date, 'Hello there', 'office'); RAISE EXCEPTION '0491: a team thing went to everybody'; EXCEPTION WHEN check_violation THEN NULL; END;
  w := church_word_send(inst, ev, (SELECT week_of FROM ministry_ops WHERE id = ev), ' PTL! Don’t miss it! ', 'bishop'); INSERT INTO k VALUES ('word', w);
  PERFORM pg_temp.must(w = church_word_send(inst, ev, current_date, 'PTL! Don’t miss it!', 'bishop'), 'two presses are one');
  PERFORM pg_temp.must(jsonb_array_length(church_words_office(inst) -> 'sent') = 1 AND NOT (church_words_office(inst) ->> 'by_itself')::boolean, 'the office sees it was sent, and nothing goes by itself');
  BEGIN PERFORM 1 FROM church_words; RAISE EXCEPTION '0491: read by hand'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE; SET LOCAL ROLE anon;
SELECT pg_temp.must((SELECT x ->> 'words' = 'PTL! Don’t miss it!' AND x ->> 'from' = 'bishop' AND x ->> 'title' = 'Free Haircuts' AND x::text NOT LIKE '%Ann%' AND x::text NOT LIKE '%0491"%sent_by%' FROM jsonb_array_elements(church_words_now('word-491')) x), 'anybody reads it, and not who pressed send');
RESET ROLE; SET LOCAL ROLE service_role;
SELECT pg_temp.must((SELECT title = 'Bishop Lloyd E. Gwin' AND body = 'PTL! Don’t miss it!' AND url LIKE '%&flyer=______-ab12cd' AND user_ids @> ARRAY['00000000-0000-4000-a000-0000000b0491', '00000000-0000-4000-a000-0000000d0491']::uuid[] AND cardinality(user_ids) = 2 FROM church_word_to_ring((SELECT id FROM k))), 'everybody is rung, the visitor too; not the sender, nor whoever turned it off');
RESET ROLE;
-- By itself: nothing until the office turns it on, and then only what is put up after.
SELECT church_word_to_ring(NULL); SELECT pg_temp.must((SELECT count(*) = 1 FROM church_words WHERE instance_id = '00000000-0000-4000-b000-000000000491'), 'nothing goes by itself until it is turned on');
SET LOCAL ROLE authenticated; SELECT pg_temp.be('a'); SELECT church_word_rule('00000000-0000-4000-b000-000000000491', true); RESET ROLE;
INSERT INTO ministry_ops (id, instance_id, ministry, title, detail, week_of, member_visible, community, picture_site, created_at) VALUES
  ('cb12cd34-0000-4000-c000-000000000491', '00000000-0000-4000-b000-000000000491', 'calendar', 'Chess Night', 'Time: 6:00 PM', (now() AT TIME ZONE 'America/Chicago')::date + 20, true, true, '/uploads/6/0/6/7/6067835/b.jpg', now() + interval '1 second');
DO $$ DECLARE inst uuid := '00000000-0000-4000-b000-000000000491'; open_ boolean := extract(hour FROM now() AT TIME ZONE 'America/Chicago') BETWEEN 9 AND 19; n int; BEGIN
  PERFORM church_word_to_ring(NULL); PERFORM church_word_to_ring(NULL);
  SELECT count(*) INTO n FROM church_words WHERE instance_id = inst AND by_itself;
  PERFORM pg_temp.must(n = CASE WHEN open_ THEN 1 ELSE 0 END, 'a new flyer goes once, in the daytime, and the old one does not');
  PERFORM pg_temp.must(NOT open_ OR EXISTS (SELECT 1 FROM church_words WHERE instance_id = inst AND by_itself AND words LIKE 'PTL! Join us for Chess Night, % at 6:00 PM!' AND from_who = 'office'), 'in the church''s own way, from the office');
  BEGIN INSERT INTO church_words (instance_id, words, from_who, by_itself) VALUES (inst, 'PTL!', 'bishop', true); RAISE EXCEPTION '0491: the app spoke for the Bishop'; EXCEPTION WHEN check_violation THEN NULL; END;
END $$;
SET LOCAL ROLE authenticated; SELECT pg_temp.be('a'); SELECT pg_temp.must(church_word_back((SELECT id FROM k)), 'the office takes one back'); RESET ROLE;
SELECT pg_temp.must(church_words_now('word-491')::text NOT LIKE '%miss it%', 'and it is gone for everybody');
SELECT 'CHURCH WORD SMOKE: PASS' AS result;
ROLLBACK;
