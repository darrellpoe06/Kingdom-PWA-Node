-- =============================================================================
-- 0396 -- who each person is, what they asked, and what came of it (DR-2386)
-- =============================================================================
-- Darrell 2026-12-25, on "Choose who goes first": "Context and evidence?!!!! This didn't
-- tell me any details". The list gave a phone number and a count. Now, for each person:
--   who_goes_first()          a name, how you know them, one row for a person with two
--                             accounts, what came of their notes, the latest one
--   person_notes(user, n)     their notes in their own words, newest first
--   name_person(user, name)   an owner writes the name when nobody has
-- A note's words and a person's ties are shown only from spaces the reader belongs to, and
-- a private note only to that space's owner or admin. A name from Contacts is read from the
-- reader's own. Only the family's owners and admins ask at all. IDEMPOTENT. Adds only.
-- =============================================================================
CREATE TABLE IF NOT EXISTS person_names (
  user_id  uuid PRIMARY KEY,
  name     text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 80),
  set_by   uuid,
  set_at   timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE person_names ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON person_names FROM anon, authenticated;

-- Every account of the same person, this one first in its own row.
CREATE OR REPLACE FUNCTION public.accounts_of_person(p_user uuid) RETURNS uuid[]
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT array_agg(DISTINCT x) FROM (
    WITH home AS (SELECT coalesce((SELECT primary_user FROM person_links WHERE door_user = p_user LIMIT 1), p_user) AS id)
    SELECT id AS x FROM home UNION SELECT p_user UNION SELECT l.door_user FROM person_links l JOIN home h ON l.primary_user = h.id) q
$$;
REVOKE ALL ON FUNCTION public.accounts_of_person(uuid) FROM PUBLIC, anon, authenticated;

-- A name a person would answer to: not a number, not an address, not the front of one.
CREATE OR REPLACE FUNCTION public.reads_as_a_name(p text, p_email text) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT coalesce(btrim(p) <> '' AND p !~ '@' AND p ~ '[[:alpha:]]' AND p !~ '[0-9]{4}' AND lower(btrim(p)) <> 'somebody'
              AND lower(btrim(p)) <> lower(split_part(coalesce(p_email, ''), '@', 1)), false)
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
    acct AS (SELECT DISTINCT p.person, a.id AS uid, u.email::text AS email, CASE WHEN u.email LIKE '%@phone.poetech.us' THEN public.phone10(split_part(u.email, '@', 1)) END AS phone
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
                   (SELECT jsonb_agg(DISTINCT coalesce(a.phone, a.email)) FILTER (WHERE a.email IS NOT NULL) FROM acct a WHERE a.person = z.person) AS signs_in,
                   coalesce((SELECT jsonb_agg(t.says ORDER BY t.rank, t.says) FROM tie t WHERE t.person = z.person), '[]') AS ties, coalesce(p.tabs, '[]') AS places,
                   EXISTS (SELECT 1 FROM acct a JOIN priority_people y ON y.user_id = a.uid WHERE a.person = z.person) AS chosen,
                   EXISTS (SELECT 1 FROM acct a JOIN instance_members m ON m.user_id = a.uid JOIN instances i ON i.id = m.instance_id WHERE a.person = z.person AND i.slug = 'poe-family' AND m.role IN ('owner', 'admin')) AS always
              FROM sum_ z LEFT JOIN named n USING (person) LEFT JOIN place p USING (person)) q);
END $$;

CREATE OR REPLACE FUNCTION public.person_notes(p_user uuid, p_from int DEFAULT 0) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.reads_ari() THEN RAISE EXCEPTION 'this list is for the family''s owners' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN (SELECT coalesce(jsonb_agg(x.j ORDER BY x.at DESC, x.id), '[]') FROM (
    SELECT f.id, f.submitted_at AS at, jsonb_build_object('id', f.id, 'at', f.submitted_at, 'kind', 'note', 'next', false, 'where', concat_ws(', ', nullif(f.which_tab, ''), CASE WHEN r.role IS NOT NULL THEN i.display_name END),
             'broken', coalesce(f.intake_category, 'work') = 'fix', 'status', f.triage_status, 'mine', coalesce(r.role IN ('owner', 'admin'), false), 'tags', '[]'::jsonb,
             'words', CASE WHEN r.role IN ('owner', 'admin') OR (r.role IS NOT NULL AND NOT coalesce(f.is_confidential, false)) THEN left(f.feedback_text, 4000) END,
             'came_of_it', CASE WHEN r.role IN ('owner', 'admin') THEN nullif(btrim(coalesce(nullif(f.outcome_note, ''), f.triage_notes, '')), '') END, 'came_at', f.outcome_at, 'pictures', coalesce(f.screenshot_count, 0)) AS j
      FROM feedback f LEFT JOIN instances i ON i.id = f.instance_id CROSS JOIN LATERAL (SELECT public.user_role_in_instance(f.instance_id) AS role) r
     WHERE f.user_id = ANY (public.accounts_of_person(p_user)) ORDER BY f.submitted_at DESC, f.id OFFSET greatest(p_from, 0) LIMIT 10) x);
END $$;

CREATE OR REPLACE FUNCTION public.name_person(p_user uuid, p_name text) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.reads_ari() THEN RAISE EXCEPTION 'only the family''s owners name people here' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF NOT public.reads_as_a_name(p_name, NULL) OR length(btrim(p_name)) > 80 THEN RAISE EXCEPTION 'Write a name, not a number.' USING ERRCODE = '22023'; END IF;
  IF NOT EXISTS (SELECT 1 FROM feedback WHERE user_id = ANY (public.accounts_of_person(p_user))) THEN RAISE EXCEPTION 'nobody by that account has written' USING ERRCODE = '22023'; END IF;
  INSERT INTO person_names (user_id, name, set_by) VALUES (p_user, btrim(p_name), auth.uid())
    ON CONFLICT (user_id) DO UPDATE SET name = excluded.name, set_by = excluded.set_by, set_at = now();
  RETURN btrim(p_name);
END $$;

-- Putting a person first puts every account of theirs first.
CREATE OR REPLACE FUNCTION public.put_first(p_user uuid, p_first boolean) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE all_ uuid[] := public.accounts_of_person(p_user);
BEGIN
  IF NOT public.reads_ari() THEN RAISE EXCEPTION 'only the family''s owners choose who goes first' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_first THEN
    INSERT INTO priority_people (user_id, added_by) SELECT u, auth.uid() FROM unnest(all_) u WHERE EXISTS (SELECT 1 FROM feedback WHERE user_id = ANY (all_)) ON CONFLICT DO NOTHING;
  ELSE
    DELETE FROM priority_people WHERE user_id = ANY (all_);
  END IF;
  PERFORM public.find_workflow_gaps();
  RETURN EXISTS (SELECT 1 FROM priority_people WHERE user_id = ANY (all_));
END $$;
REVOKE ALL ON FUNCTION public.who_goes_first() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.put_first(uuid, boolean) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.person_notes(uuid, int) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.name_person(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.who_goes_first(), public.put_first(uuid, boolean), public.person_notes(uuid, int), public.name_person(uuid, text) TO authenticated;
NOTIFY pgrst, 'reload schema';
