-- 0458 SMOKE: an assistant can be invited, only an owner or an admin deletes a money row, and an approved note stands on a list (DR-2556). Rolls back.
-- a owner of poe-family, b its admin, c a member, d another house's owner.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0458')::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '458@test.local', '', now(), now() FROM unnest(ARRAY['a','b','c','d']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('f'), 'poe-family', 'Family', 'family') ON CONFLICT (slug) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('e'), 'other-0458', 'Other', 'business') ON CONFLICT DO NOTHING;
CREATE TEMP TABLE fam AS SELECT id FROM instances WHERE slug = 'poe-family';
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ((SELECT id FROM fam), pg_temp.u('a'), 'owner', 'A'), ((SELECT id FROM fam), pg_temp.u('b'), 'admin', 'B'),
  ((SELECT id FROM fam), pg_temp.u('c'), 'member', 'C'), (pg_temp.u('e'), pg_temp.u('d'), 'owner', 'D') ON CONFLICT DO NOTHING;
CREATE OR REPLACE FUNCTION pg_temp.say(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege THEN n := 'refused'; WHEN raise_exception THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'WRITTEN IS LIVE SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
DO $$
DECLARE k text; one uuid := pg_temp.u('1'); two uuid := pg_temp.u('2'); acc text := pg_temp.u('3')::text; list text; inv text;
BEGIN
  inv := format('SELECT (public.invite_to_instance(''help0458@test.local'', %%L, %L) IS NOT NULL)::text', (SELECT id FROM fam));
  PERFORM pg_temp.want(pg_temp.say('a', format(inv, 'assistant')), 'true', 'an owner invites an assistant');
  PERFORM pg_temp.want((SELECT role FROM instance_invites WHERE lower(email) = 'help0458@test.local'), 'assistant', 'as an assistant, not as something else');
  PERFORM pg_temp.say('a', format(inv, 'owner'));
  PERFORM pg_temp.want((SELECT count(*)::text FROM instance_invites WHERE lower(email) = 'help0458@test.local' AND role = 'owner'), '0', 'and never another owner this way');
  PERFORM pg_temp.want(pg_temp.say('c', format(inv, 'assistant')), 'refused', 'a member invites nobody');
  -- Deleting a project: the member's try takes nothing, the admin's takes it.
  INSERT INTO projects (id, instance_id, created_by, title) VALUES (acc::uuid, (SELECT id FROM fam), pg_temp.u('a'), 'Practice');
  PERFORM pg_temp.want(pg_temp.say('c', format('WITH x AS (DELETE FROM projects WHERE id = %L RETURNING 1) SELECT count(*)::text FROM x', acc)), '0', 'a member deletes none');
  PERFORM pg_temp.want(pg_temp.say('d', format('WITH x AS (DELETE FROM projects WHERE id = %L RETURNING 1) SELECT count(*)::text FROM x', acc)), '0', 'nor another house');
  PERFORM pg_temp.want(pg_temp.say('b', format('WITH x AS (DELETE FROM projects WHERE id = %L RETURNING 1) SELECT count(*)::text FROM x', acc)), '1', 'an admin may');
  -- The approved note.
  INSERT INTO feedback (id, instance_id, user_id, display_name, which_tab, feedback_text, triage_status, intake_category) VALUES
    (one, (SELECT id FROM fam), pg_temp.u('a'), 'A', 'books', 'A note', 'new', 'work'), (two, (SELECT id FROM fam), pg_temp.u('a'), 'A', 'PoeTech request', 'A request', 'new', 'work');
  UPDATE feedback SET submitted_at = now() - interval '40 days', triage_status = 'promoted' WHERE id IN (one, two);
  list := 'SELECT count(*)::text FROM jsonb_array_elements(public.waiting_items(%L)) e WHERE e ->> ''id'' = %L';
  PERFORM pg_temp.want(pg_temp.say('a', format(list, 'notes-approved-not-done', one)) || pg_temp.say('a', format(list, 'requests-approved-not-built', one)), '10', 'an approved note stands on its own list');
  PERFORM pg_temp.want(pg_temp.say('a', format(list, 'notes-approved-not-done', two)) || pg_temp.say('a', format(list, 'requests-approved-not-built', two)), '01', 'and a request is counted once');
  PERFORM pg_temp.want(pg_temp.say('d', format(list, 'notes-approved-not-done', one)), 'refused', 'another house reads none of it');
  UPDATE feedback SET triage_status = 'fixed' WHERE id = one;
  PERFORM pg_temp.want(pg_temp.say('a', format(list, 'notes-approved-not-done', one)), '0', 'done, it leaves');
  RAISE NOTICE 'WRITTEN IS LIVE SMOKE: PASS';
END $$;
ROLLBACK;
