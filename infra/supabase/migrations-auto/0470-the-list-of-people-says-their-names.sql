-- 0470: the list of a church's or a team's people says a person's name, not the front of their sign-in address (DR-2473, DR-2586).
--   0424 made that so on the rentals. The list that Access and every ministry team choose from still showed whatever the seat
--   held, and a seat made from an email held the front of the address. Where the seat has no real name, the name the person gave
--   is shown. A name an owner wrote stays as written, no row is changed, and who may read the list is untouched.
DO $$
DECLARE src text := pg_get_functiondef('public.list_instance_members(uuid)'::regprocedure); is_now text;
BEGIN
  IF position('name_they_gave' IN src) = 0 THEN
    is_now := regexp_replace(src, 'SELECT im\.user_id,(\s+)im\.display_name,',
      'SELECT im.user_id,\1CASE WHEN public.invited_name_ok(im.display_name, u.email::text) THEN im.display_name ELSE coalesce(public.name_they_gave(im.user_id), im.display_name) END,');
    IF is_now = src THEN RAISE EXCEPTION '0470: list_instance_members is not the one this knows'; END IF;
    EXECUTE is_now;
  END IF;
END $$;
NOTIFY pgrst, 'reload schema';
