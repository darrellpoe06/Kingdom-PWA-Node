-- 0454: a tenant who already has an account is in their home the moment their cell or email is on it (DR-2531).
--   0433 connects a tenant when they sign in. One who signed in before that, and has not come back, waited at the door and could not
--   read what was written to them. The same rule now also runs when a home's record is written or changed, and once for those waiting.
CREATE OR REPLACE FUNCTION public.identity_emails_of(p_user uuid) RETURNS text[]
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT array_agg(DISTINCT x.e) FROM unnest(accounts_of_person(p_user)) a(id) CROSS JOIN LATERAL (
    SELECT lower(u.email) AS e FROM auth.users u WHERE u.id = a.id AND u.email IS NOT NULL
    UNION SELECT phone_login_address(p.phone) FROM account_phones p WHERE p.user_id = a.id
    UNION SELECT lower(m.email) FROM account_emails m WHERE m.user_id = a.id) x
$$;
/* Every guard of come_home() holds: one name to an address, a home with nobody in it, never one an owner took away, never our own home.
   And nobody who owns, runs, manages or works in that space is taken for its tenant because their address was written on a record. */
CREATE OR REPLACE FUNCTION public.home_finds_its_tenant(p_tenancy uuid) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t rental_tenancies; who uuid;
BEGIN
  SELECT * INTO t FROM rental_tenancies WHERE id = p_tenancy;
  IF t.id IS NULL OR t.tenant_user_id IS NOT NULL OR t.status NOT IN ('active', 'pending') THEN RETURN 0; END IF;
  who := account_of_the_tenant(t.id);
  IF who IS NULL
     OR EXISTS (SELECT 1 FROM instance_members m WHERE m.instance_id = t.instance_id AND m.user_id = ANY (accounts_of_person(who)))
     OR EXISTS (SELECT 1 FROM property_access_invites i WHERE i.instance_id = t.instance_id AND i.role_label IN ('manager', 'field_worker') AND NOT i.revoked
          AND (i.claimed_by = ANY (accounts_of_person(who)) OR lower(i.email) = ANY (identity_emails_of(who)) OR lower(i.other_email) = ANY (identity_emails_of(who)))) THEN RETURN 0; END IF;
  RETURN come_home(who, identity_emails_of(who));
END $$;
CREATE OR REPLACE FUNCTION public.home_finds_its_tenant_t() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM home_finds_its_tenant(NEW.id);
  RETURN NULL;
EXCEPTION WHEN OTHERS THEN -- the record is kept whatever happens; they are let in when they sign in, as before
  RAISE WARNING 'home_finds_its_tenant: %', SQLERRM;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS home_finds_its_tenant_t ON public.rental_tenancies;
CREATE TRIGGER home_finds_its_tenant_t AFTER INSERT OR UPDATE OF tenant_email, tenant_phone, tenant_name, status ON public.rental_tenancies
  FOR EACH ROW WHEN (NEW.tenant_user_id IS NULL) EXECUTE FUNCTION public.home_finds_its_tenant_t();
REVOKE ALL ON FUNCTION public.identity_emails_of(uuid), public.home_finds_its_tenant(uuid), public.home_finds_its_tenant_t() FROM PUBLIC, anon, authenticated;

DO $$
DECLARE src text; was text; want text;
BEGIN
  -- What Team talk says is true either way: they have an account with it, whether they came in just now or before.
  SELECT pg_get_functiondef('public.come_home(uuid, text[])'::regprocedure) INTO src;
  IF position(' has an account with the ' IN src) = 0 THEN
    IF position(' signed in with the ' IN src) = 0 THEN RAISE EXCEPTION '0454: come_home is not the one this knows'; END IF;
    EXECUTE replace(src, ' signed in with the ', ' has an account with the ');
  END IF;
  -- Who is who: an invitation says the home's name and not its code, and one that is covered by another they took up is not waiting.
  SELECT pg_get_functiondef('public.who_is_who(uuid)'::regprocedure) INTO src;
  IF position('every home' IN src) = 0 THEN
    was := $q$'invited ' || i.role_label, i.display_name, i.scope_ref, phone10($q$;
    want := $q$'invited ' || i.role_label, i.display_name, CASE WHEN coalesce(i.scope_ref, '*') = '*' THEN 'every home' ELSE coalesce((SELECT h.display_name FROM rentals h WHERE h.instance_id = i.instance_id AND i.scope_ref IN (h.slug, h.id::text) LIMIT 1), i.scope_ref) END, phone10($q$;
    IF position(was IN src) = 0 THEN RAISE EXCEPTION '0454: who_is_who is not the one this knows'; END IF;
    src := replace(src, was, want);
    was := $q$'manager' AND NOT$q$;
    was := $q$i.other_email)), i.claimed_by, i.created_at FROM property_access_invites i$q$;
    want := $q$i.other_email)), coalesce(i.claimed_by, (SELECT d.claimed_by FROM property_access_invites d WHERE d.instance_id = i.instance_id AND d.role_label = i.role_label AND NOT d.revoked AND d.claimed_by IS NOT NULL AND coalesce(d.scope_ref, '*') IN ('*', coalesce(i.scope_ref, '*'))
               AND (lower(i.email) = ANY (identity_emails_of(d.claimed_by)) OR lower(i.other_email) = ANY (identity_emails_of(d.claimed_by)) OR phone10(coalesce(i.invited_phone, split_part(i.email, '@', 1))) = phone10(d.invited_phone)) LIMIT 1)), i.created_at FROM property_access_invites i$q$;
    IF position(was IN src) = 0 THEN RAISE EXCEPTION '0454: who_is_who is not the one this knows'; END IF;
    EXECUTE replace(src, was, want);
  END IF;
END $$;

/* A manager was invited by her cell, came in with her email, and held nothing: the cell was kept on her account after she had been.
   An invitation is still taken up by the person coming in, so an owner learns nothing by inviting an address (DR-2473). What is new:
   when a cell, an email or a second account is tied to a person who is already in, what waited under it is theirs at that moment.
   What each invitation gives is what claim_property_access() always gave: this is that function with the person named. */
DO $$
DECLARE src text; a text;
BEGIN
  IF to_regprocedure('public.claim_property_access_for(uuid)') IS NULL THEN
    SELECT pg_get_functiondef('public.claim_property_access()'::regprocedure) INTO src;
    FOREACH a IN ARRAY ARRAY['FUNCTION public.claim_property_access()', 'uuid := auth.uid();', 'SELECT array_agg(email) INTO mine FROM my_identity_emails();'] LOOP
      IF position(a IN src) = 0 THEN RAISE EXCEPTION '0454: claim_property_access is not the one this knows (%)', a; END IF; END LOOP;
    src := replace(src, 'FUNCTION public.claim_property_access()', 'FUNCTION public.claim_property_access_for(p_user uuid)');
    src := replace(src, 'uuid := auth.uid();', 'uuid := p_user;');
    EXECUTE replace(src, 'SELECT array_agg(email) INTO mine FROM my_identity_emails();', 'mine := identity_emails_of(p_user);');
  END IF;
END $$;
CREATE OR REPLACE FUNCTION public.claim_property_access() RETURNS jsonb
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$ SELECT claim_property_access_for(auth.uid()) $$;
CREATE OR REPLACE FUNCTION public.what_waited_is_taken_up_t() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE who uuid := (to_jsonb(NEW) ->> TG_ARGV[0])::uuid;
BEGIN
  PERFORM claim_property_access_for(coalesce((SELECT l.primary_user FROM person_links l WHERE l.door_user = who LIMIT 1), who));
  RETURN NULL;
EXCEPTION WHEN OTHERS THEN -- what was tied is kept whatever happens; it is taken up when they come in, as before
  RAISE WARNING 'what_waited_is_taken_up: %', SQLERRM;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS zz_what_waited_is_taken_up_t ON public.account_phones;
CREATE TRIGGER zz_what_waited_is_taken_up_t AFTER INSERT ON public.account_phones FOR EACH ROW EXECUTE FUNCTION public.what_waited_is_taken_up_t('user_id');
DROP TRIGGER IF EXISTS zz_what_waited_is_taken_up_t ON public.account_emails;
CREATE TRIGGER zz_what_waited_is_taken_up_t AFTER INSERT ON public.account_emails FOR EACH ROW EXECUTE FUNCTION public.what_waited_is_taken_up_t('user_id');
DROP TRIGGER IF EXISTS zz_what_waited_is_taken_up_t ON public.person_links;
CREATE TRIGGER zz_what_waited_is_taken_up_t AFTER INSERT ON public.person_links FOR EACH ROW EXECUTE FUNCTION public.what_waited_is_taken_up_t('primary_user');
REVOKE ALL ON FUNCTION public.claim_property_access_for(uuid), public.what_waited_is_taken_up_t() FROM PUBLIC, anon, authenticated;

-- The ones already waiting, who already have an account.
SELECT public.claim_property_access_for(p.id) FROM (
  SELECT DISTINCT coalesce((SELECT l.primary_user FROM person_links l WHERE l.door_user = u.id LIMIT 1), u.id) AS id FROM auth.users u
   WHERE EXISTS (SELECT 1 FROM public.property_access_invites i WHERE NOT i.revoked AND i.claimed_at IS NULL AND (lower(i.email) = ANY (public.identity_emails_of(u.id)) OR lower(i.other_email) = ANY (public.identity_emails_of(u.id))))) p;
SELECT public.home_finds_its_tenant(t.id) FROM public.rental_tenancies t WHERE t.tenant_user_id IS NULL AND t.status IN ('active', 'pending');
NOTIFY pgrst, 'reload schema';
