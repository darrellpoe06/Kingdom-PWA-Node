-- 0514 SMOKE (DR-2698). One transaction, ROLLS BACK. PASS prints 'THE OFFICE AGREES SMOKE: PASS'. a the office - d on the media team - f a plain member
\set ON_ERROR_STOP 1
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0514')::uuid, 'authenticated', 'authenticated', k || '514@test.local', '', now(), now() FROM unnest(ARRAY['a', 'f', 'd']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000000514', 'year-514', 'N', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ('00000000-0000-4000-b000-000000000514', '00000000-0000-4000-a000-0000000a0514', 'owner', 'Olive Owner'), ('00000000-0000-4000-b000-000000000514', '00000000-0000-4000-a000-0000000d0514', 'member', 'Mike Media'), ('00000000-0000-4000-b000-000000000514', '00000000-0000-4000-a000-0000000f0514', 'member', 'Mary Member');
CREATE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE sql AS $$ SELECT set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0514', 'role', 'authenticated')::text, true), set_config('request.jwt.claim.sub', '00000000-0000-4000-a000-0000000' || k || '0514', true) $$;
CREATE FUNCTION pg_temp.must(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION '%', what; END IF; END $$;
CREATE FUNCTION pg_temp.on_(t text) RETURNS date LANGUAGE sql AS $$ SELECT week_of FROM ministry_ops WHERE instance_id = '00000000-0000-4000-b000-000000000514' AND title = t AND archived_at IS NULL $$;
CREATE FUNCTION pg_temp.q(t text) RETURNS uuid LANGUAGE sql AS $$ SELECT id FROM calendar_book WHERE instance_id = '00000000-0000-4000-b000-000000000514' AND title = t AND state = 'asking' $$;
DO $$
DECLARE c uuid := '00000000-0000-4000-b000-000000000514'; d date := church_today() + 20; past date := church_today() - 400; r jsonb; t jsonb; why text := 'No year is printed on it.';
BEGIN
  t := jsonb_build_array(
    jsonb_build_object('key', 'k-old', 'title', 'Free Haircuts', 'day', d, 'time', '12:30 PM', 'sure', false, 'proof', why, 'picture', '/uploads/6/0/6/7/1/hair.jpg'),
    jsonb_build_object('key', 'k-gone', 'title', 'Fish Fry', 'day', d + 1, 'sure', false, 'proof', why),
    jsonb_build_object('key', 'k-moved', 'title', 'Picnic', 'day', d + 2, 'sure', false, 'proof', why),
    jsonb_build_object('key', 'k-sure', 'title', 'Chess Night', 'day', d + 3, 'proof', 'The year is printed on it.'),
    jsonb_build_object('key', 'k-was', 'title', 'Battle Cry', 'day', past, 'sure', false, 'proof', why));
  r := calendar_gather('year-514', t);
  PERFORM pg_temp.must((r ->> 'put_on')::int = 2 AND (r ->> 'asked')::int = 3, 'PROVEN TO CATCH: a coming day is asked about, a proven one and a past one go on: ' || r::text);
  PERFORM pg_temp.must(pg_temp.on_('Free Haircuts') IS NULL AND pg_temp.on_('Chess Night') = d + 3, 'what is asked about is not on the calendar');
  PERFORM pg_temp.must(position('Free Haircuts' IN community_calendar('year-514', d - 5, d + 5)::text) = 0, 'nor shown to anybody');
  PERFORM pg_temp.be('f');
  PERFORM pg_temp.must(calendar_questions(c) = '[]' AND NOT calendar_answer(pg_temp.q('Free Haircuts'), true), 'a member is not asked and cannot answer');
  INSERT INTO ministry_members (instance_id, ministry, user_id, display_name, job) VALUES (c, 'media', '00000000-0000-4000-a000-0000000d0514', 'Mike Media', 'leader');
  PERFORM pg_temp.be('d');
  PERFORM pg_temp.must(jsonb_array_length(calendar_questions(c)) = 3 AND calendar_questions(c) -> 0 ->> 'may' = 'false', 'the media team sees that it waits');
  PERFORM pg_temp.must(NOT calendar_answer(pg_temp.q('Free Haircuts'), true) AND pg_temp.on_('Free Haircuts') IS NULL, 'PROVEN TO CATCH: and cannot give the office''s yes');
  PERFORM pg_temp.be('a');
  PERFORM pg_temp.must(jsonb_array_length(calendar_questions(c)) = 3 AND calendar_questions(c) -> 0 ->> 'why' = why AND calendar_questions(c) -> 0 ->> 'time' = '12:30 PM', 'the office is asked, soonest first, and told why');
  PERFORM pg_temp.must(calendar_answer(pg_temp.q('Free Haircuts'), true) AND pg_temp.on_('Free Haircuts') = d, 'yes puts it on its day');
  PERFORM pg_temp.must((SELECT picture_site FROM ministry_ops WHERE instance_id = c AND title = 'Free Haircuts') IS NOT NULL, 'with its flyer');
  PERFORM pg_temp.must(calendar_answer(pg_temp.q('Fish Fry'), false) AND pg_temp.on_('Fish Fry') IS NULL, 'no keeps it off');
  PERFORM pg_temp.must(calendar_answer(pg_temp.q('Picnic'), true, d + 9) AND pg_temp.on_('Picnic') = d + 9, 'or on the right day');
  r := calendar_gather('year-514', t);
  PERFORM pg_temp.must(r ->> 'asked' IS NULL AND (r ->> 'put_on')::int = 0 AND pg_temp.on_('Fish Fry') IS NULL AND pg_temp.on_('Picnic') = d + 9 AND calendar_questions(c) = '[]', 'nobody is asked twice, and the answers stand: ' || r::text);
  PERFORM pg_temp.must(calendar_how_we_know((SELECT id FROM ministry_ops WHERE instance_id = c AND title = 'Picnic')) LIKE 'Olive Owner agreed to it for the church office%', 'who said so is kept');
  PERFORM pg_temp.must(calendar_how_we_know((SELECT id FROM ministry_ops WHERE instance_id = c AND title = 'Chess Night')) = 'The year is printed on it.', 'and how the rest is known');
  PERFORM pg_temp.must((SELECT count(*) FROM calendar_log WHERE instance_id = c AND NOT by_ari AND words LIKE 'The office%') = 3, 'all of it is in the record');
  -- A question that answers itself: the church prints it on its own month.
  PERFORM calendar_gather('year-514', jsonb_build_array(jsonb_build_object('key', 'k-later', 'title', 'Revival', 'day', d + 4, 'sure', false)));
  PERFORM calendar_gather('year-514', jsonb_build_array(jsonb_build_object('key', 'k-later', 'title', 'Revival', 'day', d + 4, 'found_in', 'the church calendar')));
  PERFORM pg_temp.must(pg_temp.on_('Revival') = d + 4 AND calendar_questions(c) = '[]', 'a question that is proven later is over');
  -- A one-off stays in the record and says it was one.
  PERFORM pg_temp.must(calendar_one_time((SELECT id FROM ministry_ops WHERE instance_id = c AND title = 'Battle Cry'), true), 'a one-off can be marked');
  PERFORM pg_temp.must(position('"once": true' IN community_calendar('year-514', past - 1, past + 1)::text) > 0, 'a one-off is marked and kept');
  PERFORM pg_temp.be('f');
  PERFORM pg_temp.must(NOT calendar_one_time((SELECT id FROM ministry_ops WHERE instance_id = c AND title = 'Battle Cry'), false) AND calendar_how_we_know((SELECT id FROM ministry_ops WHERE instance_id = c AND title = 'Picnic')) IS NULL, 'a member changes nothing');
  RAISE NOTICE 'THE OFFICE AGREES SMOKE: PASS';
END $$;
ROLLBACK;
