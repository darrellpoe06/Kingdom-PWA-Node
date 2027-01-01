-- 0495: The harvest comes from our own words (DR-2650).
-- Darrell 2027-01-01: "We have all of the videos, we have everything... create some workflow that has nothing to do with anybody else... inside of our own space."
-- Each service's words are read once, by the house itself, and what was found is kept with the second it was said. Nothing outside is asked.
BEGIN;
CREATE TABLE IF NOT EXISTS public.service_moments (
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  video_id    text NOT NULL,
  rules       integer NOT NULL, -- which rules read it; better rules read it again
  timed       boolean NOT NULL DEFAULT false,
  words_at    timestamptz NOT NULL, -- the words it was read from, so new words are read again
  moments     jsonb NOT NULL CHECK (jsonb_typeof(moments) = 'array'), -- [{k, at, w, ref?, to?, n?}]
  read_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (instance_id, video_id)
);
ALTER TABLE public.service_moments ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.service_moments FROM anon, authenticated;
DROP POLICY IF EXISTS service_moments_read ON public.service_moments;
CREATE POLICY service_moments_read ON public.service_moments FOR SELECT TO authenticated USING (user_in_choir(instance_id)); -- whoever may read the words
GRANT SELECT ON public.service_moments TO authenticated; -- written only by the house, below
CREATE INDEX IF NOT EXISTS video_transcripts_words_idx ON public.video_transcripts USING gin (to_tsvector('english', text));

/* What the house has not read yet, newest service first: never read, read by older rules, or its words have changed since. */
CREATE OR REPLACE FUNCTION public.service_harvest_owed(p_rules integer, p_limit integer DEFAULT 10) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(to_jsonb(o)), '[]') FROM (
    SELECT t.instance_id, t.video_id, t.text, t.segments, coalesce(t.fetched_at, t.updated_at, t.created_at) AS words_at, s.title, s.service_date, s.service_type,
           (SELECT count(*) FROM choir_songs c WHERE c.instance_id = t.instance_id AND (c.source_video_id = t.video_id OR (c.source_video_id IS NULL AND c.service_date = s.service_date))) AS songs
      FROM video_transcripts t JOIN LATERAL (SELECT * FROM choir_sermons x WHERE x.instance_id = t.instance_id AND x.video_id = t.video_id LIMIT 1) s ON true
      LEFT JOIN service_moments m ON m.instance_id = t.instance_id AND m.video_id = t.video_id
     WHERE length(btrim(t.text)) >= 200 AND (m.video_id IS NULL OR m.rules < p_rules OR m.words_at < coalesce(t.fetched_at, t.updated_at, t.created_at))
     ORDER BY s.service_date DESC NULLS LAST, t.video_id LIMIT least(greatest(p_limit, 1), 50)) o
$$;
/* Keep what was found. Whatever a person marked by hand on the ledger stays as they marked it. */
CREATE OR REPLACE FUNCTION public.service_harvest_keep(p_rows jsonb) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r jsonb; n integer := 0;
BEGIN
  FOR r IN SELECT v FROM jsonb_array_elements(p_rows) v LOOP
    INSERT INTO service_moments (instance_id, video_id, rules, timed, words_at, moments, read_at)
      VALUES ((r ->> 'instance_id')::uuid, r ->> 'video_id', (r ->> 'rules')::int, coalesce((r ->> 'timed')::boolean, false), (r ->> 'words_at')::timestamptz, r -> 'moments', now())
      ON CONFLICT (instance_id, video_id) DO UPDATE SET rules = excluded.rules, timed = excluded.timed, words_at = excluded.words_at, moments = excluded.moments, read_at = now();
    INSERT INTO video_harvests AS h (instance_id, video_id, service_date, service_type, title, harvests)
      VALUES ((r ->> 'instance_id')::uuid, r ->> 'video_id', (r ->> 'service_date')::date, r ->> 'service_type', r ->> 'title', r -> 'harvests')
      ON CONFLICT (instance_id, video_id) DO UPDATE SET harvests = h.harvests || excluded.harvests
        || coalesce((SELECT jsonb_object_agg(k.key, k.value) FROM jsonb_each(h.harvests) k WHERE k.value ->> 'harvested_by' IS NOT NULL), '{}');
    n := n + 1;
  END LOOP;
  RETURN n;
END $$;

/* The whole ledger in one light read: no transcript crosses to a phone to be counted. Whoever asks sees what they may see. */
CREATE OR REPLACE FUNCTION public.service_harvest_board(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'rows', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', h.id, 'video_id', h.video_id, 'source_kind', h.source_kind, 'service_date', h.service_date, 'service_type', h.service_type, 'title', h.title,
               'harvests', (SELECT coalesce(jsonb_object_agg(k.key, k.value - 'points' - 'refs'), '{}') FROM jsonb_each(h.harvests) k))), '[]') FROM video_harvests h WHERE h.instance_id = p_instance),
    'words', (SELECT coalesce(jsonb_agg(jsonb_build_object('v', t.video_id, 'has', length(btrim(t.text)) >= 200, 'timed', t.segments IS NOT NULL, 'read', m.video_id IS NOT NULL)), '[]')
                FROM video_transcripts t LEFT JOIN service_moments m ON m.instance_id = t.instance_id AND m.video_id = t.video_id WHERE t.instance_id = p_instance))
$$;

/* Where was it said? Any words, in every service we have, with the second to play from. */
CREATE OR REPLACE FUNCTION public.service_words_find(p_instance uuid, p_words text, p_limit integer DEFAULT 20) RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  WITH q AS (SELECT websearch_to_tsquery('english', left(coalesce(p_words, ''), 200)) AS q),
  best AS (SELECT t.video_id, t.text, t.segments, ts_rank_cd(to_tsvector('english', t.text), q.q) AS r, s.title, s.service_date FROM q, video_transcripts t
             JOIN LATERAL (SELECT x.title, x.service_date FROM choir_sermons x WHERE x.instance_id = t.instance_id AND x.video_id = t.video_id LIMIT 1) s ON true
            WHERE t.instance_id = p_instance AND numnode(q.q) > 0 AND to_tsvector('english', t.text) @@ q.q ORDER BY r DESC, s.service_date DESC NULLS LAST LIMIT least(greatest(p_limit, 1), 40)),
  line AS (SELECT b.video_id, (e.v ->> 0)::numeric AS at, e.i, concat_ws(' ', e.v ->> 1, lead(e.v ->> 1) OVER w, lead(e.v ->> 1, 2) OVER w, lead(e.v ->> 1, 3) OVER w) AS w
             FROM best b CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(b.segments) = 'array' THEN b.segments ELSE '[]' END) WITH ORDINALITY e(v, i) WINDOW w AS (PARTITION BY b.video_id ORDER BY e.i)),
  hit AS (SELECT l.*, to_tsvector('english', l.w) @@ q.q AS yes, ts_rank_cd(to_tsvector('english', l.w), q.q) AS r FROM q, line l),
  -- Four lines are looked at together; the last place they still say it is where it begins.
  spot AS (SELECT h.*, row_number() OVER (PARTITION BY h.video_id ORDER BY h.r DESC, h.at) AS n FROM (SELECT x.*, coalesce(lead(x.yes) OVER (PARTITION BY x.video_id ORDER BY x.i), false) AS still FROM hit x) h WHERE h.yes AND NOT h.still)
  SELECT coalesce(jsonb_agg(jsonb_build_object('video_id', b.video_id, 'title', b.title, 'service_date', b.service_date,
           'spots', coalesce((SELECT jsonb_agg(jsonb_build_object('at', floor(s.at), 'w', s.w) ORDER BY s.at) FROM spot s WHERE s.video_id = b.video_id AND s.n <= 3), '[]'),
           'near', CASE WHEN NOT EXISTS (SELECT 1 FROM spot s WHERE s.video_id = b.video_id) THEN (SELECT ts_headline('english', b.text, q.q, 'MaxFragments=1,MaxWords=30,MinWords=12,StartSel="",StopSel=""') FROM q) END)
         ORDER BY b.r DESC, b.service_date DESC NULLS LAST), '[]') FROM best b
$$;
REVOKE ALL ON FUNCTION public.service_harvest_owed(integer, integer), public.service_harvest_keep(jsonb), public.service_harvest_board(uuid), public.service_words_find(uuid, text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.service_harvest_owed(integer, integer), public.service_harvest_keep(jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION public.service_harvest_board(uuid), public.service_words_find(uuid, text, integer) TO authenticated;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
COMMIT;
NOTIFY pgrst, 'reload schema';
