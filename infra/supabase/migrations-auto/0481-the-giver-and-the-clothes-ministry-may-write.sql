-- =============================================================================
-- 0481 -- the person giving clothes and whoever runs the clothes ministry may message each other (DR-2617)
-- =============================================================================
-- Darrell, 2026-12-31: "be able to send something to Deacon Smith as a message through the app so they can communicate through DM."
-- 0096's rule as 0386 left it (DR-0181, DR-0076, DR-2328), word for word, with one more way in: clothes_between() (0480). Somebody who was cut off stays cut off. IDEMPOTENT.
-- =============================================================================
BEGIN;
SET LOCAL check_function_bodies = off;
CREATE OR REPLACE FUNCTION public.users_can_dm(instance_uuid uuid, other uuid)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE me uuid := auth.uid(); both_members boolean;
BEGIN
  IF me IS NULL OR other IS NULL OR me = other THEN RETURN false; END IF;
  -- Giving or choosing clothes, and whoever runs that ministry (0480). A person nobody has added to the church yet may still be giving.
  IF to_regclass('public.church_clothes_takes') IS NOT NULL THEN
    IF NOT dm_cut_between(me, other) AND clothes_between(instance_uuid, me, other) THEN RETURN true; END IF;
  END IF;
  SELECT EXISTS (SELECT 1 FROM instance_members WHERE instance_id = instance_uuid AND user_id = me)
     AND EXISTS (SELECT 1 FROM instance_members WHERE instance_id = instance_uuid AND user_id = other) INTO both_members;
  IF NOT both_members THEN RETURN false; END IF;
  IF dm_cut_between(me, other) THEN RETURN false; END IF;
  IF user_role_in_instance(instance_uuid) IN ('owner','admin') THEN RETURN true; END IF;
  IF EXISTS (SELECT 1 FROM instance_members WHERE instance_id = instance_uuid AND user_id = other AND role IN ('owner','admin')) THEN RETURN true; END IF;
  IF user_on_any_roster(instance_uuid, me) AND user_on_any_roster(instance_uuid, other) THEN RETURN true; END IF;
  RETURN open_to_members(instance_uuid, me) AND open_to_members(instance_uuid, other);
END
$$;
COMMIT;
NOTIFY pgrst, 'reload schema';
