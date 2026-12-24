-- =============================================================================
-- 0384 -- what was checked is never lost, and Ari looks for gaps (DR-2326)
-- =============================================================================
-- Darrell 2026-12-24, of "Features for the PoeTech App" in Research: "does it work
-- or does it not work? Because that's what I did in this situation." Then: "go back
-- and look at that for all of the different previous requests when I checked it",
-- and "Workflow gaps should be found and fixed perpetually... Ari".
--
-- MEASURED: the box files a row in agent_inbox tagged tell-poetech, and nothing
-- reads that tag. The other door that files one (the PoeTech chip) was given a
-- second road on 2026-09-24, to the feedback list people work from. This door was
-- not. So a checked box was kept and never seen.
--
--   1. A build request from research lands on the feedback list as it is filed.
--   2. Every earlier one is put there now, with the day it was asked. So is one
--      that was checked and never filed at all. None twice.
--   3. find_workflow_gaps() asks, of each line work waits on, whether something has
--      waited too long; keeps what it found; and settles it when it is gone.
--   4. The family reads the list. Outside the house only counts and dates are given.
-- IDEMPOTENT.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.put_build_request_on_the_list(p_row uuid, p_said text DEFAULT NULL)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE i record; made uuid; words text;
BEGIN
  SELECT a.id, a.instance_id, a.created_by, a.created_at, a.body INTO i FROM agent_inbox a WHERE a.id = p_row;
  IF i.id IS NULL OR i.instance_id IS NULL OR i.created_by IS NULL OR nullif(btrim(i.body), '') IS NULL THEN RETURN NULL; END IF;
  -- On the list already: from this row, or the same words sent by the other door.
  IF EXISTS (SELECT 1 FROM feedback f WHERE f.intake_basis ->> 'inbox_row' = i.id::text)
     OR EXISTS (SELECT 1 FROM feedback f WHERE f.user_id = i.created_by AND f.submitted_at BETWEEN i.created_at - interval '1 day' AND i.created_at + interval '1 day'
                 AND strpos(f.feedback_text, left(btrim(i.body), 200)) > 0) THEN RETURN NULL; END IF;
  words := btrim(concat_ws(E'\n\n', p_said, i.body));
  IF length(words) > 8000 THEN words := left(words, 8000) || E'\n\n(The rest is on the research item.)'; END IF;
  INSERT INTO feedback (instance_id, user_id, display_name, which_tab, feedback_text, sentiment, submitted_at, triage_status, intake_category, intake_basis)
  VALUES (i.instance_id, i.created_by, coalesce((SELECT split_part(u.email, '@', 1) FROM auth.users u WHERE u.id = i.created_by), 'Member'),
          'PoeTech request', words, 'feature-request', i.created_at, 'new', 'work', jsonb_build_object('inbox_row', i.id, 'rule', 'asked-for-in-research'))
  RETURNING id INTO made;
  RETURN made;
END $$;
REVOKE ALL ON FUNCTION public.put_build_request_on_the_list(uuid, text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.build_request_filed()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  -- The row itself is never lost to a problem with the list: the finder sees it.
  BEGIN PERFORM public.put_build_request_on_the_list(NEW.id);
  EXCEPTION WHEN OTHERS THEN RAISE WARNING 'build request % is not on the list yet: %', NEW.id, SQLERRM; END;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS build_request_filed_t ON public.agent_inbox;
CREATE TRIGGER build_request_filed_t AFTER INSERT ON public.agent_inbox FOR EACH ROW
  WHEN (NEW.tags ? 'tell-poetech' AND NEW.tags ? 'from-research') EXECUTE FUNCTION public.build_request_filed();

-- Checked, and never filed: asked for over a day ago, with no build request made from it.
CREATE OR REPLACE FUNCTION public.checked_and_never_filed()
RETURNS SETOF uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT r.id FROM agent_inbox r
   WHERE r.tags ? 'research' AND r.tags ? 'create:build' AND NOT (r.tags ? 'withdrawn') AND r.created_at < now() - interval '1 day'
     AND NOT EXISTS (SELECT 1 FROM agent_inbox b WHERE b.tags ? 'tell-poetech' AND b.tags ? ('research-source:' || r.id::text))
     AND NOT EXISTS (SELECT 1 FROM feedback f WHERE f.intake_basis ->> 'inbox_row' = r.id::text)
$$;
REVOKE ALL ON FUNCTION public.checked_and_never_filed() FROM PUBLIC, anon, authenticated;

SELECT count(public.put_build_request_on_the_list(a.id)) AS earlier_requests_put_on_the_list
  FROM agent_inbox a WHERE a.tags ? 'tell-poetech' AND NOT (a.tags ? 'withdrawn');
SELECT count(public.put_build_request_on_the_list(id, 'Checked "Features for the PoeTech App" in Research. The link was never turned into a request.')) AS checked_and_never_filed
  FROM public.checked_and_never_filed() AS id;

-- The gaps themselves.
CREATE TABLE IF NOT EXISTS public.workflow_gaps (
  key        text PRIMARY KEY,
  says       text NOT NULL,
  waiting    int  NOT NULL DEFAULT 0,
  oldest     timestamptz,
  first_seen timestamptz NOT NULL DEFAULT now(),
  last_seen  timestamptz NOT NULL DEFAULT now(),
  settled_at timestamptz
);
COMMENT ON TABLE public.workflow_gaps IS 'DR-2326: a line where work has waited too long. Written only by find_workflow_gaps(); settled when nothing waits.';
REVOKE ALL ON public.workflow_gaps FROM anon, authenticated;
GRANT SELECT ON public.workflow_gaps TO authenticated;
ALTER TABLE public.workflow_gaps ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS workflow_gaps_read ON public.workflow_gaps;
CREATE POLICY workflow_gaps_read ON public.workflow_gaps FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM instance_members m JOIN instances i ON i.id = m.instance_id
                  WHERE m.user_id = auth.uid() AND m.role IN ('owner', 'admin') AND i.slug = 'poe-family'));

CREATE OR REPLACE FUNCTION public.find_workflow_gaps()
RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE open_now int;
BEGIN
  -- What can be put right by itself is put right first.
  PERFORM public.put_build_request_on_the_list(id, 'Checked "Features for the PoeTech App" in Research. The link was never turned into a request.') FROM public.checked_and_never_filed() AS id;
  PERFORM public.put_build_request_on_the_list(a.id) FROM agent_inbox a
    WHERE a.tags ? 'tell-poetech' AND a.tags ? 'from-research' AND NOT (a.tags ? 'withdrawn') AND a.created_at > now() - interval '30 days';
  WITH lines(key, says, at) AS (
    SELECT 'requests-not-started', 'Features asked for, waiting over a week with nobody on them', f.submitted_at
      FROM feedback f WHERE f.which_tab = 'PoeTech request' AND f.triage_status = 'new' AND f.submitted_at < now() - interval '7 days'
    UNION ALL
    SELECT 'feedback-not-read', 'Notes people sent, waiting over a week to be read', f.submitted_at
      FROM feedback f WHERE f.which_tab IS DISTINCT FROM 'PoeTech request' AND f.triage_status = 'new' AND coalesce(f.intake_category, 'work') IN ('fix', 'work', 'ask') AND f.submitted_at < now() - interval '7 days'
    UNION ALL
    SELECT 'research-not-answered', 'Links and questions sent to Research, waiting over a day', a.created_at
      FROM agent_inbox a WHERE a.tags ? 'research' AND NOT (a.tags ?| ARRAY['research-answered', 'research-created', 'research-create-none', 'withdrawn', 'superseded']) AND a.created_at < now() - interval '1 day'
    UNION ALL
    SELECT 'research-not-filed', 'Research that came back and never became what it was sent for', a.created_at
      FROM agent_inbox a WHERE a.tags ? 'research' AND a.tags ? 'research-answered' AND NOT (a.tags ?| ARRAY['research-created', 'research-create-none', 'withdrawn']) AND a.created_at < now() - interval '2 days'
    UNION ALL
    SELECT 'lessons-not-built', 'Lessons sent, waiting over three days to be built', a.created_at
      FROM agent_inbox a WHERE a.tags ? 'lesson' AND NOT (a.tags ?| ARRAY['lesson-captured', 'lesson-building', 'awaiting-review', 'not-a-lesson', 'withdrawn']) AND a.created_at < now() - interval '3 days'
  ), found AS (SELECT key, says, count(*)::int AS waiting, min(at) AS oldest FROM lines GROUP BY 1, 2)
  INSERT INTO workflow_gaps AS g (key, says, waiting, oldest) SELECT key, says, waiting, oldest FROM found
  ON CONFLICT (key) DO UPDATE SET says = excluded.says, waiting = excluded.waiting, oldest = excluded.oldest, last_seen = clock_timestamp(),
     first_seen = CASE WHEN g.settled_at IS NULL THEN g.first_seen ELSE now() END, settled_at = NULL;
  -- Not found this time: nothing waits there any more.
  UPDATE workflow_gaps SET waiting = 0, oldest = NULL, settled_at = now() WHERE settled_at IS NULL AND last_seen < now();
  SELECT count(*) INTO open_now FROM workflow_gaps WHERE settled_at IS NULL;
  RETURN open_now;
END $$;
REVOKE ALL ON FUNCTION public.find_workflow_gaps() FROM PUBLIC, anon, authenticated;
DO $$ BEGIN IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN GRANT EXECUTE ON FUNCTION public.find_workflow_gaps() TO service_role; END IF; END $$;

-- Outside the house: which lines, how many, since when. Never a word anyone wrote.
CREATE OR REPLACE FUNCTION public.workflow_gaps_receipt()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object('looked_at', (SELECT max(greatest(last_seen, settled_at)) FROM workflow_gaps),
    'gaps', coalesce((SELECT jsonb_agg(jsonb_build_object('key', key, 'says', says, 'waiting', waiting, 'oldest', oldest::date, 'open_since', first_seen::date) ORDER BY oldest)
                        FROM workflow_gaps WHERE settled_at IS NULL), '[]'::jsonb))
$$;
REVOKE ALL ON FUNCTION public.workflow_gaps_receipt() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.workflow_gaps_receipt() TO anon, authenticated;

SELECT public.find_workflow_gaps();
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
