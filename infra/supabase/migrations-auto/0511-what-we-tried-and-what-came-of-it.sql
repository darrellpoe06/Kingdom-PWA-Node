-- 0511: what we tried to bring people in, and what came of it (DR-2676). Not a second list of people: who came stays in crm_leads
-- (DR-0081), and each of them may point at the try that brought them by links->>'tryId'. Nothing here names a client.
CREATE TABLE IF NOT EXISTS public.marketing_tries (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  created_by  uuid REFERENCES auth.users(id),
  slug        text NOT NULL,
  business    text NOT NULL,
  title       text NOT NULL CHECK (btrim(title) <> ''),
  who_for     text,
  what_we_did text,
  source      text NOT NULL DEFAULT 'other',
  starts_on   date,
  ends_on     date,
  reached     integer CHECK (reached >= 0),
  verdict     text NOT NULL DEFAULT 'open' CHECK (verdict IN ('open', 'worked', 'did-not', 'cannot-tell')),
  learned     text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz,
  updated_by  uuid REFERENCES auth.users(id),
  UNIQUE (instance_id, slug),
  CONSTRAINT marketing_tries_start_before_end CHECK (starts_on <= ends_on)
);
CREATE INDEX IF NOT EXISTS marketing_tries_business_idx ON public.marketing_tries (instance_id, business);
DROP TRIGGER IF EXISTS marketing_tries_touch_updated ON public.marketing_tries;
CREATE TRIGGER marketing_tries_touch_updated BEFORE UPDATE ON public.marketing_tries FOR EACH ROW EXECUTE FUNCTION public.engagement_touch_updated_at();

ALTER TABLE public.marketing_tries ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.marketing_tries FROM PUBLIC, anon, authenticated; -- nobody empties it whole
GRANT SELECT, INSERT, UPDATE, DELETE ON public.marketing_tries TO authenticated;
-- The same people who read and write the client list (0046). Only an owner or admin takes a record away.
DROP POLICY IF EXISTS marketing_tries_read ON public.marketing_tries;
DROP POLICY IF EXISTS marketing_tries_insert ON public.marketing_tries;
DROP POLICY IF EXISTS marketing_tries_update ON public.marketing_tries;
DROP POLICY IF EXISTS marketing_tries_delete ON public.marketing_tries;
CREATE POLICY marketing_tries_read ON public.marketing_tries FOR SELECT TO authenticated USING (user_role_in_instance(instance_id) IN ('owner', 'admin', 'member'));
CREATE POLICY marketing_tries_insert ON public.marketing_tries FOR INSERT TO authenticated WITH CHECK (user_role_in_instance(instance_id) IN ('owner', 'admin', 'member'));
CREATE POLICY marketing_tries_update ON public.marketing_tries FOR UPDATE TO authenticated USING (user_role_in_instance(instance_id) IN ('owner', 'admin', 'member')) WITH CHECK (user_role_in_instance(instance_id) IN ('owner', 'admin', 'member'));
CREATE POLICY marketing_tries_delete ON public.marketing_tries FOR DELETE TO authenticated USING (user_role_in_instance(instance_id) IN ('owner', 'admin'));

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
     AND NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'marketing_tries') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.marketing_tries;
  END IF;
END $$;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
