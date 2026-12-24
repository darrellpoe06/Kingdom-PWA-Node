-- =============================================================================
-- 0378 -- what each worker was paid this year, for their taxes and ours (DR-2317)
-- =============================================================================
-- Darrell, 2026-12-24: "once our 1099 workers go past a certain amount of money...
-- we want it to automatically give them what they're going to need for the end of
-- the year taxes, and the same for us... do the things that are proper."
--
-- 0372 keeps what was paid for a job. The year's total stood only in Money, by
-- matching names, and the worker never saw it.
--
--   1. worker_payments: a payment that was not for one job.
--   2. How each payment was made. A card, or a business payment app, is reported by
--      that company (Form 1099-K) and is not counted again (IRS instructions).
--   3. worker_tax: is the signed W-9 in hand, is it a corporation, was the year's
--      form handed over. NEVER a Social Security or tax number: no column holds one.
--   4. Pay that was not for a job takes the same road to the books as a job's (0372).
--   5. worker_year() for the family; my_pay_year() for the worker, their own alone.
-- The limit for each year is the app's own table (worker-classification.js), with
-- its source; nothing here states tax law. IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
ALTER TABLE public.work_order_crew ADD COLUMN IF NOT EXISTS paid_how text;
ALTER TABLE public.work_order_crew DROP CONSTRAINT IF EXISTS work_order_crew_paid_how_check;
ALTER TABLE public.work_order_crew ADD CONSTRAINT work_order_crew_paid_how_check CHECK (paid_how IS NULL OR paid_how IN ('cash', 'check', 'bank', 'card', 'app'));

CREATE OR REPLACE FUNCTION public.worker_key(p_user uuid, p_name text) RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT coalesce(p_user::text, 'n:' || btrim(regexp_replace(lower(coalesce(p_name, '')), '[^a-z0-9]+', ' ', 'g')))
$$;

CREATE TABLE IF NOT EXISTS public.worker_payments (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  user_id     uuid,
  name        text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 120),
  amount      numeric(10,2) NOT NULL CHECK (amount > 0),
  paid_on     date NOT NULL,
  how         text NOT NULL CHECK (how IN ('cash', 'check', 'bank', 'card', 'app')),
  what_for    text NOT NULL DEFAULT '' CHECK (length(what_for) <= 300),
  written_by  uuid,
  written_at  timestamptz NOT NULL DEFAULT now(),
  paid_tx_id  text,
  removed_at  timestamptz
);
CREATE INDEX IF NOT EXISTS worker_payments_instance_idx ON public.worker_payments(instance_id, paid_on);
CREATE TABLE IF NOT EXISTS public.worker_tax (
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  worker      text NOT NULL,
  w9_on       date,
  corporation boolean NOT NULL DEFAULT false,
  form_given  jsonb NOT NULL DEFAULT '{}',   -- {"2026": "2027-01-15"}
  set_by      uuid,
  set_at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (instance_id, worker)
);
REVOKE ALL ON public.worker_payments, public.worker_tax FROM anon, authenticated;
ALTER TABLE public.worker_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worker_tax ENABLE ROW LEVEL SECURITY;

-- Every payment to anyone who worked, from both places, once.
CREATE OR REPLACE FUNCTION public.worker_pay_lines(p_instance uuid)
RETURNS TABLE (id uuid, worker text, user_id uuid, name text, amount numeric, paid_on date, how text, what_for text, job boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH said AS ( -- one person, by account, or by the same name once their account is known
    SELECT DISTINCT ON (public.worker_key(NULL, i.display_name)) public.worker_key(NULL, i.display_name) AS named, i.claimed_by
      FROM property_access_invites i WHERE i.instance_id = p_instance AND i.claimed_by IS NOT NULL AND i.role_label IN ('field_worker', 'manager') AND btrim(coalesce(i.display_name, '')) <> ''
     ORDER BY public.worker_key(NULL, i.display_name), i.claimed_at DESC NULLS LAST
  ), paid AS (
    SELECT c.id, c.user_id, c.name, c.paid_amount AS amount, c.paid_on, c.paid_how AS how, r.title AS what_for, true AS job
      FROM work_order_crew c JOIN tenant_maintenance_requests r ON r.id = c.request_id WHERE c.instance_id = p_instance AND c.paid_amount IS NOT NULL
    UNION ALL
    SELECT w.id, w.user_id, w.name, w.amount, w.paid_on, w.how, w.what_for, false FROM worker_payments w WHERE w.instance_id = p_instance AND w.removed_at IS NULL
  )
  SELECT p.id, public.worker_key(coalesce(p.user_id, s.claimed_by), p.name), coalesce(p.user_id, s.claimed_by), p.name, p.amount, p.paid_on, p.how, p.what_for, p.job
    FROM paid p LEFT JOIN said s ON p.user_id IS NULL AND s.named = public.worker_key(NULL, p.name)
$$;
REVOKE ALL ON FUNCTION public.worker_pay_lines(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.worker_year(p_instance uuid, p_year integer)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN coalesce(user_role_in_instance(p_instance), '') NOT IN ('owner', 'admin') THEN NULL ELSE coalesce((
    SELECT jsonb_agg(to_jsonb(w) ORDER BY w.counted DESC, w.name) FROM (
      SELECT l.worker, max(l.name) AS name, bool_or(l.user_id IS NOT NULL) AS signs_in,
             coalesce(sum(l.amount) FILTER (WHERE coalesce(l.how, '') NOT IN ('card', 'app')), 0) AS counted,
             coalesce(sum(l.amount) FILTER (WHERE l.how IN ('card', 'app')), 0) AS not_counted,
             count(*) FILTER (WHERE l.how IS NULL) AS how_unknown,
             jsonb_agg(jsonb_build_object('id', l.id, 'amount', l.amount, 'on', l.paid_on, 'how', l.how, 'for', l.what_for, 'job', l.job) ORDER BY l.paid_on, l.id) AS lines,
             (SELECT t.w9_on FROM worker_tax t WHERE t.instance_id = p_instance AND t.worker = l.worker) AS w9_on,
             coalesce((SELECT t.corporation FROM worker_tax t WHERE t.instance_id = p_instance AND t.worker = l.worker), false) AS corporation,
             (SELECT t.form_given->>(p_year::text) FROM worker_tax t WHERE t.instance_id = p_instance AND t.worker = l.worker) AS form_given
        FROM worker_pay_lines(p_instance) l WHERE extract(year FROM l.paid_on) = p_year GROUP BY l.worker) w), '[]'::jsonb) END
$$;

-- A worker reads their own pay, from everyone who paid them here. No one else's.
CREATE OR REPLACE FUNCTION public.my_pay_year(p_year integer)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('payer', q.payer, 'counted', q.counted, 'not_counted', q.not_counted, 'lines', q.lines, 'w9', q.w9, 'corporation', q.corporation, 'form_given', q.given)), '[]'::jsonb) FROM (
    SELECT i.display_name AS payer,
           coalesce(sum(l.amount) FILTER (WHERE coalesce(l.how, '') NOT IN ('card', 'app')), 0) AS counted,
           coalesce(sum(l.amount) FILTER (WHERE l.how IN ('card', 'app')), 0) AS not_counted,
           jsonb_agg(jsonb_build_object('amount', l.amount, 'on', l.paid_on, 'how', l.how, 'for', l.what_for) ORDER BY l.paid_on) AS lines,
           (SELECT t.w9_on IS NOT NULL FROM worker_tax t WHERE t.instance_id = i.id AND t.worker = auth.uid()::text) AS w9,
           (SELECT t.corporation FROM worker_tax t WHERE t.instance_id = i.id AND t.worker = auth.uid()::text) AS corporation,
           (SELECT t.form_given->>(p_year::text) FROM worker_tax t WHERE t.instance_id = i.id AND t.worker = auth.uid()::text) AS given
      FROM instances i CROSS JOIN LATERAL worker_pay_lines(i.id) l
     WHERE auth.uid() IS NOT NULL AND l.user_id = auth.uid() AND extract(year FROM l.paid_on) = p_year
       AND i.id IN (SELECT c.instance_id FROM work_order_crew c WHERE c.user_id = auth.uid() UNION SELECT w.instance_id FROM worker_payments w WHERE w.user_id = auth.uid()
                    UNION SELECT v.instance_id FROM property_access_invites v WHERE v.claimed_by = auth.uid())
     GROUP BY i.id, i.display_name) q
$$;

CREATE OR REPLACE FUNCTION public.write_worker_payment(p_instance uuid, p_worker text, p_name text, p_amount numeric, p_on date, p_how text, p_for text DEFAULT '')
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE made uuid; who uuid;
BEGIN
  IF coalesce(user_role_in_instance(p_instance), '') NOT IN ('owner', 'admin') THEN RAISE EXCEPTION 'only the owner writes down pay' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_on IS NULL OR p_on > current_date + 1 THEN RAISE EXCEPTION 'pay is written down for a day that has come' USING ERRCODE = 'check_violation'; END IF;
  SELECT i.claimed_by INTO who FROM property_access_invites i WHERE i.instance_id = p_instance AND i.claimed_by::text = p_worker LIMIT 1;
  INSERT INTO worker_payments (instance_id, user_id, name, amount, paid_on, how, what_for, written_by) VALUES (p_instance, who, btrim(p_name), p_amount, p_on, p_how, coalesce(p_for, ''), auth.uid()) RETURNING id INTO made;
  RETURN made;
END $$;

-- How a payment was made, or that a payment not for a job was a mistake.
CREATE OR REPLACE FUNCTION public.correct_worker_payment(p_id uuid, p_how text, p_remove boolean DEFAULT false)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF coalesce(p_remove, false) THEN
    IF EXISTS (SELECT 1 FROM worker_payments w WHERE w.id = p_id AND w.paid_tx_id IS NOT NULL AND user_role_in_instance(w.instance_id) IN ('owner', 'admin')) THEN RAISE EXCEPTION 'this is in the books already: correct it there first' USING ERRCODE = 'check_violation'; END IF;
    UPDATE worker_payments SET removed_at = now() WHERE id = p_id AND removed_at IS NULL AND user_role_in_instance(instance_id) IN ('owner', 'admin');
    RETURN FOUND;
  END IF;
  UPDATE worker_payments SET how = p_how WHERE id = p_id AND user_role_in_instance(instance_id) IN ('owner', 'admin');
  IF FOUND THEN RETURN true; END IF;
  UPDATE work_order_crew SET paid_how = p_how WHERE id = p_id AND paid_amount IS NOT NULL AND user_role_in_instance(instance_id) IN ('owner', 'admin', 'member');
  RETURN FOUND;
END $$;

CREATE OR REPLACE FUNCTION public.set_worker_tax(p_instance uuid, p_worker text, p_w9_on date, p_corporation boolean, p_year integer DEFAULT NULL, p_given date DEFAULT NULL)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF coalesce(user_role_in_instance(p_instance), '') NOT IN ('owner', 'admin') THEN RAISE EXCEPTION 'only the owner keeps the tax record' USING ERRCODE = 'insufficient_privilege'; END IF;
  INSERT INTO worker_tax AS t (instance_id, worker, w9_on, corporation, form_given, set_by)
  VALUES (p_instance, p_worker, p_w9_on, coalesce(p_corporation, false), CASE WHEN p_year IS NULL OR p_given IS NULL THEN '{}'::jsonb ELSE jsonb_build_object(p_year::text, p_given) END, auth.uid())
  ON CONFLICT (instance_id, worker) DO UPDATE SET w9_on = excluded.w9_on, corporation = excluded.corporation, set_by = excluded.set_by, set_at = now(),
    form_given = CASE WHEN p_year IS NULL THEN t.form_given WHEN p_given IS NULL THEN t.form_given - p_year::text ELSE t.form_given || excluded.form_given END;
  RETURN true;
END $$;
-- 0372's two, with this pay in them.
CREATE OR REPLACE FUNCTION public.unposted_job_pay()
RETURNS TABLE (id uuid, name text, paid_amount numeric, paid_on date, title text, rental_id uuid) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT q.* FROM (
    SELECT c.id, c.name, c.paid_amount, c.paid_on, r.title, public.home_of_request(c.request_id) AS rental_id
      FROM work_order_crew c JOIN tenant_maintenance_requests r ON r.id = c.request_id
     WHERE c.paid_amount IS NOT NULL AND c.paid_tx_id IS NULL AND user_role_in_instance(c.instance_id) IN ('owner', 'admin', 'member')
    UNION ALL
    SELECT w.id, w.name, w.amount, w.paid_on, coalesce(nullif(btrim(w.what_for), ''), 'Work'), NULL::uuid
      FROM worker_payments w WHERE w.paid_tx_id IS NULL AND w.removed_at IS NULL AND user_role_in_instance(w.instance_id) IN ('owner', 'admin')) q
   ORDER BY q.paid_on, q.id
$$;
CREATE OR REPLACE FUNCTION public.job_pay_posted(p_crew uuid, p_tx text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF length(btrim(coalesce(p_tx, ''))) = 0 THEN RETURN false; END IF;
  UPDATE work_order_crew c SET paid_tx_id = left(p_tx, 120)
   WHERE c.id = p_crew AND c.paid_amount IS NOT NULL AND c.paid_tx_id IS NULL AND user_role_in_instance(c.instance_id) IN ('owner', 'admin', 'member');
  IF FOUND THEN RETURN true; END IF;
  UPDATE worker_payments w SET paid_tx_id = left(p_tx, 120)
   WHERE w.id = p_crew AND w.paid_tx_id IS NULL AND w.removed_at IS NULL AND user_role_in_instance(w.instance_id) IN ('owner', 'admin');
  RETURN FOUND;
END $$;
REVOKE ALL ON FUNCTION public.unposted_job_pay(), public.job_pay_posted(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.unposted_job_pay(), public.job_pay_posted(uuid, text) TO authenticated;
REVOKE ALL ON FUNCTION public.worker_year(uuid, integer), public.my_pay_year(integer), public.write_worker_payment(uuid, text, text, numeric, date, text, text), public.correct_worker_payment(uuid, text, boolean), public.set_worker_tax(uuid, text, date, boolean, integer, date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.worker_year(uuid, integer), public.my_pay_year(integer), public.write_worker_payment(uuid, text, text, numeric, date, text, text), public.correct_worker_payment(uuid, text, boolean), public.set_worker_tax(uuid, text, date, boolean, integer, date) TO authenticated;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
COMMIT;
