-- =============================================================================
-- 0403 -- a person's phone is shown beside their email, and one person is one row (DR-2377)
-- =============================================================================
-- Darrell 2026-12-25, on the people list after his two accounts became one: "Phone number
-- should also be available in the user info.... obviously...."
-- MEASURED: three lists read a person's phone out of a phone account's own address. Once
-- an account holds a real email the phone lives in account_phones (0393), which none of
-- them read. And the account that moved in was still listed and counted as a person.
--   admin_signup_metrics()   0298's, plus phones; an account that moved in is not a person
--   list_instance_members()  0213's, plus that phone; the same
--   who_goes_first()         0396's, plus that phone, for the name lookup and the sign-ins
-- Nothing else in the three is changed. IDEMPOTENT.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.admin_signup_metrics()
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_caller     uuid := auth.uid();
  v_authorized boolean;
  v_result     jsonb;
  v_cap        int := 500;   -- newest-N detail rows; summary still counts ALL
  -- The site-health witness's own account (.github/workflows/nas-health.yml).
  v_probe      text := '15555550100@phone.poetech.us';
BEGIN
  IF v_caller IS NULL THEN
    RAISE EXCEPTION 'admin_signup_metrics: not authenticated'
      USING ERRCODE = '28000';
  END IF;

  -- Gate FIRST (SECURITY DEFINER bypasses RLS). Membership in poe-family = governor circle.
  SELECT EXISTS (
    SELECT 1
      FROM instance_members im
      JOIN instances i ON i.id = im.instance_id
     WHERE im.user_id = v_caller
       AND i.slug = 'poe-family'
  ) INTO v_authorized;

  IF NOT v_authorized THEN
    RAISE EXCEPTION 'admin_signup_metrics: not authorized (poe-family governors only)'
      USING ERRCODE = '42501';
  END IF;

  WITH accounts AS (
    SELECT
      u.id                               AS user_id,
      u.email                            AS email,
      -- Every cell this account signs in with, beside the email (DR-2377).
      (SELECT coalesce(array_agg(a.phone ORDER BY a.added_at), '{}') FROM account_phones a WHERE a.user_id = u.id) AS phones,
      u.created_at                       AS created_at,
      u.last_sign_in_at                  AS last_sign_in_at,
      pres.last_seen_at                  AS last_seen_at,
      GREATEST(u.last_sign_in_at, pres.last_seen_at) AS last_active_at,
      (u.email_confirmed_at IS NOT NULL) AS email_confirmed,
      im.display_name                    AS display_name,
      im.role                            AS role,
      im.joined_at                       AS joined_at,
      i.slug                             AS instance_slug,
      i.instance_type                    AS instance_type,
      im.spaces                          AS spaces,            -- how many spaces hold this account
      CASE
        -- OURS, FIRST: before any other test, so a probe that somehow gains a
        -- membership row can never be counted as a member of anything.
        WHEN u.email = v_probe          THEN 'our-probe'
        WHEN i.slug = 'poe-family'      THEN 'family'
        WHEN i.instance_type = 'church' THEN 'church'
        WHEN i.slug LIKE 'u-%'          THEN 'self-serve'
        WHEN i.id IS NULL               THEN 'unprovisioned'
        ELSE 'other'
      END                                AS category
    FROM auth.users u
    LEFT JOIN LATERAL (
      -- THE MEMBERSHIP THAT NAMES THE ACCOUNT: by what the space is, then by
      -- when it was joined. The family wins over everything; a person's own
      -- self-serve space never outranks a space somebody granted them.
      SELECT im2.instance_id, im2.role, im2.display_name, im2.joined_at,
             count(*) OVER () AS spaces
        FROM instance_members im2
        JOIN instances i2 ON i2.id = im2.instance_id
       WHERE im2.user_id = u.id
       ORDER BY
         CASE
           WHEN i2.slug = 'poe-family'      THEN 0
           WHEN i2.instance_type = 'church' THEN 1
           WHEN i2.slug LIKE 'u-%'          THEN 3
           ELSE 2
         END ASC,
         im2.joined_at ASC
       LIMIT 1
    ) im ON true
    LEFT JOIN instances i ON i.id = im.instance_id
    LEFT JOIN LATERAL (
      SELECT max(mp.last_seen_at) AS last_seen_at
        FROM member_presence mp
       WHERE mp.user_id = u.id
    ) pres ON true
    -- An account that became part of another is not a second person.
    WHERE NOT EXISTS (SELECT 1 FROM account_joins j WHERE j.retired = u.id AND j.undone_at IS NULL)
  ),
  -- PEOPLE, which is what every tile on that panel claims to be counting.
  people AS (
    SELECT * FROM accounts WHERE category <> 'our-probe'
  ),
  agg AS (
    SELECT
      (SELECT count(*) FROM accounts) AS total,   -- the detail cap compares to ALL rows
      jsonb_build_object(
        'total_accounts',     (SELECT count(*) FROM people),
        'self_serve_signups', (SELECT count(*) FROM people WHERE category = 'self-serve'),
        'family_members',     (SELECT count(*) FROM people WHERE category = 'family'),
        'church_members',     (SELECT count(*) FROM people WHERE category = 'church'),
        'other',              (SELECT count(*) FROM people WHERE category = 'other'),
        'unprovisioned',      (SELECT count(*) FROM people WHERE category = 'unprovisioned'),
        -- Visible, never vanished: how many of the rows below are ours.
        'our_probes',         (SELECT count(*) FROM accounts WHERE category = 'our-probe'),
        'signups_7d',         (SELECT count(*) FROM people WHERE created_at >= now() - interval '7 days'),
        'signups_30d',        (SELECT count(*) FROM people WHERE created_at >= now() - interval '30 days'),
        'active_7d',          (SELECT count(*) FROM people WHERE last_active_at >= now() - interval '7 days'),
        'returned',           (SELECT count(*) FROM people WHERE last_active_at IS NOT NULL
                                                  AND last_active_at > created_at + interval '5 minutes'),
        'never_returned',     (SELECT count(*) FROM people WHERE last_active_at IS NULL
                                                  OR last_active_at <= created_at + interval '5 minutes')
      ) AS summary
  ),
  detail AS (
    SELECT coalesce(
      jsonb_agg(to_jsonb(s) ORDER BY s.created_at DESC NULLS LAST),
      '[]'::jsonb
    ) AS signups
    FROM (
      SELECT * FROM accounts ORDER BY created_at DESC NULLS LAST LIMIT v_cap
    ) s
  )
  SELECT jsonb_build_object(
    'generated_at',      now(),
    'summary',           agg.summary,
    'signups',           detail.signups,
    'signups_shown',     least(agg.total, v_cap),
    'signups_truncated', (agg.total > v_cap)
  )
  INTO v_result
  FROM agg, detail;

  RETURN v_result;
END;
$$;

CREATE OR REPLACE FUNCTION public.list_instance_members(instance_uuid uuid)
RETURNS TABLE (
  user_id uuid, display_name text, email text, role text,
  classification text, relationship text,
  joined_at timestamptz, last_sign_in_at timestamptz, created_at timestamptz,
  phone text, email_is_phone_door boolean,
  declared_email text, declared_phone text
)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT im.user_id,
         im.display_name,
         -- A phone-door address is a sign-in identity, not a mailbox. Returned
         -- as NULL so a caller cannot accidentally state "you can email this".
         CASE WHEN u.email::text LIKE '%@phone.poetech.us' THEN NULL
              ELSE u.email::text END,
         im.role,
         im.classification,
         im.relationship,
         im.joined_at,
         u.last_sign_in_at,
         u.created_at,
         -- The account's own phone, then the sign-up metadata, then the digits
         -- carried by the phone-door address. NULL when there is none, which is
         -- a fine thing for a row to say.
         coalesce(
           nullif(btrim(coalesce(u.phone, '')), ''),
           nullif(btrim(coalesce(u.raw_user_meta_data->>'phone', '')), ''),
           CASE WHEN u.email::text LIKE '%@phone.poetech.us'
                THEN regexp_replace(split_part(u.email::text, '@', 1), '\D', '', 'g')
                ELSE NULL END,
           (SELECT a.phone FROM account_phones a WHERE a.user_id = im.user_id ORDER BY a.added_at LIMIT 1)
         ),
         (u.email::text LIKE '%@phone.poetech.us'),
         -- WHAT THEY THEMSELVES WROTE. Only from a record that belongs to THIS
         -- person in THIS instance, and only the two contact cells.
         coalesce(own.declared_email, tlc.declared_email),
         coalesce(own.declared_phone, tlc.declared_phone)
    FROM instance_members im
    LEFT JOIN auth.users u ON u.id = im.user_id
    LEFT JOIN LATERAL (
      SELECT nullif(btrim(coalesce(r.record->>'contactEmail', '')), '') AS declared_email,
             nullif(btrim(coalesce(r.record->>'contactPhone', '')), '') AS declared_phone
        FROM public.church_member_records r
       WHERE r.instance_id = im.instance_id AND r.user_id = im.user_id
       LIMIT 1
    ) own ON TRUE
    LEFT JOIN LATERAL (
      -- A colleague's onboarding packet is their own answers (phone is in the
      -- office's FLOOR_REQUIRED). Newest first so a resubmitted packet wins
      -- deterministically rather than by table order.
      SELECT nullif(btrim(coalesce(p.packet->>'preferredEmail', '')), '') AS declared_email,
             nullif(btrim(coalesce(p.packet->>'phone', '')), '')          AS declared_phone
        FROM public.tlc_onboarding_packets p
       WHERE p.instance_id = im.instance_id AND p.applicant_user_id = im.user_id
       ORDER BY p.updated_at DESC NULLS LAST, p.created_at DESC NULLS LAST
       LIMIT 1
    ) tlc ON TRUE
   WHERE im.instance_id = instance_uuid
     AND NOT EXISTS (SELECT 1 FROM account_joins j WHERE j.retired = im.user_id AND j.undone_at IS NULL)
     AND user_role_in_instance(instance_uuid) IN ('owner','admin')
   ORDER BY
     CASE im.role WHEN 'owner' THEN 0 WHEN 'admin' THEN 1 WHEN 'member' THEN 2 ELSE 3 END,
     im.display_name;
$$;

CREATE OR REPLACE FUNCTION public.who_goes_first() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE me uuid := auth.uid();
BEGIN
  IF NOT public.reads_ari() THEN RAISE EXCEPTION 'this list is for the family''s owners' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN (
    WITH seat AS (SELECT instance_id, role FROM instance_members WHERE user_id = me),
    writer AS (SELECT DISTINCT user_id FROM feedback WHERE user_id IS NOT NULL),
    who AS (SELECT w.user_id, coalesce((SELECT l.primary_user FROM person_links l WHERE l.door_user = w.user_id LIMIT 1), w.user_id) AS person FROM writer w),
    acct AS (SELECT DISTINCT p.person, a.id AS uid, u.email::text AS email, coalesce(CASE WHEN u.email LIKE '%@phone.poetech.us' THEN public.phone10(split_part(u.email, '@', 1)) END, (SELECT public.phone10(h.phone) FROM account_phones h WHERE h.user_id = a.id ORDER BY h.added_at LIMIT 1)) AS phone
               FROM (SELECT DISTINCT person FROM who) p CROSS JOIN LATERAL unnest(public.accounts_of_person(p.person)) a(id) LEFT JOIN auth.users u ON u.id = a.id),
    said AS (
      SELECT a.person, 0 AS rank, n.name FROM acct a JOIN person_names n ON n.user_id = a.uid
      UNION ALL SELECT a.person, 1, c.name FROM acct a JOIN contacts c ON c.owner_id = me AND (c.matched_user = a.uid
             OR EXISTS (SELECT 1 FROM unnest(c.phones) t WHERE public.phone10(t) = a.phone) OR EXISTS (SELECT 1 FROM unnest(c.emails) t WHERE lower(t) = lower(a.email)))
      UNION ALL SELECT a.person, 2, m.display_name FROM acct a JOIN instance_members m ON m.user_id = a.uid JOIN seat s USING (instance_id)
      UNION ALL SELECT a.person, 3, coalesce(nullif(btrim(p.preferred_name), ''), p.display_name) FROM acct a JOIN parishioners p ON p.external_user_id = a.uid OR public.phone10(p.contact_phone) = a.phone JOIN seat s USING (instance_id)
      UNION ALL SELECT a.person, 4, t.tenant_name FROM acct a JOIN rental_tenancies t ON t.tenant_user_id = a.uid OR public.phone10(t.tenant_phone) = a.phone JOIN seat s USING (instance_id)
      UNION ALL SELECT a.person, 5, h.display_name FROM acct a JOIN tenancy_household h ON h.member_user_id = a.uid JOIN seat s USING (instance_id)
      UNION ALL SELECT a.person, 6, concat_ws(' ', r.first_name, r.last_name) FROM acct a JOIN tenant_portal_requests r ON r.requested_by = a.uid JOIN seat s USING (instance_id)
      UNION ALL SELECT a.person, 7, r.applicant_name FROM acct a JOIN rental_applications r ON r.submitted_by = a.uid OR public.phone10(r.applicant_phone) = a.phone JOIN seat s USING (instance_id)
      UNION ALL SELECT a.person, 8, c.name FROM acct a JOIN work_order_crew c ON c.user_id = a.uid OR public.phone10(c.phone) = a.phone JOIN seat s USING (instance_id)
      UNION ALL SELECT a.person, 9, c.display_name FROM acct a JOIN ministry_members c ON c.user_id = a.uid JOIN seat s USING (instance_id)
      UNION ALL SELECT a.person, 10, p.display_name FROM acct a JOIN profiles p ON p.user_id = a.uid
      UNION ALL SELECT a.person, 11, f.display_name FROM acct a JOIN feedback f ON f.user_id = a.uid),
    named AS (SELECT DISTINCT ON (s.person) s.person, btrim(s.name) AS name FROM said s
               WHERE NOT EXISTS (SELECT 1 FROM acct a WHERE a.person = s.person AND NOT public.reads_as_a_name(s.name, a.email)) ORDER BY s.person, s.rank, length(s.name) DESC),
    tie AS (
      SELECT a.person, 1 AS rank, initcap(m.role) || ', ' || i.display_name AS says FROM acct a JOIN instance_members m ON m.user_id = a.uid JOIN seat s USING (instance_id) JOIN instances i ON i.id = m.instance_id
      UNION SELECT a.person, 2, 'Tenant, ' || concat_ws(' ', nullif(t.property_label, ''), nullif(t.unit_label, '')) FROM acct a JOIN rental_tenancies t ON t.tenant_user_id = a.uid OR public.phone10(t.tenant_phone) = a.phone JOIN seat s USING (instance_id) WHERE t.status = 'active'
      UNION SELECT a.person, 3, 'In a tenant''s household' FROM acct a JOIN tenancy_household h ON h.member_user_id = a.uid AND h.active JOIN seat s USING (instance_id)
      UNION SELECT a.person, 4, 'Applied for a home' FROM acct a JOIN rental_applications r ON r.submitted_by = a.uid OR public.phone10(r.applicant_phone) = a.phone JOIN seat s USING (instance_id)
      UNION SELECT a.person, 5, 'Works on our jobs' FROM acct a JOIN work_order_crew c ON c.user_id = a.uid OR public.phone10(c.phone) = a.phone JOIN seat s USING (instance_id)),
    note AS (SELECT w.person, f.*, f.triage_status = 'new' AS waits, f.which_tab = 'PoeTech request' OR coalesce(f.intake_category, 'work') IN ('fix', 'work') AS asks FROM who w JOIN feedback f ON f.user_id = w.user_id),
    sum_ AS (SELECT person, count(*) AS sent, min(submitted_at) AS since, max(submitted_at) AS latest, count(*) FILTER (WHERE waits) AS waiting, count(*) FILTER (WHERE waits AND asks) AS would_go,
                    count(*) FILTER (WHERE triage_status = 'fixed') AS done, count(*) FILTER (WHERE triage_status IN ('promoted', 'in-progress')) AS building,
                    count(*) FILTER (WHERE triage_status = 'reviewed') AS read_, count(*) FILTER (WHERE triage_status = 'declined') AS declined FROM note GROUP BY person),
    place AS (SELECT person, jsonb_agg(which_tab ORDER BY n DESC, which_tab) AS tabs FROM (SELECT person, which_tab, count(*) AS n, row_number() OVER (PARTITION BY person ORDER BY count(*) DESC, which_tab) AS k FROM note WHERE nullif(which_tab, '') IS NOT NULL GROUP BY 1, 2) q WHERE k <= 3 GROUP BY person)
    SELECT coalesce(jsonb_agg(jsonb_build_object('id', q.person, 'name', q.name, 'named', q.named, 'signs_in', q.signs_in, 'ties', q.ties, 'sent', q.sent, 'since', q.since, 'latest', q.latest, 'waiting', q.waiting, 'would_go', q.would_go,
             'done', q.done, 'building', q.building, 'read', q.read_, 'declined', q.declined, 'places', q.places, 'first', q.always OR q.chosen, 'always', q.always)
             ORDER BY q.always DESC, q.chosen DESC, q.sent DESC, q.name), '[]')
      FROM (SELECT z.*, n.name IS NOT NULL AS named, coalesce(n.name, (SELECT min(coalesce(a.phone, split_part(a.email, '@', 1))) FROM acct a WHERE a.person = z.person), 'No name yet') AS name,
                   (SELECT jsonb_agg(DISTINCT x.v) FROM acct a, LATERAL (VALUES (a.phone), (CASE WHEN a.email NOT LIKE '%.poetech.us' THEN a.email END)) x(v) WHERE a.person = z.person AND x.v IS NOT NULL) AS signs_in,
                   coalesce((SELECT jsonb_agg(t.says ORDER BY t.rank, t.says) FROM tie t WHERE t.person = z.person), '[]') AS ties, coalesce(p.tabs, '[]') AS places,
                   EXISTS (SELECT 1 FROM acct a JOIN priority_people y ON y.user_id = a.uid WHERE a.person = z.person) AS chosen,
                   EXISTS (SELECT 1 FROM acct a JOIN instance_members m ON m.user_id = a.uid JOIN instances i ON i.id = m.instance_id WHERE a.person = z.person AND i.slug = 'poe-family' AND m.role IN ('owner', 'admin')) AS always
              FROM sum_ z LEFT JOIN named n USING (person) LEFT JOIN place p USING (person)) q);
END $$;

REVOKE ALL ON FUNCTION public.admin_signup_metrics() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_signup_metrics() TO authenticated;
REVOKE ALL ON FUNCTION public.list_instance_members(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_instance_members(uuid) TO authenticated;
REVOKE ALL ON FUNCTION public.who_goes_first() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.who_goes_first() TO authenticated;
NOTIFY pgrst, 'reload schema';
