-- 0449: whoever is given "Recordings and devices" can read them, not only add to them (DR-2523; the area is 0416, DR-2455).
--   0416 wrote the area beside every rule that asked for the office. Reading the recordings asks for the choir instead, so the
--   area was never put there: the Harvest tab opened for that person and stood empty.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['video_harvests', 'video_transcripts', 'church_speakers'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS area_media_reads ON public.%I', t);
    EXECUTE format('CREATE POLICY area_media_reads ON public.%I FOR SELECT TO authenticated USING (public.church_area(instance_id, ''media''))', t);
  END LOOP;
END $$;

-- IT and AI are two departments, each opened by itself. The IT department keeps the church's equipment beside the recordings team.
-- The list says where each machine is on the network, so a member with neither area reads only a device that is their own.
DO $$
DECLARE src text := pg_get_functiondef('public.set_member_capability(uuid,uuid,text,boolean)'::regprocedure); c text;
  keeps text := '(public.church_area(instance_id, ''it'') OR public.church_area(instance_id, ''media''))';
BEGIN
  IF position('''write:it''' IN src) = 0 THEN
    -- 0211 brought in again after 0416 leaves 0416's areas off the list: they are put back first (2026-12-30).
    IF position('''write:media'',' IN src) = 0 THEN
      src := replace(src, '''write:events''', '''write:calendar'',''write:classes'',''write:ministries'',''write:projects'',''write:media'',''write:events''');
    END IF;
    IF position('''write:media'',' IN src) = 0 THEN RAISE EXCEPTION '0449: set_member_capability is not the one this knows'; END IF;
    EXECUTE replace(src, '''write:media'',', '''write:media'',''write:it'',''write:ai'',');
  END IF;
  FOREACH c IN ARRAY ARRAY['read', 'insert', 'update', 'delete'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS church_devices_%s ON public.church_devices', c);
    EXECUTE format('CREATE POLICY church_devices_%s ON public.church_devices FOR %s TO authenticated %s', c, CASE c WHEN 'read' THEN 'SELECT' ELSE upper(c) END,
      CASE c WHEN 'insert' THEN 'WITH CHECK ' || keeps WHEN 'update' THEN 'USING ' || keeps || ' WITH CHECK ' || keeps WHEN 'read' THEN 'USING (' || keeps || ' OR (owner_user_id = auth.uid() AND public.user_in_instance(instance_id)))' ELSE 'USING ' || keeps END);
  END LOOP;
END $$;
NOTIFY pgrst, 'reload schema';
