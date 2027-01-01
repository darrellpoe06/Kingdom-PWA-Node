-- 0498 smoke: a worker's name is the worker, from any list; as many as are named; the word and the day go with it; he answers; the right
-- phones ring; the homes calendar holds rent, promises and the days given; and nobody else sees or changes any of it.
\set ON_ERROR_STOP 1
BEGIN;
INSERT INTO auth.users (id, email) VALUES ('a0000000-0000-4000-a000-000000000498', 'boss0498@test.local'), ('b0000000-0000-4000-a000-000000000498', 'w0498@test.local'), ('c0000000-0000-4000-a000-000000000498', 'x0498@test.local'), ('f0000000-0000-4000-a000-000000000498', 't0498@test.local');
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('d0000000-0000-4000-a000-000000000498', 'll-0498', 'A landlord', 'landlord'), ('d1000000-0000-4000-a000-000000000498', 'fam-0498', 'The family', 'family');
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ('d0000000-0000-4000-a000-000000000498', 'a0000000-0000-4000-a000-000000000498', 'owner', 'Boss Test'), ('d1000000-0000-4000-a000-000000000498', 'a0000000-0000-4000-a000-000000000498', 'owner', 'Boss Test')
  ON CONFLICT (instance_id, user_id) DO UPDATE SET role = 'owner';
INSERT INTO rentals (id, instance_id, created_by, slug, address) VALUES ('e0000000-0000-4000-a000-000000000498', 'd0000000-0000-4000-a000-000000000498', 'a0000000-0000-4000-a000-000000000498', 'door-0498', '1 Test St');
INSERT INTO rental_tenancies (id, instance_id, created_by, tenant_user_id, rental_ref, property_label, tenant_name, monthly_rent, status, lease_start, rent_due_day, tenant_from) VALUES
  ('e1000000-0000-4000-a000-000000000498', 'd0000000-0000-4000-a000-000000000498', 'a0000000-0000-4000-a000-000000000498', 'f0000000-0000-4000-a000-000000000498', 'door-0498', '1 Test St', 'Secret Name', 777, 'active', '2026-01-01', 31, '2026-01-01');
INSERT INTO property_access_invites (instance_id, email, role_label, display_name, capabilities, claimed_by, claimed_at) VALUES
  ('d0000000-0000-4000-a000-000000000498', 'w0498@test.local', 'manager', 'Walter Test', '{docs.add}', 'b0000000-0000-4000-a000-000000000498', now()),
  ('d0000000-0000-4000-a000-000000000498', 'x0498@test.local', 'field_worker', 'Xavier Test', '{docs.add}', 'c0000000-0000-4000-a000-000000000498', now()),
  ('d0000000-0000-4000-a000-000000000498', 'y0498@test.local', 'field_worker', 'Xavier Other', '{docs.add}', NULL, NULL);
INSERT INTO board_tasks (instance_id, created_by, slug, board_slug, board_title, title, status) VALUES ('d1000000-0000-4000-a000-000000000498', 'a0000000-0000-4000-a000-000000000498', 'walls-0498', 'airbnb-ready:x', 'Getting it ready', 'Walls', 'not-started');
CREATE OR REPLACE FUNCTION pg_temp.as_user(_who uuid) RETURNS void LANGUAGE plpgsql AS $$
BEGIN PERFORM set_config('request.jwt.claims', json_build_object('sub', _who, 'role', 'authenticated')::text, true); PERFORM set_config('role', 'authenticated', true); END $$;
GRANT EXECUTE ON FUNCTION pg_temp.as_user(uuid) TO authenticated, anon;
DO $$
DECLARE i uuid := 'd0000000-0000-4000-a000-000000000498'; fam uuid := 'd1000000-0000-4000-a000-000000000498'; d uuid := 'e0000000-0000-4000-a000-000000000498'; boss uuid := 'a0000000-0000-4000-a000-000000000498';
  w uuid := 'b0000000-0000-4000-a000-000000000498'; x uuid := 'c0000000-0000-4000-a000-000000000498'; ten uuid := 'f0000000-0000-4000-a000-000000000498'; r tenant_maintenance_requests; n int; j jsonb; g uuid; no boolean := false; c jsonb;
BEGIN
  PERFORM pg_temp.as_user(boss);
  -- His name in the words is enough. A tenant's words hand out nothing, and two people of one name are never guessed between.
  INSERT INTO tenant_maintenance_requests (instance_id, rental_id, title, detail, created_by, created_by_role) VALUES (i, d, 'Tile broken', 'Walter has agreed to fixing this.', boss, 'landlord') RETURNING * INTO r;
  IF r.assigned_to IS DISTINCT FROM w OR r.assigned_to_label <> 'Walter Test' THEN RAISE EXCEPTION 'a name in the words did not give him the job: %', r.assigned_to_label; END IF;
  INSERT INTO tenant_maintenance_requests (instance_id, rental_id, title, created_by, created_by_role) VALUES (i, d, 'Ask Xavier', boss, 'landlord') RETURNING * INTO r;
  IF r.assigned_to IS NOT NULL THEN RAISE EXCEPTION 'guessed between two people'; END IF;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO tenant_maintenance_requests (instance_id, rental_id, title, created_by_role) VALUES (i, d, 'Walter never came', 'tenant') RETURNING * INTO r;
  IF r.assigned_to IS NOT NULL THEN RAISE EXCEPTION 'a tenant gave out a job'; END IF;
  PERFORM pg_temp.as_user(boss);
  -- The button that saves the name alone.
  UPDATE tenant_maintenance_requests SET assigned_to = NULL, assigned_to_label = 'walter' WHERE id = r.id RETURNING * INTO r;
  IF r.assigned_to IS DISTINCT FROM w THEN RAISE EXCEPTION 'the name alone is still nobody'; END IF;
  -- Three people, one move, one word, one day.
  SELECT count(*) INTO n FROM give_work(i, 'request', r.id::text, '[{"name":"Walter Test"},{"name":"Xavier Test"},{"name":"Somebody New","phone":"2175550100"}]', 'Key is in the box', '2027-02-08');
  IF n <> 3 THEN RAISE EXCEPTION 'three were given it, % have it', n; END IF;
  IF (SELECT count(*) FROM work_order_crew WHERE request_id = r.id AND ended_at IS NULL) <> 2 THEN RAISE EXCEPTION 'the crew is not two'; END IF;
  IF (SELECT count(*) FROM tenancy_notes WHERE request_id = r.id AND body LIKE 'Key is in the box%February 8%') <> 1 THEN RAISE EXCEPTION 'the word is not on its history once'; END IF;
  PERFORM give_work(i, 'request', r.id::text, '[{"name":"Walter Test"}]', NULL, NULL);
  IF (SELECT told FROM work_given WHERE ref = r.id::text AND user_id = w) <> 'Key is in the box' THEN RAISE EXCEPTION 'nothing to say changed what was said'; END IF;
  -- The same on the property's board.
  PERFORM give_work(fam, 'task', 'walls-0498', '[{"name":"Walter Test"},{"name":"Xavier Test"}]', NULL, '2027-02-10', 'Walls', '1 Test St');
  -- He reads all of it, who is with him, and gives a later day.
  PERFORM pg_temp.as_user(w);
  j := my_work();
  IF jsonb_array_length(j) <> 3 THEN RAISE EXCEPTION 'his jobs: %', j; END IF;
  IF NOT EXISTS (SELECT 1 FROM my_assigned_work_orders() o WHERE o.title = 'Walls' AND o.door_label = '1 Test St') OR NOT EXISTS (SELECT 1 FROM my_assigned_work_orders() o WHERE o.detail LIKE '%For you: Key is in the box') THEN RAISE EXCEPTION 'the app he has does not show it'; END IF;
  SELECT id INTO g FROM work_given WHERE kind = 'task' AND user_id = w;
  PERFORM answer_work(g, '2027-02-15', 'Waiting on drywall');
  BEGIN PERFORM give_work(fam, 'task', 'walls-0498', '[{"name":"Xavier Test"}]'); EXCEPTION WHEN insufficient_privilege THEN no := true; END;
  IF NOT no THEN RAISE EXCEPTION 'a worker gave out a job'; END IF;
  IF EXISTS (SELECT 1 FROM work_given WHERE user_id = x) THEN RAISE EXCEPTION 'one worker reads what another was told'; END IF;
  c := calendar_things('2027-02-01', '2027-02-28') -> 'things';
  IF NOT c @> '[{"title":"Walter Test: Walls","day":"2027-02-15"}]' THEN RAISE EXCEPTION 'his day is not on his calendar: %', c; END IF;
  IF c::text LIKE '%Xavier Test:%' THEN RAISE EXCEPTION 'another worker''s day is on his calendar'; END IF;
  PERFORM pg_temp.as_user(x); no := false;
  BEGIN PERFORM answer_work(g, '2027-03-01'); EXCEPTION WHEN insufficient_privilege THEN no := true; END;
  IF NOT no THEN RAISE EXCEPTION 'somebody answered for him'; END IF;
  -- The owner sees more time was asked for, agrees, and the calendar holds rent, a promise and the days.
  PERFORM pg_temp.as_user(boss);
  IF NOT (SELECT expected_on > wanted_by AND said = 'Waiting on drywall' FROM work_given WHERE id = g) THEN RAISE EXCEPTION 'the owner does not see the answer'; END IF;
  PERFORM agree_work_day(g);
  IF (SELECT wanted_by FROM work_given WHERE id = g) <> '2027-02-15' THEN RAISE EXCEPTION 'agreeing did not move our day'; END IF;
  PERFORM set_config('role', 'postgres', true);
  INSERT INTO rent_records (instance_id, tenancy_id, amount, method, status, reported_by_role, for_period, rest_promised_on, paid_on) VALUES (i, 'e1000000-0000-4000-a000-000000000498', 100, 'cash', 'confirmed', 'landlord', to_char(now() AT TIME ZONE 'America/Chicago', 'YYYY-MM'), '2027-02-08', (now() AT TIME ZONE 'America/Chicago')::date);
  PERFORM pg_temp.as_user(boss);
  c := calendar_things('2027-02-01', '2027-02-28');
  IF c -> 'not_read' ? 'rent' OR c -> 'not_read' ? 'who is on it' OR c -> 'not_read' ? 'rent promised' OR c -> 'not_read' ? 'warranty' OR c -> 'not_read' ? 'application' OR c -> 'not_read' ? 'application money' OR c -> 'not_read' ? 'work that came in' THEN RAISE EXCEPTION 'a list could not be read: %', c -> 'not_read'; END IF;
  IF NOT c -> 'things' @> '[{"kind":"rent","title":"Rent due: 1 Test St","day":"2027-02-28","done":false}]' OR NOT c -> 'things' @> '[{"title":"Rest of the rent promised: 1 Test St","day":"2027-02-08"}]' OR NOT c -> 'things' @> '[{"title":"Xavier Test: Walls","day":"2027-02-10"}]' THEN RAISE EXCEPTION 'the homes calendar: %', c -> 'things'; END IF;
  IF c::text LIKE '%Secret Name%' OR regexp_replace(c::text, '[0-9a-f]{8}-[0-9a-f-]{27}', '', 'g') LIKE '%777%' THEN RAISE EXCEPTION 'a name or an amount is on the calendar'; END IF;
  PERFORM set_rent_day('e1000000-0000-4000-a000-000000000498', 8);
  IF NOT calendar_things('2027-02-01', '2027-02-28') -> 'things' @> '[{"title":"Rent due: 1 Test St","day":"2027-02-08"}]' THEN RAISE EXCEPTION 'the rent day did not move'; END IF;
  -- A tenant sees their own rent day, nobody's job, and sets nothing.
  PERFORM pg_temp.as_user(ten); no := false;
  IF EXISTS (SELECT 1 FROM work_given) THEN RAISE EXCEPTION 'a tenant reads who was given what'; END IF;
  BEGIN PERFORM set_rent_day('e1000000-0000-4000-a000-000000000498', 20); EXCEPTION WHEN insufficient_privilege THEN no := true; END;
  IF NOT no THEN RAISE EXCEPTION 'a tenant moved the rent day'; END IF;
  -- Taken off: gone from his list and the crew. Done on the board: gone from everybody's.
  PERFORM pg_temp.as_user(boss);
  PERFORM take_off_work((SELECT id FROM work_given WHERE ref = r.id::text AND user_id = x AND ended_at IS NULL));
  UPDATE board_tasks SET status = 'done' WHERE slug = 'walls-0498';
  PERFORM pg_temp.as_user(x);
  IF jsonb_array_length(my_work()) <> 0 OR EXISTS (SELECT 1 FROM my_assigned_work_orders()) THEN RAISE EXCEPTION 'he still has it: %', my_work(); END IF;
  -- The phones: each worker for his own, the owner for the answer, nobody for what he did himself.
  PERFORM set_config('role', 'postgres', true);
  UPDATE board_tasks SET status = 'not-started' WHERE slug = 'walls-0498';
  IF (SELECT array_agg(side ORDER BY side) FROM work_to_ring(g)) IS DISTINCT FROM ARRAY['jobanswer', 'jobword'] THEN RAISE EXCEPTION 'the wrong phones: %', (SELECT array_agg(side) FROM work_to_ring(g)); END IF;
  IF EXISTS (SELECT 1 FROM work_to_ring(g) z WHERE z.side = 'jobword' AND z.user_ids <> ARRAY[w]) OR EXISTS (SELECT 1 FROM work_to_ring(g) z WHERE z.side = 'jobanswer' AND z.user_ids <> ARRAY[boss]) THEN RAISE EXCEPTION 'somebody else''s phone rings'; END IF;
  -- Let go: nothing of ours is left on his phone.
  UPDATE property_access_invites SET revoked = true WHERE claimed_by = w;
  PERFORM pg_temp.as_user(w);
  IF jsonb_array_length(my_work()) <> 0 OR EXISTS (SELECT 1 FROM work_given) THEN RAISE EXCEPTION 'let go, and still reading our jobs'; END IF;
  PERFORM set_config('role', 'postgres', true);
END $$;
SELECT '0498 A NAME ON A JOB SMOKE: PASS';
ROLLBACK;
