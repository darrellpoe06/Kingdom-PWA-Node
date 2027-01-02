-- 0510: a lesson request carries the whole of what was sent, not its first 60,000 letters (DR-2684).
--   New ones are filed whole by research-create.js. The ones still waiting are given the rest of their words from the answer we kept.
--   Published ones are left alone: their sources are already kept whole in lesson_sources. A phone's own list stays as light as it was.
CREATE OR REPLACE FUNCTION public.the_rest_of_it(p_cut text, p_whole text) RETURNS text LANGUAGE plpgsql IMMUTABLE SET search_path = public AS $$
DECLARE kept text := rtrim(split_part(p_cut, '(The research ran longer than one request carries', 1), E' \n'); at_ int := position(right(kept, 200) IN p_whole);
BEGIN
  IF p_whole IS NULL OR position('(The research ran longer than one request carries' IN p_cut) = 0 THEN RETURN p_cut; END IF;
  RETURN kept || CASE WHEN at_ > 0 THEN substr(p_whole, at_ + 200) ELSE E'\n\nTHE WHOLE OF IT:\n' || p_whole END;
END $$;
REVOKE ALL ON FUNCTION public.the_rest_of_it(text, text) FROM PUBLIC, anon, authenticated;

UPDATE agent_inbox a SET body = the_rest_of_it(a.body, w.words)
  FROM (SELECT DISTINCT ON (about_row) about_row, words FROM lesson_sources WHERE kind = 'answer' ORDER BY about_row, length(words) DESC) w
 WHERE a.tags ? 'lesson' AND NOT a.tags ?| ARRAY['lesson-captured', 'lesson-published', 'withdrawn']
   AND w.about_row::text = substring(a.body from '\(The research ran longer than one request carries; the whole of it stays on research item ([0-9a-f-]{36})\.\)');

DO $do$
DECLARE src text := pg_get_functiondef('public.my_lesson_rows(integer)'::regprocedure);
BEGIN
  IF position('left(a.body' IN src) > 0 THEN RETURN; END IF;
  IF position('SELECT a.id, a.body, a.tags' IN src) = 0 THEN RAISE EXCEPTION '0510: my_lesson_rows is not the one this knows'; END IF;
  EXECUTE replace(src, 'SELECT a.id, a.body, a.tags', 'SELECT a.id, CASE WHEN a.tags ? ''from-research'' THEN left(a.body, 60000) ELSE a.body END, a.tags');
END $do$;
NOTIFY pgrst, 'reload schema';
