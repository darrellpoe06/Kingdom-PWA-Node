-- =============================================================================
-- 0381 -- a move-out is only ever what somebody says it is (DR-2320)
-- =============================================================================
-- Darrell, 2026-12-24, on a paper that read "Moved out: December 24, 2026" about a
-- man who lives there: "we don't want to make a move out when it ain't a move out.
-- We want it to be what it is when it is what it is."
--
-- The day a lease runs out and the day a person leaves were one column, so a lease
-- that ran out read as a person gone. moving_out_on is the day THEY SAID they are
-- leaving, and nothing else. They live there until somebody says they have left
-- (status 'ended'). IDEMPOTENT. ADDITIVE.
-- =============================================================================
ALTER TABLE public.rental_tenancies ADD COLUMN IF NOT EXISTS moving_out_on date;
COMMENT ON COLUMN public.rental_tenancies.moving_out_on IS 'DR-2320: the day they said they are leaving. Never worked out from a lease date. They live there until status is ended.';
NOTIFY pgrst, 'reload schema';
