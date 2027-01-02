-- 0519 SMOKE (DR-2715). One transaction, ROLLS BACK. PASS prints 'CONFERENCE SMOKE: PASS'. Made-up names.
BEGIN;
DO $$ DECLARE c uuid; other uuid; here uuid; j jsonb; BEGIN
  SELECT id INTO c FROM instances WHERE slug = 'colg' AND instance_type = 'church';
  IF c IS NULL THEN RAISE EXCEPTION 'the practice church is missing'; END IF;
  INSERT INTO conferences (instance_id, name, dates_label, status) VALUES (c, 'Smoke Assembly', 'July 14 - 16, 2031', 'active') RETURNING id INTO here;
  INSERT INTO conferences (instance_id, name, status) VALUES (c, 'Smoke Draft', 'draft'), (c, 'Smoke Put Away', 'archived');
  INSERT INTO event_sessions (instance_id, conference_id, day, time, title, capacity, status) VALUES (c, here, 'Tue', '7:00 PM', 'Smoke Worship', 77, 'active'), (c, here, 'Tue', '8:00 PM', 'Smoke Removed', 5, 'archived');
  SELECT id INTO other FROM instances WHERE instance_type <> 'church' LIMIT 1;
  INSERT INTO conferences (instance_id, name, status) VALUES (other, 'Smoke Private', 'active');
  SET LOCAL ROLE anon;
  j := church_conferences('colg');
  IF NOT j @> '[{"name":"Smoke Assembly","dates_label":"July 14 - 16, 2031","sessions":[{"title":"Smoke Worship"}]}]' THEN RAISE EXCEPTION 'a visitor is not shown what the office put up: %', j; END IF;
  IF j::text ~ 'Smoke Draft|Smoke Put Away|Smoke Removed|Smoke Private' THEN RAISE EXCEPTION 'something not put up was shown'; END IF;
  IF j::text ~ 'capacity|created_by|instance_id' THEN RAISE EXCEPTION 'the office''s own work was shown'; END IF;
  IF church_conferences('no-such-place') <> '[]' OR church_conferences(NULL) <> '[]' THEN RAISE EXCEPTION 'an unknown place was answered'; END IF;
  BEGIN PERFORM 1 FROM conference_public_registrations; IF FOUND THEN RAISE EXCEPTION 'a visitor read who is coming'; END IF; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN UPDATE conferences SET name = 'x'; IF FOUND THEN RAISE EXCEPTION 'a visitor changed the conference'; END IF; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  INSERT INTO conference_public_registrations (conference_name, name, meal_type, party_size, source, status) VALUES ('Smoke Assembly', 'Ruth Maker', 'Regular', 2, 'public-link', 'new');
  RESET ROLE;
  IF NOT EXISTS (SELECT 1 FROM conference_public_registrations WHERE conference_name = 'Smoke Assembly' AND party_size = 2) THEN RAISE EXCEPTION 'a visitor could not register'; END IF;
  RAISE NOTICE 'CONFERENCE SMOKE: PASS';
END $$;
ROLLBACK;
