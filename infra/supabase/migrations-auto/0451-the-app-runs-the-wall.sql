-- 0451: the church's LED wall is run from the app (DR-2529).
--   One computer at the church is made the wall. It holds its own key, so it stays up when nobody is signed in on it, and it can do
--   one thing: ask what to show. Whoever is given IT, AI or media (0416, 0449), and the office, says what it shows, from anywhere.
CREATE TABLE IF NOT EXISTS public.church_walls (
  instance_id uuid PRIMARY KEY REFERENCES public.instances(id) ON DELETE CASCADE,
  showing     jsonb NOT NULL DEFAULT '{"kind": "welcome"}',
  version     bigint NOT NULL DEFAULT 1,
  put_by      uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  put_at      timestamptz NOT NULL DEFAULT now(),
  bell        text NOT NULL DEFAULT replace(gen_random_uuid()::text, '-', '')
);
COMMENT ON COLUMN public.church_walls.bell IS 'The name of the live channel that says only "ask again". What is on the wall never travels on it.';
CREATE TABLE IF NOT EXISTS public.church_wall_screens (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  name        text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  key_hash    bytea NOT NULL UNIQUE,
  made_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  made_at     timestamptz NOT NULL DEFAULT now(),
  seen_at     timestamptz,
  says        jsonb NOT NULL DEFAULT '{}'
);
CREATE INDEX IF NOT EXISTS church_wall_screens_instance_idx ON public.church_wall_screens (instance_id);
CREATE TABLE IF NOT EXISTS public.church_wall_pieces (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  name        text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  scene       jsonb NOT NULL,
  picture     text CHECK (picture ~ '^data:image/(jpeg|png|webp);base64,' AND char_length(picture) <= 6000000),
  made_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid(),
  made_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS church_wall_pieces_instance_idx ON public.church_wall_pieces (instance_id, made_at DESC);

CREATE OR REPLACE FUNCTION public.runs_the_wall(p_instance uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(church_area(p_instance, 'it') OR church_area(p_instance, 'ai') OR church_area(p_instance, 'media'), false)
$$;

/* What a wall may be told to show. A picture is one the church keeps here or one its own website posted; a video is a YouTube one. */
CREATE OR REPLACE FUNCTION public.wall_scene_ok(s jsonb) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT coalesce(jsonb_typeof(s) = 'object' AND char_length(s::text) <= 20000 AND CASE s ->> 'kind'
    WHEN 'welcome' THEN true WHEN 'black' THEN true
    WHEN 'words' THEN char_length(coalesce(s ->> 'title', '') || coalesce(s ->> 'body', '')) BETWEEN 1 AND 3000
    WHEN 'countdown' THEN (s ->> 'until') ~ '^\d{4}-\d\d-\d\dT\d\d:\d\d'
    WHEN 'word' THEN jsonb_typeof(s -> 'slide') = 'object'
    WHEN 'video' THEN (s ->> 'video') ~ '^[A-Za-z0-9_-]{11}$'
    WHEN 'picture' THEN (s ->> 'piece') ~ '^[0-9a-f-]{36}$' OR (s ->> 'src') ~ '^/api/church-site\?asset=[A-Za-z0-9%._-]+$'
    ELSE false END, false)
$$;

ALTER TABLE public.church_walls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_wall_screens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_wall_pieces ENABLE ROW LEVEL SECURITY;
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['church_walls', 'church_wall_screens', 'church_wall_pieces'] LOOP
    EXECUTE format('REVOKE ALL ON public.%I FROM anon, authenticated', t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_read', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (public.runs_the_wall(instance_id))', t || '_read', t);
  END LOOP;
END $$;
GRANT SELECT ON public.church_walls TO authenticated;
GRANT SELECT (id, instance_id, name, made_by, made_at, seen_at, says) ON public.church_wall_screens TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.church_wall_pieces TO authenticated;
DROP POLICY IF EXISTS church_wall_pieces_add ON public.church_wall_pieces;
CREATE POLICY church_wall_pieces_add ON public.church_wall_pieces FOR INSERT TO authenticated
  WITH CHECK (public.runs_the_wall(instance_id) AND made_by = auth.uid() AND (public.wall_scene_ok(scene) OR (scene ->> 'kind' = 'picture' AND picture IS NOT NULL)));
DROP POLICY IF EXISTS church_wall_pieces_remove ON public.church_wall_pieces;
CREATE POLICY church_wall_pieces_remove ON public.church_wall_pieces FOR DELETE TO authenticated USING (public.runs_the_wall(instance_id));

/* Put something on the wall. */
CREATE OR REPLACE FUNCTION public.wall_put(p_instance uuid, p_scene jsonb) RETURNS bigint
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE v bigint;
BEGIN
  IF NOT runs_the_wall(p_instance) THEN RAISE EXCEPTION 'only IT, AI, media and the office run the wall' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF NOT wall_scene_ok(p_scene) OR (p_scene ? 'piece' AND NOT EXISTS (SELECT 1 FROM church_wall_pieces x WHERE x.id = (p_scene ->> 'piece')::uuid AND x.instance_id = p_instance)) THEN
    RAISE EXCEPTION 'the wall can not show that' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO church_walls AS w (instance_id, showing, put_by) VALUES (p_instance, p_scene, auth.uid())
    ON CONFLICT (instance_id) DO UPDATE SET showing = EXCLUDED.showing, version = w.version + 1, put_by = EXCLUDED.put_by, put_at = now()
    RETURNING version INTO v;
  RETURN v;
END $$;

/* Make this computer the wall. The key is told once, to it alone; the church keeps only its print. */
CREATE OR REPLACE FUNCTION public.wall_connect(p_instance uuid, p_name text) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE k text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''); s uuid;
BEGIN
  IF NOT runs_the_wall(p_instance) THEN RAISE EXCEPTION 'only IT, AI, media and the office connect a screen' USING ERRCODE = 'insufficient_privilege'; END IF;
  INSERT INTO church_walls (instance_id) VALUES (p_instance) ON CONFLICT DO NOTHING;
  INSERT INTO church_wall_screens (instance_id, name, key_hash, made_by) VALUES (p_instance, left(coalesce(nullif(btrim(p_name), ''), 'The wall'), 80), sha256(convert_to(k, 'UTF8')), auth.uid()) RETURNING id INTO s;
  INSERT INTO audit_log (instance_id, user_id, action, entity_type, entity_id, note) VALUES (p_instance, auth.uid(), 'create', 'wall-screen', s, 'wall_connect');
  RETURN k;
END $$;
CREATE OR REPLACE FUNCTION public.wall_disconnect(p_screen uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE i uuid;
BEGIN
  SELECT instance_id INTO i FROM church_wall_screens WHERE id = p_screen;
  IF i IS NULL OR NOT runs_the_wall(i) THEN RAISE EXCEPTION 'only IT, AI, media and the office take a screen off' USING ERRCODE = 'insufficient_privilege'; END IF;
  DELETE FROM church_wall_screens WHERE id = p_screen;
  INSERT INTO audit_log (instance_id, user_id, action, entity_type, entity_id, note) VALUES (i, auth.uid(), 'delete', 'wall-screen', p_screen, 'wall_disconnect');
END $$;

/* The wall asks what to show, and says how it is doing. Nothing comes back to a key the church does not know. */
CREATE OR REPLACE FUNCTION public.wall_asks(p_key text, p_says jsonb DEFAULT '{}') RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE s record; told jsonb := CASE WHEN jsonb_typeof(p_says) = 'object' AND char_length(p_says::text) <= 1000 THEN p_says ELSE '{}' END;
BEGIN
  SELECT x.id, x.instance_id, x.seen_at, x.says INTO s FROM church_wall_screens x WHERE x.key_hash = sha256(convert_to(coalesce(p_key, ''), 'UTF8'));
  IF s.id IS NULL THEN RETURN NULL; END IF;
  IF s.seen_at IS NULL OR s.seen_at < now() - interval '4 seconds' OR s.says IS DISTINCT FROM told THEN
    UPDATE church_wall_screens SET seen_at = now(), says = told WHERE id = s.id; END IF;
  RETURN (SELECT jsonb_build_object('version', w.version, 'showing', w.showing, 'bell', w.bell, 'at', now()) FROM church_walls w WHERE w.instance_id = s.instance_id);
END $$;
/* The one picture it is told to show, or any other of the church's wall pieces. */
CREATE OR REPLACE FUNCTION public.wall_picture(p_key text, p_piece uuid) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p.picture FROM church_wall_pieces p JOIN church_wall_screens x ON x.instance_id = p.instance_id
   WHERE p.id = p_piece AND x.key_hash = sha256(convert_to(coalesce(p_key, ''), 'UTF8')) LIMIT 1
$$;
/* What the person at the controls sees: what is up, who put it there, and which screens are listening. */
CREATE OR REPLACE FUNCTION public.wall_now(p_instance uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  SELECT CASE WHEN runs_the_wall(p_instance) THEN jsonb_build_object(
    'at', now(), 'showing', coalesce(w.showing, '{"kind": "welcome"}'), 'version', coalesce(w.version, 0), 'bell', w.bell, 'put_at', w.put_at,
    'put_by', CASE WHEN w.put_by IS NOT NULL THEN coalesce(name_they_gave(w.put_by), 'Somebody') END,
    'screens', coalesce((SELECT jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'seen_at', x.seen_at, 'says', x.says) ORDER BY x.seen_at DESC NULLS LAST) FROM church_wall_screens x WHERE x.instance_id = p_instance), '[]')) END
    FROM (SELECT 1) one LEFT JOIN church_walls w ON w.instance_id = p_instance
$$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['runs_the_wall(uuid)', 'wall_scene_ok(jsonb)', 'wall_put(uuid, jsonb)', 'wall_connect(uuid, text)', 'wall_disconnect(uuid)', 'wall_now(uuid)', 'wall_asks(text, jsonb)', 'wall_picture(text, uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
-- The wall has a key and no sign-in.
GRANT EXECUTE ON FUNCTION public.wall_asks(text, jsonb), public.wall_picture(text, uuid) TO anon;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
