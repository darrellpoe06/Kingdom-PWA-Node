-- =============================================================================
-- 0409 — a certificate names its lessons (DR-2432)
-- =============================================================================
-- Darrell 2026-12-27: the Institute decides which lessons, and how many, must
-- be passed. Before this, institute_completion (0325) counted a whole course
-- as passed when ONE lesson in it had a passed quiz, and the list a student was
-- held to was the one their own browser sent.
--
--   institute_cores           one row per church and program: the exact lessons
--                             the certificate requires, written by the OFFICE
--                             when the Bishop approves them. Anyone may read it.
--   institute_enrollments     gains lesson_ids: copied from the approved row by
--                             the server when the person applies, never taken
--                             from the browser and never changed afterwards.
--   institute_completion      when an enrollment carries lesson_ids, EVERY one
--                             must have a passed quiz. One that carries none
--                             keeps the older rule. Nothing required is never
--                             complete.
--
-- IDEMPOTENT; applies twice in CI.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.institute_cores (
  instance_id  uuid NOT NULL REFERENCES public.instances (id) ON DELETE CASCADE,
  program_key  text NOT NULL CHECK (length(program_key) BETWEEN 1 AND 80),
  version      text NOT NULL CHECK (length(version) BETWEEN 1 AND 40),
  lesson_ids   text[] NOT NULL CHECK (cardinality(lesson_ids) BETWEEN 1 AND 200),
  approved_by  uuid DEFAULT auth.uid() REFERENCES auth.users (id) ON DELETE SET NULL,
  approved_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (instance_id, program_key)
);
ALTER TABLE public.institute_cores ENABLE ROW LEVEL SECURITY;

-- READ: anyone. What a certificate requires is public.
DROP POLICY IF EXISTS institute_cores_public_read ON public.institute_cores;
CREATE POLICY institute_cores_public_read
  ON public.institute_cores FOR SELECT
  USING (true);

-- WRITE: the church office, in its own name.
DROP POLICY IF EXISTS institute_cores_office_insert ON public.institute_cores;
CREATE POLICY institute_cores_office_insert
  ON public.institute_cores FOR INSERT TO authenticated
  WITH CHECK (public.institute_is_office(instance_id) AND approved_by = (SELECT auth.uid()));
DROP POLICY IF EXISTS institute_cores_office_update ON public.institute_cores;
CREATE POLICY institute_cores_office_update
  ON public.institute_cores FOR UPDATE TO authenticated
  USING (public.institute_is_office(instance_id))
  WITH CHECK (public.institute_is_office(instance_id) AND approved_by = (SELECT auth.uid()));
DROP POLICY IF EXISTS institute_cores_office_delete ON public.institute_cores;
CREATE POLICY institute_cores_office_delete
  ON public.institute_cores FOR DELETE TO authenticated
  USING (public.institute_is_office(instance_id));
GRANT SELECT ON public.institute_cores TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.institute_cores TO authenticated;

ALTER TABLE public.institute_enrollments
  ADD COLUMN IF NOT EXISTS lesson_ids text[] NOT NULL DEFAULT '{}';

-- The server writes the list; the browser cannot send one, shorten one or swap one.
CREATE OR REPLACE FUNCTION public.institute_enrollment_keeps_its_core()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.lesson_ids := coalesce(
      (SELECT c.lesson_ids FROM public.institute_cores c
        WHERE c.instance_id = NEW.instance_id AND c.program_key = NEW.program_key), '{}');
  ELSE
    NEW.lesson_ids := OLD.lesson_ids;
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS institute_enrollment_keeps_its_core ON public.institute_enrollments;
CREATE TRIGGER institute_enrollment_keeps_its_core
  BEFORE INSERT OR UPDATE ON public.institute_enrollments
  FOR EACH ROW EXECUTE FUNCTION public.institute_enrollment_keeps_its_core();

CREATE OR REPLACE FUNCTION public.institute_completion(p_enrollment uuid)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  e           public.institute_enrollments%ROWTYPE;
  v_floor     int;
  v_present   int;
  v_missing   text[] := '{}';
  v_lessons   text[] := '{}';
  v_required  int;
BEGIN
  SELECT * INTO e FROM public.institute_enrollments WHERE id = p_enrollment;
  IF NOT FOUND THEN RAISE EXCEPTION 'no such enrollment'; END IF;
  -- Only the student and the office may ask.
  IF (SELECT auth.uid()) IS NULL
     OR NOT (e.user_id = (SELECT auth.uid()) OR public.institute_is_office(e.instance_id)) THEN
    RAISE EXCEPTION 'not yours to read';
  END IF;
  SELECT coalesce(s.attendance_floor, 0) INTO v_floor
    FROM public.institute_settings s WHERE s.instance_id = e.instance_id;
  v_floor := coalesce(v_floor, 0);
  SELECT count(*) INTO v_present
    FROM public.institute_attendance a
    WHERE a.enrollment_id = e.id AND a.present;
  IF cardinality(e.lesson_ids) > 0 THEN
    v_required := cardinality(e.lesson_ids);
    SELECT coalesce(array_agg(k ORDER BY n), '{}') INTO v_lessons
      FROM unnest(e.lesson_ids) WITH ORDINALITY AS t(k, n)
      WHERE NOT EXISTS (
        SELECT 1 FROM public.learner_lesson_records r
        WHERE r.user_id = e.user_id AND r.lesson_id = k AND r.quiz_passed
      );
  ELSE
    v_required := cardinality(e.course_keys);
    SELECT coalesce(array_agg(k), '{}') INTO v_missing
      FROM unnest(e.course_keys) AS k
      WHERE NOT EXISTS (
        SELECT 1 FROM public.learner_lesson_records r
        WHERE r.user_id = e.user_id AND r.course_key = k AND r.quiz_passed
      );
  END IF;
  RETURN jsonb_build_object(
    'complete', (v_required > 0 AND cardinality(v_missing) = 0 AND cardinality(v_lessons) = 0
                 AND v_present >= v_floor AND e.status IN ('accepted', 'completed')),
    'status', e.status,
    'coursesMissing', to_jsonb(v_missing),
    'lessonsRequired', cardinality(e.lesson_ids),
    'lessonsMissing', to_jsonb(v_lessons),
    'present', v_present,
    'floor', v_floor
  );
END;
$$;
REVOKE ALL ON FUNCTION public.institute_completion(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.institute_completion(uuid) TO authenticated;

-- -----------------------------------------------------------------------------
-- A lesson's whole name fits. Eleven lessons carry ids of 121 to 139 letters;
-- the record allowed 120, so a grade earned in any of them was refused on the
-- account (measured 2026-12-27) and stayed only on the person's own device. A
-- shared link's record allowed 128, so five of them could not be shared either.
-- -----------------------------------------------------------------------------
DO $$
DECLARE
  t text;
  k record;
BEGIN
  FOREACH t IN ARRAY ARRAY['learner_lesson_records', 'tlc_lesson_assignments', 'church_class_reads', 'church_class_marks', 'lesson_shares'] LOOP
    IF to_regclass('public.' || t) IS NULL THEN CONTINUE; END IF;
    IF NOT EXISTS (
      SELECT 1 FROM pg_attribute WHERE attrelid = to_regclass('public.' || t) AND attname = 'lesson_id' AND NOT attisdropped
    ) THEN CONTINUE; END IF;
    FOR k IN
      SELECT conname FROM pg_constraint
      WHERE conrelid = ('public.' || t)::regclass AND contype = 'c'
        AND pg_get_constraintdef(oid) LIKE '%length(lesson_id)%'
    LOOP
      EXECUTE format('ALTER TABLE public.%I DROP CONSTRAINT %I', t, k.conname);
    END LOOP;
    EXECUTE format('ALTER TABLE public.%I ADD CONSTRAINT %I CHECK (length(lesson_id) BETWEEN 1 AND 200)', t, t || '_lesson_id_len');
  END LOOP;
END $$;

-- A viewer reads and never writes, and an assistant stays in their own office, on the new table too.
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
