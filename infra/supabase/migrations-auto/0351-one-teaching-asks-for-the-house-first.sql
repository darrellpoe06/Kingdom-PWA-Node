-- =============================================================================
-- 0351 -- one teaching asks for the house first (DR-1795, DR-1796)
-- =============================================================================
-- Darrell 2026-12-07: "Tag a teaching house-first and show me what the tower
-- writes."
--
-- MEASURED 2026-12-07 22:00Z, inbox-lessons-waiting.yml run 47929282652, the
-- house's own census read over the public road: 110 lesson rows wait. The
-- newest is
--
--   0c40eb0a  2026-12-07 18:47Z  research-inbox  build-failed/rate-limited
--             rate-limited after 3
--
-- It was filed the day of the ask and has never had a draft the gates judged,
-- so what the tower writes for it is read on its own, with no earlier draft to
-- repair.
--
-- WHAT THIS DOES. Two tags, appended: `writer-mode:house-first`, which the
-- builder's mode_for_row() reads (the towers write; Claude mends what the
-- gates refuse), and the requeue door `build:requeued@<time>`, so the row is
-- offered now instead of waiting out its rate-limit cooldown. Nothing is
-- deleted; every build:failed@ and build-reason: stays.
--
-- A builder still on the older code reads the unknown mode as its default and
-- builds as before; the tag stays for the attempt after the new code lands.
--
-- Guarded: never a row already captured or one a build holds right now, and
-- idempotent (the same tags are never appended twice).
-- =============================================================================

UPDATE public.agent_inbox
   SET tags = tags || '["writer-mode:house-first", "build:requeued@2026-12-08T00:30:00Z", "build-requeue:DR-1796"]'::jsonb
 WHERE id = '0c40eb0a-9b95-4985-9b4b-3614af9f78d2'::uuid
   AND tags @> '["lesson"]'::jsonb
   AND NOT tags @> '["lesson-captured"]'::jsonb
   AND NOT tags @> '["lesson-building"]'::jsonb
   AND NOT tags @> '["writer-mode:house-first"]'::jsonb;
