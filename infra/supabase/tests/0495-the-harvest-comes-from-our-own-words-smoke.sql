-- 0495 SMOKE (DR-2650): a service is read once, kept with its seconds, read again when its words change, and found by what was said. ROLLS BACK. PASS prints 'OWN HARVEST SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0495')::uuid, 'authenticated', 'authenticated', k || '495@test.local', '', now(), now() FROM unnest(ARRAY['a', 'c']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000000495', 'harv-495', 'L', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ('00000000-0000-4000-b000-000000000495', '00000000-0000-4000-a000-0000000a0495', 'owner', 'Office Ann');
INSERT INTO choir_sermons (instance_id, video_id, title, service_date, service_type) VALUES ('00000000-0000-4000-b000-000000000495', 'vid-495-one', 'The Wall', current_date, 'sunday'), ('00000000-0000-4000-b000-000000000495', 'vid-495-two', 'The Gate', current_date - 7, 'sunday');
INSERT INTO video_transcripts (instance_id, video_id, text, words, fetched_at, segments) VALUES
  ('00000000-0000-4000-b000-000000000495', 'vid-495-one', repeat('we are building the wall together ', 10) || 'I cannot come down from this scaffold', 90, now(), '[[5,"we are building"],[9.5,"the wall together"],[61,"I cannot come down"],[64,"from this scaffold"]]'),
  ('00000000-0000-4000-b000-000000000495', 'vid-495-two', repeat('the gate was burned with fire and the zebrafinch sang ', 8), 80, now(), NULL);
CREATE FUNCTION pg_temp.must(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION '0495: %', what; END IF; END $$;
CREATE FUNCTION pg_temp.mine(r integer) RETURNS integer LANGUAGE sql AS $$ SELECT count(*)::int FROM jsonb_array_elements(service_harvest_owed(r, 50)) o WHERE o ->> 'video_id' LIKE 'vid-495-%' $$;
CREATE FUNCTION pg_temp.keep(v text, r integer, h jsonb) RETURNS integer LANGUAGE sql AS $$
  SELECT service_harvest_keep(jsonb_build_array(jsonb_build_object('instance_id', '00000000-0000-4000-b000-000000000495', 'video_id', v, 'rules', r, 'timed', true, 'words_at', (SELECT fetched_at FROM video_transcripts WHERE video_id = v), 'moments', '[{"k":"point","at":61,"w":"I cannot come down"}]'::jsonb, 'harvests', h, 'title', 'The Wall', 'service_type', 'sunday', 'service_date', current_date))) $$;
SELECT pg_temp.must(pg_temp.mine(1) = 2, 'both are owed');
INSERT INTO video_harvests (instance_id, video_id, harvests) VALUES ('00000000-0000-4000-b000-000000000495', 'vid-495-one', '{"songs":{"status":"na","harvested_by":"somebody"}}');
SELECT pg_temp.keep('vid-495-one', 1, '{"songs":{"status":"partial"},"lessons":{"status":"complete","count":1,"points":[1]}}');
SELECT pg_temp.must(pg_temp.mine(1) = 1, 'read once, and not again');
SELECT pg_temp.must((SELECT harvests #>> '{songs,status}' = 'na' AND harvests #>> '{lessons,status}' = 'complete' FROM video_harvests WHERE video_id = 'vid-495-one'), 'what a person marked stays');
SELECT pg_temp.must(pg_temp.mine(2) = 2, 'better rules read it again');
UPDATE video_transcripts SET fetched_at = now() + interval '1 second' WHERE video_id = 'vid-495-one';
SELECT pg_temp.must(pg_temp.mine(1) = 2, 'new words are read again');
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000a0495","role":"authenticated"}', true);
DO $$ DECLARE inst uuid := '00000000-0000-4000-b000-000000000495'; b jsonb; f jsonb; BEGIN
  b := service_harvest_board(inst);
  PERFORM pg_temp.must(jsonb_array_length(b -> 'rows') = 1 AND NOT (b #> '{rows,0,harvests,lessons}') ? 'points' AND b -> 'words' @> '[{"v":"vid-495-one","has":true,"timed":true,"read":true},{"v":"vid-495-two","read":false,"timed":false}]', 'the ledger, light');
  f := service_words_find(inst, '"come down" scaffold');
  PERFORM pg_temp.must(jsonb_array_length(f) = 1 AND f #>> '{0,video_id}' = 'vid-495-one' AND (f #>> '{0,spots,0,at}')::int = 61, 'the words, and the second they were said: ' || f::text);
  PERFORM pg_temp.must(service_words_find(inst, 'zebrafinch') #>> '{0,near}' LIKE '%zebrafinch%', 'a service with no times still says what was said');
  PERFORM pg_temp.must(service_words_find(inst, '') = '[]' AND service_words_find(inst, 'the of') = '[]', 'nothing asked, nothing said');
  PERFORM pg_temp.must((SELECT count(*) = 1 FROM service_moments), 'read by whoever may read the words');
  BEGIN PERFORM service_harvest_keep('[]'); RAISE EXCEPTION '0495: a person wrote it'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM service_harvest_owed(1); RAISE EXCEPTION '0495: a person read every word'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000c0495","role":"authenticated"}', true);
  PERFORM pg_temp.must(service_words_find(inst, 'wall') = '[]' AND NOT EXISTS (SELECT 1 FROM service_moments) AND service_harvest_board(inst) -> 'rows' = '[]', 'nobody else reads them');
END $$;
RESET ROLE;
SELECT 'OWN HARVEST SMOKE: PASS' AS result;
ROLLBACK;
