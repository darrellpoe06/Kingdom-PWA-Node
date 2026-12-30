-- 0414: a ride request rings whoever runs the bus, and anyone signed in can ask for one (DR-2453).
--
--   bus_to_ring(key)   who hears about a ride asked for in the last 15 minutes at this church: the coordinator, his
--                      assistants and dispatch. Where nobody is seated, the office. And the rider, when their ride moves.
--   ask_for_a_ride()   someone signed in who is not in the church yet can ask. Three in a day. It makes them nothing else:
--                      they read their own request and no other row of the church.
BEGIN;
SET LOCAL check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.bus_to_ring(p_key uuid)
RETURNS TABLE (instance_id uuid, once text, side text, home_id uuid, user_ids uuid[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH runs AS (
    SELECT d.user_id AS person FROM bus_drivers d JOIN instance_members m ON m.instance_id = d.instance_id AND m.user_id = d.user_id
     WHERE d.instance_id = p_key AND d.active AND d.driver_role IN ('coordinator', 'assistant', 'dispatch')
    UNION
    SELECT c.user_id FROM member_capabilities c JOIN instance_members m ON m.instance_id = c.instance_id AND m.user_id = c.user_id
     WHERE c.instance_id = p_key AND c.capability = 'write:bus'
  ), hears AS (
    SELECT r.id, 'ride:' || r.id AS once, 'bus' AS side, w.person, r.requested_by AS by_whom
      FROM bus_ride_requests r CROSS JOIN LATERAL (
        SELECT person FROM runs
        UNION SELECT m.user_id FROM instance_members m WHERE m.instance_id = p_key AND m.role IN ('owner', 'admin') AND NOT EXISTS (SELECT 1 FROM runs)
      ) w
     WHERE r.instance_id = p_key AND r.status = 'new' AND r.created_at > now() - interval '15 minutes'
    UNION ALL
    SELECT r.id, 'ride:' || r.id || ':' || r.status, 'rider', r.requested_by, r.updated_by
      FROM bus_ride_requests r
     WHERE r.instance_id = p_key AND r.status IN ('acknowledged', 'scheduled', 'declined') AND r.updated_at > now() - interval '15 minutes'
  )
  SELECT p_key, h.once, h.side, NULL::uuid, array_agg(DISTINCT h.person)
    FROM hears h LEFT JOIN arrival_choices c ON c.user_id = h.person
   WHERE h.person IS NOT NULL AND h.person IS DISTINCT FROM h.by_whom
     AND coalesce((c.rings ->> 'people')::boolean, true)
     AND NOT extract(dow FROM now() AT TIME ZONE 'America/Chicago')::int = ANY (coalesce(c.quiet_days, '{}'))
     AND NOT EXISTS (SELECT 1 FROM push_sends p WHERE p.instance_id = p_key AND p.dedupe_key = h.once)
   GROUP BY h.once, h.side
   LIMIT 60
$$;
REVOKE ALL ON FUNCTION public.bus_to_ring(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bus_to_ring(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.ask_for_a_ride(p_ride jsonb, p_church text DEFAULT 'colg') RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  me uuid := auth.uid();
  church uuid;
  who text := left(trim(coalesce(p_ride ->> 'rider_name', '')), 80);
  phone text := left(trim(coalesce(p_ride ->> 'rider_phone', '')), 40);
  address text := left(trim(coalesce(p_ride ->> 'pickup_address', '')), 200);
  area text := left(trim(coalesce(p_ride ->> 'pickup_area', '')), 80);
BEGIN
  IF me IS NULL OR coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) THEN RETURN jsonb_build_object('skipped', 'signed-out'); END IF;
  SELECT id INTO church FROM instances WHERE slug = lower(trim(p_church)) AND instance_type = 'church';
  IF church IS NULL THEN RETURN jsonb_build_object('skipped', 'no-church'); END IF;
  IF who = '' OR phone = '' OR (address = '' AND area = '') THEN RETURN jsonb_build_object('skipped', 'incomplete'); END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(me::text, 414));
  IF (SELECT count(*) FROM bus_ride_requests WHERE requested_by = me AND created_at > now() - interval '1 day') >= 3 THEN
    RETURN jsonb_build_object('skipped', 'enough-today');
  END IF;
  INSERT INTO bus_ride_requests (instance_id, requested_by, rider_name, rider_phone, pickup_area, pickup_address, service_date, service_slot,
                                 passengers, accessible_needed, notes, status, created_by)
  VALUES (church, me, who, phone, nullif(area, ''), nullif(address, ''), nullif(p_ride ->> 'service_date', '')::date, left(nullif(p_ride ->> 'service_slot', ''), 40),
          least(greatest(coalesce((p_ride ->> 'passengers')::int, 1), 1), 60), coalesce((p_ride ->> 'accessible_needed')::boolean, false),
          left(nullif(trim(coalesce(p_ride ->> 'notes', '')), ''), 500), 'new', me);
  RETURN jsonb_build_object('saved', true, 'church', church);
END $$;
REVOKE ALL ON FUNCTION public.ask_for_a_ride(jsonb, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ask_for_a_ride(jsonb, text) TO authenticated;

COMMIT;
NOTIFY pgrst, 'reload schema';
