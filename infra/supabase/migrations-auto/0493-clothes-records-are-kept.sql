-- 0493: A record of the clothes ministry's work is never erased (DR-2644).
-- Darrell 2027-01-01: "Don't delete the clothes list... we want to keep records of work."
-- What is taken off, by whom and when, is kept, and goes back with one tap. Written by the database itself, so no screen can forget to.
BEGIN;
CREATE TABLE IF NOT EXISTS public.church_clothes_off (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  kind        text NOT NULL CHECK (kind IN ('came', 'given', 'thing', 'size')), -- what came in, what was given, a choice on the list, a size on it
  was         jsonb NOT NULL, -- the whole record as it stood
  off_by      uuid REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid(),
  off_at      timestamptz NOT NULL DEFAULT clock_timestamp(),
  back_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  back_at     timestamptz
);
CREATE INDEX IF NOT EXISTS church_clothes_off_idx ON public.church_clothes_off (instance_id, off_at DESC);
ALTER TABLE public.church_clothes_off ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.church_clothes_off FROM anon, authenticated; -- read and put back only through the two below; nothing takes a row out

/* Fires before clothes_gift_waits_again (by name), so the gift it came from is still known. */
CREATE OR REPLACE FUNCTION public.clothes_are_kept() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM instances i WHERE i.id = OLD.instance_id) THEN
    INSERT INTO church_clothes_off (instance_id, kind, was) VALUES (OLD.instance_id, TG_ARGV[0], to_jsonb(OLD)
      || CASE WHEN TG_ARGV[0] = 'came' THEN jsonb_build_object('gift', (SELECT g.id FROM church_clothes_gifts g WHERE g.thing_id = OLD.id LIMIT 1)) ELSE '{}' END);
  END IF;
  RETURN OLD;
END $$;
DROP TRIGGER IF EXISTS clothes_are_kept ON public.church_clothes_in;
CREATE TRIGGER clothes_are_kept BEFORE DELETE ON public.church_clothes_in FOR EACH ROW EXECUTE FUNCTION public.clothes_are_kept('came');
DROP TRIGGER IF EXISTS clothes_are_kept ON public.church_clothes_out;
CREATE TRIGGER clothes_are_kept BEFORE DELETE ON public.church_clothes_out FOR EACH ROW EXECUTE FUNCTION public.clothes_are_kept('given');

CREATE OR REPLACE FUNCTION public.clothes_choices_are_kept() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO church_clothes_off (instance_id, kind, was)
    SELECT OLD.instance_id, 'thing', o FROM jsonb_array_elements(OLD.choices -> 'things') o
     WHERE NOT EXISTS (SELECT 1 FROM jsonb_array_elements(NEW.choices -> 'things') n WHERE lower(n ->> 'w') = lower(o ->> 'w'))
    UNION ALL
    SELECT OLD.instance_id, 'size', jsonb_build_object('w', x, 'k', s.key) FROM jsonb_each(OLD.choices -> 'sizes') s, jsonb_array_elements_text(s.value) x
     WHERE jsonb_typeof(s.value) = 'array' AND NOT coalesce((NEW.choices -> 'sizes' -> s.key) ? x, false);
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS clothes_choices_are_kept ON public.church_clothes_choices;
CREATE TRIGGER clothes_choices_are_kept AFTER UPDATE OF choices ON public.church_clothes_choices FOR EACH ROW EXECUTE FUNCTION public.clothes_choices_are_kept();

/* Everything ever taken off, newest first. A person who asked not to be kept has no name here either. */
CREATE OR REPLACE FUNCTION public.clothes_taken_off(p_instance uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT coalesce(church_area(p_instance, 'clothes'), false) THEN RAISE EXCEPTION 'only whoever runs the clothes ministry' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id', o.id, 'kind', o.kind, 'was', o.was, 'off_at', o.off_at, 'back_at', o.back_at,
      'off_by', (SELECT m.display_name FROM instance_members m WHERE m.instance_id = o.instance_id AND m.user_id = o.off_by),
      'back_by', (SELECT m.display_name FROM instance_members m WHERE m.instance_id = o.instance_id AND m.user_id = o.back_by),
      'who', (SELECT btrim(n.first_name || ' ' || n.last_name) FROM church_neighbors n WHERE n.id = (o.was ->> 'neighbor_id')::uuid)) ORDER BY o.off_at DESC)
    FROM church_clothes_off o WHERE o.instance_id = p_instance), '[]');
END $$;

/* Put it back exactly as it was. */
CREATE OR REPLACE FUNCTION public.clothes_put_back(p_off uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o church_clothes_off; c jsonb; k text; thing church_clothes_in; n integer;
BEGIN
  SELECT * INTO o FROM church_clothes_off WHERE id = p_off FOR UPDATE;
  IF o.id IS NULL OR NOT coalesce(church_area(o.instance_id, 'clothes'), false) THEN RAISE EXCEPTION 'only whoever runs the clothes ministry' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF o.back_at IS NOT NULL THEN RETURN true; END IF;
  IF o.kind = 'came' THEN
    IF o.was ->> 'gift' IS NOT NULL AND NOT EXISTS (SELECT 1 FROM church_clothes_gifts g WHERE g.id = (o.was ->> 'gift')::uuid AND g.status = 'offered') THEN
      RAISE EXCEPTION 'again: that gift was answered again since' USING ERRCODE = 'check_violation'; END IF;
    INSERT INTO church_clothes_in SELECT * FROM jsonb_populate_record(NULL::church_clothes_in, o.was - 'gift');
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
  ELSE
    SELECT choices INTO c FROM church_clothes_choices WHERE instance_id = o.instance_id FOR UPDATE;
    k := o.was ->> 'k';
    IF o.kind = 'thing' THEN
      IF NOT EXISTS (SELECT 1 FROM jsonb_array_elements(c -> 'things') x WHERE lower(x ->> 'w') = lower(o.was ->> 'w')) THEN c := jsonb_set(c, '{things}', (c -> 'things') || jsonb_build_array(o.was)); END IF;
    ELSIF NOT coalesce((c -> 'sizes' -> k) ? (o.was ->> 'w'), false) THEN
      c := jsonb_set(c, ARRAY['sizes', k], coalesce(c -> 'sizes' -> k, '[]') || jsonb_build_array(o.was ->> 'w'));
    END IF;
    UPDATE church_clothes_choices SET choices = c, changed_by = auth.uid(), changed_at = clock_timestamp() WHERE instance_id = o.instance_id;
  END IF;
  UPDATE church_clothes_off SET back_by = auth.uid(), back_at = clock_timestamp() WHERE id = o.id;
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.clothes_are_kept(), public.clothes_choices_are_kept(), public.clothes_taken_off(uuid), public.clothes_put_back(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.clothes_taken_off(uuid), public.clothes_put_back(uuid) TO authenticated;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
COMMIT;
NOTIFY pgrst, 'reload schema';
