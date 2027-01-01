-- 0484 SMOKE -- the house's private shelf (DR-2624). One transaction, ROLLS BACK. PASS prints 'HOUSE SHELF SMOKE: PASS'.
BEGIN;
INSERT INTO house_files (name, sha256, body) VALUES ('voice/smoke0484.npy', repeat('a', 64), 'AAAA');
CREATE TEMP TABLE said (who text, what text);
GRANT ALL ON said TO anon, authenticated;
DO $$
DECLARE r text; q text; stopped boolean;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    FOREACH q IN ARRAY ARRAY['SELECT count(*) FROM house_files', 'INSERT INTO house_files VALUES (''voice/x.npy'', repeat(''b'',64), ''AAAA'')', 'UPDATE house_files SET body = ''BBBB''', 'DELETE FROM house_files'] LOOP
      stopped := false;
      BEGIN
        EXECUTE format('SET LOCAL ROLE %I', r);
        EXECUTE q;
      EXCEPTION WHEN insufficient_privilege THEN stopped := true;
      END;
      RESET ROLE;
      IF NOT stopped THEN RAISE EXCEPTION '0484: % was let in: %', r, q; END IF;
    END LOOP;
  END LOOP;
  SET LOCAL ROLE service_role;
  IF (SELECT count(*) FROM house_files WHERE name = 'voice/smoke0484.npy') <> 1 THEN RAISE EXCEPTION '0484: the house cannot read its own shelf'; END IF;
  stopped := false;
  BEGIN DELETE FROM house_files; EXCEPTION WHEN insufficient_privilege THEN stopped := true; END;
  IF NOT stopped THEN RAISE EXCEPTION '0484: the house only reads'; END IF;
  RESET ROLE;
  BEGIN
    INSERT INTO house_files (name, sha256, body) VALUES ('../etc/passwd', repeat('a', 64), 'AAAA');
    RAISE EXCEPTION '0484: a name that climbs out of its folder was taken';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
END $$;
SELECT 'HOUSE SHELF SMOKE: PASS';
ROLLBACK;
