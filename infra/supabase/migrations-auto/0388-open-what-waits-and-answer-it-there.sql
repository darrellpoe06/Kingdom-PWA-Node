-- =============================================================================
-- 0388 -- open what waits, and answer it there (DR-2339)
-- =============================================================================
-- Darrell 2026-12-24, on Ari's list: "What can we do about these notifications...
-- click that space and manage?" and "I should be able to see and understand and manage
-- each one of those things... from right there."
--   1. waiting_lines(): each thing that waits, one row each, in one place. The count and
--      the list are read from it, so they cannot disagree.
--   2. waiting_items(key): the things on one line, for the family's owners. A person's
--      words are shown where the reader may already read them, and nowhere else.
--   3. waiting_say(id, act): put a lesson next, offer it again, call it not a lesson,
--      take something back, or undo that. Notes are answered on their own row, as before.
--   4. What is approved and still not built after two weeks is a line of its own, so a
--      yes is not where a request goes to be forgotten.
--   5. The family's owners are not asked twice. Darrell, minutes later: "put them back
--      through the process... why do I need to see them? I already wanted them." What an
--      owner asked for is approved by the asking, and a lesson that stopped is offered to
--      the builder again by itself, once a week at most for each.
-- IDEMPOTENT.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.waiting_lines()
RETURNS TABLE (key text, says text, at timestamptz, id uuid) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT 'requests-not-started', 'Features asked for, waiting over a week with nobody on them', f.submitted_at, f.id
    FROM feedback f WHERE f.which_tab = 'PoeTech request' AND f.triage_status = 'new' AND f.submitted_at < now() - interval '7 days'
  UNION ALL
  SELECT 'requests-approved-not-built', 'Features approved and not built yet. This is ours to do, not yours', f.submitted_at, f.id
    FROM feedback f WHERE f.which_tab = 'PoeTech request' AND f.triage_status IN ('promoted', 'in-progress') AND f.submitted_at < now() - interval '14 days'
  UNION ALL
  SELECT 'feedback-not-read', 'Notes people sent, waiting over a week to be read', f.submitted_at, f.id
    FROM feedback f WHERE f.which_tab IS DISTINCT FROM 'PoeTech request' AND f.triage_status = 'new' AND coalesce(f.intake_category, 'work') IN ('fix', 'work', 'ask') AND f.submitted_at < now() - interval '7 days'
  UNION ALL
  SELECT 'research-not-answered', 'Links and questions sent to Research, waiting over a day', a.created_at, a.id
    FROM agent_inbox a WHERE a.tags ? 'research' AND NOT (a.tags ?| ARRAY['research-answered', 'research-created', 'research-create-none', 'withdrawn', 'superseded']) AND a.created_at < now() - interval '1 day'
  UNION ALL
  SELECT 'research-not-filed', 'Research that came back and never became what it was sent for', a.created_at, a.id
    FROM agent_inbox a WHERE a.tags ? 'research' AND a.tags ? 'research-answered' AND NOT (a.tags ?| ARRAY['research-created', 'research-create-none', 'withdrawn']) AND a.created_at < now() - interval '2 days'
  UNION ALL
  SELECT 'lessons-not-built', 'Lessons sent, waiting over three days to be built', a.created_at, a.id
    FROM agent_inbox a WHERE a.tags ? 'lesson' AND NOT (a.tags ?| ARRAY['lesson-captured', 'lesson-building', 'awaiting-review', 'not-a-lesson', 'withdrawn']) AND a.created_at < now() - interval '3 days'
$$;
REVOKE ALL ON FUNCTION public.waiting_lines() FROM PUBLIC, anon, authenticated;

-- What needs no second yes goes back through by itself.
CREATE OR REPLACE FUNCTION public.put_back_through()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE yes int; again int; ts text := to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"');
BEGIN
  -- An owner's own request, or an owner's own note of something to fix or do. A question is
  -- owed an answer, and anybody else's note is still read by a person.
  UPDATE feedback f SET triage_status = 'promoted', triage_notes = coalesce(nullif(f.triage_notes, ''), 'An owner asked for it; the asking is the yes (DR-2339).')
   WHERE f.triage_status = 'new' AND (f.which_tab = 'PoeTech request' OR coalesce(f.intake_category, 'work') IN ('fix', 'work'))
     AND EXISTS (SELECT 1 FROM instance_members m JOIN instances i ON i.id = m.instance_id WHERE i.slug = 'poe-family' AND i.id = f.instance_id AND m.user_id = f.user_id AND m.role IN ('owner', 'admin'));
  GET DIAGNOSTICS yes = ROW_COUNT;
  -- A lesson a build failed on, not offered again in a week. The builder's own limits still hold.
  UPDATE agent_inbox a SET tags = a.tags || jsonb_build_array('build:requeued@' || ts)
   WHERE a.id IN (SELECT w.id FROM public.waiting_lines() w JOIN agent_inbox b ON b.id = w.id
                   WHERE w.key = 'lessons-not-built' AND EXISTS (SELECT 1 FROM jsonb_array_elements_text(b.tags) t WHERE t LIKE 'build:failed@%')
                     AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements_text(b.tags) t WHERE t LIKE 'build:requeued@%' AND substr(t, 16) > to_char((now() - interval '7 days') AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'))
                   ORDER BY w.at LIMIT 25);
  GET DIAGNOSTICS again = ROW_COUNT;
  RETURN jsonb_build_object('approved', yes, 'offered_again', again);
END $$;
REVOKE ALL ON FUNCTION public.put_back_through() FROM PUBLIC, anon, authenticated;

-- 0384's finder, whole, reading the one place.
CREATE OR REPLACE FUNCTION public.find_workflow_gaps()
RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE open_now int;
BEGIN
  PERFORM public.put_build_request_on_the_list(id, 'Checked "Features for the PoeTech App" in Research. The link was never turned into a request.') FROM public.checked_and_never_filed() AS id;
  PERFORM public.put_build_request_on_the_list(a.id) FROM agent_inbox a
    WHERE a.tags ? 'tell-poetech' AND a.tags ? 'from-research' AND NOT (a.tags ? 'withdrawn') AND a.created_at > now() - interval '30 days';
  PERFORM public.put_back_through();
  INSERT INTO workflow_gaps AS g (key, says, waiting, oldest) SELECT w.key, w.says, count(*)::int, min(w.at) FROM public.waiting_lines() w GROUP BY 1, 2
  ON CONFLICT (key) DO UPDATE SET says = excluded.says, waiting = excluded.waiting, oldest = excluded.oldest, last_seen = clock_timestamp(),
     first_seen = CASE WHEN g.settled_at IS NULL THEN g.first_seen ELSE now() END, settled_at = NULL;
  UPDATE workflow_gaps SET waiting = 0, oldest = NULL, settled_at = now() WHERE settled_at IS NULL AND last_seen < now();
  SELECT count(*) INTO open_now FROM workflow_gaps WHERE settled_at IS NULL;
  RETURN open_now;
END $$;
REVOKE ALL ON FUNCTION public.find_workflow_gaps() FROM PUBLIC, anon, authenticated;
DO $$ BEGIN IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN GRANT EXECUTE ON FUNCTION public.find_workflow_gaps() TO service_role; END IF; END $$;

CREATE OR REPLACE FUNCTION public.reads_ari()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM instance_members m JOIN instances i ON i.id = m.instance_id WHERE m.user_id = auth.uid() AND m.role IN ('owner', 'admin') AND i.slug = 'poe-family')
$$;
REVOKE ALL ON FUNCTION public.reads_ari() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reads_ari() TO authenticated;

-- An inbox row is its writer's; the Governor's two sign-ins are one person (0237).
CREATE OR REPLACE FUNCTION public.my_inbox_row(p_writer uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  SELECT p_writer = auth.uid() OR (public.is_lesson_governor() AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p_writer AND lower(coalesce(u.email, '')) = ANY (public.lesson_governor_emails())))
$$;
REVOKE ALL ON FUNCTION public.my_inbox_row(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.waiting_items(p_key text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.reads_ari() THEN RAISE EXCEPTION 'this list is for the family''s owners' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN (SELECT coalesce(jsonb_agg(x ORDER BY (x ->> 'next')::boolean DESC, x ->> 'at'), '[]') FROM (
    SELECT jsonb_build_object('id', w.id, 'at', w.at, 'kind', 'note', 'next', false, 'who', coalesce(nullif(f.display_name, ''), 'Somebody'), 'where', f.which_tab, 'status', f.triage_status,
             'words', CASE WHEN r.role IS NOT NULL THEN left(f.feedback_text, 4000) END, 'mine', coalesce(r.role IN ('owner', 'admin'), false), 'tags', '[]'::jsonb) AS x
      FROM public.waiting_lines() w JOIN feedback f ON f.id = w.id CROSS JOIN LATERAL (SELECT public.user_role_in_instance(f.instance_id) AS role) r
     WHERE w.key = p_key AND p_key IN ('requests-not-started', 'requests-approved-not-built', 'feedback-not-read')
    UNION ALL
    SELECT jsonb_build_object('id', w.id, 'at', w.at, 'kind', CASE WHEN p_key = 'lessons-not-built' THEN 'lesson' ELSE 'research' END, 'next', a.tags ? 'build-first', 'who', NULL, 'where', a.source, 'status', NULL,
             'words', CASE WHEN o.mine THEN left(a.body, 4000) END, 'mine', o.mine, 'tags', CASE WHEN o.mine THEN a.tags ELSE '[]'::jsonb END)
      FROM public.waiting_lines() w JOIN agent_inbox a ON a.id = w.id CROSS JOIN LATERAL (SELECT coalesce(public.my_inbox_row(a.created_by), false) AS mine) o
     WHERE w.key = p_key AND p_key IN ('research-not-answered', 'research-not-filed', 'lessons-not-built')) q);
END $$;
REVOKE ALL ON FUNCTION public.waiting_items(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.waiting_items(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.waiting_say(p_id uuid, p_act text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r agent_inbox; ts text := to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'); put jsonb; off text[];
BEGIN
  SELECT * INTO r FROM agent_inbox WHERE id = p_id FOR UPDATE;
  IF auth.uid() IS NULL OR r.id IS NULL OR NOT coalesce(public.my_inbox_row(r.created_by), false) THEN
    RAISE EXCEPTION 'only the person who sent it may say that' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF r.tags ?| ARRAY['lesson-captured', 'lesson-building', 'awaiting-review'] THEN RAISE EXCEPTION 'this one is already being built, or built' USING ERRCODE = 'check_violation'; END IF;
  -- first: next in line. again: a fresh start for the builder (DR-1710). The rest say what it is.
  put := CASE p_act WHEN 'first' THEN jsonb_build_array('build-first', 'build:requeued@' || ts) WHEN 'again' THEN jsonb_build_array('build:requeued@' || ts)
           WHEN 'not-a-lesson' THEN '["not-a-lesson"]' WHEN 'take-back' THEN jsonb_build_array('withdrawn', 'withdrawn@' || ts) WHEN 'undo' THEN '[]' END;
  IF put IS NULL OR (p_act IN ('first', 'again', 'not-a-lesson') AND NOT r.tags ? 'lesson') THEN RAISE EXCEPTION 'that cannot be said about this one' USING ERRCODE = 'check_violation'; END IF;
  off := CASE p_act WHEN 'undo' THEN ARRAY['not-a-lesson', 'withdrawn', 'build-first'] WHEN 'first' THEN ARRAY['build-first'] WHEN 'again' THEN ARRAY[]::text[] ELSE ARRAY['build-first', 'not-a-lesson', 'withdrawn'] END;
  UPDATE agent_inbox SET tags = (tags - off) || put WHERE id = p_id RETURNING tags INTO put;
  RETURN put;
END $$;
REVOKE ALL ON FUNCTION public.waiting_say(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.waiting_say(uuid, text) TO authenticated;

-- After an answer, the counts are read again at once.
CREATE OR REPLACE FUNCTION public.look_for_gaps()
RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.reads_ari() THEN RAISE EXCEPTION 'this list is for the family''s owners' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN public.find_workflow_gaps();
END $$;
REVOKE ALL ON FUNCTION public.look_for_gaps() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.look_for_gaps() TO authenticated;
NOTIFY pgrst, 'reload schema';
