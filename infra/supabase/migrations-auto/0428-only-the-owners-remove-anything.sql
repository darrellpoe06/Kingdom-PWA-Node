-- 0428: only the owners remove anything. A manager may add and correct, and may not delete, put away or empty out (DR-2481).
--
--   0405 keeps deleting for the owners. Two other ways still made information go: putting a picture, a paper or a room away, and
--   saving a name, a number or an application's answers with nothing in them. Both are the owners' now, under every table, so no
--   button and no function gets past it. A correction is not a removal: a new number in place of an old one is saved.
--   A tenant or an applicant still keeps their own details. The app's own background work is not held.
BEGIN;
SET LOCAL check_function_bodies = off;

/* Does the new one lose something the old one said? An empty box, a missing line, a shorter list. */
CREATE OR REPLACE FUNCTION public.says_less(p_old jsonb, p_new jsonb) RETURNS boolean
LANGUAGE plpgsql IMMUTABLE SET search_path = public AS $$
DECLARE k text; v jsonb;
BEGIN
  IF p_old IS NULL OR p_old IN ('null', '""', '{}', '[]') THEN RETURN false; END IF;
  IF jsonb_typeof(p_old) = 'string' AND btrim(p_old #>> '{}') = '' THEN RETURN false; END IF;
  IF p_new IS NULL OR p_new IN ('null', '""', '{}', '[]') OR (jsonb_typeof(p_new) = 'string' AND btrim(p_new #>> '{}') = '') THEN
    RETURN CASE jsonb_typeof(p_old) WHEN 'object' THEN EXISTS (SELECT 1 FROM jsonb_each(p_old) e WHERE public.says_less(e.value, NULL))
                                    WHEN 'array' THEN EXISTS (SELECT 1 FROM jsonb_array_elements(p_old) e WHERE public.says_less(e, NULL))
                                    WHEN 'boolean' THEN false ELSE true END;
  END IF;
  IF jsonb_typeof(p_old) = 'object' AND jsonb_typeof(p_new) = 'object' THEN
    FOR k, v IN SELECT * FROM jsonb_each(p_old) LOOP IF public.says_less(v, p_new -> k) THEN RETURN true; END IF; END LOOP;
  ELSIF jsonb_typeof(p_old) = 'array' AND jsonb_typeof(p_new) = 'array' THEN
    RETURN jsonb_array_length(p_new) < jsonb_array_length(p_old);
  END IF;
  RETURN false;
END $$;

/* Somebody's own row: a tenant or their household on their own place, an applicant, a guest, whoever asked. */
CREATE OR REPLACE FUNCTION public.their_own_row(o jsonb) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid()::text IN (o ->> 'tenant_user_id', o ->> 'submitted_by', o ->> 'requested_by', o ->> 'member_user_id')
      OR (nullif(o ->> 'tenancy_id', '') IS NOT NULL AND (user_is_tenant((o ->> 'tenancy_id')::uuid) OR user_is_tenancy_household((o ->> 'tenancy_id')::uuid)))
$$;

-- TG_ARGV: the columns that hold information. Putting away (archived_at, removed_at) is held wherever the table has it.
CREATE OR REPLACE FUNCTION public.owner_only_remove() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o jsonb; n jsonb; c text;
BEGIN
  IF NOT public.a_person_is_here() THEN RETURN NEW; END IF;
  o := to_jsonb(OLD); n := to_jsonb(NEW);
  -- A picture a tenant shared to the wall comes off the listing when they ask for it to (0289): it is theirs.
  IF TG_TABLE_NAME = 'property_photos' AND to_regclass('public.stay_pictures') IS NOT NULL
     AND EXISTS (SELECT 1 FROM stay_pictures s WHERE s.listing_photo_id = (o ->> 'id')::uuid AND s.submitted_by = auth.uid()) THEN RETURN NEW; END IF;
  IF coalesce(user_role_in_instance(nullif(o ->> 'instance_id', '')::uuid), '') IN ('owner', 'admin') OR coalesce(public.their_own_row(o), false) THEN RETURN NEW; END IF;
  FOREACH c IN ARRAY ARRAY['archived_at', 'removed_at'] LOOP
    IF o ? c AND o ->> c IS NULL AND n ->> c IS NOT NULL THEN
      RAISE EXCEPTION 'Only an owner removes this. You can correct it.' USING ERRCODE = 'insufficient_privilege'; END IF;
  END LOOP;
  FOR i IN 0 .. TG_NARGS - 1 LOOP
    IF public.says_less(o -> TG_ARGV[i], n -> TG_ARGV[i]) THEN
      RAISE EXCEPTION 'Only an owner takes information out. You can correct it.' USING ERRCODE = 'insufficient_privilege'; END IF;
  END LOOP;
  RETURN NEW;
END $$;

DO $$
DECLARE t text; cols text[];
BEGIN
  FOR t, cols IN SELECT * FROM (VALUES
      ('rental_tenancies', ARRAY['tenant_name', 'tenant_email', 'tenant_phone', 'lease_start', 'notes', 'property_label', 'unit_label']),
      ('tenancy_details', ARRAY['details']),
      ('tenancy_household', ARRAY['display_name', 'relationship']),
      ('tenancy_notes', ARRAY['body', 'author_label']),
      ('tenant_messages', ARRAY['body']),
      ('tenant_notices', ARRAY['title', 'body']),
      ('tenant_portal_requests', ARRAY['first_name', 'last_name', 'email', 'phone', 'details']),
      ('tenant_maintenance_requests', ARRAY['title', 'detail', 'area']),
      ('rental_applications', ARRAY['applicant_name', 'applicant_email', 'applicant_phone', 'answers']),
      ('rent_records', ARRAY['amount', 'for_period', 'method', 'memo', 'paid_on']),
      ('property_notes', ARRAY['body']),
      ('property_documents', ARRAY['title', 'note', 'storage_path']),
      ('property_photos', ARRAY['caption', 'storage_path']),
      ('property_rooms', ARRAY['name', 'notes']),
      ('door_stays', ARRAY['guest_name', 'guest_phone', 'guest_email', 'note']),
      ('property_access_invites', ARRAY['display_name', 'email', 'invited_phone'])) v(a, b) LOOP
    CONTINUE WHEN to_regclass('public.' || t) IS NULL;
    EXECUTE format('DROP TRIGGER IF EXISTS owner_only_remove_t ON public.%I', t);
    EXECUTE format('CREATE TRIGGER owner_only_remove_t BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.owner_only_remove(%s)', t,
      (SELECT string_agg(quote_literal(x), ', ') FROM unnest(cols) x));
  END LOOP;
  -- The wall's pictures have no road but stay_wall_remove (0289): the family, and the person who asked for their own to come down.
  -- A furnace taken out is marked retired and stays on the list with its history: that is the work, not a removal.
  -- Deleting for good, on the tables 0405 did not name.
  FOR t IN SELECT unnest(ARRAY['tenancy_details', 'tenancy_worker_access', 'tenant_portal_requests', 'property_rooms', 'property_systems', 'property_system_events',
      'property_energy_imports', 'property_energy_readings', 'door_stays', 'stay_pictures', 'rent_balance_adjustments', 'form_signatures', 'door_feedback']) LOOP
    CONTINUE WHEN to_regclass('public.' || t) IS NULL OR NOT EXISTS (SELECT 1 FROM pg_attribute WHERE attrelid = to_regclass('public.' || t) AND attname = 'instance_id' AND NOT attisdropped);
    EXECUTE format('DROP TRIGGER IF EXISTS owner_only_delete_t ON public.%I', t);
    EXECUTE format('CREATE TRIGGER owner_only_delete_t BEFORE DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.owner_only_delete()', t);
  END LOOP;
END $$;

REVOKE ALL ON FUNCTION public.says_less(jsonb, jsonb), public.their_own_row(jsonb), public.owner_only_remove() FROM PUBLIC, anon, authenticated;
COMMIT;
