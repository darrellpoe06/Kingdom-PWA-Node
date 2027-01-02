-- =============================================================================
-- 0519: the conference the office put up is the one a visitor sees (DR-2715)
-- =============================================================================
-- Measured 2027-01-02. The office had put up the 78th National Assembly, July 14 - 16, 2027.
-- A visitor with no account may read no row of `conferences` (0023), so the page showed them a
-- face written in the app: the 77th, over since July 2026. Whoever registered was registered for that.
--
-- One function, for anybody: the church's active conferences, with what a poster would say, and the
-- schedule by day, time, title, speaker and room. Nothing else of the office's work: no seat counts,
-- no registrations, no who-made-it, no draft or archived one.
-- SECURITY DEFINER with a fixed search_path. Idempotent.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.church_conferences(p_slug text) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object(
           'id', c.id, 'name', c.name, 'theme', c.theme, 'host', c.host, 'location', c.location,
           'start_date', c.start_date, 'end_date', c.end_date, 'dates_label', c.dates_label,
           'livestream_url', c.livestream_url, 'site_url', c.site_url, 'status', c.status, 'created_at', c.created_at,
           'sessions', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'day', s.day, 'session_date', s.session_date,
                                 'time', s.time, 'title', s.title, 'speaker', s.speaker, 'room', r.name)
                                 ORDER BY s.session_date NULLS LAST, s.sort_order, s.created_at), '[]')
                          FROM event_sessions s LEFT JOIN event_center_resources r ON r.id = s.room_resource_id
                         WHERE s.conference_id = c.id AND s.instance_id = c.instance_id AND s.status = 'active'))
           ORDER BY c.created_at, c.id), '[]')
    FROM conferences c JOIN instances i ON i.id = c.instance_id
   WHERE i.slug = lower(btrim(p_slug)) AND i.instance_type = 'church' AND c.status = 'active'
$$;
REVOKE ALL ON FUNCTION public.church_conferences(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.church_conferences(text) TO anon, authenticated, service_role;

NOTIFY pgrst, 'reload schema';
