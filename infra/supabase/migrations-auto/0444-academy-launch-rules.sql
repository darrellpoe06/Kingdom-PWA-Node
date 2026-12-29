-- 0444: the Academy's launch rules (DR-2511). Academy tables only; no other door's sign-in or rows change.
--  1. A student's proved email address, written only by the server (students may update name, phone,
--     consent and the time of the change, and nothing else).
--  2. A record of each download, made before the file can be opened: the refund terms turn on it.
--  3. One table in chapter 3 that was stored as a header and a single run-together row. No book words here:
--     the row's own sentences are paired again, and only when there are exactly ten.
BEGIN;
SET LOCAL check_function_bodies = off;

ALTER TABLE public.academy_customers ADD COLUMN IF NOT EXISTS verified_email text;
ALTER TABLE public.academy_customers ADD COLUMN IF NOT EXISTS verify_sent_at timestamptz;

CREATE TABLE IF NOT EXISTS public.academy_downloads (
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id text NOT NULL,
  path       text NOT NULL,
  first_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, path)
);
ALTER TABLE public.academy_downloads ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.academy_downloads FROM anon, authenticated;
GRANT SELECT ON public.academy_downloads TO authenticated;
GRANT ALL ON public.academy_downloads TO service_role;
DROP POLICY IF EXISTS academy_downloads_read ON public.academy_downloads;
CREATE POLICY academy_downloads_read ON public.academy_downloads FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.academy_is_admin());

CREATE OR REPLACE FUNCTION public.academy_record_download(p_file uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  f record;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'academy_record_download: not signed in'; END IF;
  SELECT product_id, path INTO f FROM academy_product_files WHERE id = p_file;
  IF NOT FOUND OR NOT (academy_is_admin() OR academy_owns(f.product_id)) THEN
    RAISE EXCEPTION 'academy_record_download: this file is not on your account';
  END IF;
  INSERT INTO academy_downloads (user_id, product_id, path) VALUES (auth.uid(), f.product_id, f.path) ON CONFLICT DO NOTHING;
  RETURN p_file;
END $$;
REVOKE ALL ON FUNCTION public.academy_record_download(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.academy_record_download(uuid) TO authenticated;

DO $$
BEGIN
  IF to_regclass('storage.objects') IS NULL THEN RETURN; END IF;
  DROP POLICY IF EXISTS academy_product_object_read ON storage.objects;
  CREATE POLICY academy_product_object_read ON storage.objects FOR SELECT TO authenticated
    USING (bucket_id = 'academy-media'
           AND EXISTS (SELECT 1 FROM public.academy_product_files f WHERE f.path = storage.objects.name)
           AND EXISTS (SELECT 1 FROM public.academy_downloads d WHERE d.path = storage.objects.name AND d.user_id = auth.uid()));
EXCEPTION WHEN insufficient_privilege THEN
  RAISE NOTICE '0444: insufficient privilege on storage - add the product file read policy by hand';
END $$;

DO $$
DECLARE
  parts text[];
  rows_ text[];
  s     text[];
  i     integer;
  fixed boolean := false;
BEGIN
  SELECT regexp_split_to_array(body, E'\n\n') INTO parts FROM academy_lessons WHERE id = 'financial-freedom-c3-8';
  IF parts IS NULL THEN RETURN; END IF;
  FOR i IN 1 .. array_length(parts, 1) LOOP
    rows_ := string_to_array(parts[i], E'\n');
    CONTINUE WHEN array_length(rows_, 1) IS DISTINCT FROM 2 OR left(rows_[1], 1) <> '|' OR left(rows_[2], 1) <> '|';
    s := string_to_array(
      regexp_replace(btrim(regexp_replace(rows_[2], '\s*\|\s*', ' ', 'g')), '\.\s+', E'.\n', 'g'), E'\n');
    CONTINUE WHEN array_length(s, 1) IS DISTINCT FROM 10;
    parts[i] := rows_[1]
      || E'\n| ' || s[1] || ' | ' || s[2] || E' |\n| ' || s[3] || ' | ' || s[4] || E' |\n| ' || s[5] || ' | ' || s[6]
      || E' |\n| ' || s[7] || ' | ' || s[8] || E' |\n| ' || s[9] || ' | ' || s[10] || ' |';
    fixed := true;
  END LOOP;
  IF fixed THEN
    UPDATE academy_lessons SET body = array_to_string(parts, E'\n\n'), updated_at = now() WHERE id = 'financial-freedom-c3-8';
  END IF;
END $$;
COMMIT;
