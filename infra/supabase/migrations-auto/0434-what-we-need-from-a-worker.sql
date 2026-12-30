-- 0434: what we need from a 1099 worker, asked once and never in the way (DR-2491).
--
--   A worker fills it in on their own phone, or an owner does it for them. Nothing waits on it: no job, no message, no payment.
--   A Social Security number, a bank account or a driver's license is refused here: the signed W-9 is paper, handed over.
--   A manager sees what it takes to send somebody to a job. How a person is paid is between them and the owners.
BEGIN;
SET LOCAL check_function_bodies = off;

CREATE TABLE IF NOT EXISTS public.worker_details (
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  person      uuid NOT NULL, -- their account; their invitation until they come in
  details     jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(details) = 'object' AND pg_column_size(details) <= 16000),
  was         jsonb NOT NULL DEFAULT '[]', -- what each change replaced, and who made it
  set_by      uuid,
  set_at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (instance_id, person)
);
ALTER TABLE public.worker_details ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.worker_details FROM PUBLIC, anon, authenticated;

/* The ones who work for a house, as the screens read them. An owner reads all of it, a person their own, a manager what a job needs. */
CREATE OR REPLACE FUNCTION public.worker_info(p_instance uuid) RETURNS TABLE (person uuid, invites uuid[], name text, mine boolean, details jsonb, w9_on date, corporation boolean, worker text, set_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH who AS (
    SELECT coalesce(i.claimed_by, i.id) AS person, array_agg(i.id) AS invites, max(i.claimed_by::text)::uuid AS acct, max(i.display_name) AS nm
      FROM property_access_invites i WHERE i.instance_id = p_instance AND NOT i.revoked AND i.role_label IN ('field_worker', 'manager') GROUP BY 1),
  me AS (SELECT property_seat(p_instance) AS seat, user_role_in_instance(p_instance) IN ('owner', 'admin') AS own, accounts_of_person(auth.uid()) AS ids)
  SELECT w.person, w.invites, coalesce(name_on_the_team(p_instance, w.acct), w.nm, 'No name yet'), coalesce(w.acct = ANY (me.ids), false),
         CASE WHEN coalesce(me.own, false) OR w.acct = ANY (me.ids) THEN coalesce(d.details, '{}') ELSE coalesce(d.details, '{}') - ARRAY['payHow', 'payTo', 'rate', 'rateBy', 'mailTo', 'business'] END,
         t.w9_on, coalesce(t.corporation, false), CASE WHEN me.own THEN worker_key(w.acct, w.nm) END, d.set_at
    FROM who w CROSS JOIN me LEFT JOIN worker_details d ON d.instance_id = p_instance AND d.person = w.person
    LEFT JOIN worker_tax t ON t.instance_id = p_instance AND t.worker = worker_key(w.acct, w.nm) AND (me.own OR w.acct = ANY (me.ids))
   WHERE coalesce(me.own, false) OR me.seat IN ('landlord', 'manager') OR w.acct = ANY (me.ids)
$$;

/* Only what changed is sent. An empty answer takes that one out; what it was is kept. */
CREATE OR REPLACE FUNCTION public.save_worker_info(p_instance uuid, p_person uuid, p_patch jsonb) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE k text; v text; old jsonb; replaced jsonb := '{}';
  known constant text[] := ARRAY['work', 'days', 'hours', 'emergencyCalls', 'rate', 'rateBy', 'areas', 'tools', 'truck', 'helper', 'payHow', 'payTo', 'business', 'mailTo',
                                 'emergencyName', 'emergencyPhone', 'emergencyRelation', 'insured', 'insurer', 'insuranceEnds', 'license', 'agreedOn', 'agreedName', 'anythingElse'];
BEGIN
  IF NOT EXISTS (SELECT 1 FROM worker_info(p_instance) w WHERE w.person = p_person AND (w.mine OR user_role_in_instance(p_instance) IN ('owner', 'admin'))) THEN
    RAISE EXCEPTION 'a worker writes their own, and an owner writes anyone''s' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF jsonb_typeof(p_patch) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'nothing to save' USING ERRCODE = 'check_violation'; END IF;
  FOR k, v IN SELECT * FROM jsonb_each_text(p_patch) LOOP
    IF NOT k = ANY (known) THEN RAISE EXCEPTION 'this form does not ask for that' USING ERRCODE = 'check_violation'; END IF;
    IF length(coalesce(v, '')) > 600 THEN RAISE EXCEPTION 'that is longer than this box holds' USING ERRCODE = 'check_violation'; END IF;
    v := regexp_replace(coalesce(v, ''), '\m[0-9]{5}-[0-9]{4}\M', '', 'g'); -- a ZIP code with its four more is an address
    IF v ~ '(^|[^0-9])[0-9]{3}[- ]?[0-9]{2}[- ]?[0-9]{4}([^0-9]|$)' OR v ~ '(^|[^0-9])[0-9]{2}-[0-9]{7}([^0-9]|$)' OR v ~ '[0-9]{12,}' THEN
      RAISE EXCEPTION 'that looks like a tax number or an account number. Leave it out: it goes on the paper W-9, never in here' USING ERRCODE = 'check_violation'; END IF;
  END LOOP;
  -- They sign for themselves.
  IF p_patch ?| ARRAY['agreedOn', 'agreedName'] AND NOT EXISTS (SELECT 1 FROM worker_info(p_instance) w WHERE w.person = p_person AND w.mine) THEN
    RAISE EXCEPTION 'only the worker says yes to the agreement' USING ERRCODE = 'insufficient_privilege'; END IF;
  INSERT INTO worker_details (instance_id, person) VALUES (p_instance, p_person) ON CONFLICT DO NOTHING;
  SELECT details INTO old FROM worker_details WHERE instance_id = p_instance AND person = p_person FOR UPDATE;
  FOR k IN SELECT jsonb_object_keys(p_patch) LOOP
    IF old ? k AND old -> k IS DISTINCT FROM p_patch -> k THEN replaced := replaced || jsonb_build_object(k, old -> k); END IF;
  END LOOP;
  UPDATE worker_details SET details = (SELECT coalesce(jsonb_object_agg(e.key, e.value), '{}') FROM jsonb_each(old || p_patch) e WHERE e.value NOT IN ('null', '""', '[]')),
         was = CASE WHEN replaced = '{}' THEN was ELSE was || jsonb_build_object('at', now(), 'by', auth.uid(), 'was', replaced) END, set_by = auth.uid(), set_at = now()
   WHERE instance_id = p_instance AND person = p_person;
END $$;

/* Written for somebody before they came in, it is theirs when they do. What they wrote themselves stands. */
CREATE OR REPLACE FUNCTION public.worker_details_are_theirs() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.claimed_by IS NOT NULL AND NEW.claimed_by IS DISTINCT FROM OLD.claimed_by THEN
    IF EXISTS (SELECT 1 FROM worker_details WHERE instance_id = NEW.instance_id AND person = NEW.claimed_by) THEN
      UPDATE worker_details h SET details = b.details || h.details FROM worker_details b
       WHERE h.instance_id = NEW.instance_id AND h.person = NEW.claimed_by AND b.instance_id = NEW.instance_id AND b.person = NEW.id;
      DELETE FROM worker_details WHERE instance_id = NEW.instance_id AND person = NEW.id;
    ELSE UPDATE worker_details SET person = NEW.claimed_by WHERE instance_id = NEW.instance_id AND person = NEW.id; END IF;
  END IF;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS worker_details_are_theirs_t ON public.property_access_invites;
CREATE TRIGGER worker_details_are_theirs_t AFTER UPDATE OF claimed_by ON public.property_access_invites FOR EACH ROW EXECUTE FUNCTION public.worker_details_are_theirs();

REVOKE ALL ON FUNCTION public.worker_details_are_theirs() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.worker_info(uuid), public.save_worker_info(uuid, uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.worker_info(uuid), public.save_worker_info(uuid, uuid, jsonb) TO authenticated;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
COMMIT;
NOTIFY pgrst, 'reload schema';
