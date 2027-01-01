-- 0499: how people sign in, and which way works (DR-2657).
-- Darrell, 2027-01-01: "Keep track of how people log in, how they like to log in. Do they like using Google, or do they use their regular
-- username and PIN? What is the actual best way, and what are people using?"
-- Nothing new is collected: the sign-in server already keeps each way in, and the record of tries (0315) which ones got in.
BEGIN;
CREATE OR REPLACE FUNCTION public.how_people_sign_in(p_days int DEFAULT 90) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE since timestamptz := now() - make_interval(days => greatest(1, least(coalesce(p_days, 90), 365))); got jsonb; other jsonb := '[]';
BEGIN
  IF NOT coalesce(is_lesson_governor(), false) THEN RETURN NULL; END IF;
  -- A cell number's account is kept under our own address for it: that is the phone and PIN.
  SELECT coalesce(jsonb_agg(jsonb_build_object('user', a.user_id, 'way', CASE WHEN u.email LIKE '%@phone.poetech.us' THEN 'phone' ELSE 'email' END, 'in', a.ok, 'not', a.no, 'last', a.last)), '[]') INTO got
    FROM (SELECT user_id, count(*) FILTER (WHERE action = 'login') ok, count(*) FILTER (WHERE action = 'failed-auth') no, max(at) FILTER (WHERE action = 'login') AS last
            FROM audit_log WHERE entity_type = 'auth' AND action IN ('login', 'failed-auth') AND at > since GROUP BY user_id) a JOIN auth.users u ON u.id = a.user_id;
  -- Google, and a link or code we sent, never pass the password check: the server's own list of sessions has them.
  IF to_regclass('auth.mfa_amr_claims') IS NOT NULL AND to_regclass('auth.sessions') IS NOT NULL THEN
    EXECUTE $q$SELECT coalesce(jsonb_agg(jsonb_build_object('user', x.user_id, 'way', x.way, 'in', x.n, 'not', 0, 'last', x.last)), '[]') FROM (
      SELECT s.user_id, CASE c.authentication_method WHEN 'oauth' THEN 'google' ELSE 'link' END way, count(DISTINCT s.id) n, max(s.created_at) AS last
        FROM auth.mfa_amr_claims c JOIN auth.sessions s ON s.id = c.session_id WHERE c.authentication_method IN ('oauth', 'otp', 'magiclink', 'recovery', 'invite') AND s.created_at > $1 GROUP BY 1, 2) x$q$ INTO other USING since;
  END IF;
  RETURN (WITH r AS (SELECT (e ->> 'user')::uuid who, e ->> 'way' way, (e ->> 'in')::int ok, (e ->> 'not')::int no, (e ->> 'last')::timestamptz AS last FROM jsonb_array_elements(got || other) e)
    SELECT jsonb_build_object('since', since,
      'ways', coalesce((SELECT jsonb_agg(w ORDER BY (w ->> 'people')::int DESC, (w ->> 'in')::int DESC) FROM (SELECT jsonb_build_object('way', way, 'people', count(*) FILTER (WHERE ok > 0), 'in', sum(ok), 'not', sum(no), 'last', max(last)) w FROM r GROUP BY way) y), '[]'),
      'people', coalesce((SELECT jsonb_agg(p ORDER BY p ->> 'name') FROM (SELECT jsonb_build_object('name', coalesce(nullif(btrim(name_they_gave(who)), ''), 'No name yet'), 'ways', jsonb_agg(jsonb_build_object('way', way, 'in', ok, 'not', no, 'last', last) ORDER BY ok DESC)) p FROM r GROUP BY who) z), '[]')));
END $$;
REVOKE ALL ON FUNCTION public.how_people_sign_in(int) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.how_people_sign_in(int) TO authenticated;
NOTIFY pgrst, 'reload schema';
COMMIT;
