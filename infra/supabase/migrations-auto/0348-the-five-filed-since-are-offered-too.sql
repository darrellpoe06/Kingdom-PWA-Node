-- =============================================================================
-- 0348 -- the five research rows filed since 0347 are offered to the fixed builder too (DR-1710)
-- =============================================================================
-- 0347 opened the requeue door for the forty lesson rows the census counted
-- waiting on 2026-11-30 (run 46527083561), at Darrell's word through the
-- coordinating session: "Every one of them deserves the fixed builder."
--
-- MEASURED 2026-12-01, inbox-lessons-waiting.yml run 46631098059 (the house's
-- own census, taken 10:34Z, read over the public road): 45 rows wait. The five
-- not in 0347 were all filed by the research road on 2026-12-01, while the
-- builder still ran the old code, and each spent its budget on the causes
-- DR-1710 fixes:
--
--   0a154fb3  build-failed/transient  quotation+verse+voice    rate-limited after 7
--   62aaeeab  build-failed/transient  quotation+verse          rate-limited after 7
--   7a3fe289  build-failed/gates      verse (not-the-verse)    failed after 5
--   e1aff195  build-failed/gates      verse (not-the-verse)    failed after 5
--   becabb87  build-failed/gates      cause not stored         failed after 5
--
-- Same door, same guards as 0347: one `build:requeued@<time>` tag appended;
-- never a row already captured or one a build holds; idempotent; nothing
-- deleted. The 0243 trigger rings the builder on the tag change.
-- =============================================================================

UPDATE public.agent_inbox
   SET tags = tags || '["build:requeued@2026-12-01T11:30:00Z", "build-requeue:DR-1710"]'::jsonb
 WHERE id IN (
         '0a154fb3-d837-4421-b888-7449188a912c'::uuid, -- research
         '62aaeeab-373d-45e9-9be1-4518996b6916'::uuid, -- research
         '7a3fe289-383b-4347-aded-81fe43e35335'::uuid, -- research
         'e1aff195-0fca-4184-a6d3-bef84c13108c'::uuid, -- research
         'becabb87-4fa6-41a6-8989-7a8941ee27e8'::uuid -- research
       )
   AND tags @> '["lesson"]'::jsonb
   AND NOT tags @> '["lesson-captured"]'::jsonb
   AND NOT tags @> '["lesson-building"]'::jsonb
   AND NOT tags @> '["build:requeued@2026-12-01T11:30:00Z"]'::jsonb;
