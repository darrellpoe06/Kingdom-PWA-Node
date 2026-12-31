-- =============================================================================
-- 0466 -- a service says its own day and time, to everybody (DR-2585)
-- =============================================================================
-- Darrell, 2026-12-31, of the New Year's Eve watch service he had put in: "we also need to
-- add that to the system, so that way we can be aware and everybody will be aware."
-- A service that is not on its usual weekday, once the office publishes it, is told to
-- anybody: its name, its day and its time. Never who is in it, and never a draft.
-- IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
CREATE OR REPLACE FUNCTION public.church_services_told() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'name', coalesce(nullif(btrim(s.theme), ''), nullif(btrim(s.title), ''), 'Special service'), 'date', s.service_date, 'time', s.start_time) ORDER BY s.service_date, s.start_time), '[]')
    FROM church_service_programs s JOIN instances i ON i.id = s.instance_id
   WHERE i.slug = 'colg' AND i.instance_type = 'church' AND s.status = 'published' AND s.service_date >= (now() AT TIME ZONE 'America/Chicago')::date
     AND (s.service_type = 'special' OR (s.service_type = 'sunday' AND extract(dow FROM s.service_date) <> 0) OR (s.service_type = 'wednesday' AND extract(dow FROM s.service_date) <> 3))
$$;
REVOKE ALL ON FUNCTION public.church_services_told() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.church_services_told() TO anon, authenticated;
NOTIFY pgrst, 'reload schema';
COMMIT;
