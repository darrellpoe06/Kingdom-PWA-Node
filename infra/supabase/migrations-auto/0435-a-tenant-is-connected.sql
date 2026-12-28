-- 0435: a tenant who signs in is connected to their home, and can write to us before that (DR-2497).
--
--   Counted 2026-12-28: every home with a tenant, and not one of them connected. A person whose sign-in matched no invitation was
--   shown the homes for rent; nobody was told she was there; and what an owner wrote to her said "Sent". Here she says which home
--   is hers and writes at once, the owners' phones ring, and an owner connects her with one press. What was said comes with her.
--   Signing in with a number proves nothing by itself, so nobody is connected without an owner's yes. Adds only.
BEGIN;
SET LOCAL check_function_bodies = off;

CREATE TABLE IF NOT EXISTS public.home_asks (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL,
  said_name   text NOT NULL CHECK (length(btrim(said_name)) BETWEEN 1 AND 80),
  said_home   text NOT NULL CHECK (length(btrim(said_home)) BETWEEN 1 AND 160),
  state       text NOT NULL DEFAULT 'waiting' CHECK (state IN ('waiting', 'connected', 'no')),
  tenancy_id  uuid REFERENCES public.rental_tenancies(id) ON DELETE SET NULL,
  answered_by uuid,
  answered_at timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (instance_id, user_id)
);
CREATE TABLE IF NOT EXISTS public.home_ask_words (
  id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ask_id    uuid NOT NULL REFERENCES public.home_asks(id) ON DELETE CASCADE,
  sender    uuid NOT NULL,
  from_role text NOT NULL CHECK (from_role IN ('tenant', 'manager', 'landlord')),
  body      text NOT NULL CHECK (length(btrim(body)) BETWEEN 1 AND 4000),
  sent_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS home_ask_words_ask ON public.home_ask_words (ask_id, sent_at);
ALTER TABLE public.home_asks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.home_ask_words ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.home_asks, public.home_ask_words FROM PUBLIC, anon, authenticated; -- only through the functions below

/* An owner keeps every way to reach a tenant in one place: another phone, another email, where their mail goes. As 0366, and three more. */
CREATE OR REPLACE FUNCTION public.clean_tenant_details(p jsonb)
RETURNS jsonb LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT coalesce(jsonb_object_agg(k, left(btrim(p ->> k), 400)), '{}'::jsonb)
    FROM unnest(ARRAY['movedIn', 'rentAmount', 'rentDueDay', 'howYouPay', 'household', 'emergencyName', 'emergencyPhone',
                      'emergencyRelation', 'vehicles', 'pets', 'renterInsurance', 'needsFixing', 'anythingElse',
                      'otherPhone', 'otherEmail', 'mailingAddress']) AS k
   WHERE jsonb_typeof(p) = 'object' AND nullif(btrim(p ->> k), '') IS NOT NULL
$$;

/* Every email and number one person signs in with. */
CREATE OR REPLACE FUNCTION public.ways_they_sign_in(p_user uuid) RETURNS TABLE (mail text, ph text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  SELECT CASE WHEN u.email NOT LIKE '%@phone.poetech.us' THEN lower(u.email) END, CASE WHEN u.email LIKE '%@phone.poetech.us' THEN phone10(split_part(u.email, '@', 1)) END
    FROM auth.users u WHERE u.id = ANY (accounts_of_person(p_user))
  UNION SELECT NULL, phone10(a.phone) FROM account_phones a WHERE a.user_id = ANY (accounts_of_person(p_user))
  UNION SELECT lower(e.email), NULL FROM account_emails e WHERE e.user_id = ANY (accounts_of_person(p_user))
$$;

/* The home on our own record that carries their number or email, when there is one. */
CREATE OR REPLACE FUNCTION public.home_that_matches(p_user uuid, p_instance uuid DEFAULT NULL) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT t.id FROM rental_tenancies t JOIN ways_they_sign_in(p_user) w ON phone10(t.tenant_phone) = w.ph OR lower(btrim(t.tenant_email)) = w.mail
   WHERE t.status IN ('active', 'pending') AND (p_instance IS NULL OR t.instance_id = p_instance) ORDER BY t.status, t.created_at DESC LIMIT 1
$$;

/* Who answers: the family, and a manager given every home. */
CREATE OR REPLACE FUNCTION public.answers_new_people(p_instance uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(user_role_in_instance(p_instance), '') IN ('owner', 'admin') OR EXISTS (
    SELECT 1 FROM property_access_invites i WHERE i.instance_id = p_instance AND i.claimed_by = auth.uid() AND NOT i.revoked
       AND i.role_label = 'manager' AND coalesce(i.scope_ref, '*') = '*' AND 'message.tenant' = ANY (i.capabilities))
$$;

CREATE OR REPLACE FUNCTION public.write_about_my_home(p_body text, p_name text DEFAULT NULL, p_home text DEFAULT NULL) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me uuid := auth.uid(); a home_asks; at_ uuid;
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'sign in first' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF length(btrim(coalesce(p_body, ''))) NOT BETWEEN 1 AND 4000 THEN RAISE EXCEPTION 'write the message first' USING ERRCODE = 'check_violation'; END IF;
  SELECT * INTO a FROM home_asks WHERE user_id = me ORDER BY created_at DESC LIMIT 1;
  IF a.id IS NULL THEN
    IF btrim(coalesce(p_name, '')) = '' OR btrim(coalesce(p_home, '')) = '' THEN RAISE EXCEPTION 'your name and which home is yours, please' USING ERRCODE = 'check_violation'; END IF;
    at_ := coalesce((SELECT t.instance_id FROM rental_tenancies t WHERE t.id = home_that_matches(me)), (SELECT i.id FROM instances i WHERE i.slug = 'poe-properties'));
    IF at_ IS NULL THEN RAISE EXCEPTION 'there is nobody here to ask yet' USING ERRCODE = 'check_violation'; END IF;
    INSERT INTO home_asks (instance_id, user_id, said_name, said_home) VALUES (at_, me, left(btrim(p_name), 80), left(btrim(p_home), 160)) RETURNING * INTO a;
  END IF;
  IF (SELECT count(*) FROM home_ask_words w WHERE w.ask_id = a.id AND w.sender = me AND w.sent_at > now() - interval '1 day') >= 30 THEN
    RAISE EXCEPTION 'that is a lot for one day; we have what you wrote' USING ERRCODE = 'check_violation';
  END IF;
  UPDATE home_asks SET said_name = coalesce(nullif(left(btrim(p_name), 80), ''), said_name), said_home = coalesce(nullif(left(btrim(p_home), 160), ''), said_home) WHERE id = a.id;
  INSERT INTO home_ask_words (ask_id, sender, from_role, body) VALUES (a.id, me, 'tenant', btrim(p_body));
  RETURN a.id;
END $$;

CREATE OR REPLACE FUNCTION public.my_home_ask() RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object('id', a.id, 'state', a.state, 'name', a.said_name, 'home', a.said_home, 'words',
           coalesce((SELECT jsonb_agg(jsonb_build_object('id', w.id, 'mine', w.from_role = 'tenant', 'body', w.body, 'at', w.sent_at) ORDER BY w.sent_at) FROM home_ask_words w WHERE w.ask_id = a.id), '[]'))
    FROM home_asks a WHERE a.user_id = auth.uid() ORDER BY a.created_at DESC LIMIT 1
$$;

/* Each person waiting, how they sign in, and the home that carries the same number or email. */
CREATE OR REPLACE FUNCTION public.people_who_wrote(p_instance uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'name', a.said_name, 'home', a.said_home, 'state', a.state, 'at', a.created_at, 'match', home_that_matches(a.user_id, p_instance),
           'phone', (SELECT max(w.ph) FROM ways_they_sign_in(a.user_id) w), 'email', (SELECT max(w.mail) FROM ways_they_sign_in(a.user_id) w),
           'words', coalesce((SELECT jsonb_agg(jsonb_build_object('id', w.id, 'mine', w.from_role <> 'tenant', 'body', w.body, 'at', w.sent_at) ORDER BY w.sent_at) FROM home_ask_words w WHERE w.ask_id = a.id), '[]'))
           ORDER BY a.created_at), '[]')
    FROM home_asks a WHERE a.instance_id = p_instance AND a.state = 'waiting' AND answers_new_people(p_instance)
$$;

CREATE OR REPLACE FUNCTION public.answer_somebody(p_ask uuid, p_body text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a home_asks;
BEGIN
  SELECT * INTO a FROM home_asks WHERE id = p_ask;
  IF a.id IS NULL OR NOT answers_new_people(a.instance_id) THEN RAISE EXCEPTION 'the owners and managers answer here' USING ERRCODE = 'insufficient_privilege'; END IF;
  INSERT INTO home_ask_words (ask_id, sender, from_role, body)
  VALUES (a.id, auth.uid(), CASE WHEN user_role_in_instance(a.instance_id) IN ('owner', 'admin') THEN 'landlord' ELSE 'manager' END, btrim(p_body));
END $$;

/* Connected by whichever road: what was said before becomes the first page of their thread, by the same hands at the same times. */
CREATE OR REPLACE FUNCTION public.words_come_with_them(p_user uuid, p_tenancy uuid, p_as text) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  WITH t AS (SELECT id, instance_id FROM rental_tenancies WHERE id = p_tenancy),
  a AS (UPDATE home_asks h SET state = 'connected', tenancy_id = t.id, answered_by = auth.uid(), answered_at = now() FROM t
         WHERE h.instance_id = t.instance_id AND h.user_id = ANY (accounts_of_person(p_user)) AND h.state <> 'connected' RETURNING h.id)
  INSERT INTO tenant_messages (id, instance_id, tenancy_id, sender_user_id, from_role, body, sent_at)
  SELECT w.id, t.instance_id, t.id, w.sender, CASE WHEN w.from_role = 'tenant' THEN p_as ELSE w.from_role END, w.body, w.sent_at
    FROM home_ask_words w JOIN a ON a.id = w.ask_id CROSS JOIN t ON CONFLICT (id) DO NOTHING
$$;
CREATE OR REPLACE FUNCTION public.a_tenant_came_in() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.tenant_user_id IS NOT NULL AND NEW.tenant_user_id IS DISTINCT FROM OLD.tenant_user_id THEN PERFORM words_come_with_them(NEW.tenant_user_id, NEW.id, 'tenant'); END IF;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS a_tenant_came_in_t ON public.rental_tenancies;
CREATE TRIGGER a_tenant_came_in_t AFTER UPDATE OF tenant_user_id ON public.rental_tenancies FOR EACH ROW EXECUTE FUNCTION public.a_tenant_came_in();

/* An owner's yes. It is written as an invitation taken up, so People shows them and access is taken away the usual way. */
CREATE OR REPLACE FUNCTION public.connect_to_home(p_tenancy uuid, p_ask uuid DEFAULT NULL, p_as text DEFAULT 'tenant', p_user uuid DEFAULT NULL) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE t rental_tenancies; a home_asks; who uuid; mail text; nm text;
BEGIN
  SELECT * INTO t FROM rental_tenancies WHERE id = p_tenancy FOR UPDATE;
  IF t.id IS NULL OR coalesce(user_role_in_instance(t.instance_id), '') NOT IN ('owner', 'admin') THEN RAISE EXCEPTION 'only an owner connects somebody to a home' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF p_as NOT IN ('tenant', 'household') THEN RAISE EXCEPTION 'a tenant, or somebody in their household' USING ERRCODE = 'check_violation'; END IF;
  IF t.status = 'ended' THEN RAISE EXCEPTION 'that tenancy has ended' USING ERRCODE = 'check_violation'; END IF;
  IF p_user IS NOT NULL THEN -- from Signups, where only the platform's owner sees accounts
    IF coalesce(user_role_in_instance((SELECT id FROM instances WHERE slug = 'poe-family')), '') <> 'owner' THEN RAISE EXCEPTION 'only an owner of the platform picks an account' USING ERRCODE = 'insufficient_privilege'; END IF;
    who := coalesce((SELECT l.primary_user FROM person_links l WHERE l.door_user = p_user LIMIT 1), p_user); nm := coalesce(name_they_gave(who), t.tenant_name);
  ELSIF p_ask IS NOT NULL THEN
    SELECT * INTO a FROM home_asks WHERE id = p_ask AND instance_id = t.instance_id;
    who := a.user_id; nm := a.said_name;
  ELSE
    who := account_of_the_tenant(t.id); nm := t.tenant_name;
  END IF;
  IF who IS NULL THEN RAISE EXCEPTION 'no account was found for them' USING ERRCODE = 'check_violation'; END IF;
  IF p_as = 'tenant' AND t.tenant_user_id IS NOT NULL AND t.tenant_user_id <> who THEN
    RAISE EXCEPTION 'somebody is already signed in as the tenant of that home; add this person to the household' USING ERRCODE = 'check_violation';
  END IF;
  SELECT lower(u.email) INTO mail FROM auth.users u WHERE u.id = who;
  INSERT INTO property_access_invites (instance_id, email, role_label, tenancy_id, scope_ref, capabilities, display_name, invited_by, claimed_at, claimed_by)
  VALUES (t.instance_id, mail, p_as, t.id, t.rental_ref, ARRAY[]::text[], nm, auth.uid(), now(), who)
  ON CONFLICT (instance_id, lower(email), role_label, coalesce(tenancy_id, '00000000-0000-0000-0000-000000000000'::uuid), coalesce(scope_ref, ''))
  DO UPDATE SET claimed_at = now(), claimed_by = who, revoked = false;
  IF p_as = 'tenant' THEN
    UPDATE rental_tenancies SET tenant_user_id = who, tenant_name = coalesce(nullif(btrim(tenant_name), ''), nm), updated_at = now() WHERE id = t.id;
  ELSE
    INSERT INTO tenancy_household (instance_id, tenancy_id, member_user_id, display_name, added_by) VALUES (t.instance_id, t.id, who, nm, auth.uid())
    ON CONFLICT (tenancy_id, member_user_id) DO UPDATE SET active = true;
  END IF;
  PERFORM words_come_with_them(who, t.id, p_as);
END $$;

CREATE OR REPLACE FUNCTION public.not_one_of_ours(p_ask uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE home_asks a SET state = 'no', answered_by = auth.uid(), answered_at = now()
   WHERE a.id = p_ask AND a.state = 'waiting' AND coalesce(user_role_in_instance(a.instance_id), '') IN ('owner', 'admin');
  IF NOT FOUND THEN RAISE EXCEPTION 'only an owner says so' USING ERRCODE = 'insufficient_privilege'; END IF;
END $$;

/* The one account that signs in with the number or email on this home's record; none when two do. */
CREATE OR REPLACE FUNCTION public.account_of_the_tenant(p_tenancy uuid) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  WITH t AS (SELECT phone10(tenant_phone) AS ph, lower(nullif(btrim(tenant_email), '')) AS mail FROM rental_tenancies WHERE id = p_tenancy),
  hit AS (SELECT u.id FROM auth.users u, t WHERE lower(u.email) = t.mail OR (u.email LIKE '%@phone.poetech.us' AND phone10(split_part(u.email, '@', 1)) = t.ph)
          UNION SELECT a.user_id FROM account_phones a, t WHERE phone10(a.phone) = t.ph
          UNION SELECT e.user_id FROM account_emails e, t WHERE lower(e.email) = t.mail),
  who AS (SELECT DISTINCT coalesce((SELECT l.primary_user FROM person_links l WHERE l.door_user = h.id LIMIT 1), h.id) AS id FROM hit h)
  SELECT CASE WHEN count(*) = 1 THEN (array_agg(id))[1] END FROM who
$$;

/* Every home with a tenant, and whether they are in the app. Only an owner is told that an account is waiting to be connected. */
CREATE OR REPLACE FUNCTION public.who_is_in(p_instance uuid) RETURNS TABLE (tenancy_id uuid, home text, home_ref text, who text, phone text, email text, state text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT t.id, coalesce(nullif(r.display_name, ''), nullif(concat_ws(' ', t.property_label, t.unit_label), ''), t.rental_ref), t.rental_ref, t.tenant_name, t.tenant_phone, t.tenant_email,
         CASE WHEN t.tenant_user_id IS NOT NULL THEN 'in'
              WHEN user_role_in_instance(p_instance) IN ('owner', 'admin') AND account_of_the_tenant(t.id) IS NOT NULL THEN 'found'
              WHEN EXISTS (SELECT 1 FROM property_access_invites i WHERE i.tenancy_id = t.id AND i.role_label = 'tenant' AND NOT i.revoked) THEN 'invited' ELSE 'not asked' END
    FROM rental_tenancies t LEFT JOIN rentals r ON r.instance_id = t.instance_id AND (r.slug = t.rental_ref OR r.id::text = t.rental_ref)
   WHERE t.instance_id = p_instance AND t.status IN ('active', 'pending') AND (btrim(coalesce(t.tenant_name, '')) <> '' OR t.tenant_user_id IS NOT NULL)
     AND NOT coalesce(rental_is_own_home(r.status, r.property_type), false) AND may_write_to_home(t.id)
   ORDER BY t.tenant_user_id IS NOT NULL, 2
$$;

/* What happened between one home and us, step by step, the latest first. An owner's to read. The words of a message are not in it. */
CREATE OR REPLACE FUNCTION public.home_story(p_tenancy uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE t rental_tenancies; acct uuid; seen timestamptz;
BEGIN
  SELECT * INTO t FROM rental_tenancies WHERE id = p_tenancy;
  IF t.id IS NULL OR coalesce(user_role_in_instance(t.instance_id), '') NOT IN ('owner', 'admin') THEN RAISE EXCEPTION 'an owner reads this' USING ERRCODE = 'insufficient_privilege'; END IF;
  acct := coalesce(t.tenant_user_id, account_of_the_tenant(t.id));
  SELECT max(e.at) INTO seen FROM usage_events e WHERE e.owner = ANY (accounts_of_person(acct)) AND e.door = 'properties';
  RETURN jsonb_build_object('in', t.tenant_user_id IS NOT NULL, 'cell', phone10(t.tenant_phone) IS NOT NULL, 'email', btrim(coalesce(t.tenant_email, '')) <> '', 'last_open', seen,
    'alerts', EXISTS (SELECT 1 FROM push_subscriptions p WHERE p.user_id = ANY (accounts_of_person(acct)) AND p.disabled_at IS NULL),
    'steps', (SELECT coalesce(jsonb_agg(jsonb_build_object('at', x.at, 'kind', x.kind, 'ok', x.ok, 'who', x.who) ORDER BY x.at DESC), '[]') FROM (
      SELECT t.created_at AS at, 'written' AS kind, true AS ok, NULL::text AS who
      UNION ALL SELECT i.created_at, 'invited', true, i.role_label FROM property_access_invites i WHERE i.tenancy_id = t.id AND i.claimed_at IS DISTINCT FROM i.created_at
      UNION ALL SELECT i.claimed_at, 'came in', NOT i.revoked, i.role_label FROM property_access_invites i WHERE i.tenancy_id = t.id AND i.claimed_at IS NOT NULL
      UNION ALL SELECT u.created_at, 'account', true, NULL FROM auth.users u WHERE u.id = acct
      UNION ALL SELECT u.last_sign_in_at, 'signed in', t.tenant_user_id IS NOT NULL, NULL FROM auth.users u WHERE u.id = acct AND u.last_sign_in_at IS NOT NULL
      UNION ALL SELECT a.created_at, 'asked', a.state <> 'no', a.said_name FROM home_asks a WHERE a.tenancy_id = t.id
      UNION ALL (SELECT m.sent_at, CASE WHEN m.from_role IN ('tenant', 'household') THEN 'from them' WHEN t.tenant_user_id IS NULL THEN 'cannot open' WHEN r.rang THEN 'rang' WHEN seen > m.sent_at THEN 'opened since' ELSE 'no ring' END,
                        m.from_role IN ('tenant', 'household') OR (t.tenant_user_id IS NOT NULL AND (coalesce(r.rang, false) OR coalesce(seen > m.sent_at, false))), m.from_role
                   FROM tenant_messages m LEFT JOIN LATERAL (SELECT bool_or(p.success_count > 0) AS rang FROM push_sends p WHERE p.instance_id = m.instance_id AND p.dedupe_key LIKE 'home:' || m.id || ':%') r ON true
                  WHERE m.tenancy_id = t.id ORDER BY m.sent_at DESC LIMIT 30)) x));
END $$;

/* For the site's own sender and nobody else, as phones_to_ring is (0406). The person is never named to a lock screen. */
CREATE OR REPLACE FUNCTION public.asks_to_ring(p_key uuid) RETURNS TABLE (instance_id uuid, once text, side text, home_id uuid, user_ids uuid[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH said AS (SELECT w.id, a.instance_id, a.user_id, w.from_role, w.sender FROM home_ask_words w JOIN home_asks a ON a.id = w.ask_id WHERE a.id = p_key AND w.sent_at > now() - interval '15 minutes'),
  hears AS (
    SELECT s.*, 'answered' AS side, s.user_id AS person FROM said s WHERE s.from_role <> 'tenant'
    UNION ALL
    SELECT s.*, 'newcomer', p.person FROM said s CROSS JOIN LATERAL (
      SELECT m.user_id AS person FROM instance_members m WHERE m.instance_id = s.instance_id AND m.role IN ('owner', 'admin')
      UNION SELECT i.claimed_by FROM property_access_invites i WHERE i.instance_id = s.instance_id AND NOT i.revoked AND i.role_label = 'manager' AND coalesce(i.scope_ref, '*') = '*' AND 'message.tenant' = ANY (i.capabilities)) p
     WHERE s.from_role = 'tenant')
  SELECT h.instance_id, 'home:' || h.id || ':' || h.side, h.side, NULL::uuid, array_agg(DISTINCT h.person) FROM hears h LEFT JOIN arrival_choices c ON c.user_id = h.person
   WHERE h.person IS NOT NULL AND h.person <> h.sender AND coalesce((c.rings ->> 'people')::boolean, true)
     AND NOT extract(dow FROM now() AT TIME ZONE 'America/Chicago')::int = ANY (coalesce(c.quiet_days, '{}'))
     AND NOT EXISTS (SELECT 1 FROM push_sends p WHERE p.instance_id = h.instance_id AND p.dedupe_key = 'home:' || h.id || ':' || h.side)
   GROUP BY h.instance_id, h.id, h.side LIMIT 60
$$;

REVOKE ALL ON FUNCTION public.ways_they_sign_in(uuid), public.home_that_matches(uuid, uuid), public.words_come_with_them(uuid, uuid, text), public.a_tenant_came_in(), public.account_of_the_tenant(uuid),
  public.asks_to_ring(uuid), public.answers_new_people(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.write_about_my_home(text, text, text), public.my_home_ask(), public.people_who_wrote(uuid), public.answer_somebody(uuid, text), public.connect_to_home(uuid, uuid, text, uuid), public.home_story(uuid),
  public.not_one_of_ours(uuid), public.who_is_in(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.write_about_my_home(text, text, text), public.my_home_ask(), public.people_who_wrote(uuid), public.answer_somebody(uuid, text), public.connect_to_home(uuid, uuid, text, uuid), public.home_story(uuid),
  public.not_one_of_ours(uuid), public.who_is_in(uuid) TO authenticated;
DO $$ BEGIN IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN GRANT EXECUTE ON FUNCTION public.asks_to_ring(uuid) TO service_role; END IF; END $$;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
COMMIT;
NOTIFY pgrst, 'reload schema';
