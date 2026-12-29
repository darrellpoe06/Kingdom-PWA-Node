-- 0438: somebody applying reads the owner's own rental rules, with an account or without one (DR-2505)
--
--   0200 asked a person with no account to name the office. The page never could, so the read was refused and "Before you apply" kept
--   the built-in rental criteria and fair housing for them, whatever the owner had changed. The rules are public words. This gives the newest ones the
--   Poe Properties office saved, from the space it saved them in (its own or the family's), and nothing else.
CREATE OR REPLACE FUNCTION public.public_rental_rules() RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_object_agg(key, jsonb_build_object('body', body, 'version', version, 'updated_at', updated_at)), '{}'::jsonb)
    FROM (SELECT DISTINCT ON (f.key) f.key, f.body, f.version, f.updated_at
            FROM product_forms f JOIN instances i ON i.id = f.instance_id
           WHERE f.product = 'properties' AND f.key IN ('rental-criteria', 'fair-housing') AND i.slug IN ('poe-properties', 'poe-family')
           ORDER BY f.key, f.updated_at DESC) newest
$$;
REVOKE ALL ON FUNCTION public.public_rental_rules() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_rental_rules() TO anon, authenticated;
NOTIFY pgrst, 'reload schema';
