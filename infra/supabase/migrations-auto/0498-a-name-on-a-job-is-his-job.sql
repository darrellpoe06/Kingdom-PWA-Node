-- 0498: a worker's name on a work order is his job right then; as many people as we want; a word and a date go with it; and the homes
-- calendar fills itself (DR-2656).
-- Darrell, 2027-01-01: "Why can't we put something in, put his name in it and not be assigned?" "Why doesn't the note go along when you
-- assign somebody?" "We can add as many people as we want to one work order." "When do they expect to get this done by, and request that
-- from them. And again, all on a calendar that is already integrated." "If you need more time, please let us know right away before you
-- start." "We should be able to see that the tenant is supposed to pay on the 8th."
-- One row a person a job, whatever list the job is on (Poe Properties, Real Estate or a property's board).
BEGIN;
CREATE TABLE IF NOT EXISTS public.work_given (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  kind        text NOT NULL CHECK (kind IN ('request', 'incident', 'task')),
  ref         text NOT NULL CHECK (length(ref) BETWEEN 1 AND 200),
  name        text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 120),
  phone       text CHECK (length(phone) <= 40),
  user_id     uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  title       text NOT NULL DEFAULT 'Work order' CHECK (length(title) <= 500),
  place       text CHECK (length(place) <= 300),
  told        text CHECK (length(told) <= 4000),
  wanted_by   date,
  expected_on date,
  said        text CHECK (length(said) <= 4000),
  given_by    uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  given_at    timestamptz NOT NULL DEFAULT now(),
  done_at     timestamptz,
  ended_at    timestamptz,
  worker_news text CHECK (worker_news IN ('jobnew', 'jobword')),
  worker_news_at timestamptz,
  office_news_at timestamptz);
CREATE UNIQUE INDEX IF NOT EXISTS work_given_once ON public.work_given (instance_id, kind, ref, lower(name)) WHERE ended_at IS NULL;
CREATE INDEX IF NOT EXISTS work_given_person ON public.work_given (user_id) WHERE ended_at IS NULL;
ALTER TABLE public.work_given ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.work_given FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.work_given TO authenticated;

-- Who runs a job: the home's owners and admins; for a tenant's request, whoever runs that home's repairs (0367).
CREATE OR REPLACE FUNCTION public.runs_this_work(p_instance uuid, p_kind text, p_ref text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() IS NOT NULL AND CASE WHEN p_kind = 'request' THEN p_ref ~ '^[0-9a-f-]{36}$' AND coalesce(user_runs_request(CASE WHEN p_ref ~ '^[0-9a-f-]{36}$' THEN p_ref::uuid END), false)
    ELSE coalesce(user_role_in_instance(p_instance) IN ('owner', 'admin'), false) END $$;
REVOKE ALL ON FUNCTION public.runs_this_work(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.runs_this_work(uuid, text, text) TO authenticated;
-- Mine, while I still work here: taking away somebody's access takes their jobs away too (0357).
CREATE OR REPLACE FUNCTION public.my_given_work(p_user uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p_user IS NOT NULL AND p_user = auth.uid() AND (EXISTS (SELECT 1 FROM property_access_invites i WHERE i.claimed_by = p_user AND NOT i.revoked) OR EXISTS (SELECT 1 FROM instance_members m WHERE m.user_id = p_user AND m.role IN ('owner', 'admin'))) $$;
REVOKE ALL ON FUNCTION public.my_given_work(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_given_work(uuid) TO authenticated;
DROP POLICY IF EXISTS work_given_read ON public.work_given;
CREATE POLICY work_given_read ON public.work_given FOR SELECT TO authenticated
  USING ((my_given_work(user_id) AND ended_at IS NULL) OR runs_this_work(instance_id, kind, ref));

-- Whose name this is, among the workers of these places: 1099 workers, and managers who also do jobs (DR-2289). The whole name, else a
-- first name only one of them has. p_inside looks for it among other words. Two people it could be: nobody.
CREATE OR REPLACE FUNCTION public.worker_named(p_instances uuid[], p_words text, p_inside boolean DEFAULT false) RETURNS TABLE (user_id uuid, name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH t AS (SELECT ' ' || btrim(regexp_replace(lower(coalesce(p_words, '')), '[^[:alnum:]]+', ' ', 'g')) || ' ' AS said),
       w AS (SELECT DISTINCT ON (coalesce(i.claimed_by::text, lower(i.invited_phone), lower(i.email), i.id::text)) i.claimed_by AS who, btrim(i.display_name) AS nm,
                    btrim(regexp_replace(lower(i.display_name), '[^[:alnum:]]+', ' ', 'g')) AS whole
               FROM property_access_invites i WHERE i.instance_id = ANY (p_instances) AND NOT i.revoked AND btrim(coalesce(i.display_name, '')) <> ''
                AND (i.role_label = 'field_worker' OR (i.role_label = 'manager' AND 'docs.add' = ANY (i.capabilities)))
              ORDER BY coalesce(i.claimed_by::text, lower(i.invited_phone), lower(i.email), i.id::text), i.created_at DESC),
       f AS (SELECT who, nm, CASE WHEN p_inside THEN position(' ' || whole || ' ' IN said) > 0 ELSE said = ' ' || whole || ' ' END AS whole_hit,
                    CASE WHEN p_inside THEN position(' ' || split_part(whole, ' ', 1) || ' ' IN said) > 0 ELSE said = ' ' || split_part(whole, ' ', 1) || ' ' END AS first_hit FROM w, t),
       h AS (SELECT who, nm FROM f WHERE whole_hit OR (first_hit AND NOT EXISTS (SELECT 1 FROM f g WHERE g.whole_hit)))
  SELECT who, nm FROM h WHERE (SELECT count(*) FROM h) = 1 $$;
REVOKE ALL ON FUNCTION public.worker_named(uuid[], text, boolean) FROM PUBLIC, anon, authenticated;

-- One person put on one job, or the job they are already on brought up to date. A second word joins the first.
CREATE OR REPLACE FUNCTION public.put_on_work(p_instance uuid, p_kind text, p_ref text, p_user uuid, p_name text, p_phone text, p_title text, p_place text, p_word text, p_by date) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE g work_given; word text := nullif(btrim(coalesce(p_word, '')), ''); me uuid := auth.uid();
BEGIN
  SELECT * INTO g FROM work_given x WHERE x.instance_id = p_instance AND x.kind = p_kind AND x.ref = p_ref AND x.ended_at IS NULL
     AND (lower(x.name) = lower(btrim(p_name)) OR (p_user IS NOT NULL AND x.user_id = p_user)) LIMIT 1 FOR UPDATE;
  IF g.id IS NULL THEN
    INSERT INTO work_given (instance_id, kind, ref, user_id, name, phone, title, place, told, wanted_by, given_by, worker_news, worker_news_at)
    VALUES (p_instance, p_kind, p_ref, p_user, left(btrim(p_name), 120), nullif(btrim(coalesce(p_phone, '')), ''), left(coalesce(nullif(btrim(p_title), ''), 'Work order'), 500), nullif(left(btrim(coalesce(p_place, '')), 300), ''),
            left(word, 4000), p_by, me, 'jobnew', now()) RETURNING * INTO g;
  ELSE
    UPDATE work_given SET user_id = coalesce(user_id, p_user), phone = coalesce(phone, nullif(btrim(coalesce(p_phone, '')), '')), place = coalesce(nullif(left(btrim(coalesce(p_place, '')), 300), ''), place),
           told = CASE WHEN word IS NULL THEN told ELSE right(concat_ws(E'\n', told, word), 4000) END, wanted_by = coalesce(p_by, wanted_by),
           worker_news = CASE WHEN user_id IS NULL AND p_user IS NOT NULL THEN 'jobnew' WHEN word IS NOT NULL OR p_by IS DISTINCT FROM coalesce(wanted_by, p_by) THEN 'jobword' ELSE worker_news END,
           worker_news_at = CASE WHEN (user_id IS NULL AND p_user IS NOT NULL) OR word IS NOT NULL OR p_by IS DISTINCT FROM coalesce(wanted_by, p_by) THEN now() ELSE worker_news_at END
     WHERE id = g.id;
  END IF;
  RETURN g.id;
END $$;
REVOKE ALL ON FUNCTION public.put_on_work(uuid, text, text, uuid, text, text, text, text, text, date) FROM PUBLIC, anon, authenticated;

-- A tenant's request: the name is the person, whichever screen it came from.
CREATE OR REPLACE FUNCTION public.a_name_is_a_person() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE w record;
BEGIN
  IF NEW.assigned_to IS NULL AND btrim(coalesce(NEW.assigned_to_label, '')) <> '' THEN
    SELECT * INTO w FROM worker_named(ARRAY[NEW.instance_id], NEW.assigned_to_label);
    IF FOUND THEN NEW.assigned_to := w.user_id; NEW.assigned_to_label := w.name; END IF;
  -- Written by the office, with one worker's name in the words: it is his. What a tenant writes never hands out a job.
  ELSIF TG_OP = 'INSERT' AND NEW.assigned_to IS NULL AND NEW.created_by_role IN ('landlord', 'manager') THEN
    SELECT * INTO w FROM worker_named(ARRAY[NEW.instance_id], concat_ws(' ', NEW.title, NEW.detail), true);
    IF FOUND THEN NEW.assigned_to := w.user_id; NEW.assigned_to_label := w.name; END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS tenant_maintenance_requests_a_name ON public.tenant_maintenance_requests;
CREATE TRIGGER tenant_maintenance_requests_a_name BEFORE INSERT OR UPDATE OF assigned_to, assigned_to_label ON public.tenant_maintenance_requests FOR EACH ROW EXECUTE FUNCTION public.a_name_is_a_person();

CREATE OR REPLACE FUNCTION public.place_of_request(r tenant_maintenance_requests) RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce((SELECT nullif(concat_ws(' ', coalesce(nullif(h.display_name, ''), h.address), h.unit), '') FROM rentals h WHERE h.id = r.rental_id),
                  (SELECT nullif(concat_ws(' ', t.property_label, t.unit_label), '') FROM rental_tenancies t WHERE t.id = r.tenancy_id)) $$;
REVOKE ALL ON FUNCTION public.place_of_request(tenant_maintenance_requests) FROM PUBLIC, anon, authenticated;

-- Whoever leads a request, and everyone on its crew who is there to work (0367), is on the one list.
CREATE OR REPLACE FUNCTION public.the_lead_is_on_it() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND btrim(coalesce(OLD.assigned_to_label, '')) <> '' AND lower(OLD.assigned_to_label) IS DISTINCT FROM lower(NEW.assigned_to_label) THEN
    UPDATE work_given g SET ended_at = now() WHERE g.instance_id = NEW.instance_id AND g.kind = 'request' AND g.ref = NEW.id::text AND g.ended_at IS NULL AND (lower(g.name) = lower(OLD.assigned_to_label) OR g.user_id = OLD.assigned_to)
       AND g.user_id IS DISTINCT FROM NEW.assigned_to AND NOT EXISTS (SELECT 1 FROM work_order_crew c WHERE c.request_id = NEW.id AND c.ended_at IS NULL AND c.part <> 'looking' AND (c.user_id = g.user_id OR lower(c.name) = lower(g.name)));
  END IF;
  IF btrim(coalesce(NEW.assigned_to_label, '')) <> '' AND NEW.status IN ('submitted', 'received', 'scheduled', 'in-progress') THEN
    PERFORM put_on_work(NEW.instance_id, 'request', NEW.id::text, NEW.assigned_to, NEW.assigned_to_label, NULL, NEW.title, place_of_request(NEW), NULL, NULL);
  END IF;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS tenant_maintenance_requests_lead ON public.tenant_maintenance_requests;
CREATE TRIGGER tenant_maintenance_requests_lead AFTER INSERT OR UPDATE OF assigned_to, assigned_to_label ON public.tenant_maintenance_requests FOR EACH ROW EXECUTE FUNCTION public.the_lead_is_on_it();
CREATE OR REPLACE FUNCTION public.the_crew_is_on_it() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r tenant_maintenance_requests;
BEGIN
  SELECT * INTO r FROM tenant_maintenance_requests WHERE id = NEW.request_id;
  IF NEW.ended_at IS NOT NULL THEN
    UPDATE work_given g SET ended_at = now() WHERE g.instance_id = NEW.instance_id AND g.kind = 'request' AND g.ref = NEW.request_id::text AND g.ended_at IS NULL AND (lower(g.name) = lower(NEW.name) OR g.user_id = NEW.user_id)
       AND g.user_id IS DISTINCT FROM r.assigned_to;
  ELSIF NEW.part <> 'looking' THEN PERFORM put_on_work(NEW.instance_id, 'request', NEW.request_id::text, NEW.user_id, NEW.name, NEW.phone, r.title, place_of_request(r), NULL, NULL); END IF;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS work_order_crew_on_it ON public.work_order_crew;
CREATE TRIGGER work_order_crew_on_it AFTER INSERT OR UPDATE OF part, ended_at, user_id ON public.work_order_crew FOR EACH ROW EXECUTE FUNCTION public.the_crew_is_on_it();
REVOKE ALL ON FUNCTION public.a_name_is_a_person(), public.the_lead_is_on_it(), public.the_crew_is_on_it() FROM PUBLIC, anon, authenticated;

-- Give a job to as many people as you want, in one move, with a word and a day if you have them. p_people: [{name, phone}].
CREATE OR REPLACE FUNCTION public.give_work(p_instance uuid, p_kind text, p_ref text, p_people jsonb, p_word text DEFAULT NULL, p_by date DEFAULT NULL, p_title text DEFAULT NULL, p_place text DEFAULT NULL) RETURNS SETOF public.work_given
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE one jsonb; w record; r tenant_maintenance_requests; at_ uuid := p_instance; mine uuid[]; nm text; ids uuid[] := '{}'; word text := nullif(btrim(coalesce(p_word, '')), '');
BEGIN
  IF NOT coalesce(runs_this_work(p_instance, p_kind, p_ref), false) THEN RAISE EXCEPTION 'only whoever runs this job gives it out' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF jsonb_typeof(p_people) <> 'array' OR jsonb_array_length(p_people) NOT BETWEEN 1 AND 50 THEN RAISE EXCEPTION 'choose somebody first' USING ERRCODE = 'check_violation'; END IF;
  IF p_kind = 'request' THEN SELECT * INTO r FROM tenant_maintenance_requests WHERE id = p_ref::uuid; at_ := r.instance_id; mine := ARRAY[at_];
  ELSE SELECT array_agg(m.instance_id) INTO mine FROM instance_members m WHERE m.user_id = auth.uid() AND m.role IN ('owner', 'admin'); END IF;
  FOR one IN SELECT * FROM jsonb_array_elements(p_people) LOOP
    nm := btrim(coalesce(one ->> 'name', '')); CONTINUE WHEN nm = '';
    SELECT * INTO w FROM worker_named(mine, nm);
    ids := ids || put_on_work(at_, p_kind, p_ref, w.user_id, coalesce(w.name, nm), one ->> 'phone', coalesce(r.title, p_title), coalesce(CASE WHEN p_kind = 'request' THEN place_of_request(r) END, p_place), word, p_by);
    -- The first is the lead of a tenant's request; everyone after is on its crew, and sees it the same.
    IF p_kind = 'request' THEN
      IF btrim(coalesce(r.assigned_to_label, '')) = '' THEN UPDATE tenant_maintenance_requests SET assigned_to = w.user_id, assigned_to_label = coalesce(w.name, nm) WHERE id = r.id RETURNING * INTO r;
      ELSIF lower(r.assigned_to_label) <> lower(coalesce(w.name, nm)) AND (w.user_id IS NULL OR w.user_id IS DISTINCT FROM r.assigned_to) AND NOT EXISTS (SELECT 1 FROM work_order_crew c WHERE c.request_id = r.id AND c.ended_at IS NULL AND (lower(c.name) = lower(coalesce(w.name, nm)) OR c.user_id = w.user_id)) THEN
        INSERT INTO work_order_crew (request_id, instance_id, user_id, name, phone, part, sees_pictures, sees_history, can_document, token, added_by)
        VALUES (r.id, r.instance_id, w.user_id, left(coalesce(w.name, nm), 120), nullif(btrim(coalesce(one ->> 'phone', '')), ''), 'lead', true, true, true, replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), auth.uid());
      END IF;
    END IF;
  END LOOP;
  IF p_kind = 'request' AND (word IS NOT NULL OR p_by IS NOT NULL) THEN
    INSERT INTO tenancy_notes (instance_id, tenancy_id, rental_id, request_id, author_user_id, author_role, author_label, body)
    VALUES (r.instance_id, r.tenancy_id, r.rental_id, r.id, auth.uid(), 'landlord', 'To ' || (SELECT string_agg(g.name, ', ' ORDER BY g.given_at) FROM work_given g WHERE g.id = ANY (ids)),
            concat_ws(' ', word, CASE WHEN p_by IS NOT NULL THEN '(We would like it done by ' || to_char(p_by, 'FMMonth FMDD') || '.)' END));
  END IF;
  RETURN QUERY SELECT * FROM work_given g WHERE g.id = ANY (ids) ORDER BY g.given_at;
END $$;

CREATE OR REPLACE FUNCTION public.take_off_work(p_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE g work_given;
BEGIN
  SELECT * INTO g FROM work_given WHERE id = p_id AND ended_at IS NULL FOR UPDATE;
  IF g.id IS NULL THEN RETURN; END IF;
  IF NOT coalesce(runs_this_work(g.instance_id, g.kind, g.ref), false) THEN RAISE EXCEPTION 'only whoever runs this job takes somebody off it' USING ERRCODE = 'insufficient_privilege'; END IF;
  UPDATE work_given SET ended_at = now() WHERE id = p_id;
  IF g.kind = 'request' THEN
    UPDATE work_order_crew c SET ended_at = now() WHERE c.request_id = g.ref::uuid AND c.ended_at IS NULL AND (lower(c.name) = lower(g.name) OR c.user_id = g.user_id);
    UPDATE tenant_maintenance_requests r SET assigned_to = NULL, assigned_to_label = NULL WHERE r.id = g.ref::uuid AND (lower(r.assigned_to_label) = lower(g.name) OR r.assigned_to = g.user_id);
  END IF;
END $$;

-- The worker answers: the day they expect to be done, more time and why, or that it is done. The office's phone rings.
CREATE OR REPLACE FUNCTION public.answer_work(p_id uuid, p_on date DEFAULT NULL, p_word text DEFAULT NULL, p_done boolean DEFAULT false) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE g work_given; word text := nullif(btrim(coalesce(p_word, '')), ''); r tenant_maintenance_requests;
BEGIN
  SELECT * INTO g FROM work_given WHERE id = p_id AND ended_at IS NULL AND user_id = auth.uid() FOR UPDATE;
  IF g.id IS NULL THEN RAISE EXCEPTION 'that job is not yours now' USING ERRCODE = 'insufficient_privilege'; END IF;
  UPDATE work_given SET expected_on = coalesce(p_on, expected_on), said = CASE WHEN word IS NULL THEN said ELSE right(concat_ws(E'\n', said, word), 4000) END, done_at = CASE WHEN p_done THEN now() ELSE done_at END, office_news_at = now() WHERE id = p_id;
  IF g.kind = 'request' THEN
    SELECT * INTO r FROM tenant_maintenance_requests WHERE id = g.ref::uuid;
    INSERT INTO tenancy_notes (instance_id, tenancy_id, rental_id, request_id, author_user_id, author_role, author_label, body)
    VALUES (r.instance_id, r.tenancy_id, r.rental_id, r.id, auth.uid(), 'worker', g.name, concat_ws(' ', CASE WHEN p_done THEN 'My part is done.' END,
            CASE WHEN p_on IS NOT NULL THEN CASE WHEN p_on > g.wanted_by THEN 'I need more time. I expect to be done ' ELSE 'I expect to be done ' END || to_char(p_on, 'FMMonth FMDD') || '.' END, word));
  END IF;
END $$;

-- The office agrees to the day they asked for.
CREATE OR REPLACE FUNCTION public.agree_work_day(p_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE g work_given;
BEGIN
  SELECT * INTO g FROM work_given WHERE id = p_id AND ended_at IS NULL AND expected_on IS NOT NULL FOR UPDATE;
  IF g.id IS NULL THEN RETURN; END IF;
  IF NOT coalesce(runs_this_work(g.instance_id, g.kind, g.ref), false) THEN RAISE EXCEPTION 'only whoever runs this job agrees to a day' USING ERRCODE = 'insufficient_privilege'; END IF;
  UPDATE work_given SET wanted_by = expected_on, worker_news = 'jobword', worker_news_at = now(), told = right(concat_ws(E'\n', told, 'Yes, ' || to_char(expected_on, 'FMMonth FMDD') || ' is good.'), 4000) WHERE id = p_id;
END $$;

-- Still open on the list it came from.
CREATE OR REPLACE FUNCTION public.work_still_open(g work_given) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT g.ended_at IS NULL AND CASE g.kind
    WHEN 'request' THEN EXISTS (SELECT 1 FROM tenant_maintenance_requests r WHERE r.id::text = g.ref AND r.status IN ('submitted', 'received', 'scheduled', 'in-progress'))
    WHEN 'task' THEN NOT EXISTS (SELECT 1 FROM board_tasks b WHERE b.instance_id = g.instance_id AND (b.slug = g.ref OR b.id::text = g.ref) AND b.status = 'done')
    ELSE NOT EXISTS (SELECT 1 FROM incidents i WHERE i.instance_id = g.instance_id AND (i.slug = g.ref OR i.id::text = g.ref) AND lower(i.status) IN ('resolved', 'closed', 'done', 'dismissed', 'converted', 'cancelled', 'declined', 'archived')) END $$;
REVOKE ALL ON FUNCTION public.work_still_open(work_given) FROM PUBLIC, anon, authenticated;

-- My jobs, from every list: what I was told, the day asked for, and the day I gave. `job` is the request's own id, else this row's.
CREATE OR REPLACE FUNCTION public.my_work() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'job', CASE WHEN g.kind = 'request' THEN g.ref ELSE g.id::text END, 'kind', g.kind, 'title', g.title, 'place', g.place, 'told', g.told, 'wanted_by', g.wanted_by,
           'expected_on', g.expected_on, 'said', g.said, 'done_at', g.done_at, 'given_at', g.given_at, 'with', (SELECT jsonb_agg(o.name ORDER BY o.given_at) FROM work_given o WHERE o.instance_id = g.instance_id AND o.kind = g.kind AND o.ref = g.ref AND o.ended_at IS NULL AND o.id <> g.id)) ORDER BY g.given_at DESC), '[]')
    FROM work_given g WHERE my_given_work(g.user_id) AND work_still_open(g) $$;

-- The list an app on his phone already reads (0337), the same columns: now with the jobs from our other lists, and the word to him under each.
CREATE OR REPLACE FUNCTION public.my_assigned_work_orders()
 RETURNS TABLE(id uuid, instance_id uuid, tenancy_id uuid, rental_id uuid, title text, detail text, area text, priority text, status text, proof_required text, assigned_to_label text, created_at timestamptz, updated_at timestamptz, door_label text, unit_label text, address text, city text, state text, zip text)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT r.id, r.instance_id, r.tenancy_id, coalesce(r.rental_id, rt.id), r.title,
         nullif(concat_ws(E'\n', r.detail, (SELECT 'For you: ' || g.told FROM work_given g WHERE g.kind = 'request' AND g.ref = r.id::text AND g.user_id = auth.uid() AND g.ended_at IS NULL LIMIT 1)), ''),
         r.area, r.priority, r.status, r.proof_required, r.assigned_to_label, r.created_at, r.updated_at,
         coalesce(t.property_label, rt.display_name, rt.address), coalesce(t.unit_label, rt.unit), rt.address, rt.city, rt.state, rt.zip
    FROM tenant_maintenance_requests r
    LEFT JOIN rental_tenancies t ON t.id = r.tenancy_id
    LEFT JOIN rentals rt ON rt.id = r.rental_id OR (r.rental_id IS NULL AND rt.instance_id = r.instance_id AND rt.slug = t.rental_ref)
   WHERE auth.uid() IS NOT NULL AND ((r.assigned_to = auth.uid() AND NOT public.i_was_removed_from(r.instance_id, r.tenancy_id, r.rental_id)) OR public.user_on_crew(r.id, 'job'))
  UNION ALL
  SELECT g.id, g.instance_id, NULL, NULL, g.title, CASE WHEN g.told IS NOT NULL THEN 'For you: ' || g.told END, NULL, 'normal', 'scheduled', 'none', g.name, g.given_at, g.given_at, g.place, NULL, NULL, NULL, NULL, NULL
    FROM work_given g WHERE g.kind <> 'request' AND my_given_work(g.user_id) AND g.done_at IS NULL AND work_still_open(g)
   ORDER BY 12 DESC $$;

-- Whose phone rings, once for each piece of news: a worker for a job or a word, whoever runs the home for an answer. The lock screen never names a home.
CREATE OR REPLACE FUNCTION public.work_to_ring(p_key uuid) RETURNS TABLE(instance_id uuid, once text, side text, home_id uuid, user_ids uuid[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH news AS (
    SELECT g.instance_id, 'work:' || g.id || ':' || g.worker_news || ':' || extract(epoch FROM g.worker_news_at)::bigint AS once, g.worker_news AS side, g.user_id AS person, g.given_by AS by_whom
      FROM work_given g WHERE g.user_id IS NOT NULL AND g.worker_news_at > now() - interval '1 day' AND (p_key IS NULL OR g.id = p_key) AND work_still_open(g)
    UNION ALL
    SELECT g.instance_id, 'work:' || g.id || ':answer:' || extract(epoch FROM g.office_news_at)::bigint, 'jobanswer', m.user_id, g.user_id
      FROM work_given g JOIN instance_members m ON m.instance_id = g.instance_id AND m.role IN ('owner', 'admin')
     WHERE g.office_news_at > now() - interval '1 day' AND (p_key IS NULL OR g.id = p_key) AND g.ended_at IS NULL)
  SELECT n.instance_id, n.once, n.side, NULL::uuid, array_agg(DISTINCT n.person)
    FROM news n LEFT JOIN arrival_choices c ON c.user_id = n.person
   WHERE n.person IS DISTINCT FROM n.by_whom AND coalesce((c.rings ->> 'people')::boolean, true) AND NOT extract(dow FROM now() AT TIME ZONE 'America/Chicago')::int = ANY (coalesce(c.quiet_days, '{}'))
     AND NOT EXISTS (SELECT 1 FROM push_sends p WHERE p.instance_id = n.instance_id AND p.dedupe_key = n.once)
   GROUP BY 1, 2, 3 LIMIT 60 $$;
REVOKE ALL ON FUNCTION public.work_to_ring(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.work_to_ring(uuid) TO service_role;

-- When somebody first signs in, every open job given to their name is theirs; a manager who also does jobs the same as a 1099 worker.
CREATE OR REPLACE FUNCTION public.assign_named_jobs_to_worker(p_invite uuid) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE inv record; n int := 0;
BEGIN
  SELECT * INTO inv FROM property_access_invites WHERE id = p_invite;
  IF NOT FOUND OR inv.revoked OR inv.claimed_by IS NULL THEN RETURN 0; END IF;
  UPDATE tenant_maintenance_requests r SET assigned_to = inv.claimed_by
   WHERE r.instance_id = inv.instance_id AND r.assigned_to IS NULL AND r.status IN ('submitted', 'received', 'scheduled', 'in-progress')
     AND EXISTS (SELECT 1 FROM worker_named(ARRAY[r.instance_id], r.assigned_to_label) w WHERE w.user_id = inv.claimed_by);
  GET DIAGNOSTICS n = ROW_COUNT;
  UPDATE work_given g SET user_id = inv.claimed_by, worker_news = 'jobnew', worker_news_at = now()
   WHERE g.user_id IS NULL AND g.ended_at IS NULL AND EXISTS (SELECT 1 FROM worker_named(ARRAY[inv.instance_id], g.name) w WHERE w.user_id = inv.claimed_by)
     AND EXISTS (SELECT 1 FROM instance_members a JOIN instance_members b ON b.user_id = a.user_id WHERE a.instance_id = inv.instance_id AND b.instance_id = g.instance_id AND a.role IN ('owner', 'admin') AND b.role IN ('owner', 'admin'));
  RETURN n;
END $$;
CREATE OR REPLACE FUNCTION public.property_access_invites_claim_assigns() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.claimed_by IS NOT NULL AND NEW.claimed_by IS DISTINCT FROM OLD.claimed_by AND NOT NEW.revoked THEN PERFORM public.assign_named_jobs_to_worker(NEW.id); END IF;
  RETURN NULL;
END $$;

-- The day rent is due at a home. Nothing set is the 1st, as our lease says.
ALTER TABLE public.rental_tenancies ADD COLUMN IF NOT EXISTS rent_due_day smallint CHECK (rent_due_day BETWEEN 1 AND 31);
CREATE OR REPLACE FUNCTION public.set_rent_day(p_tenancy uuid, p_day int) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM rental_tenancies t WHERE t.id = p_tenancy AND (user_role_in_instance(t.instance_id) IN ('owner', 'admin') OR user_delegated_can(t.id, 'rent.confirm'))) THEN
    RAISE EXCEPTION 'only the owner or whoever confirms rent here sets the day' USING ERRCODE = 'insufficient_privilege'; END IF;
  UPDATE rental_tenancies SET rent_due_day = p_day, updated_at = now() WHERE id = p_tenancy;
END $$;

-- The one calendar (0483) reads the rest of what a home has with a day. Each table's own rules still answer who sees it. No amount and no name.
DO $do$
DECLARE src text := pg_get_functiondef('public.calendar_things(date, date, uuid)'::regprocedure); mark text := $m$    ['stay', $q$$m$; more text := $more$    ['who is on it', $q$SELECT 'work' kind, g.id, g.instance_id inst, g.name || ': ' || g.title title, coalesce(g.expected_on, g.wanted_by) AS day, g.place, CASE WHEN g.expected_on IS NULL THEN 'We asked for this day. No answer yet.' WHEN g.expected_on > g.wanted_by THEN 'More time was asked for.' ELSE 'The day they gave.' END note, g.done_at IS NOT NULL done FROM work_given g WHERE g.ended_at IS NULL AND coalesce(g.expected_on, g.wanted_by) BETWEEN $1 AND $2$q$],
    ['work that came in', $q$SELECT 'work' kind, w.id, w.instance_id inst, 'Came in: ' || w.title title, (w.created_at AT TIME ZONE 'America/Chicago')::date AS day, w.assigned_to_label note, w.status = 'resolved' done FROM tenant_maintenance_requests w WHERE w.status NOT IN ('declined', 'cancelled') AND w.created_at >= ($1::timestamp AT TIME ZONE 'America/Chicago') AND w.created_at < (($2 + 1)::timestamp AT TIME ZONE 'America/Chicago')$q$],
    ['rent', $q$SELECT 'rent' kind, t.id, t.instance_id inst, 'Rent due: ' || concat_ws(' ', nullif(t.property_label, ''), nullif(t.unit_label, '')) title, x.day, t.monthly_rent > 0 AND (SELECT coalesce(sum(r.amount), 0) FROM rent_records r WHERE r.tenancy_id = t.id AND r.status = 'confirmed' AND r.for_period = to_char(x.day, 'YYYY-MM')) >= t.monthly_rent done
      FROM rental_tenancies t CROSS JOIN LATERAL (SELECT least(m::date + coalesce(t.rent_due_day, 1) - 1, (m + interval '1 month')::date - 1) AS day FROM generate_series(date_trunc('month', $1::timestamp), $2::timestamp, interval '1 month') m) x
      WHERE t.status = 'active' AND t.tenant_from IS NOT NULL AND x.day BETWEEN $1 AND $2 AND x.day >= coalesce(t.lease_start, (t.tenant_from AT TIME ZONE 'America/Chicago')::date) AND (t.moving_out_on IS NULL OR x.day <= t.moving_out_on)$q$],
    ['rent promised', $q$SELECT 'rent' kind, r.id, r.instance_id inst, 'Rest of the rent promised' || coalesce(': ' || nullif(coalesce((SELECT concat_ws(' ', t.property_label, t.unit_label) FROM rental_tenancies t WHERE t.id = r.tenancy_id), (SELECT coalesce(h.display_name, h.address) FROM rentals h WHERE h.id = r.rental_id)), ''), '') title, r.rest_promised_on AS day FROM rent_records r WHERE r.status IN ('reported', 'confirmed') AND r.rest_promised_on BETWEEN $1 AND $2$q$],
    ['rent paid', $q$SELECT 'rent' kind, r.id, r.instance_id inst, 'Rent paid' || coalesce(': ' || nullif(coalesce((SELECT concat_ws(' ', t.property_label, t.unit_label) FROM rental_tenancies t WHERE t.id = r.tenancy_id), (SELECT coalesce(h.display_name, h.address) FROM rentals h WHERE h.id = r.rental_id)), ''), '') title, r.paid_on AS day, r.status = 'confirmed' done FROM rent_records r WHERE r.status IN ('reported', 'confirmed') AND r.paid_on BETWEEN $1 AND $2$q$],
    ['lease start', $q$SELECT 'lease' kind, id, instance_id inst, 'Lease starts' || coalesce(': ' || nullif(btrim(concat_ws(' ', property_label, unit_label)), ''), '') title, lease_start AS day FROM rental_tenancies WHERE status IN ('active', 'pending') AND lease_start BETWEEN $1 AND $2$q$],
    ['application', $q$SELECT 'application' kind, a.id, a.instance_id inst, 'Application came in' || coalesce(': ' || (SELECT coalesce(h.display_name, h.address) FROM rentals h WHERE h.id = a.rental_id), '') title, (a.created_at AT TIME ZONE 'America/Chicago')::date AS day, a.decided_at IS NOT NULL done FROM rental_applications a WHERE a.imported_from IS NULL AND a.created_at >= ($1::timestamp AT TIME ZONE 'America/Chicago') AND a.created_at < (($2 + 1)::timestamp AT TIME ZONE 'America/Chicago')$q$],
    ['application money', $q$SELECT 'application' kind, a.id, a.instance_id inst, 'Move-in money promised' || coalesce(': ' || (SELECT coalesce(h.display_name, h.address) FROM rentals h WHERE h.id = a.rental_id), '') title, a.money_on AS day, a.money_in_on IS NOT NULL done FROM rental_applications a WHERE a.money_on BETWEEN $1 AND $2$q$],
    ['warranty', $q$SELECT 'paper' kind, s.id, s.instance_id inst, 'Warranty ends: ' || coalesce(nullif(btrim(to_jsonb(s) ->> 'name'), ''), to_jsonb(s) ->> 'kind', 'a system') title, s.warranty_until AS day FROM property_systems s WHERE s.archived_at IS NULL AND s.warranty_until BETWEEN $1 AND $2$q$],
$more$;
BEGIN
  IF position('who is on it' IN src) = 0 THEN
    IF position(mark IN src) = 0 THEN RAISE EXCEPTION '0498: the calendar''s lists are not where 0483 put them'; END IF;
    EXECUTE replace(src, mark, more || mark);
  END IF;
END $do$;

REVOKE ALL ON FUNCTION public.give_work(uuid, text, text, jsonb, text, date, text, text), public.take_off_work(uuid), public.answer_work(uuid, date, text, boolean), public.agree_work_day(uuid), public.my_work(), public.set_rent_day(uuid, int), public.my_assigned_work_orders() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.give_work(uuid, text, text, jsonb, text, date, text, text), public.take_off_work(uuid), public.answer_work(uuid, date, text, boolean), public.agree_work_day(uuid), public.my_work(), public.set_rent_day(uuid, int), public.my_assigned_work_orders() TO authenticated, service_role;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();

-- The open jobs already given to a name: theirs now, from every list, and they are told.
UPDATE public.tenant_maintenance_requests SET assigned_to_label = assigned_to_label
 WHERE btrim(coalesce(assigned_to_label, '')) <> '' AND status IN ('submitted', 'received', 'scheduled', 'in-progress');
UPDATE public.work_order_crew SET part = part WHERE ended_at IS NULL AND part <> 'looking' AND EXISTS (SELECT 1 FROM tenant_maintenance_requests r WHERE r.id = request_id AND r.status IN ('submitted', 'received', 'scheduled', 'in-progress'));
SELECT public.put_on_work(b.instance_id, 'task', b.slug, w.user_id, w.name, NULL, concat_ws(': ', nullif(b.group_label, ''), b.title), (SELECT concat_ws(' ', coalesce(nullif(h.display_name, ''), h.address), h.unit) FROM rentals h WHERE h.id::text = substr(b.board_slug, 14) OR h.slug = substr(b.board_slug, 14) LIMIT 1), NULL, NULL)
  FROM public.board_tasks b CROSS JOIN LATERAL (SELECT array_agg(y.instance_id) AS ours FROM instance_members x JOIN instance_members y ON y.user_id = x.user_id AND y.role IN ('owner', 'admin') WHERE x.instance_id = b.instance_id AND x.role IN ('owner', 'admin')) o
  CROSS JOIN LATERAL public.worker_named(o.ours, b.owner) w WHERE b.board_slug LIKE 'airbnb-ready:%' AND b.status <> 'done' AND btrim(coalesce(b.owner, '')) <> '' AND b.slug IS NOT NULL;
NOTIFY pgrst, 'reload schema';
COMMIT;
