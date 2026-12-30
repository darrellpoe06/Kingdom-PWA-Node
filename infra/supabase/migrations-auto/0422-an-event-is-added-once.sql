-- 0422: a calendar event sent twice by a weak signal is added once (DR-2470).
--
-- church_calendar_post() (0343) decides who may add an event and writes it. It is unchanged. This asks it once for each
-- send: the phone names the send, and a second try with the same name gets the first try's answer, for the same person only.
CREATE TABLE IF NOT EXISTS public.church_calendar_sends (
  id       uuid PRIMARY KEY,
  sent_by  uuid NOT NULL,
  event_id uuid NOT NULL,
  sent_at  timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.church_calendar_sends ENABLE ROW LEVEL SECURITY;
-- Read and written only inside the function below.
REVOKE ALL ON public.church_calendar_sends FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.church_calendar_post_once(
  send_in uuid, instance_in uuid, title_in text, date_in date, detail_in text DEFAULT NULL,
  unit_in text DEFAULT NULL, reused_from_in uuid DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_was public.church_calendar_sends;
  v_id  uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'sign in first' USING ERRCODE = 'insufficient_privilege'; END IF;
  IF send_in IS NULL THEN RAISE EXCEPTION 'a send needs its own name'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(send_in::text, 422));
  SELECT * INTO v_was FROM public.church_calendar_sends WHERE id = send_in;
  IF v_was.id IS NOT NULL THEN
    IF v_was.sent_by <> auth.uid() THEN RAISE EXCEPTION 'that send is not yours' USING ERRCODE = 'insufficient_privilege'; END IF;
    RETURN v_was.event_id;
  END IF;
  v_id := public.church_calendar_post(instance_in, title_in, date_in, detail_in, unit_in, reused_from_in);
  INSERT INTO public.church_calendar_sends (id, sent_by, event_id) VALUES (send_in, auth.uid(), v_id);
  RETURN v_id;
END;
$$;
REVOKE ALL ON FUNCTION public.church_calendar_post_once(uuid, uuid, text, date, text, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.church_calendar_post_once(uuid, uuid, text, date, text, text, uuid) TO authenticated;
