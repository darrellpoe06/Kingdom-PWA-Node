-- =============================================================================
-- 0380 -- an applicant is told when it moves, and we see what they see (DR-2319)
-- =============================================================================
-- Darrell, 2026-12-24: "What does the person who submitted an application see? How
-- can we see what they see? How do we know what they know?... does she get an
-- instant notification?"
--
-- Her page changed when we marked it, and nothing told her to look. Nothing told
-- us whether she had.
--
--   1. application_looks: each time the page is opened from the link, when, and the
--      word it showed. Our own people looking are not counted as her.
--   2. application_phones: a phone she asked to be told on. She needs no account.
--      The id of her own application is the proof, as it is for everything else on
--      her page (0359). At most four phones for one application.
--   3. application_news_for(): the site's own sender asks it, and nobody else: did
--      this application really move in the last fifteen minutes, and to whom is it
--      told. The word itself is never in it: a lock screen is public.
-- IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
ALTER TABLE public.rental_applications ADD COLUMN IF NOT EXISTS moved_at timestamptz;
CREATE OR REPLACE FUNCTION public.rental_application_moved() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN NEW.moved_at := now(); ELSE NEW.moved_at := OLD.moved_at; END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS rental_application_moved_t ON public.rental_applications;
CREATE TRIGGER rental_application_moved_t BEFORE UPDATE ON public.rental_applications FOR EACH ROW EXECUTE FUNCTION public.rental_application_moved();

CREATE TABLE IF NOT EXISTS public.application_looks (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  application_id uuid NOT NULL REFERENCES public.rental_applications(id) ON DELETE CASCADE,
  showed         text NOT NULL,
  looked_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS application_looks_idx ON public.application_looks(application_id, looked_at DESC);
CREATE TABLE IF NOT EXISTS public.application_phones (
  application_id uuid NOT NULL REFERENCES public.rental_applications(id) ON DELETE CASCADE,
  endpoint       text NOT NULL CHECK (length(endpoint) <= 1000 AND endpoint ~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)/'), -- the phone makers' own, and nowhere else
  p256dh         text NOT NULL CHECK (length(p256dh) <= 200),
  auth           text NOT NULL CHECK (length(auth) <= 100),
  asked_at       timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (application_id, endpoint)
);
REVOKE ALL ON public.application_looks, public.application_phones FROM anon, authenticated;
GRANT SELECT ON public.application_looks TO authenticated;
ALTER TABLE public.application_looks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_phones ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS application_looks_read ON public.application_looks;
CREATE POLICY application_looks_read ON public.application_looks FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM rental_applications a WHERE a.id = application_id)); -- whoever may read the application (0152)

CREATE OR REPLACE FUNCTION public.i_looked_at_my_application(p_application uuid) RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO application_looks (application_id, showed)
  SELECT a.id, a.status FROM rental_applications a
   WHERE a.id = p_application AND a.imported_from IS NULL AND coalesce(user_role_in_instance(a.instance_id), '') NOT IN ('owner', 'admin', 'member')
     AND NOT EXISTS (SELECT 1 FROM delegated_capabilities d WHERE d.instance_id = a.instance_id AND d.grantee_user_id = auth.uid() AND d.capability = 'application.review')
     AND NOT EXISTS (SELECT 1 FROM application_looks l WHERE l.application_id = a.id AND l.showed = a.status AND l.looked_at > now() - interval '5 minutes')
     AND (SELECT count(*) FROM application_looks l WHERE l.application_id = a.id) < 500
$$;

CREATE OR REPLACE FUNCTION public.tell_this_phone(p_application uuid, p_endpoint text, p_p256dh text, p_auth text, p_on boolean DEFAULT true)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT coalesce(p_on, true) THEN DELETE FROM application_phones WHERE application_id = p_application AND endpoint = p_endpoint; RETURN true; END IF;
  IF NOT EXISTS (SELECT 1 FROM rental_applications WHERE id = p_application AND imported_from IS NULL AND status IN ('submitted', 'reviewing')) THEN RETURN false; END IF;
  IF (SELECT count(*) FROM application_phones WHERE application_id = p_application AND endpoint <> p_endpoint) >= 4 THEN RETURN false; END IF;
  INSERT INTO application_phones (application_id, endpoint, p256dh, auth) VALUES (p_application, p_endpoint, p_p256dh, p_auth)
  ON CONFLICT (application_id, endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth;
  RETURN true;
END $$;

-- For our side: what they know. Only for an application this person may already read.
CREATE OR REPLACE FUNCTION public.what_they_know(p_application uuid)
RETURNS TABLE (last_looked timestamptz, it_showed text, times integer, will_be_told boolean, moved_at timestamptz) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT (SELECT max(l.looked_at) FROM application_looks l WHERE l.application_id = a.id),
         (SELECT l.showed FROM application_looks l WHERE l.application_id = a.id ORDER BY l.looked_at DESC, l.id DESC LIMIT 1),
         (SELECT count(*)::integer FROM application_looks l WHERE l.application_id = a.id),
         EXISTS (SELECT 1 FROM application_phones p WHERE p.application_id = a.id), a.moved_at
    FROM rental_applications a
   WHERE a.id = p_application
     AND (coalesce(user_role_in_instance(a.instance_id), '') IN ('owner', 'admin', 'member')
          OR EXISTS (SELECT 1 FROM delegated_capabilities d WHERE d.instance_id = a.instance_id AND d.grantee_user_id = auth.uid() AND d.capability = 'application.review' AND d.setting = 'allow'))
$$;

CREATE OR REPLACE FUNCTION public.application_news_for(p_application uuid)
RETURNS TABLE (instance_id uuid, status text, moved_at timestamptz, endpoint text, p256dh text, auth text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT a.instance_id, a.status, a.moved_at, p.endpoint, p.p256dh, p.auth FROM rental_applications a JOIN application_phones p ON p.application_id = a.id
   WHERE a.id = p_application AND a.imported_from IS NULL AND a.moved_at > now() - interval '15 minutes' AND a.status IN ('reviewing', 'approved', 'declined')
$$;
REVOKE ALL ON FUNCTION public.i_looked_at_my_application(uuid), public.tell_this_phone(uuid, text, text, text, boolean), public.what_they_know(uuid), public.application_news_for(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.what_they_know(uuid), public.application_news_for(uuid) FROM anon;
REVOKE ALL ON FUNCTION public.application_news_for(uuid) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.i_looked_at_my_application(uuid), public.tell_this_phone(uuid, text, text, text, boolean) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.what_they_know(uuid) TO authenticated;
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN GRANT EXECUTE ON FUNCTION public.application_news_for(uuid) TO service_role; END IF;
END $$;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
COMMIT;
