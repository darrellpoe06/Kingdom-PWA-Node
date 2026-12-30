-- 0439: a tenant is added to a home nobody is written on yet, from anywhere somebody is added (DR-2505)
--
--   0435 listed only the homes with a name on them, and sent an owner to another screen for the rest. These two list the empty
--   ones and start the tenancy in the person's name when one is chosen. Owners only. A home that is taken is refused.
CREATE OR REPLACE FUNCTION public.empty_homes(p_instance uuid) RETURNS TABLE (rental_id uuid, home text, home_ref text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT r.id, coalesce(nullif(btrim(r.display_name), ''), nullif(concat_ws(' ', r.address, r.unit), ''), r.slug), coalesce(r.slug, r.id::text)
    FROM rentals r
   WHERE r.instance_id = p_instance AND coalesce(user_role_in_instance(p_instance), '') IN ('owner', 'admin')
     AND NOT coalesce(rental_is_own_home(r.status, r.property_type), false)
     AND NOT EXISTS (SELECT 1 FROM rental_tenancies t WHERE t.instance_id = r.instance_id AND t.rental_ref IN (r.slug, r.id::text) AND t.status IN ('active', 'pending')
                        AND (btrim(coalesce(t.tenant_name, '')) <> '' OR t.tenant_user_id IS NOT NULL))
   ORDER BY 2
$$;

CREATE OR REPLACE FUNCTION public.start_a_tenancy(p_rental uuid, p_name text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r rentals; t uuid; who text := left(btrim(coalesce(p_name, '')), 120);
BEGIN
  SELECT * INTO r FROM rentals WHERE id = p_rental FOR UPDATE;
  IF r.id IS NULL OR coalesce(user_role_in_instance(r.instance_id), '') NOT IN ('owner', 'admin') THEN RAISE EXCEPTION 'only an owner puts somebody in a home' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF who = '' THEN RAISE EXCEPTION 'their name is needed' USING ERRCODE = 'check_violation'; END IF;
  IF NOT EXISTS (SELECT 1 FROM empty_homes(r.instance_id) e WHERE e.rental_id = r.id) THEN RAISE EXCEPTION 'somebody is already written on that home' USING ERRCODE = 'check_violation'; END IF;
  -- A record with nobody on it is the home's own and becomes theirs from today (0306); otherwise a new one is made.
  SELECT id INTO t FROM rental_tenancies WHERE instance_id = r.instance_id AND rental_ref IN (r.slug, r.id::text) AND status IN ('active', 'pending') ORDER BY created_at DESC LIMIT 1;
  IF t IS NOT NULL THEN UPDATE rental_tenancies SET tenant_name = who, updated_at = now() WHERE id = t; RETURN t; END IF;
  INSERT INTO rental_tenancies (instance_id, created_by, rental_ref, property_label, unit_label, tenant_name, monthly_rent, status)
  VALUES (r.instance_id, auth.uid(), coalesce(r.slug, r.id::text), coalesce(nullif(btrim(r.display_name), ''), r.address), nullif(btrim(r.unit), ''), who, coalesce(r.monthly_rent, 0), 'active') RETURNING id INTO t;
  RETURN t;
END $$;
REVOKE ALL ON FUNCTION public.empty_homes(uuid), public.start_a_tenancy(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.empty_homes(uuid), public.start_a_tenancy(uuid, text) TO authenticated;
NOTIFY pgrst, 'reload schema';
