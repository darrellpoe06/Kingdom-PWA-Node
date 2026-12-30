-- 0445: the owners of a space read the name of who made each change to a tenant's record (DR-2505's dated gap, DR-2516).
--   Everybody else who may read the change goes on reading the role alone. Nothing about who may read a change is altered.
CREATE OR REPLACE FUNCTION public.who_made_changes(p_tenancy uuid) RETURNS TABLE (change_id uuid, name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT c.id, coalesce((SELECT nullif(btrim(m.display_name), '') FROM instance_members m WHERE m.instance_id = c.instance_id AND m.user_id = c.by_user LIMIT 1), name_they_gave(c.by_user))
    FROM tenancy_details_changes c
   WHERE c.tenancy_id = p_tenancy AND c.by_user IS NOT NULL AND user_role_in_instance(c.instance_id) IN ('owner', 'admin')
$$;
REVOKE ALL ON FUNCTION public.who_made_changes(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.who_made_changes(uuid) TO authenticated;
NOTIFY pgrst, 'reload schema';
