-- 0359 SMOKE -- history comes in once, quietly, and an applicant reads one word (DR-2248).
-- One transaction, ROLLS BACK. PASS prints 'PAST APPLICATIONS SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at) VALUES
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000a0359', 'authenticated','authenticated','owner359@test.local','', now(), now()),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000b0359', 'authenticated','authenticated','other359@test.local','', now(), now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES
  ('00000000-0000-4000-b000-000000010359', 'past-smoke-359', 'Past Smoke', 'business'),
  ('00000000-0000-4000-b000-000000020359', 'past-other-359', 'Other', 'business') ON CONFLICT (id) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES
  ('00000000-0000-4000-b000-000000010359', '00000000-0000-4000-a000-0000000a0359', 'owner', 'Owner'),
  ('00000000-0000-4000-b000-000000020359', '00000000-0000-4000-a000-0000000b0359', 'owner', 'Other') ON CONFLICT DO NOTHING;
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, property_type, status) VALUES
  ('00000000-0000-4000-c000-0000000a0359', '00000000-0000-4000-b000-000000010359', '00000000-0000-4000-a000-0000000a0359', 'DOOR-359', 'Door', '1 Past Way', 'single-family', 'vacant');

SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);
SET LOCAL ROLE anon;
INSERT INTO rental_applications (id, rental_id, applicant_name, answers, imported_from, import_key)
  VALUES ('00000000-0000-4000-d000-0000000a0359', '00000000-0000-4000-c000-0000000a0359', 'Smoke New', '{}', 'past-form', 'hide me');
DO $$ DECLARE s text; n int; BEGIN
  SELECT status INTO s FROM my_application_status('00000000-0000-4000-d000-0000000a0359');
  IF s IS DISTINCT FROM 'submitted' THEN RAISE EXCEPTION 'the applicant was told %', s; END IF;
  SELECT count(*) INTO n FROM my_application_status('00000000-0000-4000-d000-0000000f0359');
  IF n <> 0 THEN RAISE EXCEPTION 'an id nobody holds answered'; END IF;
  BEGIN
    PERFORM import_past_applications('00000000-0000-4000-b000-000000010359', '[]'); RAISE EXCEPTION 'a stranger brought in history';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;

SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000b0359","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;
DO $$ BEGIN
  PERFORM import_past_applications('00000000-0000-4000-b000-000000010359', '[{"key":"x","name":"Smoke Wrong"}]');
  RAISE EXCEPTION 'another landlord wrote into this space';
EXCEPTION WHEN insufficient_privilege THEN NULL; END $$;

SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000a0359","role":"authenticated"}', true);
DO $$ DECLARE n int; r record; rows jsonb := '[
    {"key":"2021|a","name":"Smoke Past","phone":"2175550359","sent_at":"2021-03-05T16:33:20-06:00","rental_id":"00000000-0000-4000-c000-0000000a0359","answers":{"applicant.firstName":"Smoke","applicant.ssn":"000"}},
    {"key":"2021|a","name":"Smoke Past"},
    {"key":"2022|b","name":"Smoke Nowhere","rental_id":""}, {"name":"Smoke No Key"}]';
BEGIN
  SELECT count(*) INTO n FROM rental_applications WHERE id = '00000000-0000-4000-d000-0000000a0359' AND imported_from IS NULL AND import_key IS NULL;
  IF n <> 1 THEN RAISE EXCEPTION 'a stranger marked a new application as history'; END IF;
  n := import_past_applications('00000000-0000-4000-b000-000000010359', rows);
  IF n <> 2 THEN RAISE EXCEPTION 'brought in %, not 2', n; END IF;
  n := import_past_applications('00000000-0000-4000-b000-000000010359', rows);
  IF n <> 0 THEN RAISE EXCEPTION 'the second time added %', n; END IF;
  SELECT * INTO r FROM rental_applications WHERE import_key = '2021|a';
  IF r.created_at <> '2021-03-05T22:33:20Z' OR r.imported_from <> 'past-form' OR r.answers ? 'applicant.ssn' OR r.rental_id IS NULL OR r.status <> 'submitted'
    THEN RAISE EXCEPTION 'history was not kept as sent: %', r; END IF;
  SELECT count(*) INTO n FROM my_application_status(r.id);
  IF n <> 0 THEN RAISE EXCEPTION 'history answers a status page'; END IF;
  UPDATE rental_applications SET status = 'reviewing' WHERE id = '00000000-0000-4000-d000-0000000a0359';
END $$;
RESET ROLE;
SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);
SET LOCAL ROLE anon;
DO $$ DECLARE s text; BEGIN
  SELECT status INTO s FROM my_application_status('00000000-0000-4000-d000-0000000a0359');
  IF s IS DISTINCT FROM 'reviewing' THEN RAISE EXCEPTION 'the applicant still reads %', s; END IF;
  RAISE NOTICE 'PAST APPLICATIONS SMOKE: PASS';
END $$;
ROLLBACK;
