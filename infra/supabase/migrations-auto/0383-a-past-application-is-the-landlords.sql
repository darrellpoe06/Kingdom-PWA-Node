-- =============================================================================
-- 0383 -- a past application is the landlord's to open (DR-2324)
-- =============================================================================
-- Darrell 2026-12-24: "Past applications need to be only able to be opened by
-- landlords... not managers.. unless they apply again and historical accuracy is
-- what we want the management to be able to see". And: "Unless, again, a landlord
-- wants to give all that access... usually you only need the historical data when
-- it comes up again, and only to validate the new tenant".
--
-- MEASURED: 0152 lets a manager who holds application.review read every
-- application in the family, and 0359 brought the old form's answers into the
-- same table. So every past applicant's full answers were open to a manager.
--
--   1. A past application (it came from the old form) is read and changed by the
--      landlord's own family. The table itself refuses everybody else.
--   2. A manager reads the history: who, which home, when, where it stood, and who
--      got the place. No phone, email, answer or reason.
--   3. A manager opens one, whole, for one of two reasons:
--      'applied-again'  that person's new application is waiting on a decision;
--      'given'          the landlord gave this manager every past one, by name,
--                       and has not taken it back.
--   4. Each opening is written down: who, when, and which reason. The family reads it.
-- "Applied again" is a newer application, sent in the app, with the same phone or
-- the same email. A name alone never opens anything: two people can share one.
-- IDEMPOTENT.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.past_application_access (
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  person      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  given_by    uuid,
  given_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (instance_id, person)
);
CREATE TABLE IF NOT EXISTS public.past_application_openings (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.rental_applications(id) ON DELETE CASCADE,
  instance_id    uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  person         uuid NOT NULL,
  by_name        text NOT NULL DEFAULT '',
  reason         text NOT NULL CHECK (reason IN ('applied-again', 'given')),
  at             timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX IF NOT EXISTS past_application_openings_idx ON public.past_application_openings(application_id, at DESC);
COMMENT ON TABLE public.past_application_openings IS
  'DR-2324: one row when a manager opens a past application, and why it was open. Written only by open_past_application(); nobody edits or deletes one.';
REVOKE ALL ON public.past_application_access, public.past_application_openings FROM anon, authenticated;
GRANT SELECT ON public.past_application_access, public.past_application_openings TO authenticated;
ALTER TABLE public.past_application_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.past_application_openings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS past_application_access_read ON public.past_application_access;
CREATE POLICY past_application_access_read ON public.past_application_access FOR SELECT TO authenticated
  USING (person = auth.uid() OR coalesce(user_role_in_instance(instance_id), '') IN ('owner', 'admin'));
DROP POLICY IF EXISTS past_application_openings_read ON public.past_application_openings;
CREATE POLICY past_application_openings_read ON public.past_application_openings FOR SELECT TO authenticated
  USING (person = auth.uid() OR coalesce(user_role_in_instance(instance_id), '') IN ('owner', 'admin'));

CREATE OR REPLACE FUNCTION public.phone10(p text)
RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT CASE WHEN length(d) >= 10 THEN right(d, 10) END FROM (SELECT regexp_replace(coalesce(p, ''), '\D', '', 'g') AS d) x
$$;

CREATE OR REPLACE FUNCTION public.reviews_applications(p_instance uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM delegated_capabilities dc
                  WHERE dc.instance_id = p_instance AND dc.grantee_user_id = auth.uid()
                    AND dc.capability = 'application.review' AND dc.setting = 'allow')
$$;
REVOKE ALL ON FUNCTION public.reviews_applications(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reviews_applications(uuid) TO authenticated;

DROP POLICY IF EXISTS rental_applications_read ON public.rental_applications;
CREATE POLICY rental_applications_read ON public.rental_applications FOR SELECT TO authenticated
  USING (user_role_in_instance(instance_id) IN ('owner', 'admin', 'member')
         OR (imported_from IS NULL AND public.reviews_applications(instance_id)));
DROP POLICY IF EXISTS rental_applications_update ON public.rental_applications;
CREATE POLICY rental_applications_update ON public.rental_applications FOR UPDATE TO authenticated
  USING (user_role_in_instance(instance_id) IN ('owner', 'admin', 'member')
         OR (imported_from IS NULL AND public.reviews_applications(instance_id)))
  WITH CHECK (user_role_in_instance(instance_id) IN ('owner', 'admin', 'member')
         OR (imported_from IS NULL AND public.reviews_applications(instance_id)));

-- Calls noted on an application are read by whoever reads the application.
DROP POLICY IF EXISTS application_calls_read ON public.application_calls;
CREATE POLICY application_calls_read ON public.application_calls FOR SELECT TO authenticated
  USING (user_role_in_instance(instance_id) IN ('owner', 'admin', 'member')
         OR (public.reviews_applications(instance_id) AND EXISTS (SELECT 1 FROM rental_applications a WHERE a.id = application_id)));

-- Why a past application is open to the manager asking. NULL: it is closed.
CREATE OR REPLACE FUNCTION public.past_application_why(p_application uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE
    WHEN EXISTS (SELECT 1 FROM rental_applications again
                  WHERE again.instance_id = old.instance_id AND again.id <> old.id AND again.imported_from IS NULL
                    AND again.status IN ('submitted', 'reviewing') AND again.created_at > old.created_at
                    AND (public.phone10(again.applicant_phone) = public.phone10(old.applicant_phone)
                         OR lower(nullif(btrim(again.applicant_email), '')) = lower(nullif(btrim(old.applicant_email), '')))) THEN 'applied-again'
    WHEN EXISTS (SELECT 1 FROM past_application_access g WHERE g.instance_id = old.instance_id AND g.person = auth.uid()) THEN 'given'
  END
  FROM rental_applications old
 WHERE old.id = p_application AND old.imported_from IS NOT NULL AND public.reviews_applications(old.instance_id)
$$;
REVOKE ALL ON FUNCTION public.past_application_why(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.past_application_why(uuid) TO authenticated;

-- The history, for a manager. same_phone / other_phone name the tenancies whose
-- number does or does not match, so "got the place" stays right with no number shown.
CREATE OR REPLACE FUNCTION public.past_applications_history()
RETURNS TABLE (id uuid, instance_id uuid, rental_id uuid, applicant_name text, status text, imported_from text, created_at timestamptz, decided_at timestamptz,
               opens text, same_phone uuid[], other_phone uuid[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT a.id, a.instance_id, a.rental_id, a.applicant_name, a.status, a.imported_from, a.created_at, a.decided_at, public.past_application_why(a.id),
         coalesce((SELECT array_agg(t.id) FROM rental_tenancies t WHERE t.instance_id = a.instance_id AND public.phone10(t.tenant_phone) = public.phone10(a.applicant_phone)), '{}'),
         coalesce((SELECT array_agg(t.id) FROM rental_tenancies t WHERE t.instance_id = a.instance_id AND public.phone10(t.tenant_phone) <> public.phone10(a.applicant_phone)
                    AND split_part(lower(btrim(t.tenant_name)), ' ', 1) = split_part(lower(btrim(a.applicant_name)), ' ', 1)), '{}')
    FROM rental_applications a
   WHERE a.imported_from IS NOT NULL
     AND a.instance_id IN (SELECT dc.instance_id FROM delegated_capabilities dc
                            WHERE dc.grantee_user_id = auth.uid() AND dc.capability = 'application.review' AND dc.setting = 'allow')
     AND coalesce(user_role_in_instance(a.instance_id), '') NOT IN ('owner', 'admin', 'member')
   ORDER BY a.created_at DESC
   LIMIT 500
$$;
REVOKE ALL ON FUNCTION public.past_applications_history() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.past_applications_history() TO authenticated;

-- A manager opens one. The opening is written down before anything is shown.
CREATE OR REPLACE FUNCTION public.open_past_application(p_application uuid)
RETURNS SETOF public.rental_applications LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE why text := public.past_application_why(p_application); inst uuid; who text;
BEGIN
  IF why IS NULL THEN RAISE EXCEPTION 'that application is the landlord''s to open' USING ERRCODE = 'insufficient_privilege'; END IF;
  SELECT a.instance_id INTO inst FROM rental_applications a WHERE a.id = p_application;
  IF NOT EXISTS (SELECT 1 FROM past_application_openings o WHERE o.application_id = p_application AND o.person = auth.uid() AND o.reason = why AND o.at > now() - interval '10 minutes') THEN
    SELECT i.display_name INTO who FROM property_access_invites i
     WHERE i.instance_id = inst AND i.claimed_by = auth.uid() AND nullif(btrim(i.display_name), '') IS NOT NULL LIMIT 1;
    INSERT INTO past_application_openings (application_id, instance_id, person, by_name, reason) VALUES (p_application, inst, auth.uid(), coalesce(btrim(who), ''), why);
  END IF;
  RETURN QUERY SELECT * FROM rental_applications WHERE id = p_application;
END $$;
REVOKE ALL ON FUNCTION public.open_past_application(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.open_past_application(uuid) TO authenticated;

-- The landlord gives one manager every past application, or takes it back.
CREATE OR REPLACE FUNCTION public.give_past_applications(p_instance uuid, p_person uuid, p_yes boolean)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF coalesce(user_role_in_instance(p_instance), '') NOT IN ('owner', 'admin') THEN
    RAISE EXCEPTION 'only the owner gives this to a manager' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF p_yes IS NOT TRUE THEN
    DELETE FROM past_application_access WHERE instance_id = p_instance AND person = p_person;
    RETURN false;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM property_access_invites WHERE instance_id = p_instance AND claimed_by = p_person AND role_label = 'manager' AND NOT revoked) THEN
    RAISE EXCEPTION 'that person is not a manager who has signed in' USING ERRCODE = 'check_violation';
  END IF;
  INSERT INTO past_application_access (instance_id, person, given_by) VALUES (p_instance, p_person, auth.uid()) ON CONFLICT DO NOTHING;
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.give_past_applications(uuid, uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.give_past_applications(uuid, uuid, boolean) TO authenticated;

SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
