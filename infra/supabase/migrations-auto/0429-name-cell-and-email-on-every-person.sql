-- 0429: an owner writes a person's cell phone and email, not only the name (DR-NNNN).
--
--   A person could be invited by one way in and never given the other: the screen had boxes for the name alone. Here the
--   number and the email are kept on every invitation that puts them here, and a number is put on the account they already
--   have, so signing up with it cannot make a second one. A number an owner put there opens the account with the person's own
--   password until they set a PIN; the owner learns neither. Two accounts are never joined here: that stays its own tap.
BEGIN;
SET LOCAL check_function_bodies = off;

ALTER TABLE public.account_phones ADD COLUMN IF NOT EXISTS put_by uuid;
COMMENT ON COLUMN public.account_phones.put_by IS 'The owner who wrote this number down, until the person sets a PIN on it themselves (0429).';

CREATE OR REPLACE FUNCTION public.their_own_pin_makes_it_theirs() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.pin_hash IS DISTINCT FROM OLD.pin_hash THEN NEW.put_by := NULL; END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS their_own_pin_makes_it_theirs_t ON public.account_phones;
CREATE TRIGGER their_own_pin_makes_it_theirs_t BEFORE UPDATE OF pin_hash ON public.account_phones FOR EACH ROW EXECUTE FUNCTION public.their_own_pin_makes_it_theirs();

/* NULL leaves a thing as it is; '' takes it out. */
CREATE OR REPLACE FUNCTION public.write_their_contact(p_invites uuid[], p_phone text DEFAULT NULL, p_email text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions, auth AS $$
DECLARE
  house uuid; n int; i property_access_invites; acct uuid; holder uuid; platform boolean; plus text; at_ text; v_email text := lower(btrim(p_email));
  d text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'); main_phone boolean; new_main text; other text;
BEGIN
  SELECT count(DISTINCT instance_id), (array_agg(instance_id))[1] INTO n, house FROM property_access_invites WHERE id = ANY (p_invites);
  IF n <> 1 OR auth.uid() IS NULL OR coalesce(user_role_in_instance(house), '') <> 'owner' THEN
    RAISE EXCEPTION 'only an owner writes how to reach a person' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_phone IS NOT NULL AND btrim(p_phone) <> '' THEN
    plus := CASE WHEN length(d) = 10 THEN '1' || d WHEN length(d) = 11 AND d LIKE '1%' THEN d END;
    IF plus IS NULL THEN RETURN jsonb_build_object('reason', 'bad-phone'); END IF;
    at_ := phone_login_address(plus);
  END IF;
  IF coalesce(v_email, '') <> '' AND (v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' OR v_email LIKE '%.poetech.us') THEN
    RETURN jsonb_build_object('reason', 'bad-email'); END IF;
  -- The only way in is never emptied.
  IF EXISTS (SELECT 1 FROM property_access_invites v WHERE v.id = ANY (p_invites)
              AND ((p_phone IS NOT NULL AND plus IS NULL AND v.email LIKE '%@phone.poetech.us') OR (v_email = '' AND v.email NOT LIKE '%@phone.poetech.us'))) THEN
    RETURN jsonb_build_object('reason', 'only-way'); END IF;

  SELECT coalesce(v.claimed_by, account_at(v.email), account_at(v.other_email)) INTO acct FROM property_access_invites v WHERE v.id = ANY (p_invites)
   ORDER BY (coalesce(v.claimed_by, account_at(v.email), account_at(v.other_email)) IS NULL), (v.claimed_by IS NULL), v.created_at LIMIT 1;
  platform := coalesce(user_role_in_instance((SELECT id FROM instances WHERE slug = 'poe-family')), '') = 'owner';
  -- The number, or the email, already opens somebody's account: said to the platform's owner, who decides. Nothing is written.
  IF acct IS NOT NULL AND platform THEN
    holder := coalesce(nullif(account_at(at_), acct), nullif(account_at(nullif(v_email, '')), acct));
    IF holder IS NOT NULL AND NOT holder = ANY (accounts_of_person(acct)) THEN
      RETURN jsonb_build_object('reason', 'two-accounts', 'one', acct, 'two', holder); END IF;
  END IF;

  FOR i IN SELECT * FROM property_access_invites WHERE id = ANY (p_invites) FOR UPDATE LOOP
    main_phone := i.email LIKE '%@phone.poetech.us';
    new_main := i.email; other := i.other_email;
    IF p_phone IS NOT NULL THEN
      IF NOT main_phone THEN other := CASE WHEN plus IS NOT NULL THEN at_ WHEN other LIKE '%@phone.poetech.us' THEN NULL ELSE other END;
      ELSIF i.claimed_by IS NULL THEN new_main := at_; END IF;
    END IF;
    IF p_email IS NOT NULL THEN
      IF main_phone THEN other := nullif(v_email, '');
      ELSIF i.claimed_by IS NULL THEN new_main := v_email;
      ELSIF v_email <> lower(i.email) THEN other := v_email; END IF;
    END IF;
    UPDATE property_access_invites SET email = new_main, other_email = other,
           invited_phone = CASE WHEN p_phone IS NULL THEN invited_phone ELSE plus END WHERE id = i.id;
  END LOOP;

  -- On the account they have, so that number can never open a second one.
  IF acct IS NOT NULL AND platform AND p_phone IS NOT NULL THEN
    DELETE FROM account_phones WHERE user_id = acct AND put_by IS NOT NULL AND phone IS DISTINCT FROM plus;
    IF plus IS NOT NULL AND account_at(at_) IS NULL THEN
      INSERT INTO account_phones (phone, user_id, pin_hash, put_by) VALUES (plus, acct, crypt(gen_random_uuid()::text, gen_salt('bf', 10)), auth.uid()) ON CONFLICT (phone) DO NOTHING;
    END IF;
  END IF;
  INSERT INTO audit_log (instance_id, user_id, action, entity_type, entity_id, note)
  VALUES (house, auth.uid(), 'update', 'person_contact', p_invites[1], concat_ws(' and ', CASE WHEN p_phone IS NOT NULL THEN 'cell phone' END, CASE WHEN p_email IS NOT NULL THEN 'email' END) || ' written by an owner');
  RETURN jsonb_build_object('saved', true);
EXCEPTION WHEN unique_violation THEN RETURN jsonb_build_object('reason', 'already-here');
END $$;

-- Whoever came in by the other way reads their own invitation too; only the first address could.
DROP POLICY IF EXISTS property_access_invites_read_by_either ON public.property_access_invites;
CREATE POLICY property_access_invites_read_by_either ON public.property_access_invites FOR SELECT TO authenticated
  USING (claimed_by = (SELECT auth.uid()) OR lower(other_email) IN (SELECT e.email FROM public.my_identity_emails() e));

REVOKE ALL ON FUNCTION public.their_own_pin_makes_it_theirs() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.write_their_contact(uuid[], text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.write_their_contact(uuid[], text, text) TO authenticated;
COMMIT;
NOTIFY pgrst, 'reload schema';
