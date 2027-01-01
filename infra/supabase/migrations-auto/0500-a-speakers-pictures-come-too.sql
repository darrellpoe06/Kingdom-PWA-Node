-- 0500: a speaker's pictures come with the lesson, and the speaker says how much the room sees (DR-2660).
--   Darrell, 2027-01-01: "does that turn it into the presenter look... I would like to make sure we have all opportunities and options".
--   The pictures are kept apart from the words, so a list of lessons stays small. Who may see them is who may read the lesson (0457).
ALTER TABLE public.speaker_plans ADD COLUMN IF NOT EXISTS every_word boolean NOT NULL DEFAULT false;
CREATE TABLE IF NOT EXISTS public.speaker_plan_pictures (
  plan_id uuid NOT NULL REFERENCES public.speaker_plans(id) ON DELETE CASCADE,
  n       smallint NOT NULL CHECK (n BETWEEN 1 AND 30),
  picture text NOT NULL CHECK (char_length(picture) <= 420000 AND picture LIKE 'data:image/%'),
  PRIMARY KEY (plan_id, n)
);
ALTER TABLE public.speaker_plan_pictures ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.speaker_plan_pictures FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.speaker_plan_json(p public.speaker_plans) RETURNS jsonb LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT jsonb_build_object('id', p.id, 'title', p.title, 'speaker', p.speaker, 'day', p.for_day, 'words', p.words, 'sent', p.sent_at, 'changed', p.changed_at,
    'every', p.every_word, 'has', (SELECT count(*) FROM speaker_plan_pictures x WHERE x.plan_id = p.id))
$$;
REVOKE ALL ON FUNCTION public.speaker_plan_json(public.speaker_plans) FROM PUBLIC, anon, authenticated;

-- The pictures of one lesson, in order: its writer's, and the wall's people's once it is sent.
CREATE OR REPLACE FUNCTION public.speaker_plan_pictures_of(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM speaker_plans p WHERE p.id = p_id AND (p.owner = auth.uid() OR (p.sent_at IS NOT NULL AND public.runs_the_wall(p.instance_id)))) THEN
    RAISE EXCEPTION 'that lesson is not yours to open' USING ERRCODE = 'insufficient_privilege';
  END IF;
  RETURN coalesce((SELECT jsonb_agg(picture ORDER BY n) FROM speaker_plan_pictures WHERE plan_id = p_id), '[]');
END $$;

-- Kept right after the words. The writer's alone. The list given is the whole list.
CREATE OR REPLACE FUNCTION public.speaker_plan_look(p_id uuid, p_every boolean, p_pictures jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r speaker_plans;
BEGIN
  IF jsonb_typeof(p_pictures) <> 'array' OR jsonb_array_length(p_pictures) > 30 THEN RAISE EXCEPTION 'thirty pictures at most' USING ERRCODE = 'check_violation'; END IF;
  UPDATE speaker_plans SET every_word = coalesce(p_every, false), changed_at = now() WHERE id = p_id AND owner = auth.uid() RETURNING * INTO r;
  IF r.id IS NULL THEN RAISE EXCEPTION 'that lesson is not yours to change' USING ERRCODE = 'insufficient_privilege'; END IF;
  DELETE FROM speaker_plan_pictures WHERE plan_id = p_id;
  INSERT INTO speaker_plan_pictures (plan_id, n, picture) SELECT p_id, o, v FROM jsonb_array_elements_text(p_pictures) WITH ORDINALITY t(v, o);
  RETURN public.speaker_plan_json(r);
END $$;
REVOKE ALL ON FUNCTION public.speaker_plan_pictures_of(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.speaker_plan_look(uuid, boolean, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.speaker_plan_pictures_of(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.speaker_plan_look(uuid, boolean, jsonb) TO authenticated;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
