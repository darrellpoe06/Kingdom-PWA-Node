-- 0453 SMOKE: a past application the landlord brings in is the applicant's, and not the landlord's. Rolls back. Made-up people.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0453')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at) VALUES
  ('00000000-0000-0000-0000-000000000000', pg_temp.u('a'), 'authenticated', 'authenticated', 'owner0453@test.local', '', now(), now()),
  ('00000000-0000-0000-0000-000000000000', pg_temp.u('b'), 'authenticated', 'authenticated', 'ruth0453@test.local', '', now(), now());
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 'homes-0453', 'Practice homes', 'family');
INSERT INTO instances (slug, display_name, instance_type) VALUES ('poe-properties', 'Practice', 'family') ON CONFLICT DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('1'), pg_temp.u('a'), 'owner', 'June Park');
SELECT set_config('request.jwt.claims', json_build_object('sub', pg_temp.u('a'), 'role', 'authenticated')::text, true);
DO $$
DECLARE who jsonb; n integer;
BEGIN
  n := import_past_applications(pg_temp.u('1'), '[{"key":"k1","name":"Ruth Cole","email":"ruth0453@test.local"},{"key":"k2","name":"Ray Holt"}]');
  IF n <> 2 THEN RAISE EXCEPTION 'APPLICANT SMOKE FAIL: brought in % of 2', n; END IF;
  IF EXISTS (SELECT 1 FROM rental_applications WHERE instance_id = pg_temp.u('1') AND (submitted_by IS NOT NULL OR imported_by IS DISTINCT FROM pg_temp.u('a'))) THEN
    RAISE EXCEPTION 'APPLICANT SMOKE FAIL: it still says the landlord applied'; END IF;
  who := who_is_who(pg_temp.u('1'));
  IF who ? pg_temp.u('a')::text THEN RAISE EXCEPTION 'APPLICANT SMOKE FAIL: the landlord is listed as an applicant'; END IF;
  IF jsonb_array_length(who -> pg_temp.u('b')::text) <> 1 THEN RAISE EXCEPTION 'APPLICANT SMOKE FAIL: the applicant is not found by her own email'; END IF;
END $$;
SELECT 'APPLICANT SMOKE: PASS';
ROLLBACK;
