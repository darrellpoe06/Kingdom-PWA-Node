-- 0487 SMOKE (DR-2631). One transaction, ROLLS BACK. PASS prints 'STUDY SHEET SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0487')::uuid, 'authenticated', 'authenticated', k || '487@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b']) k;
CREATE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE sql AS $$ SELECT set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0487', 'role', 'authenticated')::text, true), set_config('request.jwt.claim.sub', '00000000-0000-4000-a000-0000000' || k || '0487', true) $$;
DO $$ DECLARE s uuid; r text; BEGIN
  r := study_sheet_put('colg', '{"day":"2031-01-01","title":"Bible study","points":["One","Two","Three"]}');
  IF r <> 'put up' THEN RAISE EXCEPTION 'a week goes up: %', r; END IF;
  IF study_sheet_put('colg', '{"day":"2031-01-01","points":["One"]}') <> 'kept as it was' THEN RAISE EXCEPTION 'a poor reading took points away'; END IF;
  SELECT id INTO s FROM study_sheets WHERE church = 'colg' AND day = '2031-01-01';
  SET LOCAL ROLE anon;
  IF (SELECT count(*) FROM study_sheets WHERE id = s) <> 1 THEN RAISE EXCEPTION 'anybody reads the sheet'; END IF;
  BEGIN PERFORM 1 FROM study_notes; RAISE EXCEPTION 'a visitor read notes'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  RESET ROLE;
  PERFORM pg_temp.be('a'); SET LOCAL ROLE authenticated;
  INSERT INTO study_notes (sheet_id, notes) VALUES (s, '{"0":"Pray first"}');
  INSERT INTO study_notes (sheet_id, user_id, notes) VALUES (s, auth.uid(), '{"0":"Pray first","1":"Then plan"}') ON CONFLICT (sheet_id, user_id) DO UPDATE SET notes = EXCLUDED.notes, updated_at = now();
  IF (SELECT notes ->> '1' FROM study_notes) <> 'Then plan' THEN RAISE EXCEPTION 'her notes are kept'; END IF;
  PERFORM pg_temp.be('b');
  IF (SELECT count(*) FROM study_notes) <> 0 THEN RAISE EXCEPTION 'another read her notes'; END IF;
  UPDATE study_notes SET notes = '{}'; DELETE FROM study_notes;
  BEGIN INSERT INTO study_notes (sheet_id, user_id, notes) VALUES (s, '00000000-0000-4000-a000-0000000a0487', '{}'); RAISE EXCEPTION 'wrote as another'; EXCEPTION WHEN insufficient_privilege THEN NULL; WHEN unique_violation THEN RAISE EXCEPTION 'reached another''s row'; END;
  BEGIN PERFORM study_sheet_put('colg', '{"day":"2031-01-08","points":["x"]}'); RAISE EXCEPTION 'a member put up a sheet'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  RESET ROLE;
  IF (SELECT notes ->> '1' FROM study_notes WHERE sheet_id = s) <> 'Then plan' THEN RAISE EXCEPTION 'another changed her notes'; END IF;
  RAISE NOTICE 'STUDY SHEET SMOKE: PASS';
END $$;
ROLLBACK;
