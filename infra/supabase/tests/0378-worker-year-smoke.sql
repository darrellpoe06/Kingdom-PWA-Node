-- 0378 SMOKE — what each worker was paid this year (DR-2317). Rolls back.
-- PASS prints 'WORKER YEAR SMOKE: PASS'.
-- a owner, b manager, c worker with an account, d another worker with an account.
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0378')::uuid $$;
CREATE OR REPLACE FUNCTION pg_temp.i() RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT '00000000-0000-4000-b000-000000010378'::uuid $$;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', pg_temp.u(k), 'authenticated', 'authenticated', k || '378@test.local', '', now(), now() FROM unnest(ARRAY['a','b','c','d']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.i(), 'pay-378', 'Pay Co', 'business') ON CONFLICT (id) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (pg_temp.i(), pg_temp.u('a'), 'owner', 'Owner') ON CONFLICT DO NOTHING;
INSERT INTO property_access_invites (instance_id, email, role_label, scope_ref, capabilities, display_name, invited_by, claimed_at, claimed_by) VALUES
  (pg_temp.i(), 'b378@test.local', 'manager', '*', '{request.manage,rentroll.view}', 'Manager', pg_temp.u('a'), now(), pg_temp.u('b')),
  (pg_temp.i(), 'c378@test.local', 'field_worker', '*', '{docs.add}', 'Cal Worker', pg_temp.u('a'), now(), pg_temp.u('c')),
  (pg_temp.i(), 'd378@test.local', 'field_worker', '*', '{docs.add}', 'Dee Worker', pg_temp.u('a'), now(), pg_temp.u('d'));
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, property_type, status) VALUES (pg_temp.u('1'), pg_temp.i(), pg_temp.u('a'), 'PY-1', 'One', '1 Pay Way', 'single-family', 'vacant');
INSERT INTO tenant_maintenance_requests (id, instance_id, rental_id, title, status, created_by, created_by_role) VALUES (pg_temp.u('2'), pg_temp.i(), pg_temp.u('1'), 'Roof', 'resolved', pg_temp.u('a'), 'landlord');
-- Cal was paid on the job by name, before he had an account.
INSERT INTO work_order_crew (request_id, instance_id, name, part, token, added_by, paid_amount, paid_on, paid_how) VALUES (pg_temp.u('2'), pg_temp.i(), 'Cal  worker', 'lead', repeat('a', 64), pg_temp.u('a'), 1500, '2026-05-01', 'check');
CREATE OR REPLACE FUNCTION pg_temp.say(k text, q text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE n text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  BEGIN EXECUTE q INTO n; EXCEPTION WHEN insufficient_privilege OR check_violation THEN n := 'refused'; END;
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '{}', true); RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.want(got text, expected text, what text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF got IS DISTINCT FROM expected THEN RAISE EXCEPTION 'WORKER YEAR SMOKE FAIL: % (expected %, got %)', what, expected, got; END IF; END $$;
DO $$
DECLARE
  pay text := 'SELECT (public.write_worker_payment(pg_temp.i(), %L, %L, %s, %L, %L) IS NOT NULL)::text';
  total text := 'SELECT (public.worker_year(pg_temp.i(), 2026)->0->>''counted'') || ''|'' || (public.worker_year(pg_temp.i(), 2026)->0->>''not_counted'')';
  mine text := 'SELECT coalesce(public.my_pay_year(2026)->0->>''counted'', ''none'')';
BEGIN
  PERFORM pg_temp.want(pg_temp.say('b', format(pay, pg_temp.u('c'), 'Cal Worker', 600, '2026-06-01', 'cash')), 'refused', 'a manager does not write down pay');
  PERFORM pg_temp.want(pg_temp.say('a', format(pay, pg_temp.u('c'), 'Cal Worker', 600, '2026-06-01', 'cash')), 'true', 'the owner does');
  PERFORM pg_temp.want(pg_temp.say('a', format(pay, pg_temp.u('c'), 'Cal Worker', 300, '2026-07-01', 'card')), 'true', 'a card payment');
  PERFORM pg_temp.want(pg_temp.say('a', format(pay, pg_temp.u('c'), 'Cal Worker', 900, '2025-07-01', 'cash')), 'true', 'last year''s');
  PERFORM pg_temp.want(pg_temp.say('a', total), '2100.00|300.00', 'the job and the other payment are one person; the card and last year are not in it');
  PERFORM pg_temp.want(pg_temp.say('c', mine), '2100.00', 'the worker reads the same number');
  PERFORM pg_temp.want(pg_temp.say('d', mine), 'none', 'another worker reads nothing of it');
  PERFORM pg_temp.want(coalesce(pg_temp.say('c', 'SELECT public.worker_year(pg_temp.i(), 2026)::text'), 'nothing'), 'nothing', 'a worker does not read everyone''s');
  PERFORM pg_temp.want(coalesce(pg_temp.say('b', 'SELECT public.worker_year(pg_temp.i(), 2026)::text'), 'nothing'), 'nothing', 'nor a manager');
  PERFORM pg_temp.want(pg_temp.say('c', 'SELECT count(*)::text FROM worker_payments'), 'refused', 'the list is not read directly');
  PERFORM pg_temp.want(pg_temp.say('a', format('SELECT public.set_worker_tax(pg_temp.i(), %L, ''2026-05-01'', false, 2026, ''2027-01-15'')::text', pg_temp.u('c'))), 'true', 'the W-9 and the form are marked');
  PERFORM pg_temp.want(pg_temp.say('c', 'SELECT (public.my_pay_year(2026)->0->>''w9'') || ''|'' || (public.my_pay_year(2026)->0->>''form_given'')'), 'true|2027-01-15', 'the worker sees both');
  PERFORM pg_temp.want(pg_temp.say('d', format('SELECT public.set_worker_tax(pg_temp.i(), %L, NULL, true)::text', pg_temp.u('c'))), 'refused', 'a worker does not change it');
  PERFORM pg_temp.want(pg_temp.say('a', 'SELECT count(*)::text FROM public.unposted_job_pay() WHERE name ILIKE ''cal%'''), '4', 'all of it waits for the books');
  PERFORM pg_temp.want(coalesce(pg_temp.say('b', 'SELECT count(*)::text FROM public.unposted_job_pay()'), '0'), '0', 'none of it for a manager');
  PERFORM pg_temp.want(pg_temp.say('a', 'SELECT bool_and(public.job_pay_posted(id, ''tx-'' || id))::text FROM public.unposted_job_pay() WHERE paid_amount = 600'), 'true', 'the books took one');
  PERFORM pg_temp.want(pg_temp.say('a', 'SELECT count(*)::text FROM public.unposted_job_pay() WHERE name ILIKE ''cal%'''), '3', 'once');
  PERFORM pg_temp.want(pg_temp.say('a', format('SELECT public.correct_worker_payment(%L, NULL, true)::text', (SELECT id FROM worker_payments WHERE amount = 600))), 'refused', 'what is in the books is corrected there');
  PERFORM pg_temp.want(pg_temp.say('a', format('SELECT public.correct_worker_payment(%L, NULL, true)::text', (SELECT id FROM worker_payments WHERE amount = 300))), 'true', 'a mistake comes off');
  PERFORM pg_temp.want(pg_temp.say('a', total), '2100.00|0', 'and out of the total');
  RAISE NOTICE 'WORKER YEAR SMOKE: PASS';
END $$;
ROLLBACK;
