-- =============================================================================
-- 0375 — Tell everyone at once, and remind by itself (DR-2310)
-- =============================================================================
-- Darrell, 2026-12-24: "Send every tenant this message... send every whoever is
-- whoever... make sure that each tenant can't talk to each other... everyone in
-- the household can see... or automatically trigger things if we don't show any
-- money that came in, or that anybody put any information in."
--
--   1. property_team_messages — the owners, managers and workers, about anything.
--      'managers' is the owners and managers; 'team' adds the workers. A tenant
--      reads none of it.
--   2. tell_everyone() — one message, written once into each home's own Messages.
--      Every home gets its own copy, so no tenant sees another or another's reply.
--   3. property_reminder_rules / property_reminder_log — what the app watches for,
--      in the family's own words, on or off, and what it already sent.
--      reminders_due() says who a rule would reach today; run_property_reminders()
--      sends it. It takes nothing from the caller, sends each reminder once, only
--      from 9 to 6 Central, at most 60 a run, one run at a time.
-- Every rule starts OFF: the family reads who it would reach, then turns it on.
-- Idempotent.
-- =============================================================================
BEGIN;

CREATE OR REPLACE FUNCTION public.property_seat(p_instance uuid) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE
    WHEN auth.uid() IS NULL THEN NULL
    WHEN user_role_in_instance(p_instance) IN ('owner', 'admin', 'member') THEN 'landlord'
    ELSE (SELECT CASE WHEN bool_or(i.role_label = 'manager') THEN 'manager' ELSE 'worker' END
            FROM property_access_invites i
           WHERE i.instance_id = p_instance AND i.claimed_by = auth.uid() AND NOT i.revoked
             AND i.role_label IN ('manager', 'field_worker')
          HAVING count(*) > 0)
  END
$$;

-- May this person write to this tenancy for the family? Its household, or a
-- manager on the homes they were given ('*' is every home but our own).
CREATE OR REPLACE FUNCTION public.may_write_to_home(p_tenancy uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM rental_tenancies t WHERE t.id = p_tenancy AND (
      user_role_in_instance(t.instance_id) IN ('owner', 'admin', 'member')
      OR EXISTS (SELECT 1 FROM property_access_invites i
                  WHERE i.instance_id = t.instance_id AND i.claimed_by = auth.uid() AND NOT i.revoked AND i.role_label = 'manager'
                    AND (coalesce(i.scope_ref, '*') = '*' OR i.scope_ref = t.rental_ref OR i.tenancy_id = t.id))))
$$;

-- A home somebody rents: a current tenancy with a person on it, never our own house.
CREATE OR REPLACE FUNCTION public.rented_homes(p_instance uuid)
RETURNS TABLE (tenancy_id uuid, home text, who text, signed_in boolean, phone text, monthly_rent numeric, since date, lease_end date)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT t.id, coalesce(nullif(r.display_name, ''), nullif(concat_ws(' ', t.property_label, t.unit_label), ''), t.rental_ref), t.tenant_name,
         t.tenant_user_id IS NOT NULL, t.tenant_phone, coalesce(nullif(t.monthly_rent, 0), r.monthly_rent),
         coalesce(t.lease_start, t.tenant_from::date, t.created_at::date), t.lease_end
    FROM rental_tenancies t LEFT JOIN rentals r ON r.instance_id = t.instance_id AND (r.slug = t.rental_ref OR r.id::text = t.rental_ref)
   WHERE t.instance_id = p_instance AND t.status = 'active'
     AND (nullif(btrim(coalesce(t.tenant_name, '')), '') IS NOT NULL OR t.tenant_user_id IS NOT NULL)
     AND NOT coalesce(public.rental_is_own_home(r.status, r.property_type), false)
$$;
REVOKE ALL ON FUNCTION public.rented_homes(uuid) FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS public.property_team_messages (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id    uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  audience       text NOT NULL DEFAULT 'managers' CHECK (audience IN ('managers', 'team')),
  sender_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  sender_name    text,
  from_role      text NOT NULL CHECK (from_role IN ('landlord', 'manager', 'worker', 'app')),
  body           text NOT NULL CHECK (length(btrim(body)) BETWEEN 1 AND 4000),
  sent_at        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS property_team_messages_when ON public.property_team_messages (instance_id, sent_at DESC);
ALTER TABLE public.property_team_messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS property_team_messages_read ON public.property_team_messages;
CREATE POLICY property_team_messages_read ON public.property_team_messages FOR SELECT TO authenticated
  USING (public.property_seat(instance_id) IN ('landlord', 'manager')
         OR (public.property_seat(instance_id) = 'worker' AND (audience = 'team' OR sender_user_id = auth.uid())));
REVOKE ALL ON public.property_team_messages FROM anon, authenticated;
GRANT SELECT ON public.property_team_messages TO authenticated; -- written by the functions below only
COMMENT ON TABLE public.property_team_messages IS
  'DR-2310: talk among the people who run the properties, tied to no one home. Never read by a tenant.';

CREATE OR REPLACE FUNCTION public.tell_the_team(p_instance uuid, p_body text, p_audience text DEFAULT 'managers') RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE seat text := public.property_seat(p_instance); made uuid;
BEGIN
  IF seat IS NULL THEN RAISE EXCEPTION 'only the people who run these properties write here' USING ERRCODE = 'insufficient_privilege'; END IF;
  INSERT INTO property_team_messages (instance_id, audience, sender_user_id, sender_name, from_role, body)
  VALUES (p_instance, p_audience, auth.uid(),
          coalesce((SELECT m.display_name FROM instance_members m WHERE m.instance_id = p_instance AND m.user_id = auth.uid()),
                   (SELECT i.display_name FROM property_access_invites i WHERE i.instance_id = p_instance AND i.claimed_by = auth.uid() AND NOT i.revoked ORDER BY i.claimed_at DESC LIMIT 1)),
          seat, btrim(p_body)) RETURNING id INTO made;
  RETURN made;
END $$;

-- Who a message to every tenant would reach, for the person about to send it.
CREATE OR REPLACE FUNCTION public.homes_i_can_tell(p_instance uuid)
RETURNS TABLE (tenancy_id uuid, home text, who text, signed_in boolean, phone text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT h.tenancy_id, h.home, h.who, h.signed_in, h.phone FROM public.rented_homes(p_instance) h
   WHERE public.may_write_to_home(h.tenancy_id) ORDER BY h.home
$$;

CREATE OR REPLACE FUNCTION public.tell_everyone(p_instance uuid, p_body text, p_homes uuid[]) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE seat text := public.property_seat(p_instance); n integer;
BEGIN
  IF seat IS NULL OR seat = 'worker' THEN RAISE EXCEPTION 'the family or a manager writes to every tenant' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF length(btrim(coalesce(p_body, ''))) NOT BETWEEN 1 AND 4000 THEN RAISE EXCEPTION 'write the message first' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO tenant_messages (instance_id, tenancy_id, sender_user_id, from_role, body)
  SELECT p_instance, h.tenancy_id, auth.uid(), seat, btrim(p_body)
    FROM public.homes_i_can_tell(p_instance) h WHERE h.tenancy_id = ANY (p_homes);
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $$;

-- ---------------------------------------------------------------------------
-- What the app watches for.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.property_reminder_rules (
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  kind        text NOT NULL CHECK (kind IN ('rent-soon', 'rent-not-seen', 'rent-rest', 'form-waiting', 'lease-ending', 'tenant-waiting', 'job-quiet')),
  is_on       boolean NOT NULL DEFAULT false,
  days        integer NOT NULL CHECK (days BETWEEN 0 AND 120),
  words       text NOT NULL CHECK (length(btrim(words)) BETWEEN 1 AND 1500),
  updated_by  uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (instance_id, kind)
);
CREATE TABLE IF NOT EXISTS public.property_reminder_log (
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  kind        text NOT NULL,
  about       text NOT NULL, -- the home, job or message it was about, and which month or day
  home        text,
  sent_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (instance_id, kind, about)
);
ALTER TABLE public.property_reminder_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_reminder_log ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS property_reminder_rules_read ON public.property_reminder_rules;
CREATE POLICY property_reminder_rules_read ON public.property_reminder_rules FOR SELECT TO authenticated USING (public.property_seat(instance_id) IN ('landlord', 'manager'));
DROP POLICY IF EXISTS property_reminder_log_read ON public.property_reminder_log;
CREATE POLICY property_reminder_log_read ON public.property_reminder_log FOR SELECT TO authenticated USING (public.property_seat(instance_id) IN ('landlord', 'manager'));
REVOKE ALL ON public.property_reminder_rules, public.property_reminder_log FROM anon, authenticated;
GRANT SELECT ON public.property_reminder_rules, public.property_reminder_log TO authenticated;

CREATE OR REPLACE FUNCTION public.save_reminder(p_instance uuid, p_kind text, p_on boolean, p_days integer, p_words text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF coalesce(user_role_in_instance(p_instance), '') NOT IN ('owner', 'admin') THEN
    RAISE EXCEPTION 'an owner decides what the app sends by itself' USING ERRCODE = 'insufficient_privilege';
  END IF;
  INSERT INTO property_reminder_rules (instance_id, kind, is_on, days, words, updated_by) VALUES (p_instance, p_kind, p_on, p_days, btrim(p_words), auth.uid())
  ON CONFLICT (instance_id, kind) DO UPDATE SET is_on = EXCLUDED.is_on, days = EXCLUDED.days, words = EXCLUDED.words, updated_by = EXCLUDED.updated_by, updated_at = now();
END $$;

-- Everything one kind of reminder would be about on a day. `about` makes it once.
-- RENT NOT SEEN IS CAREFUL: any payment reported or confirmed for the month, or
-- dated from the 15th before it on, counts as seen, whoever wrote it down; and a
-- home whose tenancy began after the 1st is not asked for that month.
CREATE OR REPLACE FUNCTION public.reminder_matches(p_instance uuid, p_kind text, p_days integer, p_today date)
RETURNS TABLE (about text, home text, who text, tenancy_id uuid, detail text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH d AS (SELECT date_trunc('month', p_today)::date AS first, (date_trunc('month', p_today) + interval '1 month')::date AS next_first)
  SELECT h.tenancy_id || ':' || to_char(d.next_first, 'YYYY-MM'), h.home, h.who, h.tenancy_id, to_char(d.next_first, 'FMMonth')
    FROM public.rented_homes(p_instance) h, d
   WHERE p_kind = 'rent-soon' AND h.monthly_rent > 0 AND d.next_first - p_today BETWEEN 0 AND p_days
     AND NOT EXISTS (SELECT 1 FROM rent_records x WHERE x.tenancy_id = h.tenancy_id AND x.status IN ('reported', 'confirmed') AND x.for_period = to_char(d.next_first, 'YYYY-MM'))
  UNION ALL
  SELECT h.tenancy_id || ':' || to_char(d.first, 'YYYY-MM'), h.home, h.who, h.tenancy_id, to_char(d.first, 'FMMonth')
    FROM public.rented_homes(p_instance) h, d
   WHERE p_kind = 'rent-not-seen' AND h.monthly_rent > 0 AND h.since <= d.first
     AND p_today >= d.first + p_days AND p_today <= d.first + p_days + 7
     AND NOT EXISTS (SELECT 1 FROM rent_records x WHERE x.tenancy_id = h.tenancy_id AND x.status IN ('reported', 'confirmed')
                      AND (x.for_period = to_char(d.first, 'YYYY-MM') OR coalesce(x.paid_on, x.reported_at::date) >= d.first - 16))
  UNION ALL
  SELECT x.id::text, h.home, h.who, h.tenancy_id, '$' || to_char(x.remaining_after, 'FM999,990.00')
    FROM rent_records x JOIN public.rented_homes(p_instance) h ON h.tenancy_id = x.tenancy_id
   WHERE p_kind = 'rent-rest' AND x.status IN ('reported', 'confirmed') AND x.remaining_after > 0
     AND p_today BETWEEN x.rest_promised_on - p_days AND x.rest_promised_on
     AND NOT EXISTS (SELECT 1 FROM rent_records y WHERE y.tenancy_id = x.tenancy_id AND y.status IN ('reported', 'confirmed') AND y.reported_at > x.reported_at)
  UNION ALL
  SELECT h.tenancy_id::text, h.home, h.who, h.tenancy_id, ''
    FROM public.rented_homes(p_instance) h
   WHERE p_kind = 'form-waiting' AND p_today >= h.since + p_days AND h.signed_in
     AND NOT EXISTS (SELECT 1 FROM tenancy_details t WHERE t.tenancy_id = h.tenancy_id)
  UNION ALL
  SELECT h.tenancy_id || ':' || h.lease_end, h.home, h.who, h.tenancy_id, to_char(h.lease_end, 'FMMonth FMDD, YYYY')
    FROM public.rented_homes(p_instance) h
   WHERE p_kind = 'lease-ending' AND p_today BETWEEN h.lease_end - p_days AND h.lease_end
  UNION ALL
  -- To us: the last word at a home was theirs, and it has waited.
  SELECT m.id::text, h.home, h.who, NULL::uuid, left(m.body, 120)
    FROM public.rented_homes(p_instance) h
    JOIN LATERAL (SELECT * FROM tenant_messages z WHERE z.tenancy_id = h.tenancy_id ORDER BY z.sent_at DESC LIMIT 1) m ON true
   WHERE p_kind = 'tenant-waiting' AND m.from_role IN ('tenant', 'household') AND m.sent_at::date BETWEEN p_today - 30 AND p_today - p_days
  UNION ALL
  SELECT q.id || ':' || coalesce(q.updated_at, q.created_at)::date, coalesce(r.display_name, 'A home'), coalesce(q.assigned_to_label, 'nobody yet'), NULL::uuid, q.title
    FROM tenant_maintenance_requests q
    LEFT JOIN rental_tenancies t ON t.id = q.tenancy_id
    LEFT JOIN rentals r ON r.id = q.rental_id OR (q.rental_id IS NULL AND r.instance_id = q.instance_id AND r.slug = t.rental_ref)
   WHERE p_kind = 'job-quiet' AND q.instance_id = p_instance AND q.status NOT IN ('resolved', 'closed', 'cancelled', 'canceled', 'declined')
     AND greatest(coalesce(q.updated_at, q.created_at), coalesce((SELECT max(n.created_at) FROM tenancy_notes n WHERE n.request_id = q.id), q.created_at))::date <= p_today - p_days
$$;
REVOKE ALL ON FUNCTION public.reminder_matches(uuid, text, integer, date) FROM PUBLIC, anon, authenticated;

-- "If this were on, who would it reach today?" for the family and managers.
CREATE OR REPLACE FUNCTION public.reminders_due(p_instance uuid, p_kind text, p_days integer) RETURNS TABLE (home text, who text, detail text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT m.home, m.who, m.detail FROM public.reminder_matches(p_instance, p_kind, p_days, (now() AT TIME ZONE 'America/Chicago')::date) m
   WHERE public.property_seat(p_instance) IN ('landlord', 'manager')
     AND NOT EXISTS (SELECT 1 FROM property_reminder_log l WHERE l.instance_id = p_instance AND l.kind = p_kind AND l.about = m.about)
   ORDER BY m.home
$$;

CREATE OR REPLACE FUNCTION public.send_reminders_on(p_now timestamptz) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  central timestamp := p_now AT TIME ZONE 'America/Chicago';
  rule record; hit record; said text; n integer := 0;
BEGIN
  IF extract(hour FROM central) NOT BETWEEN 9 AND 17 THEN RETURN 0; END IF;           -- nobody is told at night
  IF NOT pg_try_advisory_xact_lock(hashtext('property_reminders')) THEN RETURN 0; END IF; -- one run at a time
  FOR rule IN SELECT * FROM property_reminder_rules WHERE is_on ORDER BY instance_id, kind LOOP
    FOR hit IN SELECT * FROM public.reminder_matches(rule.instance_id, rule.kind, rule.days, central::date) LOOP
      IF n >= 60 THEN RETURN n; END IF;                                                  -- the rest go next time
      INSERT INTO property_reminder_log (instance_id, kind, about, home) VALUES (rule.instance_id, rule.kind, hit.about, hit.home) ON CONFLICT DO NOTHING;
      IF NOT FOUND THEN CONTINUE; END IF;                                                -- said already
      said := replace(replace(replace(rule.words, '{name}', coalesce(nullif(split_part(btrim(coalesce(hit.who, '')), ' ', 1), ''), 'there')), '{home}', hit.home), '{about}', coalesce(hit.detail, ''));
      IF hit.tenancy_id IS NOT NULL THEN
        INSERT INTO tenant_messages (instance_id, tenancy_id, sender_user_id, from_role, body)
        VALUES (rule.instance_id, hit.tenancy_id, NULL, 'landlord', said || E'\n\nSent by the Poe Properties app. You can reply here.');
      ELSE
        INSERT INTO property_team_messages (instance_id, audience, from_role, sender_name, body)
        VALUES (rule.instance_id, 'managers', 'app', 'The app', left(said, 4000));
      END IF;
      n := n + 1;
    END LOOP;
  END LOOP;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.send_reminders_on(timestamptz) FROM PUBLIC, anon, authenticated;

-- The clock's door, and the app's: no argument, so nobody can choose who is told,
-- what they are told or when; calling it a hundred times sends nothing twice.
CREATE OR REPLACE FUNCTION public.run_property_reminders() RETURNS integer
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$ SELECT public.send_reminders_on(now()) $$;

REVOKE ALL ON FUNCTION public.property_seat(uuid), public.may_write_to_home(uuid), public.tell_the_team(uuid, text, text), public.homes_i_can_tell(uuid),
  public.tell_everyone(uuid, text, uuid[]), public.save_reminder(uuid, text, boolean, integer, text), public.reminders_due(uuid, text, integer), public.run_property_reminders() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.property_seat(uuid), public.may_write_to_home(uuid), public.tell_the_team(uuid, text, text), public.homes_i_can_tell(uuid),
  public.tell_everyone(uuid, text, uuid[]), public.save_reminder(uuid, text, boolean, integer, text), public.reminders_due(uuid, text, integer), public.run_property_reminders() TO authenticated;
GRANT EXECUTE ON FUNCTION public.run_property_reminders() TO anon;

SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
COMMIT;
