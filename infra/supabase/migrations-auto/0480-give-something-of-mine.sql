-- =============================================================================
-- 0480 -- give something of mine: when it was put in, when and where I bring it, and who I write to (DR-2617)
-- =============================================================================
-- Darrell, 2026-12-31: "I should just be able to give something... take a picture of my clothes... state the size... It should have a
-- timestamp and a date that I put it in there, and then when I expect to deliver it to wherever, and schedule that with Deacon Smith...
-- and be able to send something to Deacon Smith as a message through the app... to make sure they can coordinate."
--   1. A gift carries a day, a time and a place, from either side; the other side says it works or names another. 0478's pickup_at is that
--      moment for both kinds, so a time already set is kept.
--   2. clothes_people_to_write(): who a giver, or somebody who chose a thing, writes to. Whoever runs the ministry; else the church office.
--   3. clothes_between(): those two may message each other while it is being given, and for sixty days after. 0481 asks it.
-- Kept from 0467, 0477, 0478 and 0479: who runs the ministry, what each may read, every count, and every ring. IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
SET LOCAL check_function_bodies = off;
ALTER TABLE public.church_clothes_gifts ADD COLUMN IF NOT EXISTS meet_where text NOT NULL DEFAULT '' CHECK (char_length(meet_where) <= 160), ADD COLUMN IF NOT EXISTS meet_ok_at timestamptz;

/* Whoever runs the clothes ministry; with nobody named yet, the church office. */
CREATE OR REPLACE FUNCTION public.clothes_runs(p_instance uuid) RETURNS SETOF uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH runs AS (SELECT c.user_id AS person FROM member_capabilities c JOIN instance_members m ON m.instance_id = c.instance_id AND m.user_id = c.user_id WHERE c.instance_id = p_instance AND c.capability = 'write:clothes'
           UNION SELECT l.user_id FROM ministry_members l WHERE l.instance_id = p_instance AND l.ministry = 'clothes' AND l.job = 'leader' AND l.user_id IS NOT NULL)
  SELECT person FROM runs UNION SELECT m.user_id FROM instance_members m WHERE m.instance_id = p_instance AND m.role IN ('owner', 'admin') AND m.user_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM runs)
$$;
/* Is one giving or choosing clothes, and the other running the ministry, now or in the last sixty days? */
CREATE OR REPLACE FUNCTION public.clothes_between(p_instance uuid, p_one uuid, p_two uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH part AS (SELECT g.giver AS person FROM church_clothes_gifts g WHERE g.instance_id = p_instance AND g.giver IN (p_one, p_two) AND g.status <> 'taken-back' AND (g.status = 'offered' OR g.answered_at > now() - interval '60 days')
           UNION SELECT k.taker FROM church_clothes_takes k WHERE k.instance_id = p_instance AND k.taker IN (p_one, p_two) AND (k.status = 'wants' OR (k.status <> 'let-go' AND k.done_at > now() - interval '60 days')))
  SELECT EXISTS (SELECT 1 FROM part p JOIN clothes_runs(p_instance) r(person) ON r.person <> p.person WHERE r.person IN (p_one, p_two))
$$;
/* Who I write to about what I am giving or chose. Nobody, when I am doing neither. */
CREATE OR REPLACE FUNCTION public.clothes_people_to_write(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', r.person, 'name', name_at_church(p_instance, r.person)) ORDER BY name_at_church(p_instance, r.person)), '[]')
    FROM clothes_runs(p_instance) r(person) WHERE auth.uid() IS NOT NULL AND r.person <> auth.uid() AND clothes_between(p_instance, auth.uid(), r.person)
$$;
/* A day, a time and a place, from the giver or from whoever runs the ministry. The other side is asked. */
CREATE OR REPLACE FUNCTION public.clothes_meet(p_gift uuid, p_day date, p_clock text, p_where text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE at_ timestamptz := church_moment(p_day, p_clock);
BEGIN
  IF at_ IS NULL OR at_ < now() - interval '1 hour' OR auth.uid() IS NULL THEN RETURN false; END IF;
  UPDATE church_clothes_gifts g SET pickup_at = at_, pickup_set_at = now(), pickup_set_by = auth.uid(), meet_ok_at = NULL, meet_where = left(btrim(coalesce(p_where, g.meet_where)), 160)
   WHERE g.id = p_gift AND g.status = 'offered' AND (g.giver = auth.uid() OR coalesce(church_area(g.instance_id, 'clothes'), false));
  RETURN FOUND;
END $$;
/* "That works." Only the side that was asked can say it, and only to the time that is on the screen. */
CREATE OR REPLACE FUNCTION public.clothes_meet_ok(p_gift uuid, p_at timestamptz) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE church_clothes_gifts g SET meet_ok_at = now() WHERE g.id = p_gift AND g.status = 'offered' AND g.pickup_at = p_at AND g.meet_ok_at IS NULL AND auth.uid() IS NOT NULL
     AND CASE WHEN g.pickup_set_by IS NOT DISTINCT FROM g.giver THEN g.giver IS DISTINCT FROM auth.uid() AND coalesce(church_area(g.instance_id, 'clothes'), false) ELSE g.giver = auth.uid() END;
  RETURN FOUND;
END $$;
/* 0478's own pickup, for a phone that has not updated yet: the place stays as it was. */
CREATE OR REPLACE FUNCTION public.clothes_pickup(p_gift uuid, p_day date, p_clock text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  RETURN EXISTS (SELECT 1 FROM church_clothes_gifts g WHERE g.id = p_gift AND coalesce(church_area(g.instance_id, 'clothes'), false)) AND clothes_meet(p_gift, p_day, p_clock, NULL);
END $$;

/* What was there before (0477, 0478, 0479), now with the plan. */
CREATE OR REPLACE FUNCTION public.clothes_offer(p_instance uuid, p_gift jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me uuid := auth.uid(); made uuid; at_ timestamptz := CASE WHEN coalesce(p_gift ->> 'day', '') <> '' THEN church_moment((p_gift ->> 'day')::date, coalesce(p_gift ->> 'clock', '')) END; pics text[] := ARRAY(SELECT jsonb_array_elements_text(CASE WHEN jsonb_typeof(p_gift -> 'pictures') = 'array' THEN p_gift -> 'pictures' ELSE '[]' END));
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'signed-out' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF NOT EXISTS (SELECT 1 FROM instances i WHERE i.id = p_instance AND i.instance_type = 'church') THEN RAISE EXCEPTION 'what: no such church' USING ERRCODE = 'check_violation'; END IF;
  IF EXISTS (SELECT 1 FROM unnest(pics) p WHERE p NOT LIKE p_instance || '/gifts/' || me || '/%' OR p LIKE '%..%') THEN RAISE EXCEPTION 'picture' USING ERRCODE = 'check_violation'; END IF;
  IF (SELECT count(*) FROM church_clothes_gifts g WHERE g.giver = me AND g.offered_at > now() - interval '1 day') >= 40 THEN RAISE EXCEPTION 'many' USING ERRCODE = 'check_violation'; END IF;
  -- A day was written, so a plan is made: it has to be one that can be kept.
  IF coalesce(p_gift ->> 'day', '') <> '' AND (at_ IS NULL OR at_ < now() - interval '1 hour') THEN RAISE EXCEPTION 'pickup' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO church_clothes_gifts (instance_id, giver, what, who_for, size, how_many, how, note, pictures, shown, church_until, meet_where, pickup_at, pickup_set_at, pickup_set_by)
    VALUES (p_instance, me, btrim(p_gift ->> 'what'), coalesce(p_gift ->> 'who_for', 'anyone'), btrim(coalesce(p_gift ->> 'size', '')), coalesce((p_gift ->> 'how_many')::int, 1), coalesce(p_gift ->> 'how', 'dropped_off'),
            btrim(coalesce(p_gift ->> 'note', '')), pics,
            CASE WHEN p_gift ->> 'shown' = 'church-first' THEN 'church-first' ELSE 'ministry' END, CASE WHEN p_gift ->> 'shown' = 'church-first' THEN now() + interval '14 days' END,
            left(btrim(coalesce(p_gift ->> 'where', '')), 160), at_, CASE WHEN at_ IS NOT NULL THEN now() END, CASE WHEN at_ IS NOT NULL THEN me END) RETURNING id INTO made;
  RETURN made;
END $$;
CREATE OR REPLACE FUNCTION public.clothes_i_gave(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'what', g.what, 'who_for', g.who_for, 'size', g.size, 'how_many', g.how_many, 'how', g.how, 'pickup_at', g.pickup_at, 'meet_where', g.meet_where, 'meet_ok_at', g.meet_ok_at, 'mine_to_say', g.pickup_at IS NOT NULL AND g.meet_ok_at IS NULL AND g.pickup_set_by IS DISTINCT FROM g.giver, 'shown', g.shown, 'church_until', g.church_until, 'chosen', (SELECT coalesce(sum(k.how_many), 0) FROM church_clothes_takes k WHERE k.gift_id = g.id AND k.status = 'wants'), 'note', g.note, 'pictures', g.pictures, 'status', g.status, 'offered_at', g.offered_at,
           'answered_at', g.answered_at, 'answer_note', g.answer_note, 'came', t.how_many, 'went', (SELECT coalesce(sum(o.how_many), 0) FROM church_clothes_out o WHERE o.thing_id = g.thing_id) + (SELECT coalesce(sum(k.how_many), 0) FROM church_clothes_takes k WHERE k.gift_id = g.id AND k.status = 'has-it')) ORDER BY g.offered_at DESC), '[]')
    FROM (SELECT * FROM church_clothes_gifts x WHERE x.instance_id = p_instance AND x.giver = auth.uid() AND x.status <> 'taken-back' ORDER BY x.offered_at DESC LIMIT 200) g LEFT JOIN church_clothes_in t ON t.id = g.thing_id
$$;
CREATE OR REPLACE FUNCTION public.clothes_gifts(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN coalesce(church_area(p_instance, 'clothes'), false) THEN (SELECT coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'name', CASE WHEN g.giver IS NULL THEN 'Somebody whose account is gone' ELSE name_at_church(p_instance, g.giver) END,
           'what', g.what, 'who_for', g.who_for, 'size', g.size, 'how_many', g.how_many, 'how', g.how, 'pickup_at', g.pickup_at, 'giver', g.giver, 'meet_where', g.meet_where, 'meet_ok_at', g.meet_ok_at, 'mine_to_say', g.pickup_at IS NOT NULL AND g.meet_ok_at IS NULL AND g.pickup_set_by IS NOT DISTINCT FROM g.giver AND g.giver IS DISTINCT FROM auth.uid(), 'shown', g.shown, 'church_until', g.church_until, 'chosen', (SELECT coalesce(sum(k.how_many), 0) FROM church_clothes_takes k WHERE k.gift_id = g.id AND k.status IN ('wants', 'has-it')), 'note', g.note, 'pictures', g.pictures, 'offered_at', g.offered_at) ORDER BY g.offered_at), '[]')
    FROM church_clothes_gifts g WHERE g.instance_id = p_instance AND g.status = 'offered') END
$$;
CREATE OR REPLACE FUNCTION public.clothes_chosen(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN coalesce(church_area(p_instance, 'clothes'), false) THEN jsonb_build_object(
    'takes', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', k.id, 'gift', g.id, 'taker', k.taker, 'thing', g.thing_id, 'what', g.what, 'size', g.size, 'who_for', g.who_for, 'how_many', k.how_many, 'status', k.status, 'asked_at', k.asked_at, 'done_at', k.done_at,
                 'here', g.status = 'received', 'pictures', g.pictures, 'name', CASE WHEN k.taker IS NULL THEN 'Somebody whose account is gone' ELSE name_at_church(p_instance, k.taker) END,
                 'from', CASE WHEN g.giver IS NULL THEN 'Somebody whose account is gone' ELSE name_at_church(p_instance, g.giver) END) ORDER BY k.asked_at), '[]')
                FROM church_clothes_takes k JOIN church_clothes_gifts g ON g.id = k.gift_id WHERE k.instance_id = p_instance AND k.status IN ('wants', 'has-it')),
    'firsts', (SELECT coalesce(jsonb_agg(jsonb_build_object('gift', g.id, 'thing', g.thing_id, 'church_until', g.church_until)), '[]') FROM church_clothes_gifts g
                WHERE g.instance_id = p_instance AND g.status = 'received' AND g.shown = 'church-first' AND g.church_until > now())) END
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
    SELECT g.instance_id, 'clothes-pickup:' || g.id || ':' || extract(epoch FROM g.pickup_set_at)::bigint, CASE WHEN g.how = 'picked_up' THEN 'clothespickup' ELSE 'clotheswhen' END, g.giver FROM g
     WHERE g.status = 'offered' AND g.pickup_set_at > now() - interval '15 minutes' AND g.giver IS NOT NULL AND g.pickup_set_by IS DISTINCT FROM g.giver AND g.meet_ok_at IS NULL
    UNION ALL -- the giver named another day after giving it
    SELECT g.instance_id, 'clothes-meet:' || g.id || ':' || extract(epoch FROM g.pickup_set_at)::bigint, 'clothesplan', r.person FROM g CROSS JOIN LATERAL clothes_runs(g.instance_id) r(person)
     WHERE g.status = 'offered' AND g.pickup_set_at > now() - interval '15 minutes' AND g.pickup_set_at > g.offered_at AND g.pickup_set_by = g.giver AND g.meet_ok_at IS NULL AND r.person IS DISTINCT FROM g.giver
    UNION ALL -- the other side said that works
    SELECT g.instance_id, 'clothes-ok:' || g.id || ':' || extract(epoch FROM g.meet_ok_at)::bigint, CASE WHEN g.pickup_set_by = g.giver THEN 'clothesok' ELSE 'clothesyes' END, g.pickup_set_by FROM g
     WHERE g.status = 'offered' AND g.meet_ok_at > now() - interval '15 minutes' AND g.pickup_set_by IS NOT NULL)
  SELECT n.inst, n.once, n.side, NULL::uuid, array_agg(DISTINCT n.person) FROM news n WHERE may_ring(n.inst, n.person, n.once) GROUP BY n.inst, n.once, n.side
$$;
DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['clothes_runs(uuid)', 'clothes_between(uuid, uuid, uuid)', 'clothes_people_to_write(uuid)', 'clothes_meet(uuid, date, text, text)', 'clothes_meet_ok(uuid, timestamptz)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    IF f !~ '^clothes_(runs|between)' THEN EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f); END IF;
  END LOOP;
END $$;
COMMIT;
NOTIFY pgrst, 'reload schema';
