-- 0394 SMOKE -- what you looked at is looked at on every device (DR-2378). ROLLS BACK.
BEGIN;
INSERT INTO auth.users (id, email) VALUES ('00000000-0000-4000-a000-0000000a0394', 'a0394@test.local'), ('00000000-0000-4000-a000-0000000b0394', 'b0394@test.local');
SET LOCAL ROLE authenticated;
DO $$
DECLARE r text[];
BEGIN
  PERFORM set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000a0394","role":"authenticated"}', true);
  PERFORM arrivals_look(ARRAY['feedback:1', 'lesson-published:2', 'not an id', NULL]);
  r := arrivals_look(ARRAY['feedback:1', 'service-new:3']);
  ASSERT r @> ARRAY['feedback:1', 'lesson-published:2', 'service-new:3'] AND cardinality(r) = 3, 'a second device did not get the first one''s marks: ' || r::text;
  ASSERT cardinality(arrivals_look((SELECT array_agg('x:' || g) FROM generate_series(1, 1999) g))) = 2000, 'the list grew past its limit';
  ASSERT 'x:1999' = ANY (arrivals_look()), 'the newest marks were the ones dropped';
  PERFORM set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000b0394","role":"authenticated"}', true);
  ASSERT arrivals_look() = '{}', 'one person read another person''s marks';
  BEGIN
    PERFORM 1 FROM arrivals_looked_at;
    RAISE EXCEPTION 'SMOKE the table itself was readable';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  ASSERT arrivals_look(ARRAY['feedback:9']) = '{}', 'a stranger left a mark';
END $$;
RESET ROLE;
\echo LOOKED AT SMOKE: PASS
ROLLBACK;
