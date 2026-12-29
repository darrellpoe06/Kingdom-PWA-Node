-- 0450: the church's own lists are tied to the person's sign-in, by the office's yes (DR-2524).
--   The choir's list and each ministry's list hold a name and no cell, so nothing ever tied them to the person who signed in.
--   A name is only a likeness, and anybody may type any name: the office is shown the likeness, and the office says it is the same person.

/* First and last name, without the title: 'Bro. Sam Hill' and 'Sam Hill' are alike. One word alone is like nobody. */
CREATE OR REPLACE FUNCTION public.name_likeness(p_name text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  WITH w AS (SELECT array_remove(regexp_split_to_array(btrim(regexp_replace(lower(replace(coalesce(p_name, ''), '’', '''')), '[^a-z'' -]', ' ', 'g')), '\s+'), '') AS a),
  t AS (SELECT CASE WHEN array_length(a, 1) > 2 AND a[1] = ANY (ARRAY['bro', 'brother', 'sis', 'sister', 'min', 'minister', 'rev', 'reverend', 'pastor', 'elder', 'deacon', 'dea', 'deaconess', 'evangelist',
                 'missionary', 'mother', 'father', 'bishop', 'apostle', 'prophet', 'prophetess', 'dr', 'mr', 'mrs', 'ms', 'miss', 'usher', 'trustee']) THEN a[2:] ELSE a END AS a FROM w)
  SELECT CASE WHEN array_length(a, 1) >= 2 THEN a[1] || ' ' || a[array_length(a, 1)] END FROM t
$$;

/* Records of the church nobody's sign-in is tied to, beside each person whose name is alike. The church office alone. */
CREATE OR REPLACE FUNCTION public.church_same_names() RETURNS TABLE (user_id uuid, record_id uuid, place text, name text, part text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  WITH church AS (SELECT i.id FROM instances i WHERE i.slug = 'colg' AND i.instance_type = 'church' AND church_office(i.id)),
  people AS (SELECT m.user_id AS who, m.display_name AS nm FROM instance_members m JOIN church ON church.id = m.instance_id
             UNION SELECT m.user_id, name_they_gave(m.user_id) FROM instance_members m JOIN church ON church.id = m.instance_id
             UNION SELECT n.user_id, n.name FROM church_newcomers() n),
  rec AS (SELECT c.id, 'choir' AS place, c.display_name AS nm, c.choir_role AS part, c.instance_id FROM choir_members c JOIN church ON church.id = c.instance_id WHERE c.user_id IS NULL
          UNION ALL SELECT t.id, t.ministry, t.display_name, t.team_role, t.instance_id FROM ministry_members t JOIN church ON church.id = t.instance_id WHERE t.user_id IS NULL)
  SELECT DISTINCT p.who, r.id, r.place, r.nm, r.part FROM rec r JOIN people p ON name_likeness(p.nm) = name_likeness(r.nm)
   WHERE NOT (r.place = 'choir' AND EXISTS (SELECT 1 FROM choir_members c WHERE c.instance_id = r.instance_id AND c.user_id = ANY (accounts_of_person(p.who))))
     AND NOT EXISTS (SELECT 1 FROM ministry_members t WHERE t.instance_id = r.instance_id AND t.ministry = r.place AND t.user_id = ANY (accounts_of_person(p.who)))
   ORDER BY 3, 4 LIMIT 300
$$;

/* The office's yes: this record is this person. Only a likeness the office was shown, and only somebody already in the church. */
CREATE OR REPLACE FUNCTION public.tie_church_record(p_user uuid, p_record uuid) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE s record; church uuid;
BEGIN
  SELECT i.id INTO church FROM instances i WHERE i.slug = 'colg' AND i.instance_type = 'church' AND church_office(i.id);
  SELECT * INTO s FROM church_same_names() n WHERE n.user_id = p_user AND n.record_id = p_record;
  IF church IS NULL OR s.record_id IS NULL THEN RAISE EXCEPTION 'only the church office ties a record it was shown' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF NOT EXISTS (SELECT 1 FROM instance_members m WHERE m.instance_id = church AND m.user_id = p_user) THEN
    RAISE EXCEPTION 'bring them into the church first' USING ERRCODE = 'check_violation'; END IF;
  IF s.place = 'choir' THEN
    UPDATE choir_members SET user_id = p_user, claim_code = NULL, claim_expires = NULL, claimed_at = now() WHERE id = p_record AND user_id IS NULL;
  ELSE
    UPDATE ministry_members SET user_id = p_user WHERE id = p_record AND user_id IS NULL;
  END IF;
  INSERT INTO audit_log (instance_id, user_id, action, entity_type, entity_id, to_value, note)
  VALUES (church, auth.uid(), 'update', 'member', p_user, jsonb_build_object('record', p_record, 'place', s.place, 'name', s.name), 'tie_church_record');
  RETURN s.place;
END $$;

/* When each person who came made their account. The page said the first day the app began marking the church's door, which was later. */
CREATE OR REPLACE FUNCTION public.church_newcomers_since() RETURNS TABLE (user_id uuid, since timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  SELECT n.user_id, (SELECT min(u.created_at) FROM auth.users u WHERE u.id = ANY (accounts_of_person(n.user_id))) FROM church_newcomers() n
$$;

DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['church_same_names()', 'tie_church_record(uuid, uuid)', 'church_newcomers_since()'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
NOTIFY pgrst, 'reload schema';
