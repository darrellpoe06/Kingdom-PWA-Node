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
NOTIFY pgrst, 'reload schema';
