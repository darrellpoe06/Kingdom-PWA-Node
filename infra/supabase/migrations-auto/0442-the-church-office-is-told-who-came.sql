-- 0442: the church office is told who signed in at the church app, and brings them in with one yes (DR-2508)
--
--   DR-2451, 2: only the office brings a person into the church. DR-2453, 5: a new person asks for a ride and joins nothing. Both
--   stand. What was missing: nobody in the office knew a person had come. The app already notes which app each person opens (0339).
--   The office reads the name the person gave. A cell or an email is said only when the office itself had already written that same
--   one down, on the roll or on the bus. One person with two ways to sign in is one line. Nobody joins by signing in.
-- The church roll was written in schema-v2.7 and never reached the live database (measured 2026-12-28), while who_is_who (0436) and
-- who_goes_first (0403) read it. Where it is absent it is made here, empty, for the church office alone (DR-2451, 5).
DO $roll$
BEGIN
  IF to_regclass('public.parishioners') IS NOT NULL THEN RETURN; END IF;
  CREATE TABLE public.parishioners (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
    created_by uuid NOT NULL REFERENCES auth.users(id),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz,
    updated_by uuid REFERENCES auth.users(id),
    lifecycle jsonb NOT NULL DEFAULT '{"log": [], "phase": "active"}'::jsonb,
    links jsonb NOT NULL DEFAULT '[]'::jsonb,
    entity_id uuid REFERENCES public.entities(id) ON DELETE SET NULL,
    display_name text NOT NULL,
    preferred_name text,
    contact_email text,
    contact_phone text,
    membership_status text NOT NULL DEFAULT 'attendee' CHECK (membership_status IN ('attendee', 'member', 'member-in-process', 'inactive', 'removed')),
    joined_at date,
    baptized_at date,
    sacraments jsonb NOT NULL DEFAULT '[]'::jsonb,
    household_id uuid REFERENCES public.parishioners(id),
    external_user_id uuid REFERENCES public.external_users(id),
    care_notes text
  );
  CREATE INDEX parishioners_instance_idx ON public.parishioners (instance_id);
  CREATE INDEX parishioners_household_idx ON public.parishioners (household_id);
  ALTER TABLE public.parishioners ENABLE ROW LEVEL SECURITY;
  REVOKE ALL ON public.parishioners FROM anon, authenticated;
  GRANT SELECT, INSERT, UPDATE, DELETE ON public.parishioners TO authenticated;
  CREATE POLICY parishioners_office ON public.parishioners TO authenticated USING (church_office(instance_id)) WITH CHECK (church_office(instance_id));
  -- The wall 0413 puts round the office's records, by the name its test looks for.
  CREATE POLICY church_office_only_select ON public.parishioners AS RESTRICTIVE FOR SELECT TO authenticated USING (church_office(instance_id));
END $roll$;

CREATE TABLE IF NOT EXISTS public.church_visitors (
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  said_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  at          timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (instance_id, user_id)
);
ALTER TABLE public.church_visitors ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.church_visitors FROM anon, authenticated;
GRANT SELECT ON public.church_visitors TO authenticated;
DROP POLICY IF EXISTS church_visitors_read ON public.church_visitors;
CREATE POLICY church_visitors_read ON public.church_visitors FOR SELECT TO authenticated USING (church_office(instance_id));

SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();

CREATE OR REPLACE FUNCTION public.church_newcomers() RETURNS TABLE (instance_id uuid, user_id uuid, name text, first_at timestamptz, last_at timestamptz, written text[], visitor boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  WITH church AS (SELECT i.id FROM instances i WHERE i.slug = 'colg' AND i.instance_type = 'church' AND church_office(i.id)),
  came AS (SELECT coalesce((SELECT l.primary_user FROM person_links l WHERE l.door_user = e.owner LIMIT 1), e.owner) AS owner, min(e.at) AS first_at, max(e.at) AS last_at FROM usage_events e WHERE e.door = 'lovecorner' AND e.at > now() - interval '90 days' AND EXISTS (SELECT 1 FROM church) GROUP BY 1),
  theirs AS (SELECT c.owner, lower(u.email) AS mail, right(regexp_replace(coalesce(CASE WHEN u.email LIKE '%@phone.poetech.us' THEN split_part(u.email, '@', 1) END, p.phone, ''), '\D', '', 'g'), 10) AS cell
               FROM came c CROSS JOIN LATERAL unnest(accounts_of_person(c.owner)) a JOIN auth.users u ON u.id = a LEFT JOIN account_phones p ON p.user_id = a),
  kept AS (SELECT r.instance_id, 'the church roll' AS place, r.display_name AS nm, lower(nullif(btrim(r.contact_email), '')) AS mail, right(regexp_replace(coalesce(r.contact_phone, ''), '\D', '', 'g'), 10) AS cell FROM parishioners r JOIN church ON church.id = r.instance_id
           UNION ALL SELECT b.instance_id, 'the bus ministry', b.display_name, lower(nullif(btrim(b.email), '')), right(regexp_replace(coalesce(b.phone, ''), '\D', '', 'g'), 10) FROM bus_drivers b JOIN church ON church.id = b.instance_id WHERE b.user_id IS NULL)
  SELECT church.id, c.owner, coalesce(name_they_gave(c.owner), (SELECT max(name_they_gave(a)) FROM unnest(accounts_of_person(c.owner)) a), ''), c.first_at, c.last_at,
         coalesce((SELECT array_agg(DISTINCT k.nm || ', on ' || k.place) FROM kept k JOIN theirs t ON t.owner = c.owner AND (k.mail = t.mail OR (length(k.cell) = 10 AND k.cell = t.cell))), ARRAY[]::text[]),
         EXISTS (SELECT 1 FROM church_visitors v WHERE v.instance_id = church.id AND v.user_id = c.owner)
    FROM came c CROSS JOIN church
   WHERE NOT EXISTS (SELECT 1 FROM instance_members m WHERE m.instance_id = church.id AND m.user_id = ANY (accounts_of_person(c.owner)))
   ORDER BY c.last_at DESC LIMIT 200
$$;

-- p_as: 'member' brings them in; 'visitor' takes them off the list of who is waiting, and can be changed later.
CREATE OR REPLACE FUNCTION public.answer_newcomer(p_user uuid, p_as text) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE n record; shown text;
BEGIN
  IF p_as NOT IN ('member', 'visitor') THEN RAISE EXCEPTION 'a member, or a visitor' USING ERRCODE = 'check_violation'; END IF;
  SELECT * INTO n FROM church_newcomers() c WHERE c.user_id = p_user; -- the office only, and only somebody who came to the church app
  IF n.user_id IS NULL THEN RAISE EXCEPTION 'only the church office answers somebody who came to the church app' USING ERRCODE = 'insufficient_privilege'; END IF;
  shown := coalesce(nullif(n.name, ''), 'Member');
  IF p_as = 'visitor' THEN
    INSERT INTO church_visitors (instance_id, user_id, said_by) VALUES (n.instance_id, p_user, auth.uid()) ON CONFLICT DO NOTHING;
  ELSE
    INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (n.instance_id, p_user, 'member', shown) ON CONFLICT DO NOTHING;
    DELETE FROM church_visitors v WHERE v.instance_id = n.instance_id AND v.user_id = p_user;
    INSERT INTO audit_log (instance_id, user_id, action, entity_type, entity_id, to_value, note) VALUES (n.instance_id, auth.uid(), 'create', 'member', p_user, jsonb_build_object('shown', shown, 'role', 'member'), 'answer_newcomer');
  END IF;
  RETURN shown;
END $$;
REVOKE ALL ON FUNCTION public.church_newcomers(), public.answer_newcomer(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.church_newcomers(), public.answer_newcomer(uuid, text) TO authenticated;
NOTIFY pgrst, 'reload schema';
