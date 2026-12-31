-- =============================================================================
-- 0483 -- one live calendar: it fills itself from what is on record, and each person works their own area (DR-2618)
-- =============================================================================
-- Darrell, 2026-12-31: "an actual calendar... digital, data-driven live calendar where it can coordinate and keep track of all of the
-- different workflows... every Sunday... every Wednesday... it'll automatically pull things to the calendar... People will be able to add
-- things to that calendar from all the ministries... edited by the administrative staff if anything doesn't look right... everyone to be
-- able to work their area, and for the administrative staff to oversee, and the IT and tech and media departments."
--   1. A church event stays where 0343 put it (ministry_ops, 'calendar'). It may now belong to a ministry and may repeat.
--   2. calendar_save()/calendar_off(): the office for all of it; whoever is on a ministry's team, or a unit leader the office named (0343),
--      for that ministry. A family's or a business's events (the events table, until now written by nothing) by the people of that space.
--   3. calendar_things(): everything with a day that the person signed in may already read, from every list that keeps one. Nothing is
--      copied. A list that refuses, or is not there, is named and never read as empty.
--   4. Two layers, chosen when a thing is added: everybody at church, or that ministry's own team. "You wouldn't see the weedier things that
--      the technology team or the media team would be able to see, which is behind the scenes." A team's own things are read by that team
--      and the office; media and IT read each other's. What the church is working on stays open to its members, by name and day.
--   5. The office, media and IT see that a room is rented: what and when, never who asked or their number.
-- Kept: church_calendar_post and its walls (0343, 0422), the archive of what is past (0342), every table's own rules. IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
SET LOCAL check_function_bodies = off;
ALTER TABLE public.ministry_ops
  ADD COLUMN IF NOT EXISTS area text CHECK (area IS NULL OR area ~ '^[a-z0-9-]{1,60}$'),
  ADD COLUMN IF NOT EXISTS repeats text NOT NULL DEFAULT 'none' CHECK (repeats IN ('none', 'weekly', 'biweekly', 'monthly', 'yearly')),
  ADD COLUMN IF NOT EXISTS repeat_until date,
  ADD COLUMN IF NOT EXISTS skips date[] NOT NULL DEFAULT '{}';
ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS ends_on date,
  ADD COLUMN IF NOT EXISTS end_time time,
  ADD COLUMN IF NOT EXISTS place text NOT NULL DEFAULT '' CHECK (char_length(place) <= 160),
  ADD COLUMN IF NOT EXISTS repeat_until date,
  ADD COLUMN IF NOT EXISTS skips date[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS off_at timestamptz;
CREATE TABLE IF NOT EXISTS public.calendar_sends (
  id uuid PRIMARY KEY, sent_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, thing uuid NOT NULL, sent_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.calendar_sends ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.calendar_sends FROM anon, authenticated; -- only calendar_save() reads it

/* May the person signed in put things on this calendar, for this ministry? '' is the whole church, or the family or business itself. */
CREATE OR REPLACE FUNCTION public.calendar_may(p_instance uuid, p_area text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() IS NOT NULL AND CASE WHEN is_church(p_instance) THEN
      coalesce(church_area(p_instance, 'calendar'), false)
      OR (coalesce(p_area, '') <> '' AND (coalesce(answers_for_team(p_instance, p_area, auth.uid()), false) OR coalesce(on_the_team(p_instance, p_area, auth.uid()), false)
          OR (coalesce(user_in_instance(p_instance), false) AND EXISTS (SELECT 1 FROM church_calendar_leads l WHERE l.instance_id = p_instance AND l.user_id = auth.uid() AND lower(l.unit) = lower(p_area)))))
    ELSE coalesce(user_role_in_instance(p_instance), '') IN ('owner', 'admin', 'member') END
$$;
/* Who sees the whole church at once: the office, and the media and IT teams. */
CREATE OR REPLACE FUNCTION public.calendar_oversees(p_instance uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() IS NOT NULL AND is_church(p_instance) AND (coalesce(church_office(p_instance), false) OR coalesce(church_area(p_instance, 'calendar'), false)
      OR coalesce(on_the_team(p_instance, 'media', auth.uid()), false) OR coalesce(on_the_team(p_instance, 'it', auth.uid()), false))
$$;
/* Behind the scenes: may this person read what a ministry keeps to its own team? */
CREATE OR REPLACE FUNCTION public.calendar_backstage(p_instance uuid, p_area text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() IS NOT NULL AND (coalesce(calendar_may(p_instance, p_area), false) OR (p_area IN ('media', 'it') AND coalesce(calendar_oversees(p_instance), false)))
$$;
/* Where this person may add: [{ instance, name, kind, all, areas }]. */
CREATE OR REPLACE FUNCTION public.calendar_mine() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH places AS (SELECT DISTINCT i.id, i.display_name, i.instance_type FROM instances i WHERE EXISTS (SELECT 1 FROM instance_members m WHERE m.instance_id = i.id AND m.user_id = auth.uid())
                     OR EXISTS (SELECT 1 FROM ministry_members t WHERE t.instance_id = i.id AND t.user_id = auth.uid()))
  SELECT coalesce(jsonb_agg(jsonb_build_object('instance', p.id, 'name', p.display_name, 'kind', p.instance_type, 'all', calendar_may(p.id, ''), 'oversees', calendar_oversees(p.id),
    'areas', (SELECT coalesce(jsonb_agg(DISTINCT a.k), '[]') FROM (
        SELECT t.ministry AS k FROM ministry_members t WHERE t.instance_id = p.id AND t.user_id = auth.uid()
        UNION ALL SELECT 'bus' WHERE on_the_team(p.id, 'bus', auth.uid()) UNION ALL SELECT 'choir' WHERE on_the_team(p.id, 'choir', auth.uid()) UNION ALL SELECT 'band' WHERE on_the_team(p.id, 'band', auth.uid())
        UNION ALL SELECT lower(l.unit) FROM church_calendar_leads l WHERE l.instance_id = p.id AND l.user_id = auth.uid() AND lower(l.unit) ~ '^[a-z0-9-]{1,60}$') a)) ORDER BY p.display_name), '[]')
    FROM places p WHERE auth.uid() IS NOT NULL
$$;

/* Put a thing on the calendar, or change it. The same send tried twice is one thing (DR-2470). */
CREATE OR REPLACE FUNCTION public.calendar_save(p_send uuid, p_instance uuid, p_id uuid, p_thing jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me uuid := auth.uid(); was_ public.calendar_sends; church boolean := is_church(p_instance); old_ ministry_ops; made uuid;
  title_ text := btrim(coalesce(p_thing ->> 'title', '')); day_ date := nullif(p_thing ->> 'day', '')::date; last_ date := nullif(p_thing ->> 'last', '')::date;
  from_ text := coalesce(p_thing ->> 'from', ''); to_ text := coalesce(p_thing ->> 'to', ''); place_ text := left(btrim(coalesce(p_thing ->> 'place', '')), 160); note_ text := btrim(coalesce(p_thing ->> 'note', ''));
  area_ text := nullif(btrim(coalesce(p_thing ->> 'area', '')), ''); repeats_ text := coalesce(nullif(p_thing ->> 'repeats', ''), 'none'); until_ date := nullif(p_thing ->> 'until', '')::date; open_ boolean := coalesce(p_thing ->> 'who', 'church') <> 'team'; clock_ text; detail_ text;
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'sign in first' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF NOT coalesce(calendar_may(p_instance, coalesce(area_, '')), false) THEN RAISE EXCEPTION 'not your area' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_send IS NOT NULL THEN
    PERFORM pg_advisory_xact_lock(hashtextextended(p_send::text, 483));
    SELECT * INTO was_ FROM calendar_sends WHERE id = p_send;
    IF was_.id IS NOT NULL THEN
      IF was_.sent_by <> me THEN RAISE EXCEPTION 'not your send' USING ERRCODE = 'insufficient_privilege'; END IF;
      RETURN was_.thing;
    END IF;
  END IF;
  IF length(title_) NOT BETWEEN 1 AND 200 THEN RAISE EXCEPTION 'name' USING ERRCODE = 'check_violation'; END IF;
  IF day_ IS NULL OR last_ < day_ OR until_ < day_ THEN RAISE EXCEPTION 'day' USING ERRCODE = 'check_violation'; END IF;
  IF (from_ <> '' AND from_ !~ '^([01]\d|2[0-3]):[0-5]\d$') OR (to_ <> '' AND (from_ = '' OR to_ !~ '^([01]\d|2[0-3]):[0-5]\d$')) THEN RAISE EXCEPTION 'time' USING ERRCODE = 'check_violation'; END IF;
  IF length(note_) > 2000 OR repeats_ NOT IN ('none', 'weekly', 'biweekly', 'monthly', 'yearly') THEN RAISE EXCEPTION 'note' USING ERRCODE = 'check_violation'; END IF;
  IF church AND NOT open_ AND area_ IS NULL THEN RAISE EXCEPTION 'which team' USING ERRCODE = 'check_violation'; END IF;
  IF church THEN
    clock_ := CASE WHEN from_ <> '' THEN ltrim(to_char(from_::time, 'HH12:MI AM'), '0') || CASE WHEN to_ <> '' THEN ' – ' || ltrim(to_char(to_::time, 'HH12:MI AM'), '0') ELSE '' END END;
    detail_ := nullif(concat_ws(E'\n', 'Time: ' || clock_, 'Place: ' || nullif(place_, ''), 'Through: ' || last_::text, nullif(note_, '')), '');
    IF p_id IS NULL THEN
      INSERT INTO ministry_ops (instance_id, ministry, title, detail, week_of, status, member_visible, created_by, area, repeats, repeat_until)
        VALUES (p_instance, 'calendar', title_, detail_, day_, 'todo', open_, me, area_, repeats_, until_) RETURNING id INTO made;
    ELSE
      SELECT * INTO old_ FROM ministry_ops WHERE id = p_id AND ministry = 'calendar' AND instance_id = p_instance AND archived_at IS NULL FOR UPDATE;
      IF old_.id IS NULL THEN RAISE EXCEPTION 'gone' USING ERRCODE = 'check_violation'; END IF;
      IF NOT coalesce(calendar_may(p_instance, coalesce(old_.area, old_.sent_by_unit, '')), false) THEN RAISE EXCEPTION 'not your area' USING ERRCODE = 'insufficient_privilege'; END IF;
      UPDATE ministry_ops SET title = title_, detail = detail_, week_of = day_, member_visible = open_, area = area_, repeats = repeats_, repeat_until = until_, updated_by = me, updated_at = now() WHERE id = p_id;
      made := p_id;
    END IF;
  ELSIF p_id IS NULL THEN
    INSERT INTO events (instance_id, created_by, title, event_date, ends_on, event_time, end_time, all_day, place, description, category, recurrence_rule, repeat_until)
      VALUES (p_instance, me, title_, day_, last_, nullif(from_, '')::time, nullif(to_, '')::time, from_ = '', place_, nullif(note_, ''), area_, repeats_, until_) RETURNING id INTO made;
  ELSE
    UPDATE events SET title = title_, event_date = day_, ends_on = last_, event_time = nullif(from_, '')::time, end_time = nullif(to_, '')::time, all_day = from_ = '', place = place_, description = nullif(note_, ''),
      category = area_, recurrence_rule = repeats_, repeat_until = until_, updated_by = me, updated_at = now() WHERE id = p_id AND instance_id = p_instance AND off_at IS NULL RETURNING id INTO made;
    IF made IS NULL THEN RAISE EXCEPTION 'gone' USING ERRCODE = 'check_violation'; END IF;
  END IF;
  IF p_send IS NOT NULL THEN INSERT INTO calendar_sends (id, sent_by, thing) VALUES (p_send, me, made); END IF;
  INSERT INTO audit_log (instance_id, user_id, action, entity_type, entity_id, from_value, to_value, note)
    VALUES (p_instance, me, CASE WHEN p_id IS NULL THEN 'create' ELSE 'update' END, 'calendar', made, CASE WHEN old_.id IS NOT NULL THEN jsonb_build_object('title', old_.title, 'day', old_.week_of, 'detail', old_.detail) END,
            jsonb_build_object('title', title_, 'day', day_, 'area', area_, 'repeats', repeats_, 'who', CASE WHEN open_ THEN 'church' ELSE 'team' END), 'calendar_save');
  RETURN made;
END $$;
/* Take one off: the whole of it, or only this one day of something that repeats. A church event that has happened is archived, never lost (0342). */
CREATE OR REPLACE FUNCTION public.calendar_off(p_id uuid, p_day date) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o ministry_ops; e events; me uuid := auth.uid();
BEGIN
  SELECT * INTO o FROM ministry_ops WHERE id = p_id AND ministry = 'calendar' AND archived_at IS NULL FOR UPDATE;
  IF o.id IS NOT NULL THEN
    IF NOT coalesce(calendar_may(o.instance_id, coalesce(o.area, o.sent_by_unit, '')), false) THEN RETURN false; END IF;
    IF p_day IS NOT NULL AND o.repeats <> 'none' THEN UPDATE ministry_ops SET skips = array_append(array_remove(skips, p_day), p_day), updated_by = me, updated_at = now() WHERE id = p_id;
    ELSIF o.week_of < church_today() THEN UPDATE ministry_ops SET archived_at = now(), archived_by = me WHERE id = p_id;
    ELSE DELETE FROM ministry_ops WHERE id = p_id; END IF;
    INSERT INTO audit_log (instance_id, user_id, action, entity_type, entity_id, from_value, to_value, note) VALUES (o.instance_id, me, 'delete', 'calendar', p_id, jsonb_build_object('title', o.title, 'day', o.week_of, 'detail', o.detail), jsonb_build_object('only', p_day), 'calendar_off');
    RETURN true;
  END IF;
  SELECT * INTO e FROM events WHERE id = p_id AND off_at IS NULL FOR UPDATE;
  IF e.id IS NULL OR NOT coalesce(calendar_may(e.instance_id, ''), false) THEN RETURN false; END IF;
  IF p_day IS NOT NULL AND coalesce(e.recurrence_rule, 'none') <> 'none' THEN UPDATE events SET skips = array_append(array_remove(skips, p_day), p_day), updated_by = me, updated_at = now() WHERE id = p_id;
  ELSE UPDATE events SET off_at = now(), updated_by = me, updated_at = now() WHERE id = p_id; END IF;
  INSERT INTO audit_log (instance_id, user_id, action, entity_type, entity_id, from_value, to_value, note) VALUES (e.instance_id, me, 'delete', 'calendar', p_id, jsonb_build_object('title', e.title, 'day', e.event_date), jsonb_build_object('only', p_day), 'calendar_off');
  RETURN true;
END $$;

/* What the church has that only its own functions tell: its events by ministry, special services, serving times and the bus, movie nights, what I am giving, and, for who oversees, rooms and projects. */
CREATE OR REPLACE FUNCTION public.calendar_church(p_instance uuid, p_from date, p_to date) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE inside boolean := coalesce(user_in_instance(p_instance), false); sees boolean := calendar_oversees(p_instance); out_ jsonb := '[]';
BEGIN
  IF auth.uid() IS NULL OR NOT is_church(p_instance) OR (NOT inside AND NOT EXISTS (SELECT 1 FROM ministry_members m WHERE m.instance_id = p_instance AND m.user_id = auth.uid())) THEN RETURN '[]'; END IF;
  out_ := out_ || (SELECT coalesce(jsonb_agg(jsonb_build_object('kind', 'church-event', 'id', o.id, 'title', o.title, 'detail', o.detail, 'day', o.week_of, 'area', coalesce(o.area, lower(o.sent_by_unit), ''), 'repeats', o.repeats, 'until', o.repeat_until, 'skips', o.skips,
        'mine', calendar_may(p_instance, coalesce(o.area, o.sent_by_unit, '')), 'read_from', o.read_from, 'team', NOT o.member_visible)), '[]')
      FROM ministry_ops o WHERE o.instance_id = p_instance AND o.ministry = 'calendar' AND o.archived_at IS NULL AND CASE WHEN o.member_visible THEN inside ELSE calendar_backstage(p_instance, coalesce(o.area, o.sent_by_unit, '')) END AND o.week_of <= p_to
        AND (CASE WHEN o.repeats = 'none' THEN coalesce(substring(o.detail FROM 'Through: (\d{4}-\d{2}-\d{2})')::date, o.week_of) >= p_from ELSE o.repeat_until IS NULL OR o.repeat_until >= p_from END));
  IF inside THEN
    out_ := out_ || (SELECT coalesce(jsonb_agg(jsonb_build_object('kind', 'service', 'id', s.id, 'title', coalesce(nullif(btrim(s.theme), ''), nullif(btrim(s.title), ''), 'Special service'), 'day', s.service_date, 'clock', s.start_time)), '[]')
      FROM church_service_programs s WHERE s.instance_id = p_instance AND s.status = 'published' AND s.service_date BETWEEN p_from AND p_to
        AND (s.service_type = 'special' OR (s.service_type = 'sunday' AND extract(dow FROM s.service_date) <> 0) OR (s.service_type = 'wednesday' AND extract(dow FROM s.service_date) <> 3)));
    out_ := out_ || (SELECT coalesce(jsonb_agg(jsonb_build_object('kind', 'movie', 'id', n.id, 'title', CASE WHEN n.show_title THEN n.title ELSE 'Movie night' END, 'starts_at', n.starts_at, 'minutes', n.minutes, 'place', n.place, 'off', n.status = 'called_off')), '[]')
      FROM church_movie_nights n WHERE n.instance_id = p_instance AND n.status IN ('open', 'called_off') AND n.starts_at >= church_moment(p_from, '00:00') AND n.starts_at < church_moment(p_to + 1, '00:00'));
    out_ := out_ || (SELECT coalesce(jsonb_agg(jsonb_build_object('kind', 'church-project', 'id', c.id, 'title', c.title, 'area', 'projects', 'day', coalesce(c.done_on, c.due_on), 'done', c.stage = 'done')), '[]')
      FROM church_projects c WHERE c.instance_id = p_instance AND c.removed_at IS NULL AND c.stage <> 'parked' AND coalesce(c.done_on, c.due_on) BETWEEN p_from AND p_to);
  END IF;
  -- Serving times and the bus: the same rows, by the same rule, as the Ministries page (serving_board: a member sees all, somebody on a team their own).
  out_ := out_ || (SELECT coalesce(jsonb_agg(jsonb_build_object('kind', 'serving', 'id', t.id, 'title', t.what, 'area', t.ministry, 'starts_at', t.starts_at, 'ends_at', t.ends_at, 'needs', t.needs, 'has', t.has, 'me', t.me)), '[]')
    FROM (SELECT a.id, a.ministry, a.what, a.starts_at, a.ends_at, a.needs, count(a.name) FILTER (WHERE a.answer <> 'no') AS has, coalesce(bool_or(a.person = auth.uid() AND a.answer <> 'no'), false) AS me
            FROM serving_all(p_instance, church_moment(p_from, '00:00'), church_moment(p_to + 1, '00:00')) a GROUP BY 1, 2, 3, 4, 5, 6) t WHERE inside OR on_the_team(p_instance, t.ministry, auth.uid()));
  out_ := out_ || (SELECT coalesce(jsonb_agg(jsonb_build_object('kind', 'clothes', 'id', g.id, 'title', CASE WHEN g.how = 'picked_up' THEN 'Pick up ' ELSE 'Drop off ' END || g.what, 'area', 'clothes', 'starts_at', g.pickup_at, 'agreed', g.meet_ok_at IS NOT NULL, 'me', true)), '[]')
    FROM church_clothes_gifts g WHERE g.instance_id = p_instance AND g.status = 'offered' AND g.pickup_at >= church_moment(p_from, '00:00') AND g.pickup_at < church_moment(p_to + 1, '00:00') AND (g.giver = auth.uid() OR church_area(p_instance, 'clothes')));
  IF sees THEN
    out_ := out_ || (SELECT coalesce(jsonb_agg(jsonb_build_object('kind', 'room', 'id', v.id, 'title', coalesce(nullif(btrim(v.event_title), ''), 'Room rented'), 'area', 'events', 'day', v.event_date, 'clock', v.start_time, 'clock_to', v.end_time, 'place', v.space_name, 'asked', v.status IN ('requested', 'reviewing'))), '[]')
      FROM venue_bookings v WHERE v.instance_id = p_instance AND v.status IN ('requested', 'reviewing', 'scheduled') AND v.event_date BETWEEN p_from AND p_to);
  END IF;
  RETURN out_;
END $$;

/* Everything with a day that this person may already read. SECURITY INVOKER: each table's own rules answer. { things, not_read }. */
CREATE OR REPLACE FUNCTION public.calendar_things(p_from date, p_to date, p_instance uuid DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path = public AS $$
DECLARE s text[]; got jsonb; things jsonb := '[]'; lost text[] := '{}'; c uuid;
  lists text[][] := ARRAY[
    ['event', $q$SELECT 'event' kind, id, instance_id inst, title, description note, event_date AS day, ends_on last, to_char(event_time, 'HH24:MI') clock, to_char(end_time, 'HH24:MI') clock_to, place, category area, coalesce(recurrence_rule, 'none') repeats, repeat_until AS until, skips, false done, true mine FROM events WHERE off_at IS NULL AND event_date <= $2 AND CASE WHEN coalesce(recurrence_rule, 'none') = 'none' THEN coalesce(ends_on, event_date) >= $1 ELSE repeat_until IS NULL OR repeat_until >= $1 END$q$],
    ['bill', $q$SELECT 'bill' kind, id, instance_id inst, name title, next_due AS day, frequency repeats, false done FROM recurring_obligations WHERE enabled AND next_due <= $2$q$],
    ['tax', $q$SELECT 'tax' kind, id, instance_id inst, name title, next_due AS day, frequency repeats, false done FROM tax_calendar WHERE enabled AND next_due <= $2$q$],
    ['owed', $q$SELECT 'owed' kind, id, instance_id inst, CASE WHEN direction = 'receivable' THEN 'Due to us' ELSE 'We owe' END || ': ' || coalesce(nullif(btrim(description), ''), 'see the record') title, due_date AS day FROM obligations WHERE lifecycle = 'open' AND rental_id IS NULL AND due_date BETWEEN $1 AND $2$q$],
    ['subscription', $q$SELECT 'subscription' kind, id, instance_id inst, service_name title, next_charge AS day, frequency repeats FROM subscriptions WHERE status IN ('active', 'trial') AND next_charge <= $2$q$],
    ['project', $q$SELECT 'project' kind, id, instance_id inst, title, start_date AS day, end_date last, domain area, status = 'done' done, blocker note FROM projects WHERE status <> 'declined' AND start_date <= $2 AND coalesce(end_date, start_date) >= $1$q$],
    ['task', $q$SELECT 'task' kind, id, instance_id inst, title, coalesce(start_date, due_date) AS day, due_date last, board_title area, status = 'done' done, status = 'blocked' stuck, owner note FROM board_tasks WHERE coalesce(start_date, due_date) <= $2 AND coalesce(due_date, start_date) >= $1$q$],
    ['build', $q$SELECT 'build' kind, id, instance_id inst, name title, starts_on AS day, finishes_on last, status = 'complete' done FROM dev_projects WHERE status <> 'archived' AND starts_on <= $2 AND coalesce(finishes_on, starts_on) >= $1$q$],
    ['work', $q$SELECT 'work' kind, m.id, m.instance_id inst, left(m.description, 120) title, m.scheduled_at starts_at, m.status = 'resolved' done FROM maintenance_requests m WHERE m.status <> 'declined' AND m.scheduled_at >= ($1::timestamp AT TIME ZONE 'America/Chicago') AND m.scheduled_at < (($2 + 1)::timestamp AT TIME ZONE 'America/Chicago')$q$],
    ['work order', $q$SELECT 'work' kind, w.id, w.instance_id inst, w.title, w.expected_on AS day, w.status = 'resolved' done FROM tenant_maintenance_requests w WHERE w.status NOT IN ('declined', 'cancelled') AND w.expected_on BETWEEN $1 AND $2$q$],
    ['stay', $q$SELECT 'stay' kind, s.id, s.instance_id inst, CASE WHEN s.kind = 'block' THEN 'Blacked out' ELSE 'Guest stay' END || coalesce(': ' || nullif(btrim(coalesce(r.display_name, r.address)), ''), '') title, s.check_in AS day, s.check_out last, s.status = 'requested' asked FROM door_stays s LEFT JOIN rentals r ON r.id = s.rental_id WHERE s.status IN ('requested', 'confirmed') AND s.check_in <= $2 AND s.check_out >= $1$q$],
    ['lease', $q$SELECT 'lease' kind, id, instance_id inst, 'Lease ends' || coalesce(': ' || nullif(btrim(concat_ws(' ', property_label, unit_label)), ''), '') title, lease_end AS day FROM rental_tenancies WHERE status = 'active' AND lease_end BETWEEN $1 AND $2$q$],
    ['move out', $q$SELECT 'lease' kind, id, instance_id inst, 'Moving out' || coalesce(': ' || nullif(btrim(concat_ws(' ', property_label, unit_label)), ''), '') title, moving_out_on AS day FROM rental_tenancies WHERE status = 'active' AND moving_out_on BETWEEN $1 AND $2$q$],
    ['paper', $q$SELECT 'paper' kind, id, instance_id inst, coalesce(title, 'A paper') || ' runs out' title, expires_on AS day FROM property_documents WHERE archived_at IS NULL AND expires_on BETWEEN $1 AND $2$q$],
    ['family paper', $q$SELECT 'paper' kind, id, instance_id inst, coalesce(label, 'A paper') || ' runs out' title, expires_on AS day FROM family_documents WHERE expires_on BETWEEN $1 AND $2$q$],
    ['conference', $q$SELECT 'conference' kind, id, instance_id inst, name title, start_date AS day, end_date last, location place FROM conferences WHERE status = 'active' AND start_date <= $2 AND coalesce(end_date, start_date) >= $1$q$],
    ['meeting', $q$SELECT 'meeting' kind, id, instance_id inst, title, ministry area, scheduled_at starts_at, duration_min minutes FROM ministry_meetings WHERE status IN ('scheduled', 'live') AND scheduled_at >= ($1::timestamp AT TIME ZONE 'America/Chicago') AND scheduled_at < (($2 + 1)::timestamp AT TIME ZONE 'America/Chicago')$q$],
    ['choir', $q$SELECT 'choir' kind, id, instance_id inst, coalesce(nullif(btrim(title), ''), 'Choir') title, 'choir' area, service_date AS day FROM choir_schedule WHERE service_date BETWEEN $1 AND $2$q$],
    ['workshop', $q$SELECT 'class' kind, id, instance_id inst, title, starts_at, ends_at, location_label place FROM workshop_events WHERE status IN ('open', 'sold-out') AND instance_id IS NOT NULL AND starts_at >= ($1::timestamp AT TIME ZONE 'America/Chicago') AND starts_at < (($2 + 1)::timestamp AT TIME ZONE 'America/Chicago')$q$],
    ['class', $q$SELECT 'class' kind, id, instance_id inst, coalesce(nullif(btrim(project), ''), 'Class') title, date_iso starts_at, location place FROM class_sessions WHERE NOT seed AND date_iso >= ($1::timestamp AT TIME ZONE 'America/Chicago') AND date_iso < (($2 + 1)::timestamp AT TIME ZONE 'America/Chicago')$q$]];
BEGIN
  IF auth.uid() IS NULL OR p_from IS NULL OR p_to < p_from OR p_to > p_from + 800 THEN RETURN jsonb_build_object('things', '[]'::jsonb, 'not_read', '[]'::jsonb); END IF;
  FOREACH s SLICE 1 IN ARRAY lists LOOP
    BEGIN
      EXECUTE format('SELECT coalesce(jsonb_agg(jsonb_strip_nulls(to_jsonb(x))), ''[]'') FROM (SELECT * FROM (%s) y WHERE ($3 IS NULL OR y.inst = $3) LIMIT 3000) x', s[2]) INTO got USING p_from, p_to, p_instance;
      things := things || got;
    EXCEPTION WHEN insufficient_privilege OR undefined_table OR undefined_column OR undefined_function THEN lost := lost || s[1];
    END;
  END LOOP;
  FOR c IN SELECT (x ->> 'instance')::uuid FROM jsonb_array_elements(calendar_mine()) x WHERE x ->> 'kind' = 'church' AND (p_instance IS NULL OR (x ->> 'instance')::uuid = p_instance) LOOP
    BEGIN
      things := things || (SELECT coalesce(jsonb_agg(jsonb_strip_nulls(y || jsonb_build_object('inst', c))), '[]') FROM jsonb_array_elements(calendar_church(c, p_from, p_to)) y);
    EXCEPTION WHEN OTHERS THEN lost := lost || 'the church'::text;
    END;
  END LOOP;
  RETURN jsonb_build_object('things', things, 'not_read', to_jsonb(lost));
END $$;
DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['calendar_may(uuid, text)', 'calendar_oversees(uuid)', 'calendar_backstage(uuid, text)', 'calendar_mine()', 'calendar_save(uuid, uuid, uuid, jsonb)', 'calendar_off(uuid, date)', 'calendar_church(uuid, date, date)', 'calendar_things(date, date, uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
COMMIT;
NOTIFY pgrst, 'reload schema';
