-- 0455: whoever runs a space sees how it is used, by everyone in it, however they came in (DR-2536).
--   user_usage_metrics (0145) counted only members of a space. Managers, workers and tenants of the rentals come in by an invitation or
--   a lease and are members of nothing, so their usage was refused to the man who owns the rentals. The owner of the platform sees all.
--   What somebody opened in the therapy app is told to nobody but them (0432's rule): that they came is.
CREATE OR REPLACE FUNCTION public.sees_use_of(p_user uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH mine AS (SELECT m.instance_id, m.role, i.slug FROM instance_members m JOIN instances i ON i.id = m.instance_id WHERE m.user_id = auth.uid() AND m.role IN ('owner', 'admin'))
  SELECT auth.uid() IS NOT NULL AND (p_user = auth.uid()
      OR EXISTS (SELECT 1 FROM mine WHERE slug = 'poe-family' AND role = 'owner')
      OR EXISTS (SELECT 1 FROM mine JOIN instance_members b USING (instance_id) WHERE b.user_id = p_user)
      OR EXISTS (SELECT 1 FROM mine JOIN property_access_invites v USING (instance_id) WHERE v.claimed_by = p_user AND NOT v.revoked)
      OR EXISTS (SELECT 1 FROM mine JOIN rental_tenancies t USING (instance_id) WHERE t.tenant_user_id = p_user))
$$;

CREATE OR REPLACE FUNCTION public.user_usage_metrics(target_user uuid, days_in int DEFAULT 30)
RETURNS TABLE (name text, views bigint, last_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
BEGIN
  IF NOT sees_use_of(target_user) THEN RAISE EXCEPTION 'user_usage_metrics: only a steward of one of their spaces can see a member''s usage' USING ERRCODE = '42501'; END IF;
  RETURN QUERY
    SELECT ue.name, count(*)::bigint, max(ue.at) FROM usage_events ue
     WHERE ue.owner = target_user AND ue.kind = 'view' AND (ue.door IS DISTINCT FROM 'tlc' OR target_user = auth.uid())
       AND ue.at > now() - make_interval(days => greatest(1, least(days_in, 365)))
     GROUP BY ue.name ORDER BY 2 DESC, 3 DESC LIMIT 20;
END $$;

/* The visits behind a count: when, in which app, and which lesson, newest first. No name asks for everything. */
CREATE OR REPLACE FUNCTION public.user_visits(p_user uuid, p_name text DEFAULT NULL, p_days int DEFAULT 30, p_limit int DEFAULT 60) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE from_ timestamptz := now() - make_interval(days => greatest(1, least(coalesce(p_days, 30), 365)));
BEGIN
  IF NOT sees_use_of(p_user) THEN RAISE EXCEPTION 'only someone who runs one of their spaces reads this' USING ERRCODE = '42501'; END IF;
  RETURN (SELECT jsonb_build_object('total', count(*), 'visits', coalesce(jsonb_agg(jsonb_build_object('name', x.name, 'kind', x.kind, 'at', x.at, 'door', x.door) ORDER BY x.at DESC) FILTER (WHERE x.r <= least(coalesce(p_limit, 60), 500)), '[]'))
    FROM (SELECT e.name, e.kind, e.at, e.door, row_number() OVER (ORDER BY e.at DESC) AS r FROM usage_events e
           WHERE e.owner = p_user AND e.at > from_ AND (e.door IS DISTINCT FROM 'tlc' OR p_user = auth.uid())
             AND CASE WHEN p_name IS NULL THEN e.kind IN ('view', 'use', 'lesson') ELSE e.name = p_name AND e.kind = 'view' END) x);
END $$;

/* One app, one kind of person at a time: what they open most, when they come, and where it broke for them. */
CREATE OR REPLACE FUNCTION public.admin_app_pattern(p_door text, p_days int DEFAULT 30) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE from_ timestamptz := now() - make_interval(days => greatest(1, least(coalesce(p_days, 30), 3650)));
BEGIN
  IF auth.uid() IS NULL OR coalesce(user_role_in_instance((SELECT id FROM instances WHERE slug = 'poe-family')), '') <> 'owner' THEN
    RAISE EXCEPTION 'only an owner of the platform reads this' USING ERRCODE = '42501'; END IF;
  RETURN (
    WITH home(door, slug) AS (VALUES ('poetech', 'poe-family'), ('lovecorner', 'colg'), ('moore', 'moore-divahs'), ('tlc', 'tlc-therapy-solutions'), ('tlc', 'tlc'), ('properties', 'poe-properties')),
    seat AS (
      SELECT m.user_id, m.role::text AS role FROM home h JOIN instances i ON i.slug = h.slug JOIN instance_members m ON m.instance_id = i.id WHERE h.door = p_door
      UNION ALL SELECT v.claimed_by, v.role_label FROM property_access_invites v WHERE p_door = 'properties' AND v.claimed_by IS NOT NULL AND NOT v.revoked
      UNION ALL SELECT t.tenant_user_id, 'tenant' FROM rental_tenancies t WHERE p_door = 'properties' AND t.tenant_user_id IS NOT NULL AND t.status IN ('active', 'pending')),
    -- one person, one group: the most they hold there
    who AS (SELECT DISTINCT ON (s.user_id) s.user_id, s.role FROM seat s
             ORDER BY s.user_id, array_position(ARRAY['owner', 'admin', 'manager', 'field_worker', 'member', 'tenant', 'household'], s.role) NULLS LAST),
    ev AS (SELECT e.owner, e.name, e.kind, e.at, (e.at AT TIME ZONE 'America/Chicago') AS here, coalesce(w.role, 'none') AS role
             FROM usage_events e LEFT JOIN who w ON w.user_id = e.owner WHERE e.door = p_door AND e.at >= from_),
    -- a visit is one person in one hour, so opening ten screens is one visit
    hours AS (SELECT role, jsonb_agg(jsonb_build_object('dow', dow, 'hour', hr, 'n', n)) AS j
                FROM (SELECT role, extract(dow FROM here)::int AS dow, extract(hour FROM here)::int AS hr, count(DISTINCT (owner, date_trunc('hour', here))) AS n FROM ev GROUP BY 1, 2, 3) h GROUP BY role),
    names AS (SELECT role, kind, jsonb_agg(jsonb_build_object('name', name, 'n', n, 'people', p, 'last', last_at) ORDER BY n DESC, name) AS j
                FROM (SELECT role, CASE WHEN kind = 'trouble' THEN kind ELSE 'opened' END AS kind, name, count(*) AS n, count(DISTINCT owner) AS p, max(at) AS last_at
                        FROM ev WHERE kind IN ('view', 'use', 'lesson', 'trouble') AND p_door <> 'tlc' GROUP BY 1, 2, 3) z GROUP BY 1, 2)
    SELECT jsonb_build_object(
      'trouble_since', (SELECT min(e.at) FROM usage_events e WHERE e.kind = 'trouble'),
      'groups', coalesce((SELECT jsonb_agg(jsonb_build_object('role', g.role, 'people', g.people, 'visits', g.visits,
           'hours', coalesce((SELECT j FROM hours h WHERE h.role = g.role), '[]'),
           'opened', coalesce((SELECT j FROM names n WHERE n.role = g.role AND n.kind = 'opened'), '[]'),
           'trouble', coalesce((SELECT j FROM names n WHERE n.role = g.role AND n.kind = 'trouble'), '[]')) ORDER BY g.visits DESC)
         FROM (SELECT role, count(DISTINCT owner) AS people, count(DISTINCT (owner, date_trunc('hour', here))) AS visits FROM ev GROUP BY role) g), '[]')));
END $$;
/* Which app each person signed up in, and how we know: the account says it (from this release on); or the first visit after it, within a
   day; or there was only one app then (The Love Corner got its own on 2026-07-31, the first of the others). Else it says nothing. */
CREATE OR REPLACE FUNCTION public.admin_signed_up_in() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
BEGIN
  IF auth.uid() IS NULL OR coalesce(user_role_in_instance((SELECT id FROM instances WHERE slug = 'poe-family')), '') <> 'owner' THEN
    RAISE EXCEPTION 'only an owner of the platform reads this' USING ERRCODE = '42501'; END IF;
  RETURN (SELECT coalesce(jsonb_object_agg(u.id, jsonb_build_object('signed_up_in', x.door, 'signed_up_how', x.how)), '{}')
    FROM auth.users u CROSS JOIN LATERAL (
      SELECT * FROM (
        SELECT 1 AS o, u.raw_user_meta_data ->> 'signup_door' AS door, 'said' AS how
        UNION ALL SELECT 2, 'poetech', 'academy' WHERE u.raw_user_meta_data ->> 'signup' = 'academy'
        UNION ALL (SELECT 3, e.door, 'first visit' FROM usage_events e WHERE e.owner = u.id AND e.door IS NOT NULL AND e.at < u.created_at + interval '1 day' ORDER BY e.at LIMIT 1)
        UNION ALL SELECT 4, 'poetech', 'only app' WHERE u.created_at < timestamptz '2026-07-31 00:00 America/Chicago') w
       WHERE w.door ~ '^[a-z][a-z0-9-]{0,31}$' ORDER BY w.o LIMIT 1) x
   WHERE u.email NOT LIKE '%@joined.poetech.us');
END $$;
REVOKE ALL ON FUNCTION public.admin_signed_up_in() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_signed_up_in() TO authenticated;
REVOKE ALL ON FUNCTION public.sees_use_of(uuid), public.user_usage_metrics(uuid, int), public.user_visits(uuid, text, int, int), public.admin_app_pattern(text, int) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sees_use_of(uuid), public.user_usage_metrics(uuid, int), public.user_visits(uuid, text, int, int), public.admin_app_pattern(text, int) TO authenticated;
NOTIFY pgrst, 'reload schema';
