-- 0488 SMOKE (DR-2634). One transaction, ROLLS BACK. PASS prints 'COMMUNITY CALENDAR SMOKE: PASS'. Made-up people.
BEGIN;
DO $$ DECLARE c uuid; posted uuid; inside uuid; team_ uuid; j jsonb; BEGIN
  SELECT id INTO c FROM instances WHERE slug = 'colg' AND instance_type = 'church';
  IF c IS NULL THEN RAISE EXCEPTION 'the practice church is missing'; END IF;
  PERFORM calendar_gather('colg', '[{"key":"day:2031-05-04:picnic","title":"Church picnic","day":"2031-05-04","time":"2:00 PM","found_in":"a flyer"}]');
  SELECT event_id INTO posted FROM calendar_book WHERE key = 'day:2031-05-04:picnic';
  INSERT INTO ministry_ops (instance_id, ministry, title, week_of, status, member_visible) VALUES (c, 'calendar', 'Members meeting', '2031-05-05', 'todo', true) RETURNING id INTO inside;
  INSERT INTO ministry_ops (instance_id, ministry, title, week_of, status, member_visible, area, community) VALUES (c, 'calendar', 'Ushers only', '2031-05-06', 'todo', false, 'ushers', true) RETURNING id INTO team_;
  INSERT INTO ministry_members (instance_id, ministry, display_name, job) VALUES (c, 'ushers', 'Ruth Maker', 'leader'), (c, 'ushers', 'Seth Quiet', 'member'), (c, 'ushers', 'someone@test.local', 'assistant');
  SET LOCAL ROLE anon;
  j := community_calendar('colg', '2031-05-01', '2031-05-31');
  IF NOT j @> '[{"title":"Church picnic"}]' THEN RAISE EXCEPTION 'what the church posted is not shown: %', j; END IF;
  IF j @> '[{"title":"Members meeting"}]' THEN RAISE EXCEPTION 'the church''s own meeting reached the street'; END IF;
  IF j @> '[{"title":"Ushers only"}]' THEN RAISE EXCEPTION 'a team''s own thing reached the street'; END IF;
  IF community_calendar('no-such-place', '2031-05-01', '2031-05-31') <> '[]' OR community_calendar('colg', '2000-01-01', '2031-05-31') <> '[]' THEN RAISE EXCEPTION 'an unbounded or unknown ask was answered'; END IF;
  IF NOT EXISTS (SELECT 1 FROM community_leaders('colg') WHERE name = 'Ruth Maker' AND ministry = 'ushers' AND job = 'leader') THEN RAISE EXCEPTION 'who leads is not shown'; END IF;
  IF EXISTS (SELECT 1 FROM community_leaders('colg') WHERE name IN ('Seth Quiet', 'someone@test.local')) THEN RAISE EXCEPTION 'somebody who does not lead, or an address, was shown'; END IF;
  BEGIN PERFORM 1 FROM ministry_members; IF FOUND THEN RAISE EXCEPTION 'a visitor read a team'; END IF; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  RESET ROLE;
  UPDATE ministry_ops SET community = true WHERE id = inside;
  UPDATE ministry_ops SET community = false WHERE id = posted;
  SET LOCAL ROLE anon;
  j := community_calendar('colg', '2031-05-01', '2031-05-31');
  IF NOT j @> '[{"title":"Members meeting"}]' OR j @> '[{"title":"Church picnic"}]' THEN RAISE EXCEPTION 'what a person said about who it is for was not kept'; END IF;
  RESET ROLE;
  RAISE NOTICE 'COMMUNITY CALENDAR SMOKE: PASS';
END $$;
ROLLBACK;
