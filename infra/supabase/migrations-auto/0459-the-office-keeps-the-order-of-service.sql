-- 0459: Order of Service is an area an owner opens for a person, and the church office holds it (DR-2563; the areas are 0416, DR-2455).
--   Until now an owner, an administrator or a worship finalizer kept it, and the office staff could only read it.
--   Beside those rules, the same tables ask for the area. Nobody who kept it before loses anything.
DO $$
DECLARE src text := pg_get_functiondef('public.set_member_capability(uuid,uuid,text,boolean)'::regprocedure);
  t text; c text; keeps text := '(public.church_area(instance_id, ''service''))';
BEGIN
  IF position('''write:service''' IN src) = 0 THEN
    IF position('''write:it'',' IN src) = 0 THEN RAISE EXCEPTION '0459: set_member_capability is not the one this knows'; END IF;
    EXECUTE replace(src, '''write:it'',', '''write:it'',''write:service'',');
  END IF;
  FOREACH t IN ARRAY ARRAY['church_service_programs', 'church_service_segments', 'church_service_segment_actuals'] LOOP
    CONTINUE WHEN to_regclass('public.' || t) IS NULL;
    FOREACH c IN ARRAY ARRAY['insert', 'update', 'delete'] LOOP
      EXECUTE format('DROP POLICY IF EXISTS area_service_%s ON public.%I', c, t);
      EXECUTE format('CREATE POLICY area_service_%s ON public.%I FOR %s TO authenticated %s', c, t, upper(c),
        CASE c WHEN 'insert' THEN 'WITH CHECK ' || keeps WHEN 'update' THEN 'USING ' || keeps || ' WITH CHECK ' || keeps ELSE 'USING ' || keeps END);
    END LOOP;
  END LOOP;
  IF to_regclass('public.church_service_program_changes') IS NULL THEN RETURN; END IF;
  -- The trail of who changed what: read by whoever keeps the order, and written only in their own name. Nobody given the area erases it.
  DROP POLICY IF EXISTS area_service_read ON public.church_service_program_changes;
  DROP POLICY IF EXISTS area_service_insert ON public.church_service_program_changes;
  CREATE POLICY area_service_read ON public.church_service_program_changes FOR SELECT TO authenticated USING (public.church_area(instance_id, 'service'));
  CREATE POLICY area_service_insert ON public.church_service_program_changes FOR INSERT TO authenticated WITH CHECK (public.church_area(instance_id, 'service') AND actor = auth.uid());
END $$;
NOTIFY pgrst, 'reload schema';
