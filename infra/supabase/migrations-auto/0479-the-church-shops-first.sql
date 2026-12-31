-- =============================================================================
-- 0479 -- a clothing store with no prices: the church chooses first, then the community (DR-2610)
-- =============================================================================
-- Darrell, 2026-12-31: "people in the church can shop from the people in the church who uploaded their own clothes... we can give to each
-- other and also give to the community of anybody that's outside the church. So give to each other first and then give to the community."
--   1. A giver chooses who sees it: the church first and then the community, or the clothes ministry alone. Everything given before today
--      stays with the ministry alone, because that is what those givers were told.
--   2. clothes_store(): for fourteen days, people of the church; after that, anybody signed in. It never says who gave a thing.
--   3. church_clothes_takes: who chose what. Once it is chosen it is kept for them. Two people cannot choose the last one.
--   4. Whoever runs the ministry hands it over and says so, or puts it back. They alone see who gave and who chose.
--   5. What is kept for somebody is not given to somebody else at the table (clothes_give), and is counted.
-- Kept from 0467, 0477 and 0478: who runs the ministry, what each may read and write, and every count that was there. IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
SET LOCAL check_function_bodies = off;
ALTER TABLE public.church_clothes_gifts ADD COLUMN IF NOT EXISTS shown text NOT NULL DEFAULT 'ministry' CHECK (shown IN ('ministry', 'church-first')), ADD COLUMN IF NOT EXISTS church_until timestamptz;
CREATE TABLE IF NOT EXISTS public.church_clothes_takes (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  gift_id     uuid NOT NULL REFERENCES public.church_clothes_gifts(id) ON DELETE CASCADE,
  taker       uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  how_many    integer NOT NULL DEFAULT 1 CHECK (how_many BETWEEN 1 AND 500),
  status      text NOT NULL DEFAULT 'wants' CHECK (status IN ('wants', 'has-it', 'let-go', 'gone')),
  asked_at    timestamptz NOT NULL DEFAULT now(),
  done_at     timestamptz,
  done_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS church_clothes_takes_once ON public.church_clothes_takes (gift_id, taker) WHERE status = 'wants';
CREATE INDEX IF NOT EXISTS church_clothes_takes_idx ON public.church_clothes_takes (instance_id, status, asked_at);
CREATE INDEX IF NOT EXISTS church_clothes_takes_taker ON public.church_clothes_takes (taker, asked_at DESC);
ALTER TABLE public.church_clothes_takes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.church_clothes_takes FROM anon, authenticated; -- every road is a function below

/* How many of a thing on the shelf are kept for, or already with, somebody who chose it in the store. */
CREATE OR REPLACE FUNCTION public.clothes_kept_for(p_thing uuid) RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(sum(k.how_many), 0)::int FROM church_clothes_takes k JOIN church_clothes_gifts g ON g.id = k.gift_id WHERE g.thing_id = p_thing AND k.status IN ('wants', 'has-it')
$$;
/* How many of a gift nobody has chosen or been given: what really came, once that is known. */
CREATE OR REPLACE FUNCTION public.clothes_gift_left(p_gift uuid) RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT (coalesce(t.how_many, g.how_many) - (SELECT coalesce(sum(o.how_many), 0) FROM church_clothes_out o WHERE o.thing_id = g.thing_id)
          - (SELECT coalesce(sum(k.how_many), 0) FROM church_clothes_takes k WHERE k.gift_id = g.id AND k.status IN ('wants', 'has-it')))::int
    FROM church_clothes_gifts g LEFT JOIN church_clothes_in t ON t.id = g.thing_id WHERE g.id = p_gift
$$;
/* May the person signed in see this one in the store? The church first; then anybody. */
CREATE OR REPLACE FUNCTION public.clothes_on_show(p_gift uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (SELECT 1 FROM church_clothes_gifts g WHERE g.id = p_gift AND g.shown = 'church-first' AND g.status IN ('offered', 'received')
     AND (g.church_until <= now() OR coalesce(user_in_instance(g.instance_id), false)))
$$;
/* "I am giving this" (0477), and who may choose it. */
CREATE OR REPLACE FUNCTION public.clothes_offer(p_instance uuid, p_gift jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me uuid := auth.uid(); made uuid; pics text[] := ARRAY(SELECT jsonb_array_elements_text(CASE WHEN jsonb_typeof(p_gift -> 'pictures') = 'array' THEN p_gift -> 'pictures' ELSE '[]' END));
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'signed-out' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF NOT EXISTS (SELECT 1 FROM instances i WHERE i.id = p_instance AND i.instance_type = 'church') THEN RAISE EXCEPTION 'what: no such church' USING ERRCODE = 'check_violation'; END IF;
  IF EXISTS (SELECT 1 FROM unnest(pics) p WHERE p NOT LIKE p_instance || '/gifts/' || me || '/%' OR p LIKE '%..%') THEN RAISE EXCEPTION 'picture' USING ERRCODE = 'check_violation'; END IF;
  IF (SELECT count(*) FROM church_clothes_gifts g WHERE g.giver = me AND g.offered_at > now() - interval '1 day') >= 40 THEN RAISE EXCEPTION 'many' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO church_clothes_gifts (instance_id, giver, what, who_for, size, how_many, how, note, pictures, shown, church_until)
    VALUES (p_instance, me, btrim(p_gift ->> 'what'), coalesce(p_gift ->> 'who_for', 'anyone'), btrim(coalesce(p_gift ->> 'size', '')), coalesce((p_gift ->> 'how_many')::int, 1), coalesce(p_gift ->> 'how', 'dropped_off'),
            btrim(coalesce(p_gift ->> 'note', '')), pics,
            CASE WHEN p_gift ->> 'shown' = 'church-first' THEN 'church-first' ELSE 'ministry' END, CASE WHEN p_gift ->> 'shown' = 'church-first' THEN now() + interval '14 days' END) RETURNING id INTO made;
  RETURN made;
END $$;
/* The store. Never who gave it, nor the note they wrote to the ministry. */
CREATE OR REPLACE FUNCTION public.clothes_store(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'what', g.what, 'who_for', g.who_for, 'size', g.size, 'pictures', g.pictures, 'left', g.n, 'here', g.status = 'received', 'church_first', g.church_until > now(),
           'church_until', g.church_until, 'mine', g.giver IS NOT DISTINCT FROM auth.uid()) ORDER BY g.offered_at DESC), '[]')
    FROM (SELECT x.*, clothes_gift_left(x.id) AS n FROM church_clothes_gifts x WHERE x.instance_id = p_instance AND clothes_on_show(x.id) ORDER BY x.offered_at DESC LIMIT 400) g WHERE g.n > 0
$$;
/* "I would like this." Kept for them from now. */
CREATE OR REPLACE FUNCTION public.clothes_want(p_gift uuid, p_many int) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE g church_clothes_gifts; me uuid := auth.uid(); made uuid;
BEGIN
  SELECT * INTO g FROM church_clothes_gifts WHERE id = p_gift FOR UPDATE;
  IF me IS NULL OR g.id IS NULL OR NOT clothes_on_show(g.id) THEN RETURN jsonb_build_object('why', 'gone'); END IF;
  IF g.giver = me THEN RETURN jsonb_build_object('why', 'yours'); END IF;
  IF EXISTS (SELECT 1 FROM church_clothes_takes k WHERE k.gift_id = g.id AND k.taker = me AND k.status = 'wants') THEN RETURN jsonb_build_object('why', 'already'); END IF;
  IF (SELECT count(*) FROM church_clothes_takes k WHERE k.instance_id = g.instance_id AND k.taker = me AND k.status = 'wants') >= 10 THEN RETURN jsonb_build_object('why', 'many'); END IF;
  -- Somebody at the table may be giving the same thing right now (clothes_give holds this row too).
  PERFORM 1 FROM church_clothes_in t WHERE t.id = g.thing_id FOR UPDATE;
  IF coalesce(p_many, 1) < 1 OR coalesce(p_many, 1) > clothes_gift_left(g.id) THEN RETURN jsonb_build_object('why', 'gone'); END IF;
  INSERT INTO church_clothes_takes (instance_id, gift_id, taker, how_many) VALUES (g.instance_id, g.id, me, coalesce(p_many, 1)) RETURNING id INTO made;
  RETURN jsonb_build_object('id', made);
END $$;
/* What I chose, and where it is. */
CREATE OR REPLACE FUNCTION public.clothes_i_chose(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', k.id, 'what', g.what, 'size', g.size, 'how_many', k.how_many, 'status', k.status, 'asked_at', k.asked_at, 'here', g.status = 'received',
           'pictures', CASE WHEN k.status = 'wants' THEN g.pictures ELSE '{}' END) ORDER BY k.asked_at DESC), '[]')
    FROM church_clothes_takes k JOIN church_clothes_gifts g ON g.id = k.gift_id
   WHERE k.instance_id = p_instance AND k.taker = auth.uid() AND k.status <> 'let-go' AND (k.status = 'wants' OR k.done_at > now() - interval '60 days')
$$;
/* For whoever runs the ministry: who chose what, whose it was, and what is kept off the shelf. NULL for anybody else. */
CREATE OR REPLACE FUNCTION public.clothes_chosen(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN coalesce(church_area(p_instance, 'clothes'), false) THEN jsonb_build_object(
    'takes', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', k.id, 'gift', g.id, 'thing', g.thing_id, 'what', g.what, 'size', g.size, 'who_for', g.who_for, 'how_many', k.how_many, 'status', k.status, 'asked_at', k.asked_at, 'done_at', k.done_at,
                 'here', g.status = 'received', 'pictures', g.pictures, 'name', CASE WHEN k.taker IS NULL THEN 'Somebody whose account is gone' ELSE name_at_church(p_instance, k.taker) END,
                 'from', CASE WHEN g.giver IS NULL THEN 'Somebody whose account is gone' ELSE name_at_church(p_instance, g.giver) END) ORDER BY k.asked_at), '[]')
                FROM church_clothes_takes k JOIN church_clothes_gifts g ON g.id = k.gift_id WHERE k.instance_id = p_instance AND k.status IN ('wants', 'has-it')),
    'firsts', (SELECT coalesce(jsonb_agg(jsonb_build_object('gift', g.id, 'thing', g.thing_id, 'church_until', g.church_until)), '[]') FROM church_clothes_gifts g
                WHERE g.instance_id = p_instance AND g.status = 'received' AND g.shown = 'church-first' AND g.church_until > now())) END
$$;
/* Let go of one: the person who chose it, or whoever runs the ministry. It is there for somebody else again. */
CREATE OR REPLACE FUNCTION public.clothes_let_go(p_take uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE church_clothes_takes k SET status = CASE WHEN k.taker = auth.uid() THEN 'let-go' ELSE 'gone' END, done_at = now(), done_by = auth.uid()
   WHERE k.id = p_take AND k.status = 'wants' AND auth.uid() IS NOT NULL AND (k.taker = auth.uid() OR coalesce(church_area(k.instance_id, 'clothes'), false));
  RETURN FOUND;
END $$;
/* They have it. Only what really came can be handed over. */
CREATE OR REPLACE FUNCTION public.clothes_handed(p_take uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE church_clothes_takes k SET status = 'has-it', done_at = now(), done_by = auth.uid() FROM church_clothes_gifts g
   WHERE k.id = p_take AND k.status = 'wants' AND g.id = k.gift_id AND g.status = 'received' AND coalesce(church_area(k.instance_id, 'clothes'), false);
  RETURN FOUND;
END $$;
/* The church does not have to wait out the days: open one to the community now. */
CREATE OR REPLACE FUNCTION public.clothes_open_now(p_gift uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE church_clothes_gifts g SET church_until = now() WHERE g.id = p_gift AND g.shown = 'church-first' AND g.church_until > now() AND coalesce(church_area(g.instance_id, 'clothes'), false);
  RETURN FOUND;
END $$;
/* A gift that is taken back, or that the ministry cannot use, is not kept for anybody. */
CREATE OR REPLACE FUNCTION public.clothes_gift_is_off() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status IN ('taken-back', 'not-this') AND OLD.status IS DISTINCT FROM NEW.status THEN
    UPDATE church_clothes_takes SET status = 'gone', done_at = now(), done_by = auth.uid() WHERE gift_id = NEW.id AND status = 'wants'; END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS clothes_gift_is_off ON public.church_clothes_gifts;
CREATE TRIGGER clothes_gift_is_off AFTER UPDATE ON public.church_clothes_gifts FOR EACH ROW EXECUTE FUNCTION public.clothes_gift_is_off();

/* What was there before (0467, 0477, 0478), now counting what is kept for somebody. */
CREATE OR REPLACE FUNCTION public.clothes_gift_answer(p_gift uuid, p_answer text, p_many int, p_note text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE g church_clothes_gifts; put uuid; k record; n int;
BEGIN
  SELECT * INTO g FROM church_clothes_gifts WHERE id = p_gift FOR UPDATE;
  IF g.id IS NULL OR NOT coalesce(church_area(g.instance_id, 'clothes'), false) THEN RAISE EXCEPTION 'only whoever runs the clothes ministry' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF g.status <> 'offered' OR p_answer NOT IN ('received', 'not-this') THEN RETURN false; END IF;
  IF p_answer = 'received' THEN
    INSERT INTO church_clothes_in (instance_id, what, who_for, size, how_many, how_came, from_who, note, pictures)
      VALUES (g.instance_id, g.what, g.who_for, g.size, coalesce(p_many, g.how_many), g.how, CASE WHEN g.giver IS NULL THEN '' ELSE left(name_at_church(g.instance_id, g.giver), 160) END, g.note, g.pictures) RETURNING id INTO put;
  END IF;
  UPDATE church_clothes_gifts SET status = p_answer, answered_at = now(), answered_by = auth.uid(), answer_note = left(btrim(coalesce(p_note, '')), 300), thing_id = put WHERE id = g.id;
  -- Fewer came than were chosen: whoever chose first keeps theirs.
  IF p_answer = 'received' THEN
    n := coalesce(p_many, g.how_many);
    FOR k IN SELECT * FROM church_clothes_takes x WHERE x.gift_id = g.id AND x.status IN ('wants', 'has-it') ORDER BY (x.status = 'has-it') DESC, x.asked_at LOOP
      IF k.status = 'wants' AND k.how_many > n THEN UPDATE church_clothes_takes SET status = 'gone', done_at = now(), done_by = auth.uid() WHERE id = k.id; ELSE n := n - k.how_many; END IF;
    END LOOP;
  END IF;
  RETURN true;
END $$;
CREATE OR REPLACE FUNCTION public.clothes_give(p_neighbor uuid, p_things jsonb, p_on date DEFAULT NULL) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE who church_neighbors; g jsonb; thing church_clothes_in; n integer; done integer := 0;
BEGIN
  SELECT * INTO who FROM church_neighbors WHERE id = p_neighbor;
  IF who.id IS NULL OR NOT church_area(who.instance_id, 'clothes') THEN RAISE EXCEPTION 'only whoever runs the clothes ministry' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF who.forgotten_at IS NOT NULL THEN RAISE EXCEPTION 'who: that person asked not to be kept' USING ERRCODE = 'check_violation'; END IF;
  IF jsonb_typeof(p_things) <> 'array' OR jsonb_array_length(p_things) NOT BETWEEN 1 AND 40 THEN RAISE EXCEPTION 'what: choose what you gave' USING ERRCODE = 'check_violation'; END IF;
  IF p_on > (now() AT TIME ZONE 'America/Chicago')::date THEN RAISE EXCEPTION 'day: that day has not come' USING ERRCODE = 'check_violation'; END IF;
  FOR g IN SELECT v FROM jsonb_array_elements(p_things) v ORDER BY v ->> 'thing' LOOP -- one order, so two people giving never wait on each other
    n := (g ->> 'how_many')::integer;
    IF n IS NULL OR n < 1 THEN RAISE EXCEPTION 'what: how many' USING ERRCODE = 'check_violation'; END IF;
    thing := NULL;
    IF g ->> 'thing' IS NOT NULL THEN
      SELECT * INTO thing FROM church_clothes_in WHERE id = (g ->> 'thing')::uuid AND instance_id = who.instance_id FOR UPDATE;
      IF thing.id IS NULL THEN RAISE EXCEPTION 'what: that is not on the shelf' USING ERRCODE = 'check_violation'; END IF;
      IF n > thing.how_many - (SELECT coalesce(sum(o.how_many), 0) FROM church_clothes_out o WHERE o.thing_id = thing.id) - clothes_kept_for(thing.id) THEN RAISE EXCEPTION 'left: %', thing.what USING ERRCODE = 'check_violation'; END IF;
    END IF;
    INSERT INTO church_clothes_out (instance_id, neighbor_id, thing_id, what, how_many, given_on, given_by)
      VALUES (who.instance_id, who.id, thing.id, coalesce(thing.what, btrim(g ->> 'what')), n, coalesce(p_on, (now() AT TIME ZONE 'America/Chicago')::date), auth.uid());
    done := done + n;
  END LOOP;
  RETURN done;
END $$;
CREATE OR REPLACE FUNCTION public.clothes_in_is_right() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.instance_id <> OLD.instance_id OR NEW.how_many < (SELECT coalesce(sum(o.how_many), 0) FROM church_clothes_out o WHERE o.thing_id = NEW.id) + clothes_kept_for(NEW.id) THEN
    RAISE EXCEPTION 'fewer: more than that was already given' USING ERRCODE = 'check_violation'; END IF;
  RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.clothes_i_gave(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'what', g.what, 'who_for', g.who_for, 'size', g.size, 'how_many', g.how_many, 'how', g.how, 'pickup_at', g.pickup_at, 'shown', g.shown, 'church_until', g.church_until, 'chosen', (SELECT coalesce(sum(k.how_many), 0) FROM church_clothes_takes k WHERE k.gift_id = g.id AND k.status = 'wants'), 'note', g.note, 'pictures', g.pictures, 'status', g.status, 'offered_at', g.offered_at,
           'answered_at', g.answered_at, 'answer_note', g.answer_note, 'came', t.how_many, 'went', (SELECT coalesce(sum(o.how_many), 0) FROM church_clothes_out o WHERE o.thing_id = g.thing_id) + (SELECT coalesce(sum(k.how_many), 0) FROM church_clothes_takes k WHERE k.gift_id = g.id AND k.status = 'has-it')) ORDER BY g.offered_at DESC), '[]')
    FROM (SELECT * FROM church_clothes_gifts x WHERE x.instance_id = p_instance AND x.giver = auth.uid() AND x.status <> 'taken-back' ORDER BY x.offered_at DESC LIMIT 200) g LEFT JOIN church_clothes_in t ON t.id = g.thing_id
$$;
CREATE OR REPLACE FUNCTION public.clothes_gifts(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN coalesce(church_area(p_instance, 'clothes'), false) THEN (SELECT coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'name', CASE WHEN g.giver IS NULL THEN 'Somebody whose account is gone' ELSE name_at_church(p_instance, g.giver) END,
           'what', g.what, 'who_for', g.who_for, 'size', g.size, 'how_many', g.how_many, 'how', g.how, 'pickup_at', g.pickup_at, 'shown', g.shown, 'church_until', g.church_until, 'chosen', (SELECT coalesce(sum(k.how_many), 0) FROM church_clothes_takes k WHERE k.gift_id = g.id AND k.status IN ('wants', 'has-it')), 'note', g.note, 'pictures', g.pictures, 'offered_at', g.offered_at) ORDER BY g.offered_at), '[]')
    FROM church_clothes_gifts g WHERE g.instance_id = p_instance AND g.status = 'offered') END
$$;

/* A choice's id: whoever runs the ministry and the giver hear that somebody chose it; whoever chose it hears if it is not there after all. */
CREATE OR REPLACE FUNCTION public.clothes_chosen_to_ring(p_key uuid) RETURNS TABLE (instance_id uuid, once text, side text, home_id uuid, user_ids uuid[]) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH k AS (SELECT x.*, g.giver, g.status AS gift_is FROM church_clothes_takes x JOIN church_clothes_gifts g ON g.id = x.gift_id WHERE x.id = p_key OR x.gift_id = p_key),
  runs AS (SELECT c.instance_id, c.user_id AS person FROM member_capabilities c JOIN instance_members m ON m.instance_id = c.instance_id AND m.user_id = c.user_id WHERE c.capability = 'write:clothes' AND c.instance_id IN (SELECT instance_id FROM k)
           UNION SELECT l.instance_id, l.user_id FROM ministry_members l WHERE l.ministry = 'clothes' AND l.job = 'leader' AND l.user_id IS NOT NULL AND l.instance_id IN (SELECT instance_id FROM k)),
  news AS (
    SELECT k.instance_id AS inst, 'clothes-chose:' || k.id AS once, 'clotheschosen'::text AS side, w.person FROM k CROSS JOIN LATERAL (SELECT r.person FROM runs r WHERE r.instance_id = k.instance_id
        UNION SELECT m.user_id FROM instance_members m WHERE m.instance_id = k.instance_id AND m.role IN ('owner', 'admin') AND NOT EXISTS (SELECT 1 FROM runs)) w
     WHERE k.id = p_key AND k.status = 'wants' AND k.asked_at > now() - interval '15 minutes' AND w.person IS DISTINCT FROM k.taker AND w.person IS DISTINCT FROM k.giver
    UNION ALL SELECT k.instance_id, 'clothes-chose:' || k.id || ':giver', 'clothesbring', k.giver FROM k WHERE k.id = p_key AND k.status = 'wants' AND k.gift_is = 'offered' AND k.asked_at > now() - interval '15 minutes'
    UNION ALL SELECT k.instance_id, 'clothes-gone:' || k.id, 'clothesgone', k.taker FROM k WHERE k.status = 'gone' AND k.done_at > now() - interval '15 minutes' AND k.done_by IS DISTINCT FROM k.taker)
  SELECT n.inst, n.once, n.side, NULL::uuid, array_agg(DISTINCT n.person) FROM news n WHERE n.person IS NOT NULL AND may_ring(n.inst, n.person, n.once) GROUP BY n.inst, n.once, n.side
$$;

/* A picture is seen by whoever may see its gift in the store, or chose it. */
CREATE OR REPLACE FUNCTION public.clothes_picture_on_show(p_name text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (SELECT 1 FROM church_clothes_gifts g WHERE g.shown = 'church-first' AND p_name = ANY (g.pictures)
     AND (clothes_on_show(g.id) OR EXISTS (SELECT 1 FROM church_clothes_takes k WHERE k.gift_id = g.id AND k.taker = auth.uid() AND k.status = 'wants')))
$$;
DROP POLICY IF EXISTS church_clothes_store_select ON storage.objects;
CREATE POLICY church_clothes_store_select ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'church-clothes' AND public.clothes_picture_on_show(name));
DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['clothes_kept_for(uuid)', 'clothes_gift_left(uuid)', 'clothes_on_show(uuid)', 'clothes_gift_is_off()', 'clothes_chosen_to_ring(uuid)', 'clothes_store(uuid)', 'clothes_want(uuid, int)', 'clothes_i_chose(uuid)', 'clothes_chosen(uuid)',
    'clothes_let_go(uuid)', 'clothes_handed(uuid)', 'clothes_open_now(uuid)', 'clothes_picture_on_show(text)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    IF f !~ '^clothes_(kept_for|gift_left|on_show|gift_is_off|chosen_to_ring)' THEN EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f); END IF;
  END LOOP;
END $$;
GRANT EXECUTE ON FUNCTION public.clothes_chosen_to_ring(uuid) TO service_role;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
COMMIT;
NOTIFY pgrst, 'reload schema';
