-- 0431: one inbox for the rentals: who may see it, since when, and who texted whom (DR-2487).
--
--   A text sent from a phone left no trace, and anyone who could message tenants read every message ever sent. Here a text is
--   on a list until somebody says it went, by name and time; and an owner chooses, person by person, whether they see all of
--   it, only from a day on, only for a season, or none. The rule is under the tables, so no screen shows what it holds back.
--   Nobody chosen for keeps what they have today. What a person wrote, or was sent by name, they always see.
BEGIN;
SET LOCAL check_function_bodies = off;

CREATE TABLE IF NOT EXISTS public.property_inbox_access (
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  person      uuid NOT NULL, -- their account; their invitation until they come in
  how         text NOT NULL CHECK (how IN ('all', 'from', 'season', 'none')),
  see_from    timestamptz,
  see_until   timestamptz,
  set_by      uuid,
  set_at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (instance_id, person),
  CHECK (how NOT IN ('from', 'season') OR see_from IS NOT NULL),
  CHECK (how <> 'season' OR (see_until IS NOT NULL AND see_until > see_from))
);
ALTER TABLE public.property_inbox_access ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.property_inbox_access FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS public.property_texts (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id  uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  round        uuid NOT NULL,
  tenancy_id   uuid REFERENCES public.rental_tenancies(id) ON DELETE CASCADE,
  person       uuid,
  to_name      text NOT NULL,
  body         text NOT NULL CHECK (length(btrim(body)) BETWEEN 1 AND 4000),
  asked_of     uuid,
  asked_name   text,
  created_by   uuid NOT NULL,
  created_name text,
  created_at   timestamptz NOT NULL DEFAULT now(),
  texted_by    uuid,
  texted_name  text,
  texted_at    timestamptz,
  CHECK ((tenancy_id IS NULL) <> (person IS NULL))
);
CREATE INDEX IF NOT EXISTS property_texts_when ON public.property_texts (instance_id, created_at DESC);
ALTER TABLE public.property_texts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.property_texts FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.property_texts TO authenticated;

/* May the reader see something from that moment? Owners always; anyone nobody chose for, as before. */
CREATE OR REPLACE FUNCTION public.inbox_lets_me(p_instance uuid, p_at timestamptz) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce((SELECT CASE a.how WHEN 'all' THEN true WHEN 'none' THEN false WHEN 'from' THEN p_at >= a.see_from ELSE p_at >= a.see_from AND p_at < a.see_until END
                     FROM property_inbox_access a WHERE a.instance_id = p_instance AND a.person = ANY (accounts_of_person(auth.uid()))
                      AND coalesce(user_role_in_instance(p_instance), '') NOT IN ('owner', 'admin') ORDER BY a.set_at DESC LIMIT 1), true)
$$;

-- A tenant's own thread is theirs, whatever was chosen for them as a worker.
DROP POLICY IF EXISTS inbox_since_when ON public.tenant_messages;
CREATE POLICY inbox_since_when ON public.tenant_messages AS RESTRICTIVE FOR SELECT TO authenticated
  USING (sender_user_id = (SELECT auth.uid()) OR public.user_is_tenant(tenancy_id) OR public.user_is_tenancy_household(tenancy_id) OR public.inbox_lets_me(instance_id, sent_at));
DROP POLICY IF EXISTS inbox_since_when ON public.property_team_messages;
CREATE POLICY inbox_since_when ON public.property_team_messages AS RESTRICTIVE FOR SELECT TO authenticated
  USING (sender_user_id = (SELECT auth.uid()) OR (SELECT auth.uid()) = ANY (to_users) OR public.inbox_lets_me(instance_id, sent_at));

DROP POLICY IF EXISTS property_texts_read ON public.property_texts;
CREATE POLICY property_texts_read ON public.property_texts FOR SELECT TO authenticated
  USING (public.property_seat(instance_id) = 'landlord' OR (public.property_seat(instance_id) = 'manager' AND (
           created_by = (SELECT auth.uid()) OR asked_of = (SELECT auth.uid())
           OR ((tenancy_id IS NULL OR public.may_write_to_home(tenancy_id)) AND public.inbox_lets_me(instance_id, created_at)))));

/* The people an owner chooses for: managers and workers, and what each may see now. */
CREATE OR REPLACE FUNCTION public.who_sees_the_inbox(p_instance uuid) RETURNS TABLE (person uuid, name text, seat text, how text, see_from timestamptz, see_until timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT t.person, t.name, t.seat, a.how, a.see_from, a.see_until FROM public.everybody_i_can_tell(p_instance) t
    LEFT JOIN property_inbox_access a ON a.instance_id = p_instance AND a.person = t.person
   WHERE public.user_role_in_instance(p_instance) IN ('owner', 'admin') AND t.seat <> 'owner'
$$;

/* 'usual' takes the choice away again. */
CREATE OR REPLACE FUNCTION public.let_them_see(p_instance uuid, p_person uuid, p_how text, p_from timestamptz DEFAULT NULL, p_until timestamptz DEFAULT NULL) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF coalesce(user_role_in_instance(p_instance), '') NOT IN ('owner', 'admin') THEN RAISE EXCEPTION 'only an owner chooses who sees the inbox' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF NOT EXISTS (SELECT 1 FROM everybody_i_can_tell(p_instance) t WHERE t.person = p_person AND t.seat <> 'owner') THEN RAISE EXCEPTION 'choose somebody who works with you' USING ERRCODE = 'check_violation'; END IF;
  DELETE FROM property_inbox_access WHERE instance_id = p_instance AND person = p_person;
  IF p_how <> 'usual' THEN
    INSERT INTO property_inbox_access (instance_id, person, how, see_from, see_until, set_by)
    VALUES (p_instance, p_person, p_how, CASE WHEN p_how IN ('from', 'season') THEN p_from END, CASE WHEN p_how = 'season' THEN p_until END, auth.uid());
  END IF;
  INSERT INTO audit_log (instance_id, user_id, action, entity_type, entity_id, to_value, note)
  VALUES (p_instance, auth.uid(), 'update', 'inbox_access', p_person, jsonb_build_object('how', p_how, 'from', p_from, 'until', p_until), 'who sees the inbox');
END $$;

/* A choice made before somebody came in is theirs when they do. */
CREATE OR REPLACE FUNCTION public.inbox_choice_is_theirs() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.claimed_by IS NOT NULL AND NEW.claimed_by IS DISTINCT FROM OLD.claimed_by THEN
    IF EXISTS (SELECT 1 FROM property_inbox_access WHERE instance_id = NEW.instance_id AND person = NEW.claimed_by) THEN
      DELETE FROM property_inbox_access WHERE instance_id = NEW.instance_id AND person = NEW.id;
    ELSE UPDATE property_inbox_access SET person = NEW.claimed_by WHERE instance_id = NEW.instance_id AND person = NEW.id; END IF;
    UPDATE property_texts SET person = NEW.claimed_by WHERE instance_id = NEW.instance_id AND person = NEW.id;
  END IF;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS inbox_choice_is_theirs_t ON public.property_access_invites;
CREATE TRIGGER inbox_choice_is_theirs_t AFTER UPDATE OF claimed_by ON public.property_access_invites FOR EACH ROW EXECUTE FUNCTION public.inbox_choice_is_theirs();

/* One line for each person to be texted. p_texter: the manager who is asked to; nobody means whoever sends it. Returns the round. */
CREATE OR REPLACE FUNCTION public.start_texting(p_instance uuid, p_body text, p_homes uuid[], p_people uuid[], p_texter uuid DEFAULT NULL) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE seat text := property_seat(p_instance); r uuid := gen_random_uuid(); asked text; me text := name_on_the_team(p_instance, auth.uid()); n int; k int;
BEGIN
  IF seat IS NULL OR seat = 'worker' THEN RAISE EXCEPTION 'an owner or a manager starts this' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF length(btrim(coalesce(p_body, ''))) NOT BETWEEN 1 AND 4000 THEN RAISE EXCEPTION 'write the message first' USING ERRCODE = 'check_violation'; END IF;
  IF p_texter IS NOT NULL AND p_texter <> auth.uid() THEN
    SELECT t.name INTO asked FROM everybody_i_can_tell(p_instance) t WHERE t.person = p_texter AND t.in_app AND t.seat IN ('owner', 'manager');
    IF asked IS NULL THEN RAISE EXCEPTION 'choose a manager who has opened the app' USING ERRCODE = 'check_violation'; END IF;
  END IF;
  INSERT INTO property_texts (instance_id, round, tenancy_id, to_name, body, asked_of, asked_name, created_by, created_name)
  SELECT p_instance, r, h.tenancy_id, coalesce(nullif(btrim(h.who), ''), h.home), fill_in(p_body, h.who, h.home), coalesce(p_texter, auth.uid()), coalesce(asked, me), auth.uid(), me
    FROM homes_i_can_tell(p_instance) h WHERE h.tenancy_id = ANY (p_homes);
  GET DIAGNOSTICS n = ROW_COUNT;
  INSERT INTO property_texts (instance_id, round, person, to_name, body, asked_of, asked_name, created_by, created_name)
  SELECT p_instance, r, t.person, t.name, btrim(p_body), coalesce(p_texter, auth.uid()), coalesce(asked, me), auth.uid(), me
    FROM everybody_i_can_tell(p_instance) t WHERE t.person = ANY (p_people) AND t.person IS DISTINCT FROM p_texter;
  GET DIAGNOSTICS k = ROW_COUNT;
  IF n + k = 0 THEN RAISE EXCEPTION 'choose who to text' USING ERRCODE = 'check_violation'; END IF;
  RETURN r;
END $$;

/* The texts, with the number only while it still has to go, and only for the ones who may send it. */
CREATE OR REPLACE FUNCTION public.texts_and_who_sent_them(p_instance uuid) RETURNS TABLE (id uuid, round uuid, to_name text, home text, phone text, body text, asked_name text, mine boolean, created_name text, created_at timestamptz, texted_name text, texted_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT x.id, x.round, x.to_name, h.home,
         CASE WHEN x.texted_at IS NULL THEN coalesce(h.phone, p.phone) END, x.body, x.asked_name, x.asked_of = auth.uid(), x.created_name, x.created_at, x.texted_name, x.texted_at
    FROM property_texts x
    LEFT JOIN rented_homes(p_instance) h ON h.tenancy_id = x.tenancy_id
    LEFT JOIN everybody_i_can_tell(p_instance) p ON p.person = x.person
   WHERE x.instance_id = p_instance AND (property_seat(p_instance) = 'landlord' OR (property_seat(p_instance) = 'manager' AND (
           x.created_by = auth.uid() OR x.asked_of = auth.uid()
           OR ((x.tenancy_id IS NULL OR may_write_to_home(x.tenancy_id)) AND inbox_lets_me(p_instance, x.created_at)))))
   ORDER BY (x.texted_at IS NULL) DESC, x.created_at DESC, x.to_name LIMIT 300
$$;

/* "It went", said by the one who sent it. Said by mistake, the same person or an owner takes it back. */
CREATE OR REPLACE FUNCTION public.it_was_texted(p_text uuid, p_went boolean DEFAULT true) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE x property_texts; seat text;
BEGIN
  SELECT * INTO x FROM property_texts WHERE id = p_text FOR UPDATE;
  seat := property_seat(x.instance_id);
  IF x.id IS NULL OR NOT coalesce(seat = 'landlord' OR (seat = 'manager' AND (x.asked_of = auth.uid() OR x.created_by = auth.uid())), false) THEN
    RAISE EXCEPTION 'this text is not yours to mark' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_went AND x.texted_at IS NULL THEN
    UPDATE property_texts SET texted_by = auth.uid(), texted_name = name_on_the_team(x.instance_id, auth.uid()), texted_at = clock_timestamp() WHERE id = p_text;
  ELSIF NOT p_went AND (x.texted_by = auth.uid() OR seat = 'landlord') THEN
    UPDATE property_texts SET texted_by = NULL, texted_name = NULL, texted_at = NULL WHERE id = p_text;
  END IF;
END $$;

REVOKE ALL ON FUNCTION public.inbox_choice_is_theirs() FROM PUBLIC, anon, authenticated;
DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['inbox_lets_me(uuid, timestamptz)', 'who_sees_the_inbox(uuid)', 'let_them_see(uuid, uuid, text, timestamptz, timestamptz)',
    'start_texting(uuid, text, uuid[], uuid[], uuid)', 'texts_and_who_sent_them(uuid)', 'it_was_texted(uuid, boolean)'] LOOP
    EXECUTE 'REVOKE ALL ON FUNCTION public.' || f || ' FROM PUBLIC, anon';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.' || f || ' TO authenticated';
  END LOOP;
END $$;
-- A view-only person and an assistant are held on these tables as on every other.
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
COMMIT;
NOTIFY pgrst, 'reload schema';
