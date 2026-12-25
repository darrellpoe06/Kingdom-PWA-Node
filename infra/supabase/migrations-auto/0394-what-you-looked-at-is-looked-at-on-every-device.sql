-- =============================================================================
-- 0394 -- what you looked at is looked at on every device (DR-2378)
-- =============================================================================
-- Darrell 2026-12-25: "Notifications dont leave after reviewing them"; "After clicking
-- on the notifications it keeps them at 65". The mark lived on one device, so the next
-- device rang it all again. One row per person: the ids they have looked at. An id
-- names a kind and a row ("feedback:<uuid>"); it carries no words and nobody's name.
-- IDEMPOTENT. Adds only.
-- =============================================================================
CREATE TABLE IF NOT EXISTS arrivals_looked_at (
  user_id    uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  ids        text[] NOT NULL DEFAULT '{}',
  changed_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE arrivals_looked_at ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON arrivals_looked_at FROM PUBLIC, anon, authenticated;

-- Adds this device's marks to the person's own and answers with all of them, the
-- newest 2,000 kept. Only ever the caller's own row.
CREATE OR REPLACE FUNCTION public.arrivals_look(p_ids text[] DEFAULT '{}')
RETURNS text[] LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
DECLARE me uuid := auth.uid(); fresh text[]; kept text[];
BEGIN
  IF me IS NULL THEN RETURN '{}'; END IF;
  SELECT coalesce(array_agg(DISTINCT left(x, 200)), '{}') INTO fresh
    FROM unnest((coalesce(p_ids, '{}'))[1:2000]) x WHERE x ~ '^[a-z-]+:.';
  SELECT ids INTO kept FROM arrivals_looked_at WHERE user_id = me FOR UPDATE;
  kept := coalesce(kept, '{}');
  IF fresh <@ kept THEN RETURN kept; END IF;
  kept := kept || (SELECT array_agg(x) FROM unnest(fresh) x WHERE NOT x = ANY (kept));
  kept := kept[greatest(1, cardinality(kept) - 1999):];
  INSERT INTO arrivals_looked_at (user_id, ids) VALUES (me, kept)
  ON CONFLICT (user_id) DO UPDATE SET ids = EXCLUDED.ids, changed_at = now();
  RETURN kept;
END $fn$;
REVOKE ALL ON FUNCTION public.arrivals_look(text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.arrivals_look(text[]) TO authenticated;
NOTIFY pgrst, 'reload schema';
