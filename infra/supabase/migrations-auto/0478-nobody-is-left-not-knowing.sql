-- =============================================================================
-- 0478 -- nobody is left not knowing: a time called off, somewhere else to be, and when a pickup is (DR-2609)
-- =============================================================================
-- What DR-2606, DR-2607 and DR-2608 said was still open.
--   1. A time that is taken away is called off, not erased, and everybody who was on it is told once.
--   2. serving_elsewhere(): the bus coordinator is told where else a driver is before the driver is put on, as every other ministry is.
--   3. Days a person told the choir they are away count, on every ministry. That they are away is said, and never why.
--   4. Whoever runs the clothes ministry sets the day and time of a pickup, and the giver is told.
-- Kept from 0475, 0476 and 0477: who may read, plan, put on, answer and be rung, word for word. IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
SET LOCAL check_function_bodies = off;
ALTER TABLE public.church_shifts ADD COLUMN IF NOT EXISTS called_off_at timestamptz;
ALTER TABLE public.church_clothes_gifts ADD COLUMN IF NOT EXISTS pickup_at timestamptz, ADD COLUMN IF NOT EXISTS pickup_set_at timestamptz, ADD COLUMN IF NOT EXISTS pickup_set_by uuid REFERENCES auth.users(id) ON DELETE SET NULL;

/* Every place everybody is. A time that was called off is nobody's place. */
CREATE OR REPLACE FUNCTION public.serving_all(p_instance uuid, p_from timestamptz, p_to timestamptz)
RETURNS TABLE (id uuid, ministry text, what text, starts_at timestamptz, ends_at timestamptz, needs int, series uuid, row_id uuid, person uuid, name text, answer text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT s.id, s.ministry, s.what, s.starts_at, s.ends_at, s.needs::int, s.series, p.id, p.person, CASE WHEN p.person IS NULL THEN p.name ELSE name_at_church(p_instance, p.person) END, p.answer
    FROM church_shifts s LEFT JOIN church_shift_people p ON p.shift_id = s.id WHERE s.instance_id = p_instance AND s.called_off_at IS NULL AND s.starts_at < p_to AND s.ends_at > p_from
  UNION ALL
  SELECT b.id, 'bus', coalesce('Driving ' || nullif(btrim(b.route_name), ''), 'Driving'), b.a, CASE WHEN b.z > b.a THEN b.z ELSE b.z + interval '1 day' END, 1, NULL, NULL, b.who,
         b.called, CASE b.status WHEN 'confirmed' THEN 'yes' WHEN 'covered' THEN 'yes' WHEN 'declined' THEN 'no' ELSE 'asked' END
    FROM (SELECT x.id, x.route_name, x.status, coalesce(x.driver_user_id, d.user_id) AS who, coalesce(nullif(btrim(x.driver_name), ''), d.display_name) AS called,
                 church_moment(x.service_date, x.arrive_time) AS a, church_moment(x.service_date, x.end_time) AS z
            FROM bus_schedule x LEFT JOIN bus_drivers d ON d.id = x.driver_id
           WHERE x.instance_id = p_instance AND x.service_date BETWEEN (p_from AT TIME ZONE 'America/Chicago')::date - 1 AND (p_to AT TIME ZONE 'America/Chicago')::date) b
   WHERE b.a IS NOT NULL AND b.z IS NOT NULL AND b.a < p_to AND CASE WHEN b.z > b.a THEN b.z ELSE b.z + interval '1 day' END > p_from
$$;
/* Where else this person is in those minutes, and whether they said they are away. */
CREATE OR REPLACE FUNCTION public.serving_clash(p_instance uuid, p_person uuid, p_name text, p_starts timestamptz, p_ends timestamptz, p_but uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(x.j ORDER BY x.at), '[]') FROM (
    SELECT a.starts_at AS at, jsonb_build_object('ministry', a.ministry, 'what', a.what, 'starts_at', a.starts_at, 'ends_at', a.ends_at) AS j
      FROM serving_all(p_instance, p_starts, p_ends) a
     WHERE a.id IS DISTINCT FROM p_but AND a.answer <> 'no'
       AND CASE WHEN p_person IS NOT NULL THEN a.person = p_person ELSE a.person IS NULL AND lower(btrim(a.name)) = lower(btrim(p_name)) END
    UNION ALL -- days they told the choir they are away; never why
    SELECT p_starts, jsonb_build_object('ministry', 'choir', 'away', true, 'starts_at', p_starts, 'ends_at', p_ends) FROM choir_absences c
     WHERE c.instance_id = p_instance AND p_person IS NOT NULL AND c.user_id = p_person
       AND c.start_date <= ((p_ends - interval '1 second') AT TIME ZONE 'America/Chicago')::date AND coalesce(c.end_date, c.start_date) >= (p_starts AT TIME ZONE 'America/Chicago')::date
    GROUP BY 1) x
$$;
/* Call a time off: this one, or this one and every later one made with it. */
CREATE OR REPLACE FUNCTION public.shift_drop(p_shift uuid, p_rest boolean) RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE s church_shifts; n int;
BEGIN
  SELECT * INTO s FROM church_shifts WHERE id = p_shift;
  IF NOT FOUND OR auth.uid() IS NULL OR NOT coalesce(answers_for_team(s.instance_id, s.ministry, auth.uid()), false) THEN RETURN 0; END IF;
  UPDATE church_shifts x SET called_off_at = now() WHERE x.called_off_at IS NULL AND (x.id = s.id OR (p_rest AND s.series IS NOT NULL AND x.series = s.series AND x.starts_at >= s.starts_at));
  GET DIAGNOSTICS n = ROW_COUNT; RETURN n;
END $$;
/* Put somebody on (0475). A time that was called off is gone. */
CREATE OR REPLACE FUNCTION public.shift_put(p_shift uuid, p_who uuid, p_anyway boolean) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE s church_shifts; me uuid := auth.uid(); person_ uuid; name_ text; hit jsonb; boss boolean;
BEGIN
  SELECT * INTO s FROM church_shifts WHERE id = p_shift FOR UPDATE;
  IF NOT FOUND OR me IS NULL OR s.called_off_at IS NOT NULL THEN RETURN jsonb_build_object('why', 'gone'); END IF;
  boss := coalesce(answers_for_team(s.instance_id, s.ministry, me), false);
  IF p_who IS NULL THEN
    IF NOT boss AND NOT coalesce(on_the_team(s.instance_id, s.ministry, me), false) THEN RETURN jsonb_build_object('why', 'not-on-the-team'); END IF;
    person_ := me; name_ := '';
  ELSE
    IF NOT boss THEN RETURN jsonb_build_object('why', 'not-yours'); END IF;
    SELECT t.u, t.n INTO person_, name_ FROM (
      SELECT m.user_id AS u, m.display_name AS n FROM ministry_members m WHERE m.id = p_who AND m.instance_id = s.instance_id AND m.ministry = s.ministry
      UNION ALL SELECT d.user_id, d.display_name FROM bus_drivers d WHERE d.id = p_who AND d.instance_id = s.instance_id AND s.ministry = 'bus' AND d.active
      UNION ALL SELECT c.user_id, c.display_name FROM choir_members c WHERE c.id = p_who AND c.instance_id = s.instance_id AND s.ministry IN ('choir', 'band', 'music')) t LIMIT 1;
    IF NOT FOUND THEN RETURN jsonb_build_object('why', 'not-on-the-team'); END IF;
  END IF;
  IF (SELECT count(*) FROM church_shift_people p WHERE p.shift_id = s.id AND p.answer <> 'no' AND p.person IS DISTINCT FROM coalesce(person_, '00000000-0000-0000-0000-000000000000')) >= s.needs AND NOT boss THEN
    RETURN jsonb_build_object('why', 'full'); END IF;
  hit := serving_clash(s.instance_id, person_, name_, s.starts_at, s.ends_at, s.id);
  IF jsonb_array_length(hit) > 0 AND NOT coalesce(p_anyway, false) THEN RETURN jsonb_build_object('clash', hit); END IF;
  IF person_ IS NULL THEN
    INSERT INTO church_shift_people (shift_id, name) VALUES (s.id, btrim(name_)) ON CONFLICT DO NOTHING;
  ELSE
    INSERT INTO church_shift_people (shift_id, person, answer) VALUES (s.id, person_, CASE WHEN person_ = me THEN 'yes' ELSE 'asked' END)
      ON CONFLICT (shift_id, person) WHERE person IS NOT NULL DO UPDATE SET answer = EXCLUDED.answer, put_by = me, put_at = now();
  END IF;
  RETURN jsonb_build_object('ok', true);
END $$;
/*
 * For whoever answers for a team, about somebody on that team's own list: where else they are that day between those hours. NULL for anybody else.
 */
CREATE OR REPLACE FUNCTION public.serving_elsewhere(p_instance uuid, p_ministry text, p_who uuid, p_day date, p_from text, p_to text, p_but uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE person_ uuid; name_ text; a timestamptz := church_moment(p_day, p_from); z timestamptz := church_moment(p_day, p_to);
BEGIN
  IF auth.uid() IS NULL OR NOT coalesce(answers_for_team(p_instance, p_ministry, auth.uid()), false) OR a IS NULL OR z IS NULL THEN RETURN NULL; END IF;
  IF z <= a THEN z := z + interval '1 day'; END IF;
  SELECT t.u, t.n INTO person_, name_ FROM (SELECT d.user_id AS u, d.display_name AS n FROM bus_drivers d WHERE d.id = p_who AND d.instance_id = p_instance AND p_ministry = 'bus'
    UNION ALL SELECT m.user_id, m.display_name FROM ministry_members m WHERE m.id = p_who AND m.instance_id = p_instance AND m.ministry = p_ministry) t LIMIT 1;
  IF NOT FOUND THEN RETURN '[]'; END IF;
  RETURN serving_clash(p_instance, person_, name_, a, z, p_but);
END $$;
CREATE OR REPLACE FUNCTION public.serve_to_ring(p_key uuid) RETURNS TABLE (instance_id uuid, once text, side text, home_id uuid, user_ids uuid[]) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH x AS (SELECT s.instance_id AS inst, s.ministry, s.starts_at, p.* FROM church_shift_people p JOIN church_shifts s ON s.id = p.shift_id WHERE s.called_off_at IS NULL AND s.starts_at > now() AND (p_key IS NULL OR s.id = p_key)),
  news AS (
    SELECT inst, 'serve-ask:' || id || ':' || extract(epoch FROM put_at)::bigint AS once, 'serve'::text AS side, person FROM x
     WHERE p_key IS NOT NULL AND answer = 'asked' AND person IS DISTINCT FROM put_by AND put_at > now() - interval '15 minutes'
    UNION ALL
    SELECT x.inst, 'serve-no:' || x.id || ':' || extract(epoch FROM x.answered_at)::bigint, 'servenot', m.user_id FROM x JOIN ministry_members m ON m.instance_id = x.inst AND m.ministry = x.ministry AND m.job = 'leader'
     WHERE p_key IS NOT NULL AND x.answer = 'no' AND x.answered_at > now() - interval '15 minutes' AND x.answered_by = x.person AND m.user_id IS DISTINCT FROM x.person
    UNION ALL
    SELECT inst, 'serve-soon:' || id, 'servesoon', person FROM x
     WHERE p_key IS NULL AND answer <> 'no' AND starts_at < now() + interval '24 hours' AND put_at < now() - interval '3 hours' AND extract(hour FROM now() AT TIME ZONE 'America/Chicago') BETWEEN 9 AND 19
    UNION ALL -- called off: everybody who was on it, or on a later week of it, once
    SELECT s.instance_id, 'serve-off:' || coalesce(s.series, s.id) || ':' || extract(epoch FROM s.called_off_at)::bigint, 'serveoff', p.person FROM church_shifts k
      JOIN church_shifts s ON s.id = k.id OR s.series = k.series JOIN church_shift_people p ON p.shift_id = s.id
     WHERE k.id = p_key AND s.called_off_at > now() - interval '15 minutes' AND s.starts_at > now() AND p.answer <> 'no')
  SELECT n.inst, n.once, n.side, NULL::uuid, array_agg(DISTINCT n.person) FROM news n WHERE n.person IS NOT NULL AND may_ring(n.inst, n.person, n.once) GROUP BY n.inst, n.once, n.side LIMIT 100
$$;

/* The day and time a gift is picked up. Setting it again is a new time, and the giver is told again. */
CREATE OR REPLACE FUNCTION public.clothes_pickup(p_gift uuid, p_day date, p_clock text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE at_ timestamptz := church_moment(p_day, p_clock);
BEGIN
  IF at_ IS NULL OR at_ < now() - interval '1 day' THEN RETURN false; END IF;
  UPDATE church_clothes_gifts g SET pickup_at = at_, pickup_set_at = now(), pickup_set_by = auth.uid() WHERE g.id = p_gift AND g.status = 'offered' AND coalesce(church_area(g.instance_id, 'clothes'), false);
  RETURN FOUND;
END $$;
CREATE OR REPLACE FUNCTION public.clothes_i_gave(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'what', g.what, 'who_for', g.who_for, 'size', g.size, 'how_many', g.how_many, 'how', g.how, 'pickup_at', g.pickup_at, 'note', g.note, 'pictures', g.pictures, 'status', g.status, 'offered_at', g.offered_at,
           'answered_at', g.answered_at, 'answer_note', g.answer_note, 'came', t.how_many, 'went', (SELECT coalesce(sum(o.how_many), 0) FROM church_clothes_out o WHERE o.thing_id = g.thing_id)) ORDER BY g.offered_at DESC), '[]')
    FROM (SELECT * FROM church_clothes_gifts x WHERE x.instance_id = p_instance AND x.giver = auth.uid() AND x.status <> 'taken-back' ORDER BY x.offered_at DESC LIMIT 200) g LEFT JOIN church_clothes_in t ON t.id = g.thing_id
$$;
CREATE OR REPLACE FUNCTION public.clothes_gifts(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN coalesce(church_area(p_instance, 'clothes'), false) THEN (SELECT coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'name', CASE WHEN g.giver IS NULL THEN 'Somebody whose account is gone' ELSE name_at_church(p_instance, g.giver) END,
           'what', g.what, 'who_for', g.who_for, 'size', g.size, 'how_many', g.how_many, 'how', g.how, 'pickup_at', g.pickup_at, 'note', g.note, 'pictures', g.pictures, 'offered_at', g.offered_at) ORDER BY g.offered_at), '[]')
    FROM church_clothes_gifts g WHERE g.instance_id = p_instance AND g.status = 'offered') END
$$;
CREATE OR REPLACE FUNCTION public.clothes_to_ring(p_key uuid) RETURNS TABLE (instance_id uuid, once text, side text, home_id uuid, user_ids uuid[]) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH g AS (SELECT * FROM church_clothes_gifts x WHERE x.id = p_key),
  runs AS (SELECT c.user_id AS person FROM g JOIN member_capabilities c ON c.instance_id = g.instance_id AND c.capability = 'write:clothes' JOIN instance_members m ON m.instance_id = c.instance_id AND m.user_id = c.user_id
           UNION SELECT l.user_id FROM g JOIN ministry_members l ON l.instance_id = g.instance_id AND l.ministry = 'clothes' AND l.job = 'leader' WHERE l.user_id IS NOT NULL),
  news AS (
    SELECT g.instance_id AS inst, 'clothes-gift:' || g.id AS once, 'clothes'::text AS side, w.person FROM g CROSS JOIN LATERAL (
        SELECT person FROM runs UNION SELECT m.user_id FROM instance_members m WHERE m.instance_id = g.instance_id AND m.role IN ('owner', 'admin') AND NOT EXISTS (SELECT 1 FROM runs)) w
     WHERE g.status = 'offered' AND g.offered_at > now() - interval '15 minutes' AND w.person IS DISTINCT FROM g.giver
    UNION ALL
    SELECT g.instance_id, 'clothes-came:' || g.id || ':' || extract(epoch FROM g.answered_at)::bigint, 'clothescame', g.giver FROM g
     WHERE g.status IN ('received', 'not-this') AND g.answered_at > now() - interval '15 minutes' AND g.giver IS NOT NULL AND g.answered_by IS DISTINCT FROM g.giver
    UNION ALL
    SELECT g.instance_id, 'clothes-pickup:' || g.id || ':' || extract(epoch FROM g.pickup_set_at)::bigint, 'clothespickup', g.giver FROM g
     WHERE g.status = 'offered' AND g.pickup_set_at > now() - interval '15 minutes' AND g.giver IS NOT NULL AND g.pickup_set_by IS DISTINCT FROM g.giver)
  SELECT n.inst, n.once, n.side, NULL::uuid, array_agg(DISTINCT n.person) FROM news n WHERE may_ring(n.inst, n.person, n.once) GROUP BY n.inst, n.once, n.side
$$;
DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['serving_elsewhere(uuid, text, uuid, date, text, text, uuid)', 'clothes_pickup(uuid, date, text)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
COMMIT;
NOTIFY pgrst, 'reload schema';
