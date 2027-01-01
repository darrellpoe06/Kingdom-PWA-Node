-- 0494 SMOKE (DR-2648): colors, everything sent together, a nickname, notes, and the church decides. One transaction, ROLLS BACK. PASS prints 'CLOTHES SPEAK SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0494')::uuid, 'authenticated', 'authenticated', k || '494@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b', 'c', 'd']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000000494', 'speak-494', 'L', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT '00000000-0000-4000-b000-000000000494', ('00000000-0000-4000-a000-0000000' || k || '0494')::uuid, r, n FROM (VALUES ('a', 'owner', 'Office Ann'), ('b', 'member', 'Deacon Dan'), ('c', 'member', 'Mia Member')) v(k, r, n);
CREATE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE sql AS $$ SELECT set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0494', 'role', 'authenticated')::text, true) $$;
CREATE FUNCTION pg_temp.must(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION '0494: %', what; END IF; END $$;
SET LOCAL ROLE authenticated;
SELECT pg_temp.be('a'); SELECT set_member_capability('00000000-0000-4000-b000-000000000494', '00000000-0000-4000-a000-0000000b0494', 'write:clothes', true);
DO $$ DECLARE inst uuid := '00000000-0000-4000-b000-000000000494'; one uuid; two uuid; sent uuid; who uuid; x uuid; hat uuid; l jsonb; day text := ((now() AT TIME ZONE 'America/Chicago')::date + 2)::text; BEGIN
  PERFORM pg_temp.be('c');
  one := clothes_offer(inst, '{"what":"Coat","how_many":2,"later":true,"shown":"ministry","colors":["Red"," Red ","Black"]}');
  two := clothes_offer(inst, '{"what":"Boots","later":true,"shown":"church-first","gave_on":"2026-12-30"}');
  PERFORM pg_temp.must(clothes_i_gave(inst) @> '[{"what":"Coat","status":"ready","colors":["Red","Black"]},{"what":"Boots","gave_on":"2026-12-30"}]', 'kept for the giver, with the colors once each');
  PERFORM pg_temp.be('b');
  PERFORM pg_temp.must(clothes_gifts(inst) = '[]' AND clothes_store(inst) = '[]' AND NOT clothes_show(NULL, one, 'x'), 'nobody else sees what was not sent');
  BEGIN PERFORM clothes_show(NULL, one, 'community'); RAISE EXCEPTION '0494: showed what was not sent'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM pg_temp.must(clothes_send(inst, ARRAY[one, two], jsonb_build_object('day', day, 'clock', '10:00')) IS NULL, 'nobody sends another person''s');
  PERFORM pg_temp.be('c');
  BEGIN PERFORM clothes_send(inst, ARRAY[one, two], '{}'); RAISE EXCEPTION '0494: sent with no day'; EXCEPTION WHEN check_violation THEN NULL; END;
  sent := clothes_send(inst, ARRAY[one, two], jsonb_build_object('day', day, 'clock', '10:00', 'where', 'The church'));
  PERFORM pg_temp.must(sent IN (one, two) AND clothes_send(inst, ARRAY[one, two], jsonb_build_object('day', day, 'clock', '10:00')) IS NULL, 'sent once, all together');
  PERFORM pg_temp.must((SELECT count(DISTINCT e ->> 'pickup_at') = 1 AND count(*) = 2 FROM jsonb_array_elements(clothes_i_gave(inst)) e WHERE e ->> 'status' = 'offered' AND e ->> 'meet_where' = 'The church'), 'one day and one place for both');
  PERFORM pg_temp.must(jsonb_array_length(clothes_store(inst)) = 1, 'one was for the store');
  BEGIN PERFORM clothes_show(NULL, one, 'community'); RAISE EXCEPTION '0494: a giver decided'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;

  PERFORM pg_temp.be('b'); -- the church decides, and what the giver asked is kept
  PERFORM pg_temp.must(clothes_show(NULL, one, 'community') AND clothes_show(NULL, two, 'ministry'), 'the church decides');
  PERFORM pg_temp.must(clothes_gifts(inst) @> '[{"what":"Coat","wish":"ministry","shown":"church-first"},{"what":"Boots","wish":"church-first","shown":"ministry"}]', 'and the wish is still shown');
  PERFORM pg_temp.be('d');
  PERFORM pg_temp.must(clothes_store(inst) @> '[{"what":"Coat","colors":["Red","Black"]}]' AND jsonb_array_length(clothes_store(inst)) = 1, 'the community sees the one opened to it');
  PERFORM pg_temp.be('b');
  PERFORM clothes_gift_answer(one, 'received', 2, '');
  PERFORM pg_temp.must((SELECT colors = ARRAY['Red', 'Black'] FROM church_clothes_in WHERE what = 'Coat'), 'the colors go to the shelf with it');

  INSERT INTO church_clothes_in (instance_id, what, how_many, colors, pictures) VALUES (inst, 'Hat', 3, '{Blue}', (SELECT array_agg('p' || n) FROM generate_series(1, 20) n)) RETURNING id INTO hat;
  PERFORM clothes_show(hat, NULL, 'church-first');
  PERFORM pg_temp.must(clothes_chosen(inst) -> 'shows' @> jsonb_build_array(jsonb_build_object('thing', hat, 'shown', 'church-first')), 'a thing off the shelf goes in the store');
  PERFORM pg_temp.be('c');
  SELECT (e ->> 'id')::uuid INTO x FROM jsonb_array_elements(clothes_store(inst)) e WHERE e ->> 'what' = 'Hat';
  PERFORM pg_temp.must((clothes_want(x, 1)) ? 'id', 'and is chosen like any other');
  PERFORM pg_temp.be('b');
  PERFORM pg_temp.must(clothes_chosen(inst) -> 'takes' @> '[{"what":"Hat","from":"The church","church":true}]', 'from the church, to somebody in it');
  PERFORM clothes_let_go((clothes_chosen(inst) #>> '{takes,0,id}')::uuid);
  DELETE FROM church_clothes_in WHERE id = hat;
  PERFORM pg_temp.must(clothes_gifts(inst) @> '[{"what":"Boots"}]' AND NOT clothes_gifts(inst) @> '[{"what":"Hat"}]', 'what the church put in the store does not wait for a giver');
  SELECT (e ->> 'id')::uuid INTO x FROM jsonb_array_elements(clothes_taken_off(inst)) e WHERE e #>> '{was,what}' = 'Hat';
  PERFORM clothes_put_back(x);
  PERFORM pg_temp.must(clothes_chosen(inst) -> 'shows' @> jsonb_build_array(jsonb_build_object('thing', hat)), 'and goes back where it was');

  INSERT INTO church_neighbors (instance_id, first_name, nickname, phone, from_church) VALUES (inst, '', 'Smoke', '555-0100', false) RETURNING id INTO who;
  BEGIN INSERT INTO church_neighbors (instance_id, first_name, last_name) VALUES (inst, ' ', ''); RAISE EXCEPTION '0494: somebody with no name'; EXCEPTION WHEN check_violation THEN NULL; END;
  INSERT INTO church_clothes_notes (instance_id, body, neighbor_id) VALUES (inst, 'Needs a coat', who) RETURNING id INTO x;
  UPDATE church_clothes_notes SET body = 'Needs a coat and boots' WHERE id = x;
  INSERT INTO church_clothes_notes (instance_id, body) VALUES (inst, 'We ran out of gloves') RETURNING id INTO two;
  DELETE FROM church_clothes_notes WHERE id = two;
  l := clothes_taken_off(inst);
  PERFORM pg_temp.must((SELECT count(*) = 2 FROM jsonb_array_elements(l) e WHERE e ->> 'kind' = 'note') AND l @> '[{"kind":"note","who":"Smoke"}]', 'a changed note and one taken off are kept');
  SELECT (e ->> 'id')::uuid INTO two FROM jsonb_array_elements(l) e WHERE e #>> '{was,body}' = 'We ran out of gloves';
  PERFORM clothes_put_back(two);
  PERFORM pg_temp.must((SELECT count(*) = 2 FROM church_clothes_notes WHERE instance_id = inst), 'and it goes back');
  PERFORM neighbor_forget(who);
  PERFORM pg_temp.must(NOT EXISTS (SELECT 1 FROM church_clothes_notes WHERE neighbor_id = who) AND NOT clothes_taken_off(inst)::text LIKE '%Needs a coat%' AND (SELECT nickname || phone = '' FROM church_neighbors WHERE id = who), 'somebody who asks is gone, notes and all');
  PERFORM clothes_choices_put(inst, '{"things":[{"w":"Coat","s":"clothes"}],"sizes":{},"colors":["Red","Teal"]}');
  PERFORM clothes_choices_put(inst, '{"things":[{"w":"Coat","s":"clothes"}],"sizes":{},"colors":["Red"]}', (clothes_choices(inst) ->> 'at')::timestamptz);
  SELECT (e ->> 'id')::uuid INTO x FROM jsonb_array_elements(clothes_taken_off(inst)) e WHERE e ->> 'kind' = 'color';
  PERFORM clothes_put_back(x);
  PERFORM pg_temp.must(clothes_choices(inst) #> '{choices,colors}' = '["Red","Teal"]', 'a color taken off goes back');

  PERFORM pg_temp.be('c');
  PERFORM pg_temp.must(NOT EXISTS (SELECT 1 FROM church_clothes_notes), 'a member reads no note');
  BEGIN INSERT INTO church_clothes_notes (instance_id, body) VALUES (inst, 'x'); RAISE EXCEPTION '0494: a member wrote a note'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SELECT 'CLOTHES SPEAK SMOKE: PASS' AS result;
ROLLBACK;
