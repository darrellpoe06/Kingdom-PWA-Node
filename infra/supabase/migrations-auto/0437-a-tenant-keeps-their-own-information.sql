-- 0437: a tenant changes how we reach them, and what they told us stays as they told it (DR-2503)
--
--   0358 and 0366 let a tenant correct their answers and keep each change with its day. The cell and the email are on the home
--   itself, where only an owner could write. A tenant who holds the home may now correct those two. Neither is emptied, the
--   name on the lease is not touched, and how they sign in does not change. What it said before stays in the history.
BEGIN;
SET LOCAL check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.change_how_to_reach_me(p_tenancy uuid, p_phone text, p_email text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t record; ph text := right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 10); mail text := lower(btrim(coalesce(p_email, ''))); diff jsonb := '{}';
BEGIN
  SELECT id, instance_id, tenant_phone, tenant_email INTO t FROM rental_tenancies
   WHERE id = p_tenancy AND tenant_user_id = auth.uid() AND status <> 'ended' FOR UPDATE;
  IF t.id IS NULL THEN RAISE EXCEPTION 'that is not your home' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF ph <> '' AND length(ph) <> 10 THEN RAISE EXCEPTION 'a cell phone has 10 digits' USING ERRCODE = 'check_violation'; END IF;
  IF mail <> '' AND mail !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN RAISE EXCEPTION 'that email is not whole' USING ERRCODE = 'check_violation'; END IF;
  IF ph <> '' AND ph <> right(regexp_replace(coalesce(t.tenant_phone, ''), '\D', '', 'g'), 10) THEN
    diff := diff || jsonb_build_object('cell', jsonb_build_object('was', nullif(btrim(t.tenant_phone), ''), 'now', ph)); END IF;
  IF mail <> '' AND mail <> lower(btrim(coalesce(t.tenant_email, ''))) THEN
    diff := diff || jsonb_build_object('email', jsonb_build_object('was', nullif(btrim(t.tenant_email), ''), 'now', left(mail, 200))); END IF;
  IF diff = '{}' THEN RETURN; END IF;
  UPDATE rental_tenancies SET tenant_phone = CASE WHEN diff ? 'cell' THEN ph ELSE tenant_phone END,
                              tenant_email = CASE WHEN diff ? 'email' THEN left(mail, 200) ELSE tenant_email END, updated_at = now() WHERE id = t.id;
  INSERT INTO tenancy_details_changes (tenancy_id, instance_id, changes, by_user, by_role) VALUES (t.id, t.instance_id, diff, auth.uid(), 'tenant');
END $$;

-- The owners and managers are told that it changed and what kind of thing it was, never the words themselves.
CREATE OR REPLACE FUNCTION public.a_tenant_told_us() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t record; what text;
BEGIN
  IF NEW.by_role <> 'tenant' OR NEW.changes = '{}' OR to_regclass('public.property_team_messages') IS NULL THEN RETURN NULL; END IF;
  SELECT string_agg(DISTINCT CASE WHEN k = 'cell' THEN 'cell phone' WHEN k = 'email' THEN 'email' WHEN k LIKE 'other%' OR k = 'mailingAddress' THEN 'other ways to reach them'
           WHEN k LIKE 'emergency%' THEN 'emergency contact' WHEN k = 'household' THEN 'who lives there' WHEN k = 'vehicles' THEN 'cars' WHEN k = 'pets' THEN 'pets'
           WHEN k = 'renterInsurance' THEN 'renter''s insurance' WHEN k = 'needsFixing' THEN 'something that needs fixing' ELSE 'their form' END, ', ')
    INTO what FROM jsonb_object_keys(NEW.changes) k;
  SELECT tenant_name, coalesce(nullif(concat_ws(' ', property_label, unit_label), ''), rental_ref, 'their home') AS home INTO t FROM rental_tenancies WHERE id = NEW.tenancy_id;
  INSERT INTO property_team_messages (instance_id, audience, from_role, sender_name, body)
  VALUES (NEW.instance_id, 'managers', 'app', 'The app', coalesce(nullif(btrim(t.tenant_name), ''), 'The tenant') || ' at ' || t.home || ' updated their information: ' || what || '.');
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS a_tenant_told_us_t ON public.tenancy_details_changes;
CREATE TRIGGER a_tenant_told_us_t AFTER INSERT ON public.tenancy_details_changes FOR EACH ROW EXECUTE FUNCTION public.a_tenant_told_us();

REVOKE ALL ON FUNCTION public.a_tenant_told_us(), public.change_how_to_reach_me(uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.change_how_to_reach_me(uuid, text, text) TO authenticated;
COMMIT;
NOTIFY pgrst, 'reload schema';
