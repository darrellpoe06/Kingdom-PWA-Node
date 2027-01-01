-- 0471 SMOKE (DR-2590). One transaction, ROLLS BACK. PASS prints 'REAL NAME ON EVERY LIST SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0471')::uuid, 'authenticated', 'authenticated', m, '', now(), now()
    FROM (VALUES ('a', 'given471@test.local'), ('b', 'later471@test.local'), ('c', 'kept471@test.local')) v(k, m) ON CONFLICT DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000000471', 'names-471', 'N', 'church');
INSERT INTO profiles (user_id, display_name, first_name, last_name) VALUES ('00000000-0000-4000-a000-0000000a0471', 'x', 'Pat', 'Example'), ('00000000-0000-4000-a000-0000000c0471', 'y', 'Another', 'Name')
  ON CONFLICT (user_id) DO UPDATE SET first_name = EXCLUDED.first_name, last_name = EXCLUDED.last_name;
INSERT INTO instance_members (instance_id, user_id, role, display_name, honor_title) SELECT '00000000-0000-4000-b000-000000000471', ('00000000-0000-4000-a000-0000000' || k || '0471')::uuid, r, n, t
  FROM (VALUES ('a', 'owner', 'given471', NULL), ('b', 'member', 'later471', 'Deacon'), ('c', 'member', 'Chosen Name', NULL)) v(k, r, n, t);
INSERT INTO ministry_members (instance_id, ministry, user_id, display_name, job) SELECT '00000000-0000-4000-b000-000000000471', 'media', ('00000000-0000-4000-a000-0000000' || k || '0471')::uuid, n, j
  FROM (VALUES ('b', 'later471', 'leader'), ('c', 'Chosen Name', 'member')) v(k, n, j);
CREATE FUNCTION pg_temp.says(t text, k text) RETURNS text LANGUAGE plpgsql AS $$ DECLARE got text; BEGIN
  EXECUTE format('SELECT display_name FROM %I WHERE instance_id = $1 AND user_id = $2', t) INTO got USING '00000000-0000-4000-b000-000000000471'::uuid, ('00000000-0000-4000-a000-0000000' || k || '0471')::uuid; RETURN got; END $$;
DO $$ BEGIN
  IF pg_temp.says('instance_members', 'a') <> 'Pat Example' THEN RAISE EXCEPTION 'a new seat says %', pg_temp.says('instance_members', 'a'); END IF;
  IF pg_temp.says('instance_members', 'b') NOT LIKE '%later471' THEN RAISE EXCEPTION 'nobody gave this name: %', pg_temp.says('instance_members', 'b'); END IF;
  -- They give their name later, and the team they lead follows. The title and the job stay.
  INSERT INTO profiles (user_id, display_name, first_name, last_name) VALUES ('00000000-0000-4000-a000-0000000b0471', 'z', 'Sam', 'Later')
    ON CONFLICT (user_id) DO UPDATE SET first_name = EXCLUDED.first_name, last_name = EXCLUDED.last_name;
  IF pg_temp.says('instance_members', 'b') <> 'Deacon Sam Later' THEN RAISE EXCEPTION 'the seat says %', pg_temp.says('instance_members', 'b'); END IF;
  IF pg_temp.says('ministry_members', 'b') <> 'Deacon Sam Later' THEN RAISE EXCEPTION 'the team says %', pg_temp.says('ministry_members', 'b'); END IF;
  IF (SELECT job FROM ministry_members WHERE user_id = '00000000-0000-4000-a000-0000000b0471') <> 'leader' THEN RAISE EXCEPTION 'the job was lost'; END IF;
  IF pg_temp.says('instance_members', 'c') <> 'Chosen Name' OR pg_temp.says('ministry_members', 'c') <> 'Chosen Name' THEN RAISE EXCEPTION 'a written name was replaced'; END IF;
  RAISE NOTICE 'REAL NAME ON EVERY LIST SMOKE: PASS';
END $$;
ROLLBACK;
