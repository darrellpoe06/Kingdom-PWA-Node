-- 0418: every ministry has its jobs, what each is responsible for, and its own guidelines (DR-2458).
--
--   job      leader, assistant or member. The office names leaders and assistants. What a person does on the team stays typed.
--   duties   what this one person is responsible for, in the church's own words.
--   A leader keeps their own team and its guidelines, and opens nothing else: the bus coordinator's rule (0412), for each ministry.
BEGIN;
SET LOCAL check_function_bodies = off;

ALTER TABLE public.ministry_members ADD COLUMN IF NOT EXISTS job text NOT NULL DEFAULT 'member' CHECK (job IN ('leader', 'assistant', 'member'));
ALTER TABLE public.ministry_members ADD COLUMN IF NOT EXISTS duties text CHECK (char_length(duties) <= 500);

CREATE TABLE IF NOT EXISTS public.ministry_guides (
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  ministry    text NOT NULL CHECK (char_length(ministry) BETWEEN 1 AND 40),
  guidelines  text NOT NULL CHECK (char_length(guidelines) <= 6000),
  updated_by  uuid REFERENCES auth.users(id) DEFAULT auth.uid(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (instance_id, ministry)
);
ALTER TABLE public.ministry_guides ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ministry_guides FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ministry_guides TO authenticated;

CREATE OR REPLACE FUNCTION public.leads_ministry(p_instance uuid, p_ministry text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(church_area(p_instance, 'ministries'), false)
      OR (coalesce(user_in_instance(p_instance), false)
          AND EXISTS (SELECT 1 FROM ministry_members m WHERE m.instance_id = p_instance AND m.ministry = p_ministry AND m.user_id = auth.uid() AND m.job = 'leader'))
$$;

DROP POLICY IF EXISTS ministry_lead_add ON public.ministry_members;
CREATE POLICY ministry_lead_add ON public.ministry_members FOR INSERT TO authenticated
  WITH CHECK (public.leads_ministry(instance_id, ministry) AND job = 'member' AND user_id IS NULL);
DROP POLICY IF EXISTS ministry_lead_change ON public.ministry_members;
CREATE POLICY ministry_lead_change ON public.ministry_members FOR UPDATE TO authenticated
  USING (public.leads_ministry(instance_id, ministry) AND job = 'member') WITH CHECK (public.leads_ministry(instance_id, ministry) AND job = 'member');
DROP POLICY IF EXISTS ministry_lead_remove ON public.ministry_members;
CREATE POLICY ministry_lead_remove ON public.ministry_members FOR DELETE TO authenticated
  USING (public.leads_ministry(instance_id, ministry) AND job = 'member');

-- Not SECURITY DEFINER on purpose: a person's own write, unless they hold the ministries, never connects or swaps a sign-in.
CREATE OR REPLACE FUNCTION public.ministry_member_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_user = 'authenticated' AND NEW.user_id IS DISTINCT FROM OLD.user_id AND NOT coalesce(public.church_area(OLD.instance_id, 'ministries'), false) THEN
    RAISE EXCEPTION 'the office connects a sign-in' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS ministry_member_guard ON public.ministry_members;
CREATE TRIGGER ministry_member_guard BEFORE UPDATE ON public.ministry_members FOR EACH ROW EXECUTE FUNCTION public.ministry_member_guard();

DROP POLICY IF EXISTS ministry_guides_read ON public.ministry_guides;
CREATE POLICY ministry_guides_read ON public.ministry_guides FOR SELECT TO authenticated USING (public.user_in_instance(instance_id));
DROP POLICY IF EXISTS ministry_guides_keep ON public.ministry_guides;
CREATE POLICY ministry_guides_keep ON public.ministry_guides FOR ALL TO authenticated
  USING (public.leads_ministry(instance_id, ministry)) WITH CHECK (public.leads_ministry(instance_id, ministry));

/* Who leads each ministry, for people who belong to the church: a name, a job, what they answer for, a face. Nothing else. */
CREATE OR REPLACE FUNCTION public.ministry_leaders(p_instance uuid)
RETURNS TABLE (ministry text, name text, job text, duties text, picture text, mine boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT x.ministry, x.name, x.job, x.duties, p.photo_thumb, coalesce(x.person = auth.uid(), false)
    FROM (SELECT m.ministry, m.display_name AS name, m.job, m.duties, m.user_id AS person FROM ministry_members m
           WHERE m.instance_id = p_instance AND m.job IN ('leader', 'assistant')
          UNION ALL -- the bus keeps its own list (0412)
          SELECT 'bus', d.display_name, CASE d.driver_role WHEN 'coordinator' THEN 'leader' ELSE 'assistant' END, NULL, d.user_id FROM bus_drivers d
           WHERE d.instance_id = p_instance AND d.active AND d.driver_role IN ('coordinator', 'assistant')) x
    LEFT JOIN profiles p ON p.user_id = x.person
   WHERE public.user_in_instance(p_instance)
   ORDER BY x.ministry, x.job DESC, x.name LIMIT 300
$$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['leads_ministry(uuid, text)', 'ministry_leaders(uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
COMMIT;
NOTIFY pgrst, 'reload schema';
