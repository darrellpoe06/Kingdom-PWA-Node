-- 0374 SMOKE — a whole order is one save (DR-2308). Rolls back.
-- PASS prints 'PICTURE ORDER SMOKE: PASS'.
BEGIN;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, created_at, updated_at)
SELECT '00000000-0000-0000-0000-000000000000', ('00000000-0000-4000-a000-0000000' || k || '0374')::uuid, 'authenticated', 'authenticated', k || '374@test.local', '', now(), now()
  FROM unnest(ARRAY['a', 'c']) k ON CONFLICT (id) DO NOTHING;
INSERT INTO instances (id, slug, display_name, instance_type) VALUES ('00000000-0000-4000-b000-000000010374', 'order-374', 'Order', 'business') ON CONFLICT (id) DO NOTHING;
INSERT INTO instance_members (instance_id, user_id, role, display_name) VALUES ('00000000-0000-4000-b000-000000010374', '00000000-0000-4000-a000-0000000a0374', 'owner', 'Owner') ON CONFLICT DO NOTHING;
INSERT INTO rentals (id, instance_id, created_by, slug, display_name, address, unit, property_type, status, city, state) VALUES
  ('00000000-0000-4000-c000-0000000a0374', '00000000-0000-4000-b000-000000010374', '00000000-0000-4000-a000-0000000a0374', 'OR-1', 'One', '9941 Order Way', '', 'single-family', 'vacant', 'Champaign', 'IL'),
  ('00000000-0000-4000-c000-0000000b0374', '00000000-0000-4000-b000-000000010374', '00000000-0000-4000-a000-0000000a0374', 'OR-2', 'Two', '9942 Order Way', '', 'single-family', 'vacant', 'Champaign', 'IL');
INSERT INTO property_photos (id, instance_id, rental_ref, kind, caption, storage_path)
SELECT ('00000000-0000-4000-d000-0000000' || k || '0374')::uuid, '00000000-0000-4000-b000-000000010374',
       CASE WHEN k = 'd' THEN '00000000-0000-4000-c000-0000000b0374' ELSE '00000000-0000-4000-c000-0000000a0374' END::uuid, 'listing', k, 'data:image/jpeg;base64,AAAA'
  FROM unnest(ARRAY['a', 'b', 'c', 'd']) k;
CREATE OR REPLACE FUNCTION pg_temp.arranges(_who text) RETURNS integer LANGUAGE plpgsql AS $$
DECLARE n integer;
BEGIN
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-a000-0000000' || _who || '0374', 'role', 'authenticated')::text, true);
  n := public.arrange_photos('00000000-0000-4000-c000-0000000a0374', ARRAY['00000000-0000-4000-d000-0000000c0374', '00000000-0000-4000-d000-0000000a0374', '00000000-0000-4000-d000-0000000b0374', '00000000-0000-4000-d000-0000000d0374']::uuid[], 10);
  PERFORM set_config('role', 'postgres', true); PERFORM set_config('request.jwt.claims', '', true);
  RETURN n;
END $$;
DO $$
BEGIN
  IF pg_temp.arranges('c') <> 0 THEN RAISE EXCEPTION 'PICTURE ORDER SMOKE FAIL: a stranger arranged pictures'; END IF;
  IF pg_temp.arranges('a') <> 3 THEN RAISE EXCEPTION 'PICTURE ORDER SMOKE FAIL: not exactly this home''s three'; END IF;
  IF (SELECT string_agg(caption, '' ORDER BY sort_order) FROM property_photos WHERE rental_ref = '00000000-0000-4000-c000-0000000a0374') <> 'cab' THEN RAISE EXCEPTION 'PICTURE ORDER SMOKE FAIL: the order is wrong'; END IF;
  IF (SELECT sort_order FROM property_photos WHERE caption = 'd' AND rental_ref = '00000000-0000-4000-c000-0000000b0374') IS NOT NULL THEN RAISE EXCEPTION 'PICTURE ORDER SMOKE FAIL: another home was touched'; END IF;
  RAISE NOTICE 'PICTURE ORDER SMOKE: PASS';
END $$;
ROLLBACK;
