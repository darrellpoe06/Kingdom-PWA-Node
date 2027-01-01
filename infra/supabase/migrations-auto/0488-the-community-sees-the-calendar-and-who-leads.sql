-- 0488: The community sees the church's calendar and who leads each ministry, with no sign-in (DR-2634).
-- Darrell 2027-01-01: "the community events... without logging in... then once people logged in, they can see all the other things"; "Why can't the people see who is in leadership".
BEGIN;
-- community: a person said who it is for. NULL: nobody has said, and what the church already posted in public (Ari's book, 0486) is for everybody.
ALTER TABLE public.ministry_ops ADD COLUMN IF NOT EXISTS community boolean;

CREATE OR REPLACE FUNCTION public.for_the_community(o public.ministry_ops) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT o.ministry = 'calendar' AND o.archived_at IS NULL AND o.member_visible AND coalesce(o.community, EXISTS (SELECT 1 FROM calendar_book b WHERE b.event_id = o.id))
$$;
REVOKE ALL ON FUNCTION public.for_the_community(public.ministry_ops) FROM PUBLIC, anon, authenticated;

/* What anybody may see: the events that are for the community, services the church published, and open movie nights. No team's work, no names of who serves, no rooms, no homes, no money. */
CREATE OR REPLACE FUNCTION public.community_calendar(p_slug text, p_from date, p_to date) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE c uuid; out_ jsonb;
BEGIN
  SELECT id INTO c FROM instances WHERE slug = lower(btrim(p_slug)) AND instance_type = 'church';
  IF c IS NULL OR p_from IS NULL OR p_to IS NULL OR p_to < p_from OR p_to - p_from > 400 THEN RETURN '[]'; END IF;
  SELECT coalesce(jsonb_agg(jsonb_build_object('kind', 'church-event', 'id', o.id, 'title', o.title, 'detail', o.detail, 'day', o.week_of, 'area', coalesce(o.area, lower(o.sent_by_unit), ''), 'repeats', o.repeats, 'until', o.repeat_until,
           'skips', o.skips, 'picture', o.picture_site, 'community', true)), '[]') INTO out_
    FROM ministry_ops o WHERE o.instance_id = c AND for_the_community(o) AND o.week_of <= p_to
     AND (CASE WHEN o.repeats = 'none' THEN coalesce(substring(o.detail FROM 'Through: (\d{4}-\d{2}-\d{2})')::date, o.week_of) >= p_from ELSE o.repeat_until IS NULL OR o.repeat_until >= p_from END);
  out_ := out_ || (SELECT coalesce(jsonb_agg(jsonb_build_object('kind', 'service', 'id', s.id, 'title', coalesce(nullif(btrim(s.theme), ''), nullif(btrim(s.title), ''), 'Special service'), 'day', s.service_date, 'clock', s.start_time)), '[]')
    FROM church_service_programs s WHERE s.instance_id = c AND s.status = 'published' AND s.service_date BETWEEN p_from AND p_to
     AND (s.service_type = 'special' OR (s.service_type = 'sunday' AND extract(dow FROM s.service_date) <> 0) OR (s.service_type = 'wednesday' AND extract(dow FROM s.service_date) <> 3)));
  RETURN out_ || (SELECT coalesce(jsonb_agg(jsonb_build_object('kind', 'movie', 'id', n.id, 'title', CASE WHEN n.show_title THEN n.title ELSE 'Movie night' END, 'starts_at', n.starts_at, 'minutes', n.minutes, 'place', n.place, 'off', n.status = 'called_off')), '[]')
    FROM church_movie_nights n WHERE n.instance_id = c AND n.status IN ('open', 'called_off') AND n.starts_at >= church_moment(p_from, '00:00') AND n.starts_at < church_moment(p_to + 1, '00:00'));
END $$;
REVOKE ALL ON FUNCTION public.community_calendar(text, date, date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.community_calendar(text, date, date) TO anon, authenticated, service_role;

/* Who leads each ministry: the name they go by, and whether they lead or assist. Nothing else about them, and nobody else on the team. */
CREATE OR REPLACE FUNCTION public.community_leaders(p_slug text) RETURNS TABLE (ministry text, name text, job text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH c AS (SELECT id FROM instances WHERE slug = lower(btrim(p_slug)) AND instance_type = 'church'), x AS (
    SELECT m.ministry, m.display_name AS name, m.job, m.place, 0 AS rank FROM ministry_members m JOIN c ON m.instance_id = c.id WHERE m.job IN ('leader', 'assistant')
    UNION ALL SELECT 'bus', d.display_name, CASE d.driver_role WHEN 'coordinator' THEN 'leader' ELSE 'assistant' END, d.place, 1 FROM bus_drivers d JOIN c ON d.instance_id = c.id WHERE d.active AND d.driver_role IN ('coordinator', 'assistant')
    UNION ALL SELECT 'choir', h.display_name, CASE h.choir_role WHEN 'director' THEN 'leader' ELSE 'assistant' END, h.place, 1 FROM choir_members h JOIN c ON h.instance_id = c.id WHERE h.choir_role IN ('director', 'assistant'))
  SELECT x.ministry, btrim(x.name), x.job FROM x
   WHERE coalesce(btrim(x.name), '') <> '' AND NOT looks_like_a_sign_in(x.name) AND position('@' IN x.name) = 0
     AND NOT (x.rank = 1 AND EXISTS (SELECT 1 FROM x y WHERE y.rank = 0 AND y.ministry = x.ministry AND lower(btrim(y.name)) = lower(btrim(x.name))))
   ORDER BY x.ministry, x.job DESC, x.place NULLS LAST, x.name LIMIT 300
$$;
REVOKE ALL ON FUNCTION public.community_leaders(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.community_leaders(text) TO anon, authenticated;

-- Whoever puts something on says whether it is for the community; the page that changes it is told what was said.
DO $$
DECLARE src text := pg_get_functiondef('public.calendar_save(uuid,uuid,uuid,jsonb)'::regprocedure); is_now text;
BEGIN
  IF position('SET community' IN src) = 0 THEN
    is_now := replace(src, 'IF p_send IS NOT NULL THEN INSERT INTO calendar_sends', 'IF church AND p_thing ? ''community'' THEN UPDATE ministry_ops SET community = open_ AND coalesce((p_thing ->> ''community'')::boolean, false) WHERE id = made; END IF;
  IF p_send IS NOT NULL THEN INSERT INTO calendar_sends');
    IF is_now = src THEN RAISE EXCEPTION '0488: calendar_save is not the one this knows'; END IF;
    EXECUTE is_now;
  END IF;
  src := pg_get_functiondef('public.calendar_church(uuid,date,date)'::regprocedure);
  IF position('''community''' IN src) = 0 THEN
    is_now := replace(src, '''team'', NOT o.member_visible', '''community'', for_the_community(o), ''team'', NOT o.member_visible');
    IF is_now = src THEN RAISE EXCEPTION '0488: calendar_church is not the one this knows'; END IF;
    EXECUTE is_now;
  END IF;
END $$;
COMMIT;
NOTIFY pgrst, 'reload schema';
