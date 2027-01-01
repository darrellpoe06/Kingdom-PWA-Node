-- 0471: a person's own name is kept on every list, not the front of their sign-in address (DR-2590, DR-2457).
--   0470 made the list a team is picked from say the name. The seat, and every team row copied from it, still held the sign-in name.
--   Here the seat itself takes the name the person gave, and the bus, each ministry and the choir follow it (0417).
--   A name somebody wrote is never replaced, a title stays, and a person who never gave a name is left as they are.
BEGIN;
SET LOCAL check_function_bodies = off;

/* What a seat should say: the name it holds if that is a name, else the one they gave, else what it held. */
CREATE OR REPLACE FUNCTION public.name_for_a_seat(p_user uuid, p_held text, p_title text) RETURNS text
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE base text := btrim(coalesce(p_held, ''));
BEGIN
  IF p_user IS NULL THEN RETURN p_held; END IF;
  IF p_title IS NOT NULL AND lower(base) LIKE lower(p_title) || ' %' THEN base := btrim(substr(base, length(p_title) + 2)); END IF;
  IF coalesce(public.invited_name_ok(base, (SELECT u.email::text FROM auth.users u WHERE u.id = p_user)), false) THEN RETURN p_held; END IF;
  RETURN coalesce(public.name_they_gave(p_user), p_held);
END $$;
REVOKE ALL ON FUNCTION public.name_for_a_seat(uuid, text, text) FROM PUBLIC, anon, authenticated;

/* Runs before member_name_shown (triggers go in name order), which then puts the title back in front. */
CREATE OR REPLACE FUNCTION public.a_seat_says_their_name() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  NEW.display_name := name_for_a_seat(NEW.user_id, NEW.display_name, NEW.honor_title);
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.a_seat_says_their_name() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS a_seat_says_their_name ON public.instance_members;
CREATE TRIGGER a_seat_says_their_name BEFORE INSERT OR UPDATE OF display_name ON public.instance_members
  FOR EACH ROW EXECUTE FUNCTION public.a_seat_says_their_name();

/* They put their name in later: every seat still holding a sign-in name asks again, by the same rule. */
CREATE OR REPLACE FUNCTION public.own_name_reaches_their_seats() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE instance_members m SET display_name = m.display_name
   WHERE m.user_id = ANY (accounts_of_person(NEW.user_id)) AND name_for_a_seat(m.user_id, m.display_name, m.honor_title) IS DISTINCT FROM m.display_name;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.own_name_reaches_their_seats() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS own_name_reaches_their_seats ON public.profiles;
CREATE TRIGGER own_name_reaches_their_seats AFTER INSERT OR UPDATE OF first_name, last_name, display_name ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.own_name_reaches_their_seats();

-- Every seat that holds a sign-in name today. The team rows follow by themselves.
UPDATE public.instance_members m SET display_name = m.display_name
 WHERE public.name_for_a_seat(m.user_id, m.display_name, m.honor_title) IS DISTINCT FROM m.display_name;
-- And a team row whose seat was already named, but which still holds the sign-in name.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['bus_drivers', 'ministry_members', 'choir_members'] LOOP
    CONTINUE WHEN to_regclass('public.' || t) IS NULL;
    EXECUTE format('UPDATE public.%I r SET display_name = m.display_name FROM instance_members m JOIN auth.users u ON u.id = m.user_id
      WHERE m.instance_id = r.instance_id AND m.user_id = r.user_id AND m.display_name IS DISTINCT FROM r.display_name
        AND NOT coalesce(public.invited_name_ok(r.display_name, u.email::text), false) AND public.invited_name_ok(m.display_name, u.email::text)', t);
  END LOOP;
END $$;
COMMIT;
NOTIFY pgrst, 'reload schema';
