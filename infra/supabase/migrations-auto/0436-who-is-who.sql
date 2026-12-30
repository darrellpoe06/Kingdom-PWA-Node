-- 0436: who somebody is, from every record we keep of them, app by app, and whether it is connected (DR-2501).
--
--   An account was a name and a "No space yet" beside it, while a home, an application, a job or the church roll held the same cell or
--   email. This reads them side by side. It lets nobody in and changes nothing. A reader sees only the spaces they own or run, so no
--   app's records are told to another app's people. What somebody asked TLC about their care is not here for anyone.
BEGIN;
SET LOCAL check_function_bodies = off;
CREATE OR REPLACE FUNCTION public.who_is_who(p_instance uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  WITH mine AS (
    SELECT i.id, i.display_name, i.slug FROM instances i
     WHERE (p_instance IS NULL OR i.id = p_instance) AND i.slug NOT LIKE 'u-%' AND coalesce(user_role_in_instance(i.id), '') IN ('owner', 'admin')),
  person AS (SELECT u.id AS acct, coalesce((SELECT l.primary_user FROM person_links l WHERE l.door_user = u.id LIMIT 1), u.id) AS who, u.email FROM auth.users u WHERE u.email NOT LIKE '%@joined.poetech.us'),
  ways AS (
    SELECT p.who, CASE WHEN p.email NOT LIKE '%@phone.poetech.us' THEN lower(p.email) END AS mail, CASE WHEN p.email LIKE '%@phone.poetech.us' THEN phone10(split_part(p.email, '@', 1)) END AS ph FROM person p
    UNION SELECT p.who, NULL, phone10(a.phone) FROM account_phones a JOIN person p ON p.acct = a.user_id
    UNION SELECT p.who, lower(e.email), NULL FROM account_emails e JOIN person p ON p.acct = e.user_id),
  -- Each record: which space, what it makes them, the name on it, where, its cell and email, and the account it is tied to.
  rec AS (
    SELECT t.instance_id, 'tenant' AS kind, t.tenant_name AS name, concat_ws(' ', t.property_label, t.unit_label) AS place, phone10(t.tenant_phone) AS ph, lower(nullif(btrim(t.tenant_email), '')) AS mail, t.tenant_user_id AS acct, t.created_at AS at
      FROM rental_tenancies t WHERE t.status IN ('active', 'pending') AND btrim(coalesce(t.tenant_name, '')) <> ''
    UNION ALL SELECT a.instance_id, 'applicant', a.applicant_name, concat_ws(', ', r.display_name, a.status), phone10(a.applicant_phone), lower(nullif(btrim(a.applicant_email), '')), a.submitted_by, a.created_at
      FROM rental_applications a LEFT JOIN rentals r ON r.id = a.rental_id WHERE a.status <> 'withdrawn'
    UNION ALL SELECT q.instance_id, 'tenant form', concat_ws(' ', q.first_name, q.last_name), concat_ws(', ', r.display_name, q.status), phone10(q.phone), lower(nullif(btrim(q.email), '')), q.requested_by, q.created_at
      FROM tenant_portal_requests q LEFT JOIN rentals r ON r.id = q.rental_id
    UNION ALL SELECT h.instance_id, 'household', h.display_name, concat_ws(' ', t.property_label, t.unit_label), NULL, NULL, h.member_user_id, h.created_at
      FROM tenancy_household h JOIN rental_tenancies t ON t.id = h.tenancy_id WHERE h.active
    UNION ALL SELECT s.instance_id, 'guest', s.guest_name, concat_ws(', ', r.display_name, s.status), phone10(s.guest_phone), lower(nullif(btrim(s.guest_email), '')), s.requested_by, s.created_at
      FROM door_stays s LEFT JOIN rentals r ON r.id = s.rental_id WHERE s.guest_name IS NOT NULL
    UNION ALL SELECT c.instance_id, 'worker', c.name, c.role, phone10(c.phone), lower(nullif(btrim(c.email), '')), (SELECT i.claimed_by FROM property_access_invites i WHERE i.instance_id = c.instance_id AND NOT i.revoked AND i.role_label IN ('field_worker', 'manager')
             AND i.claimed_by IS NOT NULL AND (lower(i.email) = lower(btrim(c.email)) OR phone10(coalesce(i.invited_phone, split_part(i.email, '@', 1))) = phone10(c.phone)) LIMIT 1), c.created_at
      FROM contractors_1099 c WHERE coalesce(c.direction, '') NOT IN ('inbound', 'receive', 'received', 'in', 'incoming')
    UNION ALL SELECT w.instance_id, 'on a job', w.name, w.part, phone10(w.phone), NULL, w.user_id, w.added_at FROM work_order_crew w WHERE w.ended_at IS NULL
    UNION ALL SELECT i.instance_id, 'invited ' || i.role_label, i.display_name, i.scope_ref, phone10(coalesce(i.invited_phone, CASE WHEN i.email LIKE '%@phone.poetech.us' THEN split_part(i.email, '@', 1) END)),
             lower(coalesce(CASE WHEN i.email NOT LIKE '%@phone.poetech.us' THEN i.email END, i.other_email)), i.claimed_by, i.created_at FROM property_access_invites i WHERE NOT i.revoked AND i.role_label IN ('manager', 'field_worker')
    UNION ALL SELECT p.instance_id, 'church roll', p.display_name, p.membership_status, phone10(p.contact_phone), lower(nullif(btrim(p.contact_email), '')), p.external_user_id, p.created_at FROM parishioners p
    UNION ALL SELECT l.instance_id, 'church leader', NULL, l.role, NULL, lower(l.email), NULL, l.created_at FROM church_leaders l
    UNION ALL SELECT b.instance_id, 'bus ministry', b.display_name, b.driver_role, phone10(b.phone), lower(nullif(btrim(b.email), '')), b.user_id, b.created_at FROM bus_drivers b WHERE b.active
    UNION ALL SELECT v.instance_id, 'building request', v.requester_name, v.event_title, phone10(v.requester_phone), lower(nullif(btrim(v.requester_email), '')), v.requester_user, v.created_at FROM venue_bookings v
    UNION ALL SELECT n.instance_id, 'conference', n.name, n.conference_name, phone10(n.phone), lower(nullif(btrim(n.email), '')), n.linked_user_id, n.created_at FROM conference_public_registrations n
    UNION ALL SELECT o.instance_id, 'customer', o.customer_name, o.product_type, phone10(o.contact_value), CASE WHEN o.contact_value LIKE '%@%.%' THEN lower(btrim(o.contact_value)) END, o.customer_user_id, o.created_at FROM custom_orders o
    UNION ALL SELECT s.instance_id, 'class', s.student_name, s.session_slug, phone10(s.contact_value), CASE WHEN s.contact_value LIKE '%@%.%' THEN lower(btrim(s.contact_value)) END, s.customer_user_id, s.created_at FROM class_signups s
    UNION ALL SELECT g.instance_id, 'invited colleague', NULL, NULL, NULL, lower(g.email), NULL, g.created_at FROM tlc_onboarding_invites g WHERE g.revoked_at IS NULL),
  hit AS (
    SELECT DISTINCT w.who, r.instance_id, r.kind, r.name, r.place, r.at,
           -- Connected: the record is tied to one of their accounts, or they hold a seat in that space where the seat is what the record gives.
           coalesce(r.acct = ANY (accounts_of_person(w.who)), false) OR (r.kind IN ('church roll', 'church leader', 'invited colleague') AND EXISTS (SELECT 1 FROM instance_members m WHERE m.instance_id = r.instance_id AND m.user_id = ANY (accounts_of_person(w.who)))) AS tied
      FROM rec r JOIN mine ON mine.id = r.instance_id JOIN ways w ON w.ph = r.ph OR w.mail = r.mail OR w.who = r.acct)
  SELECT coalesce(jsonb_object_agg(z.who, z.recs), '{}') FROM (
    SELECT h.who, jsonb_agg(jsonb_build_object('app', m.display_name, 'slug', m.slug, 'kind', h.kind, 'name', h.name, 'where', nullif(h.place, ''), 'tied', h.tied, 'at', h.at, 'person', name_they_gave(h.who)) ORDER BY h.tied, h.at DESC) AS recs
      FROM hit h JOIN mine m ON m.id = h.instance_id GROUP BY h.who) z
$$;
REVOKE ALL ON FUNCTION public.who_is_who(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.who_is_who(uuid) TO authenticated;
COMMIT;
NOTIFY pgrst, 'reload schema';
