-- =============================================================================
-- 0406 -- A message rings the phone it is for (DR-2400)
-- =============================================================================
-- Darrell 2026-12-25: "send out, say, a notification for a late fee... to, say, 2
-- tenants". A message to a tenant waited in the app until they opened it.
--   phones_to_ring(key)  for the site's own sender (/api/rental-alert) and nobody else.
--     The key is a home's tenancy or the landlord's instance. The answer is every message
--     there from the last fifteen minutes (three hours for one the app sent by itself)
--     that has not rung, and exactly who may already read it, less the one who wrote it:
--       from the family, a manager or a worker  -> the tenant and their household
--       from the tenant, household or a worker  -> the owners, and managers on that home
--       to the team                             -> the ones it was written to
--     Someone who chose quiet for people writing to them, or keeps today quiet, is left out.
-- No name, no home and no word of the message is in the answer: a lock screen is public.
-- IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
-- A small proving copy may not hold push_sends or arrival_choices yet; the smoke runs the body for real.
SET LOCAL check_function_bodies = off;
CREATE OR REPLACE FUNCTION public.phones_to_ring(p_key uuid)
RETURNS TABLE (instance_id uuid, once text, side text, home_id uuid, user_ids uuid[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH said AS (
    SELECT m.id, m.instance_id, m.tenancy_id, m.sender_user_id, m.from_role FROM tenant_messages m
     WHERE (m.tenancy_id = p_key OR m.instance_id = p_key)
       AND m.sent_at > now() - CASE WHEN m.sender_user_id IS NULL THEN interval '3 hours' ELSE interval '15 minutes' END
  ), hears AS (
    SELECT s.id, 'home:' || s.id AS once, s.instance_id, 'tenant' AS side, s.tenancy_id, s.sender_user_id, w.person
      FROM said s CROSS JOIN LATERAL (
        SELECT t.tenant_user_id AS person FROM rental_tenancies t WHERE t.id = s.tenancy_id AND t.status = 'active'
        UNION SELECT h.member_user_id FROM tenancy_household h WHERE h.tenancy_id = s.tenancy_id AND h.active
      ) w WHERE s.from_role NOT IN ('tenant', 'household')
    UNION ALL
    SELECT s.id, 'home:' || s.id, s.instance_id, 'office', s.tenancy_id, s.sender_user_id, w.person
      FROM said s CROSS JOIN LATERAL (
        SELECT m.user_id AS person FROM instance_members m WHERE m.instance_id = s.instance_id AND m.role IN ('owner', 'admin')
        UNION
        SELECT dc.grantee_user_id FROM rental_tenancies t
          JOIN delegated_capabilities dc ON dc.instance_id = t.instance_id AND dc.capability = 'message.tenant' AND dc.setting = 'allow'
           AND dc.role_label = 'manager' AND dc.scope_ref IN (t.rental_ref, '*')
          LEFT JOIN rentals r ON r.instance_id = t.instance_id AND t.rental_ref IN (r.slug, r.id::text)
         WHERE t.id = s.tenancy_id
           AND NOT (dc.scope_ref = '*' AND r.id IS NOT NULL AND public.rental_is_own_home(r.status, r.property_type))
           AND (r.id IS NULL OR public.manager_home_open(t.instance_id, dc.grantee_user_id, r.id))
      ) w WHERE s.from_role IN ('tenant', 'household', 'worker')
    UNION ALL
    SELECT m.id, 'team:' || m.id, m.instance_id, 'team', NULL, m.sender_user_id, w.person
      FROM property_team_messages m CROSS JOIN LATERAL (
        SELECT unnest(m.to_users) AS person WHERE m.audience = 'some'
        UNION SELECT x.user_id FROM instance_members x WHERE m.audience <> 'some' AND x.instance_id = m.instance_id AND x.role IN ('owner', 'admin')
        UNION SELECT i.claimed_by FROM property_access_invites i
               WHERE m.audience <> 'some' AND i.instance_id = m.instance_id AND NOT i.revoked
                 AND (i.role_label = 'manager' OR (m.audience = 'team' AND i.role_label = 'field_worker'))
      ) w
     WHERE m.instance_id = p_key AND m.sent_at > now() - CASE WHEN m.sender_user_id IS NULL THEN interval '3 hours' ELSE interval '15 minutes' END
  )
  SELECT h.instance_id, h.once || ':' || h.side, h.side, h.tenancy_id, array_agg(DISTINCT h.person)
    FROM hears h LEFT JOIN arrival_choices c ON c.user_id = h.person
   WHERE h.person IS NOT NULL AND h.person IS DISTINCT FROM h.sender_user_id
     AND coalesce((c.rings ->> 'people')::boolean, true)
     AND NOT extract(dow FROM now() AT TIME ZONE 'America/Chicago')::int = ANY (coalesce(c.quiet_days, '{}'))
     AND NOT EXISTS (SELECT 1 FROM push_sends p WHERE p.instance_id = h.instance_id AND p.dedupe_key = h.once || ':' || h.side)
   GROUP BY h.instance_id, h.once, h.side, h.tenancy_id
   LIMIT 60
$$;
REVOKE ALL ON FUNCTION public.phones_to_ring(uuid) FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN REVOKE ALL ON FUNCTION public.phones_to_ring(uuid) FROM anon; END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN REVOKE ALL ON FUNCTION public.phones_to_ring(uuid) FROM authenticated; END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN GRANT EXECUTE ON FUNCTION public.phones_to_ring(uuid) TO service_role; END IF;
END $$;
NOTIFY pgrst, 'reload schema';
COMMIT;
