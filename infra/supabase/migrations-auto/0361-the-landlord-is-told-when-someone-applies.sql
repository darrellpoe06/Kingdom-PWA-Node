-- =============================================================================
-- 0361 -- the owners and managers are told when someone applies (DR-2278)
-- =============================================================================
-- Darrell 2026-12-23: "Tenant or potential tenant says she filled out the form...
-- where is the notification!!!!!!!!!!", "Inside the PoeTech App and the Poe
-- Properties App", "For the management of the location...", "And owners...".
--
-- Both of her applications were in the database within the minute. Nothing
-- carried them to a phone, and Poe Properties had no alert at all.
--
-- landlord_alert_for() answers the site's own sender, and nobody else: for ONE
-- application or tenant form that really arrived in the last fifteen minutes,
-- who is to be told. That is exactly whoever may already read it: the owners,
-- and a manager granted application.review. An old or imported one tells nobody.
-- The applicant's name is not in the answer, because a lock screen is public.
--
-- The two tables join the realtime feed, so an open app hears it at once.
-- IDEMPOTENT. ADDITIVE.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.landlord_alert_for(p_kind text, p_key uuid)
RETURNS TABLE (row_id uuid, instance_id uuid, place text, user_ids uuid[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH came AS (
    SELECT a.id, a.instance_id, a.rental_id FROM rental_applications a
     WHERE p_kind = 'application' AND a.id = p_key AND a.imported_from IS NULL AND a.created_at > now() - interval '15 minutes'
    UNION ALL
    (SELECT q.id, q.instance_id, q.rental_id FROM tenant_portal_requests q
      WHERE p_kind = 'tenant-form' AND q.rental_id = p_key AND q.created_at > now() - interval '15 minutes'
      ORDER BY q.created_at DESC LIMIT 1)
  )
  SELECT c.id, c.instance_id, coalesce(nullif(btrim(r.display_name), ''), r.address, 'a home'),
         ARRAY(SELECT m.user_id FROM instance_members m WHERE m.instance_id = c.instance_id AND m.role IN ('owner', 'admin')
               UNION
               SELECT d.grantee_user_id FROM delegated_capabilities d
                WHERE d.instance_id = c.instance_id AND d.capability = 'application.review' AND d.setting = 'allow' AND d.grantee_user_id IS NOT NULL)
    FROM came c LEFT JOIN rentals r ON r.id = c.rental_id
$$;
REVOKE ALL ON FUNCTION public.landlord_alert_for(text, uuid) FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN REVOKE ALL ON FUNCTION public.landlord_alert_for(text, uuid) FROM anon; END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN REVOKE ALL ON FUNCTION public.landlord_alert_for(text, uuid) FROM authenticated; END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN GRANT EXECUTE ON FUNCTION public.landlord_alert_for(text, uuid) TO service_role; END IF;
END $$;

-- An open app hears it as it lands. Row security still decides who hears it.
DO $$
DECLARE t text;
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    FOREACH t IN ARRAY ARRAY['rental_applications', 'tenant_portal_requests'] LOOP
      IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = t) THEN
        EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', t);
      END IF;
    END LOOP;
  END IF;
END $$;

NOTIFY pgrst, 'reload schema';
