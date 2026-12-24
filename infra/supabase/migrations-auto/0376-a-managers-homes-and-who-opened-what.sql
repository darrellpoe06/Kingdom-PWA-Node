-- =============================================================================
-- 0376 -- a manager's homes, the reason a home is open to them, and who opened
--         which home's records and why (DR-2315)
-- =============================================================================
-- Darrell, 2026-12-24: "give, say, the 3 advertised spaces right now, to
-- management... all the other spaces to management. When we have an issue, we
-- wanted them to be able to be into those records... But if they don't have an
-- issue, what's the point? Or when they want to take payment or payment is
-- coming up... we want to be able to know when people are going to records and
-- why... we want to see all of this in the logs."
--
-- WHAT STOOD. A manager's check marks (0075, 0151, 0357) say what they may do.
-- Homes could be given one invitation at a time, or every home at once, always
-- open. Changes were logged (0262); looking was not, except papers (0360), and a
-- manager opening a paper was refused that record.
--
--   1. manager_homes: how one manager's homes open. No row: exactly as today.
--      'every'  = every home, always.
--      'reason' = the advertised homes, and any the owner picks, always; each
--                 other home while there is a reason: an open job, a tenant's
--                 message in the last 3 days, rent coming up or not in, or a
--                 reason the manager writes, good for one day.
--   2. The two functions every read and write of a manager already passes through
--      ask it. Nothing a person could not do before is given by this file.
--   3. home_openings: who opened which home's records, when, and why. Written by
--      one function. The family reads all of it; a person reads their own.
--   4. A manager's reading of a paper is recorded, as a tenant's is.
--
-- Our own home is never a manager's, on any road. Messages to tenants are not
-- records: a manager writes to every tenant as before (0375).
-- IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
CREATE TABLE IF NOT EXISTS public.manager_homes (
  instance_id  uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  person       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  how          text NOT NULL CHECK (how IN ('every', 'reason')),
  always_homes uuid[] NOT NULL DEFAULT '{}',
  set_by       uuid,
  set_at       timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (instance_id, person)
);
CREATE TABLE IF NOT EXISTS public.home_openings (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  rental_id   uuid NOT NULL REFERENCES public.rentals(id) ON DELETE CASCADE,
  person      uuid NOT NULL,
  seat        text NOT NULL CHECK (seat IN ('manager', 'worker')),
  reason      text NOT NULL CHECK (reason IN ('every', 'always', 'advertised', 'job', 'message', 'rent', 'said')),
  said        text CHECK (said IS NULL OR length(said) <= 300),
  at          timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX IF NOT EXISTS home_openings_instance_idx ON public.home_openings(instance_id, at DESC);
CREATE INDEX IF NOT EXISTS home_openings_person_idx ON public.home_openings(person, rental_id, at DESC);
COMMENT ON TABLE public.home_openings IS
  'DR-2315: one row when a manager or worker opens a home''s records, and why it was open. Written only by open_home(); nobody edits or deletes one.';
REVOKE ALL ON public.manager_homes, public.home_openings FROM anon, authenticated;
GRANT SELECT ON public.manager_homes, public.home_openings TO authenticated;
ALTER TABLE public.manager_homes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.home_openings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS manager_homes_read ON public.manager_homes;
CREATE POLICY manager_homes_read ON public.manager_homes FOR SELECT TO authenticated
  USING (person = auth.uid() OR coalesce(user_role_in_instance(instance_id), '') IN ('owner', 'admin'));
DROP POLICY IF EXISTS home_openings_read ON public.home_openings;
CREATE POLICY home_openings_read ON public.home_openings FOR SELECT TO authenticated
  USING (person = auth.uid() OR coalesce(user_role_in_instance(instance_id), '') IN ('owner', 'admin'));

-- Why a home is open today. NULL: there is no reason.
CREATE OR REPLACE FUNCTION public.home_reason(p_person uuid, p_rental uuid, p_today date DEFAULT NULL)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH r AS (SELECT * FROM rentals WHERE id = p_rental),
       d AS (SELECT coalesce(p_today, (now() AT TIME ZONE 'America/Chicago')::date) AS today),
       m AS (SELECT today, date_trunc('month', today)::date AS first, (date_trunc('month', today) + interval '1 month')::date AS next_first FROM d),
       t AS (SELECT t.* FROM rental_tenancies t, r WHERE t.instance_id = r.instance_id AND t.rental_ref IN (r.slug, r.id::text) AND t.status = 'active')
  SELECT CASE
    WHEN EXISTS (SELECT 1 FROM manager_homes h, r WHERE h.instance_id = r.instance_id AND h.person = p_person AND r.id = ANY (h.always_homes)) THEN 'always'
    WHEN EXISTS (SELECT 1 FROM r WHERE r.listed_at IS NOT NULL) AND NOT EXISTS (SELECT 1 FROM t) THEN 'advertised'
    WHEN EXISTS (SELECT 1 FROM tenant_maintenance_requests q WHERE q.status NOT IN ('resolved', 'declined', 'cancelled')
                  AND (q.rental_id = p_rental OR (q.rental_id IS NULL AND q.tenancy_id IN (SELECT id FROM t)))) THEN 'job'
    WHEN EXISTS (SELECT 1 FROM tenant_messages g WHERE g.tenancy_id IN (SELECT id FROM t) AND g.from_role IN ('tenant', 'household')
                  AND g.sent_at > now() - interval '3 days') THEN 'message'
    -- Coming up: from five days before the first. Not in: this month has no payment
    -- written down, or part of one is still owed, or one waits to be confirmed.
    WHEN EXISTS (
      SELECT 1 FROM t, m WHERE coalesce(t.monthly_rent, 0) > 0 AND (
        (m.next_first - m.today <= 5 AND NOT EXISTS (SELECT 1 FROM rent_records x WHERE x.tenancy_id = t.id AND x.status = 'confirmed' AND x.for_period = to_char(m.next_first, 'YYYY-MM')))
        OR (coalesce(t.tenant_from::date, t.lease_start, m.first) <= m.first
            AND NOT EXISTS (SELECT 1 FROM rent_records x WHERE x.tenancy_id = t.id AND x.status = 'confirmed'
                             AND (x.for_period = to_char(m.first, 'YYYY-MM') OR coalesce(x.paid_on, x.reported_at::date) >= m.first - 16)))
        OR EXISTS (SELECT 1 FROM rent_records x WHERE x.tenancy_id = t.id AND x.status = 'reported')
        OR coalesce((SELECT x.remaining_after FROM rent_records x WHERE x.tenancy_id = t.id AND x.status IN ('reported', 'confirmed') ORDER BY x.reported_at DESC LIMIT 1), 0) > 0
      )) THEN 'rent'
    WHEN EXISTS (SELECT 1 FROM home_openings o WHERE o.person = p_person AND o.rental_id = p_rental AND o.reason = 'said' AND o.at > now() - interval '1 day') THEN 'said'
  END
$$;
REVOKE ALL ON FUNCTION public.home_reason(uuid, uuid, date) FROM PUBLIC, anon, authenticated;

-- Is this home open to this manager now? Without a rule, as it always was.
CREATE OR REPLACE FUNCTION public.manager_home_open(p_instance uuid, p_person uuid, p_rental uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE coalesce((SELECT how FROM manager_homes WHERE instance_id = p_instance AND person = p_person), 'every')
           WHEN 'every' THEN true ELSE public.home_reason(p_person, p_rental) IS NOT NULL END
$$;
REVOKE ALL ON FUNCTION public.manager_home_open(uuid, uuid, uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.user_delegated_can(p_tenancy uuid, p_capability text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM rental_tenancies t
      JOIN delegated_capabilities dc
        ON dc.instance_id = t.instance_id AND dc.grantee_user_id = auth.uid()
       AND dc.capability = p_capability AND dc.setting = 'allow'
       AND (dc.scope_ref = t.rental_ref OR dc.scope_ref = '*')
      LEFT JOIN rentals r ON r.instance_id = t.instance_id AND t.rental_ref IN (r.slug, r.id::text)
     WHERE t.id = p_tenancy
       AND NOT (dc.scope_ref = '*' AND r.id IS NOT NULL AND public.rental_is_own_home(r.status, r.property_type))
       AND (dc.role_label IS DISTINCT FROM 'manager' OR r.id IS NULL OR public.manager_home_open(t.instance_id, dc.grantee_user_id, r.id)))
$$;

CREATE OR REPLACE FUNCTION public.user_delegated_can_rental(p_rental uuid, p_capability text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM rentals r
      JOIN delegated_capabilities dc
        ON dc.instance_id = r.instance_id AND dc.grantee_user_id = auth.uid()
       AND dc.capability = p_capability AND dc.setting = 'allow'
       AND (dc.scope_ref = r.slug OR (dc.scope_ref = '*' AND NOT public.rental_is_own_home(r.status, r.property_type)))
     WHERE r.id = p_rental
       AND (dc.role_label IS DISTINCT FROM 'manager' OR public.manager_home_open(r.instance_id, dc.grantee_user_id, r.id)))
$$;

-- The owner says how one manager's homes open. Their check marks stay as they are
-- and reach every rental, through one invitation the owner can take away.
CREATE OR REPLACE FUNCTION public.set_manager_homes(p_instance uuid, p_person uuid, p_how text, p_always uuid[] DEFAULT '{}')
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE one record; caps text[]; inv uuid; mine uuid[];
BEGIN
  IF coalesce(user_role_in_instance(p_instance), '') NOT IN ('owner', 'admin') THEN
    RAISE EXCEPTION 'only the owner gives homes to a manager' USING ERRCODE = 'insufficient_privilege';
  END IF;
  SELECT * INTO one FROM property_access_invites
   WHERE instance_id = p_instance AND claimed_by = p_person AND role_label = 'manager' AND NOT revoked ORDER BY created_at LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'that person is not a manager who has signed in' USING ERRCODE = 'check_violation'; END IF;
  SELECT coalesce(array_agg(DISTINCT c), ARRAY[]::text[]) INTO caps
    FROM property_access_invites i, unnest(i.capabilities) c
   WHERE i.instance_id = p_instance AND i.claimed_by = p_person AND i.role_label = 'manager' AND NOT i.revoked;
  SELECT coalesce(array_agg(r.id), ARRAY[]::uuid[]) INTO mine FROM rentals r
   WHERE r.instance_id = p_instance AND r.id = ANY (coalesce(p_always, '{}')) AND NOT public.rental_is_own_home(r.status, r.property_type);
  INSERT INTO manager_homes (instance_id, person, how, always_homes, set_by, set_at) VALUES (p_instance, p_person, p_how, mine, auth.uid(), now())
  ON CONFLICT (instance_id, person) DO UPDATE SET how = excluded.how, always_homes = excluded.always_homes, set_by = excluded.set_by, set_at = excluded.set_at;
  SELECT id INTO inv FROM property_access_invites
   WHERE instance_id = p_instance AND role_label = 'manager' AND lower(email) = lower(one.email) AND tenancy_id IS NULL AND coalesce(scope_ref, '') IN ('*', '')
   ORDER BY (scope_ref = '*') DESC NULLS LAST LIMIT 1;
  IF inv IS NULL THEN
    INSERT INTO property_access_invites (instance_id, email, invited_phone, role_label, scope_ref, capabilities, display_name, relationship, invited_by, claimed_at, claimed_by)
    VALUES (p_instance, one.email, one.invited_phone, 'manager', '*', caps, one.display_name, one.relationship, auth.uid(), now(), p_person) RETURNING id INTO inv;
  ELSE
    UPDATE property_access_invites SET revoked = false, capabilities = caps, claimed_by = p_person, claimed_at = coalesce(claimed_at, now()) WHERE id = inv;
  END IF;
  PERFORM public.sync_property_access(inv);
  RETURN true;
END $$;

-- Every rental, for one manager, and why it would be open today: read before the
-- owner chooses, and after.
CREATE OR REPLACE FUNCTION public.manager_homes_today(p_instance uuid, p_person uuid)
RETURNS TABLE (rental_id uuid, home text, reason text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT r.id, coalesce(nullif(r.display_name, ''), r.address), public.home_reason(p_person, r.id)
    FROM rentals r
   WHERE r.instance_id = p_instance AND NOT public.rental_is_own_home(r.status, r.property_type)
     AND coalesce(user_role_in_instance(p_instance), '') IN ('owner', 'admin')
   ORDER BY 2
$$;

-- A manager's own list of the homes closed to them now. A name, and nothing else.
CREATE OR REPLACE FUNCTION public.homes_closed_to_me(p_instance uuid)
RETURNS TABLE (rental_id uuid, home text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT r.id, coalesce(nullif(r.display_name, ''), r.address) FROM rentals r
   WHERE r.instance_id = p_instance AND public.property_seat(p_instance) = 'manager'
     AND EXISTS (SELECT 1 FROM delegated_capabilities dc WHERE dc.instance_id = p_instance AND dc.grantee_user_id = auth.uid()
                  AND dc.setting = 'allow' AND dc.role_label = 'manager' AND dc.scope_ref IN ('*', r.slug))
     AND NOT public.rental_is_own_home(r.status, r.property_type)
     AND NOT public.manager_home_open(p_instance, auth.uid(), r.id)
   ORDER BY 2
$$;

-- Opening a home's records. Says why it is open, writes the line, and answers
-- 'closed' when there is no reason and none was given. The family's own opening is
-- not written: the log is about the people they let in (DR-2265).
CREATE OR REPLACE FUNCTION public.open_home(p_rental uuid, p_said text DEFAULT NULL)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE h record; seat_now text; why text; words text := nullif(btrim(coalesce(p_said, '')), ''); rule text;
BEGIN
  SELECT * INTO h FROM rentals WHERE id = p_rental;
  IF NOT FOUND THEN RETURN 'none'; END IF;
  seat_now := public.property_seat(h.instance_id);
  IF seat_now IS NULL OR seat_now = 'landlord' THEN RETURN coalesce(seat_now, 'none'); END IF;
  IF NOT EXISTS (SELECT 1 FROM delegated_capabilities dc WHERE dc.instance_id = h.instance_id AND dc.grantee_user_id = auth.uid() AND dc.setting = 'allow'
                  AND (dc.scope_ref = h.slug OR (dc.scope_ref = '*' AND NOT public.rental_is_own_home(h.status, h.property_type)))) THEN RETURN 'none'; END IF;
  SELECT how INTO rule FROM manager_homes WHERE instance_id = h.instance_id AND person = auth.uid();
  why := public.home_reason(auth.uid(), h.id);
  IF why IS NULL AND (seat_now = 'worker' OR coalesce(rule, 'every') = 'every') THEN why := 'every'; END IF;
  IF why IS NULL THEN
    IF words IS NULL OR length(words) < 4 THEN RETURN 'closed'; END IF;
    why := 'said';
  END IF;
  -- One line for one visit: the same person, home and reason inside half an hour.
  IF words IS NOT NULL OR NOT EXISTS (SELECT 1 FROM home_openings o WHERE o.person = auth.uid() AND o.rental_id = h.id AND o.reason = why AND o.at > clock_timestamp() - interval '30 minutes') THEN
    INSERT INTO home_openings (instance_id, rental_id, person, seat, reason, said) VALUES (h.instance_id, h.id, auth.uid(), seat_now, why, left(words, 300));
  END IF;
  RETURN why;
END $$;

-- 4. A manager or worker who may read a paper has that reading recorded.
ALTER TABLE public.property_document_reads DROP CONSTRAINT IF EXISTS property_document_reads_reader_role_check;
ALTER TABLE public.property_document_reads ADD CONSTRAINT property_document_reads_reader_role_check CHECK (reader_role IN ('tenant', 'landlord', 'manager', 'worker'));
CREATE OR REPLACE FUNCTION public.property_document_opened(p_doc uuid, p_doc_version text, p_device_at timestamptz DEFAULT NULL)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE d record; who text; made uuid;
BEGIN
  SELECT id, instance_id, tenancy_id, storage_path, archived_at INTO d FROM property_documents WHERE id = p_doc;
  IF d.id IS NOT NULL AND d.tenancy_id IS NOT NULL AND user_is_tenant(d.tenancy_id) THEN who := 'tenant';
  ELSIF d.id IS NOT NULL AND coalesce(user_role_in_instance(d.instance_id), '') IN ('owner', 'admin', 'member') THEN who := 'landlord';
  ELSIF d.id IS NOT NULL AND d.tenancy_id IS NOT NULL
    AND (user_delegated_can(d.tenancy_id, 'docs.add') OR user_delegated_can(d.tenancy_id, 'property.history')) THEN who := public.property_seat(d.instance_id);
  END IF;
  IF who IS NULL THEN RAISE EXCEPTION 'that paper is not yours to open' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF d.archived_at IS NOT NULL THEN RAISE EXCEPTION 'that paper has been removed'; END IF;
  IF p_doc_version IS DISTINCT FROM encode(sha256(convert_to(d.storage_path, 'UTF8')), 'hex') THEN
    RAISE EXCEPTION 'the paper changed or did not load completely; open it again';
  END IF;
  INSERT INTO property_document_reads (document_id, instance_id, reader_user_id, reader_role, doc_version, device_at)
  VALUES (d.id, d.instance_id, auth.uid(), who, p_doc_version, p_device_at) RETURNING id INTO made;
  RETURN made;
END $$;

REVOKE ALL ON FUNCTION public.set_manager_homes(uuid, uuid, text, uuid[]), public.manager_homes_today(uuid, uuid), public.homes_closed_to_me(uuid), public.open_home(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_manager_homes(uuid, uuid, text, uuid[]), public.manager_homes_today(uuid, uuid), public.homes_closed_to_me(uuid), public.open_home(uuid, text) TO authenticated;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
COMMIT;
