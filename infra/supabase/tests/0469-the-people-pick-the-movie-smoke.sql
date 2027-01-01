-- 0469 SMOKE -- the people pick the movie (DR-2589). One transaction, ROLLS BACK. PASS prints 'MOVIE VOTE SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0469')::uuid, 'authenticated', 'authenticated', k || '469@test.local', '', now(), now() FROM unnest(ARRAY['b', 'd']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) SELECT '00000000-0000-4000-b000-000000010469', 'colg', 'Vote Smoke', 'church' WHERE NOT EXISTS (SELECT 1 FROM instances WHERE slug = 'colg');
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT i.id, ('00000000-0000-4000-a000-0000000' || k || '0469')::uuid, 'member', k FROM instances i, unnest(ARRAY['b', 'd']) k WHERE i.slug = 'colg' ON CONFLICT DO NOTHING;
INSERT INTO member_capabilities (instance_id, user_id, capability) SELECT i.id, '00000000-0000-4000-a000-0000000d0469', 'write:events' FROM instances i WHERE i.slug = 'colg' ON CONFLICT DO NOTHING;
-- A visitor asks. Nothing is on the list until the church has looked.
SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);
SET LOCAL ROLE anon;
DO $$ DECLARE j jsonb; BEGIN
  j := movie_ask_for('  Smoke Movie One ', 'bible'); IF j <> '{"ok":true,"state":"asked"}' THEN RAISE EXCEPTION 'asked: %', j; END IF;
  j := movie_ask_for('smoke movie one', 'kids'); IF j ->> 'state' <> 'asked' THEN RAISE EXCEPTION 'asked twice: %', j; END IF;
  PERFORM movie_ask_for('Smoke Movie Two', 'nonsense');
  IF movie_ask_for('see https://x.example', 'story') ->> 'why' <> 'title' OR movie_ask_for('  ', 'story') ->> 'why' <> 'title' THEN RAISE EXCEPTION 'a link or nothing was taken'; END IF;
  IF movie_picks_list() @> '[{"title":"Smoke Movie One"}]' THEN RAISE EXCEPTION 'on the list before anybody looked'; END IF;
  BEGIN PERFORM 1 FROM church_movie_picks; RAISE EXCEPTION 'a visitor read what was asked'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM 1 FROM church_movie_votes; RAISE EXCEPTION 'a visitor read the votes'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE; SET LOCAL ROLE authenticated;
-- A plain member reads nothing of it and puts nothing up; whoever runs movie night does.
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000b0469","role":"authenticated"}', true);
DO $$ BEGIN
  UPDATE church_movie_picks SET status = 'up' WHERE title LIKE 'Smoke Movie%'; IF FOUND THEN RAISE EXCEPTION 'a member put one up'; END IF;
END $$;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000d0469","role":"authenticated"}', true);
DO $$ DECLARE n int; BEGIN
  UPDATE church_movie_picks SET status = 'up' WHERE title LIKE 'Smoke Movie%'; GET DIAGNOSTICS n = ROW_COUNT; IF n <> 2 THEN RAISE EXCEPTION 'two were asked, % went up', n; END IF;
  BEGIN PERFORM 1 FROM church_movie_votes; RAISE EXCEPTION 'whoever runs it read who voted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE; SELECT set_config('request.jwt.claims', '{"role":"anon"}', true); SET LOCAL ROLE anon;
DO $$ DECLARE one uuid; two uuid; j jsonb; a text := 'phone-a-1234567890'; b text := 'phone-b-1234567890'; BEGIN
  SELECT (v ->> 'id')::uuid INTO one FROM jsonb_array_elements(movie_picks_list()) v WHERE v ->> 'title' = 'Smoke Movie One';
  SELECT (v ->> 'id')::uuid INTO two FROM jsonb_array_elements(movie_picks_list()) v WHERE v ->> 'title' = 'Smoke Movie Two' AND v ->> 'kind' = 'story';
  PERFORM movie_vote(two, a, true); PERFORM movie_vote(two, a, true); PERFORM movie_vote(two, b, true); PERFORM movie_vote(one, a, true);
  IF movie_vote(one, 'short', true) ->> 'why' <> 'mark' THEN RAISE EXCEPTION 'a vote with no phone'; END IF;
  SELECT jsonb_agg(v) INTO j FROM jsonb_array_elements(movie_picks_list(b)) v WHERE v ->> 'title' LIKE 'Smoke Movie%';
  IF j -> 0 ->> 'title' <> 'Smoke Movie Two' OR (j -> 0 ->> 'votes')::int <> 2 OR (j -> 0 ->> 'mine')::boolean IS NOT TRUE OR (j -> 1 ->> 'mine')::boolean THEN RAISE EXCEPTION 'the order, the count or mine: %', j; END IF;
  IF (movie_vote(two, b, false) ->> 'votes')::int <> 1 THEN RAISE EXCEPTION 'a vote could not be taken back'; END IF;
  IF movie_ask_for('Smoke movie two', 'story') ->> 'state' <> 'up' THEN RAISE EXCEPTION 'already up was not said'; END IF;
  RAISE NOTICE 'MOVIE VOTE SMOKE: PASS';
END $$;
RESET ROLE;
ROLLBACK;
