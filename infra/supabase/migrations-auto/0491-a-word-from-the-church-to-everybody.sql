-- 0491: A short word from Bishop Gwin or the church office to everybody in the church's app, with the flyer (DR-2640).
-- Darrell 2027-01-01: "send a message... to every single user in the app every single time there's a new flyer... with a message from Bishop Gwin... or just a short message from the office... don't forget, don't miss".
BEGIN;
CREATE TABLE IF NOT EXISTS public.church_words (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id   uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  event_id      uuid REFERENCES public.ministry_ops(id) ON DELETE SET NULL,
  event_day     date,
  words         text NOT NULL CHECK (char_length(btrim(words)) BETWEEN 3 AND 300),
  from_who      text NOT NULL DEFAULT 'office' CHECK (from_who IN ('office', 'bishop')),
  by_itself     boolean NOT NULL DEFAULT false,
  sent_by       uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  sent_at       timestamptz NOT NULL DEFAULT now(),
  taken_back_at timestamptz,
  CHECK (NOT by_itself OR from_who = 'office') -- the app never speaks for the Bishop on its own
);
CREATE INDEX IF NOT EXISTS church_words_newest_idx ON public.church_words (instance_id, sent_at DESC);
CREATE INDEX IF NOT EXISTS church_words_event_idx ON public.church_words (event_id, event_day);
CREATE TABLE IF NOT EXISTS public.church_word_rules (
  instance_id uuid PRIMARY KEY REFERENCES public.instances(id) ON DELETE CASCADE,
  by_itself   boolean NOT NULL DEFAULT false,
  changed_by  uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  changed_at  timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.church_words ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_word_rules ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.church_words, public.church_word_rules FROM anon, authenticated; -- only through what is below

/* What the church has said lately, for anybody, signed in or not. Who pressed send is not told. */
CREATE OR REPLACE FUNCTION public.church_words_now(p_slug text) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(x ORDER BY x ->> 'at' DESC), '[]') FROM (
    SELECT jsonb_build_object('id', w.id, 'words', w.words, 'from', w.from_who, 'at', w.sent_at, 'day', w.event_day, 'event', e.id, 'title', e.title, 'picture', e.picture_site) AS x
      FROM church_words w JOIN instances i ON i.id = w.instance_id AND i.slug = lower(btrim(p_slug)) AND i.instance_type = 'church'
      LEFT JOIN ministry_ops e ON e.id = w.event_id AND for_the_community(e)
     WHERE w.taken_back_at IS NULL AND w.sent_at > now() - interval '14 days' AND (w.event_day IS NULL OR w.event_day >= (now() AT TIME ZONE 'America/Chicago')::date)
     ORDER BY w.sent_at DESC LIMIT 20) t
$$;

/* The church office sends one. The same words pressed twice are one. */
CREATE OR REPLACE FUNCTION public.church_word_send(p_instance uuid, p_event uuid, p_day date, p_words text, p_from text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE made uuid;
BEGIN
  IF NOT coalesce(church_office(p_instance), false) THEN RAISE EXCEPTION 'only the church office' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_event IS NOT NULL AND NOT EXISTS (SELECT 1 FROM ministry_ops o WHERE o.id = p_event AND o.instance_id = p_instance AND for_the_community(o)) THEN RAISE EXCEPTION 'not for everybody' USING ERRCODE = 'check_violation'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('church_words:' || p_instance));
  SELECT w.id INTO made FROM church_words w WHERE w.instance_id = p_instance AND w.words = btrim(p_words) AND w.event_id IS NOT DISTINCT FROM p_event AND w.taken_back_at IS NULL AND w.sent_at > now() - interval '10 minutes';
  IF made IS NULL THEN
    INSERT INTO church_words (instance_id, event_id, event_day, words, from_who, sent_by) VALUES (p_instance, p_event, p_day, btrim(p_words), p_from, auth.uid()) RETURNING id INTO made;
  END IF;
  RETURN made;
END $$;
CREATE OR REPLACE FUNCTION public.church_word_back(p_word uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE church_words SET taken_back_at = now() WHERE id = p_word AND taken_back_at IS NULL AND coalesce(church_office(instance_id), false);
  RETURN FOUND;
END $$;
CREATE OR REPLACE FUNCTION public.church_word_rule(p_instance uuid, p_on boolean) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT coalesce(church_office(p_instance), false) THEN RAISE EXCEPTION 'only the church office' USING ERRCODE = 'insufficient_privilege'; END IF;
  INSERT INTO church_word_rules (instance_id, by_itself, changed_by) VALUES (p_instance, p_on, auth.uid())
    ON CONFLICT (instance_id) DO UPDATE SET by_itself = excluded.by_itself, changed_by = excluded.changed_by, changed_at = now() WHERE church_word_rules.by_itself <> excluded.by_itself;
  RETURN p_on;
END $$;
/* What the office sees: each flyer that is still to come and when it was last sent, what was said, and whether new ones go by themselves. */
CREATE OR REPLACE FUNCTION public.church_words_office(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN coalesce(church_office(p_instance), false) THEN jsonb_build_object(
    'by_itself', coalesce((SELECT r.by_itself FROM church_word_rules r WHERE r.instance_id = p_instance), false),
    'sent', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', w.id, 'event', w.event_id, 'day', w.event_day, 'words', w.words, 'from', w.from_who, 'by_itself', w.by_itself, 'at', w.sent_at) ORDER BY w.sent_at DESC), '[]')
               FROM (SELECT * FROM church_words x WHERE x.instance_id = p_instance AND x.taken_back_at IS NULL ORDER BY x.sent_at DESC LIMIT 100) w)) END
$$;

/* "Sunday, January 3 at 12:30 PM", from the day and the time the event carries. */
CREATE OR REPLACE FUNCTION public.church_when(p_day date, p_detail text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT to_char(p_day, 'FMDay, FMMonth FMDD') || coalesce(' at ' || upper(substring(p_detail FROM '(?n)^Time: *(\d{1,2}:\d{2} ?[AaPp][Mm])')), '')
$$;
/*
 * A word's id: everybody it is for. No id is the house clock, between nine in the morning and eight at night: where the office turned it on,
 * a flyer put up since then goes out once, and again the day before. Then whatever was sent in the last fifteen minutes rings.
 */
CREATE OR REPLACE FUNCTION public.church_word_to_ring(p_key uuid) RETURNS TABLE (instance_id uuid, once text, side text, home_id uuid, user_ids uuid[], title text, body text, url text) LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public AS $$
#variable_conflict use_column
DECLARE here timestamp := now() AT TIME ZONE 'America/Chicago';
BEGIN
  IF p_key IS NULL AND extract(hour FROM here) BETWEEN 9 AND 19 THEN
    PERFORM pg_advisory_xact_lock(hashtext('church_words_clock'));
    INSERT INTO church_words (instance_id, event_id, event_day, words, by_itself)
    SELECT o.instance_id, o.id, o.week_of,
           left(CASE WHEN o.week_of = here::date + 1 THEN 'PTL! Don’t forget ' || o.title || ' tomorrow, ' ELSE 'PTL! Join us for ' || o.title || ', ' END || church_when(o.week_of, o.detail) || '!', 300), true
      FROM church_word_rules r JOIN ministry_ops o ON o.instance_id = r.instance_id AND for_the_community(o) AND o.picture_site IS NOT NULL AND o.repeats = 'none'
     WHERE r.by_itself AND o.week_of BETWEEN here::date + 1 AND here::date + 60
       AND NOT EXISTS (SELECT 1 FROM church_words w WHERE w.event_id = o.id AND (w.sent_at AT TIME ZONE 'America/Chicago')::date = here::date)
       AND ((o.created_at > r.changed_at AND NOT EXISTS (SELECT 1 FROM church_words w WHERE w.event_id = o.id)) OR (o.week_of = here::date + 1 AND NOT EXISTS (SELECT 1 FROM church_words w WHERE w.event_id = o.id AND w.by_itself AND w.words LIKE '%tomorrow,%')))
     ORDER BY o.week_of LIMIT 3;
  END IF;
  RETURN QUERY
  SELECT w.instance_id, 'church-word:' || w.id, 'churchword'::text, NULL::uuid, p.ids,
         CASE w.from_who WHEN 'bishop' THEN 'Bishop Lloyd E. Gwin' ELSE 'The Church of the Living God' END, w.words,
         CASE WHEN w.event_id IS NULL THEN '/lovecorner/app/?view=church' ELSE '/lovecorner/app/?view=church&sub=calendar&flyer=' || to_char(w.event_day, 'YYMMDD') || '-' || left(w.event_id::text, 6) END
    FROM church_words w
    CROSS JOIN LATERAL (
      SELECT array_agg(DISTINCT u.id) AS ids FROM (SELECT m.user_id AS id FROM instance_members m WHERE m.instance_id = w.instance_id UNION SELECT s.user_id FROM push_subscriptions s WHERE s.instance_id = w.instance_id) u
       WHERE u.id IS NOT NULL AND u.id IS DISTINCT FROM w.sent_by
         AND NOT EXISTS (SELECT 1 FROM arrival_choices c WHERE c.user_id = u.id AND (NOT coalesce((c.rings ->> 'church')::boolean, true) OR extract(dow FROM here)::int = ANY (coalesce(c.quiet_days, '{}'))))) p
   WHERE (p_key IS NULL OR w.id = p_key) AND w.taken_back_at IS NULL AND w.sent_at > now() - interval '15 minutes' AND p.ids IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM push_sends s WHERE s.instance_id = w.instance_id AND s.dedupe_key = 'church-word:' || w.id)
   ORDER BY w.sent_at LIMIT 5;
END $$;

REVOKE ALL ON FUNCTION public.church_words_now(text), public.church_word_send(uuid, uuid, date, text, text), public.church_word_back(uuid), public.church_word_rule(uuid, boolean), public.church_words_office(uuid), public.church_when(date, text), public.church_word_to_ring(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.church_words_now(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.church_word_send(uuid, uuid, date, text, text), public.church_word_back(uuid), public.church_word_rule(uuid, boolean), public.church_words_office(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.church_word_to_ring(uuid) TO service_role;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
COMMIT;
NOTIFY pgrst, 'reload schema';
