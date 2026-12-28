-- 0426: the files a buyer downloads (digital book, workbook, audiobook) and a shipped mark on orders.
-- A file is readable only by someone who holds its product, directly or inside a bundle. Additive.
BEGIN;
SET LOCAL check_function_bodies = off;

CREATE TABLE IF NOT EXISTS public.academy_product_files (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id text NOT NULL REFERENCES public.academy_products(id),
  path       text NOT NULL UNIQUE,
  label      text NOT NULL CHECK (length(label) BETWEEN 1 AND 200),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.academy_product_files ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.academy_product_files FROM anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.academy_product_files TO authenticated;
GRANT ALL ON public.academy_product_files TO service_role;
DROP POLICY IF EXISTS academy_product_files_read ON public.academy_product_files;
CREATE POLICY academy_product_files_read ON public.academy_product_files FOR SELECT TO authenticated
  USING (public.academy_is_admin() OR public.academy_owns(product_id));
DROP POLICY IF EXISTS academy_product_files_admin ON public.academy_product_files;
CREATE POLICY academy_product_files_admin ON public.academy_product_files FOR ALL TO authenticated
  USING (public.academy_is_admin()) WITH CHECK (public.academy_is_admin());

ALTER TABLE public.academy_orders ADD COLUMN IF NOT EXISTS shipped_at timestamptz;
GRANT UPDATE (shipped_at) ON public.academy_orders TO authenticated;
DROP POLICY IF EXISTS academy_orders_ship ON public.academy_orders;
CREATE POLICY academy_orders_ship ON public.academy_orders FOR UPDATE TO authenticated
  USING (public.academy_is_admin()) WITH CHECK (public.academy_is_admin());

DO $$
BEGIN
  IF to_regclass('storage.objects') IS NULL THEN RETURN; END IF;
  DROP POLICY IF EXISTS academy_product_object_read ON storage.objects;
  CREATE POLICY academy_product_object_read ON storage.objects FOR SELECT TO authenticated
    USING (bucket_id = 'academy-media'
           AND EXISTS (SELECT 1 FROM public.academy_product_files f WHERE f.path = storage.objects.name));
EXCEPTION WHEN insufficient_privilege THEN
  RAISE NOTICE '0426: insufficient privilege on storage - add the product file read policy by hand';
END $$;
COMMIT;
