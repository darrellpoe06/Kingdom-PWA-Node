-- =============================================================================
-- 0386 -- With Grace: people reach each other here, with no phone number (DR-2328)
-- =============================================================================
-- Darrell 2026-12-24, on "Best way to reach you": "One option should obviously be
-- through the Church of the Living God's app... so that way you wouldn't have to give
-- your cell phone away... being able to cut off anybody you want... there'd be a record
-- for it, so there'd be some sort of intervention... And everybody know that... without
-- judgment or undermining or condemning, but also accountability. Just name it."
--
-- WHAT STOOD: private 1:1 messages, sealed so the church cannot read them (0096, 0118,
-- 0249). A member could write to a leader, a leader to anyone, a team to its own. There
-- was no way to stop somebody, a message could be erased after it was read, and nobody
-- could be asked in.
--
--   1. Cut off: anybody, any time, by themselves. Neither can write to the other until
--      whoever did it opens it again.
--   2. A record: in a church, a message that has been read stays. One not read yet can
--      still be taken back.
--   3. Help: either person may hand the church office chosen messages from their own
--      conversation, and ask somebody to come alongside. The office never sees a
--      conversation nobody handed it, and never one about itself.
--   4. Member to member: open only between two adults who each turned it on and whom the
--      office has confirmed. Children are never opened to other members.
--   5. Agreeing to how we speak is kept, with the day.
-- "Go and tell him his fault between thee and him alone... But if he will not hear thee,
--  then take with thee one or two more" (Matthew 18:15-16).
-- IDEMPOTENT.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.dm_cut_offs (
  by_user    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  other_user uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  at         timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (by_user, other_user), CHECK (by_user <> other_user)
);
CREATE TABLE IF NOT EXISTS public.with_grace (
  instance_id  uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  agreed_at    timestamptz,
  open_to_members boolean NOT NULL DEFAULT false,
  said_adult_at timestamptz,
  confirmed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  confirmed_at timestamptz,
  PRIMARY KEY (instance_id, user_id)
);
CREATE TABLE IF NOT EXISTS public.dm_help (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  asked_by    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  about_user  uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  what        text NOT NULL CHECK (length(btrim(what)) BETWEEN 1 AND 4000),
  messages    jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(messages) = 'array' AND length(messages::text) <= 200000),
  status      text NOT NULL DEFAULT 'asked' CHECK (status IN ('asked', 'with-someone', 'settled')),
  helper      uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  note        text NOT NULL DEFAULT '' CHECK (length(note) <= 4000),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS dm_help_instance_idx ON public.dm_help(instance_id, created_at DESC);
REVOKE ALL ON public.dm_cut_offs, public.with_grace, public.dm_help FROM anon, authenticated;
GRANT SELECT ON public.dm_cut_offs, public.with_grace, public.dm_help TO authenticated;
ALTER TABLE public.dm_cut_offs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.with_grace ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dm_help ENABLE ROW LEVEL SECURITY;
-- Who you cut off is yours alone: not theirs to read, nor the office's.
DROP POLICY IF EXISTS dm_cut_offs_read ON public.dm_cut_offs;
CREATE POLICY dm_cut_offs_read ON public.dm_cut_offs FOR SELECT TO authenticated USING (by_user = auth.uid());
DROP POLICY IF EXISTS with_grace_read ON public.with_grace;
CREATE POLICY with_grace_read ON public.with_grace FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR coalesce(public.user_role_in_instance(instance_id), '') IN ('owner', 'admin'));
DROP POLICY IF EXISTS dm_help_read ON public.dm_help;
CREATE POLICY dm_help_read ON public.dm_help FOR SELECT TO authenticated
  USING (asked_by = auth.uid() OR (about_user <> auth.uid() AND coalesce(public.user_role_in_instance(instance_id), '') IN ('owner', 'admin')));

CREATE OR REPLACE FUNCTION public.dm_cut_between(a uuid, b uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM dm_cut_offs WHERE (by_user = a AND other_user = b) OR (by_user = b AND other_user = a))
$$;
REVOKE ALL ON FUNCTION public.dm_cut_between(uuid, uuid) FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION public.open_to_members(p_instance uuid, p_user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM with_grace g WHERE g.instance_id = p_instance AND g.user_id = p_user AND g.open_to_members AND g.said_adult_at IS NOT NULL AND g.confirmed_at IS NOT NULL)
$$;
REVOKE ALL ON FUNCTION public.open_to_members(uuid, uuid) FROM PUBLIC, anon, authenticated;

-- 0096's gate, whole, with a cut-off first and confirmed adults last.
CREATE OR REPLACE FUNCTION public.users_can_dm(instance_uuid uuid, other uuid)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE me uuid := auth.uid(); both_members boolean;
BEGIN
  IF me IS NULL OR other IS NULL OR me = other THEN RETURN false; END IF;
  SELECT EXISTS (SELECT 1 FROM instance_members WHERE instance_id = instance_uuid AND user_id = me)
     AND EXISTS (SELECT 1 FROM instance_members WHERE instance_id = instance_uuid AND user_id = other) INTO both_members;
  IF NOT both_members THEN RETURN false; END IF;
  IF dm_cut_between(me, other) THEN RETURN false; END IF;
  IF user_role_in_instance(instance_uuid) IN ('owner','admin') THEN RETURN true; END IF;
  IF EXISTS (SELECT 1 FROM instance_members WHERE instance_id = instance_uuid AND user_id = other AND role IN ('owner','admin')) THEN RETURN true; END IF;
  IF user_on_any_roster(instance_uuid, me) AND user_on_any_roster(instance_uuid, other) THEN RETURN true; END IF;
  RETURN open_to_members(instance_uuid, me) AND open_to_members(instance_uuid, other);
END
$$;

-- 0118's list, the same people by the same gate.
CREATE OR REPLACE FUNCTION public.list_dm_contacts()
RETURNS TABLE (user_id uuid, display_name text, instance_id uuid, role text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  SELECT im.user_id, im.display_name, im.instance_id, im.role
    FROM instance_members im JOIN instance_members me ON me.instance_id = im.instance_id AND me.user_id = auth.uid()
   WHERE im.user_id IS NOT NULL AND im.user_id <> auth.uid() AND public.users_can_dm(im.instance_id, im.user_id)
$$;
GRANT EXECUTE ON FUNCTION public.list_dm_contacts() TO authenticated;

-- In a church, what has been read stays.
CREATE OR REPLACE FUNCTION public.is_church(p_instance uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM instances WHERE id = p_instance AND instance_type = 'church') $$;
REVOKE ALL ON FUNCTION public.is_church(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_church(uuid) TO authenticated;
DROP POLICY IF EXISTS direct_messages_delete ON public.direct_messages;
CREATE POLICY direct_messages_delete ON public.direct_messages FOR DELETE
  USING (sender_user_id = auth.uid() AND (read_at IS NULL OR NOT public.is_church(instance_id)));

CREATE OR REPLACE FUNCTION public.cut_off(p_other uuid, p_yes boolean)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR p_other IS NULL OR p_other = auth.uid() THEN RAISE EXCEPTION 'sign in and choose a person' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_yes THEN INSERT INTO dm_cut_offs (by_user, other_user) VALUES (auth.uid(), p_other) ON CONFLICT DO NOTHING;
  ELSE DELETE FROM dm_cut_offs WHERE by_user = auth.uid() AND other_user = p_other; END IF;
  RETURN p_yes;
END $$;

CREATE OR REPLACE FUNCTION public.with_grace_say(p_instance uuid, p_agree boolean DEFAULT NULL, p_open boolean DEFAULT NULL, p_adult boolean DEFAULT NULL)
RETURNS public.with_grace LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE g with_grace;
BEGIN
  IF NOT coalesce(user_in_instance(p_instance), false) THEN RAISE EXCEPTION 'you are not in this church yet' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_open AND p_adult IS NOT TRUE THEN RAISE EXCEPTION 'only somebody 18 or older can be open to other members' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO with_grace (instance_id, user_id) VALUES (p_instance, auth.uid()) ON CONFLICT DO NOTHING;
  UPDATE with_grace SET agreed_at = CASE WHEN p_agree THEN coalesce(agreed_at, now()) ELSE agreed_at END,
         open_to_members = coalesce(p_open, open_to_members), said_adult_at = CASE WHEN p_open THEN coalesce(said_adult_at, now()) ELSE said_adult_at END
   WHERE instance_id = p_instance AND user_id = auth.uid() RETURNING * INTO g;
  RETURN g;
END $$;

CREATE OR REPLACE FUNCTION public.confirm_adult_member(p_instance uuid, p_user uuid, p_yes boolean)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF coalesce(user_role_in_instance(p_instance), '') NOT IN ('owner', 'admin') THEN RAISE EXCEPTION 'the church office confirms this' USING ERRCODE = 'insufficient_privilege'; END IF;
  UPDATE with_grace SET confirmed_at = CASE WHEN p_yes THEN now() END, confirmed_by = CASE WHEN p_yes THEN auth.uid() END, open_to_members = open_to_members AND p_yes
   WHERE instance_id = p_instance AND user_id = p_user AND said_adult_at IS NOT NULL;
  RETURN FOUND;
END $$;

-- Chosen messages only, and only from the conversation of the two people named. Who
-- sent each one and when come from the record; the words are as the asker's phone reads them.
CREATE OR REPLACE FUNCTION public.ask_for_help(p_instance uuid, p_about uuid, p_what text, p_messages jsonb DEFAULT '[]'::jsonb)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE made uuid; kept jsonb;
BEGIN
  IF auth.uid() IS NULL OR NOT coalesce(user_in_instance(p_instance), false) OR p_about IS NULL OR p_about = auth.uid() THEN
    RAISE EXCEPTION 'sign in to your church and choose the person' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF NOT EXISTS (SELECT 1 FROM instance_members m WHERE m.instance_id = p_instance AND m.role IN ('owner', 'admin') AND m.user_id NOT IN (p_about, auth.uid())) THEN
    RAISE EXCEPTION 'nobody else in the church office can take this yet; speak to a leader you trust' USING ERRCODE = 'check_violation'; END IF;
  IF jsonb_typeof(p_messages) IS DISTINCT FROM 'array' OR jsonb_array_length(p_messages) > 50 THEN RAISE EXCEPTION 'choose up to 50 messages' USING ERRCODE = 'check_violation'; END IF;
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', d.id, 'from', d.sender_user_id, 'at', d.created_at, 'text', left(e ->> 'text', 4000)) ORDER BY d.created_at), '[]') INTO kept
    FROM jsonb_array_elements(p_messages) e JOIN direct_messages d ON d.id::text = e ->> 'id'
   WHERE (d.sender_user_id = auth.uid() AND d.recipient_user_id = p_about) OR (d.sender_user_id = p_about AND d.recipient_user_id = auth.uid());
  IF jsonb_array_length(kept) <> jsonb_array_length(p_messages) THEN RAISE EXCEPTION 'a message chosen is not from this conversation' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO dm_help (instance_id, asked_by, about_user, what, messages) VALUES (p_instance, auth.uid(), p_about, btrim(p_what), kept) RETURNING id INTO made;
  RETURN made;
END $$;

CREATE OR REPLACE FUNCTION public.help_moves(p_id uuid, p_status text, p_note text DEFAULT NULL)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE h dm_help;
BEGIN
  SELECT * INTO h FROM dm_help WHERE id = p_id;
  IF h.id IS NULL OR h.about_user = auth.uid() OR (coalesce(user_role_in_instance(h.instance_id), '') NOT IN ('owner', 'admin') AND NOT (h.asked_by = auth.uid() AND p_status = 'settled')) THEN
    RAISE EXCEPTION 'that is not yours to answer' USING ERRCODE = 'insufficient_privilege'; END IF;
  UPDATE dm_help SET status = p_status, note = coalesce(btrim(p_note), note), helper = CASE WHEN h.asked_by = auth.uid() THEN helper ELSE auth.uid() END, updated_at = now() WHERE id = p_id;
  RETURN true;
END $$;

REVOKE ALL ON FUNCTION public.cut_off(uuid, boolean), public.with_grace_say(uuid, boolean, boolean, boolean), public.confirm_adult_member(uuid, uuid, boolean),
  public.ask_for_help(uuid, uuid, text, jsonb), public.help_moves(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.cut_off(uuid, boolean), public.with_grace_say(uuid, boolean, boolean, boolean), public.confirm_adult_member(uuid, uuid, boolean),
  public.ask_for_help(uuid, uuid, text, jsonb), public.help_moves(uuid, text, text) TO authenticated;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
