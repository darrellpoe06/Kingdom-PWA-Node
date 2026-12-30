-- =============================================================================
-- 0404 -- Everyone, or only the ones you pick (DR-2395)
-- =============================================================================
-- Darrell 2026-12-25: "send out a notification for a late fee... to, say, 2 tenants who
-- are late and not to everybody else... everyone at the same time, but also specific
-- individual people, however we want to do it."
--   1. tell_everyone() already took a list of homes. It now fills in {name} and {home}
--      for each one, so one message reads as if it was written to that person.
--   2. homes_to_pick(): why a home might be the one you want: nothing shown for this
--      month's rent, a balance left, no form, a lease ending, not signed in yet.
--   3. team_i_can_tell() and tell_people(): one manager or one worker, by name. Only
--      they, the sender and the landlord read it.
--   4. A reminder the app sends by itself can leave homes out.
-- IDEMPOTENT.
-- =============================================================================
BEGIN;

CREATE OR REPLACE FUNCTION public.fill_in(p_body text, p_who text, p_home text) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT left(replace(replace(btrim(p_body), '{name}', coalesce(nullif(split_part(btrim(coalesce(p_who, '')), ' ', 1), ''), 'there')), '{home}', coalesce(p_home, 'your home')), 4000)
$$;

CREATE OR REPLACE FUNCTION public.tell_everyone(p_instance uuid, p_body text, p_homes uuid[]) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE seat text := public.property_seat(p_instance); n integer;
BEGIN
  IF seat IS NULL OR seat = 'worker' THEN RAISE EXCEPTION 'the family or a manager writes to every tenant' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF length(btrim(coalesce(p_body, ''))) NOT BETWEEN 1 AND 4000 THEN RAISE EXCEPTION 'write the message first' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO tenant_messages (instance_id, tenancy_id, sender_user_id, from_role, body)
  SELECT p_instance, h.tenancy_id, auth.uid(), seat, public.fill_in(p_body, h.who, h.home)
    FROM public.homes_i_can_tell(p_instance) h WHERE h.tenancy_id = ANY (p_homes);
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $$;

-- "Late" is what our record shows, never that they did not pay. From the 2nd of the
-- month, for a home rented before it, with nothing reported or confirmed for it.
CREATE OR REPLACE FUNCTION public.homes_to_pick_on(p_instance uuid, p_today date) RETURNS TABLE (tenancy_id uuid, why text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH d AS (SELECT date_trunc('month', p_today)::date AS first), h AS (SELECT * FROM public.rented_homes(p_instance))
  SELECT h.tenancy_id, 'late' FROM h, d
   WHERE h.monthly_rent > 0 AND h.since <= d.first AND p_today > d.first
     AND NOT EXISTS (SELECT 1 FROM rent_records x WHERE x.tenancy_id = h.tenancy_id AND x.status IN ('reported', 'confirmed')
                      AND (x.for_period = to_char(d.first, 'YYYY-MM') OR (x.for_period IS NULL AND coalesce(x.paid_on, x.reported_at::date) >= d.first - 16)))
  UNION ALL
  SELECT h.tenancy_id, 'owes-rest' FROM h
    JOIN LATERAL (SELECT x.remaining_after FROM rent_records x WHERE x.tenancy_id = h.tenancy_id AND x.status IN ('reported', 'confirmed') ORDER BY x.reported_at DESC LIMIT 1) z ON z.remaining_after > 0
  UNION ALL
  SELECT h.tenancy_id, 'no-form' FROM h WHERE NOT EXISTS (SELECT 1 FROM tenancy_details t WHERE t.tenancy_id = h.tenancy_id)
  UNION ALL
  SELECT h.tenancy_id, 'lease-ending' FROM h WHERE h.lease_end BETWEEN p_today AND p_today + 60
  UNION ALL
  SELECT h.tenancy_id, 'not-signed-in' FROM h WHERE NOT h.signed_in
$$;
CREATE OR REPLACE FUNCTION public.homes_to_pick(p_instance uuid) RETURNS TABLE (tenancy_id uuid, why text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p.tenancy_id, p.why FROM public.homes_to_pick_on(p_instance, (now() AT TIME ZONE 'America/Chicago')::date) p WHERE public.may_write_to_home(p.tenancy_id)
$$;

-- ---------------------------------------------------------------------------
-- One person on the team.
-- ---------------------------------------------------------------------------
ALTER TABLE public.property_team_messages ADD COLUMN IF NOT EXISTS to_users uuid[], ADD COLUMN IF NOT EXISTS to_names text;
ALTER TABLE public.property_team_messages DROP CONSTRAINT IF EXISTS property_team_messages_audience_check;
ALTER TABLE public.property_team_messages ADD CONSTRAINT property_team_messages_audience_check
  CHECK (audience IN ('managers', 'team') OR (audience = 'some' AND coalesce(cardinality(to_users), 0) > 0));
DROP POLICY IF EXISTS property_team_messages_read ON public.property_team_messages;
CREATE POLICY property_team_messages_read ON public.property_team_messages FOR SELECT TO authenticated
  USING (public.property_seat(instance_id) = 'landlord'
         OR (public.property_seat(instance_id) = 'manager' AND (audience <> 'some' OR sender_user_id = auth.uid() OR auth.uid() = ANY (to_users)))
         OR (public.property_seat(instance_id) = 'worker' AND (audience = 'team' OR sender_user_id = auth.uid() OR (audience = 'some' AND auth.uid() = ANY (to_users)))));

CREATE OR REPLACE FUNCTION public.team_i_can_tell(p_instance uuid) RETURNS TABLE (person uuid, name text, seat text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH all_ AS (
    SELECT m.user_id AS person, m.display_name AS name, 'owner' AS seat, 1 AS rank FROM instance_members m WHERE m.instance_id = p_instance AND m.role IN ('owner', 'admin')
    UNION ALL
    SELECT i.claimed_by, i.display_name, CASE i.role_label WHEN 'manager' THEN 'manager' ELSE 'worker' END, CASE i.role_label WHEN 'manager' THEN 2 ELSE 3 END
      FROM property_access_invites i WHERE i.instance_id = p_instance AND i.claimed_by IS NOT NULL AND NOT i.revoked AND i.role_label IN ('manager', 'field_worker')
  ), one AS (SELECT DISTINCT ON (a.person) a.person, coalesce(nullif(btrim(a.name), ''), 'No name yet') AS name, a.seat, a.rank FROM all_ a ORDER BY a.person, a.rank, a.name)
  SELECT o.person, o.name, o.seat FROM one o
   WHERE public.property_seat(p_instance) IS NOT NULL AND o.person <> auth.uid()
     AND (public.property_seat(p_instance) <> 'worker' OR o.seat <> 'worker')
   ORDER BY o.rank, o.name
$$;

CREATE OR REPLACE FUNCTION public.tell_people(p_instance uuid, p_body text, p_people uuid[]) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE seat text := public.property_seat(p_instance); ids uuid[]; names text;
BEGIN
  IF seat IS NULL THEN RAISE EXCEPTION 'only the people who run these properties write here' USING ERRCODE = 'insufficient_privilege'; END IF;
  SELECT array_agg(t.person), string_agg(t.name, ', ') INTO ids, names FROM public.team_i_can_tell(p_instance) t WHERE t.person = ANY (p_people);
  IF ids IS NULL THEN RAISE EXCEPTION 'choose who to tell' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO property_team_messages (instance_id, audience, to_users, to_names, sender_user_id, sender_name, from_role, body)
  VALUES (p_instance, 'some', ids, names, auth.uid(),
          coalesce((SELECT m.display_name FROM instance_members m WHERE m.instance_id = p_instance AND m.user_id = auth.uid()),
                   (SELECT i.display_name FROM property_access_invites i WHERE i.instance_id = p_instance AND i.claimed_by = auth.uid() AND NOT i.revoked ORDER BY i.claimed_at DESC LIMIT 1)),
          seat, btrim(p_body));
  RETURN cardinality(ids);
END $$;

-- ---------------------------------------------------------------------------
-- What the app sends by itself can leave a home out.
-- ---------------------------------------------------------------------------
ALTER TABLE public.property_reminder_rules ADD COLUMN IF NOT EXISTS leave_out uuid[] NOT NULL DEFAULT '{}';
DROP FUNCTION IF EXISTS public.save_reminder(uuid, text, boolean, integer, text);
CREATE OR REPLACE FUNCTION public.save_reminder(p_instance uuid, p_kind text, p_on boolean, p_days integer, p_words text, p_leave_out uuid[] DEFAULT NULL) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF coalesce(user_role_in_instance(p_instance), '') NOT IN ('owner', 'admin') THEN
    RAISE EXCEPTION 'an owner decides what the app sends by itself' USING ERRCODE = 'insufficient_privilege';
  END IF;
  INSERT INTO property_reminder_rules (instance_id, kind, is_on, days, words, leave_out, updated_by) VALUES (p_instance, p_kind, p_on, p_days, btrim(p_words), coalesce(p_leave_out, '{}'), auth.uid())
  ON CONFLICT (instance_id, kind) DO UPDATE SET is_on = EXCLUDED.is_on, days = EXCLUDED.days, words = EXCLUDED.words,
    leave_out = coalesce(p_leave_out, property_reminder_rules.leave_out), updated_by = EXCLUDED.updated_by, updated_at = now();
END $$;

CREATE OR REPLACE FUNCTION public.reminders_due(p_instance uuid, p_kind text, p_days integer) RETURNS TABLE (home text, who text, detail text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT m.home, m.who, m.detail FROM public.reminder_matches(p_instance, p_kind, p_days, (now() AT TIME ZONE 'America/Chicago')::date) m
   WHERE public.property_seat(p_instance) IN ('landlord', 'manager')
     AND NOT EXISTS (SELECT 1 FROM property_reminder_log l WHERE l.instance_id = p_instance AND l.kind = p_kind AND l.about = m.about)
     AND NOT EXISTS (SELECT 1 FROM property_reminder_rules q WHERE q.instance_id = p_instance AND q.kind = p_kind AND m.tenancy_id = ANY (q.leave_out))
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
      IF hit.tenancy_id = ANY (rule.leave_out) THEN CONTINUE; END IF;                    -- left out by an owner, and not logged as told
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

REVOKE ALL ON FUNCTION public.homes_to_pick_on(uuid, date), public.send_reminders_on(timestamptz), public.fill_in(text, text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.homes_to_pick(uuid), public.team_i_can_tell(uuid), public.tell_people(uuid, text, uuid[]), public.save_reminder(uuid, text, boolean, integer, text, uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.homes_to_pick(uuid), public.team_i_can_tell(uuid), public.tell_people(uuid, text, uuid[]), public.save_reminder(uuid, text, boolean, integer, text, uuid[]) TO authenticated;
NOTIFY pgrst, 'reload schema';
COMMIT;
