-- =============================================================================
-- 0469 -- the people pick the movie (DR-2589)
-- =============================================================================
-- Darrell, 2026-12-31: "A place where people can do a survey and say, this is the movie we want
-- to show... the highest ranking movie or the different type of movies... obviously all Christian
-- movies."
--   1. church_movie_picks: a movie or a series, and its type. Somebody asks for one; whoever runs
--      movie night puts it up or not, so nothing is on the list the church has not looked at.
--   2. church_movie_votes: one phone, one vote for each movie, and it can be taken back. No name.
--   3. Anybody reads the list and its counts. Nobody reads who voted.
-- IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
CREATE TABLE IF NOT EXISTS public.church_movie_picks (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  title       text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 120),
  about       text NOT NULL DEFAULT '' CHECK (char_length(about) <= 400),
  kind        text NOT NULL DEFAULT 'story' CHECK (kind IN ('bible', 'true', 'family', 'kids', 'story', 'music', 'teaching')),
  series      boolean NOT NULL DEFAULT false,
  status      text NOT NULL DEFAULT 'asked' CHECK (status IN ('asked', 'up', 'shown', 'no')),
  asked_at    timestamptz NOT NULL DEFAULT now(),
  looked_by   uuid REFERENCES auth.users(id) ON DELETE SET NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS church_movie_picks_once ON public.church_movie_picks (instance_id, lower(btrim(title)));
CREATE TABLE IF NOT EXISTS public.church_movie_votes (
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  pick_id     uuid NOT NULL REFERENCES public.church_movie_picks(id) ON DELETE CASCADE,
  voter       text NOT NULL, -- a scramble of the phone's own random mark; the mark itself is never kept
  at          timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (pick_id, voter)
);
CREATE INDEX IF NOT EXISTS church_movie_votes_idx ON public.church_movie_votes (instance_id, at);
ALTER TABLE public.church_movie_picks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_movie_votes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.church_movie_picks, public.church_movie_votes FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.church_movie_picks TO authenticated;
DROP POLICY IF EXISTS church_movie_picks_run ON public.church_movie_picks;
CREATE POLICY church_movie_picks_run ON public.church_movie_picks TO authenticated USING (church_area(instance_id, 'events')) WITH CHECK (church_area(instance_id, 'events'));
-- church_movie_votes has no policy: nobody reads a vote, only the counts below.

/* A phone's mark, scrambled. Too short a mark is none. */
CREATE OR REPLACE FUNCTION public.movie_voter(p_mark text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT CASE WHEN char_length(coalesce(p_mark, '')) BETWEEN 16 AND 80 THEN encode(sha256(convert_to('movie-vote:' || p_mark, 'UTF8')), 'hex') END;
$$;
/* The list, the most wanted first, and which this phone voted for. */
CREATE OR REPLACE FUNCTION public.movie_picks_list(p_mark text DEFAULT NULL) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'title', x.title, 'about', x.about, 'kind', x.kind, 'series', x.series, 'votes', x.votes, 'mine', x.mine) ORDER BY x.votes DESC, lower(x.title)), '[]')
    FROM (SELECT p.*, (SELECT count(*) FROM church_movie_votes v WHERE v.pick_id = p.id) AS votes,
                 EXISTS (SELECT 1 FROM church_movie_votes v WHERE v.pick_id = p.id AND v.voter = movie_voter(p_mark)) AS mine
            FROM church_movie_picks p JOIN instances i ON i.id = p.instance_id AND i.slug = 'colg' AND i.instance_type = 'church' WHERE p.status = 'up') x;
$$;
/* Vote, or take it back. */
CREATE OR REPLACE FUNCTION public.movie_vote(p_pick uuid, p_mark text, p_on boolean) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p church_movie_picks; who text := movie_voter(p_mark);
BEGIN
  SELECT x.* INTO p FROM church_movie_picks x JOIN instances i ON i.id = x.instance_id WHERE x.id = p_pick AND x.status = 'up' AND i.slug = 'colg' AND i.instance_type = 'church';
  IF p.id IS NULL THEN RETURN jsonb_build_object('ok', false, 'why', 'closed'); END IF;
  IF who IS NULL THEN RETURN jsonb_build_object('ok', false, 'why', 'mark'); END IF;
  IF p_on THEN
    -- One tool making up phones cannot run the count away: this many new votes in ten minutes, and it rests.
    IF (SELECT count(*) FROM church_movie_votes v WHERE v.instance_id = p.instance_id AND v.at > now() - interval '10 minutes') >= 600 THEN RETURN jsonb_build_object('ok', false, 'why', 'rest'); END IF;
    INSERT INTO church_movie_votes (instance_id, pick_id, voter) VALUES (p.instance_id, p.id, who) ON CONFLICT DO NOTHING;
  ELSE
    DELETE FROM church_movie_votes WHERE pick_id = p.id AND voter = who;
  END IF;
  RETURN jsonb_build_object('ok', true, 'votes', (SELECT count(*) FROM church_movie_votes v WHERE v.pick_id = p.id));
END $$;
/* Ask for a movie. It waits for the church to look at it. One already on the list is said, and one already asked is thanked. */
CREATE OR REPLACE FUNCTION public.movie_ask_for(p_title text, p_kind text, p_series boolean DEFAULT false) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE i uuid; had church_movie_picks;
BEGIN
  SELECT id INTO i FROM instances WHERE slug = 'colg' AND instance_type = 'church';
  IF i IS NULL THEN RETURN jsonb_build_object('ok', false, 'why', 'closed'); END IF;
  IF coalesce(btrim(p_title), '') = '' OR char_length(btrim(p_title)) > 120 OR p_title ~* '(https?:|www\.|@)' THEN RETURN jsonb_build_object('ok', false, 'why', 'title'); END IF;
  SELECT * INTO had FROM church_movie_picks WHERE instance_id = i AND lower(btrim(title)) = lower(btrim(p_title));
  IF had.status = 'up' THEN RETURN jsonb_build_object('ok', true, 'state', 'up'); END IF;
  IF had.id IS NOT NULL THEN RETURN jsonb_build_object('ok', true, 'state', 'asked'); END IF;
  IF (SELECT count(*) FROM church_movie_picks WHERE instance_id = i AND status = 'asked') >= 200 THEN RETURN jsonb_build_object('ok', false, 'why', 'rest'); END IF;
  INSERT INTO church_movie_picks (instance_id, title, kind, series) VALUES (i, btrim(p_title), CASE WHEN p_kind IN ('bible', 'true', 'family', 'kids', 'story', 'music', 'teaching') THEN p_kind ELSE 'story' END, coalesce(p_series, false)) ON CONFLICT DO NOTHING;
  RETURN jsonb_build_object('ok', true, 'state', 'asked');
END $$;
DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['movie_voter(text)', 'movie_picks_list(text)', 'movie_vote(uuid, text, boolean)', 'movie_ask_for(text, text, boolean)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
  END LOOP;
END $$;
GRANT EXECUTE ON FUNCTION public.movie_picks_list(text), public.movie_vote(uuid, text, boolean), public.movie_ask_for(text, text, boolean) TO anon, authenticated;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
COMMIT;
