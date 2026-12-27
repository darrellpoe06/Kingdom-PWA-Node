-- 0408: a class knows its children.
--
-- Darrell 2026-12-26: a place for teachers' and students' records, and an
-- understanding of the flock. Many children come on the van with no parent
-- there, so a child needs no account, and a parent's yes is noted, never a gate.
--
-- Who reads: the office (owner, admin) reads every class; a teacher reads only
-- the classes they are seated in; a child or a parent the office linked reads
-- that one child. Nobody else reads a name. Teachers correct a record; only the
-- office erases one, and the erasing is logged (0405).

BEGIN;

CREATE TABLE IF NOT EXISTS public.church_classes (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  name        text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 80),
  age_band    text NOT NULL DEFAULT 'child' CHECK (age_band IN ('little', 'child', 'youth', 'teen')),
  meets       text NOT NULL DEFAULT '' CHECK (char_length(meets) <= 80),
  active      boolean NOT NULL DEFAULT true,
  created_by  uuid DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS church_classes_instance_idx ON public.church_classes (instance_id);

CREATE TABLE IF NOT EXISTS public.church_class_teachers (
  class_id     uuid NOT NULL REFERENCES public.church_classes(id) ON DELETE CASCADE,
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 120),
  created_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (class_id, user_id)
);
CREATE INDEX IF NOT EXISTS church_class_teachers_user_idx ON public.church_class_teachers (user_id);

CREATE TABLE IF NOT EXISTS public.church_class_students (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id         uuid NOT NULL REFERENCES public.church_classes(id) ON DELETE CASCADE,
  first_name       text NOT NULL CHECK (char_length(btrim(first_name)) BETWEEN 1 AND 40),
  comes_by         text NOT NULL DEFAULT 'van' CHECK (comes_by IN ('van', 'family', 'other')),
  parent_yes       text NOT NULL DEFAULT 'sent' CHECK (parent_yes IN ('sent', 'told-us', 'not-yet')),
  user_id          uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  guardian_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  active           boolean NOT NULL DEFAULT true,
  added_by         uuid DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at       timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, class_id)
);
CREATE INDEX IF NOT EXISTS church_class_students_class_idx ON public.church_class_students (class_id);
CREATE INDEX IF NOT EXISTS church_class_students_user_idx ON public.church_class_students (user_id) WHERE user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS church_class_students_guardian_idx ON public.church_class_students (guardian_user_id) WHERE guardian_user_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.church_class_marks (
  student_id uuid NOT NULL,
  class_id   uuid NOT NULL,
  class_date date NOT NULL,
  present    boolean NOT NULL DEFAULT true,
  marked_by  uuid DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE SET NULL,
  marked_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, class_date),
  FOREIGN KEY (student_id, class_id) REFERENCES public.church_class_students (id, class_id) ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS church_class_marks_class_idx ON public.church_class_marks (class_id, class_date DESC);

-- One row each time a child reads or is tested, so a child is measured against
-- their own earlier work. taken_back is a teacher's correction, not an erasing.
CREATE TABLE IF NOT EXISTS public.church_class_reads (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id   uuid NOT NULL,
  class_id     uuid NOT NULL,
  lesson_id    text NOT NULL CHECK (char_length(lesson_id) BETWEEN 1 AND 120),
  lesson_title text NOT NULL DEFAULT '' CHECK (char_length(lesson_title) <= 200),
  read_on      date NOT NULL,
  score_pct    int CHECK (score_pct BETWEEN 0 AND 100),
  taken_back   boolean NOT NULL DEFAULT false,
  marked_by    uuid DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE SET NULL,
  marked_at    timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (student_id, class_id) REFERENCES public.church_class_students (id, class_id) ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS church_class_reads_class_idx ON public.church_class_reads (class_id, read_on);
CREATE INDEX IF NOT EXISTS church_class_reads_student_idx ON public.church_class_reads (student_id);

CREATE TABLE IF NOT EXISTS public.church_class_honors (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL,
  class_id   uuid NOT NULL,
  words      text NOT NULL CHECK (char_length(btrim(words)) BETWEEN 1 AND 160),
  given_on   date NOT NULL,
  taken_back boolean NOT NULL DEFAULT false,
  given_by   uuid DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE SET NULL,
  given_at   timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (student_id, class_id) REFERENCES public.church_class_students (id, class_id) ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS church_class_honors_class_idx ON public.church_class_honors (class_id, given_on DESC);
CREATE INDEX IF NOT EXISTS church_class_honors_student_idx ON public.church_class_honors (student_id);

-- The three questions every rule below asks.
CREATE OR REPLACE FUNCTION public.class_office(p_class uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM church_classes c JOIN instance_members m ON m.instance_id = c.instance_id
                  WHERE c.id = p_class AND m.user_id = auth.uid() AND m.role IN ('owner', 'admin'))
$$;

CREATE OR REPLACE FUNCTION public.class_teaches(p_class uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.class_office(p_class)
      OR EXISTS (SELECT 1 FROM church_class_teachers t WHERE t.class_id = p_class AND t.user_id = auth.uid())
$$;

CREATE OR REPLACE FUNCTION public.class_has_mine(p_class uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM church_class_students s WHERE s.class_id = p_class AND s.active AND auth.uid() IN (s.user_id, s.guardian_user_id))
$$;

CREATE OR REPLACE FUNCTION public.class_child_is_mine(p_student uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM church_class_students s WHERE s.id = p_student AND auth.uid() IN (s.user_id, s.guardian_user_id))
$$;

-- Linking a child to an account opens that account's lesson record to the
-- teacher, so only the office links, and only to a person of this church.
CREATE OR REPLACE FUNCTION public.class_student_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE linked boolean;
BEGIN
  linked := CASE WHEN TG_OP = 'INSERT' THEN NEW.user_id IS NOT NULL OR NEW.guardian_user_id IS NOT NULL
                 ELSE NEW.user_id IS DISTINCT FROM OLD.user_id OR NEW.guardian_user_id IS DISTINCT FROM OLD.guardian_user_id END;
  IF NOT linked OR NOT public.a_person_is_here() THEN RETURN NEW; END IF;
  IF NOT public.class_office(NEW.class_id) THEN
    RAISE EXCEPTION 'only the church office links a child to a sign-in' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF EXISTS (SELECT 1 FROM unnest(ARRAY[NEW.user_id, NEW.guardian_user_id]) u(id)
              WHERE u.id IS NOT NULL AND NOT EXISTS (
                SELECT 1 FROM instance_members m JOIN church_classes c ON c.instance_id = m.instance_id
                 WHERE c.id = NEW.class_id AND m.user_id = u.id)) THEN
    RAISE EXCEPTION 'that sign-in is not in this church' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS class_student_guard_t ON public.church_class_students;
CREATE TRIGGER class_student_guard_t BEFORE INSERT OR UPDATE ON public.church_class_students
  FOR EACH ROW EXECUTE FUNCTION public.class_student_guard();

-- The log says that a record was erased and by whom. It does not keep the name.
CREATE OR REPLACE FUNCTION public.class_student_erased() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c church_classes;
BEGIN
  IF public.a_person_is_here() THEN
    SELECT * INTO c FROM church_classes WHERE id = OLD.class_id;
    IF FOUND THEN PERFORM public.write_put_out(c.instance_id, 'class record erased', OLD.id, c.name, ''); END IF;
  END IF;
  RETURN OLD;
END $$;
DROP TRIGGER IF EXISTS class_student_erased_t ON public.church_class_students;
CREATE TRIGGER class_student_erased_t BEFORE DELETE ON public.church_class_students
  FOR EACH ROW EXECUTE FUNCTION public.class_student_erased();

-- What linked children read in the app, for the people who may see that child.
CREATE OR REPLACE FUNCTION public.class_app_reads(p_class uuid)
RETURNS TABLE (student_id uuid, lesson_id text, read_on date, score_pct int)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT s.id, r.lesson_id, (coalesce(r.completed_at, r.quiz_at, r.updated_at) AT TIME ZONE 'America/Chicago')::date, r.quiz_pct
    FROM church_class_students s JOIN learner_lesson_records r ON r.user_id = s.user_id
   WHERE s.class_id = p_class AND s.active AND (r.completed_at IS NOT NULL OR r.quiz_pct IS NOT NULL)
     AND (public.class_teaches(p_class) OR auth.uid() IN (s.user_id, s.guardian_user_id))
$$;

-- What the class did together, for a child or a parent who may not read the
-- other children. Honors are shared; a score is only ever shared as the whole
-- class's average, and only once three children are in it.
CREATE OR REPLACE FUNCTION public.class_together(p_class uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH every AS (
    SELECT r.student_id, r.lesson_id, r.score_pct FROM church_class_reads r JOIN church_class_students s ON s.id = r.student_id AND s.active
     WHERE r.class_id = p_class AND NOT r.taken_back
    UNION ALL
    SELECT s.id, l.lesson_id, l.quiz_pct FROM church_class_students s JOIN learner_lesson_records l ON l.user_id = s.user_id
     WHERE s.class_id = p_class AND s.active AND (l.completed_at IS NOT NULL OR l.quiz_pct IS NOT NULL)
  ), best AS (SELECT student_id, lesson_id, max(score_pct) AS pct FROM every GROUP BY 1, 2)
  SELECT CASE WHEN public.class_teaches(p_class) OR public.class_has_mine(p_class) THEN jsonb_build_object(
    'children', (SELECT count(*) FROM church_class_students WHERE class_id = p_class AND active),
    'lessons', (SELECT count(*) FROM best),
    'average', (SELECT CASE WHEN count(DISTINCT student_id) >= 3 THEN round(avg(pct)) END FROM best WHERE pct IS NOT NULL),
    'honors', (SELECT coalesce(jsonb_agg(jsonb_build_object('name', h.first_name, 'words', h.words, 'on', h.given_on) ORDER BY h.given_on DESC, h.given_at DESC), '[]'::jsonb)
                 FROM (SELECT s.first_name, x.words, x.given_on, x.given_at FROM church_class_honors x JOIN church_class_students s ON s.id = x.student_id AND s.active
                        WHERE x.class_id = p_class AND NOT x.taken_back ORDER BY x.given_on DESC, x.given_at DESC LIMIT 20) h)
  ) END
$$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['class_office(uuid)', 'class_teaches(uuid)', 'class_has_mine(uuid)', 'class_child_is_mine(uuid)', 'class_app_reads(uuid)', 'class_together(uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
REVOKE ALL ON FUNCTION public.class_student_guard() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.class_student_erased() FROM PUBLIC, anon, authenticated;

ALTER TABLE public.church_classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_class_teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_class_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_class_marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_class_reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_class_honors ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.church_classes, public.church_class_teachers, public.church_class_students, public.church_class_marks, public.church_class_reads, public.church_class_honors FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.church_classes, public.church_class_teachers, public.church_class_students, public.church_class_marks, public.church_class_reads, public.church_class_honors TO authenticated;

DROP POLICY IF EXISTS church_classes_read ON public.church_classes;
CREATE POLICY church_classes_read ON public.church_classes FOR SELECT TO authenticated
  USING (coalesce(user_role_in_instance(instance_id), '') IN ('owner', 'admin') OR public.class_teaches(id) OR public.class_has_mine(id));
DROP POLICY IF EXISTS church_classes_add ON public.church_classes;
CREATE POLICY church_classes_add ON public.church_classes FOR INSERT TO authenticated
  WITH CHECK (coalesce(user_role_in_instance(instance_id), '') IN ('owner', 'admin'));
DROP POLICY IF EXISTS church_classes_change ON public.church_classes;
CREATE POLICY church_classes_change ON public.church_classes FOR UPDATE TO authenticated
  USING (coalesce(user_role_in_instance(instance_id), '') IN ('owner', 'admin'))
  WITH CHECK (coalesce(user_role_in_instance(instance_id), '') IN ('owner', 'admin'));
DROP POLICY IF EXISTS church_classes_erase ON public.church_classes;
CREATE POLICY church_classes_erase ON public.church_classes FOR DELETE TO authenticated
  USING (coalesce(user_role_in_instance(instance_id), '') IN ('owner', 'admin'));

DROP POLICY IF EXISTS church_class_teachers_read ON public.church_class_teachers;
CREATE POLICY church_class_teachers_read ON public.church_class_teachers FOR SELECT TO authenticated
  USING (public.class_teaches(class_id) OR public.class_has_mine(class_id));
DROP POLICY IF EXISTS church_class_teachers_add ON public.church_class_teachers;
CREATE POLICY church_class_teachers_add ON public.church_class_teachers FOR INSERT TO authenticated
  WITH CHECK (public.class_office(class_id));
DROP POLICY IF EXISTS church_class_teachers_change ON public.church_class_teachers;
CREATE POLICY church_class_teachers_change ON public.church_class_teachers FOR UPDATE TO authenticated
  USING (public.class_office(class_id)) WITH CHECK (public.class_office(class_id));
DROP POLICY IF EXISTS church_class_teachers_erase ON public.church_class_teachers;
CREATE POLICY church_class_teachers_erase ON public.church_class_teachers FOR DELETE TO authenticated
  USING (public.class_office(class_id));

DROP POLICY IF EXISTS church_class_students_read ON public.church_class_students;
CREATE POLICY church_class_students_read ON public.church_class_students FOR SELECT TO authenticated
  USING (public.class_teaches(class_id) OR auth.uid() IN (user_id, guardian_user_id));
DROP POLICY IF EXISTS church_class_students_add ON public.church_class_students;
CREATE POLICY church_class_students_add ON public.church_class_students FOR INSERT TO authenticated
  WITH CHECK (public.class_teaches(class_id));
DROP POLICY IF EXISTS church_class_students_change ON public.church_class_students;
CREATE POLICY church_class_students_change ON public.church_class_students FOR UPDATE TO authenticated
  USING (public.class_teaches(class_id)) WITH CHECK (public.class_teaches(class_id));
DROP POLICY IF EXISTS church_class_students_erase ON public.church_class_students;
CREATE POLICY church_class_students_erase ON public.church_class_students FOR DELETE TO authenticated
  USING (public.class_office(class_id));

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['church_class_marks', 'church_class_reads', 'church_class_honors'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_read', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (public.class_teaches(class_id) OR public.class_child_is_mine(student_id))', t || '_read', t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_add', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR INSERT TO authenticated WITH CHECK (public.class_teaches(class_id))', t || '_add', t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_change', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR UPDATE TO authenticated USING (public.class_teaches(class_id)) WITH CHECK (public.class_teaches(class_id))', t || '_change', t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_erase', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR DELETE TO authenticated USING (public.class_office(class_id))', t || '_erase', t);
  END LOOP;
END $$;

-- A view-only seat and an assistant's seat are held out of the new tables, as out of every other.
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();

COMMIT;

NOTIFY pgrst, 'reload schema';
