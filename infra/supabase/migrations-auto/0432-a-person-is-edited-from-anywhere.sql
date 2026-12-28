-- 0432: the owners edit a person from any list, not only from a rental (DR-2488).
--
--   0429 writes on an invitation to a rental. A person with no rental had nowhere to be corrected. This writes on the account:
--   the name, a cell phone and an email, and carries them to every rental they are on, so it is one person wherever it is said.
BEGIN;
SET LOCAL check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.admin_write_person(p_user uuid, p_first text DEFAULT NULL, p_last text DEFAULT NULL, p_phone text DEFAULT NULL, p_email text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions, auth AS $$
DECLARE
  fam uuid := (SELECT id FROM instances WHERE slug = 'poe-family'); me auth.users; d text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
  plus text; v_email text := lower(btrim(p_email)); whole text := btrim(concat_ws(' ', nullif(btrim(p_first), ''), nullif(btrim(p_last), ''))); holder uuid; h record; r jsonb;
  was text := name_they_gave(p_user);
BEGIN
  IF auth.uid() IS NULL OR coalesce(user_role_in_instance(fam), '') <> 'owner' THEN
    RAISE EXCEPTION 'only an owner of the platform edits a person here' USING ERRCODE = 'insufficient_privilege'; END IF;
  SELECT * INTO me FROM auth.users WHERE id = p_user FOR UPDATE;
  IF me.id IS NULL OR me.email LIKE '%@joined.poetech.us' OR me.email = '15555550100@phone.poetech.us' THEN RETURN jsonb_build_object('reason', 'no-account'); END IF;
  IF btrim(coalesce(p_phone, '')) <> '' THEN
    plus := CASE WHEN length(d) = 10 THEN '1' || d WHEN length(d) = 11 AND d LIKE '1%' THEN d END;
    IF plus IS NULL THEN RETURN jsonb_build_object('reason', 'bad-phone'); END IF;
  END IF;
  IF coalesce(v_email, '') <> '' AND (v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' OR v_email LIKE '%.poetech.us') THEN RETURN jsonb_build_object('reason', 'bad-email'); END IF;
  -- The way they sign in is theirs to change. Another number or email is added beside it.
  IF (p_phone IS NOT NULL AND plus IS NULL AND me.email LIKE '%@phone.poetech.us') OR (v_email = '' AND me.email NOT LIKE '%@phone.poetech.us') THEN RETURN jsonb_build_object('reason', 'only-way'); END IF;
  holder := coalesce(nullif(account_at(phone_login_address(plus)), p_user), nullif(account_at(nullif(v_email, '')), p_user));
  IF holder IS NOT NULL AND NOT holder = ANY (accounts_of_person(p_user)) THEN RETURN jsonb_build_object('reason', 'two-accounts', 'one', p_user, 'two', holder); END IF;
  IF p_first IS NOT NULL AND NOT coalesce(invited_name_ok(whole, me.email), false) THEN RETURN jsonb_build_object('reason', 'bad-name'); END IF;

  -- Every rental they are on, in each house this owner owns.
  FOR h IN SELECT i.instance_id, array_agg(i.id) AS ids, bool_and(i.email LIKE '%@phone.poetech.us') AS phones, bool_and(i.email NOT LIKE '%@phone.poetech.us') AS mails FROM property_access_invites i
            WHERE NOT i.revoked AND user_role_in_instance(i.instance_id) = 'owner' AND coalesce(i.claimed_by, account_at(i.email), account_at(i.other_email)) = ANY (accounts_of_person(p_user)) GROUP BY 1 LOOP
    -- Taking a thing out never closes the only way into a rental: there it stays.
    r := write_their_contact(h.ids, CASE WHEN plus IS NOT NULL OR h.mails THEN p_phone END, CASE WHEN v_email <> '' OR h.phones THEN p_email END);
    IF r ? 'reason' THEN RETURN r; END IF;
    IF p_first IS NOT NULL THEN UPDATE property_access_invites SET display_name = whole WHERE id = ANY (h.ids); END IF;
  END LOOP;

  IF p_first IS NOT NULL THEN
    INSERT INTO profiles (user_id, display_name, first_name, last_name) VALUES (p_user, left(whole, 80), left(btrim(p_first), 60), left(btrim(coalesce(p_last, '')), 60))
    ON CONFLICT (user_id) DO UPDATE SET display_name = excluded.display_name, first_name = excluded.first_name, last_name = excluded.last_name, updated_at = now();
    UPDATE instance_members m SET display_name = whole WHERE m.user_id = p_user AND user_role_in_instance(m.instance_id) = 'owner' AND m.display_name IS DISTINCT FROM whole
       AND (NOT coalesce(invited_name_ok(m.display_name, me.email), false) OR lower(btrim(m.display_name)) = lower(was)); -- a title kept with a name on a church list stays
  END IF;
  IF p_phone IS NOT NULL THEN
    DELETE FROM account_phones WHERE user_id = p_user AND put_by IS NOT NULL AND phone IS DISTINCT FROM plus;
    IF plus IS NOT NULL AND account_at(phone_login_address(plus)) IS NULL THEN
      INSERT INTO account_phones (phone, user_id, pin_hash, put_by) VALUES (plus, p_user, crypt(gen_random_uuid()::text, gen_salt('bf', 10)), auth.uid()) ON CONFLICT (phone) DO NOTHING;
    END IF;
  END IF;
  -- Beside the one they sign in with: how to reach them, not a way in.
  IF p_email IS NOT NULL AND v_email IS DISTINCT FROM lower(me.email) THEN
    UPDATE auth.users SET raw_user_meta_data = CASE WHEN v_email = '' THEN coalesce(raw_user_meta_data, '{}') - 'contact_email' ELSE coalesce(raw_user_meta_data, '{}') || jsonb_build_object('contact_email', v_email) END WHERE id = p_user;
  END IF;
  INSERT INTO audit_log (instance_id, user_id, action, entity_type, entity_id, note)
  VALUES (fam, auth.uid(), 'update', 'person', p_user, concat_ws(', ', CASE WHEN p_first IS NOT NULL THEN 'name' END, CASE WHEN p_phone IS NOT NULL THEN 'cell phone' END, CASE WHEN p_email IS NOT NULL THEN 'email' END) || ' written by an owner');
  RETURN jsonb_build_object('saved', true);
END $$;

/* The person as the form shows them, the same from every list. */
CREATE OR REPLACE FUNCTION public.person_as_written(p_user uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
BEGIN
  IF auth.uid() IS NULL OR coalesce(user_role_in_instance((SELECT id FROM instances WHERE slug = 'poe-family')), '') <> 'owner' THEN
    RAISE EXCEPTION 'only an owner of the platform edits a person here' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN (SELECT jsonb_build_object('name', name_they_gave(u.id),
      'email', coalesce(CASE WHEN u.email NOT LIKE '%.poetech.us' THEN u.email END, nullif(btrim(u.raw_user_meta_data ->> 'contact_email'), '')),
      'phones', (SELECT coalesce(jsonb_agg(x.p ORDER BY x.at), '[]') FROM (SELECT phone10(split_part(u.email, '@', 1)) AS p, u.created_at AS at WHERE u.email LIKE '%@phone.poetech.us'
                  UNION SELECT phone10(a.phone), min(a.added_at) FROM account_phones a WHERE a.user_id = u.id AND NOT (u.email = phone_login_address(a.phone)) GROUP BY 1) x))
    FROM auth.users u WHERE u.id = p_user);
END $$;

/* Where they stand in the rentals this owner owns, to change it from the same place. */
CREATE OR REPLACE FUNCTION public.persons_rental_places(p_user uuid) RETURNS TABLE (id uuid, instance_id uuid, role_label text, capabilities text[], place text, everywhere boolean, came_in boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT i.id, i.instance_id, i.role_label, i.capabilities,
         CASE WHEN i.tenancy_id IS NULL AND coalesce(i.scope_ref, '*') = '*' THEN 'Every rental' ELSE coalesce((SELECT nullif(concat_ws(' ', t.property_label, t.unit_label), '') FROM rental_tenancies t WHERE t.id = i.tenancy_id), i.scope_ref, 'One home') END,
         i.tenancy_id IS NULL AND coalesce(i.scope_ref, '*') = '*', i.claimed_at IS NOT NULL
    FROM property_access_invites i
   WHERE NOT i.revoked AND public.user_role_in_instance(i.instance_id) = 'owner'
     AND coalesce(i.claimed_by, public.account_at(i.email), public.account_at(i.other_email)) = ANY (public.accounts_of_person(p_user))
   ORDER BY i.created_at
$$;

/* Since when each person has been with us, and the places they hold: the earliest thing on record, not the age of one sign-in. */
CREATE OR REPLACE FUNCTION public.admin_where_and_since() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
BEGIN
  IF auth.uid() IS NULL OR coalesce(user_role_in_instance((SELECT id FROM instances WHERE slug = 'poe-family')), '') <> 'owner' THEN
    RAISE EXCEPTION 'only an owner of the platform reads this' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN (SELECT coalesce(jsonb_object_agg(u.id, jsonb_build_object(
      'since', least(u.created_at, (SELECT min(o.created_at) FROM auth.users o WHERE o.id = ANY (accounts_of_person(u.id))), (SELECT min(m.joined_at) FROM instance_members m WHERE m.user_id = u.id),
                     (SELECT min(e.at) FROM usage_events e WHERE e.owner = u.id), (SELECT min(a.at) FROM audit_log a WHERE a.user_id = u.id)),
      'places', (SELECT coalesce(jsonb_agg(jsonb_build_object('name', i.display_name, 'slug', i.slug, 'role', m.role) ORDER BY (m.role = 'owner') DESC, m.joined_at), '[]')
                   FROM instance_members m JOIN instances i ON i.id = m.instance_id WHERE m.user_id = u.id AND i.slug NOT LIKE 'u-%'))), '{}')
    FROM auth.users u WHERE u.email NOT LIKE '%@joined.poetech.us');
END $$;

/* Our apps: who, when, which app, and what they opened there. Someone with a place who has not come in is listed too.
   What a person opened in the therapy app is not told to anybody: only that they were there, and when. */
CREATE OR REPLACE FUNCTION public.admin_app_use(p_days integer DEFAULT 30) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE from_ timestamptz := now() - make_interval(days => greatest(1, least(coalesce(p_days, 30), 3650)));
BEGIN
  IF auth.uid() IS NULL OR coalesce(user_role_in_instance((SELECT id FROM instances WHERE slug = 'poe-family')), '') <> 'owner' THEN
    RAISE EXCEPTION 'only an owner of the platform reads this' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN (
    WITH home(door, slug) AS (VALUES ('poetech', 'poe-family'), ('lovecorner', 'colg'), ('moore', 'moore-divahs'), ('tlc', 'tlc-therapy-solutions'), ('tlc', 'tlc'), ('properties', 'poe-properties')),
    seat AS (
      SELECT h.door, m.user_id, m.role FROM home h JOIN instances i ON i.slug = h.slug JOIN instance_members m ON m.instance_id = i.id
      UNION SELECT 'properties', v.claimed_by, CASE v.role_label WHEN 'field_worker' THEN '1099 worker' ELSE v.role_label END FROM property_access_invites v WHERE v.claimed_by IS NOT NULL AND NOT v.revoked),
    use_ AS (SELECT e.owner, e.door, min(e.at) AS first_at, max(e.at) AS last_at, count(*) FILTER (WHERE e.at >= from_ AND e.kind = 'view') AS opens,
                    count(DISTINCT (e.at AT TIME ZONE 'America/Chicago')::date) FILTER (WHERE e.at >= from_) AS days
               FROM usage_events e WHERE e.door IS NOT NULL GROUP BY 1, 2),
    what AS (SELECT x.owner, x.door, jsonb_agg(jsonb_build_object('name', x.name, 'n', x.n, 'last', x.last_at) ORDER BY x.n DESC, x.name) AS screens
               FROM (SELECT e.owner, e.door, e.name, count(*) AS n, max(e.at) AS last_at, row_number() OVER (PARTITION BY e.owner, e.door ORDER BY count(*) DESC, e.name) AS r
                       FROM usage_events e WHERE e.door IS NOT NULL AND e.door <> 'tlc' AND e.kind IN ('view', 'use') AND e.at >= from_ GROUP BY 1, 2, 3) x WHERE x.r <= 12 GROUP BY 1, 2),
    everyone AS (SELECT owner AS id, door FROM use_ UNION SELECT user_id, door FROM seat)
    SELECT jsonb_build_object('since', (SELECT min(e.at) FROM usage_events e WHERE e.door IS NOT NULL), 'people', coalesce(jsonb_agg(jsonb_build_object(
             'door', w.door, 'user_id', w.id, 'name', name_they_gave(w.id), 'at', u.email, 'role', (SELECT string_agg(DISTINCT s.role, ', ') FROM seat s WHERE s.door = w.door AND s.user_id = w.id),
             'first', use_.first_at, 'last', use_.last_at, 'opens', coalesce(use_.opens, 0), 'days', coalesce(use_.days, 0), 'screens', coalesce(what.screens, '[]')) ORDER BY use_.last_at DESC NULLS LAST), '[]'))
      FROM everyone w JOIN auth.users u ON u.id = w.id AND u.email NOT LIKE '%@joined.poetech.us' AND u.email <> '15555550100@phone.poetech.us'
      LEFT JOIN use_ ON use_.owner = w.id AND use_.door = w.door LEFT JOIN what ON what.owner = w.id AND what.door = w.door);
END $$;

REVOKE ALL ON FUNCTION public.admin_write_person(uuid, text, text, text, text), public.persons_rental_places(uuid), public.person_as_written(uuid), public.admin_where_and_since(), public.admin_app_use(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_write_person(uuid, text, text, text, text), public.persons_rental_places(uuid), public.person_as_written(uuid), public.admin_where_and_since(), public.admin_app_use(integer) TO authenticated;
COMMIT;
NOTIFY pgrst, 'reload schema';
