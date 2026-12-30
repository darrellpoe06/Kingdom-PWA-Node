-- 0417: a title, a first name and a last name, kept once on the person and used in every ministry (DR-2457).
--
--   A person keeps their own first and last name, and it follows them to every space they are in.
--   A church's office sets the title, and may correct the name, in that church only. A title is an honor the church gives:
--   nobody gives it to themselves, and it opens nothing.
--   What is shown is put together here, so the title is never lost when a profile is saved and never written twice.
BEGIN;
SET LOCAL check_function_bodies = off;

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS first_name text CHECK (char_length(first_name) <= 60);
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_name text CHECK (char_length(last_name) <= 60);
ALTER TABLE public.instance_members ADD COLUMN IF NOT EXISTS honor_title text CHECK (char_length(honor_title) <= 40);
ALTER TABLE public.instance_members ADD COLUMN IF NOT EXISTS first_name text CHECK (char_length(first_name) <= 60);
ALTER TABLE public.instance_members ADD COLUMN IF NOT EXISTS last_name text CHECK (char_length(last_name) <= 60);

CREATE OR REPLACE FUNCTION public.church_titles() RETURNS text[] LANGUAGE sql IMMUTABLE AS $$
  SELECT ARRAY['Bishop', 'Assistant Pastor', 'Pastor', 'Elder', 'Minister', 'Deacon', 'Deaconess', 'Mother', 'Brother', 'Sister']
$$;
/* The title a written name opens with, or null. 'Deacon Sam Hill' is Deacon; 'Bishop' alone is somebody's name. */
CREATE OR REPLACE FUNCTION public.title_in(p_name text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT t FROM unnest(church_titles()) t WHERE lower(btrim(p_name)) LIKE lower(t) || ' %' ORDER BY length(t) DESC LIMIT 1
$$;

-- Not SECURITY DEFINER on purpose: current_user tells a person's own write from a function's.
CREATE OR REPLACE FUNCTION public.member_name_shown() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
DECLARE was text; base text := btrim(coalesce(NEW.display_name, ''));
BEGIN
  IF TG_OP = 'UPDATE' THEN was := OLD.honor_title; END IF;
  IF current_user IN ('authenticated', 'anon') THEN NEW.honor_title := was; END IF;
  NEW.honor_title := nullif(btrim(coalesce(NEW.honor_title, '')), '');
  IF was IS NOT NULL AND lower(base) LIKE lower(was) || ' %' THEN base := btrim(substr(base, length(was) + 2)); END IF;
  IF NEW.honor_title IS NOT NULL AND base <> '' AND lower(base) NOT LIKE lower(NEW.honor_title) || ' %' THEN base := NEW.honor_title || ' ' || base; END IF;
  IF base <> '' THEN NEW.display_name := left(base, 120); END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS member_name_shown ON public.instance_members;
CREATE TRIGGER member_name_shown BEFORE INSERT OR UPDATE OF display_name, honor_title ON public.instance_members
  FOR EACH ROW EXECUTE FUNCTION public.member_name_shown();

-- One name on every list of that church: the bus, each ministry and the choir say what the church says.
CREATE OR REPLACE FUNCTION public.member_name_follows() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t text;
BEGIN
  IF NEW.user_id IS NULL OR NEW.display_name IS NULL OR NEW.display_name IS NOT DISTINCT FROM OLD.display_name
     OR NOT EXISTS (SELECT 1 FROM instances i WHERE i.id = NEW.instance_id AND i.instance_type = 'church') THEN RETURN NULL; END IF;
  FOREACH t IN ARRAY ARRAY['bus_drivers', 'ministry_members', 'choir_members'] LOOP
    CONTINUE WHEN to_regclass('public.' || t) IS NULL;
    EXECUTE format('UPDATE public.%I SET display_name = $1 WHERE instance_id = $2 AND user_id = $3 AND display_name IS DISTINCT FROM $1', t)
      USING NEW.display_name, NEW.instance_id, NEW.user_id;
  END LOOP;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS member_name_follows ON public.instance_members;
CREATE TRIGGER member_name_follows AFTER UPDATE OF display_name, honor_title ON public.instance_members
  FOR EACH ROW EXECUTE FUNCTION public.member_name_follows();

-- The office typed 'Deacon Sam Hill' on the bus list. When he signs in, the title it typed is kept on him.
CREATE OR REPLACE FUNCTION public.bus_title_kept() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.user_id IS NOT NULL AND title_in(NEW.display_name) IS NOT NULL THEN
    UPDATE instance_members SET honor_title = title_in(NEW.display_name)
     WHERE instance_id = NEW.instance_id AND user_id = NEW.user_id AND honor_title IS NULL;
  END IF;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS bus_title_kept ON public.bus_drivers;
CREATE TRIGGER bus_title_kept AFTER INSERT OR UPDATE OF user_id ON public.bus_drivers FOR EACH ROW EXECUTE FUNCTION public.bus_title_kept();
UPDATE public.instance_members m SET honor_title = public.title_in(d.display_name)
  FROM public.bus_drivers d WHERE d.instance_id = m.instance_id AND d.user_id = m.user_id AND m.honor_title IS NULL AND public.title_in(d.display_name) IS NOT NULL;

/* My own first and last name, everywhere I am. What is shown is saved with the rest of the profile. */
CREATE OR REPLACE FUNCTION public.set_my_name(p_first text, p_last text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me uuid := auth.uid(); f text := left(btrim(coalesce(p_first, '')), 60); l text := left(btrim(coalesce(p_last, '')), 60);
BEGIN
  IF me IS NULL OR f = '' THEN RETURN false; END IF;
  INSERT INTO profiles (user_id, display_name, first_name, last_name) VALUES (me, left(btrim(f || ' ' || l), 80), f, nullif(l, ''))
  ON CONFLICT (user_id) DO UPDATE SET first_name = excluded.first_name, last_name = excluded.last_name, updated_at = now();
  UPDATE instance_members SET first_name = f, last_name = nullif(l, '') WHERE user_id = me;
  RETURN true;
END $$;

/* The church's office: the title, and the name as the church writes it. In this church only. */
CREATE OR REPLACE FUNCTION public.church_set_person_name(p_instance uuid, p_person uuid, p_title text, p_first text, p_last text) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE f text := left(btrim(coalesce(p_first, '')), 60); l text := left(btrim(coalesce(p_last, '')), 60); t text; shown text; old_role text; mine text := user_role_in_instance(p_instance);
BEGIN
  IF NOT coalesce(church_office(p_instance), false) OR NOT EXISTS (SELECT 1 FROM instances WHERE id = p_instance AND instance_type = 'church') THEN
    RAISE EXCEPTION 'the church office sets a title' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF f = '' THEN RAISE EXCEPTION 'a first name is needed' USING ERRCODE = 'check_violation'; END IF;
  SELECT x INTO t FROM unnest(church_titles()) x WHERE lower(x) = lower(btrim(coalesce(p_title, '')));
  IF t IS NULL AND btrim(coalesce(p_title, '')) <> '' THEN RAISE EXCEPTION 'that is not one of the church''s titles' USING ERRCODE = 'check_violation'; END IF;
  SELECT role INTO old_role FROM instance_members WHERE instance_id = p_instance AND user_id = p_person FOR UPDATE;
  IF old_role IS NULL THEN RAISE EXCEPTION 'that person is not in this church' USING ERRCODE = 'check_violation'; END IF;
  -- An owner's own line is the owner's to change.
  IF old_role = 'owner' AND mine <> 'owner' THEN RAISE EXCEPTION 'only an owner changes an owner''s name' USING ERRCODE = 'insufficient_privilege'; END IF;
  UPDATE instance_members SET honor_title = t, first_name = f, last_name = nullif(l, ''), display_name = btrim(f || ' ' || l)
   WHERE instance_id = p_instance AND user_id = p_person RETURNING display_name INTO shown;
  INSERT INTO audit_log (instance_id, user_id, action, entity_type, entity_id, to_value, note)
  VALUES (p_instance, auth.uid(), 'update', 'member_name', p_person, jsonb_build_object('title', t, 'shown', shown), 'church_set_person_name');
  RETURN shown;
END $$;

/* The church's people by name, for its office. */
CREATE OR REPLACE FUNCTION public.church_names(p_instance uuid)
RETURNS TABLE (user_id uuid, title text, first_name text, last_name text, shown text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT m.user_id, m.honor_title, coalesce(m.first_name, p.first_name), CASE WHEN m.first_name IS NULL THEN p.last_name ELSE m.last_name END, m.display_name
    FROM instance_members m JOIN instances i ON i.id = m.instance_id AND i.instance_type = 'church' LEFT JOIN profiles p ON p.user_id = m.user_id
   WHERE m.instance_id = p_instance AND public.church_office(p_instance)
$$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['set_my_name(text, text)', 'church_set_person_name(uuid, uuid, text, text, text)', 'church_names(uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
COMMIT;
NOTIFY pgrst, 'reload schema';
