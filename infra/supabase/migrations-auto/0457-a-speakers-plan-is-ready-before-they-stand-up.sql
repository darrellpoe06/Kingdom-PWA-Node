-- 0457: a speaker writes or uploads a lesson in the church app, tries it at home, and it waits at the stage (DR-2549).
--   Darrell, 2026-12-30: "for any and everybody that sends us their lesson plan... or for those who want to create it inside the Love
--   Corner app... You can send a link, have them log in and create it... before they come and speak on the stage."
--   A plan is its writer's alone until the writer sends it. Then those who run that church's wall can read and present it, not change it.
CREATE TABLE IF NOT EXISTS public.speaker_plans (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  owner       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title       text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  speaker     text NOT NULL DEFAULT '' CHECK (char_length(speaker) <= 120),
  for_day     date,
  words       text NOT NULL DEFAULT '' CHECK (char_length(words) <= 80000),
  sent_at     timestamptz,
  changed_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS speaker_plans_mine ON public.speaker_plans (owner, changed_at DESC);
CREATE INDEX IF NOT EXISTS speaker_plans_sent ON public.speaker_plans (instance_id, sent_at DESC) WHERE sent_at IS NOT NULL;
ALTER TABLE public.speaker_plans ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.speaker_plans FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.speaker_plan_json(p public.speaker_plans) RETURNS jsonb LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT jsonb_build_object('id', p.id, 'title', p.title, 'speaker', p.speaker, 'day', p.for_day, 'words', p.words, 'sent', p.sent_at, 'changed', p.changed_at)
$$;
REVOKE ALL ON FUNCTION public.speaker_plan_json(public.speaker_plans) FROM PUBLIC, anon, authenticated;

-- What this person wrote, and, for those who run the wall, what speakers have sent (the last 60 days, and all that are still to come).
CREATE OR REPLACE FUNCTION public.speaker_plans_here(p_church text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE c uuid; runs boolean;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'sign in first' USING ERRCODE = 'insufficient_privilege'; END IF;
  SELECT id INTO c FROM instances WHERE slug = p_church AND instance_type = 'church';
  runs := c IS NOT NULL AND public.runs_the_wall(c);
  RETURN jsonb_build_object('runs', runs,
    'mine', coalesce((SELECT jsonb_agg(public.speaker_plan_json(p) ORDER BY p.changed_at DESC) FROM speaker_plans p WHERE p.owner = auth.uid() AND p.instance_id = c), '[]'),
    'sent', CASE WHEN runs THEN coalesce((SELECT jsonb_agg(public.speaker_plan_json(p) ORDER BY p.for_day DESC NULLS LAST, p.sent_at DESC) FROM speaker_plans p
       WHERE p.instance_id = c AND p.sent_at IS NOT NULL AND (p.sent_at > now() - interval '60 days' OR p.for_day >= current_date - 1)), '[]') ELSE '[]'::jsonb END);
END $$;

-- Keep a plan. p_id null makes a new one. p_send true sends it (and a later change reaches the church too); false takes it back.
CREATE OR REPLACE FUNCTION public.speaker_plan_keep(p_church text, p_id uuid, p_title text, p_speaker text, p_day date, p_words text, p_send boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c uuid; r speaker_plans;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'sign in first' USING ERRCODE = 'insufficient_privilege'; END IF;
  SELECT id INTO c FROM instances WHERE slug = p_church AND instance_type = 'church';
  IF c IS NULL THEN RAISE EXCEPTION 'that church is not here' USING ERRCODE = 'no_data_found'; END IF;
  IF p_id IS NULL THEN
    PERFORM pg_advisory_xact_lock(hashtext('speaker_plans:' || auth.uid()::text));
    IF (SELECT count(*) FROM speaker_plans WHERE owner = auth.uid()) >= 60 THEN RAISE EXCEPTION 'you have 60 lessons kept: delete one first' USING ERRCODE = 'check_violation'; END IF;
    INSERT INTO speaker_plans (instance_id, owner, title, speaker, for_day, words, sent_at)
      VALUES (c, auth.uid(), btrim(p_title), btrim(coalesce(p_speaker, '')), p_day, coalesce(p_words, ''), CASE WHEN p_send THEN now() END) RETURNING * INTO r;
  ELSE
    UPDATE speaker_plans SET title = btrim(p_title), speaker = btrim(coalesce(p_speaker, '')), for_day = p_day, words = coalesce(p_words, ''),
      sent_at = CASE WHEN p_send THEN coalesce(sent_at, now()) END, changed_at = now() WHERE id = p_id AND owner = auth.uid() AND instance_id = c RETURNING * INTO r;
    IF r.id IS NULL THEN RAISE EXCEPTION 'that lesson is not yours to change' USING ERRCODE = 'insufficient_privilege'; END IF;
  END IF;
  RETURN public.speaker_plan_json(r);
END $$;

CREATE OR REPLACE FUNCTION public.speaker_plan_delete(p_id uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  DELETE FROM speaker_plans WHERE id = p_id AND owner = auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'that lesson is not yours to delete' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.speaker_plans_here(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.speaker_plan_keep(text, uuid, text, text, date, text, boolean) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.speaker_plan_delete(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.speaker_plans_here(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.speaker_plan_keep(text, uuid, text, text, date, text, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.speaker_plan_delete(uuid) TO authenticated;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
