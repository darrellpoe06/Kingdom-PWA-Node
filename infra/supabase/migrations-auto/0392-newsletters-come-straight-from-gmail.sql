-- =============================================================================
-- 0392 -- newsletters come straight from Gmail and start lessons (DR-2345)
-- =============================================================================
-- Darrell 2026-12-24: "I want you to get it out of my Gmail inbox and open it and use
-- it. And don't make me forward it"; "look for specifically those newsletters and only
-- trigger those lessons from there when that happens"; "use the newsletter as a
-- foundation and then create lessons from those."
--   newsletter_senders   which newsletters are read, each on or off by a lesson steward
--   newsletter_issues    every issue opened, kept once; the source a lesson starts from
--   newsletter_start()   an issue becomes the same row his forward made (research first,
--                        then the lesson), at most three a day, never one he already sent
-- IDEMPOTENT. Adds only.
-- =============================================================================
CREATE TABLE IF NOT EXISTS newsletter_senders (
  address   text PRIMARY KEY CHECK (address = lower(btrim(address)) AND address ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  name      text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 120),
  is_on     boolean NOT NULL DEFAULT true,
  changed_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS newsletter_issues (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mail_tag   text NOT NULL UNIQUE CHECK (mail_tag ~ '^mail:[0-9a-f]{16}$'),
  address    text NOT NULL REFERENCES newsletter_senders(address),
  subject    text NOT NULL,
  words      text NOT NULL CHECK (length(btrim(words)) > 0),
  sent_at    timestamptz NOT NULL,
  kept_at    timestamptz NOT NULL DEFAULT now(),
  lesson_row uuid,
  started_at timestamptz
);
CREATE INDEX IF NOT EXISTS newsletter_issues_sent_idx ON newsletter_issues (sent_at DESC);
ALTER TABLE newsletter_senders ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_issues  ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS newsletter_senders_read ON newsletter_senders;
DROP POLICY IF EXISTS newsletter_issues_read  ON newsletter_issues;
CREATE POLICY newsletter_senders_read ON newsletter_senders FOR SELECT USING (public.is_lesson_steward());
CREATE POLICY newsletter_issues_read  ON newsletter_issues  FOR SELECT USING (public.is_lesson_steward());
REVOKE ALL ON newsletter_senders, newsletter_issues FROM anon, authenticated;
GRANT SELECT ON newsletter_senders, newsletter_issues TO authenticated;

-- On: the ones he has been forwarding, and the same family of them already in his Gmail.
-- Off: the rest found there, listed so he can turn one on.
INSERT INTO newsletter_senders (address, name, is_on) VALUES
  ('techbrew@morningbrew.com', 'Tech Brew', true),
  ('morningbrew@mail.sailthru.com', 'Tech Brew (its other address)', true),
  ('bytebytego@substack.com', 'ByteByteGo', true),
  ('theneuron@newsletter.theneurondaily.com', 'The Neuron', true),
  ('crew@morningbrew.com', 'Morning Brew', true),
  ('itbrew@morningbrew.com', 'IT Brew', true),
  ('newsletter@divenewsletter.com', 'CIO Dive', true),
  ('email@nl.npr.org', 'NPR', true),
  ('aifootnotes@mail.beehiiv.com', 'AI Footnotes', false),
  ('kenhuangus@substack.com', 'Ken Huang, Agentic AI', false),
  ('systemdesignone@substack.com', 'Neo Kim, System Design', false),
  ('softwarearchitectureweekly@substack.com', 'Architecture Weekly', false),
  ('ruben@substack.com', 'Ruben Hassid', false),
  ('panageniusnews@substack.com', 'PanaGenius News', false),
  ('drtraster@substack.com', 'Neuroscience and Neuroplasticity', false),
  ('freedomfinancialnews@mail.beehiiv.com', 'Freedom Financial News', false),
  ('info@bettergov.org', 'Better Government Association', false)
ON CONFLICT (address) DO NOTHING;

-- Turn one on or off, or add one.
CREATE OR REPLACE FUNCTION public.newsletter_say(p_address text, p_on boolean, p_name text DEFAULT NULL)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a text := lower(btrim(p_address));
BEGIN
  IF NOT public.is_lesson_steward() THEN RAISE EXCEPTION 'only a lesson steward may choose the newsletters' USING ERRCODE = '42501'; END IF;
  INSERT INTO newsletter_senders (address, name, is_on) VALUES (a, coalesce(nullif(btrim(p_name), ''), a), p_on)
  ON CONFLICT (address) DO UPDATE SET is_on = EXCLUDED.is_on, name = coalesce(nullif(btrim(p_name), ''), newsletter_senders.name), changed_at = now();
  RETURN p_on;
END $$;

-- The one place an issue becomes a lesson request, shaped as his forward was.
CREATE OR REPLACE FUNCTION public.newsletter_make(p_issue uuid, p_instance uuid, p_by uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE i newsletter_issues; n uuid; who text;
BEGIN
  SELECT * INTO i FROM newsletter_issues WHERE id = p_issue FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'that issue is not here' USING ERRCODE = 'P0002'; END IF;
  IF i.lesson_row IS NOT NULL THEN RETURN i.lesson_row; END IF;
  SELECT name INTO who FROM newsletter_senders WHERE address = i.address;
  INSERT INTO agent_inbox (instance_id, created_by, body, tags, source)
  VALUES (p_instance, p_by, 'Lesson' || E'\n\nFrom: ' || who || E'\nSent: ' || to_char(i.sent_at AT TIME ZONE 'America/Chicago', 'FMDay, FMMonth FMDD, YYYY') || E'\nSubject: ' || i.subject || E'\n\n' || i.words,
          jsonb_build_array('research', 'create:lesson', i.mail_tag, 'newsletter'), 'email') RETURNING id INTO n;
  UPDATE newsletter_issues SET lesson_row = n, started_at = now() WHERE id = p_issue;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.newsletter_make(uuid, uuid, uuid) FROM PUBLIC, anon, authenticated;

-- By hand, from the list.
CREATE OR REPLACE FUNCTION public.newsletter_to_lesson(p_issue uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE home uuid;
BEGIN
  IF NOT public.is_lesson_steward() THEN RAISE EXCEPTION 'only a lesson steward may start a lesson from a newsletter' USING ERRCODE = '42501'; END IF;
  SELECT instance_id INTO home FROM agent_inbox WHERE created_by = auth.uid() ORDER BY created_at DESC LIMIT 1;
  IF home IS NULL THEN RAISE EXCEPTION 'this sign-in has not sent anything yet, so there is no home to put the lesson in' USING ERRCODE = '22023'; END IF;
  RETURN newsletter_make(p_issue, home, auth.uid());
END $$;

-- By itself, when one has come in: the newest first, one from each newsletter before a second
-- from any, nothing older than three days, and never an issue he already sent himself.
CREATE OR REPLACE FUNCTION public.newsletter_start(p_instance uuid, p_by uuid, p_most integer DEFAULT 3)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r record; n integer := 0; room integer;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('newsletter_start'));
  SELECT greatest(0, p_most - count(*)) INTO room FROM newsletter_issues
   WHERE started_at >= date_trunc('day', now() AT TIME ZONE 'America/Chicago') AT TIME ZONE 'America/Chicago';
  FOR r IN
    SELECT i.id FROM (
      SELECT x.*, row_number() OVER (PARTITION BY x.address ORDER BY x.sent_at DESC) AS turn
        FROM newsletter_issues x JOIN newsletter_senders s ON s.address = x.address AND s.is_on
       WHERE x.lesson_row IS NULL AND x.sent_at > now() - interval '3 days'
         AND NOT EXISTS (SELECT 1 FROM agent_inbox a WHERE a.source = 'email' AND a.created_at > now() - interval '30 days'
                          AND length(x.subject) >= 8 AND position(lower(x.subject) in lower(a.body)) > 0)) i
     ORDER BY i.turn, i.sent_at DESC LIMIT room
  LOOP
    PERFORM newsletter_make(r.id, p_instance, p_by);
    n := n + 1;
  END LOOP;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.newsletter_start(uuid, uuid, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.newsletter_say(text, boolean, text), public.newsletter_to_lesson(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.newsletter_say(text, boolean, text), public.newsletter_to_lesson(uuid) TO authenticated;
