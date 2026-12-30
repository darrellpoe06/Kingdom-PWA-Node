-- 0419: every Academy wall, attacked as the role that would attack it. Any failure RAISEs.
\set ON_ERROR_STOP on
BEGIN;
-- Runs against a real database too (rolled back): the steward's account is reused where it exists,
-- every other row is this test's own, and every read is narrowed to those rows.
INSERT INTO auth.users (id, email)
  SELECT 'a0000000-0000-0000-0000-000000000001', 'darrellpoe06@gmail.com'
   WHERE NOT EXISTS (SELECT 1 FROM auth.users WHERE lower(email) = 'darrellpoe06@gmail.com');
INSERT INTO auth.users (id, email, raw_user_meta_data) VALUES
  ('a0000000-0000-0000-0000-000000000002', 'academy-smoke-student@example.invalid', '{"signup":"academy"}'),
  ('a0000000-0000-0000-0000-000000000003', 'academy-smoke-other@example.invalid', NULL),
  ('a0000000-0000-0000-0000-000000000004', 'academy-smoke-neighbor@example.invalid', NULL);
SELECT set_config('smoke.admin', (SELECT id::text FROM auth.users WHERE lower(email) = 'darrellpoe06@gmail.com' LIMIT 1), true);

-- From 0420 the admin role is held by account id.
DO $$ BEGIN
  IF to_regclass('public.academy_admins') IS NOT NULL THEN
    INSERT INTO public.academy_admins (user_id) VALUES (current_setting('smoke.admin')::uuid) ON CONFLICT DO NOTHING;
  END IF;
END $$;

CREATE FUNCTION pg_temp.act(n int) RETURNS void LANGUAGE sql AS $$
  SELECT set_config('request.jwt.claims', CASE WHEN n = 0 THEN '' ELSE json_build_object('sub',
    CASE WHEN n = 1 THEN current_setting('smoke.admin') ELSE 'a0000000-0000-0000-0000-00000000000' || n END)::text END, true) $$;
CREATE FUNCTION pg_temp.expect(ok boolean, what text) RETURNS void LANGUAGE plpgsql AS $$
  BEGIN IF ok IS NOT TRUE THEN RAISE EXCEPTION 'ACADEMY WALL BROKEN: %', what; END IF; END $$;
CREATE FUNCTION pg_temp.refused(q text, what text) RETURNS void LANGUAGE plpgsql AS $$
  DECLARE n bigint;
  BEGIN
    BEGIN EXECUTE q; GET DIAGNOSTICS n = ROW_COUNT;
    EXCEPTION WHEN insufficient_privilege THEN RETURN; END;
    PERFORM pg_temp.expect(n = 0, what);
  END $$;

INSERT INTO academy_lessons (id, course_id, chapter, title, body, status, free_preview) VALUES
  ('smoke-paid', 'financial-freedom', 1, 'Paid', 'secret', 'published', false),
  ('smoke-free', 'financial-freedom', 1, 'Free', 'hello', 'published', true),
  ('smoke-draft', 'financial-freedom', 1, 'Draft', 'unfinished', 'draft', true);
INSERT INTO academy_media (lesson_id, kind, path) VALUES ('smoke-paid', 'audio', 'smoke-paid.mp3'), ('smoke-draft', 'audio', 'smoke-draft.mp3');
INSERT INTO storage.objects (bucket_id, name) VALUES ('academy-media', 'smoke-paid.mp3'), ('academy-media', 'smoke-draft.mp3');
SELECT pg_temp.expect((SELECT NOT public FROM storage.buckets WHERE id = 'academy-media'), 'bucket is public');

-- A visitor: no drafts, no lessons, no purchases.
SELECT pg_temp.act(0); SET LOCAL ROLE anon;
SELECT pg_temp.expect(count(*) = 0, 'a visitor sees a draft price') FROM academy_products WHERE status = 'draft';
SELECT pg_temp.refused('SELECT * FROM academy_lessons', 'a visitor reads lessons');
SELECT pg_temp.refused('SELECT * FROM academy_customers', 'a visitor reads customers');
SELECT pg_temp.refused('SELECT public.academy_register()', 'a visitor registers');
SELECT pg_temp.expect(count(*) = 0, 'a visitor reads media files') FROM storage.objects WHERE bucket_id = 'academy-media' AND name LIKE 'smoke-%';
RESET ROLE;

-- A new student gets NO family app, before or after registering.
SELECT pg_temp.act(2); SET LOCAL ROLE authenticated;
SELECT pg_temp.expect(public.join_default_instance(NULL) IS NULL, 'a flagged student was given an instance');
SELECT public.academy_register('Student', false);
SELECT pg_temp.expect(public.join_default_instance(NULL) IS NULL, 'a registered student was given an instance');
RESET ROLE;
SELECT pg_temp.expect(count(*) = 0, 'a membership row exists for the student') FROM instance_members WHERE user_id = 'a0000000-0000-0000-0000-000000000002';

-- Before buying: the free preview only, and no way to help themself.
SELECT pg_temp.act(2); SET LOCAL ROLE authenticated;
SELECT pg_temp.expect(array_agg(id) = ARRAY['smoke-free'], 'unpaid student sees more than the preview') FROM academy_lessons WHERE id LIKE 'smoke-%';
SELECT pg_temp.expect(count(*) = 0, 'unpaid student reads media') FROM academy_media WHERE path LIKE 'smoke-%';
SELECT pg_temp.expect(count(*) = 0, 'unpaid student reads files') FROM storage.objects WHERE bucket_id = 'academy-media' AND name LIKE 'smoke-%';
SELECT pg_temp.refused($q$INSERT INTO academy_entitlements (user_id, product_id) VALUES ('a0000000-0000-0000-0000-000000000002', 'complete-academy')$q$, 'a student grants themself the Academy');
SELECT pg_temp.refused($q$UPDATE academy_products SET price_cents = 0, status = 'published'$q$, 'a student reprices');
SELECT pg_temp.refused($q$UPDATE academy_lessons SET free_preview = true WHERE id LIKE 'smoke-%'$q$, 'a student opens a lesson');
SELECT pg_temp.refused($q$INSERT INTO storage.objects (bucket_id, name) VALUES ('academy-media', 'x')$q$, 'a student uploads');
SELECT pg_temp.refused($q$INSERT INTO academy_notes (user_id, lesson_id, body) VALUES ('a0000000-0000-0000-0000-000000000002', 'smoke-paid', 'x')$q$, 'a note on an unowned lesson');
SELECT pg_temp.refused($q$INSERT INTO academy_customers (user_id) VALUES ('a0000000-0000-0000-0000-000000000003')$q$, 'a student makes another customer');
RESET ROLE;

-- The admin grants the bundle; the bundle opens its course, published lessons only.
SELECT pg_temp.act(1); SET LOCAL ROLE authenticated;
INSERT INTO academy_entitlements (user_id, product_id, source) VALUES ('a0000000-0000-0000-0000-000000000002', 'complete-academy', 'grant');
RESET ROLE;
SELECT pg_temp.act(2); SET LOCAL ROLE authenticated;
SELECT pg_temp.expect(array_agg(id ORDER BY id) = ARRAY['smoke-free', 'smoke-paid'], 'owner does not see exactly the published lessons') FROM academy_lessons WHERE id LIKE 'smoke-%';
SELECT pg_temp.expect(array_agg(name) = ARRAY['smoke-paid.mp3'], 'owner does not get exactly the published file') FROM storage.objects WHERE bucket_id = 'academy-media' AND name LIKE 'smoke-%';
INSERT INTO academy_worksheet_answers (user_id, worksheet_key, answers) VALUES ('a0000000-0000-0000-0000-000000000002', 'budget', '{"income":1}');
INSERT INTO academy_notes (user_id, lesson_id, body) VALUES ('a0000000-0000-0000-0000-000000000002', 'smoke-paid', 'mine');
RESET ROLE;

-- Another student sees none of it; the admin sees the customer but not their private writing.
SELECT pg_temp.act(3); SET LOCAL ROLE authenticated;
SELECT public.academy_register('Other', false);
SELECT pg_temp.expect(count(*) = 1, 'a student sees other customers') FROM academy_customers;
SELECT pg_temp.expect(count(*) = 0, 'a student sees another''s purchases') FROM academy_entitlements;
SELECT pg_temp.expect(count(*) = 0, 'a student sees another''s answers') FROM academy_worksheet_answers;
SELECT pg_temp.expect(count(*) = 0, 'a student sees another''s notes') FROM academy_notes;
RESET ROLE;
SELECT pg_temp.act(1); SET LOCAL ROLE authenticated;
SELECT pg_temp.expect(count(*) = 2, 'admin cannot see customers') FROM academy_customers WHERE user_id::text LIKE 'a0000000-%';
SELECT pg_temp.expect(count(*) = 0, 'admin reads private answers') FROM academy_worksheet_answers WHERE user_id::text LIKE 'a0000000-%';
SELECT pg_temp.expect(count(*) = 0, 'admin reads private notes') FROM academy_notes WHERE user_id::text LIKE 'a0000000-%';
-- A refund takes the course away again.
UPDATE academy_entitlements SET revoked_at = now() WHERE user_id::text LIKE 'a0000000-%';
RESET ROLE;
SELECT pg_temp.act(2); SET LOCAL ROLE authenticated;
SELECT pg_temp.expect(array_agg(id) = ARRAY['smoke-free'], 'a revoked purchase still opens the course') FROM academy_lessons WHERE id LIKE 'smoke-%';
RESET ROLE;

-- Somebody who never touched the Academy gets their own space, as before.
SELECT pg_temp.act(4); SET LOCAL ROLE authenticated;
SELECT pg_temp.expect(public.join_default_instance(NULL) IS NOT NULL, 'an ordinary sign-up lost their own instance');
SELECT public.academy_register('Neighbor', false);
SELECT pg_temp.expect(public.join_default_instance(NULL) IS NOT NULL, 'an existing member lost their instance by registering');
RESET ROLE;
\echo 'ACADEMY WALLS SMOKE: PASS'
ROLLBACK;
