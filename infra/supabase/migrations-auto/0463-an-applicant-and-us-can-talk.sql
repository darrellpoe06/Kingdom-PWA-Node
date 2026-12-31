-- =============================================================================
-- 0463 -- an applicant and Poe Properties can talk before anybody moves in (DR-2578)
-- =============================================================================
-- Darrell, 2026-12-30: "potential tenants to be able to have access enough for them
-- to be able to check on their applications and to see and to discuss things back and
-- forth, even before they become actual tenants. So that way we don't have to discuss
-- things through other social media apps."
--
--   1. application_messages: what was said about one application, by either side.
--      Added to, never written over. Deleting the application (0402) takes it too.
--   2. No account. The link says which application; the cell number or email on that
--      application says it is them. The link alone was enough for one word and a date
--      (0359). It is not enough for a conversation: links get forwarded.
--   3. Ten wrong tries in an hour and it rests for the hour. An unknown application
--      and a wrong number get the same answer, so nothing can be tested here.
--   4. Our side reads it exactly where it reads the application (0152, 0383).
--   5. application_talk_to_ring(), application_answered_for(): the site's own sender
--      asks who hears it. Neither carries a word of it, a name or a home.
-- IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
CREATE TABLE IF NOT EXISTS public.application_messages (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.rental_applications(id) ON DELETE CASCADE,
  from_role      text NOT NULL CHECK (from_role IN ('applicant', 'landlord', 'manager')),
  sender         uuid,
  sender_name    text NOT NULL DEFAULT '',
  body           text NOT NULL CHECK (length(btrim(body)) BETWEEN 1 AND 4000),
  sent_at        timestamptz NOT NULL DEFAULT clock_timestamp(),
  settled_at     timestamptz -- we read it and it needs no answer, such as a thank you
);
CREATE INDEX IF NOT EXISTS application_messages_idx ON public.application_messages(application_id, sent_at);
CREATE TABLE IF NOT EXISTS public.application_tries (
  application_id uuid NOT NULL REFERENCES public.rental_applications(id) ON DELETE CASCADE,
  at             timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX IF NOT EXISTS application_tries_idx ON public.application_tries(application_id, at);
REVOKE ALL ON public.application_messages, public.application_tries FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.application_messages TO authenticated;
ALTER TABLE public.application_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_tries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS application_messages_read ON public.application_messages;
CREATE POLICY application_messages_read ON public.application_messages FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM rental_applications a WHERE a.id = application_id)); -- the application's own wall decides

-- Is this the person who applied? 'yes', 'no', or 'rest' after ten wrong tries in an hour.
-- Signed in on the account that sent it is a yes; otherwise the cell number or email on it.
CREATE OR REPLACE FUNCTION public.is_the_applicant(p_application uuid, p_proof text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a rental_applications;
BEGIN
  SELECT * INTO a FROM rental_applications WHERE id = p_application AND imported_from IS NULL FOR UPDATE;
  IF a.id IS NULL THEN RETURN 'no'; END IF;
  IF a.submitted_by IS NOT NULL AND a.submitted_by = ANY (accounts_of_person(auth.uid())) THEN RETURN 'yes'; END IF;
  IF (SELECT count(*) FROM application_tries t WHERE t.application_id = a.id AND t.at > now() - interval '1 hour') >= 10 THEN RETURN 'rest'; END IF;
  IF phone10(p_proof) = phone10(a.applicant_phone) OR lower(nullif(btrim(p_proof), '')) = lower(nullif(btrim(a.applicant_email), '')) THEN RETURN 'yes'; END IF;
  IF nullif(btrim(p_proof), '') IS NOT NULL THEN INSERT INTO application_tries (application_id) VALUES (a.id); END IF; -- opening the page is not a try
  RETURN 'no';
END $$;

-- May they still write? Until it is declined or withdrawn; after that, only to answer something we wrote since.
CREATE OR REPLACE FUNCTION public.application_talk_open(p_application uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT a.status NOT IN ('declined', 'withdrawn')
         OR EXISTS (SELECT 1 FROM application_messages m WHERE m.application_id = a.id AND m.from_role <> 'applicant' AND m.sent_at > coalesce(a.moved_at, a.decided_at, a.created_at))
    FROM rental_applications a WHERE a.id = p_application
$$;

CREATE OR REPLACE FUNCTION public.my_application_talk(p_application uuid, p_proof text DEFAULT '') RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE who text := is_the_applicant(p_application, p_proof);
BEGIN
  IF who <> 'yes' THEN RETURN jsonb_build_object('who', who); END IF;
  RETURN jsonb_build_object('who', 'yes', 'open', application_talk_open(p_application), 'words',
    coalesce((SELECT jsonb_agg(jsonb_build_object('id', m.id, 'mine', m.from_role = 'applicant', 'body', m.body, 'at', m.sent_at) ORDER BY m.sent_at)
                FROM application_messages m WHERE m.application_id = p_application), '[]'));
END $$;

CREATE OR REPLACE FUNCTION public.say_on_my_application(p_application uuid, p_proof text, p_body text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE who text := is_the_applicant(p_application, p_proof);
BEGIN
  IF who <> 'yes' THEN RETURN jsonb_build_object('who', who); END IF;
  IF length(btrim(coalesce(p_body, ''))) NOT BETWEEN 1 AND 4000 THEN RAISE EXCEPTION 'write the message first' USING ERRCODE = 'check_violation'; END IF;
  IF NOT application_talk_open(p_application) THEN RAISE EXCEPTION 'this application is closed' USING ERRCODE = 'no_data_found'; END IF;
  IF (SELECT count(*) FROM application_messages m WHERE m.application_id = p_application AND m.from_role = 'applicant' AND m.sent_at > now() - interval '1 day') >= 30 THEN
    RAISE EXCEPTION 'that is a lot for one day; we have what you wrote' USING ERRCODE = 'check_violation';
  END IF;
  INSERT INTO application_messages (application_id, from_role, sender, sender_name, body)
  SELECT a.id, 'applicant', auth.uid(), a.applicant_name, btrim(p_body) FROM rental_applications a WHERE a.id = p_application;
  RETURN jsonb_build_object('who', 'yes', 'sent', true);
END $$;

-- Our side: the family, and a manager given the applications.
CREATE OR REPLACE FUNCTION public.answer_applicant(p_application uuid, p_body text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a rental_applications; ours boolean; who text; made uuid;
BEGIN
  SELECT * INTO a FROM rental_applications WHERE id = p_application;
  ours := coalesce(user_role_in_instance(a.instance_id), '') IN ('owner', 'admin');
  IF a.id IS NULL OR NOT (ours OR reviews_applications(a.instance_id)) THEN RAISE EXCEPTION 'the owners and their managers answer here' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF a.imported_from IS NOT NULL THEN RAISE EXCEPTION 'this one came in on the old form, so it has no page to answer on; call or text them' USING ERRCODE = 'check_violation'; END IF;
  IF length(btrim(coalesce(p_body, ''))) NOT BETWEEN 1 AND 4000 THEN RAISE EXCEPTION 'write the message first' USING ERRCODE = 'check_violation'; END IF;
  who := coalesce((SELECT nullif(btrim(m.display_name), '') FROM instance_members m WHERE m.instance_id = a.instance_id AND m.user_id = auth.uid() LIMIT 1),
                  (SELECT nullif(btrim(i.display_name), '') FROM property_access_invites i WHERE i.instance_id = a.instance_id AND i.claimed_by = auth.uid() AND nullif(btrim(i.display_name), '') IS NOT NULL LIMIT 1), '');
  INSERT INTO application_messages (application_id, from_role, sender, sender_name, body)
  VALUES (a.id, CASE WHEN ours THEN 'landlord' ELSE 'manager' END, auth.uid(), who, btrim(p_body)) RETURNING id INTO made;
  RETURN made;
END $$;

CREATE OR REPLACE FUNCTION public.no_answer_needed(p_application uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE at_ uuid := (SELECT a.instance_id FROM rental_applications a WHERE a.id = p_application);
BEGIN
  IF at_ IS NULL OR NOT (coalesce(user_role_in_instance(at_), '') IN ('owner', 'admin') OR reviews_applications(at_)) THEN RAISE EXCEPTION 'the owners and their managers say so' USING ERRCODE = 'insufficient_privilege'; END IF;
  UPDATE application_messages SET settled_at = now() WHERE application_id = p_application AND from_role = 'applicant' AND settled_at IS NULL;
END $$;

-- Signed in, on any device: the applications sent from this person's own account. Our own people file for others, so theirs are not listed.
CREATE OR REPLACE FUNCTION public.my_applications() RETURNS TABLE (id uuid, place text, status text, sent_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT a.id, coalesce(nullif(btrim(r.display_name), ''), ''), a.status, a.created_at
    FROM rental_applications a LEFT JOIN rentals r ON r.id = a.rental_id
   WHERE auth.uid() IS NOT NULL AND a.imported_from IS NULL AND a.submitted_by = ANY (accounts_of_person(auth.uid()))
     AND coalesce(user_role_in_instance(a.instance_id), '') NOT IN ('owner', 'admin', 'member') AND NOT reviews_applications(a.instance_id)
   ORDER BY a.created_at DESC LIMIT 20
$$;

-- For the site's own sender and nobody else, shaped as phones_to_ring is (0406).
CREATE OR REPLACE FUNCTION public.application_talk_to_ring(p_key uuid) RETURNS TABLE (instance_id uuid, once text, side text, home_id uuid, user_ids uuid[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT a.instance_id, 'application-talk:' || m.id, 'applicant', NULL::uuid, array_agg(DISTINCT p.person)
    FROM application_messages m JOIN rental_applications a ON a.id = m.application_id
    CROSS JOIN LATERAL (
      SELECT im.user_id AS person FROM instance_members im WHERE im.instance_id = a.instance_id AND im.role IN ('owner', 'admin')
      UNION SELECT d.grantee_user_id FROM delegated_capabilities d WHERE d.instance_id = a.instance_id AND d.capability = 'application.review' AND d.setting = 'allow') p
    LEFT JOIN arrival_choices c ON c.user_id = p.person
   WHERE a.id = p_key AND m.from_role = 'applicant' AND m.sent_at > now() - interval '15 minutes' AND p.person IS NOT NULL
     AND coalesce((c.rings ->> 'people')::boolean, true) AND NOT extract(dow FROM now() AT TIME ZONE 'America/Chicago')::int = ANY (coalesce(c.quiet_days, '{}'))
     AND NOT EXISTS (SELECT 1 FROM push_sends s WHERE s.instance_id = a.instance_id AND s.dedupe_key = 'application-talk:' || m.id)
   GROUP BY a.instance_id, m.id LIMIT 30
$$;
CREATE OR REPLACE FUNCTION public.application_answered_for(p_application uuid)
RETURNS TABLE (instance_id uuid, status text, moved_at timestamptz, endpoint text, p256dh text, auth text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT a.instance_id, 'answered', m.sent_at, p.endpoint, p.p256dh, p.auth
    FROM rental_applications a JOIN application_phones p ON p.application_id = a.id
    JOIN LATERAL (SELECT x.sent_at, x.from_role FROM application_messages x WHERE x.application_id = a.id ORDER BY x.sent_at DESC LIMIT 1) m ON true
   WHERE a.id = p_application AND a.imported_from IS NULL AND m.from_role <> 'applicant' AND m.sent_at > now() - interval '15 minutes'
$$;

-- Approved is when there is the most to talk about, so a phone may still ask to be told then.
CREATE OR REPLACE FUNCTION public.tell_this_phone(p_application uuid, p_endpoint text, p_p256dh text, p_auth text, p_on boolean DEFAULT true)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT coalesce(p_on, true) THEN DELETE FROM application_phones WHERE application_id = p_application AND endpoint = p_endpoint; RETURN true; END IF;
  IF NOT EXISTS (SELECT 1 FROM rental_applications WHERE id = p_application AND imported_from IS NULL AND status IN ('submitted', 'reviewing', 'waitlisted', 'approved')) THEN RETURN false; END IF;
  IF (SELECT count(*) FROM application_phones WHERE application_id = p_application AND endpoint <> p_endpoint) >= 4 THEN RETURN false; END IF;
  INSERT INTO application_phones (application_id, endpoint, p256dh, auth) VALUES (p_application, p_endpoint, p_p256dh, p_auth)
  ON CONFLICT (application_id, endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth;
  RETURN true;
END $$;

REVOKE ALL ON FUNCTION public.is_the_applicant(uuid, text), public.application_talk_open(uuid), public.application_talk_to_ring(uuid), public.application_answered_for(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.my_application_talk(uuid, text), public.say_on_my_application(uuid, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.answer_applicant(uuid, text), public.no_answer_needed(uuid), public.my_applications() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_application_talk(uuid, text), public.say_on_my_application(uuid, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.answer_applicant(uuid, text), public.no_answer_needed(uuid), public.my_applications() TO authenticated;
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN GRANT EXECUTE ON FUNCTION public.application_talk_to_ring(uuid), public.application_answered_for(uuid) TO service_role; END IF;
END $$;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
COMMIT;
