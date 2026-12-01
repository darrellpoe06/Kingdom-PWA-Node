-- =============================================================================
-- lesson-claim-release-ci-smoke.sql — 0347 proven on a real PostgreSQL (DR-1745)
-- =============================================================================
-- Run by the CI `arrivals-push` job after the bootstraps and 0347 applied twice.
-- Every check RAISEs on a wrong answer, so a break is a red job, never a quiet
-- pass. One transaction, rolled back: nothing is left behind.
--
-- WHY THIS EXISTS. Measured 2026-12-01: 27 lesson rows were CLAIMED AND
-- ABANDONED, averaging 244.7 hours held, and the whole table carried zero
-- release tags of any kind. The alarm that runs on every builder wake (0252)
-- excludes `lesson-building` by its own WHERE clause, so it could never see
-- them. This proves the release does.
--
-- It proves what the release promises:
--   * a claim whose newest build stamp is older than the window is RELEASED:
--     `lesson-building` gone, `build:released@<time>` gained, outcome released;
--   * a released row is WAITING again by the one waiting definition, so the
--     builder's own claim can take it;
--   * a claim INSIDE the window is left alone (a build may still be running);
--   * a row claimed before any stamp was written falls back to its own birth,
--     so it cannot hide from the release for want of a stamp;
--   * `awaiting-review` (held for a person), captured, withdrawn, a canary, a
--     reading that is not-a-lesson, and a child row (of:<id>) are untouched;
--   * past the release ceiling the row is GIVEN UP, not held: `lesson-building`
--     gone, `build-failed` with a reason that names held-and-never-finished;
--   * a second call changes nothing more (a released row is no longer claimed).
-- =============================================================================
\set ON_ERROR_STOP 1
BEGIN;

INSERT INTO auth.users (id, email) VALUES
  ('00000000-0000-0000-0000-0000000000d1', 'builder-owner@example.test');
INSERT INTO public.instances (id, slug) VALUES ('00000000-0000-0000-0000-0000000000f7', 'poe-family-release')
  ON CONFLICT (id) DO NOTHING;

-- now = 2026-12-01T06:00:00Z. The window is 90 minutes, the ceiling 3 releases.
INSERT INTO public.agent_inbox (id, instance_id, created_at, body, tags, created_by) VALUES
  -- 1. held since 01:00 (5 h): released
  ('00000000-0000-0000-0000-00000000c001', '00000000-0000-0000-0000-0000000000f7', '2026-12-01 00:50:00+00',
   'a teaching', '["lesson","lesson-building","build:claimed@2026-12-01T01:00:00Z"]', '00000000-0000-0000-0000-0000000000d1'),
  -- 2. held since 05:30 (30 min): inside the window, left alone
  ('00000000-0000-0000-0000-00000000c002', '00000000-0000-0000-0000-0000000000f7', '2026-12-01 05:20:00+00',
   'a teaching', '["lesson","lesson-building","build:writing@2026-12-01T05:30:00Z"]', '00000000-0000-0000-0000-0000000000d1'),
  -- 3. claimed with NO stamp at all, born 02:00: falls back to its birth, released
  ('00000000-0000-0000-0000-00000000c003', '00000000-0000-0000-0000-0000000000f7', '2026-12-01 02:00:00+00',
   'a teaching', '["lesson","lesson-building"]', '00000000-0000-0000-0000-0000000000d1'),
  -- 4. held for a person on purpose: untouched
  ('00000000-0000-0000-0000-00000000c004', '00000000-0000-0000-0000-0000000000f7', '2026-12-01 00:00:00+00',
   'a teaching', '["lesson","lesson-building","awaiting-review","build:written@2026-12-01T00:10:00Z"]', '00000000-0000-0000-0000-0000000000d1'),
  -- 5. captured: untouched
  ('00000000-0000-0000-0000-00000000c005', '00000000-0000-0000-0000-0000000000f7', '2026-12-01 00:00:00+00',
   'a teaching', '["lesson","lesson-building","lesson-captured","build:claimed@2026-12-01T00:10:00Z"]', '00000000-0000-0000-0000-0000000000d1'),
  -- 6. withdrawn by its person: untouched
  ('00000000-0000-0000-0000-00000000c006', '00000000-0000-0000-0000-0000000000f7', '2026-12-01 00:00:00+00',
   'a teaching', '["lesson","lesson-building","withdrawn","build:claimed@2026-12-01T00:10:00Z"]', '00000000-0000-0000-0000-0000000000d1'),
  -- 7. a bell canary: untouched
  ('00000000-0000-0000-0000-00000000c007', '00000000-0000-0000-0000-0000000000f7', '2026-12-01 00:00:00+00',
   'a teaching', '["lesson","lesson-building","canary","build:claimed@2026-12-01T00:10:00Z"]', '00000000-0000-0000-0000-0000000000d1'),
  -- 8. a reading, never a lesson: untouched
  ('00000000-0000-0000-0000-00000000c008', '00000000-0000-0000-0000-0000000000f7', '2026-12-01 00:00:00+00',
   'a reading', '["lesson","lesson-building","not-a-lesson","build:claimed@2026-12-01T00:10:00Z"]', '00000000-0000-0000-0000-0000000000d1'),
  -- 9. a child row naming its parent: untouched
  ('00000000-0000-0000-0000-00000000c009', '00000000-0000-0000-0000-0000000000f7', '2026-12-01 00:00:00+00',
   'the words', '["lesson","lesson-building","of:00000000-0000-0000-0000-00000000c001","build:claimed@2026-12-01T00:10:00Z"]', '00000000-0000-0000-0000-0000000000d1'),
  -- 10. already released three times and claimed again: given up, with a reason
  ('00000000-0000-0000-0000-00000000c010', '00000000-0000-0000-0000-0000000000f7', '2026-11-20 00:00:00+00',
   'a teaching', '["lesson","lesson-building","build:released@2026-11-21T00:00:00Z","build:released@2026-11-22T00:00:00Z","build:released@2026-11-23T00:00:00Z","build:claimed@2026-11-30T00:00:00Z"]', '00000000-0000-0000-0000-0000000000d1'),
  -- 11. published: never touched, whatever it carries
  ('00000000-0000-0000-0000-00000000c011', '00000000-0000-0000-0000-0000000000f7', '2026-10-01 00:00:00+00',
   'a teaching', '["lesson","lesson-building","lesson-published","build:claimed@2026-10-01T00:10:00Z"]', '00000000-0000-0000-0000-0000000000d1');

CREATE TEMP TABLE release_1 AS
  SELECT * FROM public.lesson_inbox_release_dead_claims(90, 3, '2026-12-01 06:00:00+00'::timestamptz);

DO $$
DECLARE v_n int; v_tags jsonb; v_out text; v_no int; v_held int;
BEGIN
  IF (SELECT count(*) FROM release_1) <> 3 THEN
    RAISE EXCEPTION 'SMOKE FAIL: the release took % row(s), not the 3 dead claims', (SELECT count(*) FROM release_1);
  END IF;

  -- 1. the plain dead claim
  SELECT outcome, release_no, held_minutes INTO v_out, v_no, v_held
    FROM release_1 WHERE id = '00000000-0000-0000-0000-00000000c001';
  IF v_out IS DISTINCT FROM 'released' THEN RAISE EXCEPTION 'SMOKE FAIL: c001 outcome % not released', v_out; END IF;
  IF v_no <> 1 THEN RAISE EXCEPTION 'SMOKE FAIL: c001 release_no % not 1', v_no; END IF;
  IF v_held <> 300 THEN RAISE EXCEPTION 'SMOKE FAIL: c001 held_minutes % not 300', v_held; END IF;
  SELECT tags INTO v_tags FROM public.agent_inbox WHERE id = '00000000-0000-0000-0000-00000000c001';
  IF v_tags ? 'lesson-building' THEN RAISE EXCEPTION 'SMOKE FAIL: c001 is still claimed'; END IF;
  IF NOT (v_tags ? 'build:released@2026-12-01T06:00:00Z') THEN RAISE EXCEPTION 'SMOKE FAIL: c001 carries no release stamp: %', v_tags; END IF;
  IF v_tags ? 'build-failed' THEN RAISE EXCEPTION 'SMOKE FAIL: a first release marked c001 failed'; END IF;

  -- a released row is WAITING again, by the one waiting definition
  IF NOT EXISTS (
    SELECT 1 FROM public.agent_inbox a
     WHERE a.id = '00000000-0000-0000-0000-00000000c001'
       AND a.tags ? 'lesson' AND NOT (a.tags ? 'lesson-captured')
       AND NOT (a.tags ? 'lesson-building') AND NOT (a.tags ? 'awaiting-review')
       AND NOT (a.tags ? 'withdrawn')) THEN
    RAISE EXCEPTION 'SMOKE FAIL: a released row is not waiting again, so no build can take it';
  END IF;

  -- 3. no stamp at all: its own birth is the fallback
  IF NOT EXISTS (SELECT 1 FROM release_1 WHERE id = '00000000-0000-0000-0000-00000000c003' AND outcome = 'released') THEN
    RAISE EXCEPTION 'SMOKE FAIL: a claim with no stamp hid from the release';
  END IF;

  -- 10. past the ceiling: given up, and it SAYS so
  SELECT outcome, release_no INTO v_out, v_no FROM release_1 WHERE id = '00000000-0000-0000-0000-00000000c010';
  IF v_out IS DISTINCT FROM 'given-up' THEN RAISE EXCEPTION 'SMOKE FAIL: c010 outcome % not given-up', v_out; END IF;
  IF v_no <> 4 THEN RAISE EXCEPTION 'SMOKE FAIL: c010 release_no % not 4', v_no; END IF;
  SELECT tags INTO v_tags FROM public.agent_inbox WHERE id = '00000000-0000-0000-0000-00000000c010';
  IF v_tags ? 'lesson-building' THEN RAISE EXCEPTION 'SMOKE FAIL: c010 was given up and still held'; END IF;
  IF NOT (v_tags ? 'build-failed') THEN RAISE EXCEPTION 'SMOKE FAIL: c010 was given up without build-failed'; END IF;
  IF NOT EXISTS (SELECT 1 FROM jsonb_array_elements_text(v_tags) t
                  WHERE t LIKE 'build-reason:held-and-never-finished%') THEN
    RAISE EXCEPTION 'SMOKE FAIL: c010 was given up with no reason on the row: %', v_tags;
  END IF;

  -- every row that must be left alone still carries its claim
  SELECT count(*) INTO v_n FROM public.agent_inbox
   WHERE id IN ('00000000-0000-0000-0000-00000000c002','00000000-0000-0000-0000-00000000c004',
                '00000000-0000-0000-0000-00000000c005','00000000-0000-0000-0000-00000000c006',
                '00000000-0000-0000-0000-00000000c007','00000000-0000-0000-0000-00000000c008',
                '00000000-0000-0000-0000-00000000c009','00000000-0000-0000-0000-00000000c011')
     AND tags ? 'lesson-building';
  IF v_n <> 8 THEN RAISE EXCEPTION 'SMOKE FAIL: the release touched a row it must leave alone (% of 8 still claimed)', v_n; END IF;
END $$;

-- A second call changes nothing more: the released rows are no longer claimed.
DO $$
DECLARE v_n int;
BEGIN
  SELECT count(*) INTO v_n FROM public.lesson_inbox_release_dead_claims(90, 3, '2026-12-01 06:00:01+00'::timestamptz);
  IF v_n <> 0 THEN RAISE EXCEPTION 'SMOKE FAIL: a second call released % more row(s)', v_n; END IF;
END $$;

SELECT 'every wall held' AS result;
ROLLBACK;
