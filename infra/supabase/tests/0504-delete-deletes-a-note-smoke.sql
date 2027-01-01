-- 0504 smoke: an owner and an admin delete a note sent to their space; a member, and another house's owner, do not (DR-2664). Rolls back.
\set ON_ERROR_STOP 1
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0504')::uuid $$;
INSERT INTO auth.users (id, email) SELECT pg_temp.u(k), k || '0504@test.local' FROM unnest(ARRAY['a', 'b', 'c', 'd']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('e'), 'one-0504', 'One', 'family'), (pg_temp.u('f'), 'two-0504', 'Two', 'family');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('e'), pg_temp.u('a'), 'owner', 'A'), (pg_temp.u('e'), pg_temp.u('b'), 'admin', 'B'), (pg_temp.u('e'), pg_temp.u('c'), 'member', 'C'), (pg_temp.u('f'), pg_temp.u('d'), 'owner', 'D')
  ON CONFLICT (instance_id, user_id) DO UPDATE SET role = EXCLUDED.role;
INSERT INTO feedback (id, instance_id, user_id, display_name, which_tab, feedback_text) SELECT pg_temp.u(k), pg_temp.u('e'), pg_temp.u('c'), 'C', 'church', 'Not working: x' FROM unnest(ARRAY['1', '2']) k;
CREATE OR REPLACE FUNCTION pg_temp.del(k text, id uuid) RETURNS int LANGUAGE plpgsql AS $$
DECLARE n int;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  EXECUTE format('WITH x AS (DELETE FROM feedback WHERE id = %L RETURNING 1) SELECT count(*) FROM x', id) INTO n;
  PERFORM set_config('role', 'postgres', true); RETURN n;
END $$;
DO $$
BEGIN
  IF pg_temp.del('c', pg_temp.u('1')) <> 0 OR pg_temp.del('d', pg_temp.u('1')) <> 0 THEN RAISE EXCEPTION 'DELETE SMOKE FAIL: a member or another house deleted it'; END IF;
  IF pg_temp.del('a', pg_temp.u('1')) <> 1 OR pg_temp.del('b', pg_temp.u('2')) <> 1 THEN RAISE EXCEPTION 'DELETE SMOKE FAIL: the owner or the admin could not'; END IF;
END $$;
SELECT '0504 DELETE DELETES SMOKE: PASS';
ROLLBACK;
