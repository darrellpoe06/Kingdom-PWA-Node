-- =============================================================================
-- 0467 -- clothes for people in need: what came in, who it went to (DR-2586)
-- =============================================================================
-- Darrell, 2026-12-31, for Deacon Clarence Smith: "take inventory of what he receives,
-- when he receives it, how he receives it, pictures... give it away... name... how we know
-- them... when they came in, what we were able to give them, and how often... spread them
-- out in ways that make the community feel appreciated."
--   1. church_clothes_in: each thing, or bundle of the same thing, that came in.
--   2. church_neighbors: the person helped. A first name is enough. A phone, a last name and
--      a place are kept only when they are given.
--   3. church_clothes_out: what went to whom, and when. More than is left cannot be given,
--      and two people giving at once cannot give the same coat.
--   4. Opened by its own area, "clothes", and by the church's owner and administrators.
--      Nobody else in the church reads who was helped. Pictures are of clothes, on a
--      private shelf with the same rule.
-- IDEMPOTENT. ADDITIVE.
-- =============================================================================
BEGIN;
CREATE TABLE IF NOT EXISTS public.church_clothes_in (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  came_on     date NOT NULL DEFAULT (now() AT TIME ZONE 'America/Chicago')::date,
  what        text NOT NULL CHECK (char_length(btrim(what)) BETWEEN 1 AND 120),
  who_for     text NOT NULL DEFAULT 'anyone' CHECK (who_for IN ('men', 'women', 'boys', 'girls', 'baby', 'anyone')),
  size        text NOT NULL DEFAULT '' CHECK (char_length(size) <= 40),
  how_many    integer NOT NULL DEFAULT 1 CHECK (how_many BETWEEN 1 AND 5000),
  how_came    text NOT NULL DEFAULT 'dropped_off' CHECK (how_came IN ('dropped_off', 'picked_up', 'drive', 'bought', 'other')),
  from_who    text NOT NULL DEFAULT '' CHECK (char_length(from_who) <= 160),
  note        text NOT NULL DEFAULT '' CHECK (char_length(note) <= 600),
  pictures    text[] NOT NULL DEFAULT '{}' CHECK (cardinality(pictures) <= 6),
  made_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid(),
  made_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS church_clothes_in_idx ON public.church_clothes_in (instance_id, came_on DESC);
CREATE TABLE IF NOT EXISTS public.church_neighbors (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  first_name  text NOT NULL CHECK (char_length(btrim(first_name)) BETWEEN 1 AND 80),
  last_name   text NOT NULL DEFAULT '' CHECK (char_length(last_name) <= 80),
  reach       text NOT NULL DEFAULT '' CHECK (char_length(reach) <= 160),
  staying     text NOT NULL DEFAULT 'unknown' CHECK (staying IN ('home', 'with_others', 'shelter', 'outside', 'unknown')),
  place       text NOT NULL DEFAULT '' CHECK (char_length(place) <= 160),
  how_known   text NOT NULL DEFAULT '' CHECK (char_length(how_known) <= 300),
  sizes       text NOT NULL DEFAULT '' CHECK (char_length(sizes) <= 160),
  met_on      date NOT NULL DEFAULT (now() AT TIME ZONE 'America/Chicago')::date,
  forgotten_at timestamptz,
  made_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid(),
  made_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS church_neighbors_idx ON public.church_neighbors (instance_id, first_name);
CREATE TABLE IF NOT EXISTS public.church_clothes_out (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_id uuid NOT NULL REFERENCES public.instances(id) ON DELETE CASCADE,
  neighbor_id uuid NOT NULL REFERENCES public.church_neighbors(id) ON DELETE CASCADE,
  thing_id    uuid REFERENCES public.church_clothes_in(id) ON DELETE RESTRICT, -- NULL: it was never written down when it came in
  what        text NOT NULL CHECK (char_length(btrim(what)) BETWEEN 1 AND 120),
  how_many    integer NOT NULL CHECK (how_many BETWEEN 1 AND 500),
  given_on    date NOT NULL DEFAULT (now() AT TIME ZONE 'America/Chicago')::date,
  given_by    uuid REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid(),
  made_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS church_clothes_out_neighbor_idx ON public.church_clothes_out (neighbor_id, given_on DESC);
CREATE INDEX IF NOT EXISTS church_clothes_out_thing_idx ON public.church_clothes_out (thing_id);
CREATE INDEX IF NOT EXISTS church_clothes_out_idx ON public.church_clothes_out (instance_id, given_on DESC);

ALTER TABLE public.church_clothes_in ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_neighbors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_clothes_out ENABLE ROW LEVEL SECURITY;
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['church_clothes_in', 'church_neighbors', 'church_clothes_out'] LOOP
    EXECUTE format('REVOKE ALL ON public.%I FROM anon, authenticated', t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_keeps', t);
    EXECUTE format('CREATE POLICY %I ON public.%I TO authenticated USING (church_area(instance_id, ''clothes'')) WITH CHECK (church_area(instance_id, ''clothes''))', t || '_keeps', t);
  END LOOP;
END $$;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.church_clothes_in TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.church_neighbors TO authenticated;
GRANT SELECT ON public.church_clothes_out TO authenticated; -- written only by clothes_give and clothes_take_back

/* What came in is never written lower than what already went out. */
CREATE OR REPLACE FUNCTION public.clothes_in_is_right() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.instance_id <> OLD.instance_id OR NEW.how_many < (SELECT coalesce(sum(o.how_many), 0) FROM church_clothes_out o WHERE o.thing_id = NEW.id) THEN
    RAISE EXCEPTION 'fewer: more than that was already given' USING ERRCODE = 'check_violation'; END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS clothes_in_is_right ON public.church_clothes_in;
CREATE TRIGGER clothes_in_is_right BEFORE UPDATE ON public.church_clothes_in FOR EACH ROW EXECUTE FUNCTION public.clothes_in_is_right();

/* Give a person these things, all of them or none: [{"thing": uuid or null, "what": "Coat", "how_many": 1}]. */
CREATE OR REPLACE FUNCTION public.clothes_give(p_neighbor uuid, p_things jsonb, p_on date DEFAULT NULL) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE who church_neighbors; g jsonb; thing church_clothes_in; n integer; done integer := 0;
BEGIN
  SELECT * INTO who FROM church_neighbors WHERE id = p_neighbor;
  IF who.id IS NULL OR NOT church_area(who.instance_id, 'clothes') THEN RAISE EXCEPTION 'only whoever runs the clothes ministry' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF who.forgotten_at IS NOT NULL THEN RAISE EXCEPTION 'who: that person asked not to be kept' USING ERRCODE = 'check_violation'; END IF;
  IF jsonb_typeof(p_things) <> 'array' OR jsonb_array_length(p_things) NOT BETWEEN 1 AND 40 THEN RAISE EXCEPTION 'what: choose what you gave' USING ERRCODE = 'check_violation'; END IF;
  IF p_on > (now() AT TIME ZONE 'America/Chicago')::date THEN RAISE EXCEPTION 'day: that day has not come' USING ERRCODE = 'check_violation'; END IF;
  FOR g IN SELECT v FROM jsonb_array_elements(p_things) v ORDER BY v ->> 'thing' LOOP -- one order, so two people giving never wait on each other
    n := (g ->> 'how_many')::integer;
    IF n IS NULL OR n < 1 THEN RAISE EXCEPTION 'what: how many' USING ERRCODE = 'check_violation'; END IF;
    thing := NULL;
    IF g ->> 'thing' IS NOT NULL THEN
      SELECT * INTO thing FROM church_clothes_in WHERE id = (g ->> 'thing')::uuid AND instance_id = who.instance_id FOR UPDATE;
      IF thing.id IS NULL THEN RAISE EXCEPTION 'what: that is not on the shelf' USING ERRCODE = 'check_violation'; END IF;
      IF n > thing.how_many - (SELECT coalesce(sum(o.how_many), 0) FROM church_clothes_out o WHERE o.thing_id = thing.id) THEN RAISE EXCEPTION 'left: %', thing.what USING ERRCODE = 'check_violation'; END IF;
    END IF;
    INSERT INTO church_clothes_out (instance_id, neighbor_id, thing_id, what, how_many, given_on, given_by)
      VALUES (who.instance_id, who.id, thing.id, coalesce(thing.what, btrim(g ->> 'what')), n, coalesce(p_on, (now() AT TIME ZONE 'America/Chicago')::date), auth.uid());
    done := done + n;
  END LOOP;
  RETURN done;
END $$;
/* Written down by mistake: it goes back on the shelf. */
CREATE OR REPLACE FUNCTION public.clothes_take_back(p_out uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  DELETE FROM church_clothes_out o WHERE o.id = p_out AND church_area(o.instance_id, 'clothes');
  IF NOT FOUND THEN RAISE EXCEPTION 'only whoever runs the clothes ministry' USING ERRCODE = 'insufficient_privilege'; END IF;
END $$;
/* A person asks not to be kept: who they are goes, and only the count of what was given stays. */
CREATE OR REPLACE FUNCTION public.neighbor_forget(p_neighbor uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE church_neighbors n SET first_name = 'Not kept', last_name = '', reach = '', staying = 'unknown', place = '', how_known = '', sizes = '', forgotten_at = now()
   WHERE n.id = p_neighbor AND church_area(n.instance_id, 'clothes');
  IF NOT FOUND THEN RAISE EXCEPTION 'only whoever runs the clothes ministry' USING ERRCODE = 'insufficient_privilege'; END IF;
END $$;
DO $$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['clothes_in_is_right()', 'clothes_give(uuid, jsonb, date)', 'clothes_take_back(uuid)', 'neighbor_forget(uuid)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
  END LOOP;
END $$;
GRANT EXECUTE ON FUNCTION public.clothes_give(uuid, jsonb, date), public.clothes_take_back(uuid), public.neighbor_forget(uuid) TO authenticated;

-- Pictures of the clothes, laid out as <church>/<file>, opened by the same area.
INSERT INTO storage.buckets (id, name, public) VALUES ('church-clothes', 'church-clothes', false) ON CONFLICT (id) DO NOTHING;
DO $$
DECLARE c text; ok text := '(bucket_id = ''church-clothes'' AND (storage.foldername(name))[1] ~ ''^[0-9a-f-]{36}$'' AND public.church_area(((storage.foldername(name))[1])::uuid, ''clothes''))';
BEGIN
  FOREACH c IN ARRAY ARRAY['SELECT', 'INSERT', 'DELETE'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects', 'church_clothes_' || lower(c));
    EXECUTE format('CREATE POLICY %I ON storage.objects FOR %s TO authenticated %s %s', 'church_clothes_' || lower(c), c, CASE c WHEN 'INSERT' THEN 'WITH CHECK' ELSE 'USING' END, ok);
  END LOOP;
END $$;

-- The area joins the list the owner chooses from (0416; 0449 did the same).
DO $$
DECLARE src text := pg_get_functiondef('public.set_member_capability(uuid,uuid,text,boolean)'::regprocedure);
BEGIN
  IF position('''write:clothes''' IN src) = 0 THEN
    IF position('''write:events''' IN src) = 0 THEN RAISE EXCEPTION '0467: set_member_capability is not the one this knows'; END IF;
    EXECUTE replace(src, '''write:events''', '''write:clothes'',''write:events''');
  END IF;
END $$;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
COMMIT;
