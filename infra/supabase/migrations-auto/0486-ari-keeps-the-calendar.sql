-- 0486: Ari keeps the calendar (DR-2630). Darrell 2026-12-31: "the calendar is supposed to be populated by the events and the things that are
-- all the way around the website... the flyers... letting people edit it or delete it... if someone edits or deletes it after the fact, Ari
-- should notice that and recognize, okay, I'm not putting that back... And then there'll be a log or record for that as well."
--   calendar_book: what Ari found, once each, where he found it, and what became of it. What he puts up is an ordinary calendar row, so the
--   same people change it or take it off in the same way (0483). A row somebody changed is theirs from then on; one taken off stays off.
--   calendar_log: every one of those, in order, with who.
BEGIN;
SET LOCAL check_function_bodies = off;
ALTER TABLE public.ministry_ops ADD COLUMN IF NOT EXISTS picture_site text;
ALTER TABLE public.ministry_ops DROP CONSTRAINT IF EXISTS ministry_ops_picture_site_check;
ALTER TABLE public.ministry_ops ADD CONSTRAINT ministry_ops_picture_site_check CHECK (picture_site IS NULL OR (length(picture_site) <= 300 AND picture_site ~* '^/uploads/[0-9]/[0-9]/[0-9]/[0-9]/[0-9]+/[A-Za-z0-9._/-]+\.(jpe?g|png|gif|webp)$' AND picture_site !~ '\.\.'));
COMMENT ON COLUMN public.ministry_ops.picture_site IS 'The flyer, as the church''s own website holds it (0486, DR-2630).';

CREATE TABLE IF NOT EXISTS public.calendar_book (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  key         text NOT NULL CHECK (length(key) BETWEEN 3 AND 200),
  found_in    text NOT NULL DEFAULT '' CHECK (length(found_in) <= 200),
  title       text NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 200),
  day         date NOT NULL,
  event_id    uuid,
  state       text NOT NULL DEFAULT 'on' CHECK (state IN ('on', 'theirs', 'off', 'already')),
  first_at    timestamptz NOT NULL DEFAULT now(),
  seen_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (instance_id, key)
);
COMMENT ON COLUMN public.calendar_book.state IS 'on: Ari put it up and keeps it right. theirs: a person changed it, so it is left as they made it. off: a person took it off, so it is never put back. already: a person had it on first.';
CREATE INDEX IF NOT EXISTS calendar_book_event_idx ON public.calendar_book (event_id);
CREATE TABLE IF NOT EXISTS public.calendar_log (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  at          timestamptz NOT NULL DEFAULT now(),
  who         uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  by_ari      boolean NOT NULL DEFAULT false,
  did         text NOT NULL CHECK (did IN ('put on', 'changed', 'taken off', 'left off')),
  title       text NOT NULL,
  day         date,
  words       text NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS calendar_log_idx ON public.calendar_log (instance_id, at DESC);
ALTER TABLE public.calendar_book ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.calendar_book, public.calendar_log FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.calendar_book, public.calendar_log TO authenticated;
DROP POLICY IF EXISTS calendar_book_read ON public.calendar_book;
CREATE POLICY calendar_book_read ON public.calendar_book FOR SELECT TO authenticated USING (public.calendar_oversees(instance_id));
DROP POLICY IF EXISTS calendar_log_read ON public.calendar_log;
CREATE POLICY calendar_log_read ON public.calendar_log FOR SELECT TO authenticated USING (public.calendar_oversees(instance_id));

/* Every calendar row that goes on, changes or comes off is written down, whichever door it came through. */
CREATE OR REPLACE FUNCTION public.calendar_is_written_down() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE ari boolean := coalesce(current_setting('poetech.ari', true), '') = 'yes'; me uuid := auth.uid(); o ministry_ops; d text; w text := '';
BEGIN
  o := CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
  IF o.ministry <> 'calendar' THEN RETURN NULL; END IF;
  IF TG_OP = 'INSERT' THEN d := 'put on';
  ELSIF TG_OP = 'DELETE' OR (OLD.archived_at IS NULL AND NEW.archived_at IS NOT NULL) THEN d := 'taken off';
  ELSIF OLD.archived_at IS NOT NULL AND NEW.archived_at IS NULL THEN d := 'put on';
  ELSIF (OLD.title, OLD.detail, OLD.week_of, OLD.member_visible, OLD.area, OLD.repeats, OLD.repeat_until, OLD.skips) IS DISTINCT FROM (NEW.title, NEW.detail, NEW.week_of, NEW.member_visible, NEW.area, NEW.repeats, NEW.repeat_until, NEW.skips) THEN
    d := 'changed';
    w := concat_ws(', ', CASE WHEN OLD.title <> NEW.title THEN 'was ' || OLD.title END, CASE WHEN OLD.week_of <> NEW.week_of THEN 'was on ' || to_char(OLD.week_of, 'FMMon FMDD, YYYY') END);
  ELSE RETURN NULL; END IF;
  IF NOT EXISTS (SELECT 1 FROM instances WHERE id = o.instance_id) THEN RETURN NULL; END IF; -- the whole church is going
  INSERT INTO calendar_log (instance_id, who, by_ari, did, title, day, words) VALUES (o.instance_id, me, ari, d, left(o.title, 200), o.week_of, left(w, 400));
  IF NOT ari AND d = 'taken off' THEN UPDATE calendar_book SET state = 'off' WHERE event_id = o.id;
  ELSIF NOT ari AND d = 'changed' THEN UPDATE calendar_book SET state = 'theirs' WHERE event_id = o.id AND state = 'on';
  ELSIF NOT ari AND TG_OP = 'UPDATE' AND d = 'put on' THEN UPDATE calendar_book SET state = 'theirs' WHERE event_id = o.id; END IF;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.calendar_is_written_down() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS calendar_is_written_down ON public.ministry_ops;
CREATE TRIGGER calendar_is_written_down AFTER INSERT OR UPDATE OR DELETE ON public.ministry_ops FOR EACH ROW EXECUTE FUNCTION public.calendar_is_written_down();

CREATE OR REPLACE FUNCTION public.plain_words(p text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT btrim(regexp_replace(regexp_replace(lower(coalesce(p, '')), '[^a-z0-9]+', ' ', 'g'), '\m(the|a|an|and|of|in|at|our|church|service|worship|celebration|praise|annual|day|meeting)\M', '', 'g')) $$;
REVOKE ALL ON FUNCTION public.plain_words(text) FROM PUBLIC, anon;
/* One event told in two ways: every telling word of the shorter name is in the longer. */
CREATE OR REPLACE FUNCTION public.same_event(a text, b text) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  WITH x AS (SELECT array_remove(regexp_split_to_array(plain_words(a), '\s+'), '') p, array_remove(regexp_split_to_array(plain_words(b), '\s+'), '') q)
  SELECT lower(btrim(a)) = lower(btrim(b)) OR (cardinality(p) > 0 AND cardinality(q) > 0 AND (p <@ q OR q <@ p)) FROM x $$;
REVOKE ALL ON FUNCTION public.same_event(text, text) FROM PUBLIC, anon;

/* What was found, put on its day. Each: { key, title, day, last, time, place, note, picture, found_in }. Only the lane calls this. */
CREATE OR REPLACE FUNCTION public.calendar_gather(p_slug text, p_things jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c uuid; t jsonb; b calendar_book; o ministry_ops; day_ date; last_ date; title_ text; detail_ text; pic text; made uuid; n_on int := 0; n_changed int := 0; n_left int := 0; n_same int := 0;
BEGIN
  SELECT id INTO c FROM instances WHERE slug = lower(btrim(p_slug)) AND instance_type = 'church';
  IF c IS NULL THEN RAISE EXCEPTION 'calendar_gather: no church with that name'; END IF;
  IF jsonb_typeof(p_things) IS DISTINCT FROM 'array' OR jsonb_array_length(p_things) > 2000 THEN RAISE EXCEPTION 'calendar_gather: a list, 2000 at most'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('calendar_gather'));
  PERFORM set_config('poetech.ari', 'yes', true);
  FOR t IN SELECT * FROM jsonb_array_elements(p_things) LOOP
    title_ := left(btrim(coalesce(t ->> 'title', '')), 200);
    BEGIN day_ := (t ->> 'day')::date; last_ := nullif(t ->> 'last', '')::date; EXCEPTION WHEN OTHERS THEN day_ := NULL; END;
    CONTINUE WHEN title_ = '' OR day_ IS NULL OR length(coalesce(t ->> 'key', '')) NOT BETWEEN 3 AND 200;
    pic := nullif(t ->> 'picture', '');
    detail_ := nullif(concat_ws(E'\n', 'Time: ' || nullif(left(btrim(t ->> 'time'), 60), ''), 'Place: ' || nullif(left(btrim(t ->> 'place'), 120), ''), 'Through: ' || CASE WHEN last_ > day_ THEN last_::text END, nullif(left(btrim(t ->> 'note'), 600), '')), '');
    SELECT * INTO b FROM calendar_book WHERE instance_id = c AND key = t ->> 'key' FOR UPDATE;
    IF b.id IS NOT NULL THEN
      UPDATE calendar_book SET seen_at = now() WHERE id = b.id;
      IF b.state = 'off' THEN
        n_left := n_left + 1;
        IF NOT EXISTS (SELECT 1 FROM calendar_log WHERE instance_id = c AND did = 'left off' AND title = b.title AND day = b.day) THEN
          INSERT INTO calendar_log (instance_id, by_ari, did, title, day, words) VALUES (c, true, 'left off', b.title, b.day, 'Somebody took it off, so it was not put back.');
        END IF;
        CONTINUE;
      END IF;
      SELECT * INTO o FROM ministry_ops WHERE id = b.event_id;
      IF o.id IS NOT NULL AND pic IS NOT NULL AND o.picture_site IS DISTINCT FROM pic AND (o.picture_site IS NULL OR b.state = 'on') THEN UPDATE ministry_ops SET picture_site = pic WHERE id = o.id; END IF;
      IF b.state <> 'on' OR o.id IS NULL THEN n_same := n_same + 1; CONTINUE; END IF;
      IF (o.title, o.detail, o.week_of) IS DISTINCT FROM (title_, detail_, day_) THEN
        UPDATE ministry_ops SET title = title_, detail = detail_, week_of = day_, updated_at = now() WHERE id = o.id;
        UPDATE calendar_book SET title = title_, day = day_ WHERE id = b.id;
        n_changed := n_changed + 1;
      ELSE n_same := n_same + 1; END IF;
      CONTINUE;
    END IF;
    -- Somebody took the same event off already, under another telling of it: it stays off.
    IF EXISTS (SELECT 1 FROM calendar_book x WHERE x.instance_id = c AND x.day = day_ AND x.state = 'off' AND same_event(x.title, title_))
       OR EXISTS (SELECT 1 FROM ministry_ops x WHERE x.instance_id = c AND x.ministry = 'calendar' AND x.week_of = day_ AND x.archived_at IS NOT NULL AND same_event(x.title, title_)) THEN
      INSERT INTO calendar_book (instance_id, key, found_in, title, day, state) VALUES (c, t ->> 'key', left(coalesce(t ->> 'found_in', ''), 200), title_, day_, 'off');
      n_left := n_left + 1;
      CONTINUE;
    END IF;
    -- It is on its day already: it only gains its flyer.
    SELECT * INTO o FROM ministry_ops x WHERE x.instance_id = c AND x.ministry = 'calendar' AND x.week_of = day_ AND x.archived_at IS NULL AND same_event(x.title, title_) ORDER BY x.created_at LIMIT 1;
    IF o.id IS NOT NULL THEN
      IF pic IS NOT NULL AND o.picture_site IS NULL THEN UPDATE ministry_ops SET picture_site = pic WHERE id = o.id; END IF;
      INSERT INTO calendar_book (instance_id, key, found_in, title, day, event_id, state) VALUES (c, t ->> 'key', left(coalesce(t ->> 'found_in', ''), 200), title_, day_, o.id, 'already');
      n_same := n_same + 1;
      CONTINUE;
    END IF;
    INSERT INTO ministry_ops (instance_id, ministry, title, detail, week_of, status, member_visible, picture_site) VALUES (c, 'calendar', title_, detail_, day_, 'todo', true, pic) RETURNING id INTO made;
    INSERT INTO calendar_book (instance_id, key, found_in, title, day, event_id) VALUES (c, t ->> 'key', left(coalesce(t ->> 'found_in', ''), 200), title_, day_, made);
    n_on := n_on + 1;
  END LOOP;
  PERFORM set_config('poetech.ari', '', true);
  RETURN jsonb_build_object('put_on', n_on, 'changed', n_changed, 'left_off', n_left, 'the_same', n_same);
END $$;
REVOKE ALL ON FUNCTION public.calendar_gather(text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.calendar_gather(text, jsonb) TO service_role;

/* The record, for whoever oversees the calendar. */
CREATE OR REPLACE FUNCTION public.calendar_record(p_instance uuid, p_before bigint DEFAULT NULL) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', l.id, 'at', l.at, 'who', CASE WHEN l.by_ari THEN 'Ari' ELSE coalesce((SELECT m.display_name FROM instance_members m WHERE m.instance_id = p_instance AND m.user_id = l.who), 'Somebody') END,
           'did', l.did, 'title', l.title, 'day', l.day, 'words', l.words) ORDER BY l.id DESC), '[]')
    FROM (SELECT * FROM calendar_log WHERE instance_id = p_instance AND (p_before IS NULL OR id < p_before) AND coalesce(calendar_oversees(p_instance), false) ORDER BY id DESC LIMIT 100) l
$$;
REVOKE ALL ON FUNCTION public.calendar_record(uuid, bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.calendar_record(uuid, bigint) TO authenticated;

-- The calendar hands over the flyer, and a service or a movie night still being made shows to those who run it.
DO $$
DECLARE src text := pg_get_functiondef('public.calendar_church(uuid,date,date)'::regprocedure); is_now text;
BEGIN
  IF position('picture_site' IN src) > 0 THEN RETURN; END IF;
  is_now := replace(src, '''read_from'', o.read_from,', '''read_from'', o.read_from, ''picture'', o.picture_site, ''picture_kept'', o.picture_path,');
  is_now := replace(is_now, '''day'', s.service_date, ''clock'', s.start_time))', '''day'', s.service_date, ''clock'', s.start_time, ''draft'', s.status <> ''published''))');
  is_now := replace(is_now, 's.status = ''published'' AND s.service_date', '(s.status = ''published'' OR (sees AND s.status = ''draft'')) AND s.service_date');
  is_now := replace(is_now, '''off'', n.status = ''called_off''))', '''off'', n.status = ''called_off'', ''draft'', n.status = ''draft''))');
  is_now := replace(is_now, 'n.status IN (''open'', ''called_off'') AND n.starts_at', '(n.status IN (''open'', ''called_off'') OR (sees AND n.status = ''draft'')) AND n.starts_at');
  IF (length(is_now) - length(replace(is_now, '''draft'',', ''))) < 16 OR position('sees AND s.status' IN is_now) = 0 OR position('sees AND n.status' IN is_now) = 0 OR position('picture_site' IN is_now) = 0 THEN RAISE EXCEPTION '0486: calendar_church is not the one this knows'; END IF;
  EXECUTE is_now;
END $$;
-- December as the church printed it, so nobody waits for the morning's run.
DO $$ BEGIN IF EXISTS (SELECT 1 FROM instances WHERE slug = 'colg' AND instance_type = 'church') THEN PERFORM public.calendar_gather('colg', $days$[
  {"title": "Deacons meeting", "time": "12:30 PM", "day": "2026-12-20", "found_in": "the church calendar for December 2026", "key": "day:2026-12-20:deacons-meeting"},
  {"title": "Hospitality meeting", "time": "12:30 PM", "day": "2026-12-20", "found_in": "the church calendar for December 2026", "key": "day:2026-12-20:hospitality-meeting"},
  {"title": "Brothers Bonding meeting", "time": "12:30 PM", "day": "2026-12-27", "found_in": "the church calendar for December 2026", "key": "day:2026-12-27:brothers-bonding-meeting"},
  {"title": "The King's Kids meeting", "time": "12:30 PM", "day": "2026-12-27", "found_in": "the church calendar for December 2026", "key": "day:2026-12-27:the-king-s-kids-meeting"},
  {"title": "Mission meeting", "time": "12:30 PM", "day": "2026-12-27", "found_in": "the church calendar for December 2026", "key": "day:2026-12-27:mission-meeting"},
  {"title": "NA Meeting", "time": "9:00 AM", "place": "Café", "day": "2026-12-01", "found_in": "the church calendar for December 2026", "key": "day:2026-12-01:na-meeting"},
  {"title": "Carle Mobile", "time": "9:00 AM", "day": "2026-12-02", "found_in": "the church calendar for December 2026", "key": "day:2026-12-02:carle-mobile"},
  {"title": "TLC Ensemble", "time": "5:30 PM", "day": "2026-12-03", "found_in": "the church calendar for December 2026", "key": "day:2026-12-03:tlc-ensemble"},
  {"title": "Christian Education classes", "time": "9:30 AM", "note": "Adults 1 and 2", "day": "2026-12-06", "found_in": "the church calendar for December 2026", "key": "day:2026-12-06:christian-education-classes"},
  {"title": "Nursery and youth classes", "time": "11:00 AM", "note": "Kindergarten to teens", "day": "2026-12-06", "found_in": "the church calendar for December 2026", "key": "day:2026-12-06:nursery-and-youth-classes"},
  {"title": "Baptism", "day": "2026-12-06", "found_in": "the church calendar for December 2026", "key": "day:2026-12-06:baptism"},
  {"title": "NA Meeting", "time": "9:00 AM", "place": "Café", "day": "2026-12-08", "found_in": "the church calendar for December 2026", "key": "day:2026-12-08:na-meeting"},
  {"title": "TLC Ensemble", "time": "5:30 PM", "day": "2026-12-10", "found_in": "the church calendar for December 2026", "key": "day:2026-12-10:tlc-ensemble"},
  {"title": "Christian Education classes", "time": "9:30 AM", "note": "Adults 1 and 2", "day": "2026-12-13", "found_in": "the church calendar for December 2026", "key": "day:2026-12-13:christian-education-classes"},
  {"title": "Nursery and youth classes", "time": "11:00 AM", "note": "Kindergarten to teens", "day": "2026-12-13", "found_in": "the church calendar for December 2026", "key": "day:2026-12-13:nursery-and-youth-classes"},
  {"title": "Youth Christmas Service", "day": "2026-12-13", "found_in": "the church calendar for December 2026", "key": "day:2026-12-13:youth-christmas-service"},
  {"title": "National Assembly Meeting", "time": "7:30 PM", "place": "Zoom", "day": "2026-12-14", "found_in": "the church calendar for December 2026", "key": "day:2026-12-14:national-assembly-meeting"},
  {"title": "NA Meeting", "time": "9:00 AM", "place": "Café", "day": "2026-12-15", "found_in": "the church calendar for December 2026", "key": "day:2026-12-15:na-meeting"},
  {"title": "Carle Mobile", "time": "9:00 AM", "day": "2026-12-16", "found_in": "the church calendar for December 2026", "key": "day:2026-12-16:carle-mobile"},
  {"title": "TLC Ensemble", "time": "5:30 PM", "day": "2026-12-17", "found_in": "the church calendar for December 2026", "key": "day:2026-12-17:tlc-ensemble"},
  {"title": "Women's Fellowship", "time": "10:30 AM", "place": "Café", "day": "2026-12-19", "found_in": "the church calendar for December 2026", "key": "day:2026-12-19:women-s-fellowship"},
  {"title": "Christian Education classes", "time": "9:30 AM", "note": "Adults 1 and 2", "day": "2026-12-20", "found_in": "the church calendar for December 2026", "key": "day:2026-12-20:christian-education-classes"},
  {"title": "Nursery and youth classes", "time": "11:00 AM", "note": "Kindergarten to teens", "day": "2026-12-20", "found_in": "the church calendar for December 2026", "key": "day:2026-12-20:nursery-and-youth-classes"},
  {"title": "Church Sweater Day", "day": "2026-12-20", "found_in": "the church calendar for December 2026", "key": "day:2026-12-20:church-sweater-day"},
  {"title": "TLC Staff Meeting", "time": "6:30 PM", "place": "Zoom", "day": "2026-12-21", "found_in": "the church calendar for December 2026", "key": "day:2026-12-21:tlc-staff-meeting"},
  {"title": "NA Meeting", "time": "9:00 AM", "place": "Café", "day": "2026-12-22", "found_in": "the church calendar for December 2026", "key": "day:2026-12-22:na-meeting"},
  {"title": "Office closed", "day": "2026-12-24", "found_in": "the church calendar for December 2026", "key": "day:2026-12-24:office-closed"},
  {"title": "Christian Education classes", "time": "9:30 AM", "note": "Adults 1 and 2", "day": "2026-12-27", "found_in": "the church calendar for December 2026", "key": "day:2026-12-27:christian-education-classes"},
  {"title": "Nursery and youth classes", "time": "11:00 AM", "note": "Kindergarten to teens", "day": "2026-12-27", "found_in": "the church calendar for December 2026", "key": "day:2026-12-27:nursery-and-youth-classes"},
  {"title": "NA Meeting", "time": "9:00 AM", "place": "Café", "day": "2026-12-29", "found_in": "the church calendar for December 2026", "key": "day:2026-12-29:na-meeting"},
  {"title": "Office opens", "time": "7:30 PM", "day": "2026-12-31", "found_in": "the church calendar for December 2026", "key": "day:2026-12-31:office-opens"},
  {"title": "New Year's Eve Worship Celebration", "time": "10:30 PM", "place": "Sanctuary", "day": "2026-12-31", "found_in": "the church calendar for December 2026", "note": "Bryan Andrew Wilson, national recording artist. Bishop Lloyd E. Gwin speaking. Dr. Candace Gwin and the TLC Ensemble.", "picture": "/uploads/6/0/6/7/6067835/new-year-s-eve-2.jpg", "key": "day:2026-12-31:new-year-s-eve-worship-celebration"},
  {"title": "Office closed", "day": "2027-01-01", "found_in": "the church calendar for December 2026", "key": "day:2027-01-01:office-closed"},
  {"title": "Office closed", "day": "2026-12-25", "found_in": "the church calendar for December 2026", "key": "day:2026-12-25:office-closed"},
  {"title": "Christmas Day", "day": "2026-12-25", "found_in": "the church calendar for December 2026", "key": "day:2026-12-25:christmas-day"},
  {"title": "New Year's Day", "day": "2027-01-01", "found_in": "the church calendar for December 2026", "key": "day:2027-01-01:new-year-s-day"},
  {"title": "Battle Cry Sunday", "day": "2025-11-09", "picture": "/uploads/6/0/6/7/6067835/battle-cry-sunday-11092025-11-x-8-5-in-landscaped.jpg", "found_in": "its flyer", "key": "day:2025-11-09:battle-cry-sunday"}
]$days$::jsonb); END IF; END $$;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
COMMIT;
NOTIFY pgrst, 'reload schema';
