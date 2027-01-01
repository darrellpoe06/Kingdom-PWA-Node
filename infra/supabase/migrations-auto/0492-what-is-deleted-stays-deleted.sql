-- 0492: What the church deletes from its calendar stays deleted: under any name, its flyer too, and next year if they say so (DR-2641).
-- Darrell 2027-01-01: "a delete button to delete stuff off the calendar that we don't want to come back again... Make sure that it doesn't come back."
BEGIN;
CREATE TABLE IF NOT EXISTS public.calendar_refused (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  title       text NOT NULL,
  day         date,
  picture     text,
  only_flyer  boolean NOT NULL DEFAULT false,
  never       boolean NOT NULL DEFAULT false,
  refused_by  uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  refused_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS calendar_refused_idx ON public.calendar_refused (instance_id, day);
ALTER TABLE public.calendar_refused ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.calendar_refused FROM anon, authenticated; -- only through what is below

/* The name without what changes from year to year: "Moses, Part II" and "Moses, Part III" are one, and so are the 44th and 45th Annual Shepherd's Day. */
CREATE OR REPLACE FUNCTION public.yearless(p text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT btrim(regexp_replace(regexp_replace(lower(coalesce(p, '')), '\m(\d+(st|nd|rd|th)?|annual|part|i{1,3}|iv|vi{0,3}|ix|x)\M', ' ', 'g'), '[^a-z]+', ' ', 'g')) $$;
/* On one day, two names that share a telling word are one event told twice. */
CREATE OR REPLACE FUNCTION public.shares_a_word(a text, b text) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM regexp_split_to_table(yearless(a), ' ') x JOIN regexp_split_to_table(yearless(b), ' ') y ON x = y
    WHERE length(x) > 3 AND x NOT IN ('church', 'sunday', 'service', 'worship', 'event', 'events', 'free', 'community', 'national', 'celebration', 'special', 'with', 'from', 'night', 'play', 'bible', 'youth', 'family', 'living', 'love', 'corner', 'closed', 'office', 'speaker', 'guest', 'weekend', 'fellowship', 'program')) $$;

/* When a person deletes something, it is remembered as refused, unless the same thing is on that day twice and one of them stays. */
CREATE OR REPLACE FUNCTION public.calendar_remembers_no() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o ministry_ops := CASE TG_OP WHEN 'DELETE' THEN OLD ELSE NEW END;
BEGIN
  IF o.ministry <> 'calendar' OR coalesce(current_setting('poetech.ari', true), '') = 'yes' OR NOT EXISTS (SELECT 1 FROM instances WHERE id = o.instance_id) THEN RETURN NULL; END IF;
  IF TG_OP = 'INSERT' THEN -- a person puts it on by hand: it is wanted again
    DELETE FROM calendar_refused r WHERE r.instance_id = o.instance_id AND NOT r.only_flyer AND yearless(r.title) = yearless(o.title) AND (r.never OR r.day = o.week_of);
  ELSIF (TG_OP = 'DELETE' AND OLD.archived_at IS NULL) OR (TG_OP = 'UPDATE' AND OLD.archived_at IS NULL AND NEW.archived_at IS NOT NULL) THEN
    IF NOT EXISTS (SELECT 1 FROM ministry_ops x WHERE x.instance_id = o.instance_id AND x.ministry = 'calendar' AND x.id <> o.id AND x.archived_at IS NULL AND x.week_of = o.week_of AND yearless(x.title) = yearless(o.title)) THEN
      INSERT INTO calendar_refused (instance_id, title, day, picture, never, refused_by) VALUES (o.instance_id, o.title, o.week_of, o.picture_site, coalesce(current_setting('poetech.never', true), '') = 'yes', auth.uid());
    END IF;
  END IF;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS calendar_remembers_no ON public.ministry_ops;
CREATE TRIGGER calendar_remembers_no AFTER INSERT OR UPDATE OR DELETE ON public.ministry_ops FOR EACH ROW EXECUTE FUNCTION public.calendar_remembers_no();

/* And when Ari brings something, it is asked about first. */
CREATE OR REPLACE FUNCTION public.calendar_heeds_no() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.ministry <> 'calendar' OR coalesce(current_setting('poetech.ari', true), '') <> 'yes' THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' AND EXISTS (SELECT 1 FROM calendar_refused r WHERE r.instance_id = NEW.instance_id AND NOT r.only_flyer
       AND ((r.never AND yearless(r.title) = yearless(NEW.title) AND yearless(NEW.title) <> '') OR (r.day = NEW.week_of AND (yearless(r.title) = yearless(NEW.title) OR shares_a_word(r.title, NEW.title))) OR (r.picture IS NOT NULL AND r.picture = NEW.picture_site))) THEN
    INSERT INTO calendar_log (instance_id, by_ari, did, title, day, words) VALUES (NEW.instance_id, true, 'left off', left(NEW.title, 200), NEW.week_of, 'Somebody deleted it, so it was not put back.');
    RETURN NULL;
  END IF;
  IF NEW.picture_site IS NOT NULL AND EXISTS (SELECT 1 FROM calendar_refused r WHERE r.instance_id = NEW.instance_id AND r.picture = NEW.picture_site) THEN
    NEW.picture_site := CASE WHEN TG_OP = 'UPDATE' AND OLD.picture_site IS DISTINCT FROM NEW.picture_site THEN OLD.picture_site END;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS calendar_heeds_no ON public.ministry_ops;
CREATE TRIGGER calendar_heeds_no BEFORE INSERT OR UPDATE ON public.ministry_ops FOR EACH ROW EXECUTE FUNCTION public.calendar_heeds_no();

/* Delete it. `p_never`: and never bring it back, in any year; what it was in years past goes too. */
CREATE OR REPLACE FUNCTION public.calendar_delete(p_id uuid, p_never boolean) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o ministry_ops; x uuid; done boolean;
BEGIN
  SELECT * INTO o FROM ministry_ops WHERE id = p_id AND ministry = 'calendar';
  PERFORM set_config('poetech.never', CASE WHEN p_never THEN 'yes' ELSE '' END, true);
  done := calendar_off(p_id, NULL);
  IF done AND p_never AND o.id IS NOT NULL AND yearless(o.title) <> '' THEN
    FOR x IN SELECT m.id FROM ministry_ops m WHERE m.instance_id = o.instance_id AND m.ministry = 'calendar' AND m.archived_at IS NULL AND m.week_of < church_today() AND yearless(m.title) = yearless(o.title) LOOP PERFORM calendar_off(x, NULL); END LOOP;
  END IF;
  PERFORM set_config('poetech.never', '', true);
  RETURN done;
END $$;
/* Keep the event, and take its flyer off everywhere in the app. */
CREATE OR REPLACE FUNCTION public.calendar_flyer_off(p_id uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o ministry_ops;
BEGIN
  SELECT * INTO o FROM ministry_ops WHERE id = p_id AND ministry = 'calendar' AND archived_at IS NULL AND picture_site IS NOT NULL FOR UPDATE;
  IF o.id IS NULL OR NOT coalesce(calendar_may(o.instance_id, coalesce(o.area, o.sent_by_unit, '')), false) THEN RETURN false; END IF;
  INSERT INTO calendar_refused (instance_id, title, day, picture, only_flyer, refused_by) VALUES (o.instance_id, o.title, o.week_of, o.picture_site, true, auth.uid());
  UPDATE ministry_ops SET picture_site = NULL, updated_by = auth.uid(), updated_at = now() WHERE id = p_id;
  INSERT INTO calendar_log (instance_id, who, did, title, day, words) VALUES (o.instance_id, auth.uid(), 'changed', left(o.title, 200), o.week_of, 'its flyer was taken off');
  RETURN true;
END $$;
/* The flyers the church turned down, for the page that reads its website: those are left out there too. Only the site's own server asks. */
CREATE OR REPLACE FUNCTION public.calendar_refused_pictures(p_slug text) RETURNS text[] LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(array_agg(DISTINCT r.picture), '{}') FROM calendar_refused r JOIN instances i ON i.id = r.instance_id WHERE i.slug = lower(btrim(p_slug)) AND r.picture IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM ministry_ops o WHERE o.instance_id = r.instance_id AND o.ministry = 'calendar' AND o.archived_at IS NULL AND o.picture_site = r.picture)
$$;
DO $$ DECLARE f text; BEGIN
  FOREACH f IN ARRAY ARRAY['yearless(text)', 'shares_a_word(text, text)', 'calendar_remembers_no()', 'calendar_heeds_no()', 'calendar_delete(uuid, boolean)', 'calendar_flyer_off(uuid)', 'calendar_refused_pictures(text)'] LOOP EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f); END LOOP;
END $$;
GRANT EXECUTE ON FUNCTION public.calendar_delete(uuid, boolean), public.calendar_flyer_off(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.calendar_refused_pictures(text) TO service_role;

-- What was deleted before today's rule is remembered too. He said of the one he deleted tonight that it must not come back.
INSERT INTO calendar_refused (instance_id, title, day, picture, never, refused_by, refused_at)
  SELECT o.instance_id, o.title, o.week_of, o.picture_site, o.title ILIKE 'Moses%', o.archived_by, o.archived_at FROM ministry_ops o
   WHERE o.ministry = 'calendar' AND o.archived_at IS NOT NULL AND o.archived_by IS NOT NULL AND o.week_of IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM calendar_refused r WHERE r.instance_id = o.instance_id AND r.title = o.title AND r.day = o.week_of)
     AND NOT EXISTS (SELECT 1 FROM ministry_ops x WHERE x.instance_id = o.instance_id AND x.ministry = 'calendar' AND x.archived_at IS NULL AND x.week_of = o.week_of AND yearless(x.title) = yearless(o.title));
INSERT INTO calendar_refused (instance_id, title, day)
  SELECT b.instance_id, b.title, b.day FROM calendar_book b WHERE b.state = 'off'
     AND NOT EXISTS (SELECT 1 FROM calendar_refused r WHERE r.instance_id = b.instance_id AND r.day = b.day AND yearless(r.title) = yearless(b.title))
     AND NOT EXISTS (SELECT 1 FROM ministry_ops x WHERE x.instance_id = b.instance_id AND x.ministry = 'calendar' AND x.archived_at IS NULL AND x.week_of = b.day AND yearless(x.title) = yearless(b.title));
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
COMMIT;
NOTIFY pgrst, 'reload schema';
