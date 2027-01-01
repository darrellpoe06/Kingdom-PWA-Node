-- 0501: a speaker's own videos and sound go with the lesson, from any phone (DR-2660). The wall show has kept its own since 0489.
--   Darrell, 2027-01-01: "why am I only able to do the certain type of files as opposed to all types of files, especially if we're trying
--   to maybe even upload videos?" Kept in pieces a phone can send. Who may play one is who may read the lesson (0457).
CREATE TABLE IF NOT EXISTS public.speaker_plan_films (
  id       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id  uuid NOT NULL REFERENCES public.speaker_plans(id) ON DELETE CASCADE,
  name     text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  kind     text NOT NULL CHECK (kind IN ('video/mp4', 'video/webm', 'audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/ogg', 'audio/webm')),
  bytes    bigint NOT NULL CHECK (bytes BETWEEN 1 AND 524288000),
  parts    integer NOT NULL CHECK (parts BETWEEN 1 AND 600),
  seconds  numeric NOT NULL DEFAULT 0,
  picture  text NOT NULL DEFAULT '' CHECK (char_length(picture) <= 420000 AND (picture = '' OR picture LIKE 'data:image/%')),
  ready    boolean NOT NULL DEFAULT false,
  made_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS speaker_plan_films_plan ON public.speaker_plan_films (plan_id);
CREATE TABLE IF NOT EXISTS public.speaker_plan_film_parts (
  film_id uuid NOT NULL REFERENCES public.speaker_plan_films(id) ON DELETE CASCADE,
  n       integer NOT NULL CHECK (n BETWEEN 0 AND 599),
  body    bytea NOT NULL CHECK (octet_length(body) BETWEEN 1 AND 1048576),
  PRIMARY KEY (film_id, n)
);
ALTER TABLE public.speaker_plan_film_parts ALTER COLUMN body SET STORAGE EXTERNAL;
ALTER TABLE public.speaker_plan_films ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.speaker_plan_film_parts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.speaker_plan_films, public.speaker_plan_film_parts FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.speaker_film_begins(p_plan uuid, p_name text, p_kind text, p_bytes bigint, p_parts integer, p_seconds numeric, p_picture text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE made uuid; c uuid;
BEGIN
  SELECT instance_id INTO c FROM speaker_plans WHERE id = p_plan AND owner = auth.uid();
  IF c IS NULL THEN RAISE EXCEPTION 'that lesson is not yours to change' USING ERRCODE = 'insufficient_privilege'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('speaker_films:' || auth.uid()::text));
  DELETE FROM speaker_plan_films f USING speaker_plans p WHERE p.id = f.plan_id AND p.owner = auth.uid() AND NOT f.ready AND f.made_at < now() - interval '1 day';
  IF (SELECT count(*) FROM speaker_plan_films WHERE plan_id = p_plan) >= 20
     OR (SELECT coalesce(sum(f.bytes), 0) FROM speaker_plan_films f JOIN speaker_plans p ON p.id = f.plan_id WHERE p.owner = auth.uid()) + p_bytes > 2147483648
     OR (SELECT coalesce(sum(f.bytes), 0) FROM speaker_plan_films f JOIN speaker_plans p ON p.id = f.plan_id WHERE p.instance_id = c) + p_bytes > 8589934592
    THEN RAISE EXCEPTION 'no room' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO speaker_plan_films (plan_id, name, kind, bytes, parts, seconds, picture) VALUES (p_plan, left(p_name, 120), p_kind, p_bytes, p_parts, coalesce(p_seconds, 0), coalesce(p_picture, '')) RETURNING id INTO made;
  RETURN made;
END $$;
CREATE OR REPLACE FUNCTION public.speaker_film_part(p_film uuid, p_n integer, p_body text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM speaker_plan_films f JOIN speaker_plans p ON p.id = f.plan_id WHERE f.id = p_film AND NOT f.ready AND p_n < f.parts AND p.owner = auth.uid()) THEN
    RAISE EXCEPTION 'that file is not being added by you' USING ERRCODE = 'insufficient_privilege'; END IF;
  INSERT INTO speaker_plan_film_parts (film_id, n, body) VALUES (p_film, p_n, decode(p_body, 'base64')) ON CONFLICT (film_id, n) DO UPDATE SET body = EXCLUDED.body;
END $$;
/* Whole when every piece is here and together they are the size it said. */
CREATE OR REPLACE FUNCTION public.speaker_film_ends(p_film uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE f speaker_plan_films; n bigint; size_ bigint;
BEGIN
  SELECT x.* INTO f FROM speaker_plan_films x JOIN speaker_plans p ON p.id = x.plan_id WHERE x.id = p_film AND p.owner = auth.uid() FOR UPDATE OF x;
  IF f.id IS NULL THEN RAISE EXCEPTION 'that file is not being added by you' USING ERRCODE = 'insufficient_privilege'; END IF;
  SELECT count(*), coalesce(sum(octet_length(body)), 0) INTO n, size_ FROM speaker_plan_film_parts WHERE film_id = p_film;
  IF n <> f.parts OR size_ <> f.bytes THEN RETURN false; END IF;
  UPDATE speaker_plan_films SET ready = true WHERE id = p_film;
  RETURN true;
END $$;
/* p_n NULL: what it is and in how many pieces. */
CREATE OR REPLACE FUNCTION public.speaker_film(p_film uuid, p_n integer DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE f speaker_plan_films;
BEGIN
  SELECT x.* INTO f FROM speaker_plan_films x JOIN speaker_plans p ON p.id = x.plan_id
   WHERE x.id = p_film AND x.ready AND (p.owner = auth.uid() OR (p.sent_at IS NOT NULL AND public.runs_the_wall(p.instance_id)));
  IF f.id IS NULL THEN RETURN NULL; END IF;
  IF p_n IS NULL THEN RETURN jsonb_build_object('kind', f.kind, 'bytes', f.bytes, 'parts', f.parts); END IF;
  RETURN (SELECT jsonb_build_object('body', translate(encode(body, 'base64'), E'\n', '')) FROM speaker_plan_film_parts WHERE film_id = p_film AND n = p_n);
END $$;
CREATE OR REPLACE FUNCTION public.speaker_film_away(p_film uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  DELETE FROM speaker_plan_films f USING speaker_plans p WHERE p.id = f.plan_id AND f.id = p_film AND p.owner = auth.uid();
  RETURN FOUND;
END $$;
DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['speaker_film_begins(uuid, text, text, bigint, integer, numeric, text)', 'speaker_film_part(uuid, integer, text)', 'speaker_film_ends(uuid)', 'speaker_film(uuid, integer)', 'speaker_film_away(uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
-- A list of lessons says what each one has; the files themselves are fetched when it is opened.
CREATE OR REPLACE FUNCTION public.speaker_plan_json(p public.speaker_plans) RETURNS jsonb LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT jsonb_build_object('id', p.id, 'title', p.title, 'speaker', p.speaker, 'day', p.for_day, 'words', p.words, 'sent', p.sent_at, 'changed', p.changed_at,
    'every', p.every_word, 'has', (SELECT count(*) FROM speaker_plan_pictures x WHERE x.plan_id = p.id),
    'films', coalesce((SELECT jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name, 'sound', f.kind LIKE 'audio/%', 'seconds', f.seconds) ORDER BY f.made_at, f.id) FROM speaker_plan_films f WHERE f.plan_id = p.id AND f.ready), '[]'))
$$;
REVOKE ALL ON FUNCTION public.speaker_plan_json(public.speaker_plans) FROM PUBLIC, anon, authenticated;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
