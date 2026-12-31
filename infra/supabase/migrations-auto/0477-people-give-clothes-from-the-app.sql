-- =============================================================================
-- 0477 -- people give clothes from the app, and whoever runs the ministry says they came (DR-2608)
-- =============================================================================
-- Darrell, 2026-12-31: "people in the app can actually take pictures of their own clothes and upload it, and then Deacon Clarence Smith can
-- then approve that they did receive what the person put in there... you would know who gave it, when they gave it... and also who got it."
--   1. church_clothes_gifts: what a signed-in person says they are giving: what, for whom, how many, pictures. Theirs to take back until
--      it is answered.
--   2. clothes_gift_answer(): whoever runs the ministry says it came, and how many really did. Only then is it on the shelf (0467), with who
--      gave it, the day, and the same pictures. From there the shelf already knows who each thing went to.
--   3. The giver sees their own gifts, and how many of each have gone to somebody. Never who: that stays with the ministry.
--   4. A giver's pictures are in their own folder. They read their own; whoever runs the ministry reads them all.
-- Nothing in 0467 changes but one tie: a thing taken off the shelf by mistake puts its gift back to waiting. IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
SET LOCAL check_function_bodies = off;
CREATE TABLE IF NOT EXISTS public.church_clothes_gifts (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  giver       uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  what        text NOT NULL CHECK (char_length(btrim(what)) BETWEEN 1 AND 120),
  who_for     text NOT NULL DEFAULT 'anyone' CHECK (who_for IN ('men', 'women', 'boys', 'girls', 'baby', 'anyone')),
  size        text NOT NULL DEFAULT '' CHECK (char_length(size) <= 40),
  how_many    integer NOT NULL DEFAULT 1 CHECK (how_many BETWEEN 1 AND 500),
  how         text NOT NULL DEFAULT 'dropped_off' CHECK (how IN ('dropped_off', 'picked_up')),
  note        text NOT NULL DEFAULT '' CHECK (char_length(note) <= 600),
  pictures    text[] NOT NULL DEFAULT '{}' CHECK (cardinality(pictures) <= 6),
  status      text NOT NULL DEFAULT 'offered' CHECK (status IN ('offered', 'received', 'not-this', 'taken-back')),
  offered_at  timestamptz NOT NULL DEFAULT now(),
  answered_at timestamptz,
  answered_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  answer_note text NOT NULL DEFAULT '' CHECK (char_length(answer_note) <= 300),
  thing_id    uuid REFERENCES public.church_clothes_in(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS church_clothes_gifts_idx ON public.church_clothes_gifts (instance_id, status, offered_at DESC);
CREATE INDEX IF NOT EXISTS church_clothes_gifts_giver ON public.church_clothes_gifts (giver, offered_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS church_clothes_gifts_thing ON public.church_clothes_gifts (thing_id) WHERE thing_id IS NOT NULL;
ALTER TABLE public.church_clothes_gifts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.church_clothes_gifts FROM anon, authenticated; -- every road is a function below

/* "I am giving this." Anybody signed in, a seat in the church or not. */
CREATE OR REPLACE FUNCTION public.clothes_offer(p_instance uuid, p_gift jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me uuid := auth.uid(); made uuid; pics text[] := ARRAY(SELECT jsonb_array_elements_text(CASE WHEN jsonb_typeof(p_gift -> 'pictures') = 'array' THEN p_gift -> 'pictures' ELSE '[]' END));
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'signed-out' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF NOT EXISTS (SELECT 1 FROM instances i WHERE i.id = p_instance AND i.instance_type = 'church') THEN RAISE EXCEPTION 'what: no such church' USING ERRCODE = 'check_violation'; END IF;
  IF EXISTS (SELECT 1 FROM unnest(pics) p WHERE p NOT LIKE p_instance || '/gifts/' || me || '/%' OR p LIKE '%..%') THEN RAISE EXCEPTION 'picture' USING ERRCODE = 'check_violation'; END IF;
  IF (SELECT count(*) FROM church_clothes_gifts g WHERE g.giver = me AND g.offered_at > now() - interval '1 day') >= 40 THEN RAISE EXCEPTION 'many' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO church_clothes_gifts (instance_id, giver, what, who_for, size, how_many, how, note, pictures)
    VALUES (p_instance, me, btrim(p_gift ->> 'what'), coalesce(p_gift ->> 'who_for', 'anyone'), btrim(coalesce(p_gift ->> 'size', '')), coalesce((p_gift ->> 'how_many')::int, 1), coalesce(p_gift ->> 'how', 'dropped_off'),
            btrim(coalesce(p_gift ->> 'note', '')), pics) RETURNING id INTO made;
  RETURN made;
END $$;
/* My own gifts, and how many of each have gone to somebody. Never who. */
CREATE OR REPLACE FUNCTION public.clothes_i_gave(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'what', g.what, 'who_for', g.who_for, 'size', g.size, 'how_many', g.how_many, 'how', g.how, 'note', g.note, 'pictures', g.pictures, 'status', g.status, 'offered_at', g.offered_at,
           'answered_at', g.answered_at, 'answer_note', g.answer_note, 'came', t.how_many, 'went', (SELECT coalesce(sum(o.how_many), 0) FROM church_clothes_out o WHERE o.thing_id = g.thing_id)) ORDER BY g.offered_at DESC), '[]')
    FROM (SELECT * FROM church_clothes_gifts x WHERE x.instance_id = p_instance AND x.giver = auth.uid() AND x.status <> 'taken-back' ORDER BY x.offered_at DESC LIMIT 200) g LEFT JOIN church_clothes_in t ON t.id = g.thing_id
$$;
/* What is waiting to be answered, longest first, for whoever runs the ministry; NULL for anybody else. */
CREATE OR REPLACE FUNCTION public.clothes_gifts(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN coalesce(church_area(p_instance, 'clothes'), false) THEN (SELECT coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'name', CASE WHEN g.giver IS NULL THEN 'Somebody whose account is gone' ELSE name_at_church(p_instance, g.giver) END,
           'what', g.what, 'who_for', g.who_for, 'size', g.size, 'how_many', g.how_many, 'how', g.how, 'note', g.note, 'pictures', g.pictures, 'offered_at', g.offered_at) ORDER BY g.offered_at), '[]')
    FROM church_clothes_gifts g WHERE g.instance_id = p_instance AND g.status = 'offered') END
$$;
/* It came, and this many of it: now it is on the shelf. Or it is not one the ministry can use. */
CREATE OR REPLACE FUNCTION public.clothes_gift_answer(p_gift uuid, p_answer text, p_many int, p_note text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE g church_clothes_gifts; put uuid;
BEGIN
  SELECT * INTO g FROM church_clothes_gifts WHERE id = p_gift FOR UPDATE;
  IF g.id IS NULL OR NOT coalesce(church_area(g.instance_id, 'clothes'), false) THEN RAISE EXCEPTION 'only whoever runs the clothes ministry' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF g.status <> 'offered' OR p_answer NOT IN ('received', 'not-this') THEN RETURN false; END IF;
  IF p_answer = 'received' THEN
    INSERT INTO church_clothes_in (instance_id, what, who_for, size, how_many, how_came, from_who, note, pictures)
      VALUES (g.instance_id, g.what, g.who_for, g.size, coalesce(p_many, g.how_many), g.how, CASE WHEN g.giver IS NULL THEN '' ELSE left(name_at_church(g.instance_id, g.giver), 160) END, g.note, g.pictures) RETURNING id INTO put;
  END IF;
  UPDATE church_clothes_gifts SET status = p_answer, answered_at = now(), answered_by = auth.uid(), answer_note = left(btrim(coalesce(p_note, '')), 300), thing_id = put WHERE id = g.id;
  RETURN true;
END $$;
/* The giver changes their mind, until it is answered. */
CREATE OR REPLACE FUNCTION public.clothes_gift_back(p_gift uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE church_clothes_gifts SET status = 'taken-back', answered_at = now(), pictures = '{}' WHERE id = p_gift AND giver = auth.uid() AND status = 'offered';
  RETURN FOUND;
END $$;
/* Taken off the shelf by mistake: the gift it came from waits for an answer again. */
CREATE OR REPLACE FUNCTION public.clothes_gift_waits_again() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE church_clothes_gifts SET status = 'offered', answered_at = NULL, answered_by = NULL, answer_note = '', thing_id = NULL WHERE thing_id = OLD.id;
  RETURN OLD;
END $$;
DROP TRIGGER IF EXISTS clothes_gift_waits_again ON public.church_clothes_in;
CREATE TRIGGER clothes_gift_waits_again BEFORE DELETE ON public.church_clothes_in FOR EACH ROW EXECUTE FUNCTION public.clothes_gift_waits_again();

/* A gift's id: whoever runs the ministry hears that somebody is giving; the giver hears that it was answered. No name, no word of it. */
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
     WHERE g.status IN ('received', 'not-this') AND g.answered_at > now() - interval '15 minutes' AND g.giver IS NOT NULL AND g.answered_by IS DISTINCT FROM g.giver)
  SELECT n.inst, n.once, n.side, NULL::uuid, array_agg(DISTINCT n.person) FROM news n WHERE may_ring(n.inst, n.person, n.once) GROUP BY n.inst, n.once, n.side
$$;

/* A giver's own pictures: <church>/gifts/<them>/<file>. They may take one down until the ministry has said it came. */
CREATE OR REPLACE FUNCTION public.my_clothes_picture(p_name text) RETURNS boolean LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT auth.uid() IS NOT NULL AND p_name ~ ('^[0-9a-f-]{36}/gifts/' || auth.uid()::text || '/[0-9a-f-]{36}\.jpg$')
$$;
CREATE OR REPLACE FUNCTION public.clothes_picture_in_use(p_name text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM church_clothes_gifts g WHERE p_name = ANY (g.pictures)) OR EXISTS (SELECT 1 FROM church_clothes_in t WHERE p_name = ANY (t.pictures))
$$;
DROP POLICY IF EXISTS church_clothes_gift_select ON storage.objects;
CREATE POLICY church_clothes_gift_select ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'church-clothes' AND public.my_clothes_picture(name));
DROP POLICY IF EXISTS church_clothes_gift_insert ON storage.objects;
CREATE POLICY church_clothes_gift_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'church-clothes' AND public.my_clothes_picture(name));
DROP POLICY IF EXISTS church_clothes_gift_delete ON storage.objects;
CREATE POLICY church_clothes_gift_delete ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'church-clothes' AND public.my_clothes_picture(name) AND NOT public.clothes_picture_in_use(name));
DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['clothes_offer(uuid, jsonb)', 'clothes_i_gave(uuid)', 'clothes_gifts(uuid)', 'clothes_gift_answer(uuid, text, int, text)', 'clothes_gift_back(uuid)', 'my_clothes_picture(text)', 'clothes_picture_in_use(text)', 'clothes_gift_waits_again()', 'clothes_to_ring(uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    IF f NOT IN ('clothes_gift_waits_again()', 'clothes_to_ring(uuid)') THEN EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f); END IF;
  END LOOP;
END $$;
GRANT EXECUTE ON FUNCTION public.clothes_to_ring(uuid) TO service_role;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
COMMIT;
NOTIFY pgrst, 'reload schema';
