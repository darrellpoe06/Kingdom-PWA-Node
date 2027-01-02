-- =============================================================================
-- 0516 -- Who hears what is written at a home, said on the page (DR-2701)
-- =============================================================================
-- Darrell 2027-01-02: a tenant wrote, and "why didn't we get a message... to everyone
-- that's in management?" And: "type it inside of the space... if it changes, it should
-- change it."
--   home_hears(home, side)   the ONE answer to who a message at a home is for. The bell
--                            asks it, and the page asks it, so they cannot disagree.
--   phones_to_ring(key)      as before, and the house clock now also rings for a message a
--                            person wrote that has not rung (their phone may have closed
--                            first, or every address failed).
--   who_hears_here(home)     for the page: to the office, each person by name and whether
--                            a phone will ring, never why not; to the tenant, only that the
--                            office hears, and whether their own phone will ring.
-- A manager an owner keeps from the inbox is not rung for what they cannot open.
-- IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
SET LOCAL check_function_bodies = off;

-- What a phone's address answered the last time it failed: a number, nothing about the person.
DO $$ BEGIN
  IF to_regclass('public.push_subscriptions') IS NOT NULL THEN ALTER TABLE public.push_subscriptions ADD COLUMN IF NOT EXISTS last_failure_status integer; END IF;
END $$;

CREATE OR REPLACE FUNCTION public.home_hears(p_tenancy uuid, p_side text) RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT w.person FROM (
    SELECT t.tenant_user_id AS person FROM rental_tenancies t WHERE p_side = 'tenant' AND t.id = p_tenancy AND t.status = 'active'
    UNION SELECT h.member_user_id FROM tenancy_household h WHERE p_side = 'tenant' AND h.tenancy_id = p_tenancy AND h.active
    UNION SELECT m.user_id FROM rental_tenancies t JOIN instance_members m ON m.instance_id = t.instance_id AND m.role IN ('owner', 'admin')
           WHERE p_side = 'office' AND t.id = p_tenancy
    UNION SELECT dc.grantee_user_id FROM rental_tenancies t
      JOIN delegated_capabilities dc ON dc.instance_id = t.instance_id AND dc.capability = 'message.tenant' AND dc.setting = 'allow'
       AND dc.role_label = 'manager' AND dc.scope_ref IN (t.rental_ref, '*')
      LEFT JOIN rentals r ON r.instance_id = t.instance_id AND t.rental_ref IN (r.slug, r.id::text)
     WHERE p_side = 'office' AND t.id = p_tenancy
       AND NOT (dc.scope_ref = '*' AND r.id IS NOT NULL AND public.rental_is_own_home(r.status, r.property_type))
       AND (r.id IS NULL OR public.manager_home_open(t.instance_id, dc.grantee_user_id, r.id))
       AND coalesce((SELECT CASE a.how WHEN 'all' THEN true WHEN 'none' THEN false WHEN 'from' THEN now() >= a.see_from ELSE now() >= a.see_from AND now() < a.see_until END
                       FROM property_inbox_access a WHERE a.instance_id = t.instance_id AND a.person = ANY (accounts_of_person(dc.grantee_user_id))
                      ORDER BY a.set_at DESC LIMIT 1), true)
  ) w WHERE w.person IS NOT NULL
$$;
REVOKE ALL ON FUNCTION public.home_hears(uuid, text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.phones_to_ring(p_key uuid)
RETURNS TABLE (instance_id uuid, once text, side text, home_id uuid, user_ids uuid[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH said AS (
    SELECT m.id, m.instance_id, m.tenancy_id, m.sender_user_id, m.from_role FROM tenant_messages m
     WHERE (p_key IS NULL OR p_key IN (m.tenancy_id, m.instance_id))
       AND m.sent_at > now() - CASE WHEN p_key IS NULL OR m.sender_user_id IS NULL THEN interval '3 hours' ELSE interval '15 minutes' END
  ), hears AS (
    SELECT s.id, 'home:' || s.id AS once, s.instance_id, 'tenant' AS side, s.tenancy_id, s.sender_user_id, w.person
      FROM said s CROSS JOIN LATERAL public.home_hears(s.tenancy_id, 'tenant') w(person) WHERE s.from_role NOT IN ('tenant', 'household')
    UNION ALL
    SELECT s.id, 'home:' || s.id, s.instance_id, 'office', s.tenancy_id, s.sender_user_id, w.person
      FROM said s CROSS JOIN LATERAL public.home_hears(s.tenancy_id, 'office') w(person) WHERE s.from_role IN ('tenant', 'household', 'worker')
    UNION ALL
    SELECT m.id, 'team:' || m.id, m.instance_id, 'team', NULL, m.sender_user_id, w.person
      FROM property_team_messages m CROSS JOIN LATERAL (
        SELECT unnest(m.to_users) AS person WHERE m.audience = 'some'
        UNION SELECT x.user_id FROM instance_members x WHERE m.audience <> 'some' AND x.instance_id = m.instance_id AND x.role IN ('owner', 'admin')
        UNION SELECT i.claimed_by FROM property_access_invites i
               WHERE m.audience <> 'some' AND i.instance_id = m.instance_id AND NOT i.revoked
                 AND (i.role_label = 'manager' OR (m.audience = 'team' AND i.role_label = 'field_worker'))
      ) w
     WHERE (p_key IS NULL OR m.instance_id = p_key)
       AND m.sent_at > now() - CASE WHEN p_key IS NULL OR m.sender_user_id IS NULL THEN interval '3 hours' ELSE interval '15 minutes' END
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
GRANT EXECUTE ON FUNCTION public.phones_to_ring(uuid) TO service_role;

/* One line for each person, however many accounts they have. 'to': who it goes to. */
CREATE OR REPLACE FUNCTION public.who_hears_here(p_tenancy uuid) RETURNS TABLE (side text, name text, rings boolean, me boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH t AS (SELECT * FROM rental_tenancies x WHERE x.id = p_tenancy),
  who AS (SELECT public.may_write_to_home(p_tenancy) AS ours, public.user_is_tenant(p_tenancy) OR public.user_is_tenancy_household(p_tenancy) AS theirs, public.accounts_of_person(auth.uid()) AS my),
  p AS (
    SELECT s.side, w.person, (SELECT min(a::text) FROM unnest(public.accounts_of_person(w.person)) a) AS one
      FROM (VALUES ('tenant'), ('office')) s(side) CROSS JOIN LATERAL public.home_hears(p_tenancy, s.side) w(person)
  ), each AS (
    SELECT p.side, p.one, bool_or(public.a_phone_rings(p.person)) AS rings, bool_or(p.person = ANY (who.my)) AS me,
           max(CASE WHEN p.side = 'office' THEN public.name_on_the_team(t.instance_id, p.person) WHEN p.person = t.tenant_user_id THEN t.tenant_name END) AS name
      FROM p CROSS JOIN t CROSS JOIN who GROUP BY p.side, p.one
  )
  SELECT e.side, CASE WHEN who.ours THEN coalesce(e.name, CASE e.side WHEN 'tenant' THEN 'Somebody in their household' ELSE 'An owner' END) END, e.rings, e.me
    FROM each e CROSS JOIN who WHERE who.ours OR (who.theirs AND e.me)
  ORDER BY 1, e.me DESC, 2
$$;
REVOKE ALL ON FUNCTION public.who_hears_here(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.who_hears_here(uuid) TO authenticated;
COMMIT;
NOTIFY pgrst, 'reload schema';
