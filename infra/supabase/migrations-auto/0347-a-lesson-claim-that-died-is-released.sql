-- =============================================================================
-- 0347 — A lesson claim that died is RELEASED (DR-1745)
-- =============================================================================
-- Darrell 2026-12-01, having put a link into Research: "how long before its a
-- lesson... ?!!!!" then "What is wrong with the pipeline?!!!!!!"
--
-- WHAT WAS MEASURED, against the live table, 2026-12-01 ~04:30Z. Of 86 lesson
-- rows not yet published, the largest group by far — 27 — are CLAIMED AND
-- ABANDONED: they carry `lesson-building`, no terminal tag, and their newest
-- `build:<stage>@` stamp averages 244.7 hours old (10.2 days). The oldest has
-- been held since 2026-10-06 21:51Z; the newest since 01:47:47Z the same night.
-- The whole table contains ZERO release tags of any kind.
--
-- WHY NOTHING EVER FREED THEM. The lesson lane has an alarm, not a release.
-- 0252's `lesson_inbox_stale_sweep` writes a `stale-alarm@` tag and a push, and
-- its own WHERE clause reads `AND NOT (a.tags ? 'lesson-building')` — it
-- EXCLUDES exactly the rows that are stuck. So a claim that dies is invisible to
-- the only sweep there is: never alarmed, never released, never retried. (No
-- unpublished lesson row carries a `stale-alarm@` tag either, which is the
-- measurement that proves the exclusion rather than inferring it.)
--
-- The research lane already solved this and paid for the lesson. DR-0768: one
-- row was claimed, failed and re-claimed six times in an hour. DR-1202's answer,
-- in scripts/research-inbox-waiting.sql: a claim older than 90 minutes with no
-- answer is RELEASED, counted with `research-released`, at most three times — so
-- a stuck item is tried again and an item that keeps killing its runner does not
-- loop for ever. This is that rule, for lessons.
--
-- THE CEILING IS ABOVE THE LONGEST HONEST BUILD. The builder's own per-row
-- ceiling is LESSON_BUILD_MAX_SECONDS=2700 (45 minutes); its writer's is 1500.
-- 90 minutes is twice the longest build that can legitimately still be running,
-- so a release can only ever take a claim nobody is holding.
--
-- A ROW IS NEVER LEFT SILENT (DR-0076 §8: unknown is not a no). After the last
-- release the row is not released again and not left held: it is marked
-- `build-failed` with a reason that NAMES what happened, so Your lessons and
-- every census say "held and never finished", never nothing.
--
-- WHAT IS NOT TOUCHED: a row held for a person on purpose (`awaiting-review`), a
-- captured or withdrawn row, a bell canary, a reading that is `not-a-lesson`,
-- and every child row that names its parent with `of:`. No body is read; the
-- function returns ids, minutes and counts only.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.lesson_inbox_release_dead_claims(
  p_after_minutes int DEFAULT 90,
  p_max_releases  int DEFAULT 3,
  p_now           timestamptz DEFAULT now()
) RETURNS TABLE(id uuid, held_minutes int, release_no int, outcome text)
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
DECLARE
  r         record;
  v_after   int := CASE WHEN p_after_minutes IS NULL OR p_after_minutes < 1 THEN 90 ELSE p_after_minutes END;
  v_max     int := CASE WHEN p_max_releases  IS NULL OR p_max_releases  < 1 THEN 3  ELSE p_max_releases  END;
  v_now     timestamptz := coalesce(p_now, now());
  v_stamp   text := to_char(coalesce(p_now, now()) AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"');
  v_held    timestamptz;
  v_n       int;
  v_minutes int;
BEGIN
  FOR r IN
    SELECT a.id, a.created_at, a.tags
      FROM public.agent_inbox a
     WHERE a.tags ? 'lesson'
       AND a.tags ? 'lesson-building'
       AND NOT (a.tags ? 'lesson-published')
       AND NOT (a.tags ? 'awaiting-review')   -- held for a person on purpose
       AND NOT (a.tags ? 'lesson-captured')
       AND NOT (a.tags ? 'withdrawn')         -- DR-1142: taken back by its person
       AND NOT (a.tags ? 'canary')            -- bell proof, never a build
       AND NOT (a.tags ? 'not-a-lesson')      -- DR-0810: a reading, never a lesson
       AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements_text(a.tags) AS t(tag) WHERE t.tag LIKE 'of:%')
     ORDER BY a.created_at
  LOOP
    -- When the claim was last seen alive: its newest build stage stamp, or, for a
    -- row that was claimed before any stamp was written, the row's own birth.
    SELECT max(substring(t.tag FROM '@(.+)$')::timestamptz)
      INTO v_held
      FROM jsonb_array_elements_text(r.tags) AS t(tag)
     WHERE t.tag ~ '^build:[a-z-]+@[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}Z$';
    v_held := coalesce(v_held, r.created_at);
    CONTINUE WHEN v_held > v_now - make_interval(mins => v_after);

    SELECT count(*) INTO v_n
      FROM jsonb_array_elements_text(r.tags) AS t(tag)
     WHERE t.tag ~ '^build:released@';
    v_n := coalesce(v_n, 0) + 1;
    v_minutes := floor(extract(epoch FROM (v_now - v_held)) / 60)::int;

    IF v_n > v_max THEN
      -- Tried its share and never finished. Say so on the row rather than hold it.
      UPDATE public.agent_inbox a
         SET tags = (SELECT coalesce(jsonb_agg(t.tag), '[]'::jsonb)
                       FROM jsonb_array_elements_text(a.tags) AS t(tag)
                      WHERE t.tag <> 'lesson-building')
                    || jsonb_build_array(
                         'build:failed@' || v_stamp,
                         'build-failed',
                         'build-reason:held-and-never-finished: the claim was released ' || v_max
                           || ' time(s) and the build never finished; last seen alive ' || v_minutes || ' minute(s) ago')
       WHERE a.id = r.id;
      outcome := 'given-up';
    ELSE
      UPDATE public.agent_inbox a
         SET tags = (SELECT coalesce(jsonb_agg(t.tag), '[]'::jsonb)
                       FROM jsonb_array_elements_text(a.tags) AS t(tag)
                      WHERE t.tag <> 'lesson-building')
                    || jsonb_build_array('build:released@' || v_stamp)
       WHERE a.id = r.id;
      outcome := 'released';
    END IF;

    id := r.id; held_minutes := v_minutes; release_no := v_n;
    RETURN NEXT;
  END LOOP;
END $$;

REVOKE ALL ON FUNCTION public.lesson_inbox_release_dead_claims(int, int, timestamptz) FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    GRANT EXECUTE ON FUNCTION public.lesson_inbox_release_dead_claims(int, int, timestamptz) TO service_role;
  END IF;
END $$;

NOTIFY pgrst, 'reload schema';
