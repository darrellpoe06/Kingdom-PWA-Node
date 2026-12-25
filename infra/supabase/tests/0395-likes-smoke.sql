-- 0395 SMOKE -- anyone can like a lesson, and see what is liked most (DR-2379). ROLLS BACK.
BEGIN;
INSERT INTO auth.users (id, email) VALUES ('00000000-0000-4000-a000-0000000a0395', 'a0395@test.local'), ('00000000-0000-4000-a000-0000000b0395', 'b0395@test.local');
INSERT INTO instances (slug, display_name, instance_type) SELECT 'colg', 'Smoke', 'church' WHERE NOT EXISTS (SELECT 1 FROM instances WHERE slug = 'colg');
SET LOCAL ROLE authenticated;
DO $$
DECLARE r record; what text := 'smoke/ll0395-a-lesson';
BEGIN
  PERFORM set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000a0395","role":"authenticated"}', true);
  ASSERT like_it('lesson', what, true) = 1, 'a person with no church seat could not like a lesson';
  ASSERT like_it('lesson', what, true) = 1, 'one person counted twice';
  PERFORM set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000b0395","role":"authenticated"}', true);
  SELECT * INTO r FROM liked('lesson') WHERE id = what;
  ASSERT r.likes = 1 AND NOT r.mine, 'another person''s like read as mine';
  ASSERT like_it('lesson', what, true) = 2, 'the second like was not counted';
  ASSERT like_it('lesson', what, false) = 1, 'taking a like back took somebody else''s, or did nothing';
  BEGIN PERFORM like_it('sermon', what, true); RAISE EXCEPTION 'SMOKE a kind that is not offered was written'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
  BEGIN PERFORM like_it('lesson', 'a b<script>', true); RAISE EXCEPTION 'SMOKE a bad id was written'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
  ASSERT (SELECT count(*) FROM liked('decision')) = 0, 'a family decision''s reactions were readable here';
END $$;
SET LOCAL ROLE anon;
DO $$
BEGIN
  PERFORM set_config('request.jwt.claims', '{}', true);
  ASSERT (SELECT likes FROM liked('lesson') WHERE id = 'smoke/ll0395-a-lesson') = 1, 'a visitor could not see what is liked';
  BEGIN PERFORM like_it('lesson', 'smoke/x', true); RAISE EXCEPTION 'SMOKE a visitor left a like'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
\echo LIKES SMOKE: PASS
ROLLBACK;
