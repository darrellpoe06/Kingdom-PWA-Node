-- 0446: somebody who lives with the tenant tells us their own cell and email, and every one they give is kept with its day (DR-2517).
--   DR-2503 and DR-2506 stand: a roommate reads none of the tenant's answers, and the tenant reads none of a roommate's.
--   Rows are only ever added. The newest is how to reach them; the first is still there.
CREATE TABLE IF NOT EXISTS public.household_told_us (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  tenancy_id  uuid NOT NULL REFERENCES public.rental_tenancies(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  phone       text NOT NULL DEFAULT '',
  email       text NOT NULL DEFAULT '',
  at          timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS household_told_us_idx ON public.household_told_us (tenancy_id, user_id, at DESC);
CREATE INDEX IF NOT EXISTS household_told_us_instance_idx ON public.household_told_us (instance_id);
CREATE INDEX IF NOT EXISTS household_told_us_user_idx ON public.household_told_us (user_id);
ALTER TABLE public.household_told_us ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.household_told_us FROM anon, authenticated;
GRANT SELECT ON public.household_told_us TO authenticated;
DROP POLICY IF EXISTS household_told_us_read ON public.household_told_us;
CREATE POLICY household_told_us_read ON public.household_told_us FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR user_role_in_instance(instance_id) IN ('owner', 'admin', 'member') OR user_keeps_tenant_record(tenancy_id));

SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();

CREATE OR REPLACE FUNCTION public.tell_us_how_to_reach_me(p_tenancy uuid, p_phone text, p_email text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t record; ph text := right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 10); mail text := left(lower(btrim(coalesce(p_email, ''))), 200); was record;
BEGIN
  SELECT r.id, r.instance_id INTO t FROM rental_tenancies r WHERE r.id = p_tenancy AND r.status <> 'ended' AND user_is_tenancy_household(r.id);
  IF t.id IS NULL THEN RAISE EXCEPTION 'that is not your home' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF ph <> '' AND length(ph) <> 10 THEN RAISE EXCEPTION 'a cell phone has 10 digits' USING ERRCODE = 'check_violation'; END IF;
  IF mail <> '' AND mail !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN RAISE EXCEPTION 'that email is not whole' USING ERRCODE = 'check_violation'; END IF;
  SELECT h.phone, h.email INTO was FROM household_told_us h WHERE h.tenancy_id = t.id AND h.user_id = auth.uid() ORDER BY h.at DESC LIMIT 1;
  ph := coalesce(nullif(ph, ''), was.phone, ''); mail := coalesce(nullif(mail, ''), was.email, '');
  IF (ph = '' AND mail = '') OR (ph = coalesce(was.phone, '') AND mail = coalesce(was.email, '')) THEN RETURN; END IF;
  INSERT INTO household_told_us (instance_id, tenancy_id, user_id, phone, email, at) VALUES (t.instance_id, t.id, auth.uid(), ph, mail, clock_timestamp());
END $$;

-- For the people who run the home: who else lives there, and every cell and email each has given, newest first.
CREATE OR REPLACE FUNCTION public.who_else_lives_here(p_tenancy uuid) RETURNS TABLE (user_id uuid, name text, relationship text, told jsonb)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT m.member_user_id, coalesce(nullif(btrim(m.display_name), ''), name_they_gave(m.member_user_id), ''), coalesce(m.relationship, ''),
         coalesce((SELECT jsonb_agg(jsonb_build_object('phone', h.phone, 'email', h.email, 'at', h.at) ORDER BY h.at DESC) FROM household_told_us h WHERE h.tenancy_id = m.tenancy_id AND h.user_id = m.member_user_id), '[]'::jsonb)
    FROM tenancy_household m
   WHERE m.tenancy_id = p_tenancy AND m.active AND (user_role_in_instance(m.instance_id) IN ('owner', 'admin', 'member') OR user_keeps_tenant_record(m.tenancy_id))
   ORDER BY 2
$$;
REVOKE ALL ON FUNCTION public.tell_us_how_to_reach_me(uuid, text, text), public.who_else_lives_here(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.tell_us_how_to_reach_me(uuid, text, text), public.who_else_lives_here(uuid) TO authenticated;
NOTIFY pgrst, 'reload schema';
