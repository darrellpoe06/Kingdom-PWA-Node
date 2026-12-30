-- 0389 smoke: sources are kept and never changed; a member's note is not copied; one word redoes
-- many; only the steward may ask, read or undo. Rolls back.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.say(who uuid, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', who, 'role', 'authenticated')::text, true); PERFORM set_config('role', 'authenticated', true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege OR check_violation OR invalid_parameter_value THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'LESSONS REDONE SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
DO $$
DECLARE him uuid := 'f13843f2-742b-4f8a-82af-7ecfbdc536ec'; her uuid := gen_random_uuid(); house uuid := gen_random_uuid();
        a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); c uuid := gen_random_uuid(); o text; i uuid; r text; blocked boolean := false;
BEGIN
  INSERT INTO auth.users (id, email) VALUES (him, 'him-0389@example.test') ON CONFLICT DO NOTHING;
  INSERT INTO auth.users (id, email) VALUES (her, 'her-0389@example.test') ON CONFLICT DO NOTHING;
  INSERT INTO instances (id, slug, display_name, instance_type) VALUES (house, 'smoke-0389', 'Smoke', 'family');
  INSERT INTO agent_inbox (id, instance_id, created_by, body, tags, source) VALUES
    (a, house, him, 'What was sent: https://example.test/v What is said in it: freight runs on trust', '["lesson","from-research"]', 'smoke'),
    (b, house, him, 'the words that came back', to_jsonb(ARRAY['research-answer', 'of:' || a]), 'smoke'),
    (c, house, her, 'a member''s own trouble', '["lesson"]', 'smoke');
  PERFORM pg_temp.want((SELECT string_agg(kind || ':' || coalesce(link, '-') || ':' || (about_row = a)::text, ',' ORDER BY kind) FROM lesson_sources WHERE row_id IN (a, b)), 'answer:-:true', 'the answer names what it is about');
  PERFORM pg_temp.want((SELECT link FROM lesson_sources WHERE row_id = a), 'https://example.test/v', 'the link is kept with its words');
  PERFORM pg_temp.want((SELECT count(*)::text FROM lesson_sources WHERE row_id = c), '0', 'a member''s own note is not copied');
  UPDATE agent_inbox SET tags = tags || '["lesson-captured"]' WHERE id = a;
  UPDATE agent_inbox SET body = 'cut short' WHERE id = a;
  PERFORM pg_temp.want((SELECT count(*)::text FROM lesson_sources WHERE row_id = a), '2', 'the first words stay when the note is changed');
  DELETE FROM agent_inbox WHERE id = a;
  PERFORM pg_temp.want((SELECT count(*)::text FROM lesson_sources WHERE row_id = a), '2', 'and when it is gone');
  BEGIN DELETE FROM lesson_sources WHERE row_id = a; EXCEPTION WHEN raise_exception THEN blocked := true; END;
  PERFORM pg_temp.want(blocked::text, 'true', 'a kept source is never removed');

  PERFORM pg_temp.want(pg_temp.say(her, 'SELECT public.redo_lessons(''x'')::text') || pg_temp.say(her, 'SELECT public.redo_report()::text') || pg_temp.say(her, 'SELECT count(*)::text FROM lesson_sources') || pg_temp.say(her, 'SELECT count(*)::text FROM lesson_redo_orders'), 'refusedrefused00', 'nobody else asks or reads');
  PERFORM pg_temp.want(pg_temp.say(him, 'SELECT public.redo_lessons(''  '')::text') || pg_temp.say(him, 'SELECT public.redo_lessons(''x'', ''back'')::text') || pg_temp.say(him, 'SELECT public.redo_lessons(''x'', ''whole'', ''{}'')::text'), 'refusedrefusedrefused', 'an empty ask is refused');
  o := pg_temp.say(him, 'SELECT public.redo_lessons(''Say more on how freight works'', ''whole'', ''{"kind":"about","words":"freight"}'')::text');
  INSERT INTO lesson_redo_items (order_id, lesson_id, title, status, before) VALUES (o::uuid, 'll1-x', 'X', 'live', '{"commit":"abc"}') RETURNING id INTO i;
  INSERT INTO lesson_redo_items (order_id, lesson_id, title, position) VALUES (o::uuid, 'll2-y', 'Y', 1);
  r := pg_temp.say(him, format('SELECT (SELECT (e -> ''counts'')::text || (e -> ''items'' -> 0 ->> ''back'') FROM jsonb_array_elements(public.redo_report() -> ''orders'') e WHERE e ->> ''id'' = %L)', o));
  PERFORM pg_temp.want(r, '{"live": 1, "waiting": 1}true', 'he sees where each one stands');
  PERFORM pg_temp.want(pg_temp.say(her, format('SELECT public.redo_say(%L, ''stop'')', o)) || pg_temp.say(her, format('SELECT public.redo_go_back(%L)::text', i)), 'refusedrefused', 'nobody else stops or undoes');
  PERFORM pg_temp.want(pg_temp.say(him, format('SELECT public.redo_say(%L, ''pause'')', o)) || pg_temp.say(him, format('SELECT public.redo_say(%L, ''go'')', o)) || pg_temp.say(him, format('SELECT public.redo_say(%L, ''stop'')', o)), 'pausednewstopped', 'pause, go, stop');
  PERFORM pg_temp.want((SELECT string_agg(status, ',' ORDER BY position) FROM lesson_redo_items WHERE order_id = o::uuid), 'live,stopped', 'what went live stays live');
  PERFORM pg_temp.want(pg_temp.say(him, format('SELECT public.redo_say(%L, ''go'')', o)) , 'refused', 'a stopped order is not started by accident');
  PERFORM pg_temp.want(pg_temp.say(him, format('SELECT public.redo_say(%L, ''again'')', o)) , 'new', 'only by asking for it again');
  r := pg_temp.say(him, format('SELECT public.redo_go_back(%L)::text', i));
  PERFORM pg_temp.want((SELECT n.what || ':' || t.lesson_id || ':' || (t.before ->> 'commit') || ':' || t.status FROM lesson_redo_orders n JOIN lesson_redo_items t ON t.order_id = n.id WHERE n.id = r::uuid), 'back:ll1-x:abc:waiting', 'and one lesson goes back');
  UPDATE lesson_redo_items SET before = '{"commit":"def"}' WHERE id = i; UPDATE lesson_redo_items SET before = '{"commit":"ghi"}' WHERE id = i; UPDATE lesson_redo_items SET status = 'live' WHERE id = i;
  PERFORM pg_temp.want((SELECT string_agg(before ->> 'commit', ',' ORDER BY before ->> 'commit') FROM lesson_older_versions WHERE lesson_id = 'll1-x'), 'def,ghi', 'every earlier version is kept');
  PERFORM pg_temp.want(pg_temp.say(her, 'SELECT count(*)::text FROM lesson_older_versions') || pg_temp.say(him, 'SELECT count(*)::text FROM lesson_older_versions WHERE lesson_id = ''ll1-x'''), '02', 'and only the steward reads them');
  RAISE NOTICE 'LESSONS REDONE SMOKE: PASS';
END $$;
ROLLBACK;
