-- 0424: a person on a rental is shown by their name, and never by a sign-in address standing where the name goes (DR-2473).
--
--   Placing a person from the sign-ups list saved their sign-in address as their name. It then counted as a name, so
--   nothing asked for the real one. Here a name that is not a name is never kept; the name a person puts in for
--   themselves reaches the rentals they are on; and a name an owner wrote is left as the owner wrote it.
--   A person's own name is read once they have joined, or by an owner who already sees that account (the platform's
--   owners, or somebody who shares a space with them). Nobody else learns who is behind an address by inviting it.
--   Two accounts of one person are made one by the platform's owner, the same way the person does it with a PIN (0393):
--   either sign-in opens the one account, everything moved is written down, and it can be undone.
BEGIN;
SET LOCAL check_function_bodies = off;

/* Would a person answer to it? Not an address, not a number, and not the front of their own address with digits in it. */
CREATE OR REPLACE FUNCTION public.invited_name_ok(p_name text, p_email text) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT public.reads_as_a_name(p_name, NULL)
     AND NOT (p_name ~ '[0-9]' AND lower(btrim(p_name)) = lower(split_part(coalesce(p_email, ''), '@', 1)))
$$;

/* The name a person gave: first and last, then what they are shown as, then what they typed when they made the account. */
CREATE OR REPLACE FUNCTION public.name_they_gave(p_user uuid) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  WITH me AS (SELECT unnest(public.accounts_of_person(p_user)) AS id),
  said AS (
    SELECT 0 AS rank, p.user_id AS id, concat_ws(' ', btrim(p.first_name), nullif(btrim(p.last_name), '')) AS n FROM profiles p JOIN me ON me.id = p.user_id WHERE nullif(btrim(p.first_name), '') IS NOT NULL
    UNION ALL SELECT 1, p.user_id, btrim(p.display_name) FROM profiles p JOIN me ON me.id = p.user_id WHERE lower(btrim(p.display_name)) <> 'member'
    UNION ALL SELECT 2, u.id, btrim(coalesce(nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''), u.raw_user_meta_data ->> 'name')) FROM auth.users u JOIN me ON me.id = u.id
    UNION ALL SELECT 3, m.user_id, btrim(m.display_name) FROM instance_members m JOIN me ON me.id = m.user_id)
  SELECT left(s.n, 120) FROM said s LEFT JOIN auth.users u ON u.id = s.id
   WHERE public.invited_name_ok(s.n, u.email) ORDER BY s.rank, (s.id = p_user) DESC, length(s.n) DESC LIMIT 1
$$;

/* The account an address opens, email or cell phone. */
CREATE OR REPLACE FUNCTION public.account_at(p_email text) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  SELECT coalesce((SELECT u.id FROM auth.users u WHERE lower(u.email) = lower(btrim(p_email)) LIMIT 1),
                  (SELECT a.user_id FROM account_phones a WHERE phone_login_address(a.phone) = lower(btrim(p_email)) LIMIT 1))
$$;

/* Do the owners of this space already see that account? */
CREATE OR REPLACE FUNCTION public.owners_know(p_instance uuid, p_user uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM instance_members o JOIN instance_members also ON also.user_id = o.user_id JOIN instances i ON i.id = also.instance_id
     WHERE o.instance_id = p_instance AND o.role IN ('owner', 'admin') AND also.role IN ('owner', 'admin')
       AND (i.slug = 'poe-family' OR EXISTS (SELECT 1 FROM instance_members t WHERE t.instance_id = i.id AND t.user_id = p_user)))
$$;

CREATE OR REPLACE FUNCTION public.invited_name_kept() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE who uuid := NEW.claimed_by;
BEGIN
  NEW.display_name := nullif(btrim(coalesce(NEW.display_name, '')), '');
  IF NOT coalesce(public.invited_name_ok(NEW.display_name, NEW.email), false) THEN
    IF who IS NULL THEN
      who := public.account_at(NEW.email);
      IF who IS NOT NULL AND NOT public.owners_know(NEW.instance_id, who) THEN who := NULL; END IF;
    END IF;
    NEW.display_name := CASE WHEN who IS NOT NULL THEN public.name_they_gave(who) END;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS invited_name_kept ON public.property_access_invites;
CREATE TRIGGER invited_name_kept BEFORE INSERT OR UPDATE OF display_name, claimed_by ON public.property_access_invites
  FOR EACH ROW EXECUTE FUNCTION public.invited_name_kept();

/* They put their name in: every rental that had none has it, and one that had only the first name has both. */
CREATE OR REPLACE FUNCTION public.own_name_reaches_the_rentals() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n text := public.name_they_gave(NEW.user_id);
BEGIN
  IF n IS NULL THEN RETURN NULL; END IF;
  UPDATE property_access_invites i SET display_name = n
   WHERE i.claimed_by = ANY (public.accounts_of_person(NEW.user_id)) AND i.display_name IS DISTINCT FROM n
     AND (NOT coalesce(public.invited_name_ok(i.display_name, i.email), false) OR lower(i.display_name) = lower(btrim(NEW.first_name)));
  -- Invited and not in yet: the row asks again for itself, by the same rule as when it was written.
  UPDATE property_access_invites i SET display_name = NULL
   WHERE i.claimed_by IS NULL AND i.display_name IS NULL AND public.account_at(i.email) = ANY (public.accounts_of_person(NEW.user_id));
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS own_name_reaches_the_rentals ON public.profiles;
CREATE TRIGGER own_name_reaches_the_rentals AFTER INSERT OR UPDATE OF first_name, last_name, display_name ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.own_name_reaches_the_rentals();

/* My own first and last name (0417). A number or an address shown as my name gives way to it; a name I chose stays. */
CREATE OR REPLACE FUNCTION public.set_my_name(p_first text, p_last text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me uuid := auth.uid(); f text := left(btrim(coalesce(p_first, '')), 60); l text := left(btrim(coalesce(p_last, '')), 60);
        both_ text; mail text := (SELECT u.email FROM auth.users u WHERE u.id = auth.uid());
BEGIN
  IF me IS NULL OR f = '' THEN RETURN false; END IF;
  both_ := left(btrim(f || ' ' || l), 80);
  INSERT INTO profiles (user_id, display_name, first_name, last_name) VALUES (me, both_, f, nullif(l, ''))
  ON CONFLICT (user_id) DO UPDATE SET first_name = excluded.first_name, last_name = excluded.last_name, updated_at = now(),
    display_name = CASE WHEN public.invited_name_ok(profiles.display_name, mail) AND lower(btrim(profiles.display_name)) <> 'member' THEN profiles.display_name ELSE both_ END;
  UPDATE instance_members SET first_name = f, last_name = nullif(l, ''),
    display_name = CASE WHEN public.invited_name_ok(display_name, mail) THEN display_name ELSE both_ END WHERE user_id = me;
  RETURN true;
END $$;

/* Two accounts of one person become one, said by an owner of the platform. */
CREATE OR REPLACE FUNCTION public.admin_same_person(p_one uuid, p_two uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE fam uuid := (SELECT id FROM instances WHERE slug = 'poe-family'); keep uuid := p_one; gone uuid := p_two; r jsonb;
BEGIN
  IF auth.uid() IS NULL OR coalesce(public.user_role_in_instance(fam), '') <> 'owner' THEN
    RAISE EXCEPTION 'only an owner of the platform makes two accounts one' USING ERRCODE = 'insufficient_privilege'; END IF;
  -- The owner's own two are joined in My profile, where a PIN proves them.
  IF auth.uid() IN (p_one, p_two) THEN RETURN jsonb_build_object('reason', 'yours'); END IF;
  -- The account with an email is the one kept; of two phones, the older.
  IF (SELECT email LIKE '%@phone.poetech.us' FROM auth.users WHERE id = p_one)
     AND ((SELECT email NOT LIKE '%@phone.poetech.us' FROM auth.users WHERE id = p_two)
       OR (SELECT created_at FROM auth.users WHERE id = p_two) < (SELECT created_at FROM auth.users WHERE id = p_one)) THEN keep := p_two; gone := p_one; END IF;
  r := public.account_join(keep, gone);
  IF r ? 'joined' THEN
    INSERT INTO audit_log (instance_id, user_id, action, entity_type, entity_id, to_value, note)
    VALUES (fam, auth.uid(), 'update', 'account_join', keep, jsonb_build_object('join', r ->> 'joined', 'retired', gone), 'admin_same_person');
    UPDATE property_access_invites SET display_name = NULL WHERE display_name IS NULL AND public.account_at(email) = keep;
  END IF;
  RETURN r;
END $$;

/* And put back, by an owner of the platform, only a join an owner made here. */
CREATE OR REPLACE FUNCTION public.admin_not_same_person(p_join uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE fam uuid := (SELECT id FROM instances WHERE slug = 'poe-family');
BEGIN
  IF auth.uid() IS NULL OR coalesce(public.user_role_in_instance(fam), '') <> 'owner' THEN
    RAISE EXCEPTION 'only an owner of the platform does this' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF NOT EXISTS (SELECT 1 FROM audit_log WHERE note = 'admin_same_person' AND to_value ->> 'join' = p_join::text)
     OR NOT EXISTS (SELECT 1 FROM account_joins WHERE id = p_join AND undone_at IS NULL) THEN RETURN false; END IF;
  PERFORM public.account_unjoin(p_join);
  INSERT INTO audit_log (instance_id, user_id, action, entity_type, to_value, note)
  VALUES (fam, auth.uid(), 'update', 'account_join', jsonb_build_object('join', p_join, 'undone', true), 'admin_not_same_person');
  RETURN true;
END $$;

-- 0403's list, with the name each person gave and the rental role they hold.
CREATE OR REPLACE FUNCTION public.admin_signup_metrics()
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_caller     uuid := auth.uid();
  v_authorized boolean;
  v_result     jsonb;
  v_cap        int := 500;   -- newest-N detail rows; summary still counts ALL
  -- The site-health witness's own account (.github/workflows/nas-health.yml).
  v_probe      text := '15555550100@phone.poetech.us';
BEGIN
  IF v_caller IS NULL THEN
    RAISE EXCEPTION 'admin_signup_metrics: not authenticated'
      USING ERRCODE = '28000';
  END IF;

  -- Gate FIRST (SECURITY DEFINER bypasses RLS). Membership in poe-family = governor circle.
  SELECT EXISTS (
    SELECT 1
      FROM instance_members im
      JOIN instances i ON i.id = im.instance_id
     WHERE im.user_id = v_caller
       AND i.slug = 'poe-family'
  ) INTO v_authorized;

  IF NOT v_authorized THEN
    RAISE EXCEPTION 'admin_signup_metrics: not authorized (poe-family governors only)'
      USING ERRCODE = '42501';
  END IF;

  WITH accounts AS (
    SELECT
      u.id                               AS user_id,
      u.email                            AS email,
      -- Every cell this account signs in with, beside the email (DR-2377).
      (SELECT coalesce(array_agg(a.phone ORDER BY a.added_at), '{}') FROM account_phones a WHERE a.user_id = u.id) AS phones,
      u.created_at                       AS created_at,
      u.last_sign_in_at                  AS last_sign_in_at,
      pres.last_seen_at                  AS last_seen_at,
      GREATEST(u.last_sign_in_at, pres.last_seen_at) AS last_active_at,
      (u.email_confirmed_at IS NOT NULL) AS email_confirmed,
      -- Their seat's name, or the one they gave when they made the account (0424).
      CASE WHEN public.invited_name_ok(im.display_name, u.email) THEN im.display_name ELSE coalesce(public.name_they_gave(u.id), im.display_name) END AS display_name,
      -- The other way to reach them they typed, proven or not: how two accounts of one person are noticed (0424).
      nullif(btrim(u.raw_user_meta_data ->> 'contact_email'), '') AS told_email,
      nullif(btrim(u.raw_user_meta_data ->> 'phone'), '')         AS told_phone,
      -- A rental role is not a seat: it is an invitation, and it is why they are here (0424).
      (SELECT array_agg(DISTINCT v.role_label ORDER BY v.role_label) FROM property_access_invites v
        WHERE NOT v.revoked AND (v.claimed_by = u.id OR lower(v.email) = lower(u.email)
           OR EXISTS (SELECT 1 FROM account_phones a WHERE a.user_id = u.id AND phone_login_address(a.phone) = lower(v.email)))) AS rental_roles,
      im.role                            AS role,
      im.joined_at                       AS joined_at,
      i.slug                             AS instance_slug,
      i.instance_type                    AS instance_type,
      im.spaces                          AS spaces,            -- how many spaces hold this account
      CASE
        -- OURS, FIRST: before any other test, so a probe that somehow gains a
        -- membership row can never be counted as a member of anything.
        WHEN u.email = v_probe          THEN 'our-probe'
        WHEN i.slug = 'poe-family'      THEN 'family'
        WHEN i.instance_type = 'church' THEN 'church'
        WHEN i.slug LIKE 'u-%'          THEN 'self-serve'
        WHEN i.id IS NULL               THEN 'unprovisioned'
        ELSE 'other'
      END                                AS category
    FROM auth.users u
    LEFT JOIN LATERAL (
      -- THE MEMBERSHIP THAT NAMES THE ACCOUNT: by what the space is, then by
      -- when it was joined. The family wins over everything; a person's own
      -- self-serve space never outranks a space somebody granted them.
      SELECT im2.instance_id, im2.role, im2.display_name, im2.joined_at,
             count(*) OVER () AS spaces
        FROM instance_members im2
        JOIN instances i2 ON i2.id = im2.instance_id
       WHERE im2.user_id = u.id
       ORDER BY
         CASE
           WHEN i2.slug = 'poe-family'      THEN 0
           WHEN i2.instance_type = 'church' THEN 1
           WHEN i2.slug LIKE 'u-%'          THEN 3
           ELSE 2
         END ASC,
         im2.joined_at ASC
       LIMIT 1
    ) im ON true
    LEFT JOIN instances i ON i.id = im.instance_id
    LEFT JOIN LATERAL (
      SELECT max(mp.last_seen_at) AS last_seen_at
        FROM member_presence mp
       WHERE mp.user_id = u.id
    ) pres ON true
    -- An account that became part of another is not a second person.
    WHERE NOT EXISTS (SELECT 1 FROM account_joins j WHERE j.retired = u.id AND j.undone_at IS NULL)
  ),
  -- PEOPLE, which is what every tile on that panel claims to be counting.
  people AS (
    SELECT * FROM accounts WHERE category <> 'our-probe'
  ),
  agg AS (
    SELECT
      (SELECT count(*) FROM accounts) AS total,   -- the detail cap compares to ALL rows
      jsonb_build_object(
        'total_accounts',     (SELECT count(*) FROM people),
        'self_serve_signups', (SELECT count(*) FROM people WHERE category = 'self-serve'),
        'family_members',     (SELECT count(*) FROM people WHERE category = 'family'),
        'church_members',     (SELECT count(*) FROM people WHERE category = 'church'),
        'other',              (SELECT count(*) FROM people WHERE category = 'other'),
        'unprovisioned',      (SELECT count(*) FROM people WHERE category = 'unprovisioned'),
        -- Visible, never vanished: how many of the rows below are ours.
        'our_probes',         (SELECT count(*) FROM accounts WHERE category = 'our-probe'),
        'signups_7d',         (SELECT count(*) FROM people WHERE created_at >= now() - interval '7 days'),
        'signups_30d',        (SELECT count(*) FROM people WHERE created_at >= now() - interval '30 days'),
        'active_7d',          (SELECT count(*) FROM people WHERE last_active_at >= now() - interval '7 days'),
        'returned',           (SELECT count(*) FROM people WHERE last_active_at IS NOT NULL
                                                  AND last_active_at > created_at + interval '5 minutes'),
        'never_returned',     (SELECT count(*) FROM people WHERE last_active_at IS NULL
                                                  OR last_active_at <= created_at + interval '5 minutes')
      ) AS summary
  ),
  detail AS (
    SELECT coalesce(
      jsonb_agg(to_jsonb(s) ORDER BY s.created_at DESC NULLS LAST),
      '[]'::jsonb
    ) AS signups
    FROM (
      SELECT * FROM accounts ORDER BY created_at DESC NULLS LAST LIMIT v_cap
    ) s
  )
  SELECT jsonb_build_object(
    'generated_at',      now(),
    'summary',           agg.summary,
    'signups',           detail.signups,
    'signups_shown',     least(agg.total, v_cap),
    'signups_truncated', (agg.total > v_cap)
  )
  INTO v_result
  FROM agg, detail;

  RETURN v_result;
END;
$$;


-- Every row that holds an address or a number where a name goes.
UPDATE public.property_access_invites SET display_name = display_name
 WHERE NOT coalesce(public.invited_name_ok(display_name, email), false);

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['name_they_gave(uuid)', 'invited_name_kept()', 'own_name_reaches_the_rentals()', 'invited_name_ok(text, text)', 'account_at(text)', 'owners_know(uuid, uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
  END LOOP;
  FOREACH f IN ARRAY ARRAY['set_my_name(text, text)', 'admin_same_person(uuid, uuid)', 'admin_not_same_person(uuid)', 'admin_signup_metrics()'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
COMMIT;
NOTIFY pgrst, 'reload schema';
