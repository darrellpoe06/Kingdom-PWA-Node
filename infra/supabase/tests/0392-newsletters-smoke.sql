-- 0392: a newsletter starts a lesson by itself, once, and only a lesson steward may choose. Rolled back.
BEGIN;
DO $$
DECLARE home uuid; me uuid := 'f13843f2-742b-4f8a-82af-7ecfbdc536ec'; n integer; got uuid; b text;
BEGIN
  SELECT id INTO home FROM instances LIMIT 1;
  IF home IS NULL THEN RAISE EXCEPTION 'the test needs one instance'; END IF;
  DELETE FROM newsletter_issues;
  INSERT INTO newsletter_issues (mail_tag, address, subject, words, sent_at) VALUES
    ('mail:0000000000000001', 'techbrew@morningbrew.com', 'The older Tech Brew issue', 'older words', now() - interval '1 day'),
    ('mail:0000000000000002', 'techbrew@morningbrew.com', 'The newest Tech Brew issue', 'newest words', now()),
    ('mail:0000000000000003', 'bytebytego@substack.com', 'How a cache keeps its promises', 'cache words', now()),
    ('mail:0000000000000004', 'itbrew@morningbrew.com', 'An issue he forwarded himself', 'forwarded words', now()),
    ('mail:0000000000000005', 'ruben@substack.com', 'One he has not turned on', 'off words', now()),
    ('mail:0000000000000006', 'email@nl.npr.org', 'A week old already now', 'old words', now() - interval '8 days');
  INSERT INTO agent_inbox (instance_id, created_by, body, tags, source) VALUES (home, me, E'Lesson\nSubject: An issue he forwarded himself\nwords', '["research","create:lesson"]', 'email');
  n := newsletter_start(home, me, 2);
  IF n <> 2 THEN RAISE EXCEPTION 'expected 2, got %', n; END IF;
  IF (SELECT count(*) FROM newsletter_issues WHERE mail_tag IN ('mail:0000000000000002', 'mail:0000000000000003') AND lesson_row IS NOT NULL) <> 2 THEN RAISE EXCEPTION 'one from each newsletter, the newest first'; END IF;
  IF newsletter_start(home, me, 2) <> 0 THEN RAISE EXCEPTION 'the day''s number was passed'; END IF;
  IF newsletter_start(home, me, 9) <> 1 THEN RAISE EXCEPTION 'only the older Tech Brew is left: not the forwarded, the turned off, or the old'; END IF;
  SELECT a.body INTO b FROM agent_inbox a JOIN newsletter_issues i ON i.lesson_row = a.id WHERE i.mail_tag = 'mail:0000000000000003';
  IF b NOT LIKE '%From: ByteByteGo%Subject: How a cache keeps its promises%cache words%' THEN RAISE EXCEPTION 'it is not shaped as a forward: %', b; END IF;
  PERFORM set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000009","role":"authenticated"}', true);
  BEGIN PERFORM newsletter_say('x@example.com', true); RAISE EXCEPTION 'a stranger chose a newsletter'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM newsletter_to_lesson((SELECT id FROM newsletter_issues LIMIT 1)); RAISE EXCEPTION 'a stranger started a lesson'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', me, 'role', 'authenticated')::text, true);
  PERFORM newsletter_say('Ruben@substack.com', true);
  IF NOT (SELECT is_on FROM newsletter_senders WHERE address = 'ruben@substack.com') THEN RAISE EXCEPTION 'turning one on did nothing'; END IF;
  got := newsletter_to_lesson((SELECT id FROM newsletter_issues WHERE mail_tag = 'mail:0000000000000005'));
  IF got IS NULL OR got <> newsletter_to_lesson((SELECT id FROM newsletter_issues WHERE mail_tag = 'mail:0000000000000005')) THEN RAISE EXCEPTION 'asked twice, one lesson'; END IF;
END $$;
SET LOCAL ROLE anon;
DO $$ BEGIN PERFORM 1 FROM newsletter_issues; RAISE EXCEPTION 'a visitor read the newsletters'; EXCEPTION WHEN insufficient_privilege THEN NULL; END $$;
RESET ROLE;
SELECT 'PASS 0392 newsletters' AS result;
ROLLBACK;
