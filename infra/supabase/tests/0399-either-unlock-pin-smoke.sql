-- 0399 SMOKE -- either unlock PIN opens a joined account. Made-up accounts; ROLLS BACK.
-- PASS prints 'EITHER UNLOCK PIN SMOKE: PASS'.
BEGIN;
\set ON_ERROR_STOP 1
-- A join switches triggers off for its own transaction, which only the database's owner may do.
-- The old hosted copy has no such login; the house server and CI do, and run all of this.
SELECT NOT (SELECT rolsuper FROM pg_roles WHERE rolname = current_user) AS cannot \gset
\if :cannot
\echo EITHER UNLOCK PIN SMOKE: SKIPPED here (this login may not switch triggers off); it runs whole in CI and on the house
ROLLBACK;
\q
\endif
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at) VALUES
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000a0399', 'authenticated', 'authenticated', '15550100399@phone.poetech.us', extensions.crypt('111222', extensions.gen_salt('bf', 4)), '{}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000b0399', 'authenticated', 'authenticated', 'e0399@test.local', extensions.crypt('a-real-password', extensions.gen_salt('bf', 4)), '{}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000c0399', 'authenticated', 'authenticated', 'o0399@test.local', extensions.crypt('other-password', extensions.gen_salt('bf', 4)), '{}', now(), now());
INSERT INTO user_credentials (user_id, pin_hash, pin_set_at) VALUES
  ('00000000-0000-4000-a000-0000000a0399', extensions.crypt('4821', extensions.gen_salt('bf', 4)), now() - interval '9 days'),
  ('00000000-0000-4000-a000-0000000b0399', extensions.crypt('7306', extensions.gen_salt('bf', 4)), now() - interval '5 days'),
  ('00000000-0000-4000-a000-0000000c0399', extensions.crypt('5914', extensions.gen_salt('bf', 4)), now() - interval '5 days');
DO $$
DECLARE ph uuid := '00000000-0000-4000-a000-0000000a0399'; em uuid := '00000000-0000-4000-a000-0000000b0399'; j uuid; i int;
BEGIN
  PERFORM set_config('request.jwt.claim.sub', ph::text, true), set_config('request.jwt.claims', jsonb_build_object('sub', ph)::text, true);
  ASSERT (verify_user_pin('4821')->>'ok')::boolean, 'its own PIN';
  ASSERT NOT (verify_user_pin('7306')->>'ok')::boolean, 'before a join, another account''s PIN opened this one';
  j := (account_join(ph, em)->>'joined')::uuid;
  ASSERT j IS NOT NULL, 'the join refused';
  ASSERT (verify_user_pin('4821')->>'ok')::boolean, 'the kept account''s PIN stopped working';
  ASSERT (verify_user_pin('7306')->>'ok')::boolean, 'the PIN of the account that moved in stopped working';
  ASSERT NOT (verify_user_pin('5914')->>'ok')::boolean, 'a stranger''s PIN opened it';
  -- Five misses still make it wait, for either PIN.
  FOR i IN 1..4 LOOP PERFORM verify_user_pin('0001'); END LOOP;
  ASSERT (verify_user_pin('7306')->>'locked')::boolean, 'guessing was never slowed';
  UPDATE user_credentials SET locked_until = NULL, failed_attempts = 0 WHERE user_id = ph;
  -- A new PIN is the only PIN.
  UPDATE account_joins SET joined_at = now() - interval '1 minute' WHERE id = j;
  PERFORM set_user_pin('2648');
  ASSERT (verify_user_pin('2648')->>'ok')::boolean, 'the new PIN';
  ASSERT NOT (verify_user_pin('7306')->>'ok')::boolean AND NOT (verify_user_pin('4821')->>'ok')::boolean, 'an old PIN outlived the new one';
  -- Taken apart, the other PIN opens its own account and only that.
  PERFORM account_unjoin(j);
  ASSERT NOT (verify_user_pin('7306')->>'ok')::boolean, 'after the undo it still opened';
  PERFORM set_config('request.jwt.claim.sub', em::text, true), set_config('request.jwt.claims', jsonb_build_object('sub', em)::text, true);
  ASSERT (verify_user_pin('7306')->>'ok')::boolean, 'after the undo the email account lost its PIN';
END $$;
\echo EITHER UNLOCK PIN SMOKE: PASS
ROLLBACK;
