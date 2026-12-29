-- 0447: a worker, a manager, somebody on the bus ministry, on the church roll, and every member keep each name, cell and email they
--   have had, from the first to the latest (DR-2518; what 0440 does for a tenant).
--   The tables write the history themselves, so no screen can forget to. Nobody can change or remove a line. A record deleted for good
--   takes its history with it. Owners and admins of the space read it; nobody else reads a line.
CREATE TABLE IF NOT EXISTS public.who_they_were (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  record      text NOT NULL,
  subject     uuid NOT NULL,
  changes     jsonb NOT NULL,
  by_user     uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  by_role     text NOT NULL CHECK (by_role IN ('themselves', 'landlord', 'manager', 'record')),
  at          timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS who_they_were_idx ON public.who_they_were (instance_id, record, subject, at DESC);
CREATE INDEX IF NOT EXISTS who_they_were_by_idx ON public.who_they_were (by_user);
ALTER TABLE public.who_they_were ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.who_they_were FROM anon, authenticated;
GRANT SELECT ON public.who_they_were TO authenticated;
DROP POLICY IF EXISTS who_they_were_read ON public.who_they_were;
CREATE POLICY who_they_were_read ON public.who_they_were FOR SELECT TO authenticated USING (user_role_in_instance(instance_id) IN ('owner', 'admin'));
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();

-- The name, cell and email a row holds, whatever its columns are called. A cell sign-in's made-up email is a cell, never an email.
CREATE OR REPLACE FUNCTION public.who_a_row_says(r jsonb) RETURNS jsonb LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  WITH v AS (SELECT nullif(btrim(coalesce(r ->> 'display_name', r ->> 'name', '')), '') AS nm,
                    nullif(btrim(coalesce(r ->> 'phone', r ->> 'contact_phone', r ->> 'invited_phone', '')), '') AS ph,
                    lower(btrim(coalesce(r ->> 'email', r ->> 'contact_email', ''))) AS m1, lower(btrim(coalesce(r ->> 'other_email', ''))) AS m2)
  SELECT jsonb_build_object('name', nm,
           'cell', coalesce(ph, CASE WHEN m1 LIKE '%@phone.poetech.us' THEN right(split_part(m1, '@', 1), 10) END),
           'email', coalesce(nullif(CASE WHEN m2 ~ '@(phone|joined)\.poetech\.us$' THEN '' ELSE m2 END, ''), nullif(CASE WHEN m1 ~ '@(phone|joined)\.poetech\.us$' THEN '' ELSE m1 END, ''))) FROM v
$$;

CREATE OR REPLACE FUNCTION public.keep_who_anybody_was() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r jsonb := to_jsonb(coalesce(NEW, OLD)); who uuid; o jsonb; n jsonb; diff jsonb := '{}'; k text; me uuid := auth.uid(); inst uuid := (r ->> 'instance_id')::uuid;
BEGIN
  who := CASE WHEN TG_TABLE_NAME = 'instance_members' THEN (r ->> 'user_id')::uuid ELSE (r ->> 'id')::uuid END;
  IF TG_OP = 'DELETE' THEN
    -- A seat that ends keeps its history; a record or an account deleted for good does not.
    IF TG_TABLE_NAME <> 'instance_members' OR NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id = who) THEN DELETE FROM who_they_were w WHERE w.record = TG_TABLE_NAME AND w.subject = who; END IF;
    RETURN NULL;
  END IF;
  o := CASE WHEN TG_OP = 'UPDATE' THEN who_a_row_says(to_jsonb(OLD)) ELSE '{}'::jsonb END; n := who_a_row_says(r);
  FOREACH k IN ARRAY ARRAY['name', 'cell', 'email'] LOOP
    CONTINUE WHEN (o ->> k) IS NOT DISTINCT FROM (n ->> k)
      OR (k = 'cell' AND right(regexp_replace(o ->> k, '\D', '', 'g'), 10) = right(regexp_replace(n ->> k, '\D', '', 'g'), 10));
    diff := diff || jsonb_build_object(k, jsonb_build_object('was', o ->> k, 'now', n ->> k));
  END LOOP;
  IF diff <> '{}' AND inst IS NOT NULL AND who IS NOT NULL THEN
    INSERT INTO who_they_were (instance_id, record, subject, changes, by_user, by_role)
    VALUES (inst, TG_TABLE_NAME, who, diff, me, CASE WHEN me IS NULL THEN 'record' WHEN me::text IN (r ->> 'user_id', r ->> 'claimed_by') THEN 'themselves'
      WHEN coalesce(user_role_in_instance(inst), '') IN ('owner', 'admin') THEN 'landlord' ELSE 'manager' END);
  END IF;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.keep_who_anybody_was(), public.who_a_row_says(jsonb) FROM PUBLIC, anon, authenticated;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['property_access_invites', 'bus_drivers', 'parishioners', 'instance_members', 'contractors_1099'] LOOP
    CONTINUE WHEN to_regclass('public.' || t) IS NULL;
    EXECUTE format('DROP TRIGGER IF EXISTS keep_who_anybody_was_t ON public.%I', t);
    EXECUTE format('CREATE TRIGGER keep_who_anybody_was_t AFTER INSERT OR UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.keep_who_anybody_was()', t);
    -- What is on file today is the first value we can stand behind; the day it was first typed was never kept (as in 0440).
    EXECUTE format($q$INSERT INTO who_they_were (instance_id, record, subject, changes, by_role)
      SELECT x.instance_id, %1$L, %2$s, (SELECT jsonb_object_agg(e.key, jsonb_build_object('was', NULL, 'now', e.value)) FROM jsonb_each(jsonb_strip_nulls(who_a_row_says(to_jsonb(x)))) e), 'record'
        FROM public.%1$I x WHERE jsonb_strip_nulls(who_a_row_says(to_jsonb(x))) <> '{}' AND %2$s IS NOT NULL AND x.instance_id IS NOT NULL
         AND NOT EXISTS (SELECT 1 FROM who_they_were w WHERE w.record = %1$L AND w.instance_id = x.instance_id AND w.subject = %2$s)$q$, t, CASE WHEN t = 'instance_members' THEN 'x.user_id' ELSE 'x.id' END);
  END LOOP;
END $$;

-- Two accounts joined and taken apart again: the line a borrowed seat wrote goes with the seat (0393, 0427).
CREATE OR REPLACE FUNCTION public.forget_a_borrowed_seat() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  DELETE FROM who_they_were w WHERE w.record = 'instance_members' AND w.subject = NEW.kept AND w.at >= NEW.joined_at
     AND NOT coalesce(NEW.before -> 'seats' ? w.instance_id::text, false);
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.forget_a_borrowed_seat() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS forget_a_borrowed_seat_t ON public.account_joins;
CREATE TRIGGER forget_a_borrowed_seat_t AFTER UPDATE OF undone_at ON public.account_joins FOR EACH ROW WHEN (NEW.undone_at IS NOT NULL AND OLD.undone_at IS NULL) EXECUTE FUNCTION public.forget_a_borrowed_seat();

-- One person's history, for the owners and admins of that space, with the name of who made each change.
CREATE OR REPLACE FUNCTION public.first_to_latest(p_record text, p_subjects uuid[], p_instance uuid DEFAULT NULL) RETURNS TABLE (id uuid, changes jsonb, by_role text, by_name text, at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT w.id, w.changes, w.by_role, coalesce((SELECT nullif(btrim(m.display_name), '') FROM instance_members m WHERE m.instance_id = w.instance_id AND m.user_id = w.by_user LIMIT 1), name_they_gave(w.by_user)), w.at
    FROM who_they_were w
   WHERE w.record = p_record AND w.subject = ANY (p_subjects) AND (p_instance IS NULL OR w.instance_id = p_instance) AND user_role_in_instance(w.instance_id) IN ('owner', 'admin')
   ORDER BY w.at DESC LIMIT 200
$$;
REVOKE ALL ON FUNCTION public.first_to_latest(text, uuid[], uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.first_to_latest(text, uuid[], uuid) TO authenticated;
NOTIFY pgrst, 'reload schema';
