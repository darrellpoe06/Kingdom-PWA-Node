-- 0361-0363 SMOKE -- who is told, what a call keeps, and finishing an application
-- (DR-2278, DR-2279, DR-2280). One transaction, ROLLS BACK.
-- PASS prints 'APPLICATION WORK SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0361')::uuid, 'authenticated', 'authenticated', k || '361@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010361', 'told-smoke-361', 'Told', 'business') ON CONFLICT (id) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ('00000000-0000-4000-b000-000000010361', '00000000-0000-4000-a000-0000000a0361', 'owner', 'The Owner') ON CONFLICT DO NOTHING;
INSERT INTO delegated_capabilities (instance_id, grantee_user_id, scope_ref, capability, setting, granted_by)
VALUES ('00000000-0000-4000-b000-000000010361', '00000000-0000-4000-a000-0000000b0361', '*', 'application.review', 'allow', '00000000-0000-4000-a000-0000000a0361');
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, property_type, status) VALUES
  ('00000000-0000-4000-c000-0000000a0361', '00000000-0000-4000-b000-000000010361', '00000000-0000-4000-a000-0000000a0361', 'DOOR-361', 'Oak House', '1 Oak', 'single-family', 'vacant');
INSERT INTO rental_applications (id, rental_id, applicant_name, applicant_phone, answers) VALUES
  ('00000000-0000-4000-d000-0000000a0361', '00000000-0000-4000-c000-0000000a0361', 'Ada Sample', '(217) 555-0100', '{"applicant.firstName":"Ada","currentAddress.landlordName":"Bo Owner","currentAddress.city":""}'),
  ('00000000-0000-4000-d000-0000000b0361', '00000000-0000-4000-c000-0000000a0361', 'ada sample ', '217-555-0100', '{"applicant.firstName":"Ada"}'),
  ('00000000-0000-4000-d000-0000000c0361', '00000000-0000-4000-c000-0000000a0361', 'Ada Sample', '217-555-0999', '{}');
DO $$
DECLARE
  o uuid := '00000000-0000-4000-a000-0000000a0361'; m uuid := '00000000-0000-4000-a000-0000000b0361'; x uuid := '00000000-0000-4000-a000-0000000c0361';
  one uuid := '00000000-0000-4000-d000-0000000a0361'; r record; n int; who uuid;
BEGIN
  -- Told: the owner and the manager granted it, nobody else, and only while it is fresh.
  SELECT * INTO r FROM landlord_alert_for('application', one);
  IF r.place <> 'Oak House' OR NOT (r.user_ids @> ARRAY[o, m]) OR cardinality(r.user_ids) <> 2 THEN RAISE EXCEPTION 'told the wrong people: %', r; END IF;
  UPDATE rental_applications SET created_at = now() - interval '20 minutes' WHERE id = '00000000-0000-4000-d000-0000000c0361';
  IF EXISTS (SELECT 1 FROM landlord_alert_for('application', '00000000-0000-4000-d000-0000000c0361')) THEN RAISE EXCEPTION 'an old application rang'; END IF;
  FOREACH who IN ARRAY ARRAY[o, x] LOOP
    PERFORM set_config('request.jwt.claims', json_build_object('sub', who, 'role', 'authenticated')::text, true); PERFORM set_config('role', 'authenticated', true);
    BEGIN PERFORM * FROM landlord_alert_for('application', one); PERFORM set_config('role', 'postgres', true); RAISE EXCEPTION 'a person asked who is told'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    PERFORM set_config('role', 'postgres', true);
  END LOOP;

  -- A call: the manager records it, a stranger cannot, nobody edits it.
  PERFORM set_config('request.jwt.claims', json_build_object('sub', m, 'role', 'authenticated')::text, true); PERFORM set_config('role', 'authenticated', true);
  PERFORM record_application_call(one, 'landlord-1', 'spoke', 'Bo Owner', '{"paid":{"said":"Always on time"}}', 'kind');
  PERFORM record_application_call(one, 'owner-1', 'spoke', 'County', '{"owner":{"said":"Bo Owner","agrees":"same"}}', '');
  SELECT count(*) INTO n FROM application_calls WHERE application_id = one; IF n <> 2 THEN RAISE EXCEPTION 'the manager reads % calls', n; END IF;
  BEGIN UPDATE application_calls SET notes = 'x' WHERE application_id = one; RAISE EXCEPTION 'a call was rewritten'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM set_config('role', 'postgres', true);
  PERFORM set_config('request.jwt.claims', json_build_object('sub', x, 'role', 'authenticated')::text, true); PERFORM set_config('role', 'authenticated', true);
  SELECT count(*) INTO n FROM application_calls; IF n <> 0 THEN RAISE EXCEPTION 'a stranger reads calls'; END IF;
  BEGIN PERFORM record_application_call(one, 'reference-1', 'spoke', '', '{}', ''); RAISE EXCEPTION 'a stranger recorded a call'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM set_config('role', 'postgres', true);

  -- Finishing: names only come back; blanks fill, words already said stay, both of hers fill, another Ada's does not.
  PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true); PERFORM set_config('role', 'anon', true);
  SELECT * INTO r FROM my_application_answered(one);
  IF r.answered <> ARRAY['applicant.firstName', 'currentAddress.landlordName'] OR NOT r.open THEN RAISE EXCEPTION 'answered reads %', r; END IF;
  n := finish_my_application(one, '{"currentAddress.landlordName":"Somebody Else","currentAddress.city":"Danville","references.name":"Cy Friend","applicant.ssn":"1","bad key":"x"}');
  IF n <> 2 THEN RAISE EXCEPTION 'filled % applications', n; END IF;
  -- Papers: sent without an account, named back, never handed back; a license scan's type and a lie about the type are refused.
  PERFORM send_application_document(one, 'paystub', 'December stub', 'application/pdf', 'data:application/pdf;base64,AAAA');
  BEGIN PERFORM send_application_document(one, 'paystub', 'x', 'application/pdf', 'data:text/html;base64,AAAA'); RAISE EXCEPTION 'a mislabeled file was kept'; EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN PERFORM send_application_document(one, 'license', 'x', 'image/png', 'data:image/png;base64,AAAA'); RAISE EXCEPTION 'a license was kept'; EXCEPTION WHEN check_violation THEN NULL; END;
  IF (SELECT title FROM my_application_papers(one)) <> 'December stub' THEN RAISE EXCEPTION 'the sender cannot see what they sent'; END IF;
  BEGIN PERFORM * FROM application_documents; RAISE EXCEPTION 'a stranger read the papers'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  FOR i IN 2..12 LOOP PERFORM send_application_document(one, 'other', 'n' || i, 'image/png', 'data:image/png;base64,AAAA'); END LOOP;
  BEGIN PERFORM send_application_document(one, 'other', '13', 'image/png', 'data:image/png;base64,AAAA'); RAISE EXCEPTION 'a thirteenth paper was kept'; EXCEPTION WHEN check_violation THEN NULL; END;
  PERFORM set_config('role', 'postgres', true);
  FOREACH who IN ARRAY ARRAY[o, m, x] LOOP
    PERFORM set_config('request.jwt.claims', json_build_object('sub', who, 'role', 'authenticated')::text, true); PERFORM set_config('role', 'authenticated', true);
    SELECT count(*) INTO n FROM application_documents WHERE application_id = one;
    IF n <> (CASE WHEN who = x THEN 0 ELSE 12 END) THEN RAISE EXCEPTION '% reads % papers', who, n; END IF;
    IF who = m THEN DELETE FROM application_documents WHERE application_id = one; GET DIAGNOSTICS n = ROW_COUNT; IF n <> 0 THEN RAISE EXCEPTION 'a manager removed papers'; END IF; END IF;
    PERFORM set_config('role', 'postgres', true);
  END LOOP;
  PERFORM set_config('role', 'postgres', true);
  SELECT answers INTO r FROM rental_applications WHERE id = one;
  IF r.answers ->> 'currentAddress.landlordName' <> 'Bo Owner' OR r.answers ->> 'currentAddress.city' <> 'Danville' OR r.answers ->> 'references.name' <> 'Cy Friend' OR r.answers ? 'applicant.ssn' OR r.answers ? 'bad key' THEN RAISE EXCEPTION 'filled wrongly: %', r.answers; END IF;
  IF (SELECT answers FROM rental_applications WHERE id = '00000000-0000-4000-d000-0000000c0361') <> '{}'::jsonb THEN RAISE EXCEPTION 'another person''s was filled'; END IF;
  UPDATE rental_applications SET status = 'declined', decision_reason = 'Income below the posted figure' WHERE id = one;
  BEGIN PERFORM finish_my_application(one, '{}'); RAISE EXCEPTION 'a decided one was opened'; EXCEPTION WHEN no_data_found THEN NULL; END;
  RAISE NOTICE 'APPLICATION WORK SMOKE: PASS';
END $$;
ROLLBACK;
