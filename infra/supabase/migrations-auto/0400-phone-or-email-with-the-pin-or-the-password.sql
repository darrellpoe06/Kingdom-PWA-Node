-- =============================================================================
-- 0400 -- a phone or an email, with the PIN or the password (DR-2377)
-- =============================================================================
-- Darrell 2026-12-25: "Can I use my pin with my email address too?" "Both ways?!!!"
-- "Wifi... texting... etc... if necessary..." "Cost money roads can't stop what works."
--   phone + PIN        as it always was (phone_sign_in_check, untouched)
--   email + password   as it always was (the sign-in service, untouched)
--   email + PIN        new, for an account that holds both
--   phone + password   new, for an account that holds both
-- An email is easier to know than a PIN is to guess, so the new two are counted by where
-- they come from. A place this account has been open from (its Wi-Fi) gets 8 tries in 15
-- minutes. Everywhere it has never been shares 20 a day, 3 at a time. Using those up
-- closes only these two roads, only from unknown places: the old two are never touched.
-- Nothing here needs a text, a vendor or money. IDEMPOTENT. Adds only.
-- =============================================================================
CREATE TABLE IF NOT EXISTS account_places (
  user_id   uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  from_hash text NOT NULL,
  last_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, from_hash)
);
ALTER TABLE account_places ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON account_places FROM PUBLIC, anon, authenticated;

-- This account is open here. Kept 90 days; a hash, never the address itself.
CREATE OR REPLACE FUNCTION public.account_here(p_user uuid, p_from text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
BEGIN
  IF p_user IS NULL OR coalesce(p_from, '') = '' THEN RETURN; END IF;
  DELETE FROM account_places WHERE last_at < now() - interval '90 days';
  INSERT INTO account_places (user_id, from_hash) VALUES (p_user, p_from)
  ON CONFLICT (user_id, from_hash) DO UPDATE SET last_at = now();
END $fn$;

CREATE OR REPLACE FUNCTION public.either_way_sign_in_check(p_who text, p_secret text, p_from text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions, auth AS $fn$
DECLARE
  v_who text := lower(btrim(coalesce(p_who, ''))); v_from text := coalesce(p_from, '');
  v_user uuid; v_email text; v_hash text; v_known boolean; v_key text; n_here int; n_day int; v_ok boolean := false;
BEGIN
  IF length(coalesce(p_secret, '')) NOT BETWEEN 6 AND 72 OR NOT (v_who ~ '^[0-9]{11,15}$' OR v_who ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')
     OR v_who LIKE '%.poetech.us' THEN
    RETURN jsonb_build_object('reason', 'bad-input');
  END IF;
  IF v_who LIKE '%@%' THEN
    SELECT id INTO v_user FROM auth.users WHERE lower(email) = v_who;
  ELSE
    SELECT user_id INTO v_user FROM account_phones WHERE phone = v_who;
  END IF;
  v_known := EXISTS (SELECT 1 FROM account_places WHERE user_id = v_user AND from_hash = v_from AND v_from <> '');
  v_key := CASE WHEN v_known THEN 'known:' ELSE 'new:' END || v_who;
  SELECT count(*) FILTER (WHERE from_hash = v_from AND at > now() - interval '15 minutes'), count(*) INTO n_here, n_day
    FROM phone_sign_in_misses WHERE phone = v_key AND at > now() - interval '1 day';
  IF (v_known AND n_here >= 8) OR (NOT v_known AND (n_here >= 3 OR n_day >= 20)) THEN
    RETURN jsonb_build_object('reason', 'wait');
  END IF;

  IF v_user IS NOT NULL AND v_who LIKE '%@%' THEN
    -- An email with the PIN of a phone on the same account.
    v_ok := p_secret ~ '^[0-9]{6}$'
        AND EXISTS (SELECT 1 FROM account_phones a WHERE a.user_id = v_user AND crypt(p_secret, a.pin_hash) = a.pin_hash);
  ELSIF v_user IS NOT NULL THEN
    -- A phone with the password of the email on the same account.
    SELECT email, encrypted_password INTO v_email, v_hash FROM auth.users WHERE id = v_user;
    v_ok := v_email NOT LIKE '%.poetech.us' AND v_hash LIKE '$2%' AND crypt(p_secret, v_hash) = v_hash;
  END IF;
  IF v_ok THEN
    DELETE FROM phone_sign_in_misses WHERE phone = v_key AND from_hash = v_from;
    RETURN jsonb_build_object('user_id', v_user);
  END IF;
  DELETE FROM phone_sign_in_misses WHERE at < now() - interval '1 day';
  INSERT INTO phone_sign_in_misses (phone, from_hash) VALUES (v_key, v_from);
  RETURN jsonb_build_object('reason', 'no-match');
END $fn$;

REVOKE ALL ON FUNCTION public.account_here(uuid, text), public.either_way_sign_in_check(text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.account_here(uuid, text), public.either_way_sign_in_check(text, text, text) TO service_role;
NOTIFY pgrst, 'reload schema';
