-- 0412: a coordinator runs the bus ministry, and nothing else (DR-2451).
--
-- Darrell 2026-12-27: Deacon Anderson is to manage the bus ministry without access to what he does not need. Until now
-- only a church owner or admin could change anything on it: "Coordinator" on the driver list was a word, the "Bus
-- ministry" right under Members opened nothing here, and a phone number typed on the list never reached a sign-in.
--
-- Runs the bus: the office; a member the office gave the right to (write:bus); a member seated as coordinator, or as the
-- coordinator's assistant or dispatch. A driver sees it and answers for their own runs.
-- Only the office makes a coordinator, changes one or removes one, and only the office brings someone into the church.
BEGIN;

CREATE OR REPLACE FUNCTION public.church_office(instance_uuid uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(user_role_in_instance(instance_uuid), '') IN ('owner', 'admin')
$$;

CREATE OR REPLACE FUNCTION public.user_runs_bus(instance_uuid uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT church_office(instance_uuid)
      OR (coalesce(user_in_instance(instance_uuid), false)
          AND (has_capability(instance_uuid, 'write:bus')
               OR EXISTS (SELECT 1 FROM bus_drivers d WHERE d.instance_id = instance_uuid AND d.user_id = auth.uid()
                             AND d.driver_role IN ('coordinator', 'assistant', 'dispatch') AND d.active)))
$$;

-- As 0095, and whoever runs it.
CREATE OR REPLACE FUNCTION public.user_in_bus_ministry(instance_uuid uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  SELECT user_runs_bus(instance_uuid)
      OR EXISTS (SELECT 1 FROM bus_drivers WHERE instance_id = instance_uuid AND user_id = auth.uid())
$$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['church_office(uuid)', 'user_runs_bus(uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;

-- The driver list. A coordinator keeps drivers; the office keeps coordinators, and only the office or bus_connect() sets a sign-in.
DROP POLICY IF EXISTS bus_drivers_write ON public.bus_drivers;
CREATE POLICY bus_drivers_write ON public.bus_drivers FOR INSERT
  WITH CHECK (public.church_office(instance_id) OR (public.user_runs_bus(instance_id) AND driver_role <> 'coordinator' AND user_id IS NULL));
DROP POLICY IF EXISTS bus_drivers_update ON public.bus_drivers;
CREATE POLICY bus_drivers_update ON public.bus_drivers FOR UPDATE
  USING (public.church_office(instance_id) OR (public.user_runs_bus(instance_id) AND driver_role <> 'coordinator'))
  WITH CHECK (public.church_office(instance_id) OR (public.user_runs_bus(instance_id) AND driver_role <> 'coordinator'));
DROP POLICY IF EXISTS bus_drivers_delete ON public.bus_drivers;
CREATE POLICY bus_drivers_delete ON public.bus_drivers FOR DELETE
  USING (public.church_office(instance_id) OR (public.user_runs_bus(instance_id) AND driver_role <> 'coordinator'));

-- An invite is a link the office sends to the person's own phone. Whoever opens it and signs in is that person on the
-- list. It is kept only as a fingerprint, works once, and ends in 14 days.
ALTER TABLE public.bus_drivers ADD COLUMN IF NOT EXISTS invite_hash text;
ALTER TABLE public.bus_drivers ADD COLUMN IF NOT EXISTS invite_until timestamptz;
CREATE UNIQUE INDEX IF NOT EXISTS bus_drivers_invite_idx ON public.bus_drivers (invite_hash) WHERE invite_hash IS NOT NULL;

-- Not SECURITY DEFINER on purpose: current_user tells a person's own write from bus_connect()'s.
CREATE OR REPLACE FUNCTION public.bus_driver_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_user = 'authenticated' AND (CASE WHEN TG_OP = 'INSERT' THEN NEW.invite_hash IS NOT NULL OR NEW.invite_until IS NOT NULL
       ELSE (NEW.invite_hash, NEW.invite_until) IS DISTINCT FROM (OLD.invite_hash, OLD.invite_until) END) THEN
    RAISE EXCEPTION 'an invite is made by the office' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF TG_OP = 'INSERT' THEN RETURN NEW; END IF;
  IF current_user = 'authenticated' AND NEW.user_id IS DISTINCT FROM OLD.user_id AND NOT public.church_office(OLD.instance_id) THEN
    RAISE EXCEPTION 'connect a sign-in from the driver list' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF current_user = 'authenticated' AND NEW.instance_id IS DISTINCT FROM OLD.instance_id THEN
    RAISE EXCEPTION 'a driver stays with their church' USING ERRCODE = 'insufficient_privilege';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS bus_driver_guard_t ON public.bus_drivers;
CREATE TRIGGER bus_driver_guard_t BEFORE INSERT OR UPDATE ON public.bus_drivers FOR EACH ROW EXECUTE FUNCTION public.bus_driver_guard();

-- Everything else on the page: whoever runs the bus. A driver still answers their own row, and a rider their own request.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['bus_routes', 'bus_vans', 'bus_schedule', 'bus_reminders'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_write', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR INSERT WITH CHECK (public.user_runs_bus(instance_id))', t || '_write', t);
  END LOOP;
  FOREACH t IN ARRAY ARRAY['bus_routes', 'bus_vans'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_update', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR UPDATE USING (public.user_runs_bus(instance_id)) WITH CHECK (public.user_runs_bus(instance_id))', t || '_update', t);
  END LOOP;
  FOREACH t IN ARRAY ARRAY['bus_schedule', 'bus_reminders'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_update', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR UPDATE USING (public.user_runs_bus(instance_id) OR driver_user_id = auth.uid()) WITH CHECK (public.user_in_bus_ministry(instance_id))', t || '_update', t);
  END LOOP;
  FOREACH t IN ARRAY ARRAY['bus_routes', 'bus_vans', 'bus_schedule', 'bus_reminders', 'bus_requests', 'bus_ride_requests'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_delete', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR DELETE USING (public.user_runs_bus(instance_id))', t || '_delete', t);
  END LOOP;
END $$;
DROP POLICY IF EXISTS bus_requests_update ON public.bus_requests;
CREATE POLICY bus_requests_update ON public.bus_requests FOR UPDATE
  USING (public.user_runs_bus(instance_id) OR submitted_by = auth.uid()) WITH CHECK (public.user_in_bus_ministry(instance_id));
DROP POLICY IF EXISTS bus_ride_requests_update ON public.bus_ride_requests;
CREATE POLICY bus_ride_requests_update ON public.bus_ride_requests FOR UPDATE
  USING (public.user_runs_bus(instance_id) OR requested_by = auth.uid()) WITH CHECK (public.user_in_instance(instance_id));

-- The one place a sign-in is seated: an ordinary member of the church, on this one list, written in the record.
CREATE OR REPLACE FUNCTION public.bus_seat(d bus_drivers, p_user uuid, p_how text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES (d.instance_id, p_user, 'member', d.display_name)
  ON CONFLICT (instance_id, user_id) DO NOTHING;
  UPDATE bus_drivers SET user_id = p_user, invite_hash = NULL, invite_until = NULL WHERE id = d.id;
  UPDATE bus_schedule SET driver_user_id = p_user WHERE driver_id = d.id AND driver_user_id IS NULL;
  UPDATE bus_reminders SET driver_user_id = p_user WHERE driver_id = d.id AND driver_user_id IS NULL;
  INSERT INTO audit_log (instance_id, user_id, action, entity_type, entity_id, to_value, note)
  VALUES (d.instance_id, auth.uid(), 'permission-grant', 'bus_driver', d.id, jsonb_build_object('connected', p_user, 'role', d.driver_role), p_how);
END $$;
REVOKE ALL ON FUNCTION public.bus_seat(bus_drivers, uuid, text) FROM PUBLIC, anon, authenticated;

-- From a number or an email on the list to that person's sign-in. First it says who it found. A phone sign-in is not
-- proven by a text (DR-0172), so a person looks and says yes before anything opens.
CREATE OR REPLACE FUNCTION public.bus_connect(p_driver uuid, p_yes uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE
  d bus_drivers; office boolean; tel text; mail text; who uuid[]; u auth.users; inside boolean;
BEGIN
  SELECT * INTO d FROM bus_drivers WHERE id = p_driver FOR UPDATE;
  IF d.id IS NULL OR NOT user_runs_bus(d.instance_id) THEN RETURN jsonb_build_object('reason', 'not-yours'); END IF;
  office := church_office(d.instance_id);
  IF d.driver_role = 'coordinator' AND NOT office THEN RETURN jsonb_build_object('reason', 'ask-office'); END IF;
  IF d.user_id IS NOT NULL THEN RETURN jsonb_build_object('reason', 'connected'); END IF;
  tel := regexp_replace(coalesce(d.phone, ''), '\D', '', 'g');
  IF length(tel) = 10 THEN tel := '1' || tel; END IF;
  mail := lower(btrim(coalesce(d.email, '')));
  IF length(tel) NOT BETWEEN 11 AND 15 THEN tel := NULL; END IF;
  IF mail = '' OR mail LIKE '%@phone.poetech.us' OR mail LIKE '%@joined.poetech.us' THEN mail := NULL; END IF;
  IF tel IS NULL AND mail IS NULL THEN RETURN jsonb_build_object('reason', 'no-number'); END IF;
  SELECT array_agg(DISTINCT f.id) INTO who FROM (
    SELECT p.user_id AS id FROM account_phones p WHERE p.phone = tel
    UNION SELECT a.id FROM auth.users a WHERE lower(a.email) = tel || '@phone.poetech.us'
    UNION SELECT a.id FROM auth.users a WHERE lower(a.email) = mail AND a.email_confirmed_at IS NOT NULL
  ) f WHERE NOT EXISTS (SELECT 1 FROM account_joins j WHERE j.retired = f.id AND j.undone_at IS NULL);
  IF who IS NULL THEN RETURN jsonb_build_object('reason', 'no-sign-in'); END IF;
  IF cardinality(who) > 1 THEN RETURN jsonb_build_object('reason', 'two-sign-ins'); END IF;
  SELECT * INTO u FROM auth.users WHERE id = who[1];
  inside := EXISTS (SELECT 1 FROM instance_members m WHERE m.instance_id = d.instance_id AND m.user_id = u.id);
  IF NOT inside AND NOT office THEN RETURN jsonb_build_object('reason', 'ask-office'); END IF;
  IF p_yes IS DISTINCT FROM u.id THEN
    RETURN jsonb_build_object('found', u.id, 'since', u.created_at::date, 'name', coalesce(
      (SELECT nullif(btrim(m.display_name), '') FROM instance_members m WHERE m.instance_id = d.instance_id AND m.user_id = u.id),
      nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''), nullif(btrim(u.raw_user_meta_data ->> 'name'), ''),
      nullif(btrim(u.raw_user_meta_data ->> 'display_name'), ''), ''));
  END IF;
  PERFORM bus_seat(d, u.id, 'bus_connect');
  RETURN jsonb_build_object('connected', true, 'role', d.driver_role);
END $$;

CREATE OR REPLACE FUNCTION public.bus_invite(p_driver uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE d bus_drivers; t text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
BEGIN
  SELECT * INTO d FROM bus_drivers WHERE id = p_driver FOR UPDATE;
  IF d.id IS NULL OR NOT user_runs_bus(d.instance_id) THEN RETURN jsonb_build_object('reason', 'not-yours'); END IF;
  IF NOT church_office(d.instance_id) THEN RETURN jsonb_build_object('reason', 'ask-office'); END IF;
  IF d.user_id IS NOT NULL THEN RETURN jsonb_build_object('reason', 'connected'); END IF;
  UPDATE bus_drivers SET invite_hash = encode(sha256(t::bytea), 'hex'), invite_until = now() + interval '14 days' WHERE id = d.id;
  RETURN jsonb_build_object('token', t);
END $$;

CREATE OR REPLACE FUNCTION public.bus_accept(p_token text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE d bus_drivers;
BEGIN
  IF auth.uid() IS NULL THEN RETURN jsonb_build_object('reason', 'signed-out'); END IF;
  SELECT * INTO d FROM bus_drivers WHERE invite_hash = encode(sha256(coalesce(p_token, '')::bytea), 'hex') AND invite_until > now() AND user_id IS NULL AND active FOR UPDATE;
  IF d.id IS NULL THEN RETURN jsonb_build_object('reason', 'ended'); END IF;
  -- The office trying the link must not take the seat or use it up.
  IF church_office(d.instance_id) THEN RETURN jsonb_build_object('reason', 'office'); END IF;
  PERFORM bus_seat(d, auth.uid(), 'bus_accept');
  RETURN jsonb_build_object('connected', true, 'role', d.driver_role);
END $$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['bus_connect(uuid, uuid)', 'bus_invite(uuid)', 'bus_accept(text)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;

SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
COMMIT;
NOTIFY pgrst, 'reload schema';
