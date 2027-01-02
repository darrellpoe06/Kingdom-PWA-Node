-- 0511 SMOKE: what we tried is kept for the house that tried it, and nobody else reads it. Made-up. Rolls back.
\set ON_ERROR_STOP 1
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0511')::uuid $$;
INSERT INTO auth.users (id, email) SELECT pg_temp.u(k), k || '0511@test.local' FROM unnest(ARRAY['a', 'b', 'c']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 's0511-one', 'One', 'family'), (pg_temp.u('2'), 's0511-two', 'Two', 'family');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('1'), pg_temp.u('a'), 'owner', 'Ann Owner'), (pg_temp.u('1'), pg_temp.u('b'), 'member', 'Bo Member'), (pg_temp.u('2'), pg_temp.u('c'), 'owner', 'Cy Elsewhere');
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege OR check_violation THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'WHAT WE TRIED SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
DO $$
DECLARE one uuid := pg_temp.u('1');
  add_ text := format('INSERT INTO marketing_tries (instance_id, slug, business, title, starts_on, ends_on, verdict) VALUES (%L, %%L, ''tlc'', %%L, %%L, %%L, %%L) RETURNING slug', one);
  reads text := 'SELECT count(*)::text FROM marketing_tries WHERE slug LIKE ''s0511-%''';
BEGIN
  PERFORM pg_temp.want(pg_temp.as_('a', format(add_, 's0511-1', 'A page for online couples therapy', '2027-01-04', '2027-02-04', 'open')), 's0511-1', 'an owner writes down a try');
  PERFORM pg_temp.want(pg_temp.as_('b', format(add_, 's0511-2', 'Called ten schools', '2027-01-04', NULL, 'did-not')), 's0511-2', 'so does somebody who works the list');
  PERFORM pg_temp.want(pg_temp.as_('a', format(add_, 's0511-3', 'Backwards', '2027-02-04', '2027-01-04', 'open')), 'refused', 'it cannot end before it starts');
  PERFORM pg_temp.want(pg_temp.as_('a', format(add_, 's0511-4', '  ', NULL, NULL, 'open')), 'refused', 'a try says what it was');
  PERFORM pg_temp.want(pg_temp.as_('a', format(add_, 's0511-5', 'Made up', NULL, NULL, 'amazing')), 'refused', 'there are four answers, and no others');
  PERFORM pg_temp.want(pg_temp.as_('b', reads), '2', 'the house reads both');
  PERFORM pg_temp.want(pg_temp.as_('c', reads), '0', 'another house reads nothing');
  PERFORM pg_temp.want(pg_temp.as_('c', format(add_, 's0511-6', 'Not mine', NULL, NULL, 'open')), 'refused', 'and writes nothing here');
  PERFORM pg_temp.as_('c', 'UPDATE marketing_tries SET verdict = ''worked'' WHERE slug = ''s0511-2'' RETURNING slug');
  PERFORM pg_temp.as_('b', 'DELETE FROM marketing_tries WHERE slug = ''s0511-2'' RETURNING slug');
  PERFORM pg_temp.want((SELECT verdict FROM marketing_tries WHERE slug = 's0511-2'), 'did-not', 'what did not work is still on the record');
  PERFORM pg_temp.want(pg_temp.as_('a', 'DELETE FROM marketing_tries WHERE slug = ''s0511-2'' RETURNING slug'), 's0511-2', 'an owner may take one away');
END $$;
\echo WHAT WE TRIED SMOKE: PASS
ROLLBACK;
