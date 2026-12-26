-- 0403 SMOKE -- the phone beside the email, and one person on one row. Made-up accounts; ROLLS BACK.
-- PASS prints 'PHONE BESIDE THE EMAIL SMOKE: PASS'.
BEGIN;
\set ON_ERROR_STOP 1
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0403')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at) VALUES
  ('00000000-0000-0000-0000-000000000000', pg_temp.u('a'), 'authenticated', 'authenticated', 'both0403@test.local', '', now(), now()),
  ('00000000-0000-0000-0000-000000000000', pg_temp.u('b'), 'authenticated', 'authenticated', 'moved0403@joined.poetech.us', '', now(), now());
INSERT INTO instances (slug, display_name, instance_type) VALUES ('poe-family', 'Poe Family (smoke)', 'family') ON CONFLICT (slug) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT i.id, x, 'owner', 'Sample' FROM instances i, unnest(ARRAY[pg_temp.u('a'), pg_temp.u('b')]) x WHERE i.slug = 'poe-family';
INSERT INTO account_phones (phone, user_id, pin_hash) VALUES ('15550100403', pg_temp.u('a'), '$2a$04$smoke');
INSERT INTO account_joins (kept, retired, before) VALUES (pg_temp.u('a'), pg_temp.u('b'), '{}');
DO $$
DECLARE j jsonb; n int; fam uuid := (SELECT id FROM instances WHERE slug = 'poe-family'); before int; r record;
BEGIN
  PERFORM set_config('request.jwt.claim.sub', pg_temp.u('a')::text, true), set_config('request.jwt.claims', jsonb_build_object('sub', pg_temp.u('a'))::text, true);
  j := admin_signup_metrics();
  ASSERT (SELECT s->'phones' = '["15550100403"]' AND s->>'email' = 'both0403@test.local' FROM jsonb_array_elements(j->'signups') s WHERE s->>'user_id' = pg_temp.u('a')::text), 'the phone is not beside the email';
  ASSERT NOT EXISTS (SELECT 1 FROM jsonb_array_elements(j->'signups') s WHERE s->>'user_id' = pg_temp.u('b')::text), 'the account that moved in is still listed';
  before := (j->'summary'->>'total_accounts')::int;
  SELECT * INTO r FROM list_instance_members(fam) WHERE user_id = pg_temp.u('a');
  ASSERT r.phone = '15550100403' AND r.email = 'both0403@test.local', 'the roster has no phone';
  ASSERT NOT EXISTS (SELECT 1 FROM list_instance_members(fam) WHERE user_id = pg_temp.u('b')), 'the roster shows one person twice';
  -- Taken apart, both are people again.
  UPDATE account_joins SET undone_at = now() WHERE kept = pg_temp.u('a');
  ASSERT (admin_signup_metrics()->'summary'->>'total_accounts')::int = before + 1, 'the count did not follow the undo';
END $$;
\echo PHONE BESIDE THE EMAIL SMOKE: PASS
ROLLBACK;
