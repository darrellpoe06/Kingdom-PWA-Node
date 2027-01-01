-- 0472 SMOKE (DR-2593). One transaction, ROLLS BACK. PASS prints 'ASK TO JOIN SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0472')::uuid, 'authenticated', 'authenticated', k || '472@test.local', '', now(), now()
    FROM unnest(ARRAY['a', 'b', 'c', 'd', 'e', 'f']) k ON CONFLICT DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000000472', 'join-472', 'J', 'church'), ('00000000-0000-4000-b000-000000001472', 'other-472', 'O', 'church');
-- a office, b leads media, c on media, d another member, e belongs to no church yet, f owns another church
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT ('00000000-0000-4000-b000-00000000' || i)::uuid, ('00000000-0000-4000-a000-0000000' || k || '0472')::uuid, r, n
  FROM (VALUES ('0472', 'a', 'owner', 'Office Ann'), ('0472', 'b', 'member', 'Lead Bo'), ('0472', 'c', 'member', 'Cam Reed'), ('0472', 'd', 'member', 'Dee Hill'), ('1472', 'f', 'owner', 'Fay Else')) v(i, k, r, n);
INSERT INTO ministry_members (id, instance_id, ministry, user_id, display_name, job, serves_with) VALUES
  ('00000000-0000-4000-c000-000000000001', '00000000-0000-4000-b000-000000000472', 'media', '00000000-0000-4000-a000-0000000b0472', 'Lead Bo', 'leader', NULL),
  ('00000000-0000-4000-c000-000000000002', '00000000-0000-4000-b000-000000000472', 'media', '00000000-0000-4000-a000-0000000c0472', 'Cam Reed', 'member', '00000000-0000-4000-c000-000000000001');
INSERT INTO choir_members (instance_id, user_id, display_name, choir_role) VALUES ('00000000-0000-4000-b000-000000000472', NULL, 'Kay Keys', 'musician'), ('00000000-0000-4000-b000-000000000472', NULL, 'Sol Alto', 'member');
CREATE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE sql AS $$ SELECT set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0472', 'role', 'authenticated')::text, true) $$;
CREATE FUNCTION pg_temp.sees() RETURNS int LANGUAGE sql AS $$ SELECT jsonb_array_length(join_asks('00000000-0000-4000-b000-000000000472')) $$;
CREATE FUNCTION pg_temp.must(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION '0472: %', what; END IF; END $$;
SET LOCAL ROLE authenticated;
DO $$ DECLARE inst uuid := '00000000-0000-4000-b000-000000000472'; a uuid; r jsonb; BEGIN
  PERFORM pg_temp.be('d');
  PERFORM pg_temp.must((SELECT count(*) FROM ministry_teams(inst) WHERE ministry = 'media') = 2, 'a member of the church sees the team');
  PERFORM pg_temp.must((SELECT serves_with IS NOT NULL FROM ministry_teams(inst) WHERE name = 'Cam Reed'), 'and who they serve with');
  PERFORM pg_temp.must((SELECT ministry FROM ministry_teams(inst) WHERE name = 'Kay Keys') = 'band' AND (SELECT ministry FROM ministry_teams(inst) WHERE name = 'Sol Alto') = 'choir', 'musicians and singers are each in their group');
  PERFORM pg_temp.must((SELECT count(*) FROM ministry_members) = 0, 'the roster itself keeps its wall');
  PERFORM pg_temp.be('f'); PERFORM pg_temp.must((SELECT count(*) FROM ministry_teams(inst)) = 0, 'another church sees nobody');
  -- Somebody with an account and no church asks.
  PERFORM pg_temp.be('e');
  r := join_ask(inst, 'media', 'I run sound.'); a := (r ->> 'id')::uuid;
  PERFORM pg_temp.must(a IS NOT NULL, 'an account may ask: ' || r::text);
  PERFORM pg_temp.must((join_ask(inst, 'media', 'And cameras.') ->> 'id')::uuid = a, 'asking twice is the same ask');
  PERFORM pg_temp.must(pg_temp.sees() = 1 AND jsonb_array_length(join_asks(inst) -> 0 -> 'words') = 2, 'they read their own');
  PERFORM pg_temp.must(join_answer(a, 'on-the-team') ->> 'why' = 'not-yours', 'nobody welcomes themselves');
  PERFORM pg_temp.be('d'); PERFORM pg_temp.must(pg_temp.sees() = 0 AND join_say(a, 'hi') ->> 'why' = 'not-yours', 'a member off that team reads and writes nothing');
  PERFORM pg_temp.be('f'); PERFORM pg_temp.must(pg_temp.sees() = 0, 'nor another church');
  PERFORM pg_temp.be('c'); PERFORM pg_temp.must(pg_temp.sees() = 1 AND join_say(a, 'Welcome!') ? 'id', 'the team reads it and writes');
  PERFORM pg_temp.must(join_answer(a, 'on-the-team') ->> 'why' = 'not-yours', 'the team does not decide');
  PERFORM pg_temp.be('a'); PERFORM pg_temp.must(pg_temp.sees() = 1, 'the office reads it');
  PERFORM pg_temp.be('b'); PERFORM pg_temp.must((join_asks(inst) -> 0 ->> 'answers')::boolean, 'its leader may answer');
  PERFORM pg_temp.must(join_answer(a, 'on-the-team') ->> 'status' = 'on-the-team', 'and does');
  PERFORM pg_temp.must(join_answer(a, 'not-now') ->> 'why' = 'answered', 'once');
  PERFORM pg_temp.must((SELECT count(*) FROM ministry_teams(inst) WHERE ministry = 'media') = 3, 'they are on the team');
  PERFORM pg_temp.be('e'); PERFORM pg_temp.must(join_ask(inst, 'media', '') ->> 'why' = 'on-it', 'already on it');
  PERFORM pg_temp.must((SELECT count(*) FROM ministry_teams(inst) WHERE ministry <> 'media') = 0, 'a yes opens their own team (0476) and nothing else of the church');
  BEGIN PERFORM 1 FROM church_join_words; RAISE EXCEPTION '0472: the words were read directly'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM join_to_ring(a); RAISE EXCEPTION '0472: a person asked who hears it'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
DO $$ DECLARE a uuid := (SELECT id FROM church_join_asks WHERE instance_id = '00000000-0000-4000-b000-000000000472'); BEGIN
  PERFORM pg_temp.must((SELECT count(*) FROM join_to_ring(a) WHERE side = 'join' AND user_ids @> ARRAY['00000000-0000-4000-a000-0000000a0472', '00000000-0000-4000-a000-0000000b0472']::uuid[]) = 2, 'the office and the leader hear both words');
  PERFORM pg_temp.must((SELECT count(*) FROM join_to_ring(a) WHERE side = 'joiner' AND user_ids = ARRAY['00000000-0000-4000-a000-0000000e0472']::uuid[]) = 2, 'the person hears the reply and the answer');
  RAISE NOTICE 'ASK TO JOIN SMOKE: PASS';
END $$;
ROLLBACK;
