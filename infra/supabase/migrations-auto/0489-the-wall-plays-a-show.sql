-- 0489: The wall plays a show: the church's own video files, and many pictures and videos in order inside one part of the service (DR-2636).
-- Darrell 2027-01-01, after a New Year's Eve run from PowerPoint on an old iMac: "push play and go through and go next as we see fit... anything from videos to images in a sequence".
BEGIN;
-- A video file is kept in pieces small enough to send from a phone. Its first picture is the wall piece's own picture (0451).
CREATE TABLE IF NOT EXISTS public.church_wall_films (
  piece_id    uuid PRIMARY KEY REFERENCES public.church_wall_pieces(id) ON DELETE CASCADE,
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  kind        text NOT NULL CHECK (kind IN ('video/mp4', 'video/webm')),
  bytes       bigint NOT NULL CHECK (bytes BETWEEN 1 AND 524288000),
  parts       integer NOT NULL CHECK (parts BETWEEN 1 AND 600),
  ready       boolean NOT NULL DEFAULT false,
  made_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS church_wall_films_instance_idx ON public.church_wall_films (instance_id);
CREATE TABLE IF NOT EXISTS public.church_wall_film_parts (
  piece_id uuid NOT NULL REFERENCES public.church_wall_films(piece_id) ON DELETE CASCADE,
  n        integer NOT NULL CHECK (n BETWEEN 0 AND 599),
  body     bytea NOT NULL CHECK (octet_length(body) BETWEEN 1 AND 1048576),
  PRIMARY KEY (piece_id, n)
);
ALTER TABLE public.church_wall_film_parts ALTER COLUMN body SET STORAGE EXTERNAL; -- a video is already as small as it gets
ALTER TABLE public.church_wall_films ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_wall_film_parts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.church_wall_films, public.church_wall_film_parts FROM PUBLIC, anon, authenticated;

/* Begin one. A video somebody started and never finished is let go after a day. A church keeps 8 GB at most. */
CREATE OR REPLACE FUNCTION public.wall_film_begins(p_instance uuid, p_name text, p_kind text, p_bytes bigint, p_parts integer, p_picture text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE made uuid;
BEGIN
  IF NOT runs_the_wall(p_instance) THEN RAISE EXCEPTION 'only IT, AI, media and the office run the wall' USING ERRCODE = 'insufficient_privilege'; END IF;
  DELETE FROM church_wall_pieces p USING church_wall_films f WHERE f.piece_id = p.id AND f.instance_id = p_instance AND NOT f.ready AND f.made_at < now() - interval '1 day';
  IF (SELECT coalesce(sum(bytes), 0) FROM church_wall_films WHERE instance_id = p_instance) + p_bytes > 8589934592 THEN RAISE EXCEPTION 'no room' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO church_wall_pieces (instance_id, name, scene, picture) VALUES (p_instance, left(p_name, 120), '{"kind": "film"}', p_picture) RETURNING id INTO made;
  INSERT INTO church_wall_films (piece_id, instance_id, kind, bytes, parts) VALUES (made, p_instance, p_kind, p_bytes, p_parts);
  RETURN made;
END $$;
/* One piece of it. Sent twice is the same piece. Only whoever began it, and only until it is whole. */
CREATE OR REPLACE FUNCTION public.wall_film_part(p_piece uuid, p_n integer, p_body text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM church_wall_films f JOIN church_wall_pieces p ON p.id = f.piece_id WHERE f.piece_id = p_piece AND NOT f.ready AND p_n < f.parts AND p.made_by = auth.uid() AND runs_the_wall(f.instance_id)) THEN
    RAISE EXCEPTION 'that video is not being added by you' USING ERRCODE = 'insufficient_privilege'; END IF;
  INSERT INTO church_wall_film_parts (piece_id, n, body) VALUES (p_piece, p_n, decode(p_body, 'base64')) ON CONFLICT (piece_id, n) DO UPDATE SET body = EXCLUDED.body;
END $$;
/* Whole when every piece is here and together they are the size it said. */
CREATE OR REPLACE FUNCTION public.wall_film_ends(p_piece uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE f church_wall_films; n bigint; size_ bigint;
BEGIN
  SELECT * INTO f FROM church_wall_films WHERE piece_id = p_piece FOR UPDATE;
  IF f.piece_id IS NULL OR NOT runs_the_wall(f.instance_id) THEN RAISE EXCEPTION 'that video is not being added by you' USING ERRCODE = 'insufficient_privilege'; END IF;
  SELECT count(*), coalesce(sum(octet_length(body)), 0) INTO n, size_ FROM church_wall_film_parts WHERE piece_id = p_piece;
  IF n <> f.parts OR size_ <> f.bytes THEN RETURN false; END IF;
  UPDATE church_wall_films SET ready = true WHERE piece_id = p_piece;
  RETURN true;
END $$;
/* Read back a piece at a time: by the wall with its key, or by whoever runs it. p_n NULL: how big it is and in how many pieces. */
CREATE OR REPLACE FUNCTION public.wall_film(p_key text, p_piece uuid, p_n integer DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE f church_wall_films;
BEGIN
  SELECT * INTO f FROM church_wall_films WHERE piece_id = p_piece AND ready;
  IF f.piece_id IS NULL THEN RETURN NULL; END IF;
  IF NOT EXISTS (SELECT 1 FROM church_wall_screens x WHERE x.instance_id = f.instance_id AND x.key_hash = sha256(convert_to(coalesce(p_key, ''), 'UTF8')))
     AND (auth.uid() IS NULL OR NOT runs_the_wall(f.instance_id)) THEN RETURN NULL; END IF;
  IF p_n IS NULL THEN RETURN jsonb_build_object('kind', f.kind, 'bytes', f.bytes, 'parts', f.parts); END IF;
  RETURN (SELECT jsonb_build_object('body', translate(encode(body, 'base64'), E'\n', '')) FROM church_wall_film_parts WHERE piece_id = p_piece AND n = p_n);
END $$;
DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['wall_film_begins(uuid, text, text, bigint, integer, text)', 'wall_film_part(uuid, integer, text)', 'wall_film_ends(uuid)', 'wall_film(text, uuid, integer)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
GRANT EXECUTE ON FUNCTION public.wall_film(text, uuid, integer) TO anon; -- the wall has a key and no sign-in

-- A video file may go up, starts when its part does, and the pieces of a show take their time from the part they are in.
DO $$
DECLARE src text; is_now text;
BEGIN
  src := pg_get_functiondef('public.wall_scene_ok(jsonb)'::regprocedure);
  IF position('''film''' IN src) = 0 THEN
    is_now := replace(src, 'WHEN ''picture'' THEN', 'WHEN ''film'' THEN (s ->> ''piece'') ~ ''^[0-9a-f-]{36}$''
    WHEN ''picture'' THEN');
    IF is_now = src THEN RAISE EXCEPTION '0489: wall_scene_ok is not the one this knows'; END IF;
    EXECUTE is_now;
  END IF;
  src := pg_get_functiondef('public.wall_part_up(uuid,uuid,text,uuid,timestamptz)'::regprocedure);
  IF position('''film''' IN src) = 0 THEN
    is_now := replace(src, 's ->> ''kind'' = ''video''', 's ->> ''kind'' IN (''video'', ''film'')');
    IF is_now = src THEN RAISE EXCEPTION '0489: wall_part_up is not the one this knows'; END IF;
    EXECUTE is_now;
  END IF;
  src := pg_get_functiondef('public.wall_put(uuid,jsonb)'::regprocedure); -- pausing the video that is up is not putting something else up
  IF position('''film''' IN src) = 0 THEN
    is_now := replace(src, 'p_scene ->> ''kind'' <> ''video''', 'NOT (p_scene ->> ''kind'' = ''video'' OR (p_scene ->> ''kind'' = ''film'' AND (p_scene ->> ''piece'') = (w.showing ->> ''piece'')))');
    IF is_now = src THEN RAISE EXCEPTION '0489: wall_put is not the one this knows'; END IF;
    EXECUTE is_now;
  END IF;
  src := pg_get_functiondef('public.wall_due(uuid)'::regprocedure);
  IF position('''of''' IN src) = 0 THEN
    is_now := replace(src, 'sum((e.v ->> ''minutes'')::numeric) OVER', 'sum(CASE WHEN e.v ? ''of'' THEN 0 ELSE (e.v ->> ''minutes'')::numeric END) OVER');
    IF is_now = src THEN RAISE EXCEPTION '0489: wall_due is not the one this knows'; END IF;
    EXECUTE is_now;
  END IF;
END $$;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
COMMIT;
NOTIFY pgrst, 'reload schema';
