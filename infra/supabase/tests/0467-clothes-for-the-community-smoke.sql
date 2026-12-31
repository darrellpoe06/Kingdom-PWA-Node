-- 0467 SMOKE -- clothes for the community (DR-2586). One transaction, ROLLS BACK. PASS prints 'CLOTHES SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0467')::uuid, 'authenticated', 'authenticated', k || '467@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c', 'd']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010467', 'clothes-a-467', 'A', 'church'), ('00000000-0000-4000-b000-000000020467', 'clothes-b-467', 'B', 'church') ON CONFLICT DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES
  ('00000000-0000-4000-b000-000000010467', '00000000-0000-4000-a000-0000000a0467', 'owner', 'Owner'), ('00000000-0000-4000-b000-000000010467', '00000000-0000-4000-a000-0000000b0467', 'member', 'Member'),
  ('00000000-0000-4000-b000-000000010467', '00000000-0000-4000-a000-0000000d0467', 'member', 'Deacon'), ('00000000-0000-4000-b000-000000020467', '00000000-0000-4000-a000-0000000c0467', 'owner', 'Other') ON CONFLICT DO NOTHING;
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
GRANT USAGE ON SCHEMA storage TO authenticated;
GRANT SELECT, INSERT ON storage.objects TO authenticated;
-- The owner gives the deacon this one ministry, the way the app does it.
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000a0467","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;
SELECT set_member_capability('00000000-0000-4000-b000-000000010467', '00000000-0000-4000-a000-0000000d0467', 'write:clothes', true);
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000d0467","role":"authenticated"}', true);
DO $$ DECLARE i uuid := '00000000-0000-4000-b000-000000010467'; coat uuid := '00000000-0000-4000-c000-000000010467'; ann uuid := '00000000-0000-4000-c000-000000020467'; o uuid; BEGIN
  INSERT INTO church_clothes_in (id, instance_id, what, who_for, size, how_many, how_came, from_who) VALUES (coat, i, 'Winter coat', 'men', 'L', 3, 'dropped_off', 'A family');
  INSERT INTO church_neighbors (id, instance_id, first_name, staying, place) VALUES (ann, i, 'Ann', 'shelter', 'The shelter downtown');
  IF clothes_give(ann, jsonb_build_array(jsonb_build_object('thing', coat, 'how_many', 2), jsonb_build_object('thing', NULL, 'what', 'Socks', 'how_many', 3))) <> 5 THEN RAISE EXCEPTION 'five were given'; END IF;
  BEGIN PERFORM clothes_give(ann, jsonb_build_array(jsonb_build_object('thing', NULL, 'what', 'Hat', 'how_many', 1), jsonb_build_object('thing', coat, 'how_many', 2))); RAISE EXCEPTION 'more than was left went out'; EXCEPTION WHEN check_violation THEN NULL; END;
  IF (SELECT sum(how_many) FROM church_clothes_out WHERE neighbor_id = ann) <> 5 THEN RAISE EXCEPTION 'half of it was kept'; END IF;
  BEGIN UPDATE church_clothes_in SET how_many = 1 WHERE id = coat; RAISE EXCEPTION 'fewer came in than went out'; EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN PERFORM clothes_give(ann, jsonb_build_array(jsonb_build_object('thing', coat, 'how_many', 1)), current_date + 5); RAISE EXCEPTION 'given on a day to come'; EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN INSERT INTO church_clothes_out (instance_id, neighbor_id, what, how_many) VALUES (i, ann, 'x', 1); RAISE EXCEPTION 'written past the count'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  SELECT id INTO o FROM church_clothes_out WHERE thing_id = coat; PERFORM clothes_take_back(o);
  PERFORM clothes_give(ann, jsonb_build_array(jsonb_build_object('thing', coat, 'how_many', 3)));
  INSERT INTO storage.objects (bucket_id, name) VALUES ('church-clothes', i || '/coat.jpg');
  IF (SELECT count(*) FROM storage.objects WHERE bucket_id = 'church-clothes') <> 1 THEN RAISE EXCEPTION 'his own picture did not open'; END IF;
END $$;
-- Another member of the same church, and another church's owner: nothing at all.
DO $$ DECLARE u text; ann uuid := '00000000-0000-4000-c000-000000020467'; BEGIN
  FOREACH u IN ARRAY ARRAY['b', 'c'] LOOP
    PERFORM set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || u || '0467', 'role', 'authenticated')::text, true);
    IF (SELECT count(*) FROM church_neighbors) + (SELECT count(*) FROM church_clothes_in) + (SELECT count(*) FROM church_clothes_out) + (SELECT count(*) FROM storage.objects WHERE bucket_id = 'church-clothes') <> 0 THEN RAISE EXCEPTION '% read who was helped', u; END IF;
    BEGIN PERFORM clothes_give(ann, '[{"what":"Hat","how_many":1}]'); RAISE EXCEPTION '% gave', u; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    BEGIN PERFORM neighbor_forget(ann); RAISE EXCEPTION '% forgot her', u; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    BEGIN INSERT INTO church_neighbors (instance_id, first_name) VALUES ('00000000-0000-4000-b000-000000010467', 'X'); RAISE EXCEPTION '% wrote somebody in', u; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  END LOOP;
END $$;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000a0467","role":"authenticated"}', true);
DO $$ DECLARE ann uuid := '00000000-0000-4000-c000-000000020467'; BEGIN
  PERFORM neighbor_forget(ann);
  IF (SELECT first_name || place FROM church_neighbors WHERE id = ann) <> 'Not kept' OR (SELECT sum(how_many) FROM church_clothes_out WHERE neighbor_id = ann) <> 6 THEN RAISE EXCEPTION 'she was kept, or the count was lost'; END IF;
  BEGIN PERFORM clothes_give(ann, '[{"what":"Hat","how_many":1}]'); RAISE EXCEPTION 'given to nobody'; EXCEPTION WHEN check_violation THEN NULL; END;
  RAISE NOTICE 'CLOTHES SMOKE: PASS';
END $$;
RESET ROLE;
ROLLBACK;
