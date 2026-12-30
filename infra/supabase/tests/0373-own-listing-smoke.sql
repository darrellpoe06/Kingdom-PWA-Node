-- 0373 SMOKE — the family edits its own listing (DR-2307). Rolls back.
-- PASS prints 'OWN LISTING SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0373')::uuid, 'authenticated', 'authenticated', k || '373@test.local', '', now(), now()
  FROM unnest(ARRAY['a', 'b', 'c']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010373', 'own-listing-373', 'Own Listing', 'business') ON CONFLICT (id) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ('00000000-0000-4000-b000-000000010373', '00000000-0000-4000-a000-0000000a0373', 'owner', 'Owner') ON CONFLICT DO NOTHING;
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, unit, property_type, status, city, state, monthly_rent, listed_rent, listed_at) VALUES
  ('00000000-0000-4000-c000-0000000a0373', '00000000-0000-4000-b000-000000010373', '00000000-0000-4000-a000-0000000a0373', 'OL-1', 'Shown', '9931 Own Listing Way', '', 'single-family', 'vacant', 'Champaign', 'IL', 900, 900, now()),
  ('00000000-0000-4000-c000-0000000b0373', '00000000-0000-4000-b000-000000010373', '00000000-0000-4000-a000-0000000a0373', 'OL-2', 'Not shown', '9932 Own Listing Way', '', 'single-family', 'vacant', 'Champaign', 'IL', 900, 900, NULL);

CREATE OR REPLACE FUNCTION pg_temp.be(_who text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config('role', CASE WHEN _who = 'anon' THEN 'anon' WHEN _who = 'postgres' THEN 'postgres' ELSE 'authenticated' END, true);
  PERFORM set_config('request.jwt.claims', CASE WHEN length(_who) = 1 THEN json_build_object('sub', '00000000-0000-4000-a000-0000000' || _who || '0373', 'role', 'authenticated')::text ELSE '' END, true);
END $$;
CREATE OR REPLACE FUNCTION pg_temp.saves(_who text, _patch jsonb) RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE r jsonb;
BEGIN
  PERFORM pg_temp.be(_who);
  BEGIN
    r := public.save_listing('00000000-0000-4000-c000-0000000a0373', _patch);
    PERFORM pg_temp.be('postgres'); RETURN r IS NOT NULL;
  EXCEPTION WHEN insufficient_privilege OR check_violation THEN
    PERFORM pg_temp.be('postgres'); RETURN false;
  END;
END $$;
DO $$
DECLARE n int; r rentals;
BEGIN
  IF NOT pg_temp.saves('a', '{"listed_note":"Front porch and a fenced yard.","monthly_rent":950,"listing_lines":[{"id":"note"},{"id":"rent"},{"id":"utilities","hide":true},{"id":"own-1","text":"Quiet street."}]}') THEN RAISE EXCEPTION 'OWN LISTING SMOKE FAIL: the owner could not save'; END IF;
  SELECT * INTO r FROM rentals WHERE slug = 'OL-1';
  IF r.listed_rent <> 950 OR r.listed_note <> 'Front porch and a fenced yard.' OR r.notes NOT LIKE '%Edited — the listing%' THEN RAISE EXCEPTION 'OWN LISTING SMOKE FAIL: saved [% % %]', r.listed_rent, r.listed_note, r.notes; END IF;

  IF pg_temp.saves('c', '{"listed_note":"x"}') THEN RAISE EXCEPTION 'OWN LISTING SMOKE FAIL: a stranger saved'; END IF;
  IF pg_temp.saves('anon', '{"listed_note":"x"}') THEN RAISE EXCEPTION 'OWN LISTING SMOKE FAIL: a visitor saved'; END IF;
  IF pg_temp.saves('b', '{"listed_note":"x"}') THEN RAISE EXCEPTION 'OWN LISTING SMOKE FAIL: saved before being a manager'; END IF;
  INSERT INTO property_access_invites (instance_id, email, role_label, scope_ref, capabilities, display_name, invited_by, claimed_at, claimed_by)
    VALUES ('00000000-0000-4000-b000-000000010373', 'b373@test.local', 'manager', 'OL-2', '{}', 'Manager', '00000000-0000-4000-a000-0000000a0373', now(), '00000000-0000-4000-a000-0000000b0373');
  IF pg_temp.saves('b', '{"listed_note":"x"}') THEN RAISE EXCEPTION 'OWN LISTING SMOKE FAIL: a manager of another home saved this one'; END IF;
  UPDATE property_access_invites SET scope_ref = '*' WHERE email = 'b373@test.local';
  IF NOT pg_temp.saves('b', '{"listed_note":"The manager wrote this."}') THEN RAISE EXCEPTION 'OWN LISTING SMOKE FAIL: the manager could not save'; END IF;

  -- Only the listing's own columns, whatever is sent; and only the shape we know.
  IF pg_temp.saves('b', '{"tenant_name":"x"}') OR pg_temp.saves('a', '{"display_name":" "}') OR pg_temp.saves('a', '{"monthly_rent":0}')
     OR pg_temp.saves('a', '{"listing_lines":{"id":"rent"}}') OR pg_temp.saves('a', '{"listing_lines":[{"id":"<b>"}]}') THEN RAISE EXCEPTION 'OWN LISTING SMOKE FAIL: something that is not a listing was saved'; END IF;

  -- A visitor reads the words of an advertised door and of no other.
  UPDATE rentals SET listing_lines = '[{"id":"note"}]' WHERE slug = 'OL-2';
  PERFORM pg_temp.be('anon');
  SELECT count(*) INTO n FROM public.public_listing_lines() WHERE id IN ('00000000-0000-4000-c000-0000000a0373', '00000000-0000-4000-c000-0000000b0373');
  PERFORM pg_temp.be('postgres');
  IF n <> 1 THEN RAISE EXCEPTION 'OWN LISTING SMOKE FAIL: a visitor reads % listings, expected 1', n; END IF;

  -- Back to the usual card.
  IF NOT pg_temp.saves('a', '{"listing_lines":null}') THEN RAISE EXCEPTION 'OWN LISTING SMOKE FAIL: could not go back'; END IF;
  IF (SELECT listing_lines FROM rentals WHERE slug = 'OL-1') IS NOT NULL THEN RAISE EXCEPTION 'OWN LISTING SMOKE FAIL: the usual card did not come back'; END IF;
  RAISE NOTICE 'OWN LISTING SMOKE: PASS';
END $$;
ROLLBACK;
