-- 0443: a shop reads the name of each customer who wrote to it (DR-2509). fetch_business_messages (0091) is unchanged.
--   The people who may read every thread of a business read a name beside it: the one the customer gave. Nobody else reads any.
CREATE OR REPLACE FUNCTION public.business_customer_names(p_instance_slug text) RETURNS TABLE (customer_user_id uuid, name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT c.customer_user_id, name_they_gave(c.customer_user_id)
    FROM (SELECT DISTINCT m.customer_user_id FROM business_messages m JOIN instances i ON i.id = m.instance_id
           WHERE i.slug = p_instance_slug AND user_role_in_instance(i.id) IN ('owner', 'admin', 'member')) c
   WHERE name_they_gave(c.customer_user_id) IS NOT NULL
$$;
REVOKE ALL ON FUNCTION public.business_customer_names(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.business_customer_names(text) TO authenticated;
NOTIFY pgrst, 'reload schema';
