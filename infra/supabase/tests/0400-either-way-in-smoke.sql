-- 0400 SMOKE -- a phone or an email, with the PIN or the password. Made-up accounts; ROLLS BACK.
-- PASS prints 'EITHER WAY IN SMOKE: PASS'.
BEGIN;
\set ON_ERROR_STOP 1
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at) VALUES
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000a0400', 'authenticated', 'authenticated', 'both0400@test.local', extensions.crypt('a-real-password', extensions.gen_salt('bf', 4)), '{}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000b0400', 'authenticated', 'authenticated', 'mail0400@test.local', extensions.crypt('654321', extensions.gen_salt('bf', 4)), '{}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000c0400', 'authenticated', 'authenticated', '15550200400@phone.poetech.us', extensions.crypt('333444', extensions.gen_salt('bf', 4)), '{}', now(), now());
INSERT INTO account_phones (phone, user_id, pin_hash) VALUES
  ('15550100400', '00000000-0000-4000-a000-0000000a0400', extensions.crypt('482915', extensions.gen_salt('bf', 4)));
DO $$
DECLARE u text := '00000000-0000-4000-a000-0000000a0400'; i int;
BEGIN
  ASSERT either_way_sign_in_check('Both0400@test.local', '482915', 'cafe')->>'user_id' = u, 'email + PIN';
  ASSERT either_way_sign_in_check('15550100400', 'a-real-password', 'cafe')->>'user_id' = u, 'phone + password';
  ASSERT either_way_sign_in_check('mail0400@test.local', '482915', 'x1')->>'reason' = 'no-match', 'another person''s PIN opened an email';
  ASSERT either_way_sign_in_check('15550200400', '333444', 'x1')->>'reason' = 'no-match', 'a phone-only account has no password here';
  ASSERT either_way_sign_in_check('nobody0400@test.local', '482915', 'x1')->>'reason' = 'no-match', 'an unknown email said something else';
  ASSERT either_way_sign_in_check('both0400@test.local', '12', 'x1')->>'reason' = 'bad-input', 'a short secret';
  -- A new place: three, then it waits, even with the right PIN.
  FOR i IN 1..3 LOOP PERFORM either_way_sign_in_check('both0400@test.local', '000000', 'stranger'); END LOOP;
  ASSERT either_way_sign_in_check('both0400@test.local', '482915', 'stranger')->>'reason' = 'wait', 'guessing was never slowed';
  -- Many places: twenty a day between them.
  FOR i IN 1..20 LOOP PERFORM either_way_sign_in_check('both0400@test.local', '000000', 'bot' || i); END LOOP;
  ASSERT either_way_sign_in_check('both0400@test.local', '482915', 'yet-another')->>'reason' = 'wait', 'many places guessed without end';
  -- None of it touches the Wi-Fi he uses, or the ways in that always worked.
  PERFORM account_here(u::uuid, 'home');
  ASSERT either_way_sign_in_check('both0400@test.local', '482915', 'home')->>'user_id' = u, 'a stranger locked the owner out at home';
  ASSERT phone_sign_in_check('15550100400', '482915', 'yet-another')->>'user_id' = u, 'the phone and PIN stopped working';
  FOR i IN 1..8 LOOP PERFORM either_way_sign_in_check('both0400@test.local', '000000', 'home'); END LOOP;
  ASSERT either_way_sign_in_check('both0400@test.local', '482915', 'home')->>'reason' = 'wait', 'home could guess without end';
END $$;
SET LOCAL ROLE authenticated;
DO $$
DECLARE q text;
BEGIN
  FOREACH q IN ARRAY ARRAY['SELECT 1 FROM account_places', 'SELECT account_here(gen_random_uuid(), ''x'')', 'SELECT either_way_sign_in_check(''a@b.co'', ''123456'', '''')'] LOOP
    BEGIN EXECUTE q; RAISE EXCEPTION 'SMOKE the app reached: %', q; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  END LOOP;
END $$;
RESET ROLE;
\echo EITHER WAY IN SMOKE: PASS
ROLLBACK;
