-- 0462: a scripture that is up on the wall goes on, or back, from the wall computer itself (DR-2575; the wall is 0451 and 0452, DR-2529).
--   The wall's own key could move a planned service and nothing else. Now, while the Word is what is up, it may put up another screen
--   of the Word, and only that. A plan that is running by itself is not taken over; one that is waiting goes on waiting.
CREATE OR REPLACE FUNCTION public.wall_word_moves(p_key text, p_scene jsonb) RETURNS bigint
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE i uuid; v bigint;
BEGIN
  SELECT x.instance_id INTO i FROM church_wall_screens x WHERE x.key_hash = sha256(convert_to(coalesce(p_key, ''), 'UTF8'));
  IF i IS NULL OR p_scene ->> 'kind' IS DISTINCT FROM 'word' OR NOT wall_scene_ok(p_scene) THEN RETURN NULL; END IF;
  UPDATE church_walls SET showing = p_scene, version = version + 1, put_at = now()
    WHERE instance_id = i AND showing ->> 'kind' = 'word' AND (plan_id IS NULL OR held) RETURNING version INTO v;
  RETURN v;
END $$;
REVOKE ALL ON FUNCTION public.wall_word_moves(text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.wall_word_moves(text, jsonb) TO anon, authenticated; -- the wall has a key and no sign-in
NOTIFY pgrst, 'reload schema';
