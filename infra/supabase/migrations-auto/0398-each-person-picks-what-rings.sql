-- =============================================================================
-- 0398 -- each person picks what rings (DR-2387)
-- =============================================================================
-- Darrell 2026-12-25: "let the users pick which notifications they want." One row per
-- person: which groups ring (true) or wait quietly in the list (false), and the days of
-- the week nothing rings (0 Sunday to 6 Saturday). No row means the app's own start.
--   my_rings(choices, quiet)   saves the caller's own, or with no arguments reads it
-- A lesson's push (0246) is the one a server sends about a person's own lessons, so it
-- asks the same row before it is queued. IDEMPOTENT. Adds only.
-- =============================================================================
CREATE TABLE IF NOT EXISTS arrival_choices (
  user_id    uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  rings      jsonb NOT NULL DEFAULT '{}'::jsonb,
  quiet_days int[] NOT NULL DEFAULT '{}',
  changed_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE arrival_choices ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON arrival_choices FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.my_rings(p_rings jsonb DEFAULT NULL, p_quiet int[] DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE me uuid := auth.uid();
BEGIN
  IF me IS NULL THEN RETURN NULL; END IF;
  IF p_rings IS NOT NULL OR p_quiet IS NOT NULL THEN
    IF (p_rings IS NOT NULL AND (jsonb_typeof(p_rings) <> 'object' OR length(p_rings::text) > 1000 OR EXISTS (SELECT 1 FROM jsonb_each(p_rings) e WHERE jsonb_typeof(e.value) <> 'boolean')))
       OR NOT coalesce(p_quiet, '{}') <@ ARRAY[0,1,2,3,4,5,6] THEN RAISE EXCEPTION 'bad-input' USING ERRCODE = '22023'; END IF;
    INSERT INTO arrival_choices (user_id, rings, quiet_days) VALUES (me, coalesce(p_rings, '{}'), coalesce(p_quiet, '{}'))
    ON CONFLICT (user_id) DO UPDATE SET rings = arrival_choices.rings || coalesce(p_rings, '{}'), quiet_days = coalesce(p_quiet, arrival_choices.quiet_days), changed_at = now();
  END IF;
  RETURN (SELECT jsonb_build_object('rings', rings, 'quiet', to_jsonb(quiet_days)) FROM arrival_choices WHERE user_id = me);
END $fn$;
REVOKE ALL ON FUNCTION public.my_rings(jsonb, int[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_rings(jsonb, int[]) TO authenticated;

-- A push about a person's own lesson is not queued when that person chose quiet for it, or
-- on a day they keep quiet. No choice on file: sent, as before. The lesson itself and its
-- place in the list are untouched.
CREATE OR REPLACE FUNCTION public.a_lesson_push_asks_first() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE c arrival_choices;
BEGIN
  IF NEW.kind IS DISTINCT FROM 'lesson' OR NEW.target_user IS NULL THEN RETURN NEW; END IF;
  SELECT * INTO c FROM arrival_choices WHERE user_id = NEW.target_user;
  IF coalesce((c.rings ->> 'mine')::boolean, true) AND NOT extract(dow FROM now() AT TIME ZONE 'America/Chicago')::int = ANY (coalesce(c.quiet_days, '{}')) THEN RETURN NEW; END IF;
  RETURN NULL;
END $fn$;
DROP TRIGGER IF EXISTS a_lesson_push_asks_first ON public.push_outbox;
CREATE TRIGGER a_lesson_push_asks_first BEFORE INSERT ON public.push_outbox FOR EACH ROW EXECUTE FUNCTION public.a_lesson_push_asks_first();
NOTIFY pgrst, 'reload schema';
