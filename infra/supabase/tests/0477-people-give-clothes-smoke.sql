-- 0477 SMOKE (DR-2608): a coat, from the person who gave it to the person who got it. One transaction, ROLLS BACK. PASS prints 'GIVE CLOTHES SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0477')::uuid, 'authenticated', 'authenticated', k || '477@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c', 'd']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000000477', 'give-477', 'G', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT '00000000-0000-4000-b000-000000000477', ('00000000-0000-4000-a000-0000000' || k || '0477')::uuid, r, n FROM (VALUES ('a', 'owner', 'Office Ann'), ('b', 'member', 'Deacon Dan'), ('d', 'member', 'Mia Member')) v(k, r, n);
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
GRANT USAGE ON SCHEMA storage TO authenticated; GRANT SELECT, INSERT, DELETE ON storage.objects TO authenticated;
CREATE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE sql AS $$ SELECT set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0477', 'role', 'authenticated')::text, true) $$;
CREATE FUNCTION pg_temp.must(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION '0477: %', what; END IF; END $$;
CREATE TEMP TABLE k (what text PRIMARY KEY, id uuid); GRANT ALL ON k TO authenticated;
SET LOCAL ROLE authenticated;
SELECT pg_temp.be('a'); SELECT set_member_capability('00000000-0000-4000-b000-000000000477', '00000000-0000-4000-a000-0000000b0477', 'write:clothes', true);
DO $$ DECLARE inst uuid := '00000000-0000-4000-b000-000000000477'; mine text := inst || '/gifts/00000000-0000-4000-a000-0000000c0477/00000000-0000-4000-c000-000000000477.jpg'; g uuid; t uuid; n uuid; BEGIN
  PERFORM pg_temp.be('c'); -- a giver with no seat in the church's app
  INSERT INTO storage.objects (bucket_id, name) VALUES ('church-clothes', mine);
  BEGIN INSERT INTO storage.objects (bucket_id, name) VALUES ('church-clothes', inst || '/other.jpg'); RAISE EXCEPTION '0477: a giver wrote on the ministry''s shelf'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  g := clothes_offer(inst, jsonb_build_object('what', 'Winter coat', 'who_for', 'men', 'size', 'L', 'how_many', 3, 'pictures', jsonb_build_array(mine))); INSERT INTO k VALUES ('gift', g);
  BEGIN PERFORM clothes_offer(inst, jsonb_build_object('what', 'x', 'pictures', jsonb_build_array(inst || '/gifts/00000000-0000-4000-a000-0000000d0477/a.jpg'))); RAISE EXCEPTION '0477: somebody else''s picture was used'; EXCEPTION WHEN check_violation THEN NULL; END;
  PERFORM pg_temp.must(clothes_i_gave(inst) -> 0 ->> 'status' = 'offered' AND clothes_gifts(inst) IS NULL, 'the giver sees their own, and not the list');
  BEGIN PERFORM clothes_gift_answer(g, 'received', 3, ''); RAISE EXCEPTION '0477: a giver answered their own'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM pg_temp.be('d');
  PERFORM pg_temp.must(clothes_gifts(inst) IS NULL AND jsonb_array_length(clothes_i_gave(inst)) = 0 AND NOT clothes_gift_back(g) AND NOT EXISTS (SELECT 1 FROM storage.objects WHERE name = mine), 'a member sees none of it, nor the picture');
  PERFORM pg_temp.be('b');
  PERFORM pg_temp.must(jsonb_array_length(clothes_gifts(inst)) = 1 AND EXISTS (SELECT 1 FROM storage.objects WHERE name = mine) AND NOT EXISTS (SELECT 1 FROM church_clothes_in), 'the deacon sees it and its picture, and it is not on the shelf yet');
  PERFORM pg_temp.must(clothes_gift_answer(g, 'received', 2, 'Two came. Thank you.'), 'he says two came');
  PERFORM pg_temp.must(NOT clothes_gift_answer(g, 'received', 2, ''), 'once');
  SELECT id INTO t FROM church_clothes_in WHERE what = 'Winter coat' AND how_many = 2 AND from_who <> '' AND pictures = ARRAY[mine];
  PERFORM pg_temp.must(t IS NOT NULL, 'now it is on the shelf, with who gave it and the picture');
  INSERT INTO church_neighbors (instance_id, first_name) VALUES (inst, 'Ann') RETURNING id INTO n;
  PERFORM clothes_give(n, jsonb_build_array(jsonb_build_object('thing', t, 'how_many', 1)));
  PERFORM pg_temp.be('c');
  PERFORM pg_temp.must((SELECT (x ->> 'came')::int = 2 AND (x ->> 'went')::int = 1 AND x ->> 'answer_note' = 'Two came. Thank you.' AND x::text NOT LIKE '%Ann%' FROM jsonb_array_elements(clothes_i_gave(inst)) x), 'the giver sees that two came and one has gone to somebody, and never who');
  PERFORM pg_temp.must(NOT clothes_gift_back(g), 'and cannot take it back now');
  DELETE FROM storage.objects WHERE name = mine;
  PERFORM pg_temp.must(EXISTS (SELECT 1 FROM storage.objects WHERE name = mine), 'nor its picture');
  BEGIN PERFORM 1 FROM church_clothes_gifts; RAISE EXCEPTION '0477: read by hand'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM pg_temp.be('b');
  g := NULL; PERFORM pg_temp.be('d'); g := clothes_offer(inst, '{"what":"Socks","how_many":4}'); INSERT INTO k VALUES ('socks', g);
  PERFORM pg_temp.be('b'); PERFORM clothes_gift_answer(g, 'received', NULL, ''); DELETE FROM church_clothes_in WHERE what = 'Socks';
  PERFORM pg_temp.must(clothes_gifts(inst) -> 0 ->> 'what' = 'Socks', 'taken off the shelf by mistake, it waits for an answer again');
END $$;
RESET ROLE;
DO $$ BEGIN
  PERFORM pg_temp.must((SELECT side = 'clothescame' AND user_ids = ARRAY['00000000-0000-4000-a000-0000000c0477']::uuid[] FROM clothes_to_ring((SELECT id FROM k WHERE what = 'gift'))), 'the giver hears it was answered');
  PERFORM pg_temp.must((SELECT side = 'clothes' AND user_ids = ARRAY['00000000-0000-4000-a000-0000000b0477']::uuid[] FROM clothes_to_ring((SELECT id FROM k WHERE what = 'socks'))), 'whoever runs it hears that somebody is giving');
END $$;
SELECT 'GIVE CLOTHES SMOKE: PASS' AS result;
ROLLBACK;
