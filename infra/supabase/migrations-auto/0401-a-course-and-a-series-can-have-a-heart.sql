-- =============================================================================
-- 0401 -- a course and a series can have a heart (DR-2379)
-- =============================================================================
-- Darrell 2026-12-25, looking at All Courses: "Heart the series?" The same store, the same
-- walls and the same counts as a lesson's heart (0395, 0397); two more kinds. IDEMPOTENT.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.like_kinds()
RETURNS text[] LANGUAGE sql IMMUTABLE SET search_path = public AS $fn$ SELECT ARRAY['lesson', 'decision-record', 'course', 'series'] $fn$;
