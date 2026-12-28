-- 0430: the team is everybody who works with us, not only those who have opened the app (DR-2484).
--
--   0404 listed a person only once they had signed in, so a manager invited this morning and every 1099 worker who had not
--   opened the app could not be picked. It also listed the reader's own second sign-in, and a sign-in address as a name.
--   Here: owners, managers, 1099 workers, those on call, anyone on a job, and the workers on record. Someone who has not opened
--   the app is picked like the rest: what was sent waits for them, and is theirs the moment they come in. A worker still picks
--   only from the owners and managers, and sees nobody's number.
BEGIN;
SET LOCAL check_function_bodies = off;

/* What the people who run these properties call this person. */
CREATE OR REPLACE FUNCTION public.name_on_the_team(p_instance uuid, p_user uuid) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  SELECT coalesce(
    (SELECT s.n FROM (SELECT m.display_name AS n, 1 AS r FROM instance_members m WHERE m.instance_id = p_instance AND m.user_id = p_user
                      UNION ALL SELECT i.display_name, 2 FROM property_access_invites i WHERE i.instance_id = p_instance AND i.claimed_by = p_user AND NOT i.revoked) s
      WHERE public.invited_name_ok(s.n, (SELECT u.email FROM auth.users u WHERE u.id = p_user)) ORDER BY s.r, length(s.n) DESC LIMIT 1),
    public.name_they_gave(p_user))
$$;

CREATE OR REPLACE FUNCTION public.everybody_i_can_tell(p_instance uuid) RETURNS TABLE (person uuid, name text, seat text, phone text, in_app boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  WITH me AS (SELECT public.property_seat(p_instance) AS seat, public.accounts_of_person(auth.uid()) AS ids),
  raw AS (
    SELECT m.user_id AS acct, m.user_id AS id, m.display_name AS nm, 'owner' AS seat, 1 AS rank, NULL::text AS ph, NULL::text AS mail
      FROM instance_members m WHERE m.instance_id = p_instance AND m.role IN ('owner', 'admin')
    UNION ALL
    SELECT coalesce(i.claimed_by, public.account_at(i.email)), i.id, i.display_name, CASE i.role_label WHEN 'manager' THEN 'manager' ELSE 'worker' END, CASE i.role_label WHEN 'manager' THEN 2 ELSE 3 END,
           coalesce(i.invited_phone, CASE WHEN i.email LIKE '%@phone.poetech.us' THEN split_part(i.email, '@', 1) END), CASE WHEN i.email NOT LIKE '%.poetech.us' THEN lower(i.email) END
      FROM property_access_invites i WHERE i.instance_id = p_instance AND NOT i.revoked AND i.role_label IN ('manager', 'field_worker')
    UNION ALL
    SELECT c.user_id, c.id, c.name, 'worker', 4, c.phone, NULL FROM work_order_crew c WHERE c.instance_id = p_instance
    UNION ALL
    SELECT NULL, k.id, k.name, 'worker', 5, k.phone, lower(nullif(btrim(k.email), '')) FROM contractors_1099 k
     WHERE k.instance_id = p_instance AND coalesce(k.direction, '') NOT IN ('inbound', 'receive', 'received', 'in', 'incoming') AND coalesce(k.status, 'active') NOT IN ('inactive', 'ended', 'archived', 'closed')),
  -- One person is one line: by account, then by number, then by email, then by name.
  joined AS (SELECT r.*, coalesce((SELECT l.primary_user FROM person_links l WHERE l.door_user = r.acct LIMIT 1), r.acct) AS who, public.phone10(r.ph) AS p10,
                    lower(regexp_replace(btrim(coalesce(r.nm, '')), '\s+', ' ', 'g')) AS nk FROM raw r),
  keyed AS (SELECT j.*, coalesce(j.who,
              (SELECT o.who FROM joined o WHERE o.who IS NOT NULL AND ((o.p10 IS NOT NULL AND o.p10 = j.p10) OR (o.mail IS NOT NULL AND o.mail = j.mail)) LIMIT 1),
              (SELECT a.user_id FROM account_phones a WHERE public.phone10(a.phone) = j.p10 LIMIT 1),
              (SELECT o.who FROM joined o WHERE o.who IS NOT NULL AND o.nk <> '' AND o.nk = j.nk LIMIT 1))::text AS k FROM joined j),
  final_ AS (SELECT q.*, coalesce(q.k, q.p10, q.mail, nullif(q.nk, ''), q.id::text) AS key FROM keyed q),
  one AS (
    SELECT f.key, min(f.rank) AS rank, (array_agg(f.seat ORDER BY f.rank))[1] AS seat,
           (array_agg(f.who ORDER BY f.rank) FILTER (WHERE f.who IS NOT NULL))[1] AS who, (array_agg(f.id ORDER BY f.rank, f.id))[1] AS id,
           (array_agg(f.nm ORDER BY f.rank, length(f.nm) DESC) FILTER (WHERE public.reads_as_a_name(f.nm, NULL)))[1] AS nm,
           (array_agg(f.p10 ORDER BY f.rank) FILTER (WHERE f.p10 IS NOT NULL))[1] AS ph
      FROM final_ f GROUP BY f.key)
  SELECT CASE WHEN seen.yes THEN o.who ELSE o.id END, coalesce(public.name_on_the_team(p_instance, o.who), o.nm, CASE WHEN me.seat <> 'worker' THEN o.ph END, 'No name yet'), o.seat,
         CASE WHEN me.seat <> 'worker' THEN coalesce(o.ph, (SELECT public.phone10(a.phone) FROM account_phones a WHERE a.user_id = o.who LIMIT 1)) END, seen.yes
    FROM one o CROSS JOIN me
    -- "In the app" is a seat, or an invitation taken up here.
    CROSS JOIN LATERAL (SELECT o.who IS NOT NULL AND (EXISTS (SELECT 1 FROM instance_members m WHERE m.instance_id = p_instance AND m.user_id = o.who)
        OR EXISTS (SELECT 1 FROM property_access_invites i WHERE i.instance_id = p_instance AND i.claimed_by = o.who AND NOT i.revoked)) AS yes) seen
   WHERE me.seat IS NOT NULL AND (o.who IS NULL OR o.who <> ALL (me.ids)) AND (me.seat <> 'worker' OR o.seat <> 'worker')
   ORDER BY o.rank, 2
$$;

/* Sent to the ones picked. Somebody who has not come in yet is written down by their invitation, and it becomes theirs when they do. */
CREATE OR REPLACE FUNCTION public.tell_these(p_instance uuid, p_body text, p_people uuid[]) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE seat text := public.property_seat(p_instance); ids uuid[]; names text;
BEGIN
  IF seat IS NULL THEN RAISE EXCEPTION 'only the people who run these properties write here' USING ERRCODE = 'insufficient_privilege'; END IF;
  SELECT array_agg(t.person), string_agg(t.name, ', ') INTO ids, names FROM public.everybody_i_can_tell(p_instance) t WHERE t.person = ANY (p_people);
  IF ids IS NULL THEN RAISE EXCEPTION 'choose who to tell' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO property_team_messages (instance_id, audience, to_users, to_names, sender_user_id, sender_name, from_role, body)
  VALUES (p_instance, 'some', ids, names, auth.uid(), public.name_on_the_team(p_instance, auth.uid()), seat, btrim(p_body));
  RETURN cardinality(ids);
END $$;

CREATE OR REPLACE FUNCTION public.what_waited_is_theirs() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.claimed_by IS NOT NULL AND NEW.claimed_by IS DISTINCT FROM OLD.claimed_by THEN
    UPDATE property_team_messages SET to_users = array_replace(to_users, NEW.id, NEW.claimed_by) WHERE instance_id = NEW.instance_id AND NEW.id = ANY (to_users);
  END IF;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS what_waited_is_theirs_t ON public.property_access_invites;
CREATE TRIGGER what_waited_is_theirs_t AFTER UPDATE OF claimed_by ON public.property_access_invites FOR EACH ROW EXECUTE FUNCTION public.what_waited_is_theirs();

/* Whoever sends is shown by name, by whichever road the message came. */
CREATE OR REPLACE FUNCTION public.sender_by_name() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.sender_user_id IS NOT NULL THEN NEW.sender_name := coalesce(public.name_on_the_team(NEW.instance_id, NEW.sender_user_id), NEW.sender_name); END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS sender_by_name_t ON public.property_team_messages;
CREATE TRIGGER sender_by_name_t BEFORE INSERT ON public.property_team_messages FOR EACH ROW EXECUTE FUNCTION public.sender_by_name();

REVOKE ALL ON FUNCTION public.name_on_the_team(uuid, uuid), public.what_waited_is_theirs(), public.sender_by_name() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.everybody_i_can_tell(uuid), public.tell_these(uuid, text, uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.everybody_i_can_tell(uuid), public.tell_these(uuid, text, uuid[]) TO authenticated;
COMMIT;
NOTIFY pgrst, 'reload schema';
