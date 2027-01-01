-- 0466 SMOKE -- a service told to everybody (DR-2585). One transaction, ROLLS BACK. PASS prints 'SERVICES TOLD SMOKE: PASS'.
BEGIN;
INSERT INTO instances (id, slug, display_name, instance_type) SELECT '00000000-0000-4000-b000-000000010466', 'colg', 'Told Smoke', 'church' WHERE NOT EXISTS (SELECT 1 FROM instances WHERE slug = 'colg');
INSERT INTO church_service_programs (instance_id, service_date, service_type, title, theme, start_time, status, notes)
  SELECT i.id, x.* FROM instances i, (VALUES (DATE '2030-12-31', 'sunday', 'Order of Worship', 'Smoke Watch Night', '22:00', 'published', 'private'), (DATE '2030-12-30', 'special', 'Smoke Draft', NULL, '18:00', 'draft', NULL),
    (DATE '2030-12-29', 'sunday', 'Smoke Sunday', NULL, '11:00', 'published', NULL), (DATE '2020-01-02', 'special', 'Smoke Past', NULL, '18:00', 'published', NULL)) x WHERE i.slug = 'colg';
SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);
SET LOCAL ROLE anon;
DO $$ DECLARE j jsonb; BEGIN
  SELECT jsonb_agg(v) INTO j FROM jsonb_array_elements(church_services_told()) v WHERE v ->> 'name' LIKE 'Smoke%';
  IF jsonb_array_length(j) <> 1 OR j -> 0 ->> 'name' <> 'Smoke Watch Night' OR j -> 0 ->> 'time' <> '22:00' OR j::text LIKE '%private%' THEN RAISE EXCEPTION 'told: %', j; END IF;
  RAISE NOTICE 'SERVICES TOLD SMOKE: PASS';
END $$;
RESET ROLE;
ROLLBACK;
