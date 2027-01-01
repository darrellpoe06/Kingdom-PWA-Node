-- 0505: An event that comes again wears its flyer on every one of its days, and the Friday nights that are coming are on the calendar (DR-2667).
--   Darrell, 2027-01-01: "why do some GriefShare flyers land and sometimes it has a logo? Should be easy to find, identify, and put in proper
--   locations." Measured: 1 of 10 GriefShare days and 1 of 14 reading program days had the flyer.
-- One event is the same name at the same church with no more than 14 days between one day and the next. So a weekly class keeps its flyer, and
-- last year's Mother's Day does not lend one to this year's. A guest speaker is a different person each time and never lends a flyer.
BEGIN;
CREATE OR REPLACE FUNCTION public.flyer_to_every_day(p_id uuid) RETURNS int LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  WITH RECURSIVE one AS (SELECT id, instance_id, lower(btrim(title)) name, week_of, picture_site FROM ministry_ops
      WHERE id = p_id AND ministry = 'calendar' AND archived_at IS NULL AND picture_site IS NOT NULL AND title !~* 'guest speaker'),
    run AS (SELECT id, week_of FROM one
      UNION SELECT m.id, m.week_of FROM run r, one o, ministry_ops m WHERE m.instance_id = o.instance_id AND m.ministry = 'calendar' AND m.archived_at IS NULL
        AND lower(btrim(m.title)) = o.name AND m.picture_site IS NULL AND m.picture_path IS NULL AND m.week_of BETWEEN r.week_of - 14 AND r.week_of + 14),
    given AS (UPDATE ministry_ops m SET picture_site = o.picture_site FROM one o WHERE m.id IN (SELECT id FROM run) AND m.picture_site IS NULL RETURNING 1)
  SELECT count(*)::int FROM given $$;
REVOKE ALL ON FUNCTION public.flyer_to_every_day(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.flyer_stays_with_its_event() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN PERFORM flyer_to_every_day(NEW.id); RETURN NULL; END IF;
  IF NEW.picture_site IS NULL AND NEW.picture_path IS NULL AND NEW.title !~* 'guest speaker' THEN
    SELECT m.picture_site INTO NEW.picture_site FROM ministry_ops m WHERE m.instance_id = NEW.instance_id AND m.ministry = 'calendar' AND m.archived_at IS NULL AND m.picture_site IS NOT NULL
      AND lower(btrim(m.title)) = lower(btrim(NEW.title)) AND m.week_of BETWEEN NEW.week_of - 14 AND NEW.week_of + 14 ORDER BY abs(m.week_of - NEW.week_of) LIMIT 1;
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.flyer_stays_with_its_event() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS flyer_comes_with_it ON public.ministry_ops;
CREATE TRIGGER flyer_comes_with_it BEFORE INSERT ON public.ministry_ops FOR EACH ROW WHEN (NEW.ministry = 'calendar') EXECUTE FUNCTION public.flyer_stays_with_its_event();
DROP TRIGGER IF EXISTS flyer_goes_to_every_day ON public.ministry_ops;
-- Only when a person or the website gives a flyer (never as this gives them out), and never when one is taken off.
CREATE TRIGGER flyer_goes_to_every_day AFTER UPDATE OF picture_site ON public.ministry_ops FOR EACH ROW
  WHEN (NEW.ministry = 'calendar' AND OLD.picture_site IS NULL AND NEW.picture_site IS NOT NULL AND pg_trigger_depth() = 0) EXECUTE FUNCTION public.flyer_stays_with_its_event();

SELECT count(flyer_to_every_day(m.id)) FROM (SELECT id FROM ministry_ops WHERE ministry = 'calendar' AND picture_site IS NOT NULL AND archived_at IS NULL) m;

-- The office's own flyer, sent October 22, 2026, names eight Friday nights. These five are still coming. An event the office took off is not put back.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM instances WHERE slug = 'colg' AND instance_type = 'church') THEN
    PERFORM calendar_gather('colg', (SELECT jsonb_agg(jsonb_build_object('key', 'flyer:friday-family-fun-nights:' || d, 'title', 'Friday Family Fun Night: ' || w, 'day', d, 'time', '6:00 PM – 8:00 PM', 'note', n || ' All ages welcome.', 'found_in', 'the office''s Friday Family Fun Nights flyer'))
      FROM (VALUES ('2027-01-22', 'Chess Night', 'Think. Strategize. Grow together.'), ('2027-02-19', 'Craft Night', 'Create. Share. Show God’s love.'), ('2027-03-05', 'Karaoke Night', 'All voices welcome!'),
        ('2027-04-23', 'Food and Fellowship', 'Share a meal. Build community.'), ('2027-05-14', 'Outdoor Fun Night', 'Play outside. Enjoy creation. Make memories!')) v(d, w, n)));
  END IF;
END $$;
COMMIT;
