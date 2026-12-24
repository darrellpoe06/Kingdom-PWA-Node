-- =============================================================================
-- 0377 -- a landlord brings in their records: homes, tenants, payments, repairs
--         (DR-2316)
-- =============================================================================
-- Darrell, 2026-12-24: "Just like we were able to pull our old records, those 75
-- records... I want new landlords who want to subscribe... to be able to import
-- all of their records... make sure that those workflows work well and that
-- they're integrated in ways that make sense."
--
-- 0359 brings in past applications. Everything else had to be typed. This files a
-- whole list in one step, into the same tables the app already reads:
--
--   1. All of it, or none of it. One function, one transaction.
--   2. Nothing twice. Every row carries a key; a row already brought in, or one
--      already here (the same tenant in the same home, the same payment on the
--      same day), is found and not made again.
--   3. A file can be taken back out: what it made is removed, except a record
--      somebody has since worked on, which is kept and counted.
--   4. What the app has no place for is kept as a note only the family reads.
--      Nobody is told anything: no message, no reminder, no invitation is sent.
--
-- Only the owner. The number of homes stays the plan's own limit (rentals_tier).
-- IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
CREATE TABLE IF NOT EXISTS public.record_imports (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  file_name   text NOT NULL DEFAULT '',
  counts      jsonb NOT NULL DEFAULT '{}',
  brought_by  uuid,
  brought_at  timestamptz NOT NULL DEFAULT now(),
  undone_at   timestamptz
);
CREATE TABLE IF NOT EXISTS public.record_import_rows (
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  key         text NOT NULL CHECK (length(key) BETWEEN 3 AND 400),
  import_id   uuid NOT NULL REFERENCES public.record_imports(id) ON DELETE CASCADE,
  kind        text NOT NULL CHECK (kind IN ('home', 'tenant', 'payment', 'repair')),
  row_id      uuid NOT NULL,
  PRIMARY KEY (instance_id, key)
);
CREATE INDEX IF NOT EXISTS record_import_rows_import_idx ON public.record_import_rows(import_id);
REVOKE ALL ON public.record_imports, public.record_import_rows FROM anon, authenticated;
GRANT SELECT ON public.record_imports TO authenticated;
ALTER TABLE public.record_imports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.record_import_rows ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS record_imports_read ON public.record_imports;
CREATE POLICY record_imports_read ON public.record_imports FOR SELECT TO authenticated
  USING (coalesce(user_role_in_instance(instance_id), '') IN ('owner', 'admin'));

CREATE OR REPLACE FUNCTION public.import_landlord_records(p_instance uuid, p_file text, p_rows jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  x jsonb; k text; batch uuid; made uuid; home rentals%ROWTYPE; ten rental_tenancies%ROWTYPE;
  added jsonb := '{"home":0,"tenant":0,"payment":0,"repair":0}'; same jsonb := added; left_out jsonb := '[]'; kinds text;
  was_here boolean; day date;
BEGIN
  IF NOT coalesce(user_role_in_instance(p_instance) IN ('owner', 'admin'), false) THEN
    RAISE EXCEPTION 'only the owner brings in records' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF jsonb_typeof(p_rows) IS DISTINCT FROM 'array' OR jsonb_array_length(p_rows) NOT BETWEEN 1 AND 5000 THEN
    RAISE EXCEPTION 'bring in between 1 and 5,000 lines at a time' USING ERRCODE = 'check_violation';
  END IF;
  INSERT INTO record_imports (instance_id, file_name, brought_by) VALUES (p_instance, left(coalesce(p_file, ''), 200), auth.uid()) RETURNING id INTO batch;

  -- Homes, then who lived there, then what was paid and what was fixed.
  FOREACH kinds IN ARRAY ARRAY['home', 'tenant', 'payment', 'repair'] LOOP
    FOR x IN SELECT value FROM jsonb_array_elements(p_rows) WITH ORDINALITY WHERE value->>'kind' = kinds ORDER BY ordinality LOOP
      k := kinds || '|' || (x->>'key');
      made := NULL; was_here := false;
      IF EXISTS (SELECT 1 FROM record_import_rows WHERE instance_id = p_instance AND key = k) THEN
        same := jsonb_set(same, ARRAY[kinds], to_jsonb((same->>kinds)::int + 1)); CONTINUE;
      END IF;
      SELECT * INTO home FROM rentals WHERE instance_id = p_instance AND slug = x->>'home';
      IF kinds <> 'home' AND home.id IS NULL THEN
        left_out := left_out || jsonb_build_object('line', x->'line', 'why', 'its home was not found'); CONTINUE;
      END IF;

      IF kinds = 'home' THEN
        IF home.id IS NOT NULL THEN was_here := true;
        ELSE
          INSERT INTO rentals (instance_id, created_by, slug, address, unit, city, state, zip, display_name, property_type, status, monthly_rent)
          VALUES (p_instance, auth.uid(), x->>'home', x->>'address', nullif(x->>'unit', ''), nullif(x->>'city', ''), nullif(x->>'state', ''), nullif(x->>'zip', ''),
                  x->>'name', coalesce(nullif(x->>'type', ''), 'single-family'), 'vacant', nullif(x->>'rent', '')::numeric) RETURNING id INTO made;
        END IF;

      ELSIF kinds = 'tenant' THEN
        SELECT * INTO ten FROM rental_tenancies t WHERE t.instance_id = p_instance AND t.rental_ref IN (home.slug, home.id::text)
           AND lower(btrim(coalesce(t.tenant_name, ''))) = lower(btrim(x->>'name')) AND (t.lease_start IS NOT DISTINCT FROM nullif(x->>'start', '')::date OR t.lease_start IS NULL OR nullif(x->>'start', '') IS NULL) LIMIT 1;
        IF ten.id IS NOT NULL THEN was_here := true;
        ELSIF NOT coalesce((x->>'ended')::boolean, false) AND EXISTS (SELECT 1 FROM rental_tenancies t WHERE t.instance_id = p_instance AND t.rental_ref IN (home.slug, home.id::text)
                AND t.status = 'active' AND btrim(coalesce(t.tenant_name, '')) <> '') THEN
          left_out := left_out || jsonb_build_object('line', x->'line', 'why', 'somebody else is already the tenant at ' || coalesce(home.display_name, home.address)); CONTINUE;
        ELSE
          INSERT INTO rental_tenancies (instance_id, created_by, rental_ref, property_label, unit_label, tenant_name, tenant_email, tenant_phone, lease_start, lease_end, monthly_rent, deposit, status, tenant_from)
          VALUES (p_instance, auth.uid(), home.slug, coalesce(home.display_name, home.address), home.unit, x->>'name', nullif(x->>'email', ''), nullif(x->>'phone', ''),
                  nullif(x->>'start', '')::date, nullif(x->>'end', '')::date, coalesce(nullif(x->>'rent', '')::numeric, 0), coalesce(nullif(x->>'deposit', '')::numeric, 0),
                  CASE WHEN coalesce((x->>'ended')::boolean, false) THEN 'ended' ELSE 'active' END, coalesce(nullif(x->>'start', '')::timestamptz, now())) RETURNING id INTO made;
          IF NOT coalesce((x->>'ended')::boolean, false) THEN
            UPDATE rentals SET status = 'occupied', monthly_rent = coalesce(nullif(x->>'rent', '')::numeric, monthly_rent), updated_at = now() WHERE id = home.id AND status IN ('vacant', 'listed', 'unrented');
          END IF;
          IF nullif(x->>'more', '') IS NOT NULL THEN
            INSERT INTO tenancy_notes (instance_id, tenancy_id, rental_id, author_user_id, author_role, body, family_only)
            VALUES (p_instance, made, home.id, auth.uid(), 'landlord', left('From your old records: ' || (x->>'more'), 4000), true);
          END IF;
        END IF;

      ELSIF kinds = 'payment' THEN
        day := nullif(x->>'on', '')::date;
        IF day IS NULL OR day > current_date + 1 THEN left_out := left_out || jsonb_build_object('line', x->'line', 'why', 'the payment has no day, or a day that has not come'); CONTINUE; END IF;
        -- Whose payment: the tenant named, else whoever's lease held that day.
        SELECT * INTO ten FROM rental_tenancies t WHERE t.instance_id = p_instance AND t.rental_ref IN (home.slug, home.id::text) AND btrim(coalesce(t.tenant_name, '')) <> ''
           AND (lower(btrim(t.tenant_name)) = lower(btrim(coalesce(x->>'name', ''))) OR (coalesce(x->>'name', '') = '' AND coalesce(t.lease_start, day) <= day AND (t.status = 'active' OR coalesce(t.lease_end, day) >= day)))
         ORDER BY (lower(btrim(t.tenant_name)) = lower(btrim(coalesce(x->>'name', '')))) DESC, t.lease_start DESC NULLS LAST LIMIT 1;
        IF EXISTS (SELECT 1 FROM rent_records r WHERE r.instance_id = p_instance AND r.rental_id = home.id AND r.paid_on = day AND r.amount = (x->>'amount')::numeric AND r.status <> 'void'
                    AND NOT EXISTS (SELECT 1 FROM record_import_rows i WHERE i.import_id = batch AND i.row_id = r.id)) THEN was_here := true;
        ELSE
          INSERT INTO rent_records (instance_id, tenancy_id, rental_id, reported_by, reported_by_role, amount, for_period, paid_on, method, memo, status, reported_at, confirmed_at)
          VALUES (p_instance, ten.id, home.id, auth.uid(), 'landlord', (x->>'amount')::numeric, coalesce(nullif(x->>'period', ''), to_char(day, 'YYYY-MM')), day,
                  coalesce(nullif(x->>'method', ''), 'not written down'), nullif(x->>'memo', ''), 'confirmed', day + time '12:00', now()) RETURNING id INTO made;
        END IF;

      ELSE
        INSERT INTO tenant_maintenance_requests (instance_id, rental_id, created_by, created_by_role, title, detail, status, resolution_note, created_at, updated_at)
        VALUES (p_instance, home.id, auth.uid(), 'landlord', left(x->>'title', 200), nullif(x->>'detail', ''), CASE WHEN (x->>'open')::boolean THEN 'submitted' ELSE 'resolved' END,
                nullif(x->>'fix', ''), coalesce(nullif(x->>'on', '')::timestamptz, now()), coalesce(nullif(x->>'done', '')::timestamptz, nullif(x->>'on', '')::timestamptz, now())) RETURNING id INTO made;
      END IF;

      IF was_here THEN same := jsonb_set(same, ARRAY[kinds], to_jsonb((same->>kinds)::int + 1));
      ELSE
        INSERT INTO record_import_rows (instance_id, key, import_id, kind, row_id) VALUES (p_instance, k, batch, kinds, made);
        added := jsonb_set(added, ARRAY[kinds], to_jsonb((added->>kinds)::int + 1));
      END IF;
    END LOOP;
  END LOOP;
  UPDATE record_imports SET counts = added WHERE id = batch;
  RETURN jsonb_build_object('import', batch, 'added', added, 'same', same, 'left_out', left_out);
END $$;

-- Take a file back out. Newest things first; a record somebody has worked on since
-- stays, and is counted.
CREATE OR REPLACE FUNCTION public.undo_landlord_import(p_import uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE b record; r record; gone int := 0; kept int := 0; busy boolean;
BEGIN
  SELECT * INTO b FROM record_imports WHERE id = p_import;
  IF b.id IS NULL OR NOT coalesce(user_role_in_instance(b.instance_id) IN ('owner', 'admin'), false) THEN
    RAISE EXCEPTION 'only the owner takes records back out' USING ERRCODE = 'insufficient_privilege';
  END IF;
  FOR r IN SELECT * FROM record_import_rows WHERE import_id = p_import ORDER BY array_position(ARRAY['payment', 'repair', 'tenant', 'home'], kind) LOOP
    busy := CASE r.kind
      WHEN 'payment' THEN EXISTS (SELECT 1 FROM rent_records q WHERE q.id = r.row_id AND q.posted_tx_id IS NOT NULL)
      WHEN 'repair' THEN EXISTS (SELECT 1 FROM request_documentation q WHERE q.request_id = r.row_id) OR EXISTS (SELECT 1 FROM tenancy_notes q WHERE q.request_id = r.row_id)
        OR EXISTS (SELECT 1 FROM property_photos q WHERE q.request_id = r.row_id) OR EXISTS (SELECT 1 FROM tenant_maintenance_requests q WHERE q.id = r.row_id AND q.assigned_to IS NOT NULL)
      WHEN 'tenant' THEN EXISTS (SELECT 1 FROM rental_tenancies q WHERE q.id = r.row_id AND q.tenant_user_id IS NOT NULL)
        OR EXISTS (SELECT 1 FROM rent_records q WHERE q.tenancy_id = r.row_id) OR EXISTS (SELECT 1 FROM tenant_messages q WHERE q.tenancy_id = r.row_id)
        OR EXISTS (SELECT 1 FROM tenant_maintenance_requests q WHERE q.tenancy_id = r.row_id) OR EXISTS (SELECT 1 FROM property_access_invites q WHERE q.tenancy_id = r.row_id)
        OR EXISTS (SELECT 1 FROM tenant_notices q WHERE q.tenancy_id = r.row_id) OR EXISTS (SELECT 1 FROM tenancy_details q WHERE q.tenancy_id = r.row_id)
        OR EXISTS (SELECT 1 FROM property_documents q WHERE q.tenancy_id = r.row_id) OR EXISTS (SELECT 1 FROM property_photos q WHERE q.tenancy_id = r.row_id)
        OR EXISTS (SELECT 1 FROM tenancy_notes q WHERE q.tenancy_id = r.row_id AND NOT (q.family_only AND q.body LIKE 'From your old records: %'))
      ELSE EXISTS (SELECT 1 FROM rentals h JOIN rental_tenancies q ON q.instance_id = h.instance_id AND q.rental_ref IN (h.slug, h.id::text) WHERE h.id = r.row_id)
        OR EXISTS (SELECT 1 FROM rent_records q WHERE q.rental_id = r.row_id) OR EXISTS (SELECT 1 FROM tenant_maintenance_requests q WHERE q.rental_id = r.row_id)
        OR EXISTS (SELECT 1 FROM property_photos q WHERE q.rental_ref = r.row_id) OR EXISTS (SELECT 1 FROM property_documents q WHERE q.rental_ref = r.row_id)
        OR EXISTS (SELECT 1 FROM property_rooms q WHERE q.rental_ref = r.row_id) OR EXISTS (SELECT 1 FROM rental_applications q WHERE q.rental_id = r.row_id)
        OR EXISTS (SELECT 1 FROM tenancy_notes q WHERE q.rental_id = r.row_id) OR EXISTS (SELECT 1 FROM rentals h WHERE h.id = r.row_id AND h.listed_at IS NOT NULL)
    END;
    IF busy THEN kept := kept + 1; CONTINUE; END IF;
    IF r.kind = 'payment' THEN DELETE FROM rent_records WHERE id = r.row_id;
    ELSIF r.kind = 'repair' THEN DELETE FROM tenant_maintenance_requests WHERE id = r.row_id;
    ELSIF r.kind = 'tenant' THEN
      UPDATE rentals h SET status = 'vacant' FROM rental_tenancies t WHERE t.id = r.row_id AND t.status = 'active' AND h.instance_id = t.instance_id AND h.slug = t.rental_ref AND h.status = 'occupied';
      DELETE FROM rental_tenancies WHERE id = r.row_id;
    ELSE DELETE FROM rentals WHERE id = r.row_id; END IF;
    DELETE FROM record_import_rows WHERE instance_id = r.instance_id AND key = r.key;
    gone := gone + 1;
  END LOOP;
  UPDATE record_imports SET undone_at = now() WHERE id = p_import;
  RETURN jsonb_build_object('gone', gone, 'kept', kept);
END $$;
REVOKE ALL ON FUNCTION public.import_landlord_records(uuid, text, jsonb), public.undo_landlord_import(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.import_landlord_records(uuid, text, jsonb), public.undo_landlord_import(uuid) TO authenticated;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
COMMIT;
