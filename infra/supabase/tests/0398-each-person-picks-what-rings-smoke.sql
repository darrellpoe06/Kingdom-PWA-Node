-- 0398 SMOKE -- each person picks what rings, and nobody picks for another (DR-2387). ROLLS BACK.
BEGIN;
INSERT INTO auth.users (id, email) VALUES ('00000000-0000-4000-a000-0000000a0398', 'a0398@test.local'), ('00000000-0000-4000-a000-0000000b0398', 'b0398@test.local');
INSERT INTO instances (slug, display_name, instance_type) SELECT 'poe-family', 'Smoke', 'family' WHERE NOT EXISTS (SELECT 1 FROM instances WHERE slug = 'poe-family');
SET LOCAL ROLE authenticated;
DO $$
BEGIN
  PERFORM set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000a0398","role":"authenticated"}', true);
  ASSERT my_rings() IS NULL, 'a choice nobody made';
  PERFORM my_rings('{"sermons": true, "mine": false}');
  ASSERT my_rings('{"mine": true}', ARRAY[0]) = '{"rings": {"sermons": true, "mine": true}, "quiet": [0]}', 'one change lost the others';
  ASSERT my_rings('{"mine": false}', '{}') -> 'quiet' = '[]', 'a quiet day could not be taken back';
  BEGIN PERFORM my_rings('{"mine": "x"}'); RAISE EXCEPTION 'SMOKE a bad choice was kept'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
  BEGIN PERFORM my_rings(NULL, ARRAY[9]); RAISE EXCEPTION 'SMOKE a ninth day was kept'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
  PERFORM set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000b0398","role":"authenticated"}', true);
  ASSERT my_rings() IS NULL, 'one person read another person''s choices';
  BEGIN PERFORM 1 FROM arrival_choices; RAISE EXCEPTION 'SMOKE the table itself was readable'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
INSERT INTO push_outbox (instance_id, kind, title, body, target_role, target_user)
SELECT i.id, k, 't', 'b', 'person', u::uuid FROM instances i, (VALUES ('lesson', '00000000-0000-4000-a000-0000000a0398'), ('lesson', '00000000-0000-4000-a000-0000000b0398'), ('door_fault', '00000000-0000-4000-a000-0000000a0398')) v(k, u) WHERE i.slug = 'poe-family';
DO $$
BEGIN
  ASSERT (SELECT string_agg(kind || right(target_user::text, 5), ',' ORDER BY kind DESC) FROM push_outbox WHERE target_user::text LIKE '%0398') = 'lessonb0398,door_faulta0398', 'the phone rang for what was kept quiet, or missed what was not';
END $$;
\echo PICKS WHAT RINGS SMOKE: PASS
ROLLBACK;
