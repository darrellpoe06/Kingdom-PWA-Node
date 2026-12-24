-- =============================================================================
-- 0372 -- what we paid for a job reaches the books (DR-2303, handoff 2)
-- =============================================================================
-- Darrell 2026-12-24: "Integration gaps... Fix that!" MEASURED: rent posts itself
-- to the books (DR-1211), and what a job cost had no place at all, so no home
-- knew its repairs, and the 1099 total only knew what somebody typed.
--
-- The person who did the job already has a row on it (work_order_crew), with the
-- name the 1099 total looks for, read only by whoever runs the job. So the pay
-- goes on that row, never on the job, which a tenant can read. The family writes
-- it. Once it is in the books it does not change here. IDEMPOTENT.
-- =============================================================================
ALTER TABLE public.work_order_crew ADD COLUMN IF NOT EXISTS paid_amount numeric(10,2) CHECK (paid_amount IS NULL OR (paid_amount > 0 AND paid_amount < 1000000));
ALTER TABLE public.work_order_crew ADD COLUMN IF NOT EXISTS paid_on date;
ALTER TABLE public.work_order_crew ADD COLUMN IF NOT EXISTS paid_tx_id text;

CREATE OR REPLACE FUNCTION public.pay_job_crew(p_crew uuid, p_amount numeric, p_on date)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE one record;
BEGIN
  SELECT * INTO one FROM work_order_crew WHERE id = p_crew;
  IF one.id IS NULL OR coalesce(user_role_in_instance(one.instance_id), '') NOT IN ('owner', 'admin', 'member') THEN RAISE EXCEPTION 'only the family records what was paid' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF one.paid_tx_id IS NOT NULL THEN RAISE EXCEPTION 'this is in the books already: correct it there' USING ERRCODE = 'check_violation'; END IF;
  UPDATE work_order_crew SET paid_amount = p_amount, paid_on = CASE WHEN p_amount IS NULL THEN NULL ELSE coalesce(p_on, current_date) END WHERE id = p_crew RETURNING * INTO one;
  RETURN to_jsonb(one);
END $$;
REVOKE ALL ON FUNCTION public.pay_job_crew(uuid, numeric, date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pay_job_crew(uuid, numeric, date) TO authenticated;

/* What the books have not taken yet, for the family alone: who, how much, when, for what, at which home. */
CREATE OR REPLACE FUNCTION public.unposted_job_pay()
RETURNS TABLE (id uuid, name text, paid_amount numeric, paid_on date, title text, rental_id uuid) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT c.id, c.name, c.paid_amount, c.paid_on, r.title, public.home_of_request(c.request_id)
    FROM work_order_crew c JOIN tenant_maintenance_requests r ON r.id = c.request_id
   WHERE c.paid_amount IS NOT NULL AND c.paid_tx_id IS NULL AND user_role_in_instance(c.instance_id) IN ('owner', 'admin', 'member')
   ORDER BY c.paid_on, c.id
$$;
REVOKE ALL ON FUNCTION public.unposted_job_pay() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.unposted_job_pay() TO authenticated;

CREATE OR REPLACE FUNCTION public.job_pay_posted(p_crew uuid, p_tx text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE work_order_crew c SET paid_tx_id = left(p_tx, 120)
   WHERE c.id = p_crew AND c.paid_amount IS NOT NULL AND c.paid_tx_id IS NULL AND length(btrim(coalesce(p_tx, ''))) > 0
     AND user_role_in_instance(c.instance_id) IN ('owner', 'admin', 'member');
  RETURN FOUND;
END $$;
REVOKE ALL ON FUNCTION public.job_pay_posted(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.job_pay_posted(uuid, text) TO authenticated;
NOTIFY pgrst, 'reload schema';
