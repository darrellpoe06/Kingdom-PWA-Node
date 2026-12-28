-- 0433: a tenant we already wrote down is let into their home when they sign in (DR-2498).
--
--   Measured 2026-12-28: a tenant whose name, cell and email were on her home since the 24th made an account with that same email and
--   was shown the homes for rent. claim_property_access only ever looked for an invitation, and nobody had written one: every home with
--   a tenant, and none connected. What an owner wrote on the home is the invitation now.
--   Kept: the address must be one they sign in with; a home that already has its tenant is not touched; an address written on homes
--   under two different names is left for an owner; one an owner took away stays away; the owners are told, and People undoes it.
BEGIN;
SET LOCAL check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.come_home(p_user uuid, p_mine text[]) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t record; n integer := 0; way text;
BEGIN
  FOR t IN
    WITH ours AS (
      SELECT r.*, CASE WHEN lower(btrim(r.tenant_email)) = ANY (p_mine) THEN lower(btrim(r.tenant_email)) ELSE phone_login_address('1' || right(regexp_replace(coalesce(r.tenant_phone, ''), '\D', '', 'g'), 10)) END AS by_way,
             lower(regexp_replace(btrim(coalesce(r.tenant_name, '')), '\s+', ' ', 'g')) AS nk
        FROM rental_tenancies r
       WHERE r.status IN ('active', 'pending') AND btrim(coalesce(r.tenant_name, '')) <> ''
         AND (lower(btrim(r.tenant_email)) = ANY (p_mine) OR phone_login_address('1' || right(regexp_replace(coalesce(r.tenant_phone, ''), '\D', '', 'g'), 10)) = ANY (p_mine)))
    SELECT o.* FROM ours o
     WHERE o.tenant_user_id IS NULL
       AND (SELECT count(DISTINCT x.nk) FROM ours x WHERE x.instance_id = o.instance_id) = 1
       AND NOT EXISTS (SELECT 1 FROM property_access_invites i WHERE i.tenancy_id = o.id AND i.role_label = 'tenant' AND i.revoked AND (i.claimed_by = p_user OR lower(i.email) = ANY (p_mine)))
       AND NOT EXISTS (SELECT 1 FROM rentals h WHERE h.instance_id = o.instance_id AND o.rental_ref IN (h.slug, h.id::text) AND (h.status = 'owner-occupied' OR h.property_type IN ('primary-home', 'secondary-home'))) -- our own home (0156)
  LOOP
    -- Written as an invitation taken up: People shows them by name, and access is taken away the usual way.
    INSERT INTO property_access_invites (instance_id, email, invited_phone, role_label, tenancy_id, scope_ref, capabilities, display_name, claimed_at, claimed_by)
    VALUES (t.instance_id, t.by_way, CASE WHEN t.by_way LIKE '%@phone.poetech.us' THEN split_part(t.by_way, '@', 1) END, 'tenant', t.id, t.rental_ref, ARRAY[]::text[], t.tenant_name, now(), p_user)
    ON CONFLICT DO NOTHING;
    UPDATE rental_tenancies SET tenant_user_id = p_user, updated_at = now() WHERE id = t.id AND tenant_user_id IS NULL;
    IF FOUND THEN
      n := n + 1;
      way := CASE WHEN t.by_way LIKE '%@phone.poetech.us' THEN 'cell number' ELSE 'email' END;
      IF to_regclass('public.property_team_messages') IS NOT NULL THEN
        INSERT INTO property_team_messages (instance_id, audience, from_role, sender_name, body)
        VALUES (t.instance_id, 'managers', 'app', 'The app', t.tenant_name || ' signed in with the ' || way || ' on ' || coalesce(nullif(concat_ws(' ', t.property_label, t.unit_label), ''), t.rental_ref, 'their home')
                || ' and is in their home now. You can write to each other. If this is not them, an owner can take it away under People.');
      END IF;
    END IF;
  END LOOP;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.come_home(uuid, text[]) FROM PUBLIC, anon, authenticated;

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

  n_tenancy := n_tenancy + public.come_home(uid, mine);

  RETURN jsonb_build_object(
    'claimed', n_claimed, 'tenancies', n_tenancy, 'household', n_household,
    'grants', n_grants, 'worker_channels', n_worker
  );
END;
$$;
REVOKE ALL ON FUNCTION public.claim_property_access() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_property_access() TO authenticated;
COMMIT;
NOTIFY pgrst, 'reload schema';
