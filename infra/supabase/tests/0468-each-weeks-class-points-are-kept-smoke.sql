-- 0468 SMOKE (DR-2587). One transaction, ROLLS BACK. PASS prints 'CLASS POINTS KEPT SMOKE: PASS'.
BEGIN;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010468', 'points-468', 'A', 'church') ON CONFLICT DO NOTHING;
DO $$ DECLARE s text := repeat('a', 64); i uuid := '00000000-0000-4000-b000-000000010468'; BEGIN
  INSERT INTO church_site_archive (instance_id, kind, title, for_year, for_month, month_from, sha256, bytes, content_type, storage_path, source_path, source_page, found_via)
    VALUES (i, 'points', 'Bible study class points', 2026, 12, 'file', s, 10, 'image/jpeg', i || '/' || s || '.jpeg', '/uploads/6/0/6/7/6067835/x.jpg', 'class-points', 'site');
  BEGIN UPDATE church_site_archive SET kind = 'anything' WHERE sha256 = s; RAISE EXCEPTION 'any kind was kept'; EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN UPDATE church_site_archive SET source_page = 'elsewhere' WHERE sha256 = s; RAISE EXCEPTION 'any page was kept'; EXCEPTION WHEN check_violation THEN NULL; END;
  RAISE NOTICE 'CLASS POINTS KEPT SMOKE: PASS';
END $$;
ROLLBACK;
