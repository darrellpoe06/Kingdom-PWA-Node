-- 0513 smoke: the five nights still ahead are on nobody's calendar, and reading that flyer again does not bring one back (DR-2700). Rolls back.
\set ON_ERROR_STOP 1
BEGIN;
INSERT INTO instances (id, slug, display_name, instance_type) SELECT '00000000-0000-4000-b000-000000000513', 'colg', 'A church', 'church' WHERE NOT EXISTS (SELECT 1 FROM instances WHERE slug = 'colg');
DO $$
DECLARE r jsonb; n int;
BEGIN
  SELECT count(*) INTO n FROM jsonb_array_elements(community_calendar('colg', '2027-01-01', '2027-06-30')) t WHERE t ->> 'title' LIKE 'Friday Family Fun Night%';
  IF n <> 0 THEN RAISE EXCEPTION 'PROVEN TO CATCH: % of the nights that are not coming are still on', n; END IF;
  IF EXISTS (SELECT 1 FROM calendar_book WHERE key LIKE 'flyer:friday-family-fun-nights:%') THEN
    r := calendar_gather('colg', '[{"key": "flyer:friday-family-fun-nights:2027-01-22", "title": "Friday Family Fun Night: Chess Night", "day": "2027-01-22"}]');
    IF (r ->> 'put_on')::int <> 0 THEN RAISE EXCEPTION 'the flyer put one back: %', r; END IF;
  END IF;
  RAISE NOTICE 'THE FRIDAY NIGHTS SMOKE: PASS';
END $$;
ROLLBACK;
