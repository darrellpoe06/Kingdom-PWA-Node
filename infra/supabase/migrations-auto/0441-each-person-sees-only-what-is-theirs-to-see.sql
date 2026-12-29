-- 0441: who may read what, one right nobody needs, and a seat with the person's name (DR-2506)
--
--   1. 0249 let anybody with an account read every person's device rows, because a sender needs the key that locks a message. The
--      device's label and the last time it was used sit on the same row. Now: yourself, the people you may message, the people you
--      already have messages with (so old ones still open), and the platform's owner.
--   2. 0366 let a tenant read the whole history of their record, an owner's own lines with it. Now: their own lines, and what was
--      already on file.
--      DR-0737 opened them to everybody so a message could be locked for every device; every message still can be.
--   3. A person who gave their name when they signed up was seated under the first half of their email.
SET check_function_bodies = off; -- a practice copy may hold only some of these tables
CREATE OR REPLACE FUNCTION public.may_lock_for(p_user uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() IS NOT NULL AND (p_user = auth.uid()
      OR EXISTS (SELECT 1 FROM instance_members a JOIN instance_members b ON b.instance_id = a.instance_id AND b.user_id = p_user WHERE a.user_id = auth.uid() AND users_can_dm(a.instance_id, p_user))
      OR EXISTS (SELECT 1 FROM direct_messages d WHERE (d.sender_user_id = auth.uid() AND d.recipient_user_id = p_user) OR (d.sender_user_id = p_user AND d.recipient_user_id = auth.uid()))
      OR EXISTS (SELECT 1 FROM instance_members o JOIN instances i ON i.id = o.instance_id WHERE i.slug = 'poe-family' AND o.user_id = auth.uid() AND o.role = 'owner'))
$$;
REVOKE ALL ON FUNCTION public.may_lock_for(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.may_lock_for(uuid) TO authenticated;
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['dm_device_keys', 'dm_public_keys'] LOOP
    CONTINUE WHEN to_regclass('public.' || t) IS NULL;
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_read', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (public.may_lock_for(user_id))', t || '_read', t);
  END LOOP;
END $$;

DROP POLICY IF EXISTS tenancy_details_changes_read ON public.tenancy_details_changes;
CREATE POLICY tenancy_details_changes_read ON public.tenancy_details_changes FOR SELECT TO authenticated
  USING (user_role_in_instance(instance_id) IN ('owner', 'admin', 'member')
      OR (by_role IN ('tenant', 'record') AND EXISTS (SELECT 1 FROM rental_tenancies t WHERE t.id = tenancy_id AND t.tenant_user_id = auth.uid()))
      OR public.user_can_review_portal_requests(instance_id)
      OR public.user_keeps_tenant_record(tenancy_id));

-- What they typed when they made the account, or their first and last name. NULL when all we have is a piece of the email.
CREATE OR REPLACE FUNCTION public.name_typed_at_sign_up(p_user uuid) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  SELECT left(n, 120) FROM (
    SELECT 0 AS r, btrim(concat_ws(' ', p.first_name, p.last_name)) AS n, u.email FROM profiles p JOIN auth.users u ON u.id = p.user_id WHERE p.user_id = p_user
    UNION ALL SELECT 1, btrim(coalesce(nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''), u.raw_user_meta_data ->> 'name')), u.email FROM auth.users u WHERE u.id = p_user) s
   WHERE nullif(n, '') IS NOT NULL AND reads_as_a_name(n, NULL) AND lower(n) <> lower(split_part(coalesce(email, ''), '@', 1)) ORDER BY r LIMIT 1
$$;
CREATE OR REPLACE FUNCTION public.a_seat_has_a_name() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
BEGIN
  IF to_regprocedure('public.reads_as_a_name(text,text)') IS NOT NULL AND NEW.user_id IS NOT NULL AND (nullif(btrim(coalesce(NEW.display_name, '')), '') IS NULL OR lower(btrim(NEW.display_name)) = 'member'
     OR lower(btrim(NEW.display_name)) = (SELECT lower(split_part(u.email, '@', 1)) FROM auth.users u WHERE u.id = NEW.user_id)) THEN
    NEW.display_name := coalesce(name_typed_at_sign_up(NEW.user_id), NEW.display_name);
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.name_typed_at_sign_up(uuid), public.a_seat_has_a_name() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS a_seat_has_a_name ON public.instance_members;
CREATE TRIGGER a_seat_has_a_name BEFORE INSERT ON public.instance_members FOR EACH ROW EXECUTE FUNCTION public.a_seat_has_a_name();
-- Nobody already here is renamed (DR-2457, 7). This is for a seat made from now on.
-- Emptying a whole table goes around every rule above. The app has no road to it, and nobody signed in or out needs the right.
DO $$ DECLARE r record; BEGIN
  FOR r IN SELECT c.oid::regclass AS t FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p') LOOP
    EXECUTE format('REVOKE TRUNCATE ON %s FROM anon, authenticated', r.t); END LOOP; END $$;
RESET check_function_bodies;
NOTIFY pgrst, 'reload schema';
