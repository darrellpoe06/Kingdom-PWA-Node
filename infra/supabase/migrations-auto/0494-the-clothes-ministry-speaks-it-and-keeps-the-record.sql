-- 0494: The clothes ministry speaks it, and keeps the whole record (DR-2648).
-- Darrell 2027-01-01, for Deacon Clarence Smith: colors to tap, as many pictures as there are, put things in now and choose the day for all of them
-- later, a nickname is enough and everything else may be given, notes he can speak, the church decides where a thing goes, and a track record.
BEGIN;
SET LOCAL check_function_bodies = off;
ALTER TABLE public.church_clothes_in ADD COLUMN IF NOT EXISTS colors text[] NOT NULL DEFAULT '{}' CHECK (cardinality(colors) <= 12);
ALTER TABLE public.church_clothes_gifts ADD COLUMN IF NOT EXISTS colors text[] NOT NULL DEFAULT '{}' CHECK (cardinality(colors) <= 12),
  ADD COLUMN IF NOT EXISTS gave_on date, -- the day written on it; the moment it was sent is offered_at
  ADD COLUMN IF NOT EXISTS wish text CHECK (wish IN ('ministry', 'church-first')), -- what the giver asked for; the church decides (shown)
  ADD COLUMN IF NOT EXISTS by_church boolean NOT NULL DEFAULT false; -- put in the store off the shelf by the ministry, not given in the app
UPDATE public.church_clothes_gifts SET wish = shown WHERE wish IS NULL;
-- Six pictures was our own number. A hundred is only so a mistake cannot fill the shelf.
ALTER TABLE public.church_clothes_in DROP CONSTRAINT IF EXISTS church_clothes_in_pictures_check, ADD CONSTRAINT church_clothes_in_pictures_check CHECK (cardinality(pictures) <= 100);
ALTER TABLE public.church_clothes_gifts DROP CONSTRAINT IF EXISTS church_clothes_gifts_pictures_check, ADD CONSTRAINT church_clothes_gifts_pictures_check CHECK (cardinality(pictures) <= 100),
  DROP CONSTRAINT IF EXISTS church_clothes_gifts_status_check, ADD CONSTRAINT church_clothes_gifts_status_check CHECK (status IN ('ready', 'offered', 'received', 'not-this', 'taken-back')); -- ready: put in, only its giver sees it yet

/* One name is enough, and it may be a nickname. The rest is what an account asks, kept only when they give it. */
ALTER TABLE public.church_neighbors DROP CONSTRAINT IF EXISTS church_neighbors_first_name_check,
  ADD COLUMN IF NOT EXISTS nickname text NOT NULL DEFAULT '' CHECK (char_length(nickname) <= 80),
  ADD COLUMN IF NOT EXISTS phone text NOT NULL DEFAULT '' CHECK (char_length(phone) <= 40),
  ADD COLUMN IF NOT EXISTS email text NOT NULL DEFAULT '' CHECK (char_length(email) <= 160),
  ADD COLUMN IF NOT EXISTS street text NOT NULL DEFAULT '' CHECK (char_length(street) <= 160),
  ADD COLUMN IF NOT EXISTS city text NOT NULL DEFAULT '' CHECK (char_length(city) <= 80),
  ADD COLUMN IF NOT EXISTS state text NOT NULL DEFAULT '' CHECK (char_length(state) <= 40),
  ADD COLUMN IF NOT EXISTS zip text NOT NULL DEFAULT '' CHECK (char_length(zip) <= 12),
  ADD COLUMN IF NOT EXISTS needs text NOT NULL DEFAULT '' CHECK (char_length(needs) <= 600),
  ADD COLUMN IF NOT EXISTS from_church boolean NOT NULL DEFAULT false; -- part of our church, or the community
ALTER TABLE public.church_neighbors DROP CONSTRAINT IF EXISTS church_neighbors_a_name, ADD CONSTRAINT church_neighbors_a_name
  CHECK (char_length(first_name) <= 80 AND btrim(first_name || last_name || nickname) <> '');
CREATE OR REPLACE FUNCTION public.neighbor_name(n church_neighbors) RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT CASE WHEN btrim(n.first_name || n.last_name) = '' THEN btrim(n.nickname) ELSE btrim(n.first_name || ' ' || n.last_name) || CASE WHEN btrim(n.nickname) <> '' THEN ' (' || btrim(n.nickname) || ')' ELSE '' END END
$$;

/* What the ministry wants to remember, spoken or typed, with a picture of a paper list when there is one. */
CREATE TABLE IF NOT EXISTS public.church_clothes_notes (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  noted_on    date NOT NULL DEFAULT (now() AT TIME ZONE 'America/Chicago')::date,
  body        text NOT NULL DEFAULT '' CHECK (char_length(body) <= 8000),
  pictures    text[] NOT NULL DEFAULT '{}' CHECK (cardinality(pictures) <= 100),
  neighbor_id uuid REFERENCES public.church_neighbors(id) ON DELETE CASCADE, -- about one person, or about the work
  made_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid(),
  made_at     timestamptz NOT NULL DEFAULT now(),
  CHECK (btrim(body) <> '' OR cardinality(pictures) > 0)
);
CREATE INDEX IF NOT EXISTS church_clothes_notes_idx ON public.church_clothes_notes (instance_id, noted_on DESC, made_at DESC);
CREATE INDEX IF NOT EXISTS church_clothes_notes_neighbor_idx ON public.church_clothes_notes (neighbor_id);
ALTER TABLE public.church_clothes_notes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.church_clothes_notes FROM anon, authenticated;
DROP POLICY IF EXISTS church_clothes_notes_keeps ON public.church_clothes_notes;
CREATE POLICY church_clothes_notes_keeps ON public.church_clothes_notes TO authenticated USING (church_area(instance_id, 'clothes')) WITH CHECK (church_area(instance_id, 'clothes'));
GRANT SELECT, INSERT, DELETE, UPDATE (body, noted_on, neighbor_id) ON public.church_clothes_notes TO authenticated;

/* The record keeps these too (0493). A note that is changed keeps how it was. */
ALTER TABLE public.church_clothes_off DROP CONSTRAINT IF EXISTS church_clothes_off_kind_check, ADD CONSTRAINT church_clothes_off_kind_check CHECK (kind IN ('came', 'given', 'thing', 'size', 'color', 'note'));
CREATE OR REPLACE FUNCTION public.clothes_notes_are_kept() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF (TG_OP = 'DELETE' OR NEW.body IS DISTINCT FROM OLD.body) AND EXISTS (SELECT 1 FROM instances i WHERE i.id = OLD.instance_id)
     AND NOT EXISTS (SELECT 1 FROM church_neighbors n WHERE n.id = OLD.neighbor_id AND n.forgotten_at IS NOT NULL) THEN
    INSERT INTO church_clothes_off (instance_id, kind, was) VALUES (OLD.instance_id, 'note', to_jsonb(OLD)); END IF;
  RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
END $$;
DROP TRIGGER IF EXISTS clothes_notes_are_kept ON public.church_clothes_notes;
CREATE TRIGGER clothes_notes_are_kept BEFORE DELETE OR UPDATE ON public.church_clothes_notes FOR EACH ROW EXECUTE FUNCTION public.clothes_notes_are_kept();
CREATE OR REPLACE FUNCTION public.clothes_choices_are_kept() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO church_clothes_off (instance_id, kind, was)
    SELECT OLD.instance_id, 'thing', o FROM jsonb_array_elements(OLD.choices -> 'things') o
     WHERE NOT EXISTS (SELECT 1 FROM jsonb_array_elements(NEW.choices -> 'things') n WHERE lower(n ->> 'w') = lower(o ->> 'w'))
    UNION ALL
    SELECT OLD.instance_id, 'size', jsonb_build_object('w', x, 'k', s.key) FROM jsonb_each(OLD.choices -> 'sizes') s, jsonb_array_elements_text(s.value) x
     WHERE jsonb_typeof(s.value) = 'array' AND NOT coalesce((NEW.choices -> 'sizes' -> s.key) ? x, false)
    UNION ALL
    SELECT OLD.instance_id, 'color', jsonb_build_object('w', x) FROM jsonb_array_elements_text(CASE WHEN jsonb_typeof(OLD.choices -> 'colors') = 'array' THEN OLD.choices -> 'colors' ELSE '[]' END) x
     WHERE NOT coalesce((NEW.choices -> 'colors') ? x, false);
  RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.clothes_taken_off(p_instance uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT coalesce(church_area(p_instance, 'clothes'), false) THEN RAISE EXCEPTION 'only whoever runs the clothes ministry' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', o.id, 'kind', o.kind, 'was', o.was, 'off_at', o.off_at, 'back_at', o.back_at,
      'off_by', (SELECT m.display_name FROM instance_members m WHERE m.instance_id = o.instance_id AND m.user_id = o.off_by),
      'back_by', (SELECT m.display_name FROM instance_members m WHERE m.instance_id = o.instance_id AND m.user_id = o.back_by),
      'who', (SELECT neighbor_name(n) FROM church_neighbors n WHERE n.id = (o.was ->> 'neighbor_id')::uuid)) ORDER BY o.off_at DESC)
    FROM church_clothes_off o WHERE o.instance_id = p_instance), '[]');
END $$;
CREATE OR REPLACE FUNCTION public.clothes_put_back(p_off uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o church_clothes_off; c jsonb; k text; thing church_clothes_in; n integer;
BEGIN
  SELECT * INTO o FROM church_clothes_off WHERE id = p_off FOR UPDATE;
  IF o.id IS NULL OR NOT coalesce(church_area(o.instance_id, 'clothes'), false) THEN RAISE EXCEPTION 'only whoever runs the clothes ministry' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF o.back_at IS NOT NULL THEN RETURN true; END IF;
  IF o.kind = 'came' THEN
    IF o.was ->> 'gift' IS NOT NULL AND NOT EXISTS (SELECT 1 FROM church_clothes_gifts g WHERE g.id = (o.was ->> 'gift')::uuid AND (g.status = 'offered' OR g.by_church)) THEN
      RAISE EXCEPTION 'again: that gift was answered again since' USING ERRCODE = 'check_violation'; END IF;
    INSERT INTO church_clothes_in SELECT * FROM jsonb_populate_record(NULL::church_clothes_in, '{"colors": []}'::jsonb || (o.was - 'gift'));
    UPDATE church_clothes_gifts SET status = 'received', answered_at = now(), answered_by = auth.uid(), thing_id = (o.was ->> 'id')::uuid WHERE id = (o.was ->> 'gift')::uuid;
  ELSIF o.kind = 'given' THEN
    IF EXISTS (SELECT 1 FROM church_neighbors p WHERE p.id = (o.was ->> 'neighbor_id')::uuid AND p.forgotten_at IS NOT NULL) THEN
      RAISE EXCEPTION 'who: that person asked not to be kept' USING ERRCODE = 'check_violation'; END IF;
    IF o.was ->> 'thing_id' IS NOT NULL THEN
      SELECT * INTO thing FROM church_clothes_in WHERE id = (o.was ->> 'thing_id')::uuid FOR UPDATE;
      IF thing.id IS NULL THEN RAISE EXCEPTION 'first: put back what came in first' USING ERRCODE = 'check_violation'; END IF;
      SELECT coalesce(sum(x.how_many), 0) INTO n FROM church_clothes_out x WHERE x.thing_id = thing.id;
      IF n + (o.was ->> 'how_many')::integer > thing.how_many THEN RAISE EXCEPTION 'left: %', thing.what USING ERRCODE = 'check_violation'; END IF;
    END IF;
    INSERT INTO church_clothes_out SELECT * FROM jsonb_populate_record(NULL::church_clothes_out, o.was);
  ELSIF o.kind = 'note' THEN
    INSERT INTO church_clothes_notes AS t SELECT * FROM jsonb_populate_record(NULL::church_clothes_notes, o.was) ON CONFLICT (id) DO UPDATE SET body = excluded.body, neighbor_id = excluded.neighbor_id, noted_on = excluded.noted_on, pictures = excluded.pictures;
  ELSE
    SELECT choices INTO c FROM church_clothes_choices WHERE instance_id = o.instance_id FOR UPDATE;
    k := o.was ->> 'k';
    IF o.kind = 'thing' THEN
      IF NOT EXISTS (SELECT 1 FROM jsonb_array_elements(c -> 'things') x WHERE lower(x ->> 'w') = lower(o.was ->> 'w')) THEN c := jsonb_set(c, '{things}', (c -> 'things') || jsonb_build_array(o.was)); END IF;
    ELSIF o.kind = 'color' THEN
      IF NOT coalesce((c -> 'colors') ? (o.was ->> 'w'), false) THEN c := jsonb_set(c, '{colors}', coalesce(c -> 'colors', '[]') || jsonb_build_array(o.was ->> 'w')); END IF;
    ELSIF NOT coalesce((c -> 'sizes' -> k) ? (o.was ->> 'w'), false) THEN
      c := jsonb_set(c, ARRAY['sizes', k], coalesce(c -> 'sizes' -> k, '[]') || jsonb_build_array(o.was ->> 'w'));
    END IF;
    UPDATE church_clothes_choices SET choices = c, changed_by = auth.uid(), changed_at = clock_timestamp() WHERE instance_id = o.instance_id;
  END IF;
  UPDATE church_clothes_off SET back_by = auth.uid(), back_at = clock_timestamp() WHERE id = o.id;
  RETURN true;
END $$;

/* Everything about a person goes when they ask, their notes too. The count of what was given stays. */
CREATE OR REPLACE FUNCTION public.neighbor_forget(p_neighbor uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE church_neighbors n SET first_name = 'Not kept', last_name = '', nickname = '', reach = '', phone = '', email = '', street = '', city = '', state = '', zip = '', needs = '', staying = 'unknown', place = '', how_known = '', sizes = '', forgotten_at = now()
   WHERE n.id = p_neighbor AND church_area(n.instance_id, 'clothes');
  IF NOT FOUND THEN RAISE EXCEPTION 'only whoever runs the clothes ministry' USING ERRCODE = 'insufficient_privilege'; END IF;
  DELETE FROM church_clothes_notes t WHERE t.neighbor_id = p_neighbor;
  DELETE FROM church_clothes_off o WHERE o.kind = 'note' AND o.was ->> 'neighbor_id' = p_neighbor::text;
END $$;

/* The colors on a thing: names kept, doubles dropped. */
CREATE OR REPLACE FUNCTION public.clothes_colors(p jsonb) RETURNS text[] LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT coalesce(array_agg(w ORDER BY at_), '{}') FROM (SELECT left(btrim(x), 40) AS w, min(o) AS at_ FROM jsonb_array_elements_text(CASE WHEN jsonb_typeof(p) = 'array' THEN p ELSE '[]' END) WITH ORDINALITY e(x, o) WHERE btrim(x) <> '' GROUP BY 1) c
$$;
CREATE OR REPLACE FUNCTION public.clothes_offer(p_instance uuid, p_gift jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me uuid := auth.uid(); made uuid; at_ timestamptz := CASE WHEN coalesce(p_gift ->> 'day', '') <> '' THEN church_moment((p_gift ->> 'day')::date, coalesce(p_gift ->> 'clock', '')) END; pics text[] := ARRAY(SELECT jsonb_array_elements_text(CASE WHEN jsonb_typeof(p_gift -> 'pictures') = 'array' THEN p_gift -> 'pictures' ELSE '[]' END));
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'signed-out' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF NOT EXISTS (SELECT 1 FROM instances i WHERE i.id = p_instance AND i.instance_type = 'church') THEN RAISE EXCEPTION 'what: no such church' USING ERRCODE = 'check_violation'; END IF;
  IF EXISTS (SELECT 1 FROM unnest(pics) p WHERE p NOT LIKE p_instance || '/gifts/' || me || '/%' OR p LIKE '%..%') THEN RAISE EXCEPTION 'picture' USING ERRCODE = 'check_violation'; END IF;
  IF (SELECT count(*) FROM church_clothes_gifts g WHERE g.giver = me AND g.offered_at > now() - interval '1 day') >= 300 THEN RAISE EXCEPTION 'many' USING ERRCODE = 'check_violation'; END IF;
  -- A day was written, so a plan is made: it has to be one that can be kept.
  IF coalesce(p_gift ->> 'day', '') <> '' AND (at_ IS NULL OR at_ < now() - interval '1 hour') THEN RAISE EXCEPTION 'pickup' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO church_clothes_gifts (instance_id, giver, what, who_for, size, how_many, how, note, pictures, shown, church_until, meet_where, pickup_at, pickup_set_at, pickup_set_by, colors, wish, gave_on, status)
    VALUES (p_instance, me, btrim(p_gift ->> 'what'), coalesce(p_gift ->> 'who_for', 'anyone'), btrim(coalesce(p_gift ->> 'size', '')), coalesce((p_gift ->> 'how_many')::int, 1), coalesce(p_gift ->> 'how', 'dropped_off'),
            btrim(coalesce(p_gift ->> 'note', '')), pics,
            CASE WHEN p_gift ->> 'shown' = 'church-first' THEN 'church-first' ELSE 'ministry' END, CASE WHEN p_gift ->> 'shown' = 'church-first' THEN now() + interval '14 days' END,
            left(btrim(coalesce(p_gift ->> 'where', '')), 160), at_, CASE WHEN at_ IS NOT NULL THEN now() END, CASE WHEN at_ IS NOT NULL THEN me END,
            clothes_colors(p_gift -> 'colors'), CASE WHEN p_gift ->> 'shown' = 'church-first' THEN 'church-first' ELSE 'ministry' END, coalesce(nullif(p_gift ->> 'gave_on', '')::date, (now() AT TIME ZONE 'America/Chicago')::date), CASE WHEN p_gift ->> 'later' = 'true' THEN 'ready' ELSE 'offered' END) RETURNING id INTO made;
  RETURN made;
END $$;
/* Everything I put in and did not send yet, sent together with one day, time and place. Returns the first, for the bell; NULL: nothing was waiting. */
CREATE OR REPLACE FUNCTION public.clothes_send(p_instance uuid, p_gifts uuid[], p_plan jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me uuid := auth.uid(); at_ timestamptz := church_moment(nullif(p_plan ->> 'day', '')::date, coalesce(p_plan ->> 'clock', '')); first_ uuid;
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'signed-out' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF at_ IS NULL OR at_ < now() - interval '1 hour' THEN RAISE EXCEPTION 'pickup' USING ERRCODE = 'check_violation'; END IF;
  WITH sent AS (UPDATE church_clothes_gifts g SET status = 'offered', offered_at = now(), how = CASE WHEN p_plan ->> 'how' = 'picked_up' THEN 'picked_up' ELSE 'dropped_off' END,
      meet_where = left(btrim(coalesce(p_plan ->> 'where', '')), 160), pickup_at = at_, pickup_set_at = now(), pickup_set_by = me, church_until = CASE WHEN g.shown = 'church-first' THEN now() + interval '14 days' END
    WHERE g.instance_id = p_instance AND g.giver = me AND g.status = 'ready' AND g.id = ANY (p_gifts) RETURNING g.id)
  SELECT min(id::text)::uuid INTO first_ FROM sent;
  RETURN first_;
END $$;
CREATE OR REPLACE FUNCTION public.clothes_i_gave(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'what', g.what, 'who_for', g.who_for, 'size', g.size, 'how_many', g.how_many, 'how', g.how, 'pickup_at', g.pickup_at, 'meet_where', g.meet_where, 'meet_ok_at', g.meet_ok_at, 'mine_to_say', g.pickup_at IS NOT NULL AND g.meet_ok_at IS NULL AND g.pickup_set_by IS DISTINCT FROM g.giver, 'shown', g.shown, 'church_until', g.church_until, 'chosen', (SELECT coalesce(sum(k.how_many), 0) FROM church_clothes_takes k WHERE k.gift_id = g.id AND k.status = 'wants'), 'note', g.note, 'colors', g.colors, 'gave_on', g.gave_on, 'pictures', g.pictures, 'status', g.status, 'offered_at', g.offered_at,
           'answered_at', g.answered_at, 'answer_note', g.answer_note, 'came', t.how_many, 'went', (SELECT coalesce(sum(o.how_many), 0) FROM church_clothes_out o WHERE o.thing_id = g.thing_id) + (SELECT coalesce(sum(k.how_many), 0) FROM church_clothes_takes k WHERE k.gift_id = g.id AND k.status = 'has-it')) ORDER BY g.offered_at DESC), '[]')
    FROM (SELECT * FROM church_clothes_gifts x WHERE x.instance_id = p_instance AND x.giver = auth.uid() AND x.status <> 'taken-back' ORDER BY x.offered_at DESC LIMIT 200) g LEFT JOIN church_clothes_in t ON t.id = g.thing_id
$$;
CREATE OR REPLACE FUNCTION public.clothes_gifts(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN coalesce(church_area(p_instance, 'clothes'), false) THEN (SELECT coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'name', CASE WHEN g.giver IS NULL THEN 'Somebody whose account is gone' ELSE name_at_church(p_instance, g.giver) END,
           'what', g.what, 'who_for', g.who_for, 'size', g.size, 'how_many', g.how_many, 'how', g.how, 'pickup_at', g.pickup_at, 'giver', g.giver, 'meet_where', g.meet_where, 'meet_ok_at', g.meet_ok_at, 'mine_to_say', g.pickup_at IS NOT NULL AND g.meet_ok_at IS NULL AND g.pickup_set_by IS NOT DISTINCT FROM g.giver AND g.giver IS DISTINCT FROM auth.uid(), 'shown', g.shown, 'church_until', g.church_until, 'chosen', (SELECT coalesce(sum(k.how_many), 0) FROM church_clothes_takes k WHERE k.gift_id = g.id AND k.status IN ('wants', 'has-it')), 'note', g.note, 'colors', g.colors, 'gave_on', g.gave_on, 'wish', g.wish, 'pictures', g.pictures, 'offered_at', g.offered_at) ORDER BY g.offered_at), '[]')
    FROM church_clothes_gifts g WHERE g.instance_id = p_instance AND g.status = 'offered') END
$$;
CREATE OR REPLACE FUNCTION public.clothes_gift_answer(p_gift uuid, p_answer text, p_many int, p_note text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE g church_clothes_gifts; put uuid; k record; n int;
BEGIN
  SELECT * INTO g FROM church_clothes_gifts WHERE id = p_gift FOR UPDATE;
  IF g.id IS NULL OR NOT coalesce(church_area(g.instance_id, 'clothes'), false) THEN RAISE EXCEPTION 'only whoever runs the clothes ministry' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF g.status <> 'offered' OR p_answer NOT IN ('received', 'not-this') THEN RETURN false; END IF;
  IF p_answer = 'received' THEN
    INSERT INTO church_clothes_in (instance_id, what, who_for, size, how_many, how_came, from_who, note, pictures, colors)
      VALUES (g.instance_id, g.what, g.who_for, g.size, coalesce(p_many, g.how_many), g.how, CASE WHEN g.giver IS NULL THEN '' ELSE left(name_at_church(g.instance_id, g.giver), 160) END, g.note, g.pictures, g.colors) RETURNING id INTO put;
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
CREATE OR REPLACE FUNCTION public.clothes_gift_back(p_gift uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE church_clothes_gifts SET status = 'taken-back', answered_at = now(), pictures = '{}' WHERE id = p_gift AND giver = auth.uid() AND status IN ('offered', 'ready');
  RETURN FOUND;
END $$;
CREATE OR REPLACE FUNCTION public.clothes_store(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'what', coalesce(t.what, g.what), 'who_for', coalesce(t.who_for, g.who_for), 'size', coalesce(t.size, g.size), 'colors', coalesce(t.colors, g.colors), 'pictures', g.pictures, 'left', g.n, 'here', g.status = 'received', 'church_first', g.church_until > now(),
           'church_until', g.church_until, 'mine', g.giver IS NOT DISTINCT FROM auth.uid()) ORDER BY g.offered_at DESC), '[]')
    FROM (SELECT x.*, clothes_gift_left(x.id) AS n FROM church_clothes_gifts x WHERE x.instance_id = p_instance AND clothes_on_show(x.id) ORDER BY x.offered_at DESC LIMIT 400) g LEFT JOIN church_clothes_in t ON t.id = g.thing_id WHERE g.n > 0
$$;
CREATE OR REPLACE FUNCTION public.clothes_i_chose(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', k.id, 'what', g.what, 'size', g.size, 'colors', g.colors, 'how_many', k.how_many, 'status', k.status, 'asked_at', k.asked_at, 'here', g.status = 'received',
           'pictures', CASE WHEN k.status = 'wants' THEN g.pictures ELSE '{}' END) ORDER BY k.asked_at DESC), '[]')
    FROM church_clothes_takes k JOIN church_clothes_gifts g ON g.id = k.gift_id
   WHERE k.instance_id = p_instance AND k.taker = auth.uid() AND k.status <> 'let-go' AND (k.status = 'wants' OR k.done_at > now() - interval '60 days')
$$;
CREATE OR REPLACE FUNCTION public.clothes_chosen(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN coalesce(church_area(p_instance, 'clothes'), false) THEN jsonb_build_object(
    'takes', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', k.id, 'gift', g.id, 'thing', g.thing_id, 'what', g.what, 'size', g.size, 'colors', g.colors, 'who_for', g.who_for, 'how_many', k.how_many, 'status', k.status, 'asked_at', k.asked_at, 'done_at', k.done_at,
                 'here', g.status = 'received', 'pictures', g.pictures, 'name', CASE WHEN k.taker IS NULL THEN 'Somebody whose account is gone' ELSE name_at_church(p_instance, k.taker) END,
                 'church', EXISTS (SELECT 1 FROM instance_members m WHERE m.instance_id = p_instance AND m.user_id = k.taker),
                 'from', CASE WHEN g.by_church THEN coalesce((SELECT nullif(t.from_who, '') FROM church_clothes_in t WHERE t.id = g.thing_id), 'The church') WHEN g.giver IS NULL THEN 'Somebody whose account is gone' ELSE name_at_church(p_instance, g.giver) END) ORDER BY k.asked_at), '[]')
                FROM church_clothes_takes k JOIN church_clothes_gifts g ON g.id = k.gift_id WHERE k.instance_id = p_instance AND k.status IN ('wants', 'has-it')),
    'firsts', (SELECT coalesce(jsonb_agg(jsonb_build_object('gift', g.id, 'thing', g.thing_id, 'church_until', g.church_until)), '[]') FROM church_clothes_gifts g
                WHERE g.instance_id = p_instance AND g.status = 'received' AND g.shown = 'church-first' AND g.church_until > now()),
    'shows', (SELECT coalesce(jsonb_agg(jsonb_build_object('thing', g.thing_id, 'shown', CASE WHEN g.shown = 'church-first' AND g.church_until <= now() THEN 'community' ELSE g.shown END, 'wish', CASE WHEN NOT g.by_church THEN g.wish END)), '[]') FROM church_clothes_gifts g
                WHERE g.instance_id = p_instance AND g.status = 'received' AND g.thing_id IS NOT NULL)) END
$$;

/* The church decides where a thing goes: in the store for our church first, in the store for everybody, or not in the store because the ministry is giving
   it away itself. Whoever already chose it keeps it. A thing off the shelf that nobody gave in the app goes in the store the same way. */
CREATE OR REPLACE FUNCTION public.clothes_show(p_thing uuid, p_gift uuid, p_how text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t church_clothes_in; g church_clothes_gifts;
BEGIN
  IF p_how NOT IN ('ministry', 'church-first', 'community') THEN RETURN false; END IF;
  IF p_thing IS NOT NULL THEN SELECT * INTO t FROM church_clothes_in WHERE id = p_thing FOR UPDATE; END IF;
  SELECT * INTO g FROM church_clothes_gifts x WHERE x.status IN ('offered', 'received') AND (x.id = p_gift OR x.thing_id = p_thing) ORDER BY x.id = p_gift DESC NULLS LAST LIMIT 1 FOR UPDATE;
  IF coalesce(g.instance_id, t.instance_id) IS NULL OR NOT coalesce(church_area(coalesce(g.instance_id, t.instance_id), 'clothes'), false) THEN RAISE EXCEPTION 'only whoever runs the clothes ministry' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF g.id IS NULL THEN
    INSERT INTO church_clothes_gifts (instance_id, giver, what, who_for, size, how_many, note, pictures, colors, status, answered_at, answered_by, thing_id, by_church)
      VALUES (t.instance_id, NULL, t.what, t.who_for, t.size, least(t.how_many, 500), '', t.pictures, t.colors, 'received', now(), auth.uid(), t.id, true) RETURNING * INTO g;
  END IF;
  UPDATE church_clothes_gifts SET shown = CASE WHEN p_how = 'ministry' THEN 'ministry' ELSE 'church-first' END,
    church_until = CASE p_how WHEN 'ministry' THEN NULL WHEN 'community' THEN now() ELSE now() + interval '14 days' END WHERE id = g.id;
  RETURN true;
END $$;
/* A thing taken off the shelf: what was given in the app waits again; what the church itself put in the store is out of it, until it is put back. */
CREATE OR REPLACE FUNCTION public.clothes_gift_waits_again() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE church_clothes_gifts SET status = CASE WHEN by_church THEN 'taken-back' ELSE 'offered' END, answered_at = NULL, answered_by = NULL, answer_note = '', thing_id = NULL WHERE thing_id = OLD.id;
  RETURN OLD;
END $$;
REVOKE ALL ON FUNCTION public.neighbor_name(church_neighbors), public.clothes_notes_are_kept(), public.clothes_colors(jsonb), public.clothes_send(uuid, uuid[], jsonb), public.clothes_show(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.clothes_send(uuid, uuid[], jsonb), public.clothes_show(uuid, uuid, text) TO authenticated;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
COMMIT;
NOTIFY pgrst, 'reload schema';
