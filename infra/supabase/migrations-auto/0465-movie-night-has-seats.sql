-- =============================================================================
-- 0465 -- movie night, and the exact seat a person wants (DR-2583)
-- =============================================================================
-- Darrell, 2026-12-30: "a movie theater sort of space in the church app so people can...
-- give a $5 donation for a seat to a movie and pick the exact seat they want... we're
-- not turning anybody away, but if we have all the seats filled up, there wouldn't be a
-- space to sit down unless you donated."
--   1. church_movie_causes: what a night's gifts are for.
--   2. church_movie_nights: the movie, when, the room as rows of seats, and who gave
--      permission to show it. It cannot open without the permission being written.
--   3. church_movie_holds / church_movie_seats: who asked for which seat. One seat, one
--      hold: the key of the table says so, so two taps at once cannot both have it.
--   4. No card and no payment passes through here. A gift goes by the church's own ways to
--      give, and the office marks it received. Only the office sees an amount.
--   5. One calendar keeps every use of a room apart: a service, somebody's rental and a
--      movie night. The same day is fine; the same room at the same time never opens.
--   6. Somebody who gives nothing says they are coming, and sits where a seat is open.
-- IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
CREATE TABLE IF NOT EXISTS public.church_movie_causes (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  name        text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),
  why         text NOT NULL DEFAULT '' CHECK (char_length(why) <= 600),
  goal_cents  integer CHECK (goal_cents > 0),
  made_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS church_movie_causes_idx ON public.church_movie_causes (instance_id, made_at DESC);
CREATE TABLE IF NOT EXISTS public.church_movie_nights (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  title       text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 160),
  about       text NOT NULL DEFAULT '' CHECK (char_length(about) <= 1200),
  starts_at   timestamptz NOT NULL,
  space       text NOT NULL DEFAULT 'north-sanctuary' CHECK (space ~ '^(north|south)-[a-z]+$'), -- the names Campus Rentals uses
  minutes     integer NOT NULL DEFAULT 180 CHECK (minutes BETWEEN 30 AND 600),
  place       text NOT NULL DEFAULT '' CHECK (char_length(place) <= 160),
  room        jsonb NOT NULL DEFAULT '{"sections":[]}'::jsonb,
  min_cents   integer NOT NULL DEFAULT 500 CHECK (min_cents BETWEEN 0 AND 50000),
  hold_hours  integer NOT NULL DEFAULT 24 CHECK (hold_hours BETWEEN 1 AND 168),
  cause_id    uuid REFERENCES public.church_movie_causes(id) ON DELETE SET NULL,
  permission  text CHECK (permission IN ('event_license', 'church_license', 'maker_said_yes', 'public_domain', 'ours')),
  permission_note text NOT NULL DEFAULT '' CHECK (char_length(permission_note) <= 400),
  show_title  boolean NOT NULL DEFAULT false,
  status      text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'open', 'called_off', 'over')),
  made_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid(),
  made_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS church_movie_nights_idx ON public.church_movie_nights (instance_id, starts_at DESC);
CREATE TABLE IF NOT EXISTS public.church_movie_holds (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  night_id    uuid NOT NULL REFERENCES public.church_movie_nights(id) ON DELETE CASCADE,
  code        text NOT NULL UNIQUE,
  name        text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),
  reach       text NOT NULL CHECK (char_length(btrim(reach)) BETWEEN 5 AND 160),
  people      integer NOT NULL CHECK (people BETWEEN 1 AND 10),
  gift_cents  integer NOT NULL DEFAULT 0 CHECK (gift_cents BETWEEN 0 AND 10000000),
  got_cents   integer CHECK (got_cents BETWEEN 0 AND 10000000),
  got_at      timestamptz,
  got_by      uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  came_at     timestamptz,
  let_go_at   timestamptz,
  asked_at    timestamptz NOT NULL DEFAULT now(),
  until       timestamptz -- given by then, or the seats open again; NULL is kept
);
CREATE INDEX IF NOT EXISTS church_movie_holds_idx ON public.church_movie_holds (night_id, asked_at);
CREATE TABLE IF NOT EXISTS public.church_movie_seats (
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  night_id    uuid NOT NULL REFERENCES public.church_movie_nights(id) ON DELETE CASCADE,
  seat        text NOT NULL,
  hold_id     uuid NOT NULL REFERENCES public.church_movie_holds(id) ON DELETE CASCADE,
  PRIMARY KEY (night_id, seat)
);
CREATE INDEX IF NOT EXISTS church_movie_seats_hold_idx ON public.church_movie_seats (hold_id);

ALTER TABLE public.church_movie_causes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_movie_nights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_movie_holds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_movie_seats ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.church_movie_causes, public.church_movie_nights, public.church_movie_holds, public.church_movie_seats FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.church_movie_causes, public.church_movie_nights TO authenticated;
GRANT SELECT ON public.church_movie_holds, public.church_movie_seats TO authenticated;
DROP POLICY IF EXISTS church_movie_causes_run ON public.church_movie_causes;
CREATE POLICY church_movie_causes_run ON public.church_movie_causes TO authenticated USING (church_area(instance_id, 'events')) WITH CHECK (church_area(instance_id, 'events'));
DROP POLICY IF EXISTS church_movie_nights_run ON public.church_movie_nights;
CREATE POLICY church_movie_nights_run ON public.church_movie_nights TO authenticated USING (church_area(instance_id, 'events')) WITH CHECK (church_area(instance_id, 'events'));
DROP POLICY IF EXISTS church_movie_holds_office ON public.church_movie_holds; -- it carries amounts: the office only
CREATE POLICY church_movie_holds_office ON public.church_movie_holds FOR SELECT TO authenticated USING (church_office(instance_id));
DROP POLICY IF EXISTS church_movie_seats_run ON public.church_movie_seats;
CREATE POLICY church_movie_seats_run ON public.church_movie_seats FOR SELECT TO authenticated USING (church_area(instance_id, 'events'));

/* Every seat of a room: 'section-row-seat', counted from 1. A room is {sections:[{name, rows:[12,14]}], off:['1-2-3']}. */
CREATE OR REPLACE FUNCTION public.movie_room_seats(p_room jsonb) RETURNS TABLE (seat text) LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT x.id FROM (
    SELECT s.n || '-' || r.n || '-' || k AS id
      FROM jsonb_array_elements(CASE WHEN jsonb_typeof(p_room -> 'sections') = 'array' THEN p_room -> 'sections' ELSE '[]' END) WITH ORDINALITY s(v, n),
           jsonb_array_elements_text(CASE WHEN jsonb_typeof(s.v -> 'rows') = 'array' THEN s.v -> 'rows' ELSE '[]' END) WITH ORDINALITY r(c, n),
           generate_series(1, CASE WHEN r.c ~ '^\d{1,2}$' THEN least(r.c::int, 60) ELSE 0 END) k
     WHERE s.n <= 8 AND r.n <= 60) x
   WHERE NOT coalesce(p_room -> 'off' ? x.id, false)
$$;

/* Every time a room is held: the services, what is rented, and the movie nights. A rental with no times holds its whole day. */
CREATE OR REPLACE FUNCTION public.church_room_times(p_instance uuid) RETURNS TABLE (id uuid, kind text, title text, space text, starts timestamptz, ends timestamptz, sure boolean) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT n.id, 'movie', n.title, n.space, n.starts_at, n.starts_at + make_interval(mins => n.minutes), n.status = 'open' FROM church_movie_nights n WHERE n.instance_id = p_instance AND n.status IN ('open', 'draft')
  UNION ALL
  SELECT s.id, 'service', coalesce(nullif(btrim(s.title), ''), 'Service'), 'north-sanctuary', t.at, t.at + make_interval(mins => greatest(30, least(600, coalesce(nullif(s.target_minutes, 0), nullif((SELECT sum(g.planned_minutes)::int FROM church_service_segments g WHERE g.program_id = s.id), 0), 150)))), true
    FROM church_service_programs s CROSS JOIN LATERAL (SELECT (s.service_date + CASE WHEN s.start_time ~ '^([01]?\d|2[0-3]):[0-5]\d$' THEN s.start_time::time END) AT TIME ZONE 'America/Chicago' AS at) t
   WHERE s.instance_id = p_instance AND s.status <> 'archived' AND t.at IS NOT NULL
  UNION ALL
  SELECT b.id, 'rental', coalesce(nullif(btrim(b.event_title), ''), initcap(b.event_type)), b.space_id,
         (b.event_date + CASE WHEN w.ok THEN b.start_time::time ELSE '00:00' END) AT TIME ZONE 'America/Chicago', CASE WHEN w.ok THEN (b.event_date + b.end_time::time) AT TIME ZONE 'America/Chicago' ELSE (b.event_date + 1)::timestamp AT TIME ZONE 'America/Chicago' END, b.status = 'scheduled'
    FROM venue_bookings b CROSS JOIN LATERAL (SELECT CASE WHEN b.start_time ~ '^([01]?\d|2[0-3]):[0-5]\d$' AND b.end_time ~ '^([01]?\d|2[0-3]):[0-5]\d$' THEN b.end_time::time > b.start_time::time ELSE false END AS ok) w
   WHERE b.instance_id = p_instance AND b.status IN ('requested', 'reviewing', 'scheduled') AND b.event_date IS NOT NULL
$$;
/* One room, or a whole campus that holds every room in it. */
CREATE OR REPLACE FUNCTION public.church_same_room(a text, b text) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT a = b OR (split_part(a, '-', 1) = split_part(b, '-', 1) AND (a LIKE '%-whole' OR b LIKE '%-whole'))
$$;
/* The same, for whoever runs movie nights or rentals to look at before choosing a day. */
CREATE OR REPLACE FUNCTION public.church_rooms_held(p_instance uuid, p_from date, p_to date) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'kind', t.kind, 'title', t.title, 'space', t.space, 'starts', t.starts, 'ends', t.ends, 'sure', t.sure) ORDER BY t.starts), '[]')
    FROM church_room_times(p_instance) t
   WHERE church_area(p_instance, 'events') AND p_to - p_from BETWEEN 0 AND 400 AND t.starts < (p_to + 1)::timestamp AT TIME ZONE 'America/Chicago' AND t.ends > p_from::timestamp AT TIME ZONE 'America/Chicago'
$$;

/* A night opens only when it may be shown, and a seat somebody holds is never taken out of the room. */
CREATE OR REPLACE FUNCTION public.movie_night_is_right() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE other text;
BEGIN
  IF NEW.cause_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM church_movie_causes c WHERE c.id = NEW.cause_id AND c.instance_id = NEW.instance_id) THEN
    RAISE EXCEPTION 'that cause is not this church''s' USING ERRCODE = 'check_violation'; END IF;
  IF TG_OP = 'UPDATE' AND NEW.instance_id <> OLD.instance_id THEN RAISE EXCEPTION 'a night stays with its church' USING ERRCODE = 'check_violation'; END IF;
  IF NEW.status = 'open' THEN
    IF NEW.permission IS NULL OR btrim(NEW.permission_note) = '' THEN RAISE EXCEPTION 'permission: write down who gave permission to show it' USING ERRCODE = 'check_violation'; END IF;
    IF NEW.permission = 'church_license' AND (NEW.min_cents > 0 OR NEW.show_title) THEN
      RAISE EXCEPTION 'church_license: the yearly church license covers no gift for a seat and no naming the movie to the public' USING ERRCODE = 'check_violation'; END IF;
    IF NOT EXISTS (SELECT 1 FROM movie_room_seats(NEW.room)) THEN RAISE EXCEPTION 'room: set the rows first' USING ERRCODE = 'check_violation'; END IF;
    IF TG_OP = 'INSERT' OR (OLD.status, OLD.starts_at, OLD.minutes, OLD.space) IS DISTINCT FROM (NEW.status, NEW.starts_at, NEW.minutes, NEW.space) THEN
      SELECT t.title INTO other FROM church_room_times(NEW.instance_id) t
       WHERE t.id <> NEW.id AND t.sure AND church_same_room(t.space, NEW.space) AND t.starts < NEW.starts_at + make_interval(mins => NEW.minutes) AND t.ends > NEW.starts_at ORDER BY t.starts LIMIT 1;
      IF other IS NOT NULL THEN RAISE EXCEPTION 'clash: %', other USING ERRCODE = 'check_violation'; END IF;
    END IF;
    IF NEW.min_cents > 0 AND NEW.cause_id IS NULL THEN RAISE EXCEPTION 'cause: say what the gifts are for' USING ERRCODE = 'check_violation'; END IF;
  END IF;
  IF TG_OP = 'UPDATE' AND NEW.room IS DISTINCT FROM OLD.room AND EXISTS (
    SELECT 1 FROM church_movie_seats s JOIN church_movie_holds h ON h.id = s.hold_id
     WHERE s.night_id = NEW.id AND h.let_go_at IS NULL AND (h.until IS NULL OR h.until > now()) AND NOT EXISTS (SELECT 1 FROM movie_room_seats(NEW.room) r WHERE r.seat = s.seat)) THEN
    RAISE EXCEPTION 'held: somebody already has a seat you took out' USING ERRCODE = 'check_violation'; END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS movie_night_is_right ON public.church_movie_nights;
CREATE TRIGGER movie_night_is_right BEFORE INSERT OR UPDATE ON public.church_movie_nights FOR EACH ROW EXECUTE FUNCTION public.movie_night_is_right();

/* What anybody may see: the night, the room, and which seats are gone. Never who has one. */
CREATE OR REPLACE FUNCTION public.movie_nights_open() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', n.id, 'title', CASE WHEN n.show_title THEN n.title ELSE 'Movie night' END, 'about', n.about, 'starts_at', n.starts_at, 'minutes', n.minutes, 'place', n.place,
      'room', n.room, 'min_cents', n.min_cents, 'hold_hours', n.hold_hours, 'status', n.status,
      'cause', (SELECT jsonb_build_object('name', c.name, 'why', c.why, 'goal_cents', c.goal_cents, 'got_cents', (SELECT coalesce(sum(h.got_cents), 0) FROM church_movie_holds h JOIN church_movie_nights m ON m.id = h.night_id WHERE m.cause_id = c.id)) FROM church_movie_causes c WHERE c.id = n.cause_id),
      'taken', (SELECT coalesce(jsonb_agg(s.seat), '[]') FROM church_movie_seats s JOIN church_movie_holds h ON h.id = s.hold_id WHERE s.night_id = n.id AND h.let_go_at IS NULL AND (h.until IS NULL OR h.until > now()))) ORDER BY n.starts_at), '[]')
    FROM church_movie_nights n JOIN instances i ON i.id = n.instance_id
   WHERE i.slug = 'colg' AND i.instance_type = 'church' AND n.status IN ('open', 'called_off') AND n.starts_at > now() - interval '3 hours'
$$;

/* Ask for these exact seats, or, with no seat named, say how many are coming to sit where one is open. */
CREATE OR REPLACE FUNCTION public.movie_seats_ask(p_night uuid, p_name text, p_reach text, p_seats text[], p_people integer, p_gift_cents integer) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n church_movie_nights; want text[]; gone text[]; k text; made church_movie_holds; same text;
BEGIN
  SELECT x.* INTO n FROM church_movie_nights x JOIN instances i ON i.id = x.instance_id
   WHERE x.id = p_night AND x.status = 'open' AND x.starts_at > now() - interval '1 hour' AND i.slug = 'colg' AND i.instance_type = 'church' FOR UPDATE OF x; -- one at a time
  IF n.id IS NULL THEN RETURN jsonb_build_object('ok', false, 'why', 'closed'); END IF;
  IF coalesce(btrim(p_name), '') = '' OR char_length(btrim(p_name)) > 120 OR NOT (btrim(coalesce(p_reach, '')) ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' OR length(regexp_replace(coalesce(p_reach, ''), '\D', '', 'g')) BETWEEN 10 AND 15) OR char_length(p_reach) > 160 THEN
    RETURN jsonb_build_object('ok', false, 'why', 'who'); END IF;
  SELECT coalesce(array_agg(DISTINCT s), '{}') INTO want FROM unnest(coalesce(p_seats, '{}')) s;
  IF cardinality(want) > 10 OR (cardinality(want) = 0 AND coalesce(p_people, 0) NOT BETWEEN 1 AND 10) THEN RETURN jsonb_build_object('ok', false, 'why', 'many'); END IF;
  IF EXISTS (SELECT 1 FROM unnest(want) s WHERE s NOT IN (SELECT r.seat FROM movie_room_seats(n.room) r)) THEN RETURN jsonb_build_object('ok', false, 'why', 'seat'); END IF;
  IF cardinality(want) > 0 AND coalesce(p_gift_cents, 0) < n.min_cents * cardinality(want) THEN RETURN jsonb_build_object('ok', false, 'why', 'gift'); END IF;
  same := CASE WHEN p_reach LIKE '%@%' THEN lower(btrim(p_reach)) ELSE right(regexp_replace(p_reach, '\D', '', 'g'), 10) END;
  IF (SELECT coalesce(sum(h.people), 0) FROM church_movie_holds h WHERE h.night_id = n.id AND h.reach = same AND h.let_go_at IS NULL AND (h.until IS NULL OR h.until > now())) + greatest(cardinality(want), coalesce(p_people, 0)) > 10 THEN
    RETURN jsonb_build_object('ok', false, 'why', 'many'); END IF;
  -- Nobody can empty the room by tapping fast: this many people asking in ten minutes, and it rests.
  IF (SELECT coalesce(sum(h.people), 0) FROM church_movie_holds h WHERE h.night_id = n.id AND h.got_at IS NULL AND h.asked_at > now() - interval '10 minutes') >= 150 THEN RETURN jsonb_build_object('ok', false, 'why', 'rest'); END IF;
  DELETE FROM church_movie_seats s USING church_movie_holds h WHERE h.id = s.hold_id AND s.night_id = n.id AND (h.let_go_at IS NOT NULL OR h.until <= now());
  SELECT array_agg(s.seat) INTO gone FROM church_movie_seats s WHERE s.night_id = n.id AND s.seat = ANY (want);
  IF gone IS NOT NULL THEN RETURN jsonb_build_object('ok', false, 'why', 'taken', 'seats', to_jsonb(gone)); END IF;
  k := (SELECT string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + get_byte(b, g) % 31, 1), '') FROM (SELECT uuid_send(gen_random_uuid()) AS b) u, unnest(ARRAY[0, 1, 2, 3, 4, 5, 10, 11]) g);
  INSERT INTO church_movie_holds (instance_id, night_id, code, name, reach, people, gift_cents, until)
    VALUES (n.instance_id, n.id, k, btrim(p_name), same, CASE WHEN cardinality(want) > 0 THEN cardinality(want) ELSE p_people END, CASE WHEN cardinality(want) > 0 THEN coalesce(p_gift_cents, 0) ELSE 0 END,
            CASE WHEN cardinality(want) > 0 AND n.min_cents > 0 THEN greatest(least(now() + make_interval(hours => n.hold_hours), n.starts_at), now() + interval '30 minutes') END) RETURNING * INTO made;
  INSERT INTO church_movie_seats (instance_id, night_id, seat, hold_id) SELECT n.instance_id, n.id, s, made.id FROM unnest(want) s;
  RETURN jsonb_build_object('ok', true, 'code', made.code, 'until', made.until);
END $$;

/* The person's own code opens their own seats: no name or number is told back. */
CREATE OR REPLACE FUNCTION public.movie_seats_mine(p_code text) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object('code', h.code, 'night', n.id, 'title', CASE WHEN n.show_title THEN n.title ELSE 'Movie night' END, 'starts_at', n.starts_at, 'place', n.place, 'room', n.room, 'people', h.people, 'gift_cents', h.gift_cents, 'until', h.until,
      'seats', (SELECT coalesce(jsonb_agg(s.seat ORDER BY s.seat), '[]') FROM church_movie_seats s WHERE s.hold_id = h.id),
      'state', CASE WHEN n.status = 'called_off' THEN 'called_off' WHEN h.let_go_at IS NOT NULL THEN 'let_go' WHEN h.got_at IS NOT NULL THEN 'got' WHEN h.until <= now() THEN 'ran_out' WHEN h.until IS NULL THEN 'kept' ELSE 'waiting' END)
    FROM church_movie_holds h JOIN church_movie_nights n ON n.id = h.night_id WHERE h.code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'))
$$;
CREATE OR REPLACE FUNCTION public.movie_seats_let_go(p_code text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE h uuid;
BEGIN
  UPDATE church_movie_holds SET let_go_at = now() WHERE code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')) AND let_go_at IS NULL AND got_at IS NULL AND came_at IS NULL RETURNING id INTO h;
  DELETE FROM church_movie_seats WHERE hold_id = h;
  RETURN h IS NOT NULL;
END $$;

/* Who is coming, for whoever runs the night. An amount is told only to the office. */
CREATE OR REPLACE FUNCTION public.movie_night_list(p_night uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', h.id, 'code', h.code, 'name', h.name, 'reach', h.reach, 'people', h.people, 'asked_at', h.asked_at, 'until', h.until, 'came_at', h.came_at, 'got', h.got_at IS NOT NULL,
      'seats', (SELECT coalesce(jsonb_agg(s.seat ORDER BY s.seat), '[]') FROM church_movie_seats s WHERE s.hold_id = h.id))
      || CASE WHEN church_office(h.instance_id) THEN jsonb_build_object('gift_cents', h.gift_cents, 'got_cents', h.got_cents) ELSE '{}' END ORDER BY lower(h.name)), '[]')
    FROM church_movie_holds h WHERE h.night_id = p_night AND church_area(h.instance_id, 'events') AND h.let_go_at IS NULL AND (h.until IS NULL OR h.until > now())
$$;
/* 'got' (the office only), 'came', 'not_here', 'let_go'. */
CREATE OR REPLACE FUNCTION public.movie_hold_mark(p_hold uuid, p_what text, p_cents integer DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE h church_movie_holds;
BEGIN
  SELECT * INTO h FROM church_movie_holds WHERE id = p_hold FOR UPDATE;
  IF h.id IS NULL OR NOT church_area(h.instance_id, 'events') OR (p_what = 'got' AND NOT church_office(h.instance_id)) THEN RAISE EXCEPTION 'only whoever runs the night, and only the office for a gift' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_what = 'got' THEN
    IF p_cents IS NULL OR p_cents < 1 THEN RAISE EXCEPTION 'how much came' USING ERRCODE = 'check_violation'; END IF;
    IF h.let_go_at IS NOT NULL OR (h.gift_cents > 0 AND NOT EXISTS (SELECT 1 FROM church_movie_seats s WHERE s.hold_id = h.id)) THEN
      RAISE EXCEPTION 'gone: those seats were let go' USING ERRCODE = 'check_violation'; END IF;
    UPDATE church_movie_holds SET got_cents = p_cents, got_at = coalesce(got_at, now()), got_by = auth.uid(), until = NULL WHERE id = h.id;
  ELSIF p_what = 'came' THEN UPDATE church_movie_holds SET came_at = coalesce(came_at, now()) WHERE id = h.id;
  ELSIF p_what = 'not_here' THEN UPDATE church_movie_holds SET came_at = NULL WHERE id = h.id;
  ELSIF p_what = 'let_go' THEN
    IF h.got_at IS NOT NULL AND NOT church_office(h.instance_id) THEN RAISE EXCEPTION 'they gave: the office decides' USING ERRCODE = 'insufficient_privilege'; END IF;
    UPDATE church_movie_holds SET let_go_at = now() WHERE id = h.id; DELETE FROM church_movie_seats WHERE hold_id = h.id;
  ELSE RAISE EXCEPTION 'not one of them' USING ERRCODE = 'check_violation'; END IF;
END $$;
DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['church_room_times(uuid)', 'church_same_room(text, text)', 'church_rooms_held(uuid, date, date)', 'movie_room_seats(jsonb)', 'movie_night_is_right()', 'movie_nights_open()', 'movie_seats_ask(uuid, text, text, text[], integer, integer)', 'movie_seats_mine(text)', 'movie_seats_let_go(text)', 'movie_night_list(uuid)', 'movie_hold_mark(uuid, text, integer)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
  END LOOP;
  FOREACH f IN ARRAY ARRAY['movie_nights_open()', 'movie_seats_ask(uuid, text, text, text[], integer, integer)', 'movie_seats_mine(text)', 'movie_seats_let_go(text)'] LOOP
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO anon, authenticated', f);
  END LOOP;
END $$;
GRANT EXECUTE ON FUNCTION public.church_rooms_held(uuid, date, date), public.movie_night_list(uuid), public.movie_hold_mark(uuid, text, integer) TO authenticated;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
COMMIT;
