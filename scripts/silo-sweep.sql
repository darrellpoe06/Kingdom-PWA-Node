-- silo-sweep — one row in every table for every space, then each kind of person tries to read, change and delete it (DR-2506).
-- Throwaway copy only: it drops the value checks so a made-up row fits. Prints one line for each thing somebody could do to a
-- row of a space that is not theirs. silo-sweep.mjs holds the list of the ones meant to be open and refuses any other.
\set ON_ERROR_STOP 1
SET client_min_messages = error;
DO $$ BEGIN IF current_database() !~ '_ci$' THEN RAISE EXCEPTION 'practice copies only'; END IF; END $$;
DO $$ DECLARE r record; BEGIN
  FOR r IN SELECT conrelid::regclass AS t, conname FROM pg_constraint WHERE contype = 'c' AND connamespace = 'public'::regnamespace AND conrelid <> 0 LOOP
    EXECUTE format('ALTER TABLE %s DROP CONSTRAINT IF EXISTS %I', r.t, r.conname); END LOOP; END $$;
SET session_replication_role = replica;
CREATE TEMP TABLE spaces AS SELECT slug, id FROM instances WHERE slug IN ('poe-family', 'poe-properties', 'church-of-the-living-god', 'tlc-therapy-solutions', 'moore-divahs');
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-a000-00000000fa01', 'far-landlord', 'Far Landlord', 'landlord'), ('00000000-0000-4000-a000-00000000fa02', 'far-family', 'Far Family', 'family');
CREATE TEMP TABLE who (name text, id uuid, home text);
INSERT INTO who VALUES ('signed out', NULL, NULL), ('a new account', gen_random_uuid(), 'far-family'), ('another landlord', gen_random_uuid(), 'far-landlord'),
  ('a church member', gen_random_uuid(), 'church-of-the-living-god'), ('a church viewer', gen_random_uuid(), 'church-of-the-living-god'), ('a TLC member', gen_random_uuid(), 'tlc-therapy-solutions'),
  ('the Moore owner', gen_random_uuid(), 'moore-divahs'), ('a church admin', gen_random_uuid(), 'church-of-the-living-god'), ('a church IT member', gen_random_uuid(), 'church-of-the-living-god'), ('a Poe tenant', gen_random_uuid(), NULL), ('a Poe manager', gen_random_uuid(), NULL);
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, raw_user_meta_data, created_at, updated_at)
  SELECT '00000000-0000-0000-0000-000000000000', id, 'authenticated', 'authenticated', replace(name, ' ', '-') || '@silo.test', '', '{}', now(), now() FROM who WHERE id IS NOT NULL;
INSERT INTO instance_members (instance_id, user_id, role, display_name)
  SELECT i.id, w.id, CASE WHEN w.name ~ 'admin' THEN 'admin' WHEN w.name ~ 'viewer' THEN 'viewer' WHEN w.name ~ 'member' THEN 'member' ELSE 'owner' END, w.name FROM who w JOIN instances i ON i.slug = w.home;
-- Everything a technician can be given at the church, all at once (DR-2523, DR-2531): it opens the church's own work and no other app.
INSERT INTO member_capabilities (instance_id, user_id, capability) SELECT i.id, w.id, c FROM who w JOIN instances i ON i.slug = w.home, unnest(ARRAY['write:it', 'write:ai', 'write:media', 'write:projects', 'see:church-staff']) c WHERE w.name = 'a church IT member';
CREATE TEMP TABLE planted (tbl text, space text, tid tid);
CREATE TEMP TABLE unplanted (tbl text, why text);
CREATE FUNCTION pg_temp.val(typ oid, col text, n int) RETURNS text LANGUAGE sql AS $$
  SELECT CASE WHEN (SELECT typtype FROM pg_type WHERE oid = typ) = 'e' THEN quote_literal((SELECT enumlabel FROM pg_enum WHERE enumtypid = typ ORDER BY enumsortorder LIMIT 1))
    WHEN format_type(typ, NULL) = 'uuid' THEN quote_literal(gen_random_uuid()) WHEN format_type(typ, NULL) ~ '\[\]$' THEN '''{}'''
    WHEN format_type(typ, NULL) IN ('jsonb', 'json') THEN '''{}''' WHEN format_type(typ, NULL) ~ '^(integer|bigint|smallint|numeric|double|real)' THEN CASE WHEN format_type(typ, NULL) ~ '^(integer|bigint)' THEN (900000 + n)::text ELSE '1' END
    WHEN format_type(typ, NULL) = 'boolean' THEN 'false' WHEN format_type(typ, NULL) ~ '^timestamp|^date' THEN 'now()' WHEN format_type(typ, NULL) ~ '^time' THEN '''12:00''' WHEN format_type(typ, NULL) = 'interval' THEN '''1 day'''
    WHEN format_type(typ, NULL) = 'bytea' THEN '''\x00''' WHEN format_type(typ, NULL) = 'inet' THEN '''127.0.0.1''' ELSE quote_literal('silo-' || n || '-' || substr(md5(random()::text), 1, 8)) END $$;
DO $$
DECLARE t record; s record; cols text; vals text; x tid; n int := 0;
BEGIN
  FOR t IN SELECT c.oid, c.relname, EXISTS (SELECT 1 FROM pg_attribute WHERE attrelid = c.oid AND attname = 'instance_id' AND NOT attisdropped) AS here
             FROM pg_class c WHERE relnamespace = 'public'::regnamespace AND relkind = 'r' AND relname NOT IN ('instances', 'instance_members') ORDER BY 2 LOOP
    FOR s IN SELECT * FROM spaces UNION ALL SELECT '(no space)', NULL WHERE NOT t.here LOOP
      CONTINUE WHEN t.here = (s.id IS NULL); n := n + 1;
      SELECT string_agg(quote_ident(attname), ', ' ORDER BY attnum), string_agg(CASE WHEN attname = 'instance_id' THEN quote_literal(s.id) ELSE pg_temp.val(atttypid, attname, n) END, ', ' ORDER BY attnum) INTO cols, vals
        FROM pg_attribute WHERE attrelid = t.oid AND attnum > 0 AND NOT attisdropped AND attgenerated = '' AND attidentity <> 'a' AND (attname = 'instance_id' OR (attnotnull AND NOT (atthasdef AND coalesce((SELECT pg_get_expr(adbin, adrelid) FROM pg_attrdef WHERE adrelid = attrelid AND adnum = attnum), '') !~ 'uid\(')));
      BEGIN EXECUTE CASE WHEN cols IS NULL THEN format('INSERT INTO public.%I DEFAULT VALUES RETURNING ctid', t.relname) ELSE format('INSERT INTO public.%I (%s) VALUES (%s) RETURNING ctid', t.relname, cols, vals) END INTO x; INSERT INTO planted VALUES (t.relname, s.slug, x);
      EXCEPTION WHEN OTHERS THEN INSERT INTO unplanted VALUES (t.relname, SQLERRM); END;
    END LOOP; END LOOP; END $$;
-- The tenant and the manager belong at one planted home of Poe Properties and nowhere else.
INSERT INTO rental_tenancies (instance_id, rental_ref, property_label, tenant_name, tenant_user_id, status) SELECT s.id, 'silo-home', 'Silo Home', 'Silo Tenant', w.id, 'active' FROM spaces s, who w WHERE s.slug = 'poe-properties' AND w.name = 'a Poe tenant';
INSERT INTO delegated_capabilities (instance_id, grantee_user_id, scope_ref, capability, setting) SELECT s.id, w.id, 'silo-home', c, 'allow' FROM spaces s, who w, unnest(ARRAY['request.manage', 'message.tenant', 'rentroll.view']) c WHERE s.slug = 'poe-properties' AND w.name = 'a Poe manager';
SET session_replication_role = origin;
\if :{?hole}
CREATE POLICY silo_hole ON public.rentals FOR SELECT TO authenticated USING (true); -- a hole on purpose: the sweep must name it
\endif
CREATE TEMP TABLE found (who text, tbl text, space text, did text);
DO $$
DECLARE w record; p record; n bigint; act text; col text; q text;
BEGIN
  FOR w IN SELECT * FROM who LOOP FOR p IN SELECT * FROM planted LOOP
    SELECT quote_ident(attname) INTO col FROM pg_attribute WHERE attrelid = format('public.%I', p.tbl)::regclass AND attnum > 0 AND NOT attisdropped AND attgenerated = '' AND attidentity = '' ORDER BY attname = 'instance_id', attnum DESC LIMIT 1;
    FOREACH act IN ARRAY ARRAY['reads', 'changes', 'deletes'] LOOP
      q := CASE act WHEN 'reads' THEN format('SELECT count(*) FROM public.%I WHERE ctid = %L', p.tbl, p.tid) WHEN 'changes' THEN format('WITH x AS (UPDATE public.%I SET %s = %s WHERE ctid = %L RETURNING 1) SELECT count(*) FROM x', p.tbl, col, col, p.tid)
                   ELSE format('WITH x AS (DELETE FROM public.%I WHERE ctid = %L RETURNING 1) SELECT count(*) FROM x', p.tbl, p.tid) END;
      BEGIN
        PERFORM set_config('role', CASE WHEN w.id IS NULL THEN 'anon' ELSE 'authenticated' END, true); PERFORM set_config('request.jwt.claims', CASE WHEN w.id IS NULL THEN '{"role":"anon"}' ELSE json_build_object('sub', w.id, 'role', 'authenticated')::text END, true);
        EXECUTE q INTO n; PERFORM set_config('role', 'postgres', true);
        RAISE EXCEPTION USING ERRCODE = 'P0099', MESSAGE = n::text; -- put it back
      EXCEPTION WHEN SQLSTATE 'P0099' THEN IF SQLERRM <> '0' THEN INSERT INTO found VALUES (w.name, p.tbl, p.space, act); END IF; WHEN OTHERS THEN NULL; END;
    END LOOP; END LOOP; END LOOP; END $$;
\pset tuples_only on
\pset format unaligned
SELECT 'planted ' || count(*) || ' rows in ' || count(DISTINCT tbl) || ' tables' FROM planted;
SELECT 'NOT-PLANTED ' || tbl || ' : ' || min(why) FROM unplanted GROUP BY tbl;
-- The control: people do reach their own space, so nothing here passes because nobody can read anything.
SELECT 'OWN ' || f.who || ' | ' || f.did || ' | ' || count(*) FROM found f JOIN who w ON w.name = f.who AND w.home = f.space GROUP BY f.who, f.did ORDER BY 1;
SELECT 'OPEN ' || f.tbl || ' | ' || f.did || ' | ' || f.who || ' | ' || string_agg(f.space, ',' ORDER BY f.space) FROM found f JOIN who w ON w.name = f.who WHERE f.space IS DISTINCT FROM w.home GROUP BY f.tbl, f.did, f.who ORDER BY 1;
