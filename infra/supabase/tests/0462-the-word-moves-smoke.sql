-- 0462 SMOKE: the wall's own key moves the Word, and nothing else. Made-up church. Rolls back.
BEGIN;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-a000-000000010462', 'word-0462', 'Practice church', 'church');
INSERT INTO church_walls (instance_id, showing) VALUES ('00000000-0000-4000-a000-000000010462', '{"kind": "word", "slide": {"title": "Genesis 10:10-18"}}');
INSERT INTO church_wall_screens (instance_id, name, key_hash) VALUES ('00000000-0000-4000-a000-000000010462', 'The wall', sha256(convert_to('practice-key', 'UTF8')));
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'WORD MOVES SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
DO $$
DECLARE back jsonb := '{"kind": "word", "slide": {"title": "Genesis 10:1-9"}}'; pl uuid;
  up text := 'SELECT coalesce(showing -> ''slide'' ->> ''title'', showing ->> ''kind'') FROM church_walls WHERE instance_id = ''00000000-0000-4000-a000-000000010462''';
  is_up text;
BEGIN
  SET LOCAL ROLE anon;
  PERFORM pg_temp.want(wall_word_moves('practice-key', back)::text, '2', 'the wall goes back a screen');
  PERFORM pg_temp.want(wall_word_moves('another-key', back)::text, NULL, 'a key the church does not know moves nothing');
  PERFORM pg_temp.want(wall_word_moves('practice-key', '{"kind": "words", "title": "Anything"}')::text, NULL, 'it puts up the Word and nothing else');
  RESET ROLE;
  EXECUTE up INTO is_up; PERFORM pg_temp.want(is_up, 'Genesis 10:1-9', 'and that is what is up');
  INSERT INTO church_wall_plans (instance_id, name, starts_at, parts) VALUES ('00000000-0000-4000-a000-000000010462', 'Sunday', now(), '[{"id": "a", "title": "Choir", "minutes": 9, "goes": "press"}]') RETURNING id INTO pl;
  UPDATE church_walls SET plan_id = pl, plan_part = 'a', plan_since = now(), held = false;
  PERFORM pg_temp.want(wall_word_moves('practice-key', back)::text, NULL, 'a service that is running is not taken over');
  UPDATE church_walls SET held = true;
  PERFORM pg_temp.want((wall_word_moves('practice-key', back) IS NOT NULL)::text, 'true', 'one that is waiting goes on waiting while the Word moves');
  UPDATE church_walls SET showing = '{"kind": "black"}', held = false, plan_id = NULL;
  PERFORM pg_temp.want(wall_word_moves('practice-key', back)::text, NULL, 'what somebody else put up since is left alone');
END $$;
SELECT 'WORD MOVES SMOKE: PASS';
ROLLBACK;
