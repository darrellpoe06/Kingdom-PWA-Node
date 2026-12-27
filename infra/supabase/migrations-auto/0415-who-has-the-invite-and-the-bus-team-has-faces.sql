-- 0415: the list says who has been handed an invite and where it stands, and people see who the bus team is (DR-2454).
--
--   invite_made_at, invite_sent_at, invite_sent_by, connected_at   written by the database, never typed by a person.
--   bus_invite_handed()  the office passed the invite on, and how. The app cannot know that it was read, and never says so.
--   bus_team()           names, jobs and pictures. Someone in the church sees the team. Someone who is not sees the
--                        coordinator's name, and the driver given to their own ride. Never a phone, an email or a note.
BEGIN;
SET LOCAL check_function_bodies = off;

ALTER TABLE public.bus_drivers ADD COLUMN IF NOT EXISTS invite_made_at timestamptz;
ALTER TABLE public.bus_drivers ADD COLUMN IF NOT EXISTS invite_sent_at timestamptz;
ALTER TABLE public.bus_drivers ADD COLUMN IF NOT EXISTS invite_sent_by text;
ALTER TABLE public.bus_drivers ADD COLUMN IF NOT EXISTS connected_at timestamptz;
UPDATE public.bus_drivers SET invite_made_at = invite_until - interval '14 days' WHERE invite_until IS NOT NULL AND invite_made_at IS NULL;

-- Not SECURITY DEFINER on purpose, as bus_driver_guard(): current_user tells a person's own write from a function's.
CREATE OR REPLACE FUNCTION public.bus_driver_marks() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_user = 'authenticated' THEN
    IF TG_OP = 'INSERT' THEN
      NEW.invite_made_at := NULL; NEW.invite_sent_at := NULL; NEW.invite_sent_by := NULL; NEW.connected_at := NULL;
    ELSE
      NEW.invite_made_at := OLD.invite_made_at; NEW.invite_sent_at := OLD.invite_sent_at;
      NEW.invite_sent_by := OLD.invite_sent_by; NEW.connected_at := OLD.connected_at;
    END IF;
  END IF;
  IF TG_OP = 'UPDATE' THEN
    -- A new invite ends the last one, so whether it was handed over starts again.
    IF NEW.invite_hash IS NOT NULL AND NEW.invite_hash IS DISTINCT FROM OLD.invite_hash THEN
      NEW.invite_made_at := now(); NEW.invite_sent_at := NULL; NEW.invite_sent_by := NULL;
    END IF;
    IF NEW.user_id IS NOT NULL AND OLD.user_id IS NULL THEN NEW.connected_at := now(); END IF;
    IF NEW.user_id IS NULL THEN NEW.connected_at := NULL; END IF;
  ELSIF NEW.user_id IS NOT NULL THEN NEW.connected_at := now();
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS bus_driver_marks ON public.bus_drivers;
CREATE TRIGGER bus_driver_marks BEFORE INSERT OR UPDATE ON public.bus_drivers FOR EACH ROW EXECUTE FUNCTION public.bus_driver_marks();

CREATE OR REPLACE FUNCTION public.bus_invite_handed(p_driver uuid, p_how text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE place uuid;
BEGIN
  SELECT instance_id INTO place FROM bus_drivers WHERE id = p_driver;
  IF place IS NULL OR NOT coalesce(church_office(place), false) OR coalesce(p_how, '') NOT IN ('shared', 'copied', 'text', 'email') THEN RETURN false; END IF;
  UPDATE bus_drivers SET invite_sent_at = now(), invite_sent_by = p_how WHERE id = p_driver AND user_id IS NULL AND invite_hash IS NOT NULL;
  RETURN FOUND;
END $$;

CREATE OR REPLACE FUNCTION public.bus_team(p_church text DEFAULT 'colg')
RETURNS TABLE (id uuid, name text, job text, picture text, mine boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH church AS (
    SELECT i.id, coalesce(user_in_instance(i.id), false) AS inside FROM instances i
     WHERE auth.uid() IS NOT NULL AND i.slug = lower(btrim(p_church)) AND i.instance_type = 'church'
  ), rides AS (
    SELECT DISTINCT r.assigned_driver_id FROM bus_ride_requests r JOIN church c ON c.id = r.instance_id
     WHERE r.requested_by = auth.uid() AND r.status IN ('acknowledged', 'scheduled') AND r.assigned_driver_id IS NOT NULL
  )
  SELECT d.id, d.display_name, d.driver_role,
         CASE WHEN c.inside OR EXISTS (SELECT 1 FROM rides x WHERE x.assigned_driver_id = d.id) THEN p.photo_thumb END,
         EXISTS (SELECT 1 FROM rides x WHERE x.assigned_driver_id = d.id)
    FROM church c JOIN bus_drivers d ON d.instance_id = c.id AND d.active LEFT JOIN profiles p ON p.user_id = d.user_id
   WHERE c.inside OR d.driver_role = 'coordinator' OR EXISTS (SELECT 1 FROM rides x WHERE x.assigned_driver_id = d.id)
   ORDER BY array_position(ARRAY['coordinator', 'assistant', 'dispatch', 'driver'], d.driver_role), d.display_name
   LIMIT 60
$$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['bus_invite_handed(uuid, text)', 'bus_team(text)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
COMMIT;
NOTIFY pgrst, 'reload schema';
