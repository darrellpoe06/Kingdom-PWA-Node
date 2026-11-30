-- =============================================================================
-- 0346 -- every waiting teaching is offered to the fixed builder (DR-1710)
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
-- WIDENED TO ALL FORTY before merge (Darrell, through the coordinating
-- session, 2026-11-30): the same census counts 40 waiting lesson rows, ALL
-- build-failed -- 15 by the research road (the eight above among them), 25 by
-- other roads -- refused on the same not-the-verse / span-without-reference /
-- generic-God causes. Every one deserves the fixed builder. Research-road rows
-- are marked below. eligibility()'s other rules still hold for each row (a
-- member's lesson still waits for the Governor; a withdrawn one stays out).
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
         '65241324-4953-4336-a2cf-df3d9965add1'::uuid, -- research
         '29d2c703-6692-44aa-88d2-c347bea1ae3c'::uuid, -- research
         '7a79db92-f370-4a7a-830b-24e77caa4ace'::uuid, -- research
         '825019ca-969e-4f55-87a0-21bbcd15da2c'::uuid, -- research
         '2e7ef925-2f1c-4029-9b2f-fcd11d4a215e'::uuid, -- research
         'f60ed2a5-1175-4b09-85ed-915fefdba044'::uuid, -- research
         'c671009b-04ee-4482-b5ef-921cb7f50d67'::uuid, -- research
         '84f74456-d0eb-4fc8-ac58-b4d70ef3ba33'::uuid, -- research
         '41ef8fcc-6a54-48a3-b42c-4d292b2d0849'::uuid, -- research
         '41f6dcbf-06da-4b89-a74c-fcb7fbc035ee'::uuid, -- research
         'e8b52d33-75d3-4b46-87a3-6d2eb50df14c'::uuid,
         '944fd7fb-c42c-4851-b8e4-c1f3fcc477ab'::uuid,
         '6b429c46-2b95-43f7-8024-80cb88577589'::uuid,
         'ad648f0d-3299-4d92-b650-02142f98645a'::uuid,
         'c0a1a608-1d54-42ad-a206-ef8108fbfd58'::uuid,
         '3baaa5cc-e4c0-4024-8afb-ddb14d34a40c'::uuid,
         '82b63cfc-3fcc-4469-8744-a2649b86abe3'::uuid,
         'e440bef2-3dd9-4aff-b458-9cffc4b25d0b'::uuid,
         'f1d4e8b6-a938-47db-a7ae-9fc990684ba7'::uuid,
         '733c6093-cf65-440a-8811-2f04096ba661'::uuid,
         'f3ea2eb5-78c2-4502-a59e-ca343a98de87'::uuid,
         '62f378a8-d081-4277-89a3-45e48f49cc30'::uuid,
         '09ade921-9e22-42f3-a65e-a6566df4ecdf'::uuid,
         '3b8d106b-4d83-4633-9e62-a93335faee8f'::uuid,
         '185275e1-0aad-4315-b7ed-38c091117a61'::uuid,
         '1e9235c0-4b30-42df-945b-1607c58b975c'::uuid,
         '81889981-29ae-42ab-b807-90693a94bc38'::uuid,
         'dcc8d24c-802d-4f1a-9be7-ac38cebab40a'::uuid,
         'ee6bbb9e-4f31-4404-957b-7113603136a6'::uuid,
         'a057d823-91f7-412c-b860-abd5fbe21e6f'::uuid,
         '1f3fa4ad-2da5-460b-b4fa-a6cd1e290ccf'::uuid,
         'ebe00018-64ff-4882-9a80-49f1dec50dc0'::uuid,
         'fca46f41-8a9c-4a2b-8e60-c74b93847e81'::uuid,
         '5e144a14-f509-4f10-9b35-1640e627dc19'::uuid,
         'a981daa4-0eea-4f4e-913c-6ee065ee7e81'::uuid,
         'b103e4e2-bb25-4f0b-89ba-070f28d37859'::uuid, -- research
         'af39569d-e9d4-4252-b701-d9e046c876fb'::uuid, -- research
         '63e3d25d-5799-426b-9f72-5109bf7395fd'::uuid, -- research
         '60d5ad86-de17-4942-a2ac-65bb693e547d'::uuid, -- research
         'ed450231-2b78-49b1-8e6e-2daaeb677b84'::uuid -- research
       )
   AND tags @> '["lesson"]'::jsonb
   AND NOT tags @> '["lesson-captured"]'::jsonb
   AND NOT tags @> '["lesson-building"]'::jsonb
   AND NOT tags @> '["build:requeued@2026-11-30T23:00:00Z"]'::jsonb;
