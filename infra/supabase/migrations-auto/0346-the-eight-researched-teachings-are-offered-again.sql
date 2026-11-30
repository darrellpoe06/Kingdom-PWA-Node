-- =============================================================================
-- 0346 -- the eight researched teachings are offered to the fixed builder (DR-1710)
-- =============================================================================
-- Darrell 2026-11-30: "Fix the builder so all 8 become lessons!!!!"
--
-- MEASURED 2026-11-30 22:4xZ, inbox-lessons-waiting.yml run 46527083561, the
-- house's own census read over the public road (the tailnet key is still dead):
-- the eight rows the research lane filed from 2026-11-12 on wait as
--
--   65241324  build-failed/transient   quotation (span-without-reference)       rate-limited after 7
--   29d2c703  build-failed/crashed     quotation+verse+voice, RuntimeError       failed after 7
--   7a79db92  build-failed/crashed     quotation+verse+voice, RuntimeError       failed after 7
--   825019ca  build-failed/crashed     quotation+verse+voice, RuntimeError       failed after 5
--   2e7ef925  build-failed/gates       verse (not-the-verse)                     failed after 5
--   f60ed2a5  build-failed/gates       quotation+verse+voice (generic God)       failed after 5
--   c671009b  build-failed/gates       quotation+verse                           failed after 5
--   84f74456  build-failed/rate-limited (weekly limit, resets Nov 23)           rate-limited after 7
--
-- Every one is past lesson_builder.eligibility()'s budget, so the builder will
-- never take them again on its own -- and every cause is one DR-1710 now fixes
-- in the builder itself: the editor pass (reference supplied from the KJV, the
-- verse restored verbatim, Yahweh in our voice), the clone lock (the git
-- RuntimeError), machine failures waited out with backoff instead of counted.
--
-- THE DOOR. One tag, `build:requeued@<time>`, appended. eligibility() counts
-- only failures AFTER the newest requeue, so each row gets the builder's
-- normal budget once more -- not a loop: a second requeue is a second record.
-- Nothing is deleted: every build:failed@ and build-reason: stays, auditable.
-- The 0243 trigger rings pg_notify('lesson_inbox') on the tag change, so the
-- builder takes them on the cycle this lands.
--
-- Guarded: never a row already captured or one a build holds right now, and
-- idempotent (the same tag is never appended twice).
-- =============================================================================

UPDATE public.agent_inbox
   SET tags = tags || '["build:requeued@2026-11-30T23:00:00Z", "build-requeue:DR-1710"]'::jsonb
 WHERE id IN (
         '65241324-4953-4336-a2cf-df3d9965add1'::uuid,
         '29d2c703-6692-44aa-88d2-c347bea1ae3c'::uuid,
         '7a79db92-f370-4a7a-830b-24e77caa4ace'::uuid,
         '825019ca-969e-4f55-87a0-21bbcd15da2c'::uuid,
         '2e7ef925-2f1c-4029-9b2f-fcd11d4a215e'::uuid,
         'f60ed2a5-1175-4b09-85ed-915fefdba044'::uuid,
         'c671009b-04ee-4482-b5ef-921cb7f50d67'::uuid,
         '84f74456-d0eb-4fc8-ac58-b4d70ef3ba33'::uuid
       )
   AND tags @> '["lesson"]'::jsonb
   AND NOT tags @> '["lesson-captured"]'::jsonb
   AND NOT tags @> '["lesson-building"]'::jsonb
   AND NOT tags @> '["build:requeued@2026-11-30T23:00:00Z"]'::jsonb;
