-- 0461 SMOKE -- a clock for every service (DR-2570). One transaction, ROLLS BACK. PASS prints 'SERVICE CLOCK SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0461')::uuid, 'authenticated', 'authenticated', k || '461@test.local', '', now(), now()
    FROM unnest(ARRAY['a', 'b', 'c', 'd']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES
  ('00000000-0000-4000-b000-000000010461', 'clock-smoke-461', 'Clock Smoke', 'church'), ('00000000-0000-4000-b000-000000020461', 'clock-other-461', 'Other', 'church') ON CONFLICT (id) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES
  ('00000000-0000-4000-b000-000000010461', '00000000-0000-4000-a000-0000000a0461', 'owner', 'Owner'),
  ('00000000-0000-4000-b000-000000010461', '00000000-0000-4000-a000-0000000b0461', 'member', 'Member'),
  ('00000000-0000-4000-b000-000000020461', '00000000-0000-4000-a000-0000000c0461', 'owner', 'Other') ON CONFLICT DO NOTHING;
INSERT INTO church_service_programs (instance_id, service_date, service_type, title, start_time)
  SELECT '00000000-0000-4000-b000-000000010461', (t AT TIME ZONE 'America/Chicago')::date, 'special', 'Smoke Service', to_char(t AT TIME ZONE 'America/Chicago', 'HH24:MI') FROM (SELECT now() + interval '2 hours' AS t) x;
INSERT INTO church_wall_screens (instance_id, name, key_hash) VALUES ('00000000-0000-4000-b000-000000010461', 'Wall', sha256(convert_to('smoke-key-461', 'UTF8')));

SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);
SET LOCAL ROLE anon;
DO $$ DECLARE j jsonb; BEGIN
  j := wall_next_service('smoke-key-461');
  IF j ->> 'title' IS DISTINCT FROM 'Smoke Service' OR abs(extract(epoch FROM (j ->> 'starts_at')::timestamptz - now()) - 7200) > 61 THEN RAISE EXCEPTION 'the wall read the wrong service: %', j; END IF;
  IF wall_next_service('nobody') IS NOT NULL THEN RAISE EXCEPTION 'a key nobody holds was answered'; END IF;
  BEGIN PERFORM church_clock('00000000-0000-4000-b000-000000010461'); RAISE EXCEPTION 'a stranger read the clock'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;

SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000b0461","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;
DO $$ DECLARE j jsonb; n int; BEGIN
  j := church_clock('00000000-0000-4000-b000-000000010461');
  IF (j ->> 'may')::boolean OR j -> 'running' <> 'null'::jsonb OR j -> 'service' ->> 'title' <> 'Smoke Service' THEN RAISE EXCEPTION 'a member read %', j; END IF;
  BEGIN PERFORM church_clock_start('00000000-0000-4000-b000-000000010461', 'x', 5); RAISE EXCEPTION 'a member started the clock'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN INSERT INTO church_clocks (instance_id, title, minutes) VALUES ('00000000-0000-4000-b000-000000010461', 'x', 5); RAISE EXCEPTION 'a member wrote a clock'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000c0461","role":"authenticated"}', true);
DO $$ BEGIN
  IF church_clock('00000000-0000-4000-b000-000000010461') IS NOT NULL THEN RAISE EXCEPTION 'another church read the clock'; END IF;
  BEGIN PERFORM church_clock_set('00000000-0000-4000-b000-000000010461', 5); RAISE EXCEPTION 'another church set the clock'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000a0461","role":"authenticated"}', true);
DO $$ DECLARE j jsonb; n int; BEGIN
  PERFORM church_clock_start('00000000-0000-4000-b000-000000010461', 'The speaker', 30);
  PERFORM church_clock_start('00000000-0000-4000-b000-000000010461', 'The message', 40);
  SELECT count(*) INTO n FROM church_clocks WHERE instance_id = '00000000-0000-4000-b000-000000010461' AND ended_at IS NULL;
  IF n <> 1 THEN RAISE EXCEPTION '% clocks run at once', n; END IF;
  PERFORM church_clock_set('00000000-0000-4000-b000-000000010461', 45);
  j := church_clock('00000000-0000-4000-b000-000000010461') -> 'running';
  IF j ->> 'title' <> 'The message' OR (j ->> 'minutes')::int <> 45 OR j ->> 'by' <> 'hand' THEN RAISE EXCEPTION 'the clock says %', j; END IF;
  PERFORM church_clock_set('00000000-0000-4000-b000-000000010461', NULL, true);
  IF church_clock('00000000-0000-4000-b000-000000010461') -> 'running' <> 'null'::jsonb THEN RAISE EXCEPTION 'it is done and still runs'; END IF;
  SELECT count(*) INTO n FROM church_clocks WHERE instance_id = '00000000-0000-4000-b000-000000010461' AND ended_at IS NOT NULL;
  IF n <> 2 THEN RAISE EXCEPTION 'what it took was not kept'; END IF;
END $$;
RESET ROLE;
-- A planned service on the wall is the clock, with nobody pressing anything.
WITH p AS (INSERT INTO church_wall_plans (instance_id, name, starts_at, parts) VALUES ('00000000-0000-4000-b000-000000010461', 'Smoke', now(), '[{"id":"one","title":"The Word","minutes":35,"goes":"press"}]') RETURNING id)
INSERT INTO church_walls (instance_id, plan_id, plan_part, plan_since) SELECT '00000000-0000-4000-b000-000000010461', id, 'one', now() FROM p;
SET LOCAL ROLE authenticated;
DO $$ DECLARE j jsonb; BEGIN
  j := church_clock('00000000-0000-4000-b000-000000010461') -> 'running';
  IF j ->> 'by' IS DISTINCT FROM 'plan' OR j ->> 'title' <> 'The Word' OR (j ->> 'minutes')::numeric <> 35 THEN RAISE EXCEPTION 'the planned part is not the clock: %', j; END IF;
  RAISE NOTICE 'SERVICE CLOCK SMOKE: PASS';
END $$;
RESET ROLE;
ROLLBACK;
