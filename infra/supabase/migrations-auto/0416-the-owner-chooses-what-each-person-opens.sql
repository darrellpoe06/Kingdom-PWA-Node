-- 0416: the owner chooses what each person opens in the church, administrators too (DR-2455).
--
-- An administrator of the whole church opens everything. This adds the other kind: an ordinary member with the areas the
-- office checks for them, and nothing else. It is the rule the bus coordinator already lives by (0412), made general.
-- Whatever is not checked is shut because it was never opened, so a new table or screen is shut to them from its first day.
-- Giving, the books, people's records, sermon prep and who belongs to the church are in no area: a box can not open them.
BEGIN;
SET LOCAL check_function_bodies = off;

-- The areas, and the tables each one keeps. The bus keeps its own rules (0412).
CREATE OR REPLACE FUNCTION public.church_area_tables() RETURNS TABLE (area text, tbl text)
LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT a, t FROM (VALUES
    ('choir', ARRAY['choir_absences', 'choir_members', 'choir_resources', 'choir_schedule', 'choir_sme_notes', 'choir_song_comments',
                    'choir_song_ideas', 'choir_song_leads', 'choir_songs', 'choir_team_documents']),
    ('calendar', ARRAY['church_calendar_leads', 'church_calendar_reads']),
    ('classes', ARRAY['church_classes', 'trivia_questions']),
    ('events', ARRAY['conferences', 'conference_actuals', 'conference_public_registrations', 'event_center_resources', 'event_participants',
                     'event_sessions', 'class_sessions', 'class_signups']),
    ('ministries', ARRAY['ministry_members', 'ministry_ops', 'ministry_meetings']),
    ('projects', ARRAY['church_projects', 'church_capital_projects', 'church_capex_budget_lines']),
    ('media', ARRAY['video_harvests', 'video_transcripts', 'sermon_video_stats', 'church_speakers', 'church_devices'])
  ) v(a, ts), unnest(ts) t
$$;

CREATE OR REPLACE FUNCTION public.church_area(p_instance uuid, p_area text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT church_office(p_instance)
      OR (user_role_in_instance(p_instance) = 'member' AND has_capability(p_instance, 'write:' || p_area)
          AND EXISTS (SELECT 1 FROM instances i WHERE i.id = p_instance AND i.instance_type = 'church'))
$$;

/* The word a screen asks for: 'admin' in an area this person was given, their own standing everywhere else. */
CREATE OR REPLACE FUNCTION public.church_role_in_area(p_instance uuid, p_area text) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN user_role_in_instance(p_instance) <> 'owner' AND church_area(p_instance, p_area) THEN 'admin' ELSE user_role_in_instance(p_instance) END
$$;

-- Beside each rule that asks for the office, the same rule asking for the area. Every other condition in it is kept as it was:
-- a leader named for the calendar must still belong to the church, a meeting still carries who made it.
DO $$
DECLARE r record; f text; was text; n int := 0;
BEGIN
  FOR r IN SELECT t.area, t.tbl, p.policyname, p.cmd, p.qual, p.with_check
             FROM public.church_area_tables() t JOIN pg_policies p ON p.schemaname = 'public' AND p.tablename = t.tbl
            WHERE p.permissive = 'PERMISSIVE' AND p.policyname NOT LIKE 'area\_%' LOOP
    CONTINUE WHEN coalesce(r.qual, '') || coalesce(r.with_check, '') NOT LIKE '%user_role_in_instance(instance_id)%ARRAY[''owner''::text, ''admin''::text])%';
    FOREACH was IN ARRAY ARRAY['(user_role_in_instance(instance_id) = ANY (ARRAY[''owner''::text, ''admin''::text]))',
                               '(COALESCE(user_role_in_instance(instance_id), ''''::text) = ANY (ARRAY[''owner''::text, ''admin''::text]))'] LOOP
      r.qual := replace(r.qual, was, format('public.church_area(instance_id, %L)', r.area));
      r.with_check := replace(r.with_check, was, format('public.church_area(instance_id, %L)', r.area));
    END LOOP;
    IF coalesce(r.qual, '') || coalesce(r.with_check, '') NOT LIKE '%church_area(%' THEN RAISE EXCEPTION '0416: % on % is written in a way this does not know', r.policyname, r.tbl; END IF;
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', left('area_' || r.policyname, 63), r.tbl);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR %s TO authenticated', left('area_' || r.policyname, 63), r.tbl, r.cmd)
            || coalesce(' USING (' || r.qual || ')', '') || coalesce(' WITH CHECK (' || r.with_check || ')', '');
    n := n + 1;
  END LOOP;
  RAISE NOTICE '0416: % rules now also ask for an area', n;
  FOREACH f IN ARRAY ARRAY['church_area(uuid, text)', 'church_role_in_area(uuid, text)', 'church_area_tables()'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;

-- As 0126 and 0211, with the church's areas on the list.
DO $$
DECLARE src text := pg_get_functiondef('public.set_member_capability(uuid,uuid,text,boolean)'::regprocedure);
BEGIN
  IF position('write:calendar' IN src) = 0 THEN
    IF position('''write:events''' IN src) = 0 THEN RAISE EXCEPTION '0416: set_member_capability is not the one this knows'; END IF;
    EXECUTE replace(src, '''write:events''', '''write:calendar'',''write:classes'',''write:ministries'',''write:projects'',''write:media'',''write:events''');
  END IF;
END $$;

-- Three functions that ask for the office where an area is enough.
CREATE OR REPLACE FUNCTION public.church_calendar_can_post(instance_in uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  SELECT jsonb_build_object(
    'office', coalesce(public.church_area(instance_in, 'calendar'), false),
    'units', coalesce((SELECT jsonb_agg(l.unit ORDER BY l.unit) FROM public.church_calendar_leads l
                        WHERE l.instance_id = instance_in AND l.user_id = auth.uid() AND public.user_in_instance(instance_in)), '[]'::jsonb))
$$;
CREATE OR REPLACE FUNCTION public.user_in_choir(instance_uuid uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  SELECT church_area(instance_uuid, 'choir') OR user_role_in_instance(instance_uuid) IN ('owner', 'admin')
      OR EXISTS (SELECT 1 FROM choir_members WHERE instance_id = instance_uuid AND user_id = auth.uid())
$$;
CREATE OR REPLACE FUNCTION public.user_in_ministry(instance_uuid uuid, ministry_in text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  SELECT church_area(instance_uuid, 'ministries') OR user_role_in_instance(instance_uuid) IN ('owner', 'admin')
      OR EXISTS (SELECT 1 FROM ministry_members WHERE instance_id = instance_uuid AND ministry = ministry_in AND user_id = auth.uid())
$$;
-- Posting and taking down a date, and the project board, ask for their area. Only the one line in each changes.
DO $$
DECLARE x record; src text;
BEGIN
  FOR x IN SELECT * FROM (VALUES
      ('church_calendar_post', 'coalesce(public.user_role_in_instance(instance_in), '''') IN (''owner'', ''admin'')', 'coalesce(public.church_area(instance_in, ''calendar''), false)'),
      ('church_calendar_remove', 'coalesce(public.user_role_in_instance(v_row.instance_id), '''') NOT IN (''owner'', ''admin'')', 'NOT coalesce(public.church_area(v_row.instance_id, ''calendar''), false)'),
      ('bring_church_projects', 'coalesce(user_role_in_instance(p_instance), '''') NOT IN (''owner'', ''admin'')', 'NOT coalesce(church_area(p_instance, ''projects''), false)'),
      ('church_board', 'coalesce(user_role_in_instance(c.id), '''') IN (''owner'', ''admin'') AS office', 'coalesce(church_area(c.id, ''projects''), false) AS office'),
      ('teaches_here', 'coalesce(user_role_in_instance(p_instance), '''') IN (''owner'', ''admin'')', 'coalesce(church_area(p_instance, ''classes''), false)')
    ) v(fn, was, now_is) LOOP
    SELECT pg_get_functiondef(p.oid) INTO src FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public' AND p.proname = x.fn;
    CONTINUE WHEN src IS NULL OR position(x.now_is IN src) > 0;
    IF position(x.was IN src) = 0 THEN RAISE EXCEPTION '0416: % is not the one this knows', x.fn; END IF;
    EXECUTE replace(src, x.was, x.now_is);
  END LOOP;
END $$;
COMMIT;
NOTIFY pgrst, 'reload schema';
