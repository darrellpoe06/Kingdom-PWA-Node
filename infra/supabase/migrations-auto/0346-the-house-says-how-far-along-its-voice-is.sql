-- =============================================================================
-- 0346 — the house says how far along its voice is (DR-1709, under DR-1360)
-- =============================================================================
-- Darrell 2026-11-30: "We don't need Tailscale!!!!!! Stop believing lies."
-- DR-1685 said the voice clone's install state could not be seen from outside
-- the house because a runner's tailnet key was dead. That premise was wrong:
-- the NAS writes its own heartbeat into agent_inbox every 15 minutes
-- (infra/nas-loops/heartbeat.py), and 0318 already lets anyone read it over
-- the public road the app uses (poetech.us/sb, the served anon key).
--
-- From DR-1709 the heartbeat row also carries voice_clone: the step the clone
-- installer (infra/nas-voice-clone/install.sh) is on, read from its own files
-- on the NAS. This function passes it on, rebuilt field by field: a step from
-- the installer's fixed list, its place in that list, the last and next try
-- of a step that retries daily, and the measured speed (rtf) with its time.
-- No log text, no path, no reason string. Same RETURNS shape (jsonb).
-- =============================================================================

CREATE OR REPLACE FUNCTION public.nas_heartbeat_receipt()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  r        record;
  b        jsonb;
  lc       jsonb;
  v_at     timestamptz;
  v_cyc_at timestamptz;
  v_failed jsonb;
  v_degr   jsonb;
  vc       jsonb;
  v_vc     jsonb;
BEGIN
  SELECT body, created_at INTO r
    FROM public.agent_inbox
   WHERE tags @> '["nas-heartbeat"]'::jsonb
     AND source = 'nas-loops'
   ORDER BY created_at DESC
   LIMIT 1;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('seen', false);
  END IF;

  BEGIN
    b := r.body::jsonb;
  EXCEPTION WHEN others THEN
    b := NULL;
  END;
  IF b IS NULL OR jsonb_typeof(b) <> 'object' THEN
    RETURN jsonb_build_object('seen', true, 'at', r.created_at);
  END IF;

  BEGIN
    v_at := (b ->> 'at')::timestamptz;
  EXCEPTION WHEN others THEN
    v_at := NULL;
  END;

  lc := CASE WHEN jsonb_typeof(b -> 'last_cycle') = 'object' THEN b -> 'last_cycle' END;
  IF lc IS NOT NULL THEN
    BEGIN
      v_cyc_at := (lc ->> 'at')::timestamptz;
    EXCEPTION WHEN others THEN
      v_cyc_at := NULL;
    END;
    SELECT COALESCE(jsonb_agg(x ORDER BY x), '[]'::jsonb) INTO v_failed
      FROM (SELECT x FROM jsonb_array_elements_text(
              CASE WHEN jsonb_typeof(lc -> 'failed') = 'array' THEN lc -> 'failed' ELSE '[]'::jsonb END) AS t(x)
             WHERE x ~ '^[a-z0-9][a-z0-9-]{0,59}$' LIMIT 50) s;
    SELECT COALESCE(jsonb_agg(x ORDER BY x), '[]'::jsonb) INTO v_degr
      FROM (SELECT x FROM jsonb_array_elements_text(
              CASE WHEN jsonb_typeof(lc -> 'degraded') = 'array' THEN lc -> 'degraded' ELSE '[]'::jsonb END) AS t(x)
             WHERE x ~ '^[a-z0-9][a-z0-9-]{0,59}$' LIMIT 50) s;
  END IF;


  -- DR-1709: the voice clone's install step, rebuilt field by field. Only a
  -- step from the installer's own list, its place, timestamps and the
  -- measured speed pass; anything else in the row is dropped.
  vc := CASE WHEN jsonb_typeof(b -> 'voice_clone') = 'object' THEN b -> 'voice_clone' END;
  IF vc IS NOT NULL AND (vc ->> 'step') IN
       ('off', 'not-started', 'voice-lite', 'torch', 'openvoice', 'weights', 'server', 'ready', 'unknown') THEN
    v_vc := jsonb_build_object('step', vc ->> 'step');
    IF jsonb_typeof(vc -> 'of') = 'number' AND (vc ->> 'of')::numeric BETWEEN 1 AND 6 THEN
      v_vc := v_vc || jsonb_build_object('of', (vc ->> 'of')::numeric::int);
    END IF;
    IF jsonb_typeof(vc -> 'rtf') = 'number' AND (vc ->> 'rtf')::numeric BETWEEN 0 AND 1000 THEN
      v_vc := v_vc || jsonb_build_object('rtf', round((vc ->> 'rtf')::numeric, 2));
    END IF;
    BEGIN
      v_vc := v_vc || jsonb_strip_nulls(jsonb_build_object(
        'tried_at', CASE WHEN (vc ->> 'tried_at') ~ '^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$' THEN (vc ->> 'tried_at')::timestamptz END,
        'next_try_at', CASE WHEN (vc ->> 'next_try_at') ~ '^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$' THEN (vc ->> 'next_try_at')::timestamptz END,
        'measured_at', CASE WHEN (vc ->> 'measured_at') ~ '^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$' THEN (vc ->> 'measured_at')::timestamptz END));
    EXCEPTION WHEN others THEN
      NULL;
    END;
  END IF;

  RETURN jsonb_strip_nulls(jsonb_build_object(
    'seen', true,
    'at', COALESCE(v_at, r.created_at),
    'services', CASE WHEN jsonb_typeof(b -> 'services') = 'number'
                     THEN LEAST(1000, GREATEST(-1, (b ->> 'services')::numeric))::int END,
    'last_cycle', CASE WHEN lc IS NULL THEN NULL ELSE jsonb_strip_nulls(jsonb_build_object(
      'at', v_cyc_at,
      'ok', CASE WHEN jsonb_typeof(lc -> 'ok') = 'boolean' THEN lc -> 'ok' END,
      'failed', v_failed,
      'degraded', v_degr
    )) END,
    'voice_clone', v_vc
  ));
END
$fn$;

REVOKE ALL ON FUNCTION public.nas_heartbeat_receipt() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.nas_heartbeat_receipt() TO anon, authenticated;

-- Receipt for this migration itself: the function answers with its shape.
DO $chk$
DECLARE r jsonb;
BEGIN
  r := public.nas_heartbeat_receipt();
  IF r IS NULL OR NOT (r ? 'seen') THEN
    RAISE EXCEPTION '0346: the heartbeat receipt did not answer';
  END IF;
END
$chk$;

NOTIFY pgrst, 'reload schema';
