-- 0415: the Academy's own accounts and walls (DR-2456).
--
-- Additive: new academy_* tables, one private storage bucket, and one new clause in
-- join_default_instance so that somebody who registered for the Academy, and belongs to
-- no instance, is not given a family app. Nobody who has a row today is affected: the
-- clause reads academy_customers, which starts empty.
--
--   a visitor        reads published products and prices
--   a customer       reads their own profile, purchases, progress, notes and answers
--   an owner of a    reads that course's published lessons and media; a bundle counts
--     product        for every product inside it
--   an admin         manages products, lessons, media, purchases and customer profiles,
--                    and never reads worksheet answers or notes
--   nobody signed in can grant themselves a purchase: only an admin or the payment server.
BEGIN;
SET LOCAL check_function_bodies = off;

-- Mirrors ADMIN_EMAILS in app/src/lib/admin-allowlist.js (pinned by a test).
CREATE OR REPLACE FUNCTION public.academy_is_admin() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  SELECT EXISTS (SELECT 1 FROM auth.users u
                  WHERE u.id = auth.uid()
                    AND lower(coalesce(u.email, '')) IN
                        ('darrellpoe06@gmail.com', 'mrspoe06@gmail.com', '15636502416@phone.poetech.us'))
$$;
REVOKE ALL ON FUNCTION public.academy_is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.academy_is_admin() TO authenticated, service_role;

CREATE TABLE IF NOT EXISTS public.academy_customers (
  user_id           uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name         text NOT NULL DEFAULT '' CHECK (length(full_name) <= 120),
  phone             text NOT NULL DEFAULT '' CHECK (length(phone) <= 40),
  marketing_consent boolean NOT NULL DEFAULT false,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.academy_products (
  id          text PRIMARY KEY,
  kind        text NOT NULL CHECK (kind IN ('course','bundle','ebook','audiobook','workbook','physical_book')),
  title       text NOT NULL,
  price_cents integer NOT NULL CHECK (price_cents >= 0),
  includes    text[] NOT NULL DEFAULT '{}',
  status      text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.academy_entitlements (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id text NOT NULL REFERENCES public.academy_products(id),
  source     text NOT NULL DEFAULT 'purchase' CHECK (source IN ('purchase','grant')),
  order_ref  text,
  granted_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz,
  UNIQUE (user_id, product_id)
);

-- Does the caller hold this product, directly or inside a bundle they hold?
CREATE OR REPLACE FUNCTION public.academy_owns(p_product text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM academy_entitlements e JOIN academy_products p ON p.id = e.product_id
     WHERE e.user_id = auth.uid() AND e.revoked_at IS NULL
       AND (e.product_id = p_product OR p_product = ANY (p.includes)))
$$;
REVOKE ALL ON FUNCTION public.academy_owns(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.academy_owns(text) TO authenticated, service_role;

CREATE TABLE IF NOT EXISTS public.academy_lessons (
  id           text PRIMARY KEY,
  course_id    text NOT NULL REFERENCES public.academy_products(id),
  chapter      integer NOT NULL CHECK (chapter > 0),
  position     integer NOT NULL DEFAULT 0,
  title        text NOT NULL,
  body         text NOT NULL DEFAULT '',
  status       text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  free_preview boolean NOT NULL DEFAULT false,
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.academy_media (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id    text NOT NULL REFERENCES public.academy_lessons(id) ON DELETE CASCADE,
  kind         text NOT NULL CHECK (kind IN ('audio','video','captions','document')),
  path         text NOT NULL UNIQUE,
  downloadable boolean NOT NULL DEFAULT false,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.academy_progress (
  user_id          uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id        text NOT NULL REFERENCES public.academy_lessons(id) ON DELETE CASCADE,
  position_seconds integer NOT NULL DEFAULT 0 CHECK (position_seconds >= 0),
  completed_at     timestamptz,
  updated_at       timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS public.academy_notes (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id  text NOT NULL REFERENCES public.academy_lessons(id) ON DELETE CASCADE,
  kind       text NOT NULL DEFAULT 'note' CHECK (kind IN ('note','bookmark')),
  body       text NOT NULL DEFAULT '' CHECK (length(body) <= 8000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.academy_worksheet_answers (
  user_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  worksheet_key text NOT NULL CHECK (length(worksheet_key) <= 200),
  answers       jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (pg_column_size(answers) <= 65536),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, worksheet_key)
);

ALTER TABLE public.academy_customers         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_products          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_entitlements      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_lessons           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_media             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_progress          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_notes             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_worksheet_answers ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.academy_customers, public.academy_products, public.academy_entitlements,
  public.academy_lessons, public.academy_media, public.academy_progress, public.academy_notes,
  public.academy_worksheet_answers FROM anon, authenticated;
GRANT SELECT ON public.academy_products TO anon;
GRANT SELECT ON public.academy_customers TO authenticated;
GRANT UPDATE (full_name, phone, marketing_consent, updated_at) ON public.academy_customers TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.academy_products, public.academy_entitlements,
  public.academy_lessons, public.academy_media, public.academy_progress, public.academy_notes,
  public.academy_worksheet_answers TO authenticated;
GRANT ALL ON public.academy_customers, public.academy_products, public.academy_entitlements,
  public.academy_lessons, public.academy_media, public.academy_progress, public.academy_notes,
  public.academy_worksheet_answers TO service_role;

DROP POLICY IF EXISTS academy_customers_read ON public.academy_customers;
CREATE POLICY academy_customers_read ON public.academy_customers FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.academy_is_admin());
DROP POLICY IF EXISTS academy_customers_update_own ON public.academy_customers;
CREATE POLICY academy_customers_update_own ON public.academy_customers FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS academy_products_read_published ON public.academy_products;
CREATE POLICY academy_products_read_published ON public.academy_products FOR SELECT TO anon, authenticated
  USING (status = 'published');
DROP POLICY IF EXISTS academy_products_admin ON public.academy_products;
CREATE POLICY academy_products_admin ON public.academy_products FOR ALL TO authenticated
  USING (public.academy_is_admin()) WITH CHECK (public.academy_is_admin());

DROP POLICY IF EXISTS academy_entitlements_read_own ON public.academy_entitlements;
CREATE POLICY academy_entitlements_read_own ON public.academy_entitlements FOR SELECT TO authenticated
  USING (user_id = auth.uid());
DROP POLICY IF EXISTS academy_entitlements_admin ON public.academy_entitlements;
CREATE POLICY academy_entitlements_admin ON public.academy_entitlements FOR ALL TO authenticated
  USING (public.academy_is_admin()) WITH CHECK (public.academy_is_admin());

DROP POLICY IF EXISTS academy_lessons_read_owned ON public.academy_lessons;
CREATE POLICY academy_lessons_read_owned ON public.academy_lessons FOR SELECT TO authenticated
  USING (status = 'published' AND (free_preview OR public.academy_owns(course_id)));
DROP POLICY IF EXISTS academy_lessons_admin ON public.academy_lessons;
CREATE POLICY academy_lessons_admin ON public.academy_lessons FOR ALL TO authenticated
  USING (public.academy_is_admin()) WITH CHECK (public.academy_is_admin());

-- A media row is visible exactly when its lesson is (the lesson's own policy applies inside).
DROP POLICY IF EXISTS academy_media_read ON public.academy_media;
CREATE POLICY academy_media_read ON public.academy_media FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.academy_lessons l WHERE l.id = lesson_id));
DROP POLICY IF EXISTS academy_media_admin ON public.academy_media;
CREATE POLICY academy_media_admin ON public.academy_media FOR ALL TO authenticated
  USING (public.academy_is_admin()) WITH CHECK (public.academy_is_admin());

-- Progress and notes: the person's own, and only on a lesson they can read. Admins see progress, not notes.
DROP POLICY IF EXISTS academy_progress_own ON public.academy_progress;
CREATE POLICY academy_progress_own ON public.academy_progress FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.academy_lessons l WHERE l.id = lesson_id));
DROP POLICY IF EXISTS academy_progress_admin_read ON public.academy_progress;
CREATE POLICY academy_progress_admin_read ON public.academy_progress FOR SELECT TO authenticated
  USING (public.academy_is_admin());

DROP POLICY IF EXISTS academy_notes_own ON public.academy_notes;
CREATE POLICY academy_notes_own ON public.academy_notes FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.academy_lessons l WHERE l.id = lesson_id));

DROP POLICY IF EXISTS academy_worksheets_own ON public.academy_worksheet_answers;
CREATE POLICY academy_worksheets_own ON public.academy_worksheet_answers FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Registration: the signed-in person marks themself an Academy customer. Nothing else is made.
CREATE OR REPLACE FUNCTION public.academy_register(p_full_name text DEFAULT '', p_marketing boolean DEFAULT false)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me uuid := auth.uid();
BEGIN
  IF me IS NULL OR coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) THEN
    RAISE EXCEPTION 'academy_register: not signed in';
  END IF;
  INSERT INTO academy_customers (user_id, full_name, marketing_consent)
    VALUES (me, left(trim(coalesce(p_full_name, '')), 120), coalesce(p_marketing, false))
    ON CONFLICT (user_id) DO NOTHING;
  RETURN me;
END $$;
REVOKE ALL ON FUNCTION public.academy_register(text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.academy_register(text, boolean) TO authenticated;

-- The proposed catalog. All drafts: nothing is visible to a visitor until an admin publishes it.
INSERT INTO public.academy_products (id, kind, title, price_cents, includes) VALUES
  ('financial-freedom', 'course',        'Financial Freedom God’s Way',                          19700, '{}'),
  ('homeowner',         'course',        'Becoming a Homeowner',                                  9700, '{}'),
  ('investor',          'course',        'Becoming a Real Estate Investor',                      39700, '{}'),
  ('empire',            'course',        'Building Your Real Estate Empire',                     49700, '{}'),
  ('legacy',            'course',        'Protecting Your Wealth and Legacy',                    19700, '{}'),
  ('printed',           'physical_book', 'From Property to Prosperity — Printed Book',            5900, '{}'),
  ('digital',           'ebook',         'From Property to Prosperity — Digital Book',            3900, '{}'),
  ('audio',             'audiobook',     'From Property to Prosperity — Audiobook',               4900, '{}'),
  ('workbook',          'workbook',      'Interactive Workbook',                                  2900, '{}'),
  ('collection',        'bundle',        'Complete Book Collection',                             12900,
     '{printed,digital,audio,workbook}'),
  ('complete-academy',  'bundle',        'Complete Academy Experience',                          99700,
     '{financial-freedom,homeowner,investor,empire,legacy,digital,workbook}')
ON CONFLICT (id) DO NOTHING;

-- Private media: no public URL exists. A file is readable only through a media row the caller can see.
DO $$
BEGIN
  IF to_regclass('storage.buckets') IS NULL OR to_regclass('storage.objects') IS NULL THEN
    RAISE NOTICE '0415: storage is not set up on this box yet - academy-media not created';
    RETURN;
  END IF;
  INSERT INTO storage.buckets (id, name, public) VALUES ('academy-media', 'academy-media', false)
    ON CONFLICT (id) DO NOTHING;
  UPDATE storage.buckets SET public = false WHERE id = 'academy-media';
  DROP POLICY IF EXISTS academy_media_object_read ON storage.objects;
  CREATE POLICY academy_media_object_read ON storage.objects FOR SELECT TO authenticated
    USING (bucket_id = 'academy-media' AND (public.academy_is_admin()
           OR EXISTS (SELECT 1 FROM public.academy_media m WHERE m.path = storage.objects.name)));
  DROP POLICY IF EXISTS academy_media_object_write ON storage.objects;
  CREATE POLICY academy_media_object_write ON storage.objects FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'academy-media' AND public.academy_is_admin());
  DROP POLICY IF EXISTS academy_media_object_change ON storage.objects;
  CREATE POLICY academy_media_object_change ON storage.objects FOR UPDATE TO authenticated
    USING (bucket_id = 'academy-media' AND public.academy_is_admin())
    WITH CHECK (bucket_id = 'academy-media' AND public.academy_is_admin());
  DROP POLICY IF EXISTS academy_media_object_delete ON storage.objects;
  CREATE POLICY academy_media_object_delete ON storage.objects FOR DELETE TO authenticated
    USING (bucket_id = 'academy-media' AND public.academy_is_admin());
EXCEPTION WHEN insufficient_privilege THEN
  RAISE NOTICE '0415: insufficient privilege on storage - create academy-media (PRIVATE) by hand';
END $$;

-- join_default_instance as 0140 left it, plus clause (a2).
CREATE OR REPLACE FUNCTION public.join_default_instance(display_name_in text DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_user_id      uuid := auth.uid();
  v_user_email   text;
  v_instance_id  uuid;
  v_display_name text;
  v_existing     uuid;
  v_slug         text;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'join_default_instance: not authenticated';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(v_user_id::text, 0));

  SELECT im.instance_id INTO v_existing
    FROM instance_members im
    JOIN instances i ON i.id = im.instance_id
   WHERE im.user_id = v_user_id AND i.instance_type <> 'church'
   ORDER BY CASE WHEN i.instance_type = 'family' THEN 0 ELSE 1 END,
            im.joined_at ASC,
            i.id ASC
   LIMIT 1;
  IF v_existing IS NOT NULL THEN
    RETURN v_existing;
  END IF;

  SELECT lower(coalesce(email, '')) INTO v_user_email FROM auth.users WHERE id = v_user_id;
  v_display_name := COALESCE(
    NULLIF(trim(display_name_in), ''),
    NULLIF(split_part(v_user_email, '@', 1), ''),
    'Member'
  );

  -- (a) Founder allowlist -> the shared poe-family instance (BOOTSTRAP seed).
  --     0140: the Governor's phone-pin synthetic email joins the list — the
  --     phone door and the gmail door are the same person (DR-0172).
  IF v_user_email IN (
    'darrellpoe06@gmail.com',
    'mrspoe06@gmail.com',
    'christina@tlctherapysolutions.com',
    'darrellpoejr@gmail.com',
    '15636502416@phone.poetech.us'
  ) THEN
    SELECT id INTO v_instance_id FROM instances WHERE slug = 'poe-family';
    IF v_instance_id IS NULL THEN
      RAISE EXCEPTION 'join_default_instance: poe-family instance not seeded';
    END IF;
    INSERT INTO instance_members (instance_id, user_id, role, display_name)
      VALUES (v_instance_id, v_user_id, 'member', v_display_name)
      ON CONFLICT (instance_id, user_id) DO NOTHING;
    RETURN v_instance_id;
  END IF;

  -- (a2) 0415: registered for the Academy and belongs to nothing -> no family app.
  --     Anyone with any membership (a church member, say) takes the road below, unchanged.
  --     The sign-up flag counts too, so the app's first call after email verification cannot
  --     beat academy_register. The flag only ever narrows what its own holder is given.
  IF (EXISTS (SELECT 1 FROM academy_customers c WHERE c.user_id = v_user_id)
      OR EXISTS (SELECT 1 FROM auth.users u
                  WHERE u.id = v_user_id AND to_jsonb(u) -> 'raw_user_meta_data' ->> 'signup' = 'academy'))
     AND NOT EXISTS (SELECT 1 FROM instance_members m WHERE m.user_id = v_user_id) THEN
    RETURN NULL;
  END IF;

  -- (b) [REMOVED — DR-0187] the old bare-email invite auto-grant lived here.
  -- Membership from an invite now requires claim_invite + confirm_invite.

  -- (c) Everyone else -> their OWN isolated instance, owned by them.
  v_slug := 'u-' || replace(v_user_id::text, '-', '');
  INSERT INTO instances (slug, display_name, instance_type)
    VALUES (v_slug, v_display_name, 'family')
    ON CONFLICT (slug) DO NOTHING;
  SELECT id INTO v_instance_id FROM instances WHERE slug = v_slug;
  INSERT INTO instance_members (instance_id, user_id, role, display_name)
    VALUES (v_instance_id, v_user_id, 'owner', v_display_name)
    ON CONFLICT (instance_id, user_id) DO NOTHING;
  RETURN v_instance_id;
END;
$$;
GRANT EXECUTE ON FUNCTION public.join_default_instance(text) TO authenticated;

COMMIT;
