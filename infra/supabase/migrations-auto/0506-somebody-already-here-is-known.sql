-- 0506: somebody already in the church who signs in a new way is known, before anybody brings them in twice (DR-2669).
--   Darrell, 2027-01-01, 6:09 PM: "He's literally in a leadership role inside the app. Something's going on. Find it and fix it."
--   Google was turned on that morning. A leader who had used his cell and PIN since September tapped Google, and Google knows no cell
--   number, so he got a second account. The office was shown a new person and was not told the name was already in the church:
--   0450 compared names only with records tied to nobody, and 0425's look across accounts is on another page.
-- A name asks and a person answers, as in DR-2473 and DR-2524: nothing is joined by a likeness. Joining is 0427's own, unchanged.
BEGIN;

CREATE TABLE IF NOT EXISTS public.church_two_people (
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  one uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  two uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  said_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (instance_id, one, two), CHECK (one < two)
);
ALTER TABLE public.church_two_people ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.church_two_people FROM PUBLIC, anon, authenticated;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();

/* Who signed in, or is in the church, and carries the name of somebody else already in it. The church office alone. `serves` is what
   the other one already does; `mine_to_join` is whether the reader may make them one (the platform's owner, 0424). */
CREATE OR REPLACE FUNCTION public.church_already_here() RETURNS TABLE (user_id uuid, name text, waiting boolean, member_id uuid, member_name text, serves text[], since timestamptz, mine_to_join boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  WITH church AS (SELECT i.id FROM instances i WHERE i.slug = 'colg' AND i.instance_type = 'church' AND church_office(i.id)),
  inside AS (SELECT m.user_id AS who, m.instance_id, coalesce(name_they_gave(m.user_id), m.display_name) AS nm, u.created_at, ARRAY[name_likeness(m.display_name), name_likeness(name_they_gave(m.user_id))] AS likes
               FROM instance_members m JOIN church ON church.id = m.instance_id JOIN auth.users u ON u.id = m.user_id WHERE u.email NOT LIKE '%@joined.poetech.us'),
  new_ AS (SELECT n.user_id AS who, n.name AS nm, u.created_at, ARRAY[name_likeness(n.name)] AS likes, true AS waiting FROM church_newcomers() n JOIN auth.users u ON u.id = n.user_id
           UNION ALL SELECT i.who, i.nm, i.created_at, i.likes, false FROM inside i),
  pair AS (SELECT n.who, n.nm, n.waiting, i.who AS other, i.nm AS other_nm, i.instance_id, i.created_at
             FROM new_ n JOIN inside i ON i.who <> n.who AND n.likes && array_remove(i.likes, NULL) AND NOT (i.who = ANY (accounts_of_person(n.who)))
              -- Of two already in the church, the newer one is asked about, once.
              AND (n.waiting OR (n.created_at, n.who) > (i.created_at, i.who))
              AND NOT EXISTS (SELECT 1 FROM church_two_people t WHERE t.instance_id = i.instance_id AND t.one = least(n.who, i.who) AND t.two = greatest(n.who, i.who)))
  SELECT p.who, p.nm, p.waiting, p.other, p.other_nm,
         coalesce((SELECT array_agg(DISTINCT s ORDER BY s) FROM (
           SELECT t.ministry || CASE WHEN t.job = 'leader' THEN ':leader' ELSE '' END AS s FROM ministry_members t WHERE t.instance_id = p.instance_id AND t.user_id = ANY (accounts_of_person(p.other))
           UNION ALL SELECT 'choir' FROM choir_members c WHERE c.instance_id = p.instance_id AND c.user_id = ANY (accounts_of_person(p.other))) q), ARRAY[]::text[]),
         (SELECT min(u.created_at) FROM auth.users u WHERE u.id = ANY (accounts_of_person(p.other))),
         coalesce(user_role_in_instance((SELECT id FROM instances WHERE slug = 'poe-family')), '') = 'owner' AND auth.uid() NOT IN (p.who, p.other)
    FROM pair p ORDER BY p.waiting DESC, p.nm LIMIT 50
$$;

/* The office's no: two people with one name. It is not asked again. */
CREATE OR REPLACE FUNCTION public.church_say_two_people(p_one uuid, p_two uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE church uuid := (SELECT i.id FROM instances i WHERE i.slug = 'colg' AND i.instance_type = 'church' AND church_office(i.id));
BEGIN
  IF church IS NULL OR NOT EXISTS (SELECT 1 FROM church_already_here() a WHERE (a.user_id, a.member_id) IN ((p_one, p_two), (p_two, p_one))) THEN
    RAISE EXCEPTION 'only the church office answers what it was asked' USING ERRCODE = 'insufficient_privilege'; END IF;
  INSERT INTO church_two_people (instance_id, one, two, said_by) VALUES (church, least(p_one, p_two), greatest(p_one, p_two), auth.uid()) ON CONFLICT DO NOTHING;
  RETURN true;
END $$;

/* "I have been here before": the account you are in, and the one your cell and PIN, or your email and password, already open, become one.
   It only ever joins. account_add_phone and account_add_email also add what nobody has, so a mistyped number would have stuck. */
CREATE OR REPLACE FUNCTION public.account_been_here(p_user uuid, p_who text, p_secret text, p_from text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions, auth AS $$
DECLARE who text := lower(btrim(coalesce(p_who, ''))); r jsonb; other uuid; hash text; n int;
BEGIN
  IF p_user IS NULL OR NOT EXISTS (SELECT 1 FROM auth.users WHERE id = p_user) THEN RETURN jsonb_build_object('reason', 'no-account'); END IF;
  IF who LIKE '%@%' THEN
    IF who LIKE '%.poetech.us' OR length(coalesce(p_secret, '')) NOT BETWEEN 6 AND 72 THEN RETURN jsonb_build_object('reason', 'bad-input'); END IF;
    SELECT count(*) INTO n FROM phone_sign_in_misses WHERE phone = who AND at > now() - interval '15 minutes';
    IF n >= 8 THEN RETURN jsonb_build_object('reason', 'wait'); END IF;
    SELECT u.id, u.encrypted_password INTO other, hash FROM auth.users u WHERE lower(u.email) = who;
    IF other IS NULL THEN SELECT e.user_id, e.password_hash INTO other, hash FROM account_emails e WHERE e.email = who; END IF;
    IF other IS NULL OR hash IS NULL OR hash NOT LIKE '$2%' OR crypt(p_secret, hash) <> hash THEN
      INSERT INTO phone_sign_in_misses (phone, from_hash) VALUES (who, coalesce(p_from, ''));
      RETURN jsonb_build_object('reason', 'no-match');
    END IF;
  ELSE
    r := phone_sign_in_check(who, coalesce(p_secret, ''), p_from);
    other := (r ->> 'user_id')::uuid;
    IF other IS NULL THEN RETURN jsonb_build_object('reason', r ->> 'reason'); END IF;
  END IF;
  IF other = p_user THEN RETURN jsonb_build_object('joined', 'already'); END IF;
  RETURN account_join(p_user, other);
END $$;

/* Each person is asked once whether they have been here before (6:14 PM: "look for the same exact name... and then ask them if that is who
   they are"). Asked of an account Google just made, and of any account whose full name, or the email or cell they gave, is on another
   account that a PIN or password opens. The person is never told that another account was found, whose it is or what is on it: a name is
   easily typed, and being in one of these apps is a person's own business. Their PIN or password is the answer. */
CREATE TABLE IF NOT EXISTS public.account_asked (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  said text NOT NULL CHECK (said IN ('new', 'joined')),
  at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.account_asked ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.account_asked FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.ask_been_here() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  WITH me AS (SELECT u.*, name_likeness(name_they_gave(u.id)) AS likes, lower(nullif(btrim(u.raw_user_meta_data ->> 'contact_email'), '')) AS told_mail, phone10(u.raw_user_meta_data ->> 'phone') AS told_cell
                FROM auth.users u WHERE u.id = auth.uid() AND u.email NOT LIKE '%@joined.poetech.us' AND NOT EXISTS (SELECT 1 FROM account_asked a WHERE a.user_id = u.id))
  SELECT EXISTS (SELECT 1 FROM me WHERE (coalesce(me.raw_app_meta_data -> 'providers', '[]') ? 'google' AND me.created_at > now() - interval '2 days'
           AND NOT EXISTS (SELECT 1 FROM account_phones p WHERE p.user_id = me.id) AND cardinality(accounts_of_person(me.id)) = 1)
      OR EXISTS (SELECT 1 FROM auth.users o WHERE o.id <> ALL (accounts_of_person(me.id)) AND o.email NOT LIKE '%@joined.poetech.us' AND o.encrypted_password LIKE '$2%'
           AND (me.likes = name_likeness(name_they_gave(o.id)) OR lower(o.email) = me.told_mail
             OR lower(nullif(btrim(o.raw_user_meta_data ->> 'contact_email'), '')) IN (lower(me.email), me.told_mail)
             OR me.told_cell IN (phone10(o.raw_user_meta_data ->> 'phone'), CASE WHEN o.email LIKE '%@phone.poetech.us' THEN phone10(split_part(o.email, '@', 1)) END)
             OR EXISTS (SELECT 1 FROM account_phones p WHERE p.user_id = o.id AND phone10(p.phone) = me.told_cell))))
$$;
CREATE OR REPLACE FUNCTION public.say_been_here(p_said text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
BEGIN
  IF auth.uid() IS NULL OR p_said NOT IN ('new', 'joined') THEN RETURN false; END IF;
  INSERT INTO account_asked (user_id, said) VALUES (auth.uid(), p_said) ON CONFLICT (user_id) DO UPDATE SET said = excluded.said, at = now();
  RETURN true;
END $$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['church_already_here()', 'church_say_two_people(uuid, uuid)', 'ask_been_here()', 'say_been_here(text)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
  REVOKE ALL ON FUNCTION public.account_been_here(uuid, text, text, text) FROM PUBLIC, anon, authenticated;
  GRANT EXECUTE ON FUNCTION public.account_been_here(uuid, text, text, text) TO service_role;
END $$;
COMMIT;
NOTIFY pgrst, 'reload schema';
