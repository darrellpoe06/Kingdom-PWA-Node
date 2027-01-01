-- 0492 SMOKE (DR-2641): deleted, and it stays deleted. One transaction, ROLLS BACK. PASS prints 'STAYS DELETED SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0492')::uuid, 'authenticated', 'authenticated', k || '492@test.local', '', now(), now() FROM unnest(ARRAY['a', 'b']) k;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000000492', 'gone-492', 'G', 'church');
INSERT INTO instance_members (instance_id, user_id, role, display_name) SELECT '00000000-0000-4000-b000-000000000492', ('00000000-0000-4000-a000-0000000' || k || '0492')::uuid, r, n FROM (VALUES ('a', 'owner', 'Office Ann'), ('b', 'member', 'Mia Member')) v(k, r, n);
CREATE FUNCTION pg_temp.be(k text) RETURNS void LANGUAGE sql AS $$ SELECT set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || k || '0492', 'role', 'authenticated')::text, true) $$;
CREATE FUNCTION pg_temp.must(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION '0492: %', what; END IF; END $$;
CREATE FUNCTION pg_temp.ari(k text, t text, d text, p text DEFAULT NULL) RETURNS void LANGUAGE sql AS $$ SELECT calendar_gather('gone-492', jsonb_build_array(jsonb_build_object('key', k, 'title', t, 'day', d, 'picture', p))) $$;
CREATE FUNCTION pg_temp.on_it(t text) RETURNS int LANGUAGE sql AS $$ SELECT count(*)::int FROM ministry_ops WHERE instance_id = '00000000-0000-4000-b000-000000000492' AND archived_at IS NULL AND title ILIKE t $$;
CREATE FUNCTION pg_temp.id_of(t text) RETURNS uuid LANGUAGE sql AS $$ SELECT id FROM ministry_ops WHERE instance_id = '00000000-0000-4000-b000-000000000492' AND archived_at IS NULL AND title ILIKE t ORDER BY week_of DESC LIMIT 1 $$;
SELECT pg_temp.must(yearless('Moses, Part II (Bible theatre)') = yearless('Moses, Part III (Bible theatre)') AND yearless('45th Annual Shepherd''s Day') = yearless('44th Annual Shepherd''s Day') AND yearless('Mother''s Day') <> yearless('Father''s Day'), 'one name across the years');
SELECT pg_temp.must(shares_a_word('Moses, Part II (Bible theatre)', 'Play: Moses Part 2') AND NOT shares_a_word('Free Community Event', 'Community Worship Service'), 'a telling word, not a common one');
SELECT pg_temp.ari('f:moses', 'Moses, Part II (Bible theatre)', '2026-11-06', '/uploads/6/0/6/7/6067835/moses.jpg'), pg_temp.ari('f:moses1', 'Moses, Part I (Bible theatre)', '2025-11-07'), pg_temp.ari('f:choir', 'Choir Concert', '2026-11-06'),
  pg_temp.ari('f:mom', 'Mother''s Day', '2026-05-10', '/uploads/6/0/6/7/6067835/mom.jpg'), pg_temp.ari('f:grief', 'GriefShare', '2026-05-06'), pg_temp.ari('f:hire', 'Hiring event', '2026-11-08', '/uploads/6/0/6/7/6067835/hire.jpg');
SELECT pg_temp.be('b'); SELECT pg_temp.must(NOT calendar_delete(pg_temp.id_of('Moses, Part II %'), true) AND NOT calendar_flyer_off(pg_temp.id_of('Hiring%')), 'a member deletes nothing');
SELECT pg_temp.must((SELECT count(*) = 0 FROM calendar_refused WHERE instance_id = '00000000-0000-4000-b000-000000000492'), 'and nothing is refused by it');
SELECT pg_temp.be('a');
SELECT pg_temp.must(calendar_delete(pg_temp.id_of('Moses, Part II %'), true), 'the office deletes it for good');
SELECT pg_temp.must(pg_temp.on_it('Moses%') = 0 AND pg_temp.on_it('Choir%') = 1, 'the year before goes with it, and what else was on that day stays');
SELECT pg_temp.ari('f:moses', 'Moses, Part II (Bible theatre)', '2026-11-06', '/uploads/6/0/6/7/6067835/moses.jpg'), pg_temp.ari('m:moses', 'Play: Moses Part 2', '2026-11-06'), pg_temp.ari('f:moses3', 'Moses, Part III (Bible theatre)', '2027-11-05'), pg_temp.ari('x:same', 'A night of theatre', '2026-11-07', '/uploads/6/0/6/7/6067835/moses.jpg');
SELECT pg_temp.must(pg_temp.on_it('%Moses%') = 0 AND pg_temp.on_it('%theatre%') = 0, 'not by the same flyer, not by another name, not next year, not by its picture on another day');
SELECT pg_temp.must(EXISTS (SELECT 1 FROM calendar_log WHERE instance_id = '00000000-0000-4000-b000-000000000492' AND by_ari AND did = 'left off' AND title = 'Play: Moses Part 2'), 'and the record says he left it off');
SELECT pg_temp.must(calendar_delete(pg_temp.id_of('GriefShare'), false), 'one evening is deleted');
SELECT pg_temp.ari('f:grief', 'GriefShare', '2026-05-06'), pg_temp.ari('f:grief2', 'GriefShare', '2026-05-13');
SELECT pg_temp.must(pg_temp.on_it('GriefShare') = 1, 'only that evening stays off; the next one comes');
SELECT pg_temp.must(calendar_flyer_off(pg_temp.id_of('Hiring%')), 'its flyer comes off'); SELECT pg_temp.ari('f:hire', 'Hiring event', '2026-11-08', '/uploads/6/0/6/7/6067835/hire.jpg');
SELECT pg_temp.must((SELECT picture_site IS NULL FROM ministry_ops WHERE id = pg_temp.id_of('Hiring%')), 'the event stays and its flyer is not put back');
SELECT pg_temp.must(calendar_refused_pictures('gone-492') @> ARRAY['/uploads/6/0/6/7/6067835/moses.jpg', '/uploads/6/0/6/7/6067835/hire.jpg'] AND NOT calendar_refused_pictures('gone-492') @> ARRAY['/uploads/6/0/6/7/6067835/mom.jpg'], 'the website''s own copies are left out of the app too');
SELECT calendar_save(gen_random_uuid(), '00000000-0000-4000-b000-000000000492', NULL, '{"title":"Moses, Part IV (Bible theatre)","day":"2028-11-03","repeats":"none","who":"church"}');
SELECT pg_temp.must(pg_temp.on_it('Moses, Part IV%') = 1, 'a person may always put it on by hand'); SELECT pg_temp.ari('f:moses5', 'Moses, Part V (Bible theatre)', '2029-11-02');
SELECT pg_temp.must(pg_temp.on_it('Moses, Part V %') = 1, 'and then it is wanted again');
SET LOCAL ROLE authenticated;
DO $$ BEGIN PERFORM 1 FROM calendar_refused; RAISE EXCEPTION '0492: read by hand'; EXCEPTION WHEN insufficient_privilege THEN NULL; END $$;
DO $$ BEGIN PERFORM calendar_refused_pictures('gone-492'); RAISE EXCEPTION '0492: anybody read what was refused'; EXCEPTION WHEN insufficient_privilege THEN NULL; END $$;
RESET ROLE;
SELECT 'STAYS DELETED SMOKE: PASS' AS result;
ROLLBACK;
