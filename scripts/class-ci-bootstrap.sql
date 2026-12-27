-- What 0408 leans on from 0405, for the bare PostgreSQL in CI (the live database already has the real ones).
CREATE TABLE IF NOT EXISTS public.put_out_log (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, instance_id uuid, what text, about uuid, place text, person text, by_user uuid
);
GRANT SELECT ON public.put_out_log TO authenticated;
CREATE OR REPLACE FUNCTION public.a_person_is_here() RETURNS boolean
LANGUAGE sql STABLE SET search_path = public AS $$ SELECT auth.uid() IS NOT NULL AND coalesce(current_setting('role', true), '') = 'authenticated' $$;
CREATE OR REPLACE FUNCTION public.write_put_out(p_instance uuid, p_what text, p_about uuid, p_place text, p_person text) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO put_out_log (instance_id, what, about, place, person, by_user) VALUES (p_instance, p_what, p_about, p_place, p_person, auth.uid())
$$;
