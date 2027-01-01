-- 0493 SMOKE (DR-2644): a record of the work is never erased. One transaction, ROLLS BACK. PASS prints 'CLOTHES KEPT SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0493')::uuid, 'authenticated', 'authenticated', k || '493@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000000493', 'kept-493', 'L', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT '00000000-0000-4000-b000-000000000493', ('00000000-0000-4000-a000-0000000' || k || '0493')::uuid, r, n FROM (VALUES ('a', 'owner', 'Office Ann'), ('b', 'member', 'Deacon Dan'), ('c', 'member', 'Mia Member')) v(k, r, n);
CREATE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE sql AS $$ SELECT set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0493', 'role', 'authenticated')::text, true) $$;
CREATE FUNCTION pg_temp.must(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION '0493: %', what; END IF; END $$;
SET LOCAL ROLE authenticated;
SELECT pg_temp.be('a'); SELECT set_member_capability('00000000-0000-4000-b000-000000000493', '00000000-0000-4000-a000-0000000b0493', 'write:clothes', true);
DO $$ DECLARE inst uuid := '00000000-0000-4000-b000-000000000493'; coat uuid; who uuid; gave uuid; x uuid; at_ timestamptz; l jsonb; BEGIN
  PERFORM pg_temp.be('b');
  INSERT INTO church_clothes_in (instance_id, what, how_many, size) VALUES (inst, 'Coat', 2, 'L') RETURNING id INTO coat;
  INSERT INTO church_neighbors (instance_id, first_name) VALUES (inst, 'Ruth') RETURNING id INTO who;
  PERFORM clothes_give(who, jsonb_build_array(jsonb_build_object('thing', coat, 'how_many', 1)));
  SELECT id INTO gave FROM church_clothes_out WHERE neighbor_id = who;
  PERFORM clothes_take_back(gave);
  DELETE FROM church_clothes_in WHERE id = coat;
  l := clothes_taken_off(inst);
  PERFORM pg_temp.must(jsonb_array_length(l) = 2 AND l #>> '{0,was,what}' = 'Coat' AND l #>> '{0,off_by}' = 'Deacon Dan' AND l #>> '{1,who}' = 'Ruth', 'both are kept, with who took them off');
  BEGIN PERFORM clothes_put_back((l #>> '{1,id}')::uuid); RAISE EXCEPTION '0493: given before it came'; EXCEPTION WHEN check_violation THEN NULL; END;
  PERFORM clothes_put_back((l #>> '{0,id}')::uuid); PERFORM clothes_put_back((l #>> '{0,id}')::uuid); PERFORM clothes_put_back((l #>> '{1,id}')::uuid);
  PERFORM pg_temp.must((SELECT how_many = 2 AND size = 'L' FROM church_clothes_in WHERE id = coat) AND (SELECT neighbor_id = who FROM church_clothes_out WHERE id = gave), 'put back exactly as it was, once');
  PERFORM pg_temp.must((clothes_taken_off(inst) #>> '{0,back_by}') = 'Deacon Dan', 'and that it went back is kept too');
  at_ := clothes_choices_put(inst, '{"things":[{"w":"Hat","s":"one"},{"w":"Coat","s":"clothes"}],"sizes":{"clothes.men":["M","L"]}}');
  at_ := clothes_choices_put(inst, '{"things":[{"w":"Coat","s":"clothes"}],"sizes":{"clothes.men":["M"]}}', at_);
  PERFORM pg_temp.must((SELECT count(*) = 2 FROM jsonb_array_elements(clothes_taken_off(inst)) e WHERE e ->> 'kind' IN ('thing', 'size')), 'a choice and a size taken off are kept');
  FOR x IN SELECT (e ->> 'id')::uuid FROM jsonb_array_elements(clothes_taken_off(inst)) e WHERE e ->> 'kind' IN ('thing', 'size') LOOP PERFORM clothes_put_back(x); END LOOP;
  PERFORM pg_temp.must(clothes_choices(inst) #> '{choices}' = '{"things":[{"w":"Coat","s":"clothes"},{"w":"Hat","s":"one"}],"sizes":{"clothes.men":["M","L"]}}', 'and go back on the list');
  PERFORM pg_temp.must(jsonb_array_length(clothes_taken_off(inst)) = 4, 'nothing ever leaves the record');
  PERFORM pg_temp.be('c');
  BEGIN PERFORM clothes_taken_off(inst); RAISE EXCEPTION '0493: a member read it'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM clothes_put_back(x); RAISE EXCEPTION '0493: a member put back'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN DELETE FROM church_clothes_off; RAISE EXCEPTION '0493: the record was erased'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SELECT 'CLOTHES KEPT SMOKE: PASS' AS result;
ROLLBACK;
