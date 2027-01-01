-- 0490 SMOKE (DR-2639): the deacon's own list. One transaction, ROLLS BACK. PASS prints 'CLOTHES LIST SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0490')::uuid, 'authenticated', 'authenticated', k || '490@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000000490', 'list-490', 'L', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT '00000000-0000-4000-b000-000000000490', ('00000000-0000-4000-a000-0000000' || k || '0490')::uuid, r, n FROM (VALUES ('a', 'owner', 'Office Ann'), ('b', 'member', 'Deacon Dan'), ('c', 'member', 'Mia Member')) v(k, r, n);
CREATE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE sql AS $$ SELECT set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0490', 'role', 'authenticated')::text, true) $$;
CREATE FUNCTION pg_temp.must(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION '0490: %', what; END IF; END $$;
SET LOCAL ROLE authenticated;
SELECT pg_temp.be('a'); SELECT set_member_capability('00000000-0000-4000-b000-000000000490', '00000000-0000-4000-a000-0000000b0490', 'write:clothes', true);
DO $$ DECLARE inst uuid := '00000000-0000-4000-b000-000000000490'; one jsonb := '{"things":[{"w":"Winter coat","s":"clothes"}],"sizes":{"clothes.men":["M","L"]}}'; two jsonb := '{"things":[{"w":"Choir robe","s":"clothes"}],"sizes":{}}'; at_ timestamptz; BEGIN
  PERFORM pg_temp.must(clothes_choices(inst) IS NULL, 'nobody has changed it yet');
  PERFORM pg_temp.be('c');
  BEGIN PERFORM clothes_choices_put(inst, one); RAISE EXCEPTION '0490: a member changed the list'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM pg_temp.be('b'); at_ := clothes_choices_put(inst, one);
  PERFORM pg_temp.must(at_ IS NOT NULL, 'the deacon changes it');
  PERFORM pg_temp.must(clothes_choices_put(inst, two, NULL) IS NULL AND clothes_choices_put(inst, two, at_ - interval '1 second') IS NULL, 'an older look never writes over a newer list');
  PERFORM pg_temp.must(clothes_choices_put(inst, two, at_) > at_, 'from the newest look it does');
  BEGIN PERFORM clothes_choices_put(inst, '{"things":[],"sizes":{}}', (clothes_choices(inst) ->> 'at')::timestamptz); RAISE EXCEPTION '0490: an empty list was kept'; EXCEPTION WHEN check_violation THEN NULL; END;
  PERFORM pg_temp.be('c'); PERFORM pg_temp.must(clothes_choices(inst) #>> '{choices,things,0,w}' = 'Choir robe', 'whoever is giving sees his list');
  BEGIN PERFORM 1 FROM church_clothes_choices; RAISE EXCEPTION '0490: read by hand'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SET LOCAL ROLE anon; SELECT pg_temp.must(clothes_choices('00000000-0000-4000-b000-000000000490') IS NOT NULL, 'and so does somebody not signed in');
DO $$ BEGIN PERFORM clothes_choices_put('00000000-0000-4000-b000-000000000490', '{}'); RAISE EXCEPTION '0490: anon wrote'; EXCEPTION WHEN insufficient_privilege THEN NULL; END $$;
RESET ROLE;
SELECT 'CLOTHES LIST SMOKE: PASS' AS result;
ROLLBACK;
