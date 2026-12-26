-- =============================================================================
-- 0407 -- Whose phone can ring, and the app's own reminders ring too (DR-2402)
-- =============================================================================
-- 0406 rings a tenant only where they said yes to notifications, so the one who writes
-- needs to see, beside each home, whether a phone will ring or a text is needed.
--   homes_to_pick()   also says 'rings' or 'no-ring' for each home whose tenant signed in.
--                     It never says why not: a person's own choice of quiet stays theirs.
--   phones_to_ring()  with no key answers for what the app sent by itself, at every
--                     landlord, so the house clock can ring for a reminder it just sent.
-- IDEMPOTENT.
-- =============================================================================
BEGIN;
SET LOCAL check_function_bodies = off;

-- One person, on any of their joined accounts. A small proving copy without these tables says no.
CREATE OR REPLACE FUNCTION public.a_phone_rings(p_person uuid) RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF p_person IS NULL OR to_regclass('public.push_subscriptions') IS NULL OR to_regclass('public.arrival_choices') IS NULL OR to_regclass('public.person_links') IS NULL THEN RETURN false; END IF;
  RETURN coalesce((SELECT (c.rings ->> 'people')::boolean FROM arrival_choices c WHERE c.user_id = p_person), true)
     AND EXISTS (SELECT 1 FROM push_subscriptions s
                  WHERE s.disabled_at IS NULL AND s.topics @> ARRAY['message']
                    AND (s.user_id = p_person OR EXISTS (SELECT 1 FROM person_links l WHERE (l.primary_user, l.door_user) IN ((s.user_id, p_person), (p_person, s.user_id)))));
END $$;
REVOKE ALL ON FUNCTION public.a_phone_rings(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.homes_to_pick(p_instance uuid) RETURNS TABLE (tenancy_id uuid, why text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p.tenancy_id, p.why FROM public.homes_to_pick_on(p_instance, (now() AT TIME ZONE 'America/Chicago')::date) p WHERE public.may_write_to_home(p.tenancy_id)
  UNION ALL
  SELECT h.tenancy_id, CASE WHEN public.a_phone_rings(t.tenant_user_id)
           OR EXISTS (SELECT 1 FROM tenancy_household m WHERE m.tenancy_id = h.tenancy_id AND m.active AND public.a_phone_rings(m.member_user_id)) THEN 'rings' ELSE 'no-ring' END
    FROM public.rented_homes(p_instance) h JOIN rental_tenancies t ON t.id = h.tenancy_id
   WHERE h.signed_in AND public.may_write_to_home(h.tenancy_id)
$$;

CREATE OR REPLACE FUNCTION public.phones_to_ring(p_key uuid)
RETURNS TABLE (instance_id uuid, once text, side text, home_id uuid, user_ids uuid[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH said AS (
    SELECT m.id, m.instance_id, m.tenancy_id, m.sender_user_id, m.from_role FROM tenant_messages m
     WHERE CASE WHEN p_key IS NULL THEN m.sender_user_id IS NULL ELSE p_key IN (m.tenancy_id, m.instance_id) END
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
     WHERE CASE WHEN p_key IS NULL THEN m.sender_user_id IS NULL ELSE m.instance_id = p_key END AND m.sent_at > now() - CASE WHEN m.sender_user_id IS NULL THEN interval '3 hours' ELSE interval '15 minutes' END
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
REVOKE ALL ON FUNCTION public.phones_to_ring(uuid) FROM PUBLIC, anon, authenticated;
NOTIFY pgrst, 'reload schema';
COMMIT;
