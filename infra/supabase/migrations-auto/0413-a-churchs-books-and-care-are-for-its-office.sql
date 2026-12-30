-- 0413: in a church, the books, giving, legal matters and people's records are for the office (DR-2451).
--
-- Darrell 2026-12-27: when administrators and teachers are added to the Love Corner app, each is siloed to what they need.
-- The books' tables were made for a family, where every member shares them. A church is not one household. So in a church
-- space, and only there, a row is read by the owner and admins, and by whoever wrote it. Nothing changes in any other space.
BEGIN;

CREATE OR REPLACE FUNCTION public.church_space_ids() RETURNS uuid[]
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(array_agg(id), '{}') FROM instances WHERE instance_type = 'church'
$$;
REVOKE ALL ON FUNCTION public.church_space_ids() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.church_space_ids() TO authenticated;

DO $$
DECLARE t text; author text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'accounts', 'transactions', 'transaction_noise', 'debts', 'inflows', 'recurring_obligations', 'subscriptions', 'budget_goals',
    'obligation_documents', 'obligation_lines', 'obligation_settlements', 'tax_calendar', 'contractors_1099',
    'donor_giving', 'giving_reconciliations', 'parishioners', 'household_records', 'audit_log',
    'legal_matters', 'matter_counsel', 'matter_documents', 'matter_financial_links', 'matter_journal', 'matter_key_dates', 'matter_parties', 'conflict_checks'
  ] LOOP
    CONTINUE WHEN to_regclass('public.' || t) IS NULL;
    SELECT string_agg(format(' OR %I = auth.uid()', attname), '') INTO author FROM pg_attribute
     WHERE attrelid = ('public.' || t)::regclass AND attname IN ('created_by', 'started_by') AND NOT attisdropped AND atttypid = 'uuid'::regtype;
    EXECUTE format('DROP POLICY IF EXISTS church_office_only_select ON public.%I', t);
    -- The list of churches is read once for a query, not once for a row, so a family's ledger is as quick as before.
    EXECUTE format('CREATE POLICY church_office_only_select ON public.%I AS RESTRICTIVE FOR SELECT TO authenticated USING (NOT (instance_id = ANY ((SELECT public.church_space_ids())::uuid[])) OR public.church_office(instance_id)%s)',
                   t, coalesce(author, ''));
  END LOOP;
END $$;

-- A prayer request is read by those it was given to. The 0077 table keeps the request as a document, and the page tells
-- the person it is private until they mark it to share: so only its writer reads it, and the office once it is shared. The older
-- shape (schema v2.7) names an audience. It fits both.
DO $$
DECLARE yes text;
BEGIN
  IF to_regclass('public.prayer_requests') IS NULL THEN RETURN; END IF;
  SELECT CASE WHEN bool_or(attname = 'audience') THEN $q$public.church_office(instance_id) OR audience IN ('congregation', 'anonymous-public')$q$
              ELSE $q$(public.church_office(instance_id) AND doc ->> 'shareWithChurch' = 'true')$q$ END INTO yes
    FROM pg_attribute WHERE attrelid = 'public.prayer_requests'::regclass AND NOT attisdropped;
  DROP POLICY IF EXISTS church_prayer_as_given ON public.prayer_requests;
  EXECUTE format('CREATE POLICY church_prayer_as_given ON public.prayer_requests AS RESTRICTIVE FOR SELECT TO authenticated
    USING (NOT (instance_id = ANY ((SELECT public.church_space_ids())::uuid[])) OR created_by = auth.uid() OR %s)', yes);
END $$;

COMMIT;
NOTIFY pgrst, 'reload schema';
