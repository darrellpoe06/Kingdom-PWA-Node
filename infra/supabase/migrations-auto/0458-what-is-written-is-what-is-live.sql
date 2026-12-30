-- 0458: what is written is what is live (DR-2556).
--   Darrell, 2026-12-30: "gap analysis and testing and making sure that everything is right and solidifying it before we move forward."
--   Every rule in the live database was held beside the files that say what it should be. These are the ones that differed.
-- 1. The live invitation was one version behind (0126, not 0130): an assistant could not be invited by link.
CREATE OR REPLACE FUNCTION public.invite_to_instance(email_in text, role_in text DEFAULT 'member', instance_in uuid DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
-- extensions must be on the pinned path: pgcrypto (gen_random_bytes) lives in
-- the extensions schema on Supabase (the 0125 hotfix's lesson).
SET search_path = public, auth, extensions
AS $$
DECLARE
  v_user_id  uuid := auth.uid();
  v_instance uuid;
  v_email    text := lower(trim(coalesce(email_in, '')));
  v_role     text := lower(trim(coalesce(role_in, 'member')));
  v_token    text := encode(gen_random_bytes(18), 'hex');
  v_id       uuid;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'invite_to_instance: not authenticated';
  END IF;
  IF v_email = '' OR position('@' in v_email) = 0 THEN
    RAISE EXCEPTION 'invite_to_instance: a valid email is required';
  END IF;
  IF v_role NOT IN ('admin','member','viewer','assistant') THEN
    v_role := 'member';
  END IF;

  IF instance_in IS NOT NULL THEN
    -- Explicit target: the picker means what it says. Caller must lead it —
    -- OR be a member delegated invite:viewer for it (viewer-only mint).
    SELECT im.instance_id INTO v_instance
      FROM instance_members im
      JOIN instances i ON i.id = im.instance_id
     WHERE im.instance_id = instance_in
       AND im.user_id = v_user_id
       AND i.instance_type <> 'church'
       AND im.role IN ('owner','admin');
    IF v_instance IS NULL THEN
      SELECT im.instance_id INTO v_instance
        FROM instance_members im
        JOIN instances i ON i.id = im.instance_id
       WHERE im.instance_id = instance_in
         AND im.user_id = v_user_id
         AND i.instance_type <> 'church'
         AND im.role = 'member'
         AND public.has_capability(instance_in, 'invite:viewer');
      IF v_instance IS NOT NULL THEN
        v_role := 'viewer';  -- the delegated power mints read-only ONLY
      END IF;
    END IF;
    IF v_instance IS NULL THEN
      RAISE EXCEPTION 'invite_to_instance: you must be an owner/admin of that (non-church) space to invite into it';
    END IF;
  ELSE
    SELECT im.instance_id INTO v_instance
      FROM instance_members im
      JOIN instances i ON i.id = im.instance_id
     WHERE im.user_id = v_user_id AND i.instance_type <> 'church' AND im.role IN ('owner','admin')
     ORDER BY CASE WHEN i.instance_type = 'family' THEN 0 ELSE 1 END,
              im.joined_at ASC,
              i.id ASC
     LIMIT 1;
    IF v_instance IS NULL THEN
      RAISE EXCEPTION 'invite_to_instance: only an instance owner/admin can invite';
    END IF;
  END IF;

  -- One live invite per email+instance: clear any prior unaccepted one.
  DELETE FROM instance_invites
   WHERE instance_id = v_instance AND lower(email) = v_email AND accepted_at IS NULL;

  INSERT INTO instance_invites (instance_id, email, role, invited_by, claim_token)
    VALUES (v_instance, v_email, v_role, v_user_id, v_token)
    RETURNING id INTO v_id;

  RETURN jsonb_build_object('id', v_id, 'token', v_token, 'email', v_email, 'role', v_role, 'instance_id', v_instance);
END;
$$;
REVOKE ALL ON FUNCTION public.invite_to_instance(text, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.invite_to_instance(text, text, uuid) TO authenticated;
-- 2. The live database lets only an owner or an admin delete a money row or a project. 0108 (July) had let every writer; on 2026-12-25 Darrell said
--    only he, Christina or an admin deletes information for good (0405, DR-2396). So the live rule stays, and now it is written.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['entities', 'accounts', 'debts', 'transactions', 'projects'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_owner_delete', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR DELETE TO authenticated USING (user_role_in_instance(instance_id) = ANY (ARRAY[''owner'', ''admin'']))', t || '_owner_delete', t);
  END LOOP;
END $$;
-- 3. A note an owner approved is on a list until it is done.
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
  -- An ordinary note an owner approved. Until 0458 it stood on no list at all: more than 40 of them, the oldest from June.
  SELECT 'notes-approved-not-done', 'Notes you approved, and nobody has finished them. This is ours to do, not yours', f.submitted_at, f.id
    FROM feedback f WHERE f.which_tab IS DISTINCT FROM 'PoeTech request' AND f.triage_status IN ('promoted', 'in-progress') AND f.do_now_at IS NULL AND f.submitted_at < now() - interval '7 days'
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
     WHERE w.key = p_key AND p_key IN ('do-right-away', 'asked-not-answered', 'requests-not-started', 'requests-approved-not-built', 'notes-approved-not-done', 'feedback-not-read', 'from-everyone-else')
    UNION ALL
    SELECT jsonb_build_object('id', w.id, 'at', w.at, 'kind', CASE WHEN p_key = 'lessons-not-built' THEN 'lesson' ELSE 'research' END, 'next', a.tags ? 'build-first', 'who', NULL, 'where', a.source, 'status', NULL,
             'words', CASE WHEN o.mine THEN left(a.body, 4000) END, 'mine', o.mine, 'tags', CASE WHEN o.mine THEN a.tags ELSE '[]'::jsonb END)
      FROM public.waiting_lines() w JOIN agent_inbox a ON a.id = w.id CROSS JOIN LATERAL (SELECT coalesce(public.my_inbox_row(a.created_by), false) AS mine) o
     WHERE w.key = p_key AND p_key IN ('research-not-answered', 'research-not-filed', 'lessons-not-built')) q);
END $$;
REVOKE ALL ON FUNCTION public.waiting_items(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.waiting_items(text) TO authenticated;
NOTIFY pgrst, 'reload schema';
