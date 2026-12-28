-- 0425: the app looks across every account for one person who has two (DR-2473).
--
--   A family, a landlord and a church each see only the people they already see. What the app goes by: the name, the email
--   and number each person typed, the reader's own contacts, the same phone in hand, the same internet, and accounts made in
--   the same days. A phone and an internet are kept as marks that cannot be read back, for 90 days, and are never shown, only
--   counted: a home, a church and a school share one internet, so that alone never says two people are one.
--   Nothing is joined here. An owner says yes (0424), or the person does with a PIN (0393). Each look across is written down.
BEGIN;
SET LOCAL check_function_bodies = off;

ALTER TABLE public.property_access_invites ADD COLUMN IF NOT EXISTS other_email text;

CREATE TABLE IF NOT EXISTS public.account_devices (
  user_id   uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mark_hash text NOT NULL,
  last_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, mark_hash)
);
ALTER TABLE public.account_devices ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.account_devices FROM PUBLIC, anon, authenticated;

/* This account is open on this phone. What comes back: another way in that was opened on this same phone, hidden but for its
   end, so a person can say whether it is theirs. A phone that many people use says nothing. */
CREATE OR REPLACE FUNCTION public.account_on_this_phone(p_mark text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE me uuid := auth.uid(); h text; mine text;
BEGIN
  IF me IS NULL OR length(coalesce(p_mark, '')) < 16 THEN RETURN '[]'; END IF;
  h := encode(sha256(convert_to(left(p_mark, 200), 'UTF8')), 'hex');
  DELETE FROM account_devices WHERE last_at < now() - interval '90 days';
  INSERT INTO account_devices (user_id, mark_hash) VALUES (me, h) ON CONFLICT (user_id, mark_hash) DO UPDATE SET last_at = now();
  IF (SELECT count(*) FROM account_devices WHERE mark_hash = h) > 3 THEN RETURN '[]'; END IF;
  SELECT email INTO mine FROM auth.users WHERE id = me;
  RETURN (SELECT coalesce(jsonb_agg(CASE WHEN u.email LIKE '%@phone.poetech.us' THEN jsonb_build_object('kind', 'phone', 'ends', right(split_part(u.email, '@', 1), 4))
                                         ELSE jsonb_build_object('kind', 'email', 'ends', left(u.email, 1) || '…@' || split_part(u.email, '@', 2)) END), '[]')
            FROM account_devices d JOIN auth.users u ON u.id = d.user_id
           WHERE d.mark_hash = h AND d.user_id <> ALL (public.accounts_of_person(me)) AND u.email NOT LIKE '%@joined.poetech.us'
             AND (u.email LIKE '%@phone.poetech.us') <> (mine LIKE '%@phone.poetech.us'));
END $$;

/* Every account the owners of a space already see, as people: what an owner picks from when giving someone a place. */
CREATE OR REPLACE FUNCTION public.people_to_place(p_instance uuid) RETURNS TABLE (user_id uuid, name text, email text, phones text[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  SELECT u.id, public.name_they_gave(u.id), CASE WHEN u.email NOT LIKE '%.poetech.us' THEN u.email::text END,
         ARRAY(SELECT DISTINCT public.phone10(x) FROM (SELECT a.phone AS x FROM account_phones a WHERE a.user_id = u.id
               UNION SELECT split_part(u.email, '@', 1) WHERE u.email LIKE '%@phone.poetech.us') q WHERE public.phone10(x) IS NOT NULL)
    FROM auth.users u
   WHERE public.user_role_in_instance(p_instance) IN ('owner', 'admin') AND public.owners_know(p_instance, u.id)
     AND u.email NOT LIKE '%@joined.poetech.us' AND u.email <> '15555550100@phone.poetech.us'
$$;

/* Pairs of accounts that look like one person, and why. The platform's owner only. */
CREATE OR REPLACE FUNCTION public.admin_likely_same() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE me uuid := auth.uid(); fam uuid := (SELECT id FROM instances WHERE slug = 'poe-family'); found_ jsonb;
BEGIN
  IF me IS NULL OR coalesce(public.user_role_in_instance(fam), '') <> 'owner' THEN
    RAISE EXCEPTION 'only an owner of the platform looks across accounts' USING ERRCODE = 'insufficient_privilege'; END IF;
  WITH a AS (
    SELECT u.id, lower(u.email) AS email, u.email LIKE '%@phone.poetech.us' AS by_phone, u.created_at,
           CASE WHEN u.email LIKE '%@phone.poetech.us' THEN public.phone10(split_part(u.email, '@', 1)) END AS phone,
           lower(nullif(btrim(u.raw_user_meta_data ->> 'contact_email'), '')) AS told_email, public.phone10(u.raw_user_meta_data ->> 'phone') AS told_phone,
           public.accounts_of_person(u.id) AS linked, public.name_they_gave(u.id) AS gave
      FROM auth.users u WHERE u.email NOT LIKE '%@joined.poetech.us' AND u.email <> '15555550100@phone.poetech.us'),
  c AS (SELECT k.name, ARRAY(SELECT public.phone10(t) FROM unnest(k.phones) t) AS phones, ARRAY(SELECT lower(btrim(t)) FROM unnest(k.emails) t) AS emails FROM contacts k WHERE k.owner_id = me),
  n AS (SELECT a.*, coalesce(a.gave, (SELECT c.name FROM c WHERE (a.phone = ANY (c.phones) OR a.email = ANY (c.emails)) AND public.reads_as_a_name(c.name, NULL) LIMIT 1)) AS name FROM a),
  m AS (SELECT n.*, regexp_replace(lower(coalesce(n.name, '')), '[^[:alpha:]]', '', 'g') AS nk,
               CASE WHEN n.by_phone THEN '' ELSE regexp_replace(split_part(n.email, '@', 1), '[^[:alpha:]]', '', 'g') END AS ek FROM n),
  dev AS (SELECT mark_hash, count(*) AS n FROM account_devices GROUP BY 1),
  net AS (SELECT from_hash, count(*) AS n FROM account_places GROUP BY 1),
  w AS (
    SELECT x.id AS one, y.id AS two, NOT x.by_phone AND NOT y.by_phone AS two_emails,
      (x.told_email = y.email OR y.told_email = x.email OR x.told_email = y.told_email
        OR (NOT x.by_phone AND x.told_phone = y.phone) OR (NOT y.by_phone AND y.told_phone = x.phone)) IS TRUE AS told,
      EXISTS (SELECT 1 FROM c WHERE (x.phone = ANY (c.phones) OR x.email = ANY (c.emails)) AND (y.phone = ANY (c.phones) OR y.email = ANY (c.emails))) AS contact,
      (x.nk = y.nk AND length(x.nk) > 5 AND x.name ~ ' ') AS same_name,
      ((length(x.ek) > 5 AND x.ek = y.nk) OR (length(y.ek) > 5 AND y.ek = x.nk)) AS mail_name,
      (SELECT min(dev.n) FROM account_devices p JOIN account_devices q ON q.mark_hash = p.mark_hash JOIN dev ON dev.mark_hash = p.mark_hash WHERE p.user_id = x.id AND q.user_id = y.id) AS dev_n,
      (SELECT min(net.n) FROM account_places p JOIN account_places q ON q.from_hash = p.from_hash JOIN net ON net.from_hash = p.from_hash WHERE p.user_id = x.id AND q.user_id = y.id) AS net_n,
      abs(extract(epoch FROM x.created_at - y.created_at)) < 3 * 86400 AS same_days,
      me IN (x.id, y.id) AS yours
      FROM m x JOIN m y ON x.id < y.id AND NOT (y.id = ANY (x.linked))),
  s AS (SELECT w.*, (CASE WHEN told THEN 5 ELSE 0 END) + (CASE WHEN contact THEN 5 ELSE 0 END) + (CASE WHEN same_name THEN 4 ELSE 0 END) + (CASE WHEN mail_name THEN 4 ELSE 0 END)
                    + (CASE WHEN dev_n = 2 THEN 3 WHEN dev_n = 3 THEN 1 ELSE 0 END) + (CASE WHEN net_n = 2 THEN 2 WHEN net_n <= 4 THEN 1 ELSE 0 END) + (CASE WHEN same_days THEN 1 ELSE 0 END) AS weight FROM w)
  SELECT coalesce(jsonb_agg(jsonb_build_object('one', one, 'two', two, 'two_emails', two_emails, 'yours', yours, 'weight', weight, 'why', to_jsonb(array_remove(ARRAY[
           CASE WHEN told THEN 'told' END, CASE WHEN contact THEN 'contact' END, CASE WHEN same_name THEN 'name' END, CASE WHEN mail_name THEN 'mail-name' END,
           CASE WHEN dev_n <= 3 THEN 'phone-in-hand' END, CASE WHEN net_n <= 4 THEN 'internet' END, CASE WHEN same_days THEN 'days' END], NULL))) ORDER BY weight DESC, one, two), '[]')
    INTO found_ FROM s WHERE weight >= 4;
  INSERT INTO audit_log (instance_id, user_id, action, entity_type, to_value, note)
  VALUES (fam, me, 'update', 'account_look', jsonb_build_object('pairs', jsonb_array_length(found_)), 'admin_likely_same');
  RETURN found_;
END $$;

-- An invitation may carry both the number and the email. Whichever the person signs in with opens it (0151's, with that).
CREATE OR REPLACE FUNCTION public.claim_property_access()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid          uuid := auth.uid();
  mine         text[];
  inv          record;
  cap          text;
  allowed      text[];
  n_claimed    int := 0;
  n_tenancy    int := 0;
  n_household  int := 0;
  n_grants     int := 0;
  n_worker     int := 0;
BEGIN
  IF uid IS NULL THEN
    RETURN jsonb_build_object('claimed', 0, 'reason', 'signed-out');
  END IF;
  SELECT array_agg(email) INTO mine FROM my_identity_emails();
  IF mine IS NULL OR array_length(mine, 1) IS NULL THEN
    RETURN jsonb_build_object('claimed', 0, 'reason', 'no-verified-identity');
  END IF;

  FOR inv IN
    SELECT * FROM property_access_invites
    WHERE (lower(email) = ANY (mine) OR lower(other_email) = ANY (mine)) AND revoked = false AND claimed_at IS NULL
  LOOP
    allowed := CASE inv.role_label
      WHEN 'manager'      THEN ARRAY['request.manage','message.tenant','notice.post','rentroll.view','rent.confirm','rent.adjust','application.review']
      WHEN 'field_worker' THEN ARRAY['property.history','docs.add']
      ELSE ARRAY[]::text[]
    END;

    IF inv.role_label = 'tenant' AND inv.tenancy_id IS NOT NULL THEN
      UPDATE rental_tenancies
         SET tenant_user_id = uid, updated_at = now()
       WHERE id = inv.tenancy_id
         AND instance_id = inv.instance_id
         AND tenant_user_id IS NULL;
      IF FOUND THEN n_tenancy := n_tenancy + 1; END IF;

    ELSIF inv.role_label = 'household' AND inv.tenancy_id IS NOT NULL THEN
      INSERT INTO tenancy_household (instance_id, tenancy_id, member_user_id, display_name, relationship, added_by)
      VALUES (inv.instance_id, inv.tenancy_id, uid, inv.display_name, inv.relationship, inv.invited_by)
      ON CONFLICT (tenancy_id, member_user_id) DO UPDATE SET active = true;
      n_household := n_household + 1;

    ELSE
      FOREACH cap IN ARRAY coalesce(inv.capabilities, ARRAY[]::text[]) LOOP
        IF cap = ANY (allowed) THEN
          INSERT INTO delegated_capabilities
            (instance_id, grantee_user_id, scope_ref, capability, setting, granted_by, role_label)
          VALUES
            (inv.instance_id, uid, coalesce(inv.scope_ref, '*'), cap, 'allow', inv.invited_by, inv.role_label)
          ON CONFLICT (instance_id, grantee_user_id, scope_ref, capability)
          DO UPDATE SET setting = 'allow', updated_at = now();
          n_grants := n_grants + 1;
        END IF;
      END LOOP;
      IF inv.role_label = 'field_worker' AND inv.tenancy_id IS NOT NULL THEN
        INSERT INTO tenancy_worker_access (instance_id, tenancy_id, worker_user_id, enabled_by, active)
        VALUES (inv.instance_id, inv.tenancy_id, uid, inv.invited_by, true)
        ON CONFLICT (tenancy_id, worker_user_id) DO UPDATE SET active = true;
        n_worker := n_worker + 1;
      END IF;
    END IF;

    UPDATE property_access_invites
       SET claimed_at = now(), claimed_by = uid
     WHERE id = inv.id;
    n_claimed := n_claimed + 1;
  END LOOP;

  RETURN jsonb_build_object(
    'claimed', n_claimed, 'tenancies', n_tenancy, 'household', n_household,
    'grants', n_grants, 'worker_channels', n_worker
  );
END;
$$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['account_on_this_phone(text)', 'people_to_place(uuid)', 'admin_likely_same()', 'claim_property_access()'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
COMMIT;
NOTIFY pgrst, 'reload schema';
