-- 0440: a tenant's name, cell and email keep every value they have had, from the first to the latest, whoever changed them (DR-2505)
--
--   Darrell, 2026-12-28: "We also don't want to lose any information... so we can know when the latest and when it was first."
--   0366 keeps every answer a tenant or an owner changes. The name, the cell and the email are on the home itself, and 0437 kept
--   only the tenant's own change to two of them. The table itself writes the history now, so no screen can forget to.
ALTER TABLE public.tenancy_details_changes DROP CONSTRAINT IF EXISTS tenancy_details_changes_by_role_check;
ALTER TABLE public.tenancy_details_changes ADD CONSTRAINT tenancy_details_changes_by_role_check CHECK (by_role IN ('tenant', 'landlord', 'manager', 'record'));

CREATE OR REPLACE FUNCTION public.keep_who_they_were() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o jsonb := CASE WHEN TG_OP = 'UPDATE' THEN to_jsonb(OLD) ELSE '{}'::jsonb END; n jsonb := to_jsonb(NEW); diff jsonb := '{}'; k text; c text; was text; is_now text; me uuid := auth.uid();
BEGIN
  FOR k, c IN VALUES ('name', 'tenant_name'), ('cell', 'tenant_phone'), ('email', 'tenant_email') LOOP
    was := nullif(btrim(coalesce(o ->> c, '')), ''); is_now := nullif(btrim(coalesce(n ->> c, '')), '');
    CONTINUE WHEN was IS NOT DISTINCT FROM is_now OR (c = 'tenant_email' AND lower(was) = lower(is_now))
      OR (c = 'tenant_phone' AND right(regexp_replace(was, '\D', '', 'g'), 10) = right(regexp_replace(is_now, '\D', '', 'g'), 10));
    diff := diff || jsonb_build_object(k, jsonb_build_object('was', was, 'now', is_now));
  END LOOP;
  IF diff <> '{}' THEN
    INSERT INTO tenancy_details_changes (tenancy_id, instance_id, changes, by_user, by_role)
    VALUES (NEW.id, NEW.instance_id, diff, me, CASE WHEN me IS NULL THEN 'record' WHEN me = NEW.tenant_user_id THEN 'tenant'
      WHEN coalesce(user_role_in_instance(NEW.instance_id), '') IN ('owner', 'admin') THEN 'landlord' ELSE 'manager' END);
  END IF;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.keep_who_they_were() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS keep_who_they_were_t ON public.rental_tenancies;
CREATE TRIGGER keep_who_they_were_t AFTER INSERT OR UPDATE OF tenant_name, tenant_phone, tenant_email ON public.rental_tenancies FOR EACH ROW EXECUTE FUNCTION public.keep_who_they_were();

-- The same rule as 0437, and the table writes the history.
CREATE OR REPLACE FUNCTION public.change_how_to_reach_me(p_tenancy uuid, p_phone text, p_email text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t record; ph text := right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 10); mail text := lower(btrim(coalesce(p_email, '')));
BEGIN
  SELECT id INTO t FROM rental_tenancies WHERE id = p_tenancy AND tenant_user_id = auth.uid() AND status <> 'ended' FOR UPDATE;
  IF t.id IS NULL THEN RAISE EXCEPTION 'that is not your home' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF ph <> '' AND length(ph) <> 10 THEN RAISE EXCEPTION 'a cell phone has 10 digits' USING ERRCODE = 'check_violation'; END IF;
  IF mail <> '' AND mail !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN RAISE EXCEPTION 'that email is not whole' USING ERRCODE = 'check_violation'; END IF;
  UPDATE rental_tenancies r
     SET tenant_phone = CASE WHEN ph <> '' AND ph <> right(regexp_replace(coalesce(r.tenant_phone, ''), '\D', '', 'g'), 10) THEN ph ELSE r.tenant_phone END,
         tenant_email = CASE WHEN mail <> '' AND mail <> lower(btrim(coalesce(r.tenant_email, ''))) THEN left(mail, 200) ELSE r.tenant_email END, updated_at = now()
   WHERE r.id = t.id AND ((ph <> '' AND ph <> right(regexp_replace(coalesce(r.tenant_phone, ''), '\D', '', 'g'), 10)) OR (mail <> '' AND mail <> lower(btrim(coalesce(r.tenant_email, '')))));
END $$;

-- What is on file today is written down once as the first value we can stand behind. Its day is the day of this line, because
-- when it was really first typed was never kept. A form's answers carry the day they were last saved.
INSERT INTO tenancy_details_changes (tenancy_id, instance_id, changes, by_role)
SELECT t.id, t.instance_id, d.diff, 'record' FROM rental_tenancies t
 CROSS JOIN LATERAL (SELECT coalesce(jsonb_object_agg(k, jsonb_build_object('was', NULL, 'now', btrim(v))), '{}') AS diff
                       FROM (VALUES ('name', t.tenant_name), ('cell', t.tenant_phone), ('email', t.tenant_email)) x(k, v)
                      WHERE nullif(btrim(coalesce(v, '')), '') IS NOT NULL
                        AND NOT EXISTS (SELECT 1 FROM tenancy_details_changes c WHERE c.tenancy_id = t.id AND c.changes ? k)) d
 WHERE d.diff <> '{}';
INSERT INTO tenancy_details_changes (tenancy_id, instance_id, changes, by_user, by_role, at)
SELECT d.tenancy_id, d.instance_id, (SELECT jsonb_object_agg(k, jsonb_build_object('was', NULL, 'now', v)) FROM jsonb_each_text(d.details) e(k, v)), d.filled_by, 'record', d.updated_at
  FROM tenancy_details d WHERE d.details <> '{}' AND NOT EXISTS (SELECT 1 FROM tenancy_details_changes c WHERE c.tenancy_id = d.tenancy_id AND c.changes ?| ARRAY(SELECT jsonb_object_keys(d.details)));
NOTIFY pgrst, 'reload schema';
