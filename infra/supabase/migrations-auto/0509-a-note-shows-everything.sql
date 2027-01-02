-- 0509: a note that waits is shown with everything that came with it (DR-2672).
--   The lists gave the words alone. Now: the person by name, the app and page, the device and version, how they felt, whether it is private,
--   how many pictures, what it answered, what has been said about it, and what came of it. The pictures themselves are read one note at a time,
--   by the table's own rule. Words are whole, never cut at 4,000 letters. Who may read a note does not change: another house's note still says nothing.
CREATE OR REPLACE FUNCTION public.note_context(f public.feedback, p_role text) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN p_role IN ('owner', 'admin') OR (p_role IS NOT NULL AND NOT coalesce(f.is_confidential, false)) THEN jsonb_build_object(
    'who', coalesce(name_they_gave(f.user_id), nullif(f.display_name, ''), 'Somebody'),
    'app', (SELECT i.display_name FROM instances i WHERE i.id = f.instance_id),
    'device', f.device_label, 'version', f.app_version, 'feeling', f.sentiment, 'sort', f.intake_category, 'private', coalesce(f.is_confidential, false),
    'pictures', coalesce(f.screenshot_count, 0),
    'answers', (SELECT jsonb_build_object('at', o.submitted_at, 'words', o.feedback_text, 'pictures', coalesce(o.screenshot_count, 0), 'id', o.id) FROM feedback o WHERE o.id = f.reply_to AND o.instance_id = f.instance_id),
    'talk', (SELECT count(*) FROM request_talk t WHERE t.feedback_id = f.id),
    'came_of_it', CASE WHEN p_role IN ('owner', 'admin') THEN nullif(btrim(coalesce(nullif(f.outcome_note, ''), f.triage_notes, '')), '') END, 'came_at', f.outcome_at)
  ELSE '{}'::jsonb END
$$;
REVOKE ALL ON FUNCTION public.note_context(public.feedback, text) FROM PUBLIC, anon, authenticated;

DO $do$
DECLARE src text := pg_get_functiondef('public.waiting_items(text)'::regprocedure); mark text := $m$left(f.feedback_text, 4000) END, 'mine', coalesce(r.role IN ('owner', 'admin'), false), 'tags', '[]'::jsonb) AS x$m$;
BEGIN
  IF position('note_context' IN src) > 0 THEN RETURN; END IF;
  IF position(mark IN src) = 0 OR position('left(a.body, 4000)' IN src) = 0 THEN RAISE EXCEPTION '0509: waiting_items is not the one this knows'; END IF;
  src := replace(src, mark, $m$f.feedback_text END, 'mine', coalesce(r.role IN ('owner', 'admin'), false), 'tags', '[]'::jsonb) || public.note_context(f, r.role) AS x$m$);
  EXECUTE replace(src, 'left(a.body, 4000)', 'a.body');
END $do$;
DO $do$
DECLARE src text := pg_get_functiondef('public.person_notes(uuid, integer)'::regprocedure); mark text := $m$'pictures', coalesce(f.screenshot_count, 0)) AS j$m$;
BEGIN
  IF position('note_context' IN src) > 0 THEN RETURN; END IF;
  IF position(mark IN src) = 0 OR position('left(f.feedback_text, 4000)' IN src) = 0 THEN RAISE EXCEPTION '0509: person_notes is not the one this knows'; END IF;
  src := replace(src, mark, $m$'pictures', coalesce(f.screenshot_count, 0)) || public.note_context(f, r.role) AS j$m$);
  EXECUTE replace(src, 'left(f.feedback_text, 4000)', 'f.feedback_text');
END $do$;
NOTIFY pgrst, 'reload schema';
