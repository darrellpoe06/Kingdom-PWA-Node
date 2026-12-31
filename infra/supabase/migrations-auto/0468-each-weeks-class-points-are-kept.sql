-- =============================================================================
-- 0468 -- each week's Bible study class points are kept (DR-2587)
-- =============================================================================
-- The office puts the class points on one page and replaces them every Wednesday. The archive
-- of 0342 kept the calendar, the letter and the flyers; the points were lost each week.
-- Only the two lists of what may be kept grow. Every row and every rule stays.
-- IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
ALTER TABLE public.church_site_archive DROP CONSTRAINT IF EXISTS church_site_archive_kind_check;
ALTER TABLE public.church_site_archive ADD CONSTRAINT church_site_archive_kind_check CHECK (kind IN ('calendar', 'letter', 'flyer', 'points'));
ALTER TABLE public.church_site_archive DROP CONSTRAINT IF EXISTS church_site_archive_where_chk;
ALTER TABLE public.church_site_archive ADD CONSTRAINT church_site_archive_where_chk CHECK (
  (found_via IN ('site', 'wayback') AND source_path ~ '^/uploads/' AND source_page IN ('calendar', 'letters-from-bg', 'current-events', 'previous-events', 'class-points'))
  OR (found_via = 'upload' AND source_path IS NULL AND source_page = 'upload'));
COMMIT;
