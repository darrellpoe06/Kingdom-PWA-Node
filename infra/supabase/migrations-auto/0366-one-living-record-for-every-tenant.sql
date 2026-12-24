-- =============================================================================
-- 0366 -- one living record for every tenant, and every change kept (DR-2291)
-- =============================================================================
-- Darrell 2026-12-24: "We don't want to have our tenants start over each year...
-- we want updated information from them and we want to be able to update them
-- too... so we can support and serve well and be knowledgeable... as a team".
--
-- MEASURED: 0358 kept one row per tenancy, and a new answer erased the old one
-- with no trace; an answer could be changed and never emptied; nothing said when
-- the record was last looked at; and a manager could not open it, because reading
-- it asked for a check mark (tenant.approve) that no invitation can carry.
--
--   1. A record knows when it was last CHECKED, by whom. Saving it with nothing
--      changed is a check, so a yearly look is one press.
--   2. Every change is kept: what it was, what it is, who, when.
--   3. An answer sent empty is emptied.
--   4. A manager holding "see tenant contact" (notice.post) on that home reads it
--      and corrects it, under their name.
-- IDEMPOTENT.
-- =============================================================================
ALTER TABLE public.tenancy_details ADD COLUMN IF NOT EXISTS checked_at timestamptz;
ALTER TABLE public.tenancy_details ADD COLUMN IF NOT EXISTS checked_role text;
ALTER TABLE public.tenancy_details DROP CONSTRAINT IF EXISTS tenancy_details_filled_role_check;
ALTER TABLE public.tenancy_details ADD CONSTRAINT tenancy_details_filled_role_check CHECK (filled_role IN ('tenant', 'landlord', 'manager'));

CREATE OR REPLACE FUNCTION public.user_keeps_tenant_record(p_tenancy uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM rental_tenancies t JOIN rentals r ON r.instance_id = t.instance_id AND r.slug = t.rental_ref
     WHERE t.id = p_tenancy AND public.user_delegated_can_rental(r.id, 'notice.post'))
$$;
REVOKE ALL ON FUNCTION public.user_keeps_tenant_record(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.user_keeps_tenant_record(uuid) TO authenticated;
DROP POLICY IF EXISTS tenancy_details_read ON public.tenancy_details;
CREATE POLICY tenancy_details_read ON public.tenancy_details FOR SELECT TO authenticated
  USING (user_role_in_instance(instance_id) IN ('owner', 'admin', 'member')
      OR EXISTS (SELECT 1 FROM rental_tenancies t WHERE t.id = tenancy_id AND t.tenant_user_id = auth.uid())
      OR public.user_can_review_portal_requests(instance_id)
      OR public.user_keeps_tenant_record(tenancy_id));

CREATE TABLE IF NOT EXISTS public.tenancy_details_changes (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenancy_id  uuid NOT NULL REFERENCES rental_tenancies(id) ON DELETE CASCADE,
  instance_id uuid NOT NULL REFERENCES instances(id) ON DELETE CASCADE,
  changes     jsonb NOT NULL DEFAULT '{}'::jsonb,   -- { key: { was, now } }; empty = looked at, nothing changed
  by_user     uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  by_role     text NOT NULL CHECK (by_role IN ('tenant', 'landlord', 'manager')),
  at          timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS tenancy_details_changes_idx ON public.tenancy_details_changes(tenancy_id, at DESC);
CREATE INDEX IF NOT EXISTS tenancy_details_changes_instance_idx ON public.tenancy_details_changes(instance_id);
ALTER TABLE public.tenancy_details_changes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.tenancy_details_changes FROM anon, authenticated;
GRANT SELECT ON public.tenancy_details_changes TO authenticated;
DROP POLICY IF EXISTS tenancy_details_changes_read ON public.tenancy_details_changes;
CREATE POLICY tenancy_details_changes_read ON public.tenancy_details_changes FOR SELECT TO authenticated
  USING (user_role_in_instance(instance_id) IN ('owner', 'admin', 'member')
      OR EXISTS (SELECT 1 FROM rental_tenancies t WHERE t.id = tenancy_id AND t.tenant_user_id = auth.uid())
      OR public.user_can_review_portal_requests(instance_id)
      OR public.user_keeps_tenant_record(tenancy_id));
-- No write policy on purpose: the record writes its own history, and nobody edits it.

CREATE OR REPLACE FUNCTION public.file_tenant_details(p_tenancy uuid, p_details jsonb, p_by uuid, p_role text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  door    uuid;
  was     jsonb;
  said    jsonb := public.clean_tenant_details(p_details);
  now_is  jsonb;
  diff    jsonb;
BEGIN
  SELECT instance_id INTO door FROM rental_tenancies WHERE id = p_tenancy;
  IF door IS NULL THEN RETURN; END IF;
  SELECT details INTO was FROM tenancy_details WHERE tenancy_id = p_tenancy FOR UPDATE;
  was := coalesce(was, '{}'::jsonb);
  -- An answer sent empty is emptied; one not sent at all is left as it was.
  now_is := (SELECT coalesce(jsonb_object_agg(k, v), '{}'::jsonb) FROM jsonb_each(was) AS e(k, v)
              WHERE NOT (jsonb_typeof(p_details) = 'object' AND p_details ? k AND nullif(btrim(p_details ->> k), '') IS NULL)) || said;
  SELECT coalesce(jsonb_object_agg(k, jsonb_build_object('was', was ->> k, 'now', now_is ->> k)), '{}'::jsonb) INTO diff
    FROM (SELECT jsonb_object_keys(was || now_is) AS k) ks WHERE (was ->> k) IS DISTINCT FROM (now_is ->> k);
  INSERT INTO tenancy_details (tenancy_id, instance_id, details, filled_by, filled_role, checked_at, checked_role)
  VALUES (p_tenancy, door, now_is, p_by, p_role, now(), p_role)
  ON CONFLICT (tenancy_id) DO UPDATE
     SET details = EXCLUDED.details, checked_at = now(), checked_role = p_role,
         filled_by   = CASE WHEN diff = '{}'::jsonb THEN tenancy_details.filled_by ELSE p_by END,
         filled_role = CASE WHEN diff = '{}'::jsonb THEN tenancy_details.filled_role ELSE p_role END,
         updated_at  = CASE WHEN diff = '{}'::jsonb THEN tenancy_details.updated_at ELSE now() END;
  INSERT INTO tenancy_details_changes (tenancy_id, instance_id, changes, by_user, by_role) VALUES (p_tenancy, door, diff, p_by, p_role);
END $$;
REVOKE ALL ON FUNCTION public.file_tenant_details(uuid, jsonb, uuid, text) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.save_tenancy_details(p_tenancy uuid, p_details jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t record;
BEGIN
  SELECT id, instance_id, tenant_user_id INTO t FROM rental_tenancies WHERE id = p_tenancy;
  IF t.id IS NOT NULL AND coalesce(user_role_in_instance(t.instance_id) IN ('owner', 'admin'), false) THEN
    PERFORM public.file_tenant_details(p_tenancy, p_details, auth.uid(), 'landlord');
  ELSIF t.id IS NOT NULL AND auth.uid() IS NOT NULL AND coalesce(t.tenant_user_id = auth.uid(), false) THEN
    PERFORM public.file_tenant_details(p_tenancy, p_details, auth.uid(), 'tenant');
  ELSIF t.id IS NOT NULL AND coalesce(public.user_keeps_tenant_record(t.id), false) THEN
    PERFORM public.file_tenant_details(p_tenancy, p_details, auth.uid(), 'manager');
  ELSE
    RAISE EXCEPTION 'that is not your home to describe' USING ERRCODE = 'insufficient_privilege';
  END IF;
END $$;
REVOKE ALL ON FUNCTION public.save_tenancy_details(uuid, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.save_tenancy_details(uuid, jsonb) TO authenticated;

-- What is on file already was last looked at when it was last written.
UPDATE public.tenancy_details SET checked_at = updated_at, checked_role = filled_role WHERE checked_at IS NULL;

SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
