-- =============================================================================
-- 0484 -- The house machine has a private shelf to pick its own small files up from (DR-2624)
-- =============================================================================
-- Darrell 2026-12-31: "What happened to our African American voices that we had that we were supposed to have in
-- here by now?" The voice maker reached the house; the twelve small files that ARE the voices did not, because the
-- only road to the house was the public repository, and nobody's voice goes there. This shelf is the private road:
-- nobody signed in or signed out can see it, count it or write to it. Only the house's own key reads it.
CREATE TABLE IF NOT EXISTS public.house_files (
  name text PRIMARY KEY CHECK (name ~ '^[a-z0-9-]+/[a-z0-9-]+\.[a-z0-9]+$'),
  sha256 text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  body text NOT NULL CHECK (length(body) BETWEEN 4 AND 90000),  -- base64
  put_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.house_files ENABLE ROW LEVEL SECURITY;
-- No policy, on purpose: row security answers nobody, and the grants are taken away as well.
REVOKE ALL ON public.house_files FROM PUBLIC;
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN REVOKE ALL ON public.house_files FROM anon; END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN REVOKE ALL ON public.house_files FROM authenticated; END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN REVOKE ALL ON public.house_files FROM service_role; GRANT SELECT ON public.house_files TO service_role; END IF;
END $$;
COMMENT ON TABLE public.house_files IS 'Small files the house machine picks up for itself (DR-2624). Service key only; no person reads it from the app.';
