-- =============================================================================
-- 0399 -- after two accounts become one, either unlock PIN opens the app (DR-2377)
-- =============================================================================
-- Darrell 2026-12-25: "make sure... I do not get locked out of my own stuff."
-- The app's unlock PIN (user_credentials, 0022) is one row per account. When both
-- accounts had one, the join kept the kept account's and the other stopped working
-- (measured in the rehearsal: user_credentials.user_id 1 left in place). Here the PIN of
-- an account that was joined into yours opens it too, until you set a new PIN; from then
-- on only the new one does. The tries, the wait after five misses and every refusal are
-- as they were. Nothing is copied, so taking a join apart still restores both exactly.
-- IDEMPOTENT. Replaces one function; an account that was never joined answers as before.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.verify_user_pin(pin text)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, auth, extensions
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_row user_credentials%ROWTYPE;
  v_lock_seconds int;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'not authenticated' USING ERRCODE = '28000'; END IF;
  SELECT * INTO v_row FROM user_credentials WHERE user_id = v_uid;
  IF NOT FOUND OR v_row.pin_hash IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'no_pin', true);
  END IF;

  IF v_row.locked_until IS NOT NULL AND v_row.locked_until > now() THEN
    RETURN jsonb_build_object('ok', false, 'locked', true,
      'retry_after_seconds', GREATEST(1, CEIL(EXTRACT(EPOCH FROM (v_row.locked_until - now())))::int));
  END IF;

  IF crypt(pin, v_row.pin_hash) = v_row.pin_hash
     OR EXISTS (SELECT 1 FROM account_joins j JOIN user_credentials c ON c.user_id = j.retired
                 WHERE j.kept = v_uid AND j.undone_at IS NULL AND c.pin_hash IS NOT NULL
                   -- A PIN set after the join is the only one from then on.
                   AND coalesce(v_row.pin_set_at, '-infinity') <= j.joined_at
                   AND crypt(pin, c.pin_hash) = c.pin_hash) THEN
    UPDATE user_credentials SET failed_attempts = 0, locked_until = NULL, updated_at = now()
      WHERE user_id = v_uid;
    RETURN jsonb_build_object('ok', true);
  END IF;

  v_row.failed_attempts := v_row.failed_attempts + 1;
  IF v_row.failed_attempts >= 5 THEN
    v_lock_seconds := LEAST(300, 30 * POWER(2, v_row.failed_attempts - 5)::int);
    UPDATE user_credentials
       SET failed_attempts = v_row.failed_attempts,
           locked_until = now() + make_interval(secs => v_lock_seconds), updated_at = now()
     WHERE user_id = v_uid;
    RETURN jsonb_build_object('ok', false, 'locked', true, 'retry_after_seconds', v_lock_seconds);
  END IF;

  UPDATE user_credentials SET failed_attempts = v_row.failed_attempts, updated_at = now()
    WHERE user_id = v_uid;
  RETURN jsonb_build_object('ok', false, 'attempts_remaining', 5 - v_row.failed_attempts);
END;
$$;
REVOKE ALL ON FUNCTION public.verify_user_pin(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.verify_user_pin(text) TO authenticated;
NOTIFY pgrst, 'reload schema';
