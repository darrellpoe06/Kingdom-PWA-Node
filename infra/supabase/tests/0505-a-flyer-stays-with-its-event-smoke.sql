-- 0505 smoke: a weekly event wears its flyer on each of its days; a yearly one, a guest and one taken off do not take another's (DR-2667). Rolls back.
\set ON_ERROR_STOP 1
BEGIN;
CREATE OR REPLACE FUNCTION pg_temp.u(k text) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-4000-a000-0000000' || k || '0505')::uuid $$;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES (pg_temp.u('1'), 'church-0505', 'A church', 'church'), (pg_temp.u('2'), 'church2-0505', 'Another', 'church');
CREATE OR REPLACE FUNCTION pg_temp.put(c text, t text, d date, pic text DEFAULT NULL) RETURNS uuid LANGUAGE sql AS $$
  INSERT INTO ministry_ops (instance_id, ministry, title, week_of, status, member_visible, picture_site) VALUES (pg_temp.u(c), 'calendar', t, d, 'todo', true, pic) RETURNING id $$;
CREATE OR REPLACE FUNCTION pg_temp.has(c text, t text) RETURNS text LANGUAGE sql AS $$
  SELECT string_agg(CASE WHEN picture_site IS NULL THEN '-' ELSE 'F' END, '' ORDER BY week_of) FROM ministry_ops WHERE instance_id = pg_temp.u(c) AND title = t $$;
DO $$
DECLARE p text := '/uploads/6/0/6/7/6067835/x_orig.jpg'; a uuid; got text;
BEGIN
  a := pg_temp.put('1', 'GriefShare', '2026-04-01');
  PERFORM pg_temp.put('1', 'GriefShare', '2026-04-01'::date + 7 * n) FROM generate_series(1, 9) n;
  PERFORM pg_temp.put('1', 'GriefShare', '2027-04-01'); PERFORM pg_temp.put('2', 'GriefShare', '2026-04-08');
  UPDATE ministry_ops SET picture_site = p WHERE id = a;
  got := pg_temp.has('1', 'GriefShare');
  IF got <> 'FFFFFFFFFF-' THEN RAISE EXCEPTION 'FLYER SMOKE FAIL: every day of this year''s, not next year''s: %', got; END IF;
  IF pg_temp.has('2', 'GriefShare') <> '-' THEN RAISE EXCEPTION 'FLYER SMOKE FAIL: another church took it'; END IF;
  PERFORM pg_temp.put('1', 'GriefShare', '2026-06-10');
  IF pg_temp.has('1', 'GriefShare') <> 'FFFFFFFFFFF-' THEN RAISE EXCEPTION 'FLYER SMOKE FAIL: a day added later came without it: %', pg_temp.has('1', 'GriefShare'); END IF;
  UPDATE ministry_ops SET picture_site = NULL WHERE id = a;
  IF pg_temp.has('1', 'GriefShare') <> '-FFFFFFFFFF-' THEN RAISE EXCEPTION 'FLYER SMOKE FAIL: taken off and put back: %', pg_temp.has('1', 'GriefShare'); END IF;
  PERFORM pg_temp.put('1', 'Guest speaker at Sunday Worship', '2026-04-05', p); PERFORM pg_temp.put('1', 'Guest speaker at Sunday Worship', '2026-04-12');
  IF pg_temp.has('1', 'Guest speaker at Sunday Worship') <> 'F-' THEN RAISE EXCEPTION 'FLYER SMOKE FAIL: one guest wears another''s face'; END IF;
  PERFORM pg_temp.put('1', 'Men''s Fellowship', '2026-06-27', p); PERFORM pg_temp.put('1', 'Men''s Fellowship', '2026-07-25');
  IF pg_temp.has('1', 'Men''s Fellowship') <> 'F-' THEN RAISE EXCEPTION 'FLYER SMOKE FAIL: a monthly one with its date on the flyer'; END IF;
END $$;
SELECT '0505 A FLYER STAYS WITH ITS EVENT SMOKE: PASS';
ROLLBACK;
