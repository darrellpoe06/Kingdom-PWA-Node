-- 0490: The clothes ministry's own list of what comes in and its sizes (DR-2639).
-- Darrell 2027-01-01: "Clarence Smith wanted... a whole list of different clothing and sizes, so he can just click a button... and then also give him the ability to edit the list".
BEGIN;
CREATE TABLE IF NOT EXISTS public.church_clothes_choices (
  instance_id uuid PRIMARY KEY REFERENCES public.instances(id) ON DELETE CASCADE,
  choices     jsonb NOT NULL CHECK (jsonb_typeof(choices -> 'things') = 'array' AND jsonb_array_length(choices -> 'things') BETWEEN 1 AND 300 AND jsonb_typeof(choices -> 'sizes') = 'object' AND length(choices::text) <= 40000),
  changed_by  uuid REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid(),
  changed_at  timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.church_clothes_choices ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.church_clothes_choices FROM anon, authenticated; -- read and written only through the two below

/* The list as the ministry left it, for whoever is giving or writing down. NULL: nobody has changed it, and the app shows the one it starts with. */
CREATE OR REPLACE FUNCTION public.clothes_choices(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object('choices', c.choices, 'at', c.changed_at) FROM church_clothes_choices c WHERE c.instance_id = p_instance
$$;
/* Whoever runs the clothes ministry, or the church office, changes it. `p_was` is the one they were looking at: if somebody changed it since, nothing is written over. */
CREATE OR REPLACE FUNCTION public.clothes_choices_put(p_instance uuid, p_choices jsonb, p_was timestamptz DEFAULT NULL) RETURNS timestamptz LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE made timestamptz;
BEGIN
  IF NOT coalesce(church_area(p_instance, 'clothes'), false) THEN RAISE EXCEPTION 'only whoever runs the clothes ministry' USING ERRCODE = 'insufficient_privilege'; END IF;
  INSERT INTO church_clothes_choices AS c (instance_id, choices, changed_by, changed_at) VALUES (p_instance, p_choices, auth.uid(), clock_timestamp())
    ON CONFLICT (instance_id) DO UPDATE SET choices = excluded.choices, changed_by = excluded.changed_by, changed_at = excluded.changed_at WHERE c.changed_at = p_was
    RETURNING c.changed_at INTO made;
  RETURN made; -- NULL: somebody else changed it first
END $$;
REVOKE ALL ON FUNCTION public.clothes_choices(uuid), public.clothes_choices_put(uuid, jsonb, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.clothes_choices(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.clothes_choices_put(uuid, jsonb, timestamptz) TO authenticated;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
COMMIT;
NOTIFY pgrst, 'reload schema';
