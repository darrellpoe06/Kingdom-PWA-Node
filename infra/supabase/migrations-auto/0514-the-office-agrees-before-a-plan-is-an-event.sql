-- 0514: A flyer is a plan. It is an event when the church office has agreed to it (DR-2698).
--   Darrell, 2027-01-02: "How do you validate and verify and make sure that we don't put old events on future dates... The questions, obviously, ask them."
--   And: "They're just preparing documentation just in case... there's got to be some workflow... them saying that, yes, this is what we're going to do."
--   The reader says which it has from a flyer alone ("sure": false). One of those for a day still to come waits here, seen by whoever oversees the
--   calendar and by nobody else, until the church office says yes, yes on another day, or no. What the office prints on its own month is agreed already.
--   one_time: a past event that was a one-off. It stays in the record and is not listed as something the month has held before.
BEGIN;
SET LOCAL check_function_bodies = off;
ALTER TABLE public.ministry_ops ADD COLUMN IF NOT EXISTS one_time boolean NOT NULL DEFAULT false;
ALTER TABLE public.calendar_book ADD COLUMN IF NOT EXISTS proof text NOT NULL DEFAULT '';
ALTER TABLE public.calendar_book ADD COLUMN IF NOT EXISTS told jsonb;
ALTER TABLE public.calendar_book DROP CONSTRAINT IF EXISTS calendar_book_state_check;
ALTER TABLE public.calendar_book ADD CONSTRAINT calendar_book_state_check CHECK (state IN ('on', 'theirs', 'off', 'already', 'asking'));
COMMENT ON COLUMN public.calendar_book.proof IS 'How its year is known, in plain words (0514, DR-2698).';
COMMENT ON COLUMN public.calendar_book.told IS 'asking: what the flyer said, whole, until the church office answers.';

-- What put a thing on its day (0486) keeps doing it, under its own name; this stands in front of it.
DO $$ BEGIN
  IF to_regprocedure('public.calendar_put_on_days(text,jsonb)') IS NULL THEN ALTER FUNCTION public.calendar_gather(text, jsonb) RENAME TO calendar_put_on_days; END IF;
END $$;
REVOKE ALL ON FUNCTION public.calendar_put_on_days(text, jsonb) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.calendar_gather(p_slug text, p_things jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c uuid; t jsonb; r jsonb; go_ jsonb := '[]'; asked int := 0; day_ date; n int;
BEGIN
  SELECT id INTO c FROM instances WHERE slug = lower(btrim(p_slug)) AND instance_type = 'church';
  IF c IS NOT NULL AND jsonb_typeof(p_things) = 'array' THEN
    FOR t IN SELECT * FROM jsonb_array_elements(p_things) LOOP
      BEGIN day_ := (t ->> 'day')::date; EXCEPTION WHEN OTHERS THEN day_ := NULL; END;
      IF t ->> 'sure' = 'false' AND day_ >= church_today() AND length(coalesce(t ->> 'key', '')) BETWEEN 3 AND 200 AND btrim(coalesce(t ->> 'title', '')) <> ''
         AND NOT EXISTS (SELECT 1 FROM calendar_book b WHERE b.instance_id = c AND b.key = t ->> 'key' AND b.state <> 'asking')
         AND NOT EXISTS (SELECT 1 FROM ministry_ops o WHERE o.instance_id = c AND o.ministry = 'calendar' AND o.week_of = day_ AND same_event(o.title, t ->> 'title')) THEN
        INSERT INTO calendar_book (instance_id, key, found_in, title, day, state, proof, told)
          VALUES (c, t ->> 'key', left(coalesce(t ->> 'found_in', ''), 200), left(btrim(t ->> 'title'), 200), day_, 'asking', left(coalesce(t ->> 'proof', ''), 400), t)
          ON CONFLICT (instance_id, key) DO UPDATE SET seen_at = now(), told = excluded.told, proof = excluded.proof, title = excluded.title, day = excluded.day;
        GET DIAGNOSTICS n = ROW_COUNT;
        asked := asked + n;
        CONTINUE;
      END IF;
      -- It can be proven now: the question is over.
      IF t ->> 'sure' IS DISTINCT FROM 'false' THEN DELETE FROM calendar_book WHERE instance_id = c AND key = t ->> 'key' AND state = 'asking'; END IF;
      go_ := go_ || jsonb_build_array(t);
    END LOOP;
  ELSE go_ := p_things; END IF;
  r := calendar_put_on_days(p_slug, go_);
  UPDATE calendar_book b SET proof = left(x ->> 'proof', 400) FROM jsonb_array_elements(go_) x
    WHERE b.instance_id = c AND b.key = x ->> 'key' AND x ->> 'sure' IS DISTINCT FROM 'false' AND coalesce(x ->> 'proof', '') <> '' AND b.proof IS DISTINCT FROM left(x ->> 'proof', 400);
  RETURN CASE WHEN asked > 0 THEN r || jsonb_build_object('asked', asked) ELSE r END;
END $$;
REVOKE ALL ON FUNCTION public.calendar_gather(text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.calendar_gather(text, jsonb) TO service_role;

/* What waits for the office's yes, soonest first. Whoever oversees the calendar sees that it waits; only the office can answer (may). One whose day has passed is no longer asked. */
CREATE OR REPLACE FUNCTION public.calendar_questions(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', b.id, 'title', b.title, 'day', b.day, 'why', b.proof, 'time', coalesce(b.told ->> 'time', ''), 'place', coalesce(b.told ->> 'place', ''), 'note', coalesce(b.told ->> 'note', ''), 'picture', b.told ->> 'picture', 'may', coalesce(church_office(p_instance), false)) ORDER BY b.day, b.title), '[]')
    FROM calendar_book b WHERE b.instance_id = p_instance AND b.state = 'asking' AND b.day >= church_today() AND coalesce(calendar_oversees(p_instance), false) $$;

/* Yes puts it on its day (or on the right one); no keeps it off for good. Who said so is written down. */
CREATE OR REPLACE FUNCTION public.calendar_answer(p_id uuid, p_yes boolean, p_day date DEFAULT NULL) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE b calendar_book; me text; d date; r jsonb;
BEGIN
  SELECT * INTO b FROM calendar_book WHERE id = p_id AND state = 'asking' FOR UPDATE;
  IF b.id IS NULL OR p_yes IS NULL OR NOT coalesce(church_office(b.instance_id), false) THEN RETURN false; END IF;
  SELECT coalesce(nullif(btrim(m.display_name), ''), 'Somebody') INTO me FROM instance_members m WHERE m.instance_id = b.instance_id AND m.user_id = auth.uid();
  IF NOT p_yes THEN
    UPDATE calendar_book SET state = 'off', told = NULL, proof = left(coalesce(me, 'The office') || ', for the office, said it is not happening.', 400) WHERE id = b.id;
    INSERT INTO calendar_log (instance_id, who, by_ari, did, title, day, words) VALUES (b.instance_id, auth.uid(), false, 'left off', b.title, b.day, 'The office said it is not happening.');
    RETURN true;
  END IF;
  d := coalesce(p_day, b.day);
  IF d < church_today() THEN RAISE EXCEPTION 'that day has passed' USING ERRCODE = '22023'; END IF;
  DELETE FROM calendar_book WHERE id = b.id;
  r := calendar_put_on_days((SELECT slug FROM instances WHERE id = b.instance_id), jsonb_build_array((b.told - 'sure') || jsonb_build_object('day', d, 'last', CASE WHEN d = b.day THEN b.told ->> 'last' END)));
  UPDATE calendar_book SET proof = left(coalesce(me, 'The office') || ' agreed to it for the church office, ' || to_char(church_today(), 'FMMonth FMDD, YYYY') || '.', 400),
      state = CASE WHEN state = 'on' THEN 'theirs' ELSE state END WHERE instance_id = b.instance_id AND key = b.key; -- their word stands over what the flyer is read to say
  INSERT INTO calendar_log (instance_id, who, by_ari, did, title, day, words) VALUES (b.instance_id, auth.uid(), false, 'put on', b.title, d, 'The office agreed to it.');
  RETURN true;
END $$;

/* How its year is known, for whoever oversees the calendar. */
CREATE OR REPLACE FUNCTION public.calendar_how_we_know(p_id uuid) RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN b.id IS NULL THEN 'A person put it on the calendar.' WHEN b.proof <> '' THEN b.proof WHEN b.found_in <> '' THEN 'Read from ' || b.found_in || '.' ELSE '' END
    FROM ministry_ops o LEFT JOIN calendar_book b ON b.event_id = o.id WHERE o.id = p_id AND o.ministry = 'calendar' AND coalesce(calendar_oversees(o.instance_id), false) LIMIT 1 $$;

/* A past event that was a one-off, or that is not after all. It stays in the record either way. */
CREATE OR REPLACE FUNCTION public.calendar_one_time(p_id uuid, p_once boolean) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE ministry_ops SET one_time = coalesce(p_once, true) WHERE id = p_id AND ministry = 'calendar' AND coalesce(calendar_oversees(instance_id), false);
  RETURN FOUND;
END $$;
REVOKE ALL ON FUNCTION public.calendar_questions(uuid), public.calendar_answer(uuid, boolean, date), public.calendar_how_we_know(uuid), public.calendar_one_time(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.calendar_questions(uuid), public.calendar_answer(uuid, boolean, date), public.calendar_how_we_know(uuid), public.calendar_one_time(uuid, boolean) TO authenticated;

DO $$
DECLARE src text := pg_get_functiondef('public.community_calendar(text,date,date)'::regprocedure); is_now text; c uuid;
BEGIN
  IF position('one_time' IN src) = 0 THEN
    is_now := replace(src, '''picture'', o.picture_site, ''community'', true', '''picture'', o.picture_site, ''once'', o.one_time, ''community'', true');
    IF is_now = src THEN RAISE EXCEPTION '0514: community_calendar is not the one this knows'; END IF;
    EXECUTE is_now;
  END IF;
  SELECT id INTO c FROM instances WHERE slug = 'colg' AND instance_type = 'church';
  UPDATE calendar_book SET proof = 'The church emailed this to its whole list on December 31, 2026, for that Sunday.' WHERE instance_id = c AND key = 'day:2027-01-03:free-back-to-school-haircuts' AND proof = '';
END $$;
COMMIT;
NOTIFY pgrst, 'reload schema';
