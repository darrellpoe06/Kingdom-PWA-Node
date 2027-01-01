-- 0503 smoke: a paid order's due day, a license, a job, an application and a goal are on the calendar of whoever may read them, with no
-- customer or applicant named, and on nobody else's (DR-2663). Rolls back.
\set ON_ERROR_STOP 1
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0503')::uuid $$;
INSERT INTO auth.users (id, email) SELECT pg_temp.u(k), k || '0503@test.local' FROM unnest(ARRAY['a', 'b']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 'biz-0503', 'A maker', 'business'), (pg_temp.u('2'), 'prac-0503', 'A practice', 'therapy-practice'), (pg_temp.u('3'), 'fam-0503', 'A family', 'family');
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT pg_temp.u(k), pg_temp.u('a'), 'owner', 'Boss Test' FROM unnest(ARRAY['1', '2', '3']) k ON CONFLICT (instance_id, user_id) DO UPDATE SET role = 'owner';
INSERT INTO custom_orders (instance_id, created_by, slug, stage, customer_name, product_type, paid_at, turnaround_days, delivery) VALUES (pg_temp.u('1'), pg_temp.u('a'), 'o-0503', 'in-production', 'Secret Name', 'Jacket', '2027-02-01 12:00-06', 21, 'pickup'), (pg_temp.u('1'), pg_temp.u('a'), 'p-0503', 'inquiry', 'Secret Name', 'Unpaid hat', NULL, 21, 'ship');
INSERT INTO clinicians (instance_id, created_by, display_name, license_expires) VALUES (pg_temp.u('2'), pg_temp.u('a'), 'Counselor Test', '2027-02-10');
INSERT INTO budget_goals (instance_id, created_by, slug, name, goal_type, target_amount, target_date) SELECT pg_temp.u('3'), pg_temp.u('a'), 'g-0503', 'New roof', 'save', 100, '2027-02-20';
CREATE OR REPLACE FUNCTION pg_temp.sees(k text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE got text;
BEGIN
  PERFORM set_config('role', 'authenticated', true); PERFORM set_config('request.jwt.claims', json_build_object('sub', pg_temp.u(k), 'role', 'authenticated')::text, true);
  SELECT string_agg(x ->> 'title' || ' ' || (x ->> 'day'), '; ' ORDER BY x ->> 'day') INTO got FROM jsonb_array_elements(calendar_things('2027-02-01', '2027-02-28') -> 'things') x WHERE x ->> 'kind' IN ('order', 'practice', 'goal');
  PERFORM set_config('role', 'postgres', true); RETURN coalesce(got, 'nothing');
END $$;
DO $$
BEGIN
  IF pg_temp.sees('a') <> 'License runs out: Counselor Test 2027-02-10; Goal: New roof 2027-02-20; Order due: Jacket 2027-02-22' THEN RAISE EXCEPTION 'CALENDAR SMOKE FAIL: the owner sees %', pg_temp.sees('a'); END IF;
  IF pg_temp.sees('b') <> 'nothing' THEN RAISE EXCEPTION 'CALENDAR SMOKE FAIL: a stranger sees %', pg_temp.sees('b'); END IF;
END $$;
SELECT '0503 EVERY APP IS ON THE CALENDAR SMOKE: PASS';
ROLLBACK;
