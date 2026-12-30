-- 0460 SMOKE -- approved, on the waiting list (DR-2566).
-- One transaction, ROLLS BACK. PASS prints 'WAITING LIST SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at) VALUES
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000a0460', 'authenticated','authenticated','owner460@test.local','', now(), now()),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000b0460', 'authenticated','authenticated','other460@test.local','', now(), now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES
  ('00000000-0000-4000-b000-000000010460', 'wait-smoke-460', 'Wait Smoke', 'business'),
  ('00000000-0000-4000-b000-000000020460', 'wait-other-460', 'Other', 'business') ON CONFLICT (id) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES
  ('00000000-0000-4000-b000-000000010460', '00000000-0000-4000-a000-0000000a0460', 'owner', 'Owner'),
  ('00000000-0000-4000-b000-000000020460', '00000000-0000-4000-a000-0000000b0460', 'owner', 'Other') ON CONFLICT DO NOTHING;
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, property_type, status) VALUES
  ('00000000-0000-4000-c000-0000000a0460', '00000000-0000-4000-b000-000000010460', '00000000-0000-4000-a000-0000000a0460', 'DOOR-460', 'Door', '1 Wait Way', 'single-family', 'vacant'),
  ('00000000-0000-4000-c000-0000000c0460', '00000000-0000-4000-b000-000000010460', '00000000-0000-4000-a000-0000000a0460', 'DOOR-460-2', 'Second', '2 Wait Way', 'single-family', 'vacant'),
  ('00000000-0000-4000-c000-0000000b0460', '00000000-0000-4000-b000-000000020460', '00000000-0000-4000-a000-0000000b0460', 'DOOR-460-3', 'Theirs', '3 Other Way', 'single-family', 'vacant');

SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);
SET LOCAL ROLE anon;
INSERT INTO rental_applications (id, rental_id, applicant_name, applicant_phone, answers, money_on, money_in_on) VALUES
  ('00000000-0000-4000-d000-0000000a0460', '00000000-0000-4000-c000-0000000a0460', 'Smoke Later', '2175550460', '{}', '2020-01-01', '2020-01-01');
INSERT INTO rental_applications (id, rental_id, applicant_name, applicant_phone, answers) VALUES
  ('00000000-0000-4000-d000-0000000b0460', '00000000-0000-4000-c000-0000000a0460', 'Smoke Sooner', '2175550461', '{}');
DO $$ BEGIN
  PERFORM my_money_day('00000000-0000-4000-d000-0000000a0460', current_date + 3);
  RAISE EXCEPTION 'somebody not on the list set a day';
EXCEPTION WHEN no_data_found THEN NULL; END $$;
DO $$ BEGIN
  PERFORM home_has_gone('00000000-0000-4000-d000-0000000a0460');
  RAISE EXCEPTION 'a stranger asked about a home directly';
EXCEPTION WHEN insufficient_privilege THEN NULL; END $$;
RESET ROLE;

SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000b0460","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;
DO $$ DECLARE n int; BEGIN
  UPDATE rental_applications SET status = 'waitlisted', decision_reason = 'another landlord wrote this' WHERE id = '00000000-0000-4000-d000-0000000a0460';
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n <> 0 THEN RAISE EXCEPTION 'another landlord put somebody on the list'; END IF;
END $$;

SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000a0460","role":"authenticated"}', true);
DO $$ DECLARE r record; n int; BEGIN
  SELECT * INTO r FROM rental_applications WHERE id = '00000000-0000-4000-d000-0000000a0460';
  IF r.money_on IS NOT NULL OR r.money_in_on IS NOT NULL THEN RAISE EXCEPTION 'a stranger wrote that the money is in'; END IF;
  BEGIN
    UPDATE rental_applications SET status = 'waitlisted', money_on = current_date + 9 WHERE id = r.id;
    RAISE EXCEPTION 'on the list with no reason kept';
  EXCEPTION WHEN check_violation THEN NULL; END;
  UPDATE rental_applications SET status = 'waitlisted', decision_reason = 'Meets the standard; money on the 8th.', decided_at = now(), money_on = current_date + 9 WHERE id = r.id;
  SELECT count(*) INTO n FROM application_marks WHERE application_id = r.id AND status = 'waitlisted' AND reason IS NOT NULL;
  IF n <> 1 THEN RAISE EXCEPTION 'the mark was not kept'; END IF;
  BEGIN
    UPDATE rental_applications SET rental_id = '00000000-0000-4000-c000-0000000b0460' WHERE id = r.id;
    RAISE EXCEPTION 'moved to another landlord''s home';
  EXCEPTION WHEN check_violation THEN NULL; END;
END $$;
RESET ROLE;

SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);
SET LOCAL ROLE anon;
DO $$ DECLARE w record; s text; o boolean; BEGIN
  SELECT * INTO w FROM my_waiting_list('00000000-0000-4000-d000-0000000a0460');
  IF w.money_on <> current_date + 9 OR w.home_gone THEN RAISE EXCEPTION 'their page is wrong: %', w; END IF;
  SELECT open INTO o FROM my_application_answered('00000000-0000-4000-d000-0000000a0460');
  IF NOT o THEN RAISE EXCEPTION 'their questions closed when they went on the list'; END IF;
  PERFORM send_application_document('00000000-0000-4000-d000-0000000a0460', 'paystub', 'Stub', 'image/png', 'data:image/png;base64,aaaa');
  PERFORM my_money_day('00000000-0000-4000-d000-0000000a0460', current_date + 5);
  BEGIN
    PERFORM my_money_day('00000000-0000-4000-d000-0000000a0460', current_date - 5); RAISE EXCEPTION 'a day already gone was taken';
  EXCEPTION WHEN check_violation THEN NULL; END;
  SELECT status INTO s FROM my_application_status('00000000-0000-4000-d000-0000000a0460');
  IF s <> 'waitlisted' THEN RAISE EXCEPTION 'they read %', s; END IF;
END $$;
RESET ROLE;

-- Somebody else brings it first.
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000a0460","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;
UPDATE rental_applications SET status = 'approved', decision_reason = 'Meets the standard; rent and deposit in hand.', decided_at = now(), money_in_on = current_date WHERE id = '00000000-0000-4000-d000-0000000b0460';
DO $$ DECLARE d date; g boolean; n int; BEGIN
  SELECT money_on INTO d FROM rental_applications WHERE id = '00000000-0000-4000-d000-0000000a0460';
  IF d <> current_date + 5 THEN RAISE EXCEPTION 'the day they gave did not reach the landlord'; END IF;
  SELECT home_gone INTO g FROM my_waiting_list('00000000-0000-4000-d000-0000000a0460');
  IF NOT g THEN RAISE EXCEPTION 'they were not told the home has gone'; END IF;
  UPDATE rental_applications SET rental_id = '00000000-0000-4000-c000-0000000c0460' WHERE id = '00000000-0000-4000-d000-0000000a0460';
  SELECT home_gone INTO g FROM my_waiting_list('00000000-0000-4000-d000-0000000a0460');
  IF g THEN RAISE EXCEPTION 'offered another home and still told it has gone'; END IF;
  -- The old form: a recent answer is a person waiting, an old one is history.
  n := import_past_applications('00000000-0000-4000-b000-000000010460', jsonb_build_array(
    jsonb_build_object('key', 'fresh|460', 'name', 'Smoke Old Link', 'sent_at', now() - interval '1 day', 'fresh', true),
    jsonb_build_object('key', 'stale|460', 'name', 'Smoke Long Ago', 'sent_at', '2021-03-05T16:33:20-06:00', 'fresh', true),
    jsonb_build_object('key', 'quiet|460', 'name', 'Smoke Quiet', 'sent_at', now() - interval '2 days')));
  IF n <> 3 THEN RAISE EXCEPTION 'brought in %', n; END IF;
  SELECT count(*) INTO n FROM rental_applications WHERE import_key = 'fresh|460' AND imported_from IS NULL AND status = 'submitted';
  IF n <> 1 THEN RAISE EXCEPTION 'a new applicant on the old link was filed as history'; END IF;
  SELECT count(*) INTO n FROM rental_applications WHERE import_key IN ('stale|460', 'quiet|460') AND imported_from = 'past-form';
  IF n <> 2 THEN RAISE EXCEPTION 'history rang as if it were new'; END IF;
  n := import_past_applications('00000000-0000-4000-b000-000000010460', '[{"key":"fresh|460","name":"Smoke Old Link","fresh":true}]');
  IF n <> 0 THEN RAISE EXCEPTION 'the same one came in twice'; END IF;
  RAISE NOTICE 'WAITING LIST SMOKE: PASS';
END $$;
RESET ROLE;
ROLLBACK;
