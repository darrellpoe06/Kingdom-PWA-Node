-- =============================================================================
-- 0464 -- somebody can ask about a home before they apply (DR-2582)
-- =============================================================================
-- Darrell, 2026-12-30, on letting people message about a home before they apply,
-- with a name and cell number required and a daily limit: "Yes... Agreed".
--
--   1. home_questions: who asks, their cell number, and the home. home_question_messages:
--      what either side said. Added to, never written over.
--   2. No account. Only about a home that is listed right now.
--   3. The link says which question; the cell number it was sent with opens it, as an
--      application's does (0463). Ten wrong tries in an hour and it rests for the hour.
--   4. The daily limit: five new questions from one number, sixty for one landlord, and
--      thirty messages on one question. We can stop any one of them, and let them back.
--   5. Read and answered by exactly the people who read applications (0152, 0383).
--   6. Nothing a phone is rung with carries a word of it, a name or a home.
-- IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
CREATE TABLE IF NOT EXISTS public.home_questions (
  id          uuid PRIMARY KEY,
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  rental_id   uuid REFERENCES public.rentals(id) ON DELETE SET NULL,
  asker_name  text NOT NULL CHECK (length(btrim(asker_name)) BETWEEN 1 AND 80),
  asker_phone text NOT NULL CHECK (asker_phone ~ '^[2-9][0-9]{9}$'),
  asked_by    uuid,
  stopped_at  timestamptz, -- we do not want more from this number
  created_at  timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX IF NOT EXISTS home_questions_idx ON public.home_questions(instance_id, created_at);
CREATE INDEX IF NOT EXISTS home_questions_phone_idx ON public.home_questions(asker_phone, created_at);
CREATE TABLE IF NOT EXISTS public.home_question_messages (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid NOT NULL REFERENCES public.home_questions(id) ON DELETE CASCADE,
  from_role   text NOT NULL CHECK (from_role IN ('asker', 'landlord', 'manager')),
  sender      uuid,
  sender_name text NOT NULL DEFAULT '',
  body        text NOT NULL CHECK (length(btrim(body)) BETWEEN 1 AND 4000),
  sent_at     timestamptz NOT NULL DEFAULT clock_timestamp(),
  settled_at  timestamptz -- we read it and it needs no answer
);
CREATE INDEX IF NOT EXISTS home_question_messages_idx ON public.home_question_messages(question_id, sent_at);
CREATE TABLE IF NOT EXISTS public.home_question_tries (
  question_id uuid NOT NULL REFERENCES public.home_questions(id) ON DELETE CASCADE,
  at          timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX IF NOT EXISTS home_question_tries_idx ON public.home_question_tries(question_id, at);
CREATE TABLE IF NOT EXISTS public.home_question_phones (
  question_id uuid NOT NULL REFERENCES public.home_questions(id) ON DELETE CASCADE,
  endpoint    text NOT NULL CHECK (endpoint LIKE 'https://%' AND length(endpoint) < 2000),
  p256dh      text NOT NULL CHECK (length(p256dh) < 400),
  auth        text NOT NULL CHECK (length(auth) < 200),
  PRIMARY KEY (question_id, endpoint)
);
REVOKE ALL ON public.home_questions, public.home_question_messages, public.home_question_tries, public.home_question_phones FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.home_questions, public.home_question_messages TO authenticated;
ALTER TABLE public.home_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.home_question_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.home_question_tries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.home_question_phones ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS home_questions_read ON public.home_questions;
CREATE POLICY home_questions_read ON public.home_questions FOR SELECT TO authenticated
  USING (user_role_in_instance(instance_id) IN ('owner', 'admin', 'member') OR reviews_applications(instance_id));
DROP POLICY IF EXISTS home_question_messages_read ON public.home_question_messages;
CREATE POLICY home_question_messages_read ON public.home_question_messages FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM home_questions q WHERE q.id = question_id)); -- the question's own wall decides

-- The number itself: ten digits, with or without the country's 1.
CREATE OR REPLACE FUNCTION public.a_cell_number(p text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT CASE WHEN d ~ '^1?[2-9][0-9]{9}$' THEN right(d, 10) END FROM (SELECT regexp_replace(coalesce(p, ''), '\D', '', 'g') AS d) x
$$;

-- p_id is made on their phone, so pressing Send twice on a weak signal is one question.
CREATE OR REPLACE FUNCTION public.ask_about_a_home(p_id uuid, p_rental uuid, p_name text, p_phone text, p_body text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE ph text := a_cell_number(p_phone); at_ uuid;
BEGIN
  IF length(btrim(coalesce(p_name, ''))) NOT BETWEEN 1 AND 80 THEN RAISE EXCEPTION 'please write your name' USING ERRCODE = 'check_violation'; END IF;
  IF ph IS NULL THEN RAISE EXCEPTION 'please write your cell number, all ten digits' USING ERRCODE = 'check_violation'; END IF;
  IF length(btrim(coalesce(p_body, ''))) NOT BETWEEN 1 AND 4000 THEN RAISE EXCEPTION 'please write your question' USING ERRCODE = 'check_violation'; END IF;
  IF p_id IS NULL THEN RAISE EXCEPTION 'that did not come through whole' USING ERRCODE = 'check_violation'; END IF;
  SELECT r.instance_id INTO at_ FROM rentals r WHERE r.id = p_rental AND EXISTS (SELECT 1 FROM public_vacancies() v WHERE v.id = r.id);
  IF EXISTS (SELECT 1 FROM home_questions q WHERE q.id = p_id AND q.asker_phone = ph) THEN RETURN jsonb_build_object('sent', true); END IF;
  IF at_ IS NULL THEN RAISE EXCEPTION 'that home is not listed any more' USING ERRCODE = 'no_data_found'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('home-questions:' || at_, 0)); -- two at once are counted as two
  IF EXISTS (SELECT 1 FROM home_questions q WHERE q.instance_id = at_ AND q.asker_phone = ph AND q.stopped_at IS NOT NULL) THEN RAISE EXCEPTION 'we cannot take more messages here; please call us' USING ERRCODE = 'check_violation'; END IF;
  IF (SELECT count(*) FROM home_questions q WHERE q.instance_id = at_ AND q.asker_phone = ph AND q.created_at > now() - interval '1 day') >= 5
     OR (SELECT count(*) FROM home_questions q WHERE q.instance_id = at_ AND q.created_at > now() - interval '1 day') >= 60 THEN
    RAISE EXCEPTION 'that is all we can take for today; please call us or try tomorrow' USING ERRCODE = 'check_violation';
  END IF;
  INSERT INTO home_questions (id, instance_id, rental_id, asker_name, asker_phone, asked_by) VALUES (p_id, at_, p_rental, btrim(p_name), ph, auth.uid());
  INSERT INTO home_question_messages (question_id, from_role, sender, sender_name, body) VALUES (p_id, 'asker', auth.uid(), btrim(p_name), btrim(p_body));
  RETURN jsonb_build_object('sent', true);
END $$;

-- Is this the person who asked? 'yes', 'no', or 'rest' after ten wrong tries in an hour.
CREATE OR REPLACE FUNCTION public.is_the_asker(p_question uuid, p_proof text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE q home_questions;
BEGIN
  SELECT * INTO q FROM home_questions WHERE id = p_question FOR UPDATE;
  IF q.id IS NULL THEN RETURN 'no'; END IF;
  IF q.asked_by IS NOT NULL AND q.asked_by = ANY (accounts_of_person(auth.uid())) THEN RETURN 'yes'; END IF;
  IF (SELECT count(*) FROM home_question_tries t WHERE t.question_id = q.id AND t.at > now() - interval '1 hour') >= 10 THEN RETURN 'rest'; END IF;
  IF a_cell_number(p_proof) = q.asker_phone THEN RETURN 'yes'; END IF;
  IF nullif(btrim(p_proof), '') IS NOT NULL THEN INSERT INTO home_question_tries (question_id) VALUES (q.id); END IF;
  RETURN 'no';
END $$;

CREATE OR REPLACE FUNCTION public.my_question(p_question uuid, p_proof text DEFAULT '') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE who text := is_the_asker(p_question, p_proof);
BEGIN
  IF who <> 'yes' THEN RETURN jsonb_build_object('who', who); END IF;
  RETURN (SELECT jsonb_build_object('who', 'yes', 'open', q.stopped_at IS NULL, 'words',
    coalesce((SELECT jsonb_agg(jsonb_build_object('id', m.id, 'mine', m.from_role = 'asker', 'body', m.body, 'at', m.sent_at) ORDER BY m.sent_at)
                FROM home_question_messages m WHERE m.question_id = q.id), '[]')) FROM home_questions q WHERE q.id = p_question);
END $$;

CREATE OR REPLACE FUNCTION public.say_on_my_question(p_question uuid, p_proof text, p_body text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE who text := is_the_asker(p_question, p_proof);
BEGIN
  IF who <> 'yes' THEN RETURN jsonb_build_object('who', who); END IF;
  IF length(btrim(coalesce(p_body, ''))) NOT BETWEEN 1 AND 4000 THEN RAISE EXCEPTION 'write the message first' USING ERRCODE = 'check_violation'; END IF;
  IF EXISTS (SELECT 1 FROM home_questions q WHERE q.id = p_question AND q.stopped_at IS NOT NULL) THEN RAISE EXCEPTION 'we cannot take more messages here; please call us' USING ERRCODE = 'no_data_found'; END IF;
  IF (SELECT count(*) FROM home_question_messages m WHERE m.question_id = p_question AND m.from_role = 'asker' AND m.sent_at > now() - interval '1 day') >= 30 THEN
    RAISE EXCEPTION 'that is a lot for one day; we have what you wrote' USING ERRCODE = 'check_violation';
  END IF;
  INSERT INTO home_question_messages (question_id, from_role, sender, sender_name, body)
  SELECT q.id, 'asker', auth.uid(), q.asker_name, btrim(p_body) FROM home_questions q WHERE q.id = p_question;
  RETURN jsonb_build_object('who', 'yes', 'sent', true);
END $$;

-- Our side: the family, and a manager given the applications.
CREATE OR REPLACE FUNCTION public.answers_questions(p_question uuid) RETURNS uuid LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE at_ uuid := (SELECT q.instance_id FROM home_questions q WHERE q.id = p_question);
BEGIN
  IF at_ IS NULL OR NOT (coalesce(user_role_in_instance(at_), '') IN ('owner', 'admin') OR reviews_applications(at_)) THEN RAISE EXCEPTION 'the owners and their managers answer here' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN at_;
END $$;

CREATE OR REPLACE FUNCTION public.answer_question(p_question uuid, p_body text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE at_ uuid := answers_questions(p_question); who text; made uuid;
BEGIN
  IF length(btrim(coalesce(p_body, ''))) NOT BETWEEN 1 AND 4000 THEN RAISE EXCEPTION 'write the message first' USING ERRCODE = 'check_violation'; END IF;
  who := coalesce((SELECT nullif(btrim(m.display_name), '') FROM instance_members m WHERE m.instance_id = at_ AND m.user_id = auth.uid() LIMIT 1),
                  (SELECT nullif(btrim(i.display_name), '') FROM property_access_invites i WHERE i.instance_id = at_ AND i.claimed_by = auth.uid() AND nullif(btrim(i.display_name), '') IS NOT NULL LIMIT 1), '');
  INSERT INTO home_question_messages (question_id, from_role, sender, sender_name, body)
  VALUES (p_question, CASE WHEN coalesce(user_role_in_instance(at_), '') IN ('owner', 'admin') THEN 'landlord' ELSE 'manager' END, auth.uid(), who, btrim(p_body)) RETURNING id INTO made;
  RETURN made;
END $$;

CREATE OR REPLACE FUNCTION public.no_answer_to_question(p_question uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM answers_questions(p_question);
  UPDATE home_question_messages SET settled_at = now() WHERE question_id = p_question AND from_role = 'asker' AND settled_at IS NULL;
END $$;

-- Stop a number, or let it back. It covers everything that number asked this landlord.
CREATE OR REPLACE FUNCTION public.stop_their_questions(p_question uuid, p_stop boolean DEFAULT true) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE at_ uuid := answers_questions(p_question);
BEGIN
  UPDATE home_questions q SET stopped_at = CASE WHEN p_stop THEN coalesce(q.stopped_at, now()) END
   WHERE q.instance_id = at_ AND q.asker_phone = (SELECT o.asker_phone FROM home_questions o WHERE o.id = p_question);
END $$;

-- Their phone may be told when we answer. Only the one who asked can ask for it.
CREATE OR REPLACE FUNCTION public.tell_this_phone_of_an_answer(p_question uuid, p_proof text, p_endpoint text, p_p256dh text, p_auth text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF is_the_asker(p_question, p_proof) <> 'yes' THEN RETURN false; END IF;
  IF (SELECT count(*) FROM home_question_phones WHERE question_id = p_question AND endpoint <> p_endpoint) >= 4 THEN RETURN false; END IF;
  INSERT INTO home_question_phones (question_id, endpoint, p256dh, auth) VALUES (p_question, p_endpoint, p_p256dh, p_auth)
  ON CONFLICT (question_id, endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth;
  RETURN true;
END $$;

-- For the site's own sender and nobody else, shaped as 0463's are.
CREATE OR REPLACE FUNCTION public.question_to_ring(p_key uuid) RETURNS TABLE (instance_id uuid, once text, side text, home_id uuid, user_ids uuid[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT q.instance_id, 'home-question:' || m.id, 'asker', NULL::uuid, array_agg(DISTINCT p.person)
    FROM home_question_messages m JOIN home_questions q ON q.id = m.question_id
    CROSS JOIN LATERAL (
      SELECT im.user_id AS person FROM instance_members im WHERE im.instance_id = q.instance_id AND im.role IN ('owner', 'admin')
      UNION SELECT d.grantee_user_id FROM delegated_capabilities d WHERE d.instance_id = q.instance_id AND d.capability = 'application.review' AND d.setting = 'allow') p
    LEFT JOIN arrival_choices c ON c.user_id = p.person
   WHERE q.id = p_key AND q.stopped_at IS NULL AND m.from_role = 'asker' AND m.sent_at > now() - interval '15 minutes' AND p.person IS NOT NULL
     AND coalesce((c.rings ->> 'people')::boolean, true) AND NOT extract(dow FROM now() AT TIME ZONE 'America/Chicago')::int = ANY (coalesce(c.quiet_days, '{}'))
     AND NOT EXISTS (SELECT 1 FROM push_sends s WHERE s.instance_id = q.instance_id AND s.dedupe_key = 'home-question:' || m.id)
   GROUP BY q.instance_id, m.id LIMIT 30
$$;
CREATE OR REPLACE FUNCTION public.question_answered_for(p_question uuid)
RETURNS TABLE (instance_id uuid, status text, moved_at timestamptz, endpoint text, p256dh text, auth text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT q.instance_id, 'answered', m.sent_at, p.endpoint, p.p256dh, p.auth
    FROM home_questions q JOIN home_question_phones p ON p.question_id = q.id
    JOIN LATERAL (SELECT x.sent_at, x.from_role FROM home_question_messages x WHERE x.question_id = q.id ORDER BY x.sent_at DESC LIMIT 1) m ON true
   WHERE q.id = p_question AND m.from_role <> 'asker' AND m.sent_at > now() - interval '15 minutes'
$$;

REVOKE ALL ON FUNCTION public.is_the_asker(uuid, text), public.answers_questions(uuid), public.question_to_ring(uuid), public.question_answered_for(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.ask_about_a_home(uuid, uuid, text, text, text), public.my_question(uuid, text), public.say_on_my_question(uuid, text, text),
  public.tell_this_phone_of_an_answer(uuid, text, text, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.answer_question(uuid, text), public.no_answer_to_question(uuid), public.stop_their_questions(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ask_about_a_home(uuid, uuid, text, text, text), public.my_question(uuid, text), public.say_on_my_question(uuid, text, text),
  public.tell_this_phone_of_an_answer(uuid, text, text, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.answer_question(uuid, text), public.no_answer_to_question(uuid), public.stop_their_questions(uuid, boolean) TO authenticated;
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN GRANT EXECUTE ON FUNCTION public.question_to_ring(uuid), public.question_answered_for(uuid) TO service_role; END IF;
END $$;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
COMMIT;
