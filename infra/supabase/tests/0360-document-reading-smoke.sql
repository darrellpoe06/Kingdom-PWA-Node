-- =============================================================================
-- 0360 SMOKE -- every paper keeps who opened it, and a signature rests on a
-- reading (DR-2275). One transaction, ROLLS BACK.
-- PASS prints 'DOCUMENT READING SMOKE: PASS'; any break RAISES.
-- =============================================================================
BEGIN;

INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at) VALUES
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000a0360', 'authenticated','authenticated','owner360@test.local','',  now(), now()),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000b0360', 'authenticated','authenticated','tenant360@test.local','', now(), now()),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000c0360', 'authenticated','authenticated','other360@test.local','',  now(), now())
ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES
  ('00000000-0000-4000-b000-000000010360', 'doc-sign-smoke-360', 'Document Signing Smoke', 'business')
ON CONFLICT (id) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES
  ('00000000-0000-4000-b000-000000010360', '00000000-0000-4000-a000-0000000a0360', 'owner', 'Owner')
ON CONFLICT DO NOTHING;
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, property_type, status) VALUES
  ('00000000-0000-4000-c000-0000000a0360', '00000000-0000-4000-b000-000000010360', '00000000-0000-4000-a000-0000000a0360', 'DOOR-A-360', 'Door A', '1 A St', 'multi-family', 'occupied'),
  ('00000000-0000-4000-c000-0000000b0360', '00000000-0000-4000-b000-000000010360', '00000000-0000-4000-a000-0000000a0360', 'DOOR-B-360', 'Door B', '2 B St', 'multi-family', 'occupied');
INSERT INTO rental_tenancies (id, instance_id, created_by, rental_ref, property_label, tenant_name, tenant_user_id, monthly_rent, deposit, status) VALUES
  ('00000000-0000-4000-c000-0000000e0360', '00000000-0000-4000-b000-000000010360', '00000000-0000-4000-a000-0000000a0360', 'DOOR-A-360', 'Door A', 'Tenant A', '00000000-0000-4000-a000-0000000b0360', 680, 680, 'active'),
  ('00000000-0000-4000-c000-0000000f0360', '00000000-0000-4000-b000-000000010360', '00000000-0000-4000-a000-0000000a0360', 'DOOR-B-360', 'Door B', 'Tenant B', '00000000-0000-4000-a000-0000000c0360', 700, 700, 'active');

CREATE OR REPLACE FUNCTION pg_temp.as_user(_who uuid) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', json_build_object('sub', _who, 'role', 'authenticated')::text, true);
END $$;
CREATE OR REPLACE FUNCTION pg_temp.as_postgres() RETURNS void LANGUAGE plpgsql AS $$
BEGIN PERFORM set_config('role', 'postgres', true); END $$;
CREATE OR REPLACE FUNCTION pg_temp.runs(_who uuid, _sql text, _label text, _should boolean)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE ok boolean := true;
BEGIN
  PERFORM pg_temp.as_user(_who);
  BEGIN
    EXECUTE _sql;
  EXCEPTION
    WHEN insufficient_privilege OR check_violation OR raise_exception OR unique_violation THEN ok := false;
  END;
  PERFORM pg_temp.as_postgres();
  IF ok <> _should THEN
    RAISE EXCEPTION 'DOCUMENT READING SMOKE FAIL: % (expected succeeds=%, got %)', _label, _should, ok;
  END IF;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.changes(_who uuid, _sql text) RETURNS int LANGUAGE plpgsql AS $$
DECLARE n int := 0;
BEGIN
  PERFORM pg_temp.as_user(_who);
  BEGIN
    EXECUTE _sql;
    GET DIAGNOSTICS n = ROW_COUNT;
  EXCEPTION WHEN insufficient_privilege THEN n := 0;
  END;
  PERFORM pg_temp.as_postgres();
  RETURN n;
END $$;
CREATE OR REPLACE FUNCTION pg_temp.count_as(_who uuid, _sql text) RETURNS int LANGUAGE plpgsql AS $$
DECLARE n int;
BEGIN
  PERFORM pg_temp.as_user(_who);
  EXECUTE _sql INTO n;
  PERFORM pg_temp.as_postgres();
  RETURN n;
END $$;

DO $$
DECLARE
  o     uuid := '00000000-0000-4000-a000-0000000a0360';
  t     uuid := '00000000-0000-4000-a000-0000000b0360';
  t2    uuid := '00000000-0000-4000-a000-0000000c0360';
  inst  uuid := '00000000-0000-4000-b000-000000010360';
  ta    uuid := '00000000-0000-4000-c000-0000000e0360';
  doorA uuid := '00000000-0000-4000-c000-0000000a0360';
  rules uuid := '00000000-0000-4000-d000-0000000a0360';
  body  text := 'data:text/plain;charset=utf-8,HOUSE%20RULES';
  v     text := encode(sha256(convert_to('data:text/plain;charset=utf-8,HOUSE%20RULES', 'UTF8')), 'hex');
  r1    uuid;
  r     record;
  sign  text;
BEGIN
  INSERT INTO property_documents (id, instance_id, rental_ref, tenancy_id, kind, title, storage_path, mime_type, uploaded_by)
  VALUES (rules, inst, doorA, ta, 'rules', 'House rules', body, 'text/plain', o);
  PERFORM pg_temp.runs(o, format('SELECT public.property_document_request_signatures(%L, ARRAY[''tenant''])', rules), 'the family asks', true);
  sign := format('SELECT public.property_document_sign(%L, ''tenant'', ''Tenant A'', %L, ''I have read it'', ''I agree'')', rules, v);

  PERFORM pg_temp.runs(t, sign, 'signing a paper never opened', false);
  PERFORM pg_temp.runs(t2, format('SELECT public.property_document_opened(%L, %L)', rules, v), 'another home''s tenant opens it', false);
  PERFORM pg_temp.runs(t, format('SELECT public.property_document_opened(%L, %L)', rules, repeat('0', 64)), 'opening a version that is not the one on file', false);

  -- Every opening is its own row, signed or not.
  PERFORM pg_temp.runs(t, format('SELECT public.property_document_opened(%L, %L)', rules, v), 'the tenant opens it', true);
  PERFORM pg_temp.runs(t, format('SELECT public.property_document_opened(%L, %L)', rules, v), 'the tenant opens it again', true);
  PERFORM pg_temp.runs(o, format('SELECT public.property_document_opened(%L, %L)', rules, v), 'the family opens it', true);
  IF (SELECT count(*) FROM property_document_reads WHERE document_id = rules AND reader_role = 'tenant') <> 2 THEN RAISE EXCEPTION 'DOCUMENT READING SMOKE FAIL: two openings are not two rows'; END IF;
  PERFORM pg_temp.runs(t, sign, 'signing before the end was reached', false);

  SELECT id INTO r1 FROM property_document_reads WHERE document_id = rules AND reader_role = 'tenant' ORDER BY opened_at LIMIT 1;
  PERFORM pg_temp.runs(o, format('SELECT public.property_document_read_so_far(%L, true, 5)', r1), 'the family writes the tenant''s reading', false);
  PERFORM pg_temp.runs(t, format('SELECT public.property_document_read_so_far(%L, true, 999999)', r1), 'the tenant reaches the end', true);
  SELECT * INTO r FROM property_document_reads WHERE id = r1;
  IF r.reached_end_at IS NULL OR r.seconds_open > 60 THEN RAISE EXCEPTION 'DOCUMENT READING SMOKE FAIL: the reading claims % seconds', r.seconds_open; END IF;
  PERFORM pg_temp.runs(t, format('SELECT public.property_document_read_so_far(%L, false, 0)', r1), 'a later, smaller report', true);
  IF (SELECT reached_end_at IS NULL FROM property_document_reads WHERE id = r1) THEN RAISE EXCEPTION 'DOCUMENT READING SMOKE FAIL: a reading went backwards'; END IF;

  PERFORM pg_temp.runs(t, sign, 'signing after reading it', true);
  IF (SELECT read_id FROM property_document_signatures WHERE document_id = rules) IS DISTINCT FROM r1 THEN RAISE EXCEPTION 'DOCUMENT READING SMOKE FAIL: the signature does not keep its reading'; END IF;

  -- Nobody writes, edits or removes one; the tenant sees their own, the family all.
  PERFORM pg_temp.runs(t, format('INSERT INTO property_document_reads (document_id, instance_id, reader_user_id, reader_role, doc_version) VALUES (%L, %L, %L, ''tenant'', %L)', rules, inst, t, v), 'a forged opening', false);
  IF pg_temp.changes(o, format('UPDATE property_document_reads SET reached_end_at = NULL WHERE id = %L', r1)) <> 0 OR pg_temp.changes(o, format('DELETE FROM property_document_reads WHERE id = %L', r1)) <> 0 THEN
    RAISE EXCEPTION 'DOCUMENT READING SMOKE FAIL: a reading was rewritten'; END IF;
  IF pg_temp.count_as(t, 'SELECT count(*)::int FROM property_document_reads') <> 2 THEN RAISE EXCEPTION 'DOCUMENT READING SMOKE FAIL: the tenant does not see exactly their own'; END IF;
  IF pg_temp.count_as(t2, 'SELECT count(*)::int FROM property_document_reads') <> 0 THEN RAISE EXCEPTION 'DOCUMENT READING SMOKE FAIL: another tenant sees them'; END IF;
  IF pg_temp.count_as(o, format('SELECT count(*)::int FROM property_document_reads WHERE document_id = %L', rules)) <> 3 THEN RAISE EXCEPTION 'DOCUMENT READING SMOKE FAIL: the family does not see all three'; END IF;
  RAISE NOTICE 'DOCUMENT READING SMOKE: PASS';
END $$;
ROLLBACK;
