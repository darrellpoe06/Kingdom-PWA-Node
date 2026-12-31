-- 0465 SMOKE -- movie night has seats (DR-2583). One transaction, ROLLS BACK. PASS prints 'MOVIE NIGHT SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0465')::uuid, 'authenticated', 'authenticated', k || '464@test.local', '', now(), now()
    FROM unnest(ARRAY['a', 'b', 'c', 'd']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) SELECT '00000000-0000-4000-b000-000000010465', 'colg', 'Movie Smoke', 'church' WHERE NOT EXISTS (SELECT 1 FROM instances WHERE slug = 'colg');
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000020465', 'movie-other-464', 'Other', 'church') ON CONFLICT DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name)
  SELECT i.id, ('00000000-0000-4000-a000-0000000' || x.k || '0465')::uuid, x.r, x.k FROM (VALUES ('a', 'owner'), ('b', 'member'), ('d', 'member')) x(k, r), instances i WHERE i.slug = 'colg'
  UNION ALL SELECT '00000000-0000-4000-b000-000000020465', '00000000-0000-4000-a000-0000000c0465', 'owner', 'Other' ON CONFLICT DO NOTHING;
INSERT INTO member_capabilities (instance_id, user_id, capability, granted_by) SELECT i.id, '00000000-0000-4000-a000-0000000d0465', 'write:events', '00000000-0000-4000-a000-0000000a0465' FROM instances i WHERE i.slug = 'colg' ON CONFLICT DO NOTHING;

-- One day at the main church: a service at 11, a rental in the evening, another across the street, one only asked for, and one with no times.
INSERT INTO church_service_programs (instance_id, service_date, service_type, title, start_time, target_minutes) SELECT i.id, '2031-03-04', 'special', 'Smoke Service', '11:00', 120 FROM instances i WHERE i.slug = 'colg';
INSERT INTO venue_bookings (instance_id, campus, space_id, event_title, requester_name, event_date, start_time, end_time, status)
  SELECT i.id, x.* FROM instances i, (VALUES ('north', 'north-whole', 'Smoke Wedding', 'W', DATE '2031-03-04', '19:00', '21:00', 'requested'), ('south', 'south-sanctuary', 'Smoke Dinner', 'D', DATE '2031-03-04', '14:00', '17:00', 'requested'),
    ('north', 'north-sanctuary', 'Smoke Asked', 'A', DATE '2031-03-04', '14:00', '17:00', 'requested'), ('north', 'north-sanctuary', 'Smoke All Day', 'L', DATE '2031-03-05', NULL, NULL, 'requested')) x WHERE i.slug = 'colg';
UPDATE venue_bookings SET status = 'scheduled' WHERE event_title IN ('Smoke Wedding', 'Smoke Dinner', 'Smoke All Day');
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000d0465","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;
CREATE FUNCTION pg_temp.opens(p_at text, p_space text) RETURNS text LANGUAGE plpgsql AS $$ BEGIN
  INSERT INTO church_movie_nights (instance_id, title, starts_at, minutes, space, min_cents, permission, permission_note, room, status)
    SELECT id, 'Smoke Movie', p_at::timestamp AT TIME ZONE 'America/Chicago', 180, p_space, 0, 'ours', 'ours', '{"sections":[{"name":"All","rows":[2]}]}', 'open' FROM instances WHERE slug = 'colg';
  RAISE EXCEPTION 'opened'; EXCEPTION WHEN OTHERS THEN RETURN SQLERRM; END $$;
DO $$ DECLARE j jsonb; BEGIN
  IF pg_temp.opens('2031-03-04 12:00', 'north-sanctuary') <> 'clash: Smoke Service' THEN RAISE EXCEPTION 'over a service: %', pg_temp.opens('2031-03-04 12:00', 'north-sanctuary'); END IF;
  IF pg_temp.opens('2031-03-04 17:00', 'north-sanctuary') <> 'clash: Smoke Wedding' THEN RAISE EXCEPTION 'over a rental of the whole church'; END IF;
  IF pg_temp.opens('2031-03-04 13:00', 'north-sanctuary') <> 'opened' THEN RAISE EXCEPTION 'the same day, another time: %', pg_temp.opens('2031-03-04 13:00', 'north-sanctuary'); END IF;
  IF pg_temp.opens('2031-03-04 14:00', 'south-sanctuary') <> 'clash: Smoke Dinner' THEN RAISE EXCEPTION 'across the street, the same room'; END IF;
  IF pg_temp.opens('2031-03-04 11:00', 'south-sanctuary') <> 'opened' THEN RAISE EXCEPTION 'across the street from a service: %', pg_temp.opens('2031-03-04 11:00', 'south-sanctuary'); END IF;
  IF pg_temp.opens('2031-03-05 19:00', 'north-sanctuary') <> 'clash: Smoke All Day' THEN RAISE EXCEPTION 'a rental with no times holds its day'; END IF;
  j := church_rooms_held((SELECT id FROM instances WHERE slug = 'colg'), '2031-03-04', '2031-03-04');
  IF jsonb_array_length(j) <> 4 OR j -> 0 ->> 'title' <> 'Smoke Service' THEN RAISE EXCEPTION 'the day says %', j; END IF;
END $$;
RESET ROLE;

SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000d0465","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;
DO $$ DECLARE c uuid; i uuid := (SELECT id FROM instances WHERE slug = 'colg'); BEGIN
  INSERT INTO church_movie_causes (id, instance_id, name, goal_cents) VALUES ('00000000-0000-4000-c000-000000010465', i, 'A bigger screen', 100000);
  INSERT INTO church_movie_nights (id, instance_id, title, starts_at, cause_id, room) VALUES ('00000000-0000-4000-c000-000000020465', i, 'The Secret Title', now() + interval '3 days', '00000000-0000-4000-c000-000000010465', '{"sections":[{"name":"Left","rows":[3,2]},{"name":"Right","rows":[2]}],"off":["1-2-2"]}');
  BEGIN UPDATE church_movie_nights SET status = 'open' WHERE id = '00000000-0000-4000-c000-000000020465'; RAISE EXCEPTION 'it opened with nobody''s permission'; EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN UPDATE church_movie_nights SET status = 'open', permission = 'church_license', permission_note = 'CVLI 1' WHERE id = '00000000-0000-4000-c000-000000020465'; RAISE EXCEPTION 'the yearly license took a gift for a seat'; EXCEPTION WHEN check_violation THEN NULL; END;
  UPDATE church_movie_nights SET status = 'open', permission = 'event_license', permission_note = 'Swank 1' WHERE id = '00000000-0000-4000-c000-000000020465';
END $$;
RESET ROLE;

SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);
SET LOCAL ROLE anon;
DO $$ DECLARE j jsonb; k text; n uuid := '00000000-0000-4000-c000-000000020465'; BEGIN
  SELECT v INTO j FROM jsonb_array_elements(movie_nights_open()) v WHERE v ->> 'id' = n::text;
  IF j ->> 'title' <> 'Movie night' OR j::text LIKE '%Secret%' THEN RAISE EXCEPTION 'the title was told'; END IF;
  IF movie_seats_ask(n, 'Ann', '217-555-0101', ARRAY['1-1-1', '1-1-2'], 2, 900) ->> 'why' <> 'gift' THEN RAISE EXCEPTION 'two seats went for nine dollars'; END IF;
  IF movie_seats_ask(n, 'Ann', '217-555-0101', ARRAY['1-2-2'], 1, 500) ->> 'why' <> 'seat' THEN RAISE EXCEPTION 'a closed seat was given'; END IF;
  IF movie_seats_ask(n, 'Ann', 'nothing', ARRAY['1-1-1'], 1, 500) ->> 'why' <> 'who' THEN RAISE EXCEPTION 'no way to reach them'; END IF;
  j := movie_seats_ask(n, 'Ann', '(217) 555-0101', ARRAY['1-1-1', '1-1-2'], 2, 1000); k := j ->> 'code';
  IF NOT (j ->> 'ok')::boolean OR length(k) <> 8 THEN RAISE EXCEPTION 'she could not have her seats: %', j; END IF;
  j := movie_seats_ask(n, 'Bob', 'bob@test.local', ARRAY['1-1-2', '1-1-3'], 2, 1000);
  IF j ->> 'why' <> 'taken' OR j -> 'seats' <> '["1-1-2"]' THEN RAISE EXCEPTION 'one seat went twice: %', j; END IF;
  IF NOT (movie_seats_ask(n, 'Cal', 'cal@test.local', NULL, 4, 0) ->> 'ok')::boolean THEN RAISE EXCEPTION 'somebody was turned away'; END IF;
  IF movie_seats_ask(n, 'Ann', '1 217 555 0101', NULL, 9, 0) ->> 'why' <> 'many' THEN RAISE EXCEPTION 'one person took more than ten'; END IF;
  j := movie_seats_mine(lower(k)); IF j ->> 'state' <> 'waiting' OR j ? 'name' OR j ? 'reach' THEN RAISE EXCEPTION 'her own seats say %', j; END IF;
  IF movie_seats_mine('ZZZZZZZZ') IS NOT NULL THEN RAISE EXCEPTION 'a made-up code was answered'; END IF;
  BEGIN PERFORM 1 FROM church_movie_holds; RAISE EXCEPTION 'a stranger read who is coming'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM movie_night_list(n); RAISE EXCEPTION 'a stranger read the list'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM set_config('smoke.code', k, true);
END $$;
RESET ROLE;
SELECT set_config('smoke.hold', (SELECT id::text FROM church_movie_holds WHERE code = current_setting('smoke.code')), true);

-- Runs the night, and is not the office: who is coming, and no amount.
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000d0465","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;
DO $$ DECLARE j jsonb; h uuid := current_setting('smoke.hold')::uuid; BEGIN
  j := movie_night_list('00000000-0000-4000-c000-000000020465');
  IF jsonb_array_length(j) <> 2 OR j::text LIKE '%cents%' THEN RAISE EXCEPTION 'the list says %', j; END IF;
  BEGIN PERFORM movie_hold_mark(h, 'got', 1000); RAISE EXCEPTION 'a helper marked a gift'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM movie_hold_mark(h, 'came');
  IF (SELECT count(*) FROM church_movie_holds) <> 0 THEN RAISE EXCEPTION 'a helper read the amounts'; END IF;
  BEGIN UPDATE church_movie_nights SET room = '{"sections":[{"name":"Left","rows":[1]}]}' WHERE id = '00000000-0000-4000-c000-000000020465'; RAISE EXCEPTION 'a held seat was taken out'; EXCEPTION WHEN check_violation THEN NULL; END;
END $$;
-- A member, and another church.
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000b0465","role":"authenticated"}', true);
DO $$ BEGIN
  IF movie_night_list('00000000-0000-4000-c000-000000020465') <> '[]' OR (SELECT count(*) FROM church_movie_nights) <> 0 THEN RAISE EXCEPTION 'a member read the list'; END IF;
  BEGIN PERFORM movie_hold_mark(current_setting('smoke.hold')::uuid, 'came'); RAISE EXCEPTION 'a member marked it'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000c0465","role":"authenticated"}', true);
DO $$ BEGIN
  IF church_rooms_held((SELECT instance_id FROM church_movie_nights LIMIT 1), '2031-03-04', '2031-03-04') <> '[]' OR movie_night_list('00000000-0000-4000-c000-000000020465') <> '[]' OR (SELECT count(*) FROM church_movie_causes) <> 0 THEN RAISE EXCEPTION 'another church read it'; END IF;
  BEGIN PERFORM movie_hold_mark(current_setting('smoke.hold')::uuid, 'let_go'); RAISE EXCEPTION 'another church let it go'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000a0465","role":"authenticated"}', true);
DO $$ DECLARE j jsonb; BEGIN
  PERFORM movie_hold_mark(current_setting('smoke.hold')::uuid, 'got', 1500);
  SELECT v INTO j FROM jsonb_array_elements(movie_nights_open()) v WHERE v ->> 'id' = '00000000-0000-4000-c000-000000020465';
  IF (j -> 'cause' ->> 'got_cents')::int <> 1500 THEN RAISE EXCEPTION 'the cause says %', j -> 'cause'; END IF;
  IF movie_seats_mine(current_setting('smoke.code')) ->> 'state' <> 'got' OR movie_seats_let_go(current_setting('smoke.code')) THEN RAISE EXCEPTION 'given, and it was let go'; END IF;
END $$;
RESET ROLE;
-- A seat asked for and never given toward opens again.
SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);
SELECT set_config('smoke.two', movie_seats_ask('00000000-0000-4000-c000-000000020465', 'Dee', 'dee@test.local', ARRAY['2-1-1'], 1, 500) ->> 'code', true);
UPDATE church_movie_holds SET until = now() - interval '1 minute' WHERE code = current_setting('smoke.two');
SET LOCAL ROLE anon;
DO $$ BEGIN
  IF movie_seats_mine(current_setting('smoke.two')) ->> 'state' <> 'ran_out' THEN RAISE EXCEPTION 'the time never ran out'; END IF;
  IF NOT (movie_seats_ask('00000000-0000-4000-c000-000000020465', 'Eve', 'eve@test.local', ARRAY['2-1-1'], 1, 500) ->> 'ok')::boolean THEN RAISE EXCEPTION 'the seat never opened again'; END IF;
  RAISE NOTICE 'MOVIE NIGHT SMOKE: PASS';
END $$;
RESET ROLE;
ROLLBACK;
