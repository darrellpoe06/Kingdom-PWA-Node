-- 0470 SMOKE (DR-2473). One transaction, ROLLS BACK. PASS prints 'LIST SAYS NAMES SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0470')::uuid, 'authenticated', 'authenticated', m, '', now(), now()
    FROM (VALUES ('a', 'owner470@test.local'), ('b', 'example470@test.local'), ('c', 'nobody470@test.local'), ('d', 'kept470@test.local')) v(k, m) ON CONFLICT DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000000470', 'names-470', 'N', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT '00000000-0000-4000-b000-000000000470', ('00000000-0000-4000-a000-0000000' || k || '0470')::uuid, r, n
  FROM (VALUES ('a', 'owner', 'The Owner'), ('b', 'admin', 'example470'), ('c', 'member', 'nobody470'), ('d', 'member', 'Deacon Kept')) v(k, r, n);
INSERT INTO profiles (user_id, display_name, first_name, last_name) VALUES ('00000000-0000-4000-a000-0000000b0470', 'x', 'Pat', 'Example'), ('00000000-0000-4000-a000-0000000d0470', 'y', 'Another', 'Name')
  ON CONFLICT (user_id) DO UPDATE SET first_name = EXCLUDED.first_name, last_name = EXCLUDED.last_name;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000a0470","role":"authenticated"}', true);
SET LOCAL ROLE authenticated;
DO $$ DECLARE got text; BEGIN
  SELECT string_agg(display_name, ', ' ORDER BY lower(display_name)) INTO got FROM list_instance_members('00000000-0000-4000-b000-000000000470');
  IF got IS DISTINCT FROM 'Deacon Kept, nobody470, Pat Example, The Owner' THEN RAISE EXCEPTION 'the list says: %', got; END IF;
END $$;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-0000000d0470","role":"authenticated"}', true);
DO $$ BEGIN
  IF (SELECT count(*) FROM list_instance_members('00000000-0000-4000-b000-000000000470')) <> 0 THEN RAISE EXCEPTION 'a member read the list'; END IF;
  RAISE NOTICE 'LIST SAYS NAMES SMOKE: PASS';
END $$;
RESET ROLE;
ROLLBACK;
