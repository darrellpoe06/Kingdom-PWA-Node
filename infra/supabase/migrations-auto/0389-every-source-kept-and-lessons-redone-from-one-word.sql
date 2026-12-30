-- =============================================================================
-- 0389 -- every source kept, and any group of lessons redone from one word
-- =============================================================================
-- Darrell 2026-12-24: "Make sure our process is capable of redoing lessons when
-- it's time... the links that we send, make sure that we archive and we're able
-- to reproduce or go back... I want to be able to change a vast swath of them
-- from a communication of one time." (DR-2341)
--
-- lesson_sources       the words of everything sent for a lesson, written once
--                      and never changed. A member's own note is NOT copied here.
-- lesson_redo_orders   one instruction from Darrell, and which lessons it is for
-- lesson_redo_items    one lesson in that order: where it stands, and how to go back
-- The NAS lesson builder does the work (infra/nas-lesson-builder/lesson_redo.py).
-- Idempotent. Adds only.
-- =============================================================================
CREATE TABLE IF NOT EXISTS lesson_sources (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  row_id      uuid NOT NULL,
  kind        text NOT NULL CHECK (kind IN ('sent', 'answer')),
  about_row   uuid,
  link        text,
  words       text NOT NULL,
  words_md5   text NOT NULL,
  sent_at     timestamptz,
  kept_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (row_id, words_md5)
);
CREATE INDEX IF NOT EXISTS lesson_sources_row_idx ON lesson_sources (row_id);
CREATE INDEX IF NOT EXISTS lesson_sources_about_idx ON lesson_sources (about_row);
ALTER TABLE lesson_sources ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS lesson_sources_read ON lesson_sources;
CREATE POLICY lesson_sources_read ON lesson_sources FOR SELECT USING (public.is_lesson_steward());
REVOKE ALL ON lesson_sources FROM anon, authenticated;
GRANT SELECT ON lesson_sources TO authenticated;

CREATE OR REPLACE FUNCTION public.lesson_source_stays() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN RAISE EXCEPTION 'a kept source is never changed or removed'; END $$;
DROP TRIGGER IF EXISTS lesson_source_stays ON lesson_sources;
CREATE TRIGGER lesson_source_stays BEFORE UPDATE OR DELETE ON lesson_sources
  FOR EACH ROW EXECUTE FUNCTION public.lesson_source_stays();

-- Whose words are kept: what a lesson steward sent, what the research road brought
-- back for him, and the church's own recorded messages. Never a member's note.
CREATE OR REPLACE FUNCTION public.lesson_source_is_kept(p_by uuid, p_tags jsonb) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT coalesce(p_tags ?| array['lesson', 'research', 'research-answer'], false)
     AND (p_by IN ('f13843f2-742b-4f8a-82af-7ecfbdc536ec'::uuid, 'c2a6c39a-ae99-4ff7-83c6-b927e2e7f1cc'::uuid)
          OR p_tags ? 'bg-message') $$;

CREATE OR REPLACE FUNCTION public.keep_lesson_source() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF public.lesson_source_is_kept(NEW.created_by, NEW.tags) AND length(btrim(coalesce(NEW.body, ''))) > 0 THEN
    INSERT INTO lesson_sources (row_id, kind, about_row, link, words, words_md5, sent_at)
    VALUES (NEW.id, CASE WHEN NEW.tags ? 'research-answer' THEN 'answer' ELSE 'sent' END,
            (SELECT substr(t, 4)::uuid FROM jsonb_array_elements_text(NEW.tags) t WHERE t ~ '^of:[0-9a-f-]{36}$' LIMIT 1),
            substring(NEW.body from 'https?://[^\s)"''>]+'), NEW.body, md5(NEW.body), NEW.created_at)
    ON CONFLICT (row_id, words_md5) DO NOTHING;
  END IF;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS keep_lesson_source ON agent_inbox;
CREATE TRIGGER keep_lesson_source AFTER INSERT OR UPDATE OF body, tags ON agent_inbox
  FOR EACH ROW EXECUTE FUNCTION public.keep_lesson_source();

INSERT INTO lesson_sources (row_id, kind, about_row, link, words, words_md5, sent_at)
SELECT a.id, CASE WHEN a.tags ? 'research-answer' THEN 'answer' ELSE 'sent' END,
       (SELECT substr(t, 4)::uuid FROM jsonb_array_elements_text(a.tags) t WHERE t ~ '^of:[0-9a-f-]{36}$' LIMIT 1),
       substring(a.body from 'https?://[^\s)"''>]+'), a.body, md5(a.body), a.created_at
  FROM agent_inbox a
 WHERE public.lesson_source_is_kept(a.created_by, a.tags) AND length(btrim(coalesce(a.body, ''))) > 0
ON CONFLICT (row_id, words_md5) DO NOTHING;

-- --- the orders ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS lesson_redo_orders (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  asked       text NOT NULL CHECK (length(btrim(asked)) > 0),
  what        text NOT NULL CHECK (what IN ('people', 'whole', 'back')),
  scope       jsonb NOT NULL DEFAULT '{"kind": "all"}'::jsonb,
  status      text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'going', 'paused', 'stopped', 'done')),
  asked_by    uuid,
  asked_at    timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz
);
CREATE TABLE IF NOT EXISTS lesson_redo_items (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id    uuid NOT NULL REFERENCES lesson_redo_orders(id) ON DELETE CASCADE,
  lesson_id   text NOT NULL,
  title       text,
  position    integer NOT NULL DEFAULT 0,
  status      text NOT NULL DEFAULT 'waiting'
              CHECK (status IN ('waiting', 'working', 'sent', 'live', 'no-source', 'not-passed', 'stopped')),
  why         text,
  tries       integer NOT NULL DEFAULT 0,
  rows_from   uuid[] NOT NULL DEFAULT '{}',
  branch      text,
  before      jsonb,
  changed_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (order_id, lesson_id)
);
CREATE INDEX IF NOT EXISTS lesson_redo_items_status_idx ON lesson_redo_items (status, position);
ALTER TABLE lesson_redo_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_redo_items  ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS lesson_redo_orders_read ON lesson_redo_orders;
DROP POLICY IF EXISTS lesson_redo_items_read  ON lesson_redo_items;
CREATE POLICY lesson_redo_orders_read ON lesson_redo_orders FOR SELECT USING (public.is_lesson_steward());
CREATE POLICY lesson_redo_items_read  ON lesson_redo_items  FOR SELECT USING (public.is_lesson_steward());
REVOKE ALL ON lesson_redo_orders, lesson_redo_items FROM anon, authenticated;
GRANT SELECT ON lesson_redo_orders, lesson_redo_items TO authenticated;

-- Ask once, for one lesson or for all of them.
CREATE OR REPLACE FUNCTION public.redo_lessons(p_asked text, p_what text DEFAULT 'people', p_scope jsonb DEFAULT '{"kind": "all"}'::jsonb)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n uuid;
BEGIN
  IF NOT public.is_lesson_steward() THEN RAISE EXCEPTION 'only the lesson steward may ask for lessons to be redone' USING ERRCODE = '42501'; END IF;
  IF p_what NOT IN ('people', 'whole') THEN RAISE EXCEPTION 'choose the people or the whole lesson' USING ERRCODE = '22023'; END IF;
  IF coalesce(p_scope ->> 'kind', '') NOT IN ('all', 'about', 'lessons') THEN RAISE EXCEPTION 'say which lessons' USING ERRCODE = '22023'; END IF;
  INSERT INTO lesson_redo_orders (asked, what, scope, asked_by) VALUES (btrim(p_asked), p_what, p_scope, auth.uid()) RETURNING id INTO n;
  PERFORM pg_notify('lesson_inbox', 'redo');
  RETURN n;
END $$;

-- Pause it, start it again, or stop it. What already went live stays until he sends it back.
CREATE OR REPLACE FUNCTION public.redo_say(p_order uuid, p_say text) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE s text;
BEGIN
  IF NOT public.is_lesson_steward() THEN RAISE EXCEPTION 'only the lesson steward may change this' USING ERRCODE = '42501'; END IF;
  IF p_say = 'again' THEN
    UPDATE lesson_redo_items SET status = 'waiting', tries = 0, why = NULL, changed_at = now()
     WHERE order_id = p_order AND status IN ('not-passed', 'stopped', 'no-source');
    UPDATE lesson_redo_orders SET status = 'new', finished_at = NULL WHERE id = p_order RETURNING status INTO s;
  ELSE
    UPDATE lesson_redo_orders SET status = CASE p_say WHEN 'pause' THEN 'paused' WHEN 'go' THEN 'new' WHEN 'stop' THEN 'stopped' END,
           finished_at = CASE WHEN p_say = 'stop' THEN now() END
     WHERE id = p_order AND p_say IN ('pause', 'go', 'stop') AND status NOT IN ('stopped', 'done') RETURNING status INTO s;
    IF p_say = 'stop' AND s = 'stopped' THEN
      UPDATE lesson_redo_items SET status = 'stopped', changed_at = now() WHERE order_id = p_order AND status = 'waiting';
    END IF;
  END IF;
  IF s IS NULL THEN RAISE EXCEPTION 'nothing was changed' USING ERRCODE = '22023'; END IF;
  PERFORM pg_notify('lesson_inbox', 'redo');
  RETURN s;
END $$;

-- Put a lesson back the way it was before a redo.
CREATE OR REPLACE FUNCTION public.redo_go_back(p_item uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE i lesson_redo_items; n uuid;
BEGIN
  IF NOT public.is_lesson_steward() THEN RAISE EXCEPTION 'only the lesson steward may change this' USING ERRCODE = '42501'; END IF;
  SELECT * INTO i FROM lesson_redo_items WHERE id = p_item AND status IN ('sent', 'live') AND before IS NOT NULL;
  IF i.id IS NULL THEN RAISE EXCEPTION 'this one has nothing to go back to' USING ERRCODE = '22023'; END IF;
  INSERT INTO lesson_redo_orders (asked, what, scope, asked_by, status)
  VALUES ('Put this lesson back the way it was', 'back', jsonb_build_object('kind', 'lessons', 'ids', jsonb_build_array(i.lesson_id)), auth.uid(), 'going')
  RETURNING id INTO n;
  INSERT INTO lesson_redo_items (order_id, lesson_id, title, before) VALUES (n, i.lesson_id, i.title, i.before);
  PERFORM pg_notify('lesson_inbox', 'redo');
  RETURN n;
END $$;

-- Every earlier version is kept, whatever replaces it.
CREATE TABLE IF NOT EXISTS lesson_older_versions (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id  text NOT NULL,
  what       text NOT NULL,
  before     jsonb NOT NULL,
  kept_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS lesson_older_versions_lesson_idx ON lesson_older_versions (lesson_id, kept_at DESC);
ALTER TABLE lesson_older_versions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS lesson_older_versions_read ON lesson_older_versions;
CREATE POLICY lesson_older_versions_read ON lesson_older_versions FOR SELECT USING (public.is_lesson_steward());
REVOKE ALL ON lesson_older_versions FROM anon, authenticated;
GRANT SELECT ON lesson_older_versions TO authenticated;
CREATE OR REPLACE FUNCTION public.keep_older_version() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO lesson_older_versions (lesson_id, what, before)
  SELECT NEW.lesson_id, o.what, NEW.before FROM lesson_redo_orders o WHERE o.id = NEW.order_id AND o.what <> 'back';
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS keep_older_version ON lesson_redo_items;
CREATE TRIGGER keep_older_version AFTER UPDATE OF before ON lesson_redo_items FOR EACH ROW
  WHEN (NEW.before IS NOT NULL AND NEW.before IS DISTINCT FROM OLD.before) EXECUTE FUNCTION public.keep_older_version();

-- What he sees: each order with its counts, and its lessons.
CREATE OR REPLACE FUNCTION public.redo_report() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_lesson_steward() THEN RAISE EXCEPTION 'only the lesson steward may read this' USING ERRCODE = '42501'; END IF;
  RETURN jsonb_build_object(
    'sources', (SELECT count(DISTINCT row_id) FROM lesson_sources),
    'orders', coalesce((SELECT jsonb_agg(jsonb_build_object('id', o.id, 'asked', o.asked, 'what', o.what, 'scope', o.scope, 'status', o.status, 'asked_at', o.asked_at,
        'counts', (SELECT coalesce(jsonb_object_agg(c.status, c.n), '{}') FROM (SELECT status, count(*) n FROM lesson_redo_items WHERE order_id = o.id GROUP BY status) c),
        'items', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', i.id, 'lesson', i.lesson_id, 'title', i.title, 'status', i.status, 'why', i.why,
                    'back', i.before IS NOT NULL AND i.status IN ('sent', 'live'), 'at', i.changed_at) ORDER BY i.position), '[]') FROM lesson_redo_items i WHERE i.order_id = o.id))
      ORDER BY o.asked_at DESC) FROM (SELECT * FROM lesson_redo_orders ORDER BY asked_at DESC LIMIT 20) o), '[]'));
END $$;

DO $$ DECLARE f text; BEGIN
  FOREACH f IN ARRAY ARRAY['redo_lessons(text, text, jsonb)', 'redo_say(uuid, text)', 'redo_go_back(uuid)', 'redo_report()'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
  REVOKE ALL ON FUNCTION public.keep_older_version() FROM PUBLIC, anon, authenticated;
  REVOKE ALL ON FUNCTION public.keep_lesson_source() FROM PUBLIC, anon, authenticated;
END $$;

-- The first order is the one he already gave: put the people back in every lesson we can trace.
INSERT INTO lesson_redo_orders (asked, what, scope, asked_by)
SELECT 'Keep what the people are saying: the major points once each, the inside detail that shows how it really works, their own perspective, and the Word around it. Where two of them go against each other, show both.',
       'people', '{"kind": "all"}'::jsonb, 'f13843f2-742b-4f8a-82af-7ecfbdc536ec'::uuid
 WHERE NOT EXISTS (SELECT 1 FROM lesson_redo_orders);
SELECT pg_notify('lesson_inbox', 'redo');
