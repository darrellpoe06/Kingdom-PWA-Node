-- 0456: a request is talked through in the app, then built (DR-2548).
--   Darrell, 2026-12-30: "I need an option to say that this needs to get done right away... Plan, research again... ask questions. I need to be
--   able to go back and forth, and then push it to execute after we get done agreeing... Inside the app."
--   request_talk holds what was said about one request, by whom. Only its space's owners and admins on Ari's list read or add to it.
--   do_now_at is the word "right away". waiting_lines and waiting_items (0391, DR-2343) gain two lines and lose nothing.
ALTER TABLE public.feedback ADD COLUMN IF NOT EXISTS do_now_at timestamptz;
CREATE TABLE IF NOT EXISTS public.request_talk (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  feedback_id uuid NOT NULL REFERENCES public.feedback(id) ON DELETE CASCADE,
  at          timestamptz NOT NULL DEFAULT clock_timestamp(),
  by_user     uuid,
  who         text NOT NULL CHECK (who IN ('owner', 'house', 'builder')),
  kind        text NOT NULL CHECK (kind IN ('say', 'ask', 'plan', 'research', 'go', 'hold')),
  words       text NOT NULL CHECK (char_length(words) BETWEEN 1 AND 12000),
  sources     jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(sources) = 'array' AND char_length(sources::text) <= 20000)
);
CREATE INDEX IF NOT EXISTS request_talk_of ON public.request_talk (feedback_id, at);
ALTER TABLE public.request_talk ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.request_talk FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.may_settle_request(p_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.reads_ari() AND EXISTS (SELECT 1 FROM feedback f WHERE f.id = p_id AND coalesce(public.user_role_in_instance(f.instance_id) IN ('owner', 'admin'), false))
$$;
REVOKE ALL ON FUNCTION public.may_settle_request(uuid) FROM PUBLIC, anon, authenticated;

-- What was said about one request, oldest first, and where it stands.
CREATE OR REPLACE FUNCTION public.request_talk_of(p_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.may_settle_request(p_id) THEN RAISE EXCEPTION 'this request is not yours to settle' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN (SELECT jsonb_build_object('status', f.triage_status, 'now', f.do_now_at,
      'talk', coalesce((SELECT jsonb_agg(jsonb_build_object('id', t.id, 'at', t.at, 'who', t.who, 'mine', t.by_user = auth.uid(), 'kind', t.kind, 'words', t.words, 'sources', t.sources) ORDER BY t.at)
                          FROM (SELECT * FROM request_talk WHERE feedback_id = p_id ORDER BY at DESC LIMIT 200) t), '[]'))
    FROM feedback f WHERE f.id = p_id);
END $$;

-- Say something, keep what our own machine answered, or give the word. 'go' is the yes: first in line, to be built right away.
CREATE OR REPLACE FUNCTION public.request_talk_add(p_id uuid, p_kind text, p_words text, p_from_house boolean DEFAULT false, p_sources jsonb DEFAULT '[]') RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE st text;
BEGIN
  IF NOT public.may_settle_request(p_id) THEN RAISE EXCEPTION 'this request is not yours to settle' USING ERRCODE = 'insufficient_privilege'; END IF;
  SELECT triage_status INTO st FROM feedback WHERE id = p_id FOR UPDATE;
  IF p_from_house AND p_kind NOT IN ('say', 'plan', 'research') THEN RAISE EXCEPTION 'only a person gives the word' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO request_talk (feedback_id, by_user, who, kind, words, sources)
    VALUES (p_id, CASE WHEN p_from_house THEN NULL ELSE auth.uid() END, CASE WHEN p_from_house THEN 'house' ELSE 'owner' END, p_kind, btrim(p_words), coalesce(p_sources, '[]'));
  IF p_kind = 'go' THEN
    UPDATE feedback SET do_now_at = now(), triage_status = CASE WHEN st = 'in-progress' THEN st ELSE 'promoted' END WHERE id = p_id;
  ELSIF p_kind = 'hold' THEN
    UPDATE feedback SET do_now_at = NULL WHERE id = p_id;
  END IF;
  IF p_kind IN ('go', 'hold') THEN PERFORM public.find_workflow_gaps(); END IF;
  RETURN public.request_talk_of(p_id);
END $$;
REVOKE ALL ON FUNCTION public.request_talk_of(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.request_talk_add(uuid, text, text, boolean, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.request_talk_of(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.request_talk_add(uuid, text, text, boolean, jsonb) TO authenticated;

CREATE OR REPLACE FUNCTION public.waiting_lines()
RETURNS TABLE (key text, says text, at timestamptz, id uuid) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT 'do-right-away', 'To be built right away. You gave the word', f.do_now_at, f.id
    FROM feedback f WHERE f.do_now_at IS NOT NULL AND f.triage_status IN ('promoted', 'in-progress')
  UNION ALL
  -- Asked, and nobody has said anything back.
  SELECT 'asked-not-answered', 'You asked about these, and nobody has answered yet', t.at, t.feedback_id
    FROM (SELECT DISTINCT ON (feedback_id) feedback_id, at, who, kind FROM request_talk ORDER BY feedback_id, at DESC) t JOIN feedback f ON f.id = t.feedback_id
   WHERE t.who = 'owner' AND t.kind IN ('ask', 'plan', 'research') AND f.triage_status NOT IN ('fixed', 'declined')
  UNION ALL
  SELECT 'requests-not-started', 'Features asked for, waiting over a week with nobody on them', f.submitted_at, f.id
    FROM feedback f WHERE f.which_tab = 'PoeTech request' AND f.triage_status = 'new' AND f.submitted_at < now() - interval '7 days' AND public.is_priority_person(f.instance_id, f.user_id)
  UNION ALL
  SELECT 'requests-approved-not-built', 'Features approved and not built yet. This is ours to do, not yours', f.submitted_at, f.id
    FROM feedback f WHERE f.which_tab = 'PoeTech request' AND f.triage_status IN ('promoted', 'in-progress') AND f.do_now_at IS NULL AND f.submitted_at < now() - interval '14 days'
  UNION ALL
  SELECT 'feedback-not-read', 'Notes from the people you put first, waiting over a week', f.submitted_at, f.id
    FROM feedback f WHERE f.which_tab IS DISTINCT FROM 'PoeTech request' AND f.triage_status = 'new' AND coalesce(f.intake_category, 'work') IN ('fix', 'work', 'ask') AND f.submitted_at < now() - interval '7 days' AND public.is_priority_person(f.instance_id, f.user_id)
  UNION ALL
  SELECT 'from-everyone-else', 'From everyone else, for the main administrators to read', f.submitted_at, f.id
    FROM feedback f WHERE f.triage_status = 'new' AND (f.which_tab = 'PoeTech request' OR coalesce(f.intake_category, 'work') IN ('fix', 'work', 'ask')) AND NOT public.is_priority_person(f.instance_id, f.user_id)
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

CREATE OR REPLACE FUNCTION public.waiting_items(p_key text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.reads_ari() THEN RAISE EXCEPTION 'this list is for the family''s owners' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN (SELECT coalesce(jsonb_agg(x ORDER BY (x ->> 'next')::boolean DESC, coalesce((x ->> 'broken')::boolean, false) DESC, x ->> 'at'), '[]') FROM (
    SELECT jsonb_build_object('id', w.id, 'at', w.at, 'kind', 'note', 'next', false, 'who', coalesce(nullif(f.display_name, ''), 'Somebody'), 'where', f.which_tab, 'broken', coalesce(f.intake_category, 'work') = 'fix', 'status', f.triage_status, 'now', f.do_now_at,
             'words', CASE WHEN r.role IS NOT NULL THEN left(f.feedback_text, 4000) END, 'mine', coalesce(r.role IN ('owner', 'admin'), false), 'tags', '[]'::jsonb) AS x
      FROM public.waiting_lines() w JOIN feedback f ON f.id = w.id CROSS JOIN LATERAL (SELECT public.user_role_in_instance(f.instance_id) AS role) r
     WHERE w.key = p_key AND p_key IN ('do-right-away', 'asked-not-answered', 'requests-not-started', 'requests-approved-not-built', 'feedback-not-read', 'from-everyone-else')
    UNION ALL
    SELECT jsonb_build_object('id', w.id, 'at', w.at, 'kind', CASE WHEN p_key = 'lessons-not-built' THEN 'lesson' ELSE 'research' END, 'next', a.tags ? 'build-first', 'who', NULL, 'where', a.source, 'status', NULL,
             'words', CASE WHEN o.mine THEN left(a.body, 4000) END, 'mine', o.mine, 'tags', CASE WHEN o.mine THEN a.tags ELSE '[]'::jsonb END)
      FROM public.waiting_lines() w JOIN agent_inbox a ON a.id = w.id CROSS JOIN LATERAL (SELECT coalesce(public.my_inbox_row(a.created_by), false) AS mine) o
     WHERE w.key = p_key AND p_key IN ('research-not-answered', 'research-not-filed', 'lessons-not-built')) q);
END $$;
REVOKE ALL ON FUNCTION public.waiting_items(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.waiting_items(text) TO authenticated;
NOTIFY pgrst, 'reload schema';
