-- =============================================================================
-- 0385 -- one project board for the whole church (DR-2327)
-- =============================================================================
-- Darrell 2026-12-24, his phone beside Christina's: "Why does my project tab have
-- something different than Christina's? It should say the same... all the church
-- membership is going to be looking at this. So we want to make sure this actually
-- syncs up and is right."
--
-- MEASURED: the board was kept on each phone (localStorage) since 2026-07-13, with
-- six starting projects written in the code. A change on one phone was seen on no
-- other, and nobody was told.
--
--   1. church_projects: the church's one list. A removed project is kept, out of sight.
--   2. church_board(): the one read, for everybody. Members of the church read all of
--      it. Anyone else reads the names, areas, stages and dates; who is on it and the
--      notes are for the church.
--   3. The office (owner or admin of the church) adds, moves, corrects and removes.
--   4. bring_church_projects(): what a steward's phone was holding comes in once. It
--      replaces a starting project nobody has touched, and never a change somebody made.
-- IDEMPOTENT.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.church_projects (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  key         text NOT NULL CHECK (key ~ '^[A-Za-z0-9_-]{1,80}$'),
  title       text NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 200),
  area_id     text NOT NULL DEFAULT 'other' CHECK (area_id IN ('worship-av', 'ministries', 'events', 'facilities', 'outreach', 'digital', 'other')),
  stage       text NOT NULL DEFAULT 'research' CHECK (stage IN ('research', 'plan', 'execute', 'done', 'parked')),
  owner       text NOT NULL DEFAULT '' CHECK (length(owner) <= 200),
  due_on      date,
  notes       text NOT NULL DEFAULT '' CHECK (length(notes) <= 4000),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  updated_by  uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  touched     boolean NOT NULL DEFAULT false,   -- false: a starting project exactly as it was written in the code
  removed_at  timestamptz,
  UNIQUE (instance_id, key)
);
COMMENT ON TABLE public.church_projects IS 'DR-2327: the church''s one project board. Read by church_board().';
REVOKE ALL ON public.church_projects FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.church_projects TO authenticated;
ALTER TABLE public.church_projects ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS church_projects_read ON public.church_projects;
CREATE POLICY church_projects_read ON public.church_projects FOR SELECT TO authenticated USING (public.user_in_instance(instance_id));
DROP POLICY IF EXISTS church_projects_add ON public.church_projects;
CREATE POLICY church_projects_add ON public.church_projects FOR INSERT TO authenticated
  WITH CHECK (coalesce(public.user_role_in_instance(instance_id), '') IN ('owner', 'admin'));
DROP POLICY IF EXISTS church_projects_change ON public.church_projects;
CREATE POLICY church_projects_change ON public.church_projects FOR UPDATE TO authenticated
  USING (coalesce(public.user_role_in_instance(instance_id), '') IN ('owner', 'admin'))
  WITH CHECK (coalesce(public.user_role_in_instance(instance_id), '') IN ('owner', 'admin'));

CREATE OR REPLACE FUNCTION public.church_project_touched()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NOT NULL THEN NEW.touched := true; NEW.updated_by := auth.uid(); END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS church_project_touched_t ON public.church_projects;
CREATE TRIGGER church_project_touched_t BEFORE INSERT OR UPDATE ON public.church_projects FOR EACH ROW EXECUTE FUNCTION public.church_project_touched();

-- The starting projects, as the code has said them since July.
INSERT INTO public.church_projects (instance_id, key, title, area_id, stage, owner, due_on, notes, created_at)
SELECT i.id, s.* FROM public.instances i, (VALUES
  ('seed-cproj-videowall', 'Sanctuary LED video wall', 'worship-av', 'execute', 'A/V team', NULL::date, 'Wall + NDI/CUDA media pipeline; install underway.', timestamptz '2026-06-22 00:00Z'),
  ('seed-cproj-assembly', '77th National Assembly', 'events', 'execute', 'Conference team', date '2026-07-15', 'Program transcribed in the Event Center; runs Jul 15–16.', timestamptz '2026-07-10 00:00Z'),
  ('seed-cproj-bus', 'Bus / Van Ministry', 'ministries', 'execute', 'Ministry lead', NULL, 'Routes + riders; shipped to the app.', timestamptz '2026-07-12 00:00Z'),
  ('seed-cproj-infra', 'Church infrastructure plan', 'facilities', 'plan', 'IT / facilities', NULL, 'Network, devices, and the media/AI node plan.', timestamptz '2026-06-23 00:00Z'),
  ('seed-cproj-lovecorner', 'Love Corner branded door', 'digital', 'plan', 'PoeTech', NULL, 'The church’s own-named install; opens publicly pending Bishop Gwin + Governor sign-off.', timestamptz '2026-07-11 00:00Z'),
  ('seed-cproj-outreach', 'Community outreach', 'outreach', 'research', 'Outreach ministry', NULL, 'Who the church can serve and reach next.', timestamptz '2026-07-13 00:00Z')
) AS s(key, title, area_id, stage, owner, due_on, notes, created_at)
WHERE i.slug = 'colg' ON CONFLICT (instance_id, key) DO NOTHING;

CREATE OR REPLACE FUNCTION public.church_board(p_instance uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH c AS (SELECT id FROM instances WHERE instance_type = 'church' AND CASE WHEN p_instance IS NULL THEN slug = 'colg' ELSE id = p_instance END LIMIT 1),
       me AS (SELECT c.id, coalesce(user_in_instance(c.id), false) AS member, coalesce(user_role_in_instance(c.id), '') IN ('owner', 'admin') AS office FROM c)
  SELECT jsonb_build_object('instance', me.id, 'member', me.member, 'can_edit', me.office,
    'projects', coalesce((SELECT jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', p.key, 'title', p.title, 'areaId', p.area_id, 'stage', p.stage, 'dueOn', p.due_on, 'createdIso', p.created_at,
                                   'owner', CASE WHEN me.member THEN p.owner END, 'notes', CASE WHEN me.member THEN p.notes END)) ORDER BY p.created_at, p.key)
                            FROM church_projects p WHERE p.instance_id = me.id AND p.removed_at IS NULL), '[]'::jsonb))
    FROM me
$$;
REVOKE ALL ON FUNCTION public.church_board(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.church_board(uuid) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.bring_church_projects(p_instance uuid, p_rows jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r jsonb; n int := 0; kept int := 0; done int;
BEGIN
  IF coalesce(user_role_in_instance(p_instance), '') NOT IN ('owner', 'admin') THEN
    RAISE EXCEPTION 'only the church office brings projects in' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF jsonb_typeof(p_rows) IS DISTINCT FROM 'array' OR jsonb_array_length(p_rows) > 200 THEN
    RAISE EXCEPTION 'that is not a list of projects' USING ERRCODE = 'check_violation';
  END IF;
  FOR r IN SELECT * FROM jsonb_array_elements(p_rows) LOOP
    INSERT INTO church_projects AS c (instance_id, key, title, area_id, stage, owner, due_on, notes, created_at)
    VALUES (p_instance, r ->> 'id', left(btrim(r ->> 'title'), 200), coalesce(r ->> 'areaId', 'other'), coalesce(r ->> 'stage', 'research'), left(coalesce(r ->> 'owner', ''), 200),
            left(nullif(r ->> 'dueOn', ''), 10)::date, left(coalesce(r ->> 'notes', ''), 4000), coalesce(nullif(r ->> 'createdIso', '')::timestamptz, now()))
    ON CONFLICT (instance_id, key) DO UPDATE
       SET title = excluded.title, area_id = excluded.area_id, stage = excluded.stage, owner = excluded.owner, due_on = excluded.due_on, notes = excluded.notes
     WHERE NOT c.touched AND c.removed_at IS NULL;
    GET DIAGNOSTICS done = ROW_COUNT;
    IF done > 0 THEN n := n + 1; ELSE kept := kept + 1; END IF;
  END LOOP;
  RETURN jsonb_build_object('brought', n, 'already_changed', kept);
END $$;
REVOKE ALL ON FUNCTION public.bring_church_projects(uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.bring_church_projects(uuid, jsonb) TO authenticated;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
     AND NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'church_projects') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.church_projects;
  END IF;
END $$;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
