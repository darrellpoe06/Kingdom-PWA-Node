-- =============================================================================
-- 0382 -- rent can be paid here, every step is kept, and how a worker was paid is
--         said in its own word (DR-2321)
-- =============================================================================
-- Darrell, 2026-12-24: "cash app and other apps work however we want that to be
-- documented", "Can we process the different options through the app?!!!!!!",
-- "API... etc can we keep records of the process etc?!!!!"
--
--   1. online_rent: one row each time a tenant starts to pay here. It is NOT a
--      payment. Rent is written down (rent_records) only when the processor says
--      the money was paid, so a page somebody closed never reads as rent.
--   2. online_rent_steps: every step, as the processor said it: opened, paying,
--      paid, failed, refunded. Its own receipt number, amount, fee and how. Nobody
--      edits or deletes one; the same event twice is one row.
--   3. A practice (test) payment is kept as practice and never becomes rent.
--   4. rent_payee.pay_here: the owner's switch. Off until an owner turns it on.
--   5. Card and bank numbers never come here. They stay on the processor's page.
--   6. Worker pay: Cash App, Zelle, Venmo, PayPal and the rest, each by name, and
--      whether an app sent it as a business payment, which is what decides who
--      reports it.
-- Written only by functions the site's own server calls. IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
ALTER TABLE public.rent_payee ADD COLUMN IF NOT EXISTS pay_here boolean NOT NULL DEFAULT false;
CREATE TABLE IF NOT EXISTS public.online_rent (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id    uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  tenancy_id     uuid NOT NULL REFERENCES public.rental_tenancies(id) ON DELETE CASCADE,
  payer_user_id  uuid NOT NULL,
  amount_cents   integer NOT NULL CHECK (amount_cents BETWEEN 100 AND 2000000),
  for_period     text NOT NULL CHECK (for_period ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  rest_promised_on date,
  note           text CHECK (length(note) <= 500),
  practice       boolean NOT NULL DEFAULT true,
  rent_record_id uuid REFERENCES public.rent_records(id) ON DELETE SET NULL,
  opened_at      timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX IF NOT EXISTS online_rent_tenancy_idx ON public.online_rent(tenancy_id, opened_at DESC);
CREATE TABLE IF NOT EXISTS public.online_rent_steps (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  payment_id   uuid NOT NULL REFERENCES public.online_rent(id) ON DELETE CASCADE,
  instance_id  uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  step         text NOT NULL CHECK (step IN ('opened', 'could-not-open', 'paying', 'paid', 'paid-differs', 'failed', 'expired', 'refunded', 'disputed')),
  provider     text NOT NULL,
  provider_ref text,
  event_id     text UNIQUE,
  amount_cents integer,
  fee_cents    integer,
  how          text,
  said         text CHECK (length(said) <= 500),
  at           timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX IF NOT EXISTS online_rent_steps_payment_idx ON public.online_rent_steps(payment_id, id);
CREATE INDEX IF NOT EXISTS online_rent_steps_ref_idx ON public.online_rent_steps(provider, provider_ref);
REVOKE ALL ON public.online_rent, public.online_rent_steps FROM anon, authenticated;
GRANT SELECT ON public.online_rent, public.online_rent_steps TO authenticated;
ALTER TABLE public.online_rent ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.online_rent_steps ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS online_rent_read ON public.online_rent;
CREATE POLICY online_rent_read ON public.online_rent FOR SELECT TO authenticated
  USING (payer_user_id = auth.uid() OR coalesce(user_role_in_instance(instance_id), '') IN ('owner', 'admin', 'member') OR user_delegated_can(tenancy_id, 'rentroll.view'));
DROP POLICY IF EXISTS online_rent_steps_read ON public.online_rent_steps;
CREATE POLICY online_rent_steps_read ON public.online_rent_steps FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM online_rent o WHERE o.id = payment_id));

-- Is paying here open for this home? The house's own homes only: the processor's
-- account is the family's, and another landlord's rent never goes through it.
CREATE OR REPLACE FUNCTION public.rent_pay_here(p_tenancy uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM rental_tenancies t JOIN instances i ON i.id = t.instance_id JOIN rent_payee p ON p.instance_id = t.instance_id
                  WHERE t.id = p_tenancy AND t.status = 'active' AND i.slug = 'poe-properties' AND p.pay_here)
$$;

CREATE OR REPLACE FUNCTION public.open_online_rent(p_user uuid, p_tenancy uuid, p_amount_cents integer, p_period text, p_rest_on date, p_note text, p_provider text, p_practice boolean)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t record; made uuid;
BEGIN
  SELECT id, instance_id, property_label, unit_label INTO t FROM rental_tenancies WHERE id = p_tenancy AND tenant_user_id = p_user AND public.rent_pay_here(id);
  IF t.id IS NULL THEN RAISE EXCEPTION 'rent is not taken here for this home' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF (SELECT count(*) FROM online_rent WHERE payer_user_id = p_user AND opened_at > now() - interval '1 hour') >= 12 THEN RAISE EXCEPTION 'that was tried many times in an hour; try again later' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO online_rent (instance_id, tenancy_id, payer_user_id, amount_cents, for_period, rest_promised_on, note, practice)
  VALUES (t.instance_id, t.id, p_user, p_amount_cents, p_period, p_rest_on, nullif(left(btrim(coalesce(p_note, '')), 500), ''), coalesce(p_practice, true)) RETURNING id INTO made;
  INSERT INTO online_rent_steps (payment_id, instance_id, step, provider, amount_cents) VALUES (made, t.instance_id, 'opened', p_provider, p_amount_cents);
  RETURN jsonb_build_object('id', made, 'label', btrim(coalesce(t.property_label, 'Your home') || ' ' || coalesce(t.unit_label, '')));
END $$;

-- One step, as the processor said it. Found by our own number, or for a refund by theirs.
CREATE OR REPLACE FUNCTION public.online_rent_step(p_payment uuid, p_step text, p_provider text, p_ref text, p_event text, p_amount_cents integer, p_fee_cents integer, p_how text, p_said text, p_live boolean)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o online_rent; t record; step text := p_step; put bigint; due numeric; got numeric; rec uuid;
BEGIN
  SELECT * INTO o FROM online_rent WHERE id = coalesce(p_payment, (SELECT s.payment_id FROM online_rent_steps s WHERE s.provider = p_provider AND s.provider_ref = p_ref AND p_ref IS NOT NULL ORDER BY s.id LIMIT 1)) FOR UPDATE;
  IF o.id IS NULL THEN RETURN 'not-ours'; END IF;
  IF step = 'paid' AND p_amount_cents IS DISTINCT FROM o.amount_cents THEN step := 'paid-differs'; END IF;
  INSERT INTO online_rent_steps (payment_id, instance_id, step, provider, provider_ref, event_id, amount_cents, fee_cents, how, said)
  VALUES (o.id, o.instance_id, step, p_provider, p_ref, p_event, p_amount_cents, p_fee_cents, p_how, left(p_said, 500)) ON CONFLICT (event_id) DO NOTHING RETURNING id INTO put;
  IF put IS NULL THEN RETURN 'already-kept'; END IF;
  -- Rent only when it was really paid: the whole amount, real money, once.
  IF step = 'paid' AND p_live AND NOT o.practice AND o.rent_record_id IS NULL THEN
    SELECT monthly_rent, instance_id INTO t FROM rental_tenancies WHERE id = o.tenancy_id;
    SELECT coalesce(sum(amount), 0) INTO got FROM rent_records WHERE tenancy_id = o.tenancy_id AND for_period = o.for_period AND status IN ('reported', 'confirmed');
    due := greatest(coalesce(t.monthly_rent, 0) - got, 0);
    INSERT INTO rent_records (instance_id, tenancy_id, reported_by, reported_by_role, amount, for_period, method, memo, status, confirmed_at, paid_on, due_amount, remaining_after, rest_promised_on)
    VALUES (o.instance_id, o.tenancy_id, o.payer_user_id, 'tenant', o.amount_cents / 100.0, o.for_period, coalesce(nullif(p_how, ''), 'card'),
            concat_ws(' ', o.note, 'Paid in the app. Receipt ' || p_ref || '.'), 'confirmed', now(), (now() AT TIME ZONE 'America/Chicago')::date,
            nullif(due, 0), CASE WHEN due > 0 THEN greatest(due - o.amount_cents / 100.0, 0) END, CASE WHEN due > o.amount_cents / 100.0 THEN o.rest_promised_on END) RETURNING id INTO rec;
    UPDATE online_rent SET rent_record_id = rec WHERE id = o.id;
    RETURN 'rent-written';
  END IF;
  -- Money that went all the way back is not rent received. In the books already, a person corrects it there.
  IF step = 'refunded' AND p_amount_cents >= o.amount_cents AND o.rent_record_id IS NOT NULL THEN
    UPDATE rent_records SET status = 'void' WHERE id = o.rent_record_id AND posted_tx_id IS NULL;
  END IF;
  RETURN 'kept';
END $$;

CREATE OR REPLACE FUNCTION public.set_pay_here(p_instance uuid, p_on boolean) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF coalesce(user_role_in_instance(p_instance), '') NOT IN ('owner', 'admin') THEN RAISE EXCEPTION 'only the owner opens this' USING ERRCODE = 'insufficient_privilege'; END IF;
  INSERT INTO rent_payee (instance_id, pay_here) VALUES (p_instance, coalesce(p_on, false)) ON CONFLICT (instance_id) DO UPDATE SET pay_here = excluded.pay_here;
  RETURN coalesce(p_on, false);
END $$;
REVOKE ALL ON FUNCTION public.rent_pay_here(uuid), public.open_online_rent(uuid, uuid, integer, text, date, text, text, boolean), public.online_rent_step(uuid, text, text, text, text, integer, integer, text, text, boolean), public.set_pay_here(uuid, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rent_pay_here(uuid), public.set_pay_here(uuid, boolean) TO authenticated;
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    GRANT EXECUTE ON FUNCTION public.open_online_rent(uuid, uuid, integer, text, date, text, text, boolean), public.online_rent_step(uuid, text, text, text, text, integer, integer, text, text, boolean) TO service_role;
  END IF;
END $$;

-- 6. HOW A WORKER WAS PAID, by name.
ALTER TABLE public.work_order_crew ADD COLUMN IF NOT EXISTS paid_business boolean;
ALTER TABLE public.work_order_crew ADD COLUMN IF NOT EXISTS paid_ref text;
ALTER TABLE public.worker_payments ADD COLUMN IF NOT EXISTS business boolean;
ALTER TABLE public.worker_payments ADD COLUMN IF NOT EXISTS ref text;
ALTER TABLE public.work_order_crew DROP CONSTRAINT IF EXISTS work_order_crew_paid_how_check;
ALTER TABLE public.work_order_crew ADD CONSTRAINT work_order_crew_paid_how_check CHECK (paid_how IS NULL OR paid_how IN ('cash', 'check', 'money-order', 'bank', 'zelle', 'cashapp', 'venmo', 'paypal', 'applecash', 'card', 'app', 'other'));
ALTER TABLE public.worker_payments DROP CONSTRAINT IF EXISTS worker_payments_how_check;
ALTER TABLE public.worker_payments ADD CONSTRAINT worker_payments_how_check CHECK (how IN ('cash', 'check', 'money-order', 'bank', 'zelle', 'cashapp', 'venmo', 'paypal', 'applecash', 'card', 'app', 'other'));

-- Does that company report it, so that we do not? A card always; an app only when it went as a business payment.
CREATE OR REPLACE FUNCTION public.they_report_it(p_how text, p_business boolean) RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT coalesce(p_how, '') IN ('card', 'app') OR (coalesce(p_how, '') IN ('cashapp', 'venmo', 'paypal') AND coalesce(p_business, false))
$$;
DROP FUNCTION IF EXISTS public.worker_pay_lines(uuid);
CREATE OR REPLACE FUNCTION public.worker_pay_lines(p_instance uuid)
RETURNS TABLE (id uuid, worker text, user_id uuid, name text, amount numeric, paid_on date, how text, business boolean, ref text, theirs boolean, what_for text, job boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH said AS (
    SELECT DISTINCT ON (public.worker_key(NULL, i.display_name)) public.worker_key(NULL, i.display_name) AS named, i.claimed_by
      FROM property_access_invites i WHERE i.instance_id = p_instance AND i.claimed_by IS NOT NULL AND i.role_label IN ('field_worker', 'manager') AND btrim(coalesce(i.display_name, '')) <> ''
     ORDER BY public.worker_key(NULL, i.display_name), i.claimed_at DESC NULLS LAST
  ), paid AS (
    SELECT c.id, c.user_id, c.name, c.paid_amount AS amount, c.paid_on, c.paid_how AS how, c.paid_business AS business, c.paid_ref AS ref, r.title AS what_for, true AS job
      FROM work_order_crew c JOIN tenant_maintenance_requests r ON r.id = c.request_id WHERE c.instance_id = p_instance AND c.paid_amount IS NOT NULL
    UNION ALL
    SELECT w.id, w.user_id, w.name, w.amount, w.paid_on, w.how, w.business, w.ref, w.what_for, false FROM worker_payments w WHERE w.instance_id = p_instance AND w.removed_at IS NULL
  )
  SELECT p.id, public.worker_key(coalesce(p.user_id, s.claimed_by), p.name), coalesce(p.user_id, s.claimed_by), p.name, p.amount, p.paid_on, p.how, p.business, p.ref, public.they_report_it(p.how, p.business), p.what_for, p.job
    FROM paid p LEFT JOIN said s ON p.user_id IS NULL AND s.named = public.worker_key(NULL, p.name)
$$;
REVOKE ALL ON FUNCTION public.worker_pay_lines(uuid) FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION public.worker_year(p_instance uuid, p_year integer)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN coalesce(user_role_in_instance(p_instance), '') NOT IN ('owner', 'admin') THEN NULL ELSE coalesce((
    SELECT jsonb_agg(to_jsonb(w) ORDER BY w.counted DESC, w.name) FROM (
      SELECT l.worker, max(l.name) AS name, bool_or(l.user_id IS NOT NULL) AS signs_in,
             coalesce(sum(l.amount) FILTER (WHERE NOT l.theirs), 0) AS counted, coalesce(sum(l.amount) FILTER (WHERE l.theirs), 0) AS not_counted,
             count(*) FILTER (WHERE l.how IS NULL OR (l.how IN ('cashapp', 'venmo', 'paypal') AND l.business IS NULL)) AS how_unknown,
             jsonb_agg(jsonb_build_object('id', l.id, 'amount', l.amount, 'on', l.paid_on, 'how', l.how, 'business', l.business, 'ref', l.ref, 'for', l.what_for, 'job', l.job) ORDER BY l.paid_on, l.id) AS lines,
             (SELECT t.w9_on FROM worker_tax t WHERE t.instance_id = p_instance AND t.worker = l.worker) AS w9_on,
             coalesce((SELECT t.corporation FROM worker_tax t WHERE t.instance_id = p_instance AND t.worker = l.worker), false) AS corporation,
             (SELECT t.form_given->>(p_year::text) FROM worker_tax t WHERE t.instance_id = p_instance AND t.worker = l.worker) AS form_given
        FROM worker_pay_lines(p_instance) l WHERE extract(year FROM l.paid_on) = p_year GROUP BY l.worker) w), '[]'::jsonb) END
$$;
CREATE OR REPLACE FUNCTION public.my_pay_year(p_year integer)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('payer', q.payer, 'counted', q.counted, 'not_counted', q.not_counted, 'lines', q.lines, 'w9', q.w9, 'corporation', q.corporation, 'form_given', q.given)), '[]'::jsonb) FROM (
    SELECT i.display_name AS payer, coalesce(sum(l.amount) FILTER (WHERE NOT l.theirs), 0) AS counted, coalesce(sum(l.amount) FILTER (WHERE l.theirs), 0) AS not_counted,
           jsonb_agg(jsonb_build_object('amount', l.amount, 'on', l.paid_on, 'how', l.how, 'ref', l.ref, 'for', l.what_for) ORDER BY l.paid_on) AS lines,
           (SELECT t.w9_on IS NOT NULL FROM worker_tax t WHERE t.instance_id = i.id AND t.worker = auth.uid()::text) AS w9,
           (SELECT t.corporation FROM worker_tax t WHERE t.instance_id = i.id AND t.worker = auth.uid()::text) AS corporation,
           (SELECT t.form_given->>(p_year::text) FROM worker_tax t WHERE t.instance_id = i.id AND t.worker = auth.uid()::text) AS given
      FROM instances i CROSS JOIN LATERAL worker_pay_lines(i.id) l
     WHERE auth.uid() IS NOT NULL AND l.user_id = auth.uid() AND extract(year FROM l.paid_on) = p_year
       AND i.id IN (SELECT c.instance_id FROM work_order_crew c WHERE c.user_id = auth.uid() UNION SELECT w.instance_id FROM worker_payments w WHERE w.user_id = auth.uid()
                    UNION SELECT v.instance_id FROM property_access_invites v WHERE v.claimed_by = auth.uid())
     GROUP BY i.id, i.display_name) q
$$;
-- How it was sent, whether it went as a business payment, and its number.
CREATE OR REPLACE FUNCTION public.say_how_paid(p_id uuid, p_how text, p_business boolean DEFAULT NULL, p_ref text DEFAULT NULL)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE said text := nullif(left(btrim(coalesce(p_ref, '')), 120), '');
BEGIN
  UPDATE worker_payments SET how = p_how, business = p_business, ref = coalesce(said, ref) WHERE id = p_id AND user_role_in_instance(instance_id) IN ('owner', 'admin');
  IF FOUND THEN RETURN true; END IF;
  UPDATE work_order_crew SET paid_how = p_how, paid_business = p_business, paid_ref = coalesce(said, paid_ref) WHERE id = p_id AND paid_amount IS NOT NULL AND user_role_in_instance(instance_id) IN ('owner', 'admin', 'member');
  RETURN FOUND;
END $$;
REVOKE ALL ON FUNCTION public.say_how_paid(uuid, text, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.say_how_paid(uuid, text, boolean, text) TO authenticated;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
COMMIT;
