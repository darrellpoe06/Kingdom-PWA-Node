-- 0413 smoke: the books are the office's, a prayer is read as it was given. ROLLS BACK.
-- a is the office, b and c are members.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0413')::uuid, 'authenticated', 'authenticated', k || '0413@test.local', '', now(), now(), now()
  FROM unnest(ARRAY['a', 'b', 'c']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010413', 'smoke-0413', 'Care Smoke Church', 'church'),
  ('00000000-0000-4000-b000-000000020413', 'smoke-0413f', 'Care Smoke Home', 'family');
INSERT INTO instance_members (instance_id, user_id, role, display_name)
SELECT i, ('00000000-0000-4000-a000-0000000' || k || '0413')::uuid, r, 'Person ' || k
  FROM (VALUES ('a', 'owner'), ('b', 'member'), ('c', 'member')) v(k, r), unnest(ARRAY['00000000-0000-4000-b000-000000010413', '00000000-0000-4000-b000-000000020413']::uuid[]) i;
INSERT INTO prayer_requests (instance_id, created_by, slug, doc)
SELECT i, '00000000-0000-4000-a000-0000000b0413', s, d::jsonb
  FROM unnest(ARRAY['00000000-0000-4000-b000-000000010413', '00000000-0000-4000-b000-000000020413']::uuid[]) i, (VALUES ('kept', '{"shareWithChurch": false}'), ('shared', '{"shareWithChurch": true}')) v(s, d);
CREATE OR REPLACE FUNCTION pg_temp.sees(k text, i text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE got text;
BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0413', 'role', 'authenticated')::text, true);
  PERFORM set_config('request.jwt.claim.sub', '00000000-0000-4000-a000-0000000' || k || '0413', true);
  PERFORM set_config('role', 'authenticated', true);
  SELECT coalesce(string_agg(slug, ' ' ORDER BY slug), '') INTO got FROM prayer_requests WHERE instance_id = ('00000000-0000-4000-b000-0000000' || i || '0413')::uuid;
  PERFORM set_config('role', 'postgres', true);
  RETURN got;
END $$;
DO $$
DECLARE r record; got text;
BEGIN
  FOR r IN SELECT * FROM (VALUES ('b', '1', 'kept shared', 'the one who wrote it'), ('a', '1', 'shared', 'the office'), ('c', '1', '', 'another member'), ('c', '2', 'kept shared', 'a family, as before')) v(k, i, want, who) LOOP
    got := pg_temp.sees(r.k, r.i);
    IF got IS DISTINCT FROM r.want THEN RAISE EXCEPTION '0413: % reads "%", not "%"', r.who, got, r.want; END IF;
  END LOOP;
  -- Named, not counted: a database with fewer tables is not an open one.
  IF EXISTS (SELECT 1 FROM unnest(ARRAY['accounts', 'transactions', 'debts', 'contractors_1099']) t WHERE NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = t AND policyname = 'church_office_only_select')) THEN RAISE EXCEPTION '0413: the books are not closed'; END IF;
END $$;
SELECT '0413 BOOKS AND CARE SMOKE: PASS' AS result;
ROLLBACK;
