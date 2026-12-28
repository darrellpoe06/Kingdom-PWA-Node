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

/* A number or an address shown as somebody's name gives way to the name they put in; a name they chose stays. */
CREATE OR REPLACE FUNCTION public.shown_name_is_a_name() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE both_ text := left(btrim(concat_ws(' ', btrim(NEW.first_name), nullif(btrim(NEW.last_name), ''))), 80);
BEGIN
  IF both_ <> '' AND (lower(btrim(NEW.display_name)) = 'member'
     OR NOT coalesce(public.invited_name_ok(NEW.display_name, (SELECT u.email FROM auth.users u WHERE u.id = NEW.user_id)), false)) THEN NEW.display_name := both_; END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS shown_name_is_a_name ON public.profiles;
CREATE TRIGGER shown_name_is_a_name BEFORE INSERT OR UPDATE OF first_name, last_name, display_name ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.shown_name_is_a_name();
DROP TRIGGER IF EXISTS shown_name_is_a_name ON public.instance_members;
CREATE TRIGGER shown_name_is_a_name BEFORE UPDATE OF first_name, last_name ON public.instance_members
  FOR EACH ROW EXECUTE FUNCTION public.shown_name_is_a_name();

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

/* What the sign-ups list says beside each account (0403's list is untouched): the name they gave, the rental role they hold, and
   the other number or email they typed. For the same people who read that list. */
CREATE OR REPLACE FUNCTION public.admin_account_facts() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT EXISTS (SELECT 1 FROM instance_members m JOIN instances i ON i.id = m.instance_id WHERE m.user_id = auth.uid() AND i.slug = 'poe-family') THEN
    RAISE EXCEPTION 'this list is for the family' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN (SELECT coalesce(jsonb_object_agg(u.id, jsonb_strip_nulls(jsonb_build_object(
      'name', public.name_they_gave(u.id),
      'told_email', nullif(btrim(u.raw_user_meta_data ->> 'contact_email'), ''),
      'told_phone', nullif(btrim(u.raw_user_meta_data ->> 'phone'), ''),
      'rental_roles', (SELECT jsonb_agg(DISTINCT v.role_label) FROM property_access_invites v
        WHERE NOT v.revoked AND (v.claimed_by = u.id OR lower(v.email) = lower(u.email)
           OR EXISTS (SELECT 1 FROM account_phones a WHERE a.user_id = u.id AND phone_login_address(a.phone) = lower(v.email))))))), '{}')
    FROM auth.users u WHERE u.email NOT LIKE '%@joined.poetech.us');
END $$;

-- Every row that holds an address or a number where a name goes.
UPDATE public.property_access_invites SET display_name = display_name
 WHERE NOT coalesce(public.invited_name_ok(display_name, email), false);

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['name_they_gave(uuid)', 'invited_name_kept()', 'shown_name_is_a_name()', 'own_name_reaches_the_rentals()', 'invited_name_ok(text, text)', 'account_at(text)', 'owners_know(uuid, uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
  END LOOP;
  FOREACH f IN ARRAY ARRAY['admin_same_person(uuid, uuid)', 'admin_not_same_person(uuid)', 'admin_account_facts()'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
COMMIT;
NOTIFY pgrst, 'reload schema';
