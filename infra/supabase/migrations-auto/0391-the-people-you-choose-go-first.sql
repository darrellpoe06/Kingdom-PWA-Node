-- =============================================================================
-- 0391 -- the people you choose go first; everyone else informs the administrators
-- =============================================================================
-- Darrell 2026-12-24: "Maybe just use the feedback lanes from specific users for high
-- priority lanes and upgrades approved by the company... the others are information
-- for the main administrators." (DR-2343)
--
-- A priority person's request or fix is approved by the asking and goes to the build
-- list. A question from them still waits for an answer. Everybody else's notes are kept
-- whole in one list for the main administrators, with anything broken at the top; it is
-- information, not an alarm. The family's owners and admins are always priority people.
-- Idempotent. Nothing is deleted.
-- =============================================================================
CREATE TABLE IF NOT EXISTS priority_people (
  user_id   uuid PRIMARY KEY,
  added_by  uuid,
  added_at  timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE priority_people ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS priority_people_read ON priority_people;
CREATE POLICY priority_people_read ON priority_people FOR SELECT USING (public.reads_ari());
REVOKE ALL ON priority_people FROM anon, authenticated;
GRANT SELECT ON priority_people TO authenticated;

CREATE OR REPLACE FUNCTION public.is_priority_person(p_instance uuid, p_user uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM priority_people WHERE user_id = p_user)
      OR EXISTS (SELECT 1 FROM instance_members m JOIN instances i ON i.id = m.instance_id
                  WHERE i.slug = 'poe-family' AND i.id = p_instance AND m.user_id = p_user AND m.role IN ('owner', 'admin'))
$$;
REVOKE ALL ON FUNCTION public.is_priority_person(uuid, uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.waiting_lines()
RETURNS TABLE (key text, says text, at timestamptz, id uuid) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT 'requests-not-started', 'Features asked for, waiting over a week with nobody on them', f.submitted_at, f.id
    FROM feedback f WHERE f.which_tab = 'PoeTech request' AND f.triage_status = 'new' AND f.submitted_at < now() - interval '7 days' AND public.is_priority_person(f.instance_id, f.user_id)
  UNION ALL
  SELECT 'requests-approved-not-built', 'Features approved and not built yet. This is ours to do, not yours', f.submitted_at, f.id
    FROM feedback f WHERE f.which_tab = 'PoeTech request' AND f.triage_status IN ('promoted', 'in-progress') AND f.submitted_at < now() - interval '14 days'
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

CREATE OR REPLACE FUNCTION public.put_back_through()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE yes int; again int; ts text := to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"');
BEGIN
  -- A request, or a note, from somebody on the priority list: something of something to fix or do. A question is
  -- owed an answer, and anybody else's note is still read by a person.
  UPDATE feedback f SET triage_status = 'promoted', triage_notes = coalesce(nullif(f.triage_notes, ''), 'Asked for by somebody whose asking is the yes (DR-2343).')
   WHERE f.triage_status = 'new' AND (f.which_tab = 'PoeTech request' OR coalesce(f.intake_category, 'work') IN ('fix', 'work'))
     AND public.is_priority_person(f.instance_id, f.user_id);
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

CREATE OR REPLACE FUNCTION public.waiting_items(p_key text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.reads_ari() THEN RAISE EXCEPTION 'this list is for the family''s owners' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN (SELECT coalesce(jsonb_agg(x ORDER BY (x ->> 'next')::boolean DESC, coalesce((x ->> 'broken')::boolean, false) DESC, x ->> 'at'), '[]') FROM (
    SELECT jsonb_build_object('id', w.id, 'at', w.at, 'kind', 'note', 'next', false, 'who', coalesce(nullif(f.display_name, ''), 'Somebody'), 'where', f.which_tab, 'broken', coalesce(f.intake_category, 'work') = 'fix', 'status', f.triage_status,
             'words', CASE WHEN r.role IS NOT NULL THEN left(f.feedback_text, 4000) END, 'mine', coalesce(r.role IN ('owner', 'admin'), false), 'tags', '[]'::jsonb) AS x
      FROM public.waiting_lines() w JOIN feedback f ON f.id = w.id CROSS JOIN LATERAL (SELECT public.user_role_in_instance(f.instance_id) AS role) r
     WHERE w.key = p_key AND p_key IN ('requests-not-started', 'requests-approved-not-built', 'feedback-not-read', 'from-everyone-else')
    UNION ALL
    SELECT jsonb_build_object('id', w.id, 'at', w.at, 'kind', CASE WHEN p_key = 'lessons-not-built' THEN 'lesson' ELSE 'research' END, 'next', a.tags ? 'build-first', 'who', NULL, 'where', a.source, 'status', NULL,
             'words', CASE WHEN o.mine THEN left(a.body, 4000) END, 'mine', o.mine, 'tags', CASE WHEN o.mine THEN a.tags ELSE '[]'::jsonb END)
      FROM public.waiting_lines() w JOIN agent_inbox a ON a.id = w.id CROSS JOIN LATERAL (SELECT coalesce(public.my_inbox_row(a.created_by), false) AS mine) o
     WHERE w.key = p_key AND p_key IN ('research-not-answered', 'research-not-filed', 'lessons-not-built')) q);
END $$;
REVOKE ALL ON FUNCTION public.waiting_items(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.waiting_items(text) TO authenticated;

-- Everyone who has sent a note, and whether they go first. Names and counts, never a word.
CREATE OR REPLACE FUNCTION public.who_goes_first() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.reads_ari() THEN RAISE EXCEPTION 'this list is for the family''s owners' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object('id', q.user_id, 'name', q.name, 'sent', q.sent, 'first', q.always OR p.user_id IS NOT NULL, 'always', q.always) ORDER BY q.always DESC, (p.user_id IS NOT NULL) DESC, q.sent DESC, q.name), '[]')
    FROM (SELECT f.user_id, (array_agg(coalesce(nullif(btrim(f.display_name), ''), 'Somebody') ORDER BY f.submitted_at DESC))[1] AS name, count(*) AS sent,
                 EXISTS (SELECT 1 FROM instance_members m JOIN instances i ON i.id = m.instance_id WHERE i.slug = 'poe-family' AND m.user_id = f.user_id AND m.role IN ('owner', 'admin')) AS always
            FROM feedback f WHERE f.user_id IS NOT NULL GROUP BY f.user_id) q LEFT JOIN priority_people p ON p.user_id = q.user_id);
END $$;

CREATE OR REPLACE FUNCTION public.put_first(p_user uuid, p_first boolean) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.reads_ari() THEN RAISE EXCEPTION 'only the family''s owners choose who goes first' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_first THEN
    INSERT INTO priority_people (user_id, added_by) SELECT p_user, auth.uid() WHERE EXISTS (SELECT 1 FROM feedback WHERE user_id = p_user) ON CONFLICT DO NOTHING;
  ELSE
    DELETE FROM priority_people WHERE user_id = p_user;
  END IF;
  PERFORM public.find_workflow_gaps();
  RETURN EXISTS (SELECT 1 FROM priority_people WHERE user_id = p_user);
END $$;
REVOKE ALL ON FUNCTION public.who_goes_first() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.put_first(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.who_goes_first() TO authenticated;
GRANT EXECUTE ON FUNCTION public.put_first(uuid, boolean) TO authenticated;
NOTIFY pgrst, 'reload schema';
