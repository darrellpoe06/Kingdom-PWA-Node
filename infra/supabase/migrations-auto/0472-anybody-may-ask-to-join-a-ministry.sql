-- =============================================================================
-- 0472 -- everybody sees who is on a team, and anybody may ask to join one (DR-2593)
-- =============================================================================
-- Darrell, 2026-12-31: "for the team's images or pictures or whatever the names to also show up underneath the leader of that
-- team, so that way everybody can know who's on the team and who's leading", and "to request to be a part of the team directly
-- through the app. And it should go directly to the office, and also directly to the leader... so the whole team can see it."
--   1. ministry_members.serves_with: which leader a person serves with. Empty means the whole team's.
--   2. ministry_teams(): for people of the church, each team by name and picture. No phone, no email. The rosters keep their walls.
--   3. church_join_asks and church_join_words: one ask, and what was said about it, added to and never written over.
--      The person who asked, that team, whoever leads it and the office read it and write on it. Nobody else.
--   4. Whoever leads that team, or the office, answers. A yes puts the person on the team. It opens nothing else.
--   5. join_to_ring(): the site's own sender asks who hears it. It carries no word of it and no name.
-- IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
SET LOCAL check_function_bodies = off;
ALTER TABLE public.ministry_members ADD COLUMN IF NOT EXISTS serves_with uuid REFERENCES public.ministry_members(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS public.church_join_asks (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  ministry    text NOT NULL CHECK (ministry ~ '^[a-z0-9-]{1,40}$'),
  asker       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status      text NOT NULL DEFAULT 'asked' CHECK (status IN ('asked', 'on-the-team', 'not-now', 'taken-back')),
  asked_at    timestamptz NOT NULL DEFAULT now(),
  answered_at timestamptz,
  answered_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS church_join_asks_once ON public.church_join_asks (instance_id, ministry, asker) WHERE status = 'asked';
CREATE INDEX IF NOT EXISTS church_join_asks_idx ON public.church_join_asks (instance_id, ministry, asked_at);
CREATE TABLE IF NOT EXISTS public.church_join_words (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  ask_id      uuid NOT NULL REFERENCES public.church_join_asks(id) ON DELETE CASCADE,
  sender      uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  body        text NOT NULL CHECK (char_length(btrim(body)) BETWEEN 1 AND 2000),
  at          timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX IF NOT EXISTS church_join_words_idx ON public.church_join_words (ask_id, at);
ALTER TABLE public.church_join_asks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_join_words ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.church_join_asks, public.church_join_words FROM PUBLIC, anon, authenticated;
-- Neither has a policy: every road is a function below, and each asks who is calling.

/* The name a person goes by at this church. */
CREATE OR REPLACE FUNCTION public.name_at_church(p_instance uuid, p_person uuid) RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce((SELECT m.display_name FROM instance_members m WHERE m.instance_id = p_instance AND m.user_id = p_person), name_they_gave(p_person), 'Someone who has not put their name in')
$$;
/* On that team, by any of the church's own lists. */
CREATE OR REPLACE FUNCTION public.on_the_team(p_instance uuid, p_ministry text, p_person uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM ministry_members m WHERE m.instance_id = p_instance AND m.ministry = p_ministry AND m.user_id = p_person)
      OR (p_ministry = 'bus' AND EXISTS (SELECT 1 FROM bus_drivers d WHERE d.instance_id = p_instance AND d.active AND d.user_id = p_person))
      OR (p_ministry IN ('choir', 'band', 'music') AND EXISTS (SELECT 1 FROM choir_members c WHERE c.instance_id = p_instance AND c.user_id = p_person
            AND (p_ministry = 'music' OR (c.choir_role = 'musician') = (p_ministry = 'band') OR c.choir_role IN ('director', 'assistant'))))
$$;
/* Who answers for it: the office, whoever leads it, the bus coordinator, and the choir's director for the music. */
CREATE OR REPLACE FUNCTION public.answers_for_team(p_instance uuid, p_ministry text, p_person uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM instance_members m WHERE m.instance_id = p_instance AND m.user_id = p_person AND m.role IN ('owner', 'admin'))
      OR EXISTS (SELECT 1 FROM ministry_members m WHERE m.instance_id = p_instance AND m.user_id = p_person AND m.job = 'leader'
                   AND (m.ministry = p_ministry OR (m.ministry = 'music' AND p_ministry IN ('choir', 'band'))))
      OR (p_ministry = 'bus' AND EXISTS (SELECT 1 FROM bus_drivers d WHERE d.instance_id = p_instance AND d.active AND d.user_id = p_person AND d.driver_role = 'coordinator'))
      OR (p_ministry IN ('choir', 'band', 'music') AND EXISTS (SELECT 1 FROM choir_members c WHERE c.instance_id = p_instance AND c.user_id = p_person AND c.choir_role = 'director'))
$$;

/* Each team by name and picture, for people who belong to the church. */
CREATE OR REPLACE FUNCTION public.ministry_teams(p_instance uuid)
RETURNS TABLE (ministry text, id uuid, name text, job text, part text, picture text, serves_with uuid, mine boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH x AS (
    SELECT m.ministry, m.id, m.display_name AS name, m.job, coalesce(nullif(btrim(m.duties), ''), CASE WHEN m.team_role <> 'member' THEN m.team_role END) AS part, m.user_id AS person, m.serves_with, 0 AS rank
      FROM ministry_members m WHERE m.instance_id = p_instance
    UNION ALL
    SELECT 'bus', d.id, d.display_name, CASE d.driver_role WHEN 'coordinator' THEN 'leader' WHEN 'assistant' THEN 'assistant' ELSE 'member' END,
           CASE d.driver_role WHEN 'driver' THEN 'Drives' WHEN 'dispatch' THEN 'Dispatch' END, d.user_id, NULL, 1
      FROM bus_drivers d WHERE d.instance_id = p_instance AND d.active
    UNION ALL
    SELECT CASE WHEN c.choir_role = 'musician' THEN 'band' ELSE 'choir' END, c.id, c.display_name,
           CASE c.choir_role WHEN 'director' THEN 'leader' WHEN 'assistant' THEN 'assistant' ELSE 'member' END,
           CASE WHEN c.choir_role IN ('sound', 'media', 'tech') THEN initcap(c.choir_role) WHEN c.section IS NOT NULL AND c.section <> 'other' THEN initcap(c.section) END, c.user_id, NULL, 1
      FROM choir_members c WHERE c.instance_id = p_instance)
  SELECT x.ministry, x.id, x.name, x.job, x.part, p.photo_thumb, x.serves_with, coalesce(x.person = auth.uid(), false)
    FROM x LEFT JOIN profiles p ON p.user_id = x.person
   WHERE user_in_instance(p_instance)
     -- One person on two lists of one team is shown once, from the list the ministry keeps for itself.
     AND NOT (x.rank = 1 AND EXISTS (SELECT 1 FROM x y WHERE y.rank = 0 AND y.ministry = x.ministry AND (y.person = x.person OR lower(btrim(y.name)) = lower(btrim(x.name)))))
   ORDER BY x.ministry, array_position(ARRAY['leader', 'assistant', 'member'], x.job), x.name LIMIT 1000
$$;

/* Ask to join. Asking twice is the same ask, and the words are added to it. */
CREATE OR REPLACE FUNCTION public.join_ask(p_instance uuid, p_ministry text, p_words text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me uuid := auth.uid(); a uuid; said text := btrim(coalesce(p_words, ''));
BEGIN
  IF me IS NULL THEN RETURN jsonb_build_object('why', 'signed-out'); END IF;
  IF NOT EXISTS (SELECT 1 FROM instances i WHERE i.id = p_instance AND i.instance_type = 'church') OR p_ministry !~ '^[a-z0-9-]{1,40}$' THEN RETURN jsonb_build_object('why', 'no-ministry'); END IF;
  IF on_the_team(p_instance, p_ministry, me) THEN RETURN jsonb_build_object('why', 'on-it'); END IF;
  IF char_length(said) > 2000 THEN RETURN jsonb_build_object('why', 'long'); END IF;
  SELECT id INTO a FROM church_join_asks WHERE instance_id = p_instance AND ministry = p_ministry AND asker = me AND status = 'asked';
  IF a IS NULL THEN
    IF (SELECT count(*) FROM church_join_asks WHERE asker = me AND asked_at > now() - interval '1 day') >= 8 THEN RETURN jsonb_build_object('why', 'many'); END IF;
    INSERT INTO church_join_asks (instance_id, ministry, asker) VALUES (p_instance, p_ministry, me)
      ON CONFLICT (instance_id, ministry, asker) WHERE status = 'asked' DO UPDATE SET asked_at = church_join_asks.asked_at RETURNING id INTO a;
  END IF;
  INSERT INTO church_join_words (instance_id, ask_id, sender, body) VALUES (p_instance, a, me, coalesce(nullif(said, ''), 'I would like to join.'));
  RETURN jsonb_build_object('id', a);
END $$;

/* May this person read and write on this ask? */
CREATE OR REPLACE FUNCTION public.may_see_join(p_ask uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM church_join_asks a WHERE a.id = p_ask AND (a.asker = auth.uid()
    OR (coalesce(user_in_instance(a.instance_id), false) AND (answers_for_team(a.instance_id, a.ministry, auth.uid()) OR on_the_team(a.instance_id, a.ministry, auth.uid())))))
$$;
CREATE OR REPLACE FUNCTION public.join_say(p_ask uuid, p_words text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a church_join_asks; said text := btrim(coalesce(p_words, ''));
BEGIN
  IF auth.uid() IS NULL OR NOT may_see_join(p_ask) THEN RETURN jsonb_build_object('why', 'not-yours'); END IF;
  IF said = '' OR char_length(said) > 2000 THEN RETURN jsonb_build_object('why', 'words'); END IF;
  SELECT * INTO a FROM church_join_asks WHERE id = p_ask;
  IF (SELECT count(*) FROM church_join_words w WHERE w.sender = auth.uid() AND w.at > now() - interval '1 hour') >= 60 THEN RETURN jsonb_build_object('why', 'many'); END IF;
  INSERT INTO church_join_words (instance_id, ask_id, sender, body) VALUES (a.instance_id, a.id, auth.uid(), said);
  RETURN jsonb_build_object('id', a.id);
END $$;

/* Every ask I may see: mine, my teams', and for the office all of them. Open ones, and what was answered in the last 60 days. */
CREATE OR REPLACE FUNCTION public.join_asks(p_instance uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'ministry', a.ministry, 'status', a.status, 'asked_at', a.asked_at, 'mine', a.asker = auth.uid(),
           'name', name_at_church(a.instance_id, a.asker), 'picture', (SELECT p.photo_thumb FROM profiles p WHERE p.user_id = a.asker),
           'answers', answers_for_team(a.instance_id, a.ministry, auth.uid()) AND a.asker <> auth.uid(),
           'member', EXISTS (SELECT 1 FROM instance_members m WHERE m.instance_id = a.instance_id AND m.user_id = a.asker),
           'words', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', w.id, 'mine', w.sender = auth.uid(), 'from_asker', w.sender = a.asker,
                       'name', name_at_church(a.instance_id, w.sender), 'body', w.body, 'at', w.at) ORDER BY w.at), '[]') FROM church_join_words w WHERE w.ask_id = a.id))
         ORDER BY (a.status = 'asked') DESC, a.asked_at DESC), '[]')
    FROM (SELECT * FROM church_join_asks x WHERE x.instance_id = p_instance AND auth.uid() IS NOT NULL AND may_see_join(x.id)
             AND (x.status = 'asked' OR x.answered_at > now() - interval '60 days') ORDER BY x.asked_at DESC LIMIT 200) a
$$;

/* Whoever answers for the team says yes or not now; the person may take their own back. A yes puts them on the team and opens nothing else. */
CREATE OR REPLACE FUNCTION public.join_answer(p_ask uuid, p_answer text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a church_join_asks; me uuid := auth.uid();
BEGIN
  SELECT * INTO a FROM church_join_asks WHERE id = p_ask FOR UPDATE;
  IF me IS NULL OR a.id IS NULL OR NOT may_see_join(p_ask) THEN RETURN jsonb_build_object('why', 'not-yours'); END IF;
  IF a.status <> 'asked' THEN RETURN jsonb_build_object('why', 'answered', 'status', a.status); END IF;
  IF p_answer = 'taken-back' THEN
    IF a.asker <> me THEN RETURN jsonb_build_object('why', 'not-yours'); END IF;
  ELSIF p_answer IN ('on-the-team', 'not-now') THEN
    IF a.asker = me OR NOT answers_for_team(a.instance_id, a.ministry, me) THEN RETURN jsonb_build_object('why', 'not-yours'); END IF;
  ELSE RETURN jsonb_build_object('why', 'answer'); END IF;
  UPDATE church_join_asks SET status = p_answer, answered_at = now(), answered_by = me WHERE id = a.id;
  IF p_answer = 'on-the-team' AND NOT on_the_team(a.instance_id, a.ministry, a.asker) THEN
    INSERT INTO ministry_members (instance_id, ministry, user_id, display_name, added_by) VALUES (a.instance_id, a.ministry, a.asker, left(name_at_church(a.instance_id, a.asker), 120), me);
  END IF;
  RETURN jsonb_build_object('status', p_answer);
END $$;

/* Who hears that somebody asked, wrote, or was answered: the other side, never the one who did it. Each kept to what they chose to hear. */
CREATE OR REPLACE FUNCTION public.join_to_ring(p_key uuid) RETURNS TABLE (instance_id uuid, once text, side text, home_id uuid, user_ids uuid[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH news AS (
    SELECT a.instance_id AS inst, a.ministry, a.asker, 'join-word:' || w.id AS once, w.sender AS did FROM church_join_words w JOIN church_join_asks a ON a.id = w.ask_id
     WHERE a.id = p_key AND w.at > now() - interval '15 minutes'
    UNION ALL SELECT a.instance_id, a.ministry, a.asker, 'join-answer:' || a.id, a.answered_by FROM church_join_asks a
     WHERE a.id = p_key AND a.status IN ('on-the-team', 'not-now') AND a.answered_at > now() - interval '15 minutes'),
  hears AS (
    SELECT n.*, 'joiner'::text AS side, n.asker AS person FROM news n WHERE n.did IS DISTINCT FROM n.asker
    UNION SELECT n.*, 'join', m.user_id FROM news n JOIN instance_members m ON m.instance_id = n.inst WHERE n.did = n.asker AND answers_for_team(n.inst, n.ministry, m.user_id))
  SELECT h.inst, h.once, h.side, NULL::uuid, array_agg(DISTINCT h.person) FROM hears h LEFT JOIN arrival_choices c ON c.user_id = h.person
   WHERE h.person IS NOT NULL AND coalesce((c.rings ->> 'people')::boolean, true) AND NOT extract(dow FROM now() AT TIME ZONE 'America/Chicago')::int = ANY (coalesce(c.quiet_days, '{}'))
     AND NOT EXISTS (SELECT 1 FROM push_sends s WHERE s.instance_id = h.inst AND s.dedupe_key = h.once)
   GROUP BY h.inst, h.once, h.side LIMIT 30
$$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['name_at_church(uuid, uuid)', 'on_the_team(uuid, text, uuid)', 'answers_for_team(uuid, text, uuid)', 'may_see_join(uuid)', 'join_to_ring(uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
  END LOOP;
  EXECUTE 'GRANT EXECUTE ON FUNCTION public.join_to_ring(uuid) TO service_role';
  FOREACH f IN ARRAY ARRAY['ministry_teams(uuid)', 'join_ask(uuid, text, text)', 'join_say(uuid, text)', 'join_asks(uuid)', 'join_answer(uuid, text)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
COMMIT;
NOTIFY pgrst, 'reload schema';
