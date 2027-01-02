-- =============================================================================
-- 0518 -- A tenant is waiting until somebody answers (DR-2705)
-- =============================================================================
-- A tenant's message showed on that one home's pages and nowhere else: not in the bell, and
-- not on the page that was open.
--   tenants_waiting()       each home where the tenant had the last word, for the same people
--                           the bell rings (home_hears, 0516). One answer clears it for all.
--   tenant_needs_no_answer(id)    "thank you" needs no answer: somebody who hears it says so, and it
--                           clears for everybody. Kept with who said it. A new message waits again.
-- IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
SET LOCAL check_function_bodies = off;
CREATE TABLE IF NOT EXISTS public.tenant_message_settled (
  message_id uuid PRIMARY KEY REFERENCES public.tenant_messages(id) ON DELETE CASCADE,
  settled_by uuid NOT NULL,
  settled_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.tenant_message_settled ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.tenant_message_settled FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.tenants_waiting() RETURNS TABLE (message_id uuid, tenancy_id uuid, at timestamptz, who text, home text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT m.id, t.id, m.sent_at, coalesce(nullif(btrim(t.tenant_name), ''), 'A tenant'), concat_ws(', ', nullif(btrim(t.property_label), ''), nullif(btrim(t.unit_label), ''))
    FROM rental_tenancies t
    JOIN LATERAL (SELECT x.id, x.sent_at, x.from_role FROM tenant_messages x WHERE x.tenancy_id = t.id ORDER BY x.sent_at DESC, x.id DESC LIMIT 1) m ON m.from_role IN ('tenant', 'household')
   WHERE auth.uid() IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM tenant_message_settled s WHERE s.message_id = m.id)
     AND EXISTS (SELECT 1 FROM public.home_hears(t.id, 'office') h(person) WHERE h.person = ANY (public.accounts_of_person(auth.uid())))
   ORDER BY m.sent_at DESC
$$;
CREATE OR REPLACE FUNCTION public.tenant_needs_no_answer(p_message uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.tenants_waiting() w WHERE w.message_id = p_message) THEN
    RAISE EXCEPTION 'this is not waiting on you' USING ERRCODE = 'insufficient_privilege'; END IF;
  INSERT INTO tenant_message_settled (message_id, settled_by) VALUES (p_message, auth.uid()) ON CONFLICT DO NOTHING;
END $$;
REVOKE ALL ON FUNCTION public.tenants_waiting() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.tenant_needs_no_answer(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.tenants_waiting(), public.tenant_needs_no_answer(uuid) TO authenticated;
COMMIT;
NOTIFY pgrst, 'reload schema';
