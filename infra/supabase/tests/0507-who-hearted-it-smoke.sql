-- 0507 SMOKE: who hearted a lesson is told to people who share a church or a family with them, and to nobody else. Made-up people. Rolls back.
\set ON_ERROR_STOP 1
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0507')::uuid $$;
INSERT INTO auth.users (id, email, raw_user_meta_data) SELECT pg_temp.u(k), k || '0507@test.local', jsonb_build_object('name', n)
  FROM (VALUES ('a', 'Ann Reader'), ('b', 'Bo Churchman'), ('c', 'Cy Youngster'), ('d', 'Di Client'), ('e', 'Ed Stranger'), ('f', 'Flo Family')) v(k, n);
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 's0507-church', 'Church', 'church'), (pg_temp.u('2'), 's0507-family', 'Family', 'family'), (pg_temp.u('3'), 's0507-practice', 'Practice', 'therapy-practice'), (pg_temp.u('4'), 's0507-homes', 'Homes', 'landlord');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES
  (pg_temp.u('1'), pg_temp.u('a'), 'member', 'Ann Reader'), (pg_temp.u('1'), pg_temp.u('b'), 'member', 'Deacon Bo Churchman'), (pg_temp.u('1'), pg_temp.u('c'), 'child', 'Cy Youngster'),
  (pg_temp.u('2'), pg_temp.u('c'), 'child', 'Cy Youngster'), (pg_temp.u('2'), pg_temp.u('f'), 'owner', 'Flo Family'),
  (pg_temp.u('3'), pg_temp.u('a'), 'member', 'Ann Reader'), (pg_temp.u('3'), pg_temp.u('d'), 'member', 'Di Client'), (pg_temp.u('4'), pg_temp.u('a'), 'member', 'Ann Reader'), (pg_temp.u('4'), pg_temp.u('d'), 'member', 'Di Client');
INSERT INTO content_reactions (instance_id, content_type, content_id, user_id, reaction_key)
SELECT pg_temp.u('1'), 'lesson', 'smoke/l0507', pg_temp.u(k), r FROM (VALUES ('a', 'love'), ('b', 'lion'), ('c', 'love'), ('d', 'love'), ('e', 'love')) v(k, r);
INSERT INTO content_reactions (instance_id, content_type, content_id, user_id, reaction_key) VALUES (pg_temp.u('1'), 'lesson', 'smoke/w0507', pg_temp.u('b'), 'thumbs-down'), (pg_temp.u('1'), 'decision-record', 'smoke-d0507', pg_temp.u('b'), 'love');
CREATE OR REPLACE FUNCTION pg_temp.sees(k text, q text DEFAULT NULL) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', CASE WHEN k = '' THEN 'anon' ELSE 'authenticated' END, true);
  PERFORM set_config('request.jwt.claims', CASE WHEN k = '' THEN '{}' ELSE json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text END, true);
  BEGIN
    EXECUTE coalesce(q, 'SELECT (SELECT string_agg((x ->> ''name'') || '':'' || (x ->> ''key''), '', '' ORDER BY x ->> ''name'') FROM jsonb_array_elements(names) x) || '' +'' || more FROM hearted_by(''lesson'') WHERE id = ''smoke/l0507''') INTO n;
  EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'WHO HEARTED SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
DO $$
BEGIN
  PERFORM pg_temp.want(pg_temp.sees('a'), 'Deacon Bo Churchman:lion +3', 'church people by name; a child, somebody from the practice or the homes, and a stranger only counted; never herself');
  PERFORM pg_temp.want(pg_temp.sees('f'), 'Cy Youngster:love +4', 'a child''s own family sees the child');
  PERFORM pg_temp.want(coalesce(pg_temp.sees('e'), 'no names'), 'no names', 'somebody who shares nothing is told no name');
  PERFORM pg_temp.want(pg_temp.sees(''), 'refused', 'a visitor is told nothing');
  PERFORM pg_temp.want(pg_temp.sees('a', 'SELECT count(*)::text FROM hearted_by(''lesson'') WHERE id = ''smoke/w0507'''), '0', 'wrestling is never named');
  PERFORM pg_temp.want(pg_temp.sees('a', 'SELECT count(*)::text FROM hearted_by(''decision-record'')'), '0', 'nor a heart on a decision');
  PERFORM pg_temp.want(pg_temp.sees('b', 'SELECT my_heart_name(false)::text'), 'false', 'he turns his name off');
  PERFORM pg_temp.want(coalesce(pg_temp.sees('a', 'SELECT jsonb_array_length(names) || ''+'' || more FROM hearted_by(''lesson'') WHERE id = ''smoke/l0507'''), 'none'), '0+4', 'and is counted, not named');
  PERFORM pg_temp.want(pg_temp.sees('b', 'SELECT my_heart_name(true)::text'), 'true', 'and back on');
  PERFORM pg_temp.want(pg_temp.sees('a'), 'Deacon Bo Churchman:lion +3', 'and he is named again');
  PERFORM pg_temp.want(pg_temp.sees('a', 'SELECT count(*)::text FROM heart_names_off'), 'refused', 'nobody reads who turned it off');
END $$;
\echo WHO HEARTED SMOKE: PASS
ROLLBACK;
