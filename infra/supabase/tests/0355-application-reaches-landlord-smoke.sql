-- 0355 SMOKE -- an application reaches the landlord and nobody else (DR-2214).
-- One transaction, ROLLS BACK. PASS prints 'APPLICATION REACHES LANDLORD SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at) VALUES
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000a0355', 'authenticated','authenticated','owner355@test.local','', now(), now()),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000b0355', 'authenticated','authenticated','other355@test.local','', now(), now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES
  ('00000000-0000-4000-b000-000000010355', 'apply-smoke-355', 'Apply Smoke', 'business'),
  ('00000000-0000-4000-b000-000000020355', 'apply-other-355', 'Other', 'business') ON CONFLICT (id) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES
  ('00000000-0000-4000-b000-000000010355', '00000000-0000-4000-a000-0000000a0355', 'owner', 'Owner'),
  ('00000000-0000-4000-b000-000000020355', '00000000-0000-4000-a000-0000000b0355', 'owner', 'Other') ON CONFLICT DO NOTHING;
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, property_type, status) VALUES
  ('00000000-0000-4000-c000-0000000a0355', '00000000-0000-4000-b000-000000010355', '00000000-0000-4000-a000-0000000a0355', 'DOOR-355', 'Door', '1 Apply Way', 'single-family', 'vacant');

-- A stranger, signed out, exactly as the page sends it; and claiming more than he may.
SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);
SET LOCAL ROLE anon;
INSERT INTO rental_applications (id, rental_id, applicant_name, applicant_phone, answers)
  VALUES ('00000000-0000-4000-d000-0000000a0355', '00000000-0000-4000-c000-0000000a0355', 'Smoke Applicant', '2175550355', '{}');
INSERT INTO rental_applications (id, rental_id, instance_id, applicant_name, status, decision_reason)
  VALUES ('00000000-0000-4000-d000-0000000b0355', '00000000-0000-4000-c000-0000000a0355', '00000000-0000-4000-b000-000000020355', 'Smoke Liar', 'approved', 'I approve of myself');
DO $$ DECLARE n int; BEGIN
  SELECT count(*) INTO n FROM rental_applications;
  IF n <> 0 THEN RAISE EXCEPTION 'a stranger read % application(s)', n; END IF;
EXCEPTION WHEN insufficient_privilege THEN NULL; END $$;
RESET ROLE;

SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000a0355","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;
DO $$ DECLARE n int; m int; BEGIN
  SELECT count(*), count(*) FILTER (WHERE status = 'submitted' AND decision_reason IS NULL) INTO n, m FROM rental_applications WHERE applicant_name LIKE 'Smoke %';
  IF n <> 2 THEN RAISE EXCEPTION 'the landlord reads % of 2 applications', n; END IF;
  IF m <> 2 THEN RAISE EXCEPTION 'an application arrived already decided'; END IF;
  UPDATE rental_applications SET status = 'approved', decision_reason = 'Income is three times the rent', decided_at = now() WHERE id = '00000000-0000-4000-d000-0000000a0355';
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n <> 1 THEN RAISE EXCEPTION 'the landlord could not decide'; END IF;
END $$;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000b0355","role":"authenticated"}', true);
DO $$ DECLARE n int; BEGIN
  SELECT count(*) INTO n FROM rental_applications WHERE applicant_name LIKE 'Smoke %';
  IF n <> 0 THEN RAISE EXCEPTION 'another landlord read % application(s)', n; END IF;
  RAISE NOTICE 'APPLICATION REACHES LANDLORD SMOKE: PASS';
END $$;
ROLLBACK;
