-- 0508 SMOKE: a church project has its start and its end, on the board and on the calendar. Made-up. Rolls back.
\set ON_ERROR_STOP 1
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0508')::uuid $$;
INSERT INTO auth.users (id, email) SELECT pg_temp.u(k), k || '0508@test.local' FROM unnest(ARRAY['a', 'b']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 's0508-church', 'Church', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.u('1'), pg_temp.u('a'), 'owner', 'Ann Office'), (pg_temp.u('1'), pg_temp.u('b'), 'member', 'Bo Member');
CREATE OR REPLACE FUNCTION pg_temp.as_(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege OR check_violation THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'STARTS AND ENDS SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
DO $$
DECLARE c uuid := pg_temp.u('1');
  add_ text := format('INSERT INTO church_projects (instance_id, key, title, stage, start_on, due_on) VALUES (%L, %%L, %%L, ''plan'', %%L, %%L) RETURNING key', c);
  board text := format('SELECT string_agg(concat_ws(''/'', p ->> ''title'', p ->> ''startOn'', p ->> ''dueOn''), '', '' ORDER BY p ->> ''title'') FROM jsonb_array_elements(church_board(%L) -> ''projects'') p', c);
  month_ text := format('SELECT coalesce(string_agg(concat_ws(''/'', t ->> ''title'', t ->> ''day'', t ->> ''last''), '', '' ORDER BY t ->> ''title''), ''nothing'') FROM jsonb_array_elements(calendar_church(%L, %%L, %%L)) t WHERE t ->> ''kind'' = ''church-project''', c);
BEGIN
  PERFORM pg_temp.want(pg_temp.as_('a', format(add_, 'p1', 'Paint', '2027-02-01', '2027-04-15')), 'p1', 'the office gives a start and an end');
  PERFORM pg_temp.want(pg_temp.as_('a', format(add_, 'p2', 'Roof', NULL, '2027-03-20')), 'p2', 'one day is still enough');
  PERFORM pg_temp.want(pg_temp.as_('a', format(add_, 'p3', 'Sign', '2027-03-05', NULL)), 'p3', 'or only the start');
  PERFORM pg_temp.want(pg_temp.as_('a', format(add_, 'p4', 'None', NULL, NULL)), 'p4', 'or no day yet');
  PERFORM pg_temp.want(pg_temp.as_('a', format(add_, 'p5', 'Backwards', '2027-04-15', '2027-02-01')), 'refused', 'it cannot end before it starts');
  PERFORM pg_temp.want(pg_temp.as_('b', board), 'None, Paint/2027-02-01/2027-04-15, Roof/2027-03-20, Sign/2027-03-05', 'a member reads both days');
  PERFORM pg_temp.want(pg_temp.as_('b', format(month_, '2027-03-01', '2027-03-31')), 'Paint/2027-02-01/2027-04-15, Roof/2027-03-20/2027-03-20, Sign/2027-03-05', 'in between, it is on the calendar too');
  PERFORM pg_temp.want(pg_temp.as_('b', format(month_, '2027-05-01', '2027-05-31')), 'nothing', 'and not after it ends');
  UPDATE church_projects SET stage = 'done', done_on = '2027-05-02' WHERE instance_id = c AND key = 'p1';
  PERFORM pg_temp.want(pg_temp.as_('b', format(month_, '2027-05-01', '2027-05-31')), 'Paint/2027-02-01/2027-05-02', 'finished late: it ran until the day it was finished');
END $$;
\echo A PROJECT STARTS AND ENDS SMOKE: PASS
ROLLBACK;
