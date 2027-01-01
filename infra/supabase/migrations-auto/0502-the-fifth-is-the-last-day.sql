-- 0502: rent is due on the 1st, the 5th is the last day with no late fee, and the fee is its own line (DR-2662).
--   Darrell, 2027-01-01: "The latest day anyone can pay rent is on the 5th. After that, there's a late fee. Late fee is 10% of the rent,
--   and that's also something that should be obviously itemized and broken down."
--   The tenant is shown the fee only where somebody has said that tenant's own lease carries it. Urbana holds a late fee to 5% of the
--   month's rent unless the landlord proves it costs more (City Code ch. 12.5), so a home there begins at 5.
--   And, 15:43: "they are to make tenants not want to miss the date to pay": so what waiting would cost is said before the day (if_late).
ALTER TABLE public.rental_tenancies ADD COLUMN IF NOT EXISTS last_day_to_pay smallint CHECK (last_day_to_pay BETWEEN 1 AND 28);
ALTER TABLE public.rental_tenancies ADD COLUMN IF NOT EXISTS late_fee_percent numeric CHECK (late_fee_percent BETWEEN 0 AND 10);
ALTER TABLE public.rental_tenancies ADD COLUMN IF NOT EXISTS late_fee_in_lease_at timestamptz;
CREATE TABLE IF NOT EXISTS public.rent_late_fees_forgiven (
  tenancy_id  uuid NOT NULL REFERENCES public.rental_tenancies(id) ON DELETE CASCADE,
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  for_period  text NOT NULL CHECK (for_period ~ '^\d{4}-\d{2}$'),
  by_user     uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  at          timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenancy_id, for_period)
);
CREATE INDEX IF NOT EXISTS rent_late_fees_forgiven_instance ON public.rent_late_fees_forgiven (instance_id);
ALTER TABLE public.rent_late_fees_forgiven ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.rent_late_fees_forgiven FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.runs_rent_here(p_tenancy uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM rental_tenancies t WHERE t.id = p_tenancy AND (user_role_in_instance(t.instance_id) IN ('owner', 'admin') OR user_delegated_can(t.id, 'rent.confirm'))) $$;
/* The most a late fee may be where the home stands, as a share of the month's rent. */
CREATE OR REPLACE FUNCTION public.late_fee_most(p_tenancy uuid) RETURNS numeric LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN EXISTS (SELECT 1 FROM rental_tenancies t JOIN rentals r ON r.instance_id = t.instance_id AND r.slug = t.rental_ref WHERE t.id = p_tenancy AND (r.city ILIKE 'urbana%' OR r.address ILIKE '%, urbana%')) THEN 5 ELSE 10 END::numeric $$;
CREATE OR REPLACE FUNCTION public.last_rent_day(t public.rental_tenancies) RETURNS integer LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT greatest(coalesce(t.last_day_to_pay, 5), coalesce(t.rent_due_day, 1))::integer $$;

-- One month's rent, line by line. One place works it out, for us and for the tenant. The fee rule begins with January 2027.
CREATE OR REPLACE FUNCTION public.rent_bill(p_tenancy uuid, p_period text, p_today date DEFAULT (now() AT TIME ZONE 'America/Chicago')::date) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE t rental_tenancies; ours boolean; starts date; ends date; due_on date; last_on date; paid numeric; in_time numeric; pct numeric; most numeric; fee numeric := 0; forgiven boolean; late boolean; shown boolean;
BEGIN
  SELECT * INTO t FROM rental_tenancies WHERE id = p_tenancy;
  ours := coalesce(user_role_in_instance(t.instance_id) IN ('owner', 'admin'), false) OR coalesce(user_delegated_can(t.id, 'rentroll.view'), false);
  IF t.id IS NULL OR NOT (ours OR coalesce(t.tenant_user_id = auth.uid(), false)) THEN RAISE EXCEPTION 'that rent is not yours to read' USING ERRCODE = 'insufficient_privilege'; END IF;
  starts := to_date(p_period || '-01', 'YYYY-MM-DD'); ends := (starts + interval '1 month')::date - 1;
  due_on := least(starts + coalesce(t.rent_due_day, 1) - 1, ends); last_on := least(starts + last_rent_day(t) - 1, ends);
  SELECT coalesce(sum(r.amount), 0), coalesce(sum(r.amount) FILTER (WHERE coalesce(r.paid_on, (r.reported_at AT TIME ZONE 'America/Chicago')::date) <= last_on), 0) INTO paid, in_time
    FROM rent_records r WHERE r.tenancy_id = t.id AND r.for_period = p_period AND r.status IN ('reported', 'confirmed');
  most := late_fee_most(t.id); pct := least(coalesce(t.late_fee_percent, 10), most);
  late := t.monthly_rent > 0 AND p_today > last_on AND in_time < t.monthly_rent AND starts >= DATE '2027-01-01'
    AND last_on >= coalesce(t.lease_start, (t.tenant_from AT TIME ZONE 'America/Chicago')::date, last_on) AND (t.moving_out_on IS NULL OR due_on <= t.moving_out_on);
  forgiven := EXISTS (SELECT 1 FROM rent_late_fees_forgiven f WHERE f.tenancy_id = t.id AND f.for_period = p_period);
  shown := t.late_fee_in_lease_at IS NOT NULL AND starts >= date_trunc('month', t.late_fee_in_lease_at AT TIME ZONE 'America/Chicago')::date;
  IF late AND NOT forgiven AND (ours OR shown) THEN fee := round(t.monthly_rent * pct / 100, 2); END IF;
  RETURN jsonb_build_object('period', p_period, 'rent', t.monthly_rent, 'due_on', due_on, 'last_on', last_on, 'paid', paid, 'late', late, 'percent', pct, 'fee', fee,
      'total', t.monthly_rent + CASE WHEN shown THEN fee ELSE 0 END, 'left', greatest(0, t.monthly_rent + CASE WHEN shown THEN fee ELSE 0 END - paid), 'in_lease', t.late_fee_in_lease_at IS NOT NULL,
      'if_late', CASE WHEN (ours OR shown) AND starts >= DATE '2027-01-01' THEN round(t.monthly_rent * pct / 100, 2) ELSE 0 END)
    || CASE WHEN ours THEN jsonb_build_object('forgiven', forgiven, 'most', most, 'mine', runs_rent_here(t.id)) ELSE jsonb_build_object('forgiven', forgiven AND shown) END;
END $$;

CREATE OR REPLACE FUNCTION public.set_late_fee(p_tenancy uuid, p_last_day int, p_percent numeric, p_in_lease boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT runs_rent_here(p_tenancy) THEN RAISE EXCEPTION 'only the owner or whoever confirms rent here sets the late fee' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_percent > late_fee_most(p_tenancy) THEN RAISE EXCEPTION 'Urbana holds a late fee to 5%% of the rent unless you can prove it costs you more' USING ERRCODE = 'check_violation'; END IF;
  UPDATE rental_tenancies SET last_day_to_pay = p_last_day, late_fee_percent = p_percent, updated_at = now(),
    late_fee_in_lease_at = CASE WHEN p_in_lease THEN coalesce(late_fee_in_lease_at, now()) END WHERE id = p_tenancy;
END $$;
/* Every home with somebody in it, at once: "their lease says this". How many were turned on. */
CREATE OR REPLACE FUNCTION public.late_fee_in_every_lease(p_instance uuid) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n integer;
BEGIN
  IF coalesce(user_role_in_instance(p_instance) NOT IN ('owner', 'admin'), true) THEN RAISE EXCEPTION 'only the owner says so for every home' USING ERRCODE = 'insufficient_privilege'; END IF;
  UPDATE rental_tenancies SET late_fee_in_lease_at = now(), updated_at = now() WHERE instance_id = p_instance AND status = 'active' AND tenant_from IS NOT NULL AND late_fee_in_lease_at IS NULL;
  GET DIAGNOSTICS n = ROW_COUNT; RETURN n;
END $$;
CREATE OR REPLACE FUNCTION public.forgive_late_fee(p_tenancy uuid, p_period text, p_yes boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT runs_rent_here(p_tenancy) THEN RAISE EXCEPTION 'only the owner or whoever confirms rent here forgives a fee' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_yes THEN INSERT INTO rent_late_fees_forgiven (tenancy_id, instance_id, for_period, by_user) SELECT id, instance_id, p_period, auth.uid() FROM rental_tenancies WHERE id = p_tenancy ON CONFLICT DO NOTHING;
  ELSE DELETE FROM rent_late_fees_forgiven WHERE tenancy_id = p_tenancy AND for_period = p_period; END IF;
END $$;

-- The 5th is on the calendar for every home whose rent is not all in. No amount and no name, as 0498 put it.
DO $do$
DECLARE src text := pg_get_functiondef('public.calendar_things(date, date, uuid)'::regprocedure); mark text := $m$    ['stay', $q$$m$; more text := $more$    ['last day for rent', $q$SELECT 'rent' kind, t.id, t.instance_id inst, CASE WHEN x.day < (now() AT TIME ZONE 'America/Chicago')::date THEN 'Rent is late: ' ELSE 'Last day for rent before the late fee: ' END || concat_ws(' ', nullif(t.property_label, ''), nullif(t.unit_label, '')) title, x.day
      FROM rental_tenancies t CROSS JOIN LATERAL (SELECT least(m::date + greatest(coalesce(t.last_day_to_pay, 5), coalesce(t.rent_due_day, 1)) - 1, (m + interval '1 month')::date - 1) AS day FROM generate_series(date_trunc('month', $1::timestamp), $2::timestamp, interval '1 month') m) x
      WHERE t.status = 'active' AND t.tenant_from IS NOT NULL AND t.monthly_rent > 0 AND x.day BETWEEN $1 AND $2 AND x.day >= DATE '2027-01-01' AND x.day >= coalesce(t.lease_start, (t.tenant_from AT TIME ZONE 'America/Chicago')::date) AND (t.moving_out_on IS NULL OR x.day <= t.moving_out_on)
        AND (SELECT coalesce(sum(r.amount), 0) FROM rent_records r WHERE r.tenancy_id = t.id AND r.status IN ('reported', 'confirmed') AND r.for_period = to_char(x.day, 'YYYY-MM')) < t.monthly_rent$q$],
$more$;
BEGIN
  IF position('last day for rent' IN src) = 0 THEN
    IF position(mark IN src) = 0 THEN RAISE EXCEPTION '0502: the calendar''s lists are not where 0483 put them'; END IF;
    EXECUTE replace(src, mark, more || mark);
  END IF;
END $do$;

REVOKE ALL ON FUNCTION public.runs_rent_here(uuid), public.late_fee_most(uuid), public.last_rent_day(public.rental_tenancies), public.rent_bill(uuid, text, date), public.set_late_fee(uuid, int, numeric, boolean), public.late_fee_in_every_lease(uuid), public.forgive_late_fee(uuid, text, boolean) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.runs_rent_here(uuid), public.late_fee_most(uuid), public.last_rent_day(public.rental_tenancies) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.rent_bill(uuid, text, date), public.set_late_fee(uuid, int, numeric, boolean), public.late_fee_in_every_lease(uuid), public.forgive_late_fee(uuid, text, boolean) TO authenticated, service_role;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
