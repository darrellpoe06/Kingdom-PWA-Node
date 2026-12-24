-- =============================================================================
-- 0369 -- we deal in respect: a message can be marked, and the owner sees it
--         (DR-2295)
-- =============================================================================
-- Darrell 2026-12-24: "use this application to see who the problem is. And if
-- it's a manager, we should be able to see that... because of the way that they
-- text... If it's a tenant talking crazy... we should be able to see that and
-- say, we deal in respect, and this is not respect".
--
-- MEASURED: both sides read the thread and nobody could mark a message on it.
--
--   1. Whoever can read a message somebody else wrote can mark it, with a word
--      about why, and take the mark back.
--   2. The mark is read by the person who made it and by the owners. The person
--      who wrote the message is not told who marked it: a tenant must be able to
--      say it about a manager without fear.
-- IDEMPOTENT.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.message_marks (
  message_id  uuid NOT NULL REFERENCES tenant_messages(id) ON DELETE CASCADE,
  by_user     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  instance_id uuid NOT NULL REFERENCES instances(id) ON DELETE CASCADE,
  why         text CHECK (why IS NULL OR length(why) <= 500),
  at          timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (message_id, by_user)
);
CREATE INDEX IF NOT EXISTS message_marks_instance_idx ON public.message_marks(instance_id, at DESC);
CREATE INDEX IF NOT EXISTS message_marks_by_user_idx ON public.message_marks(by_user);
ALTER TABLE public.message_marks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.message_marks FROM anon, authenticated;
GRANT SELECT ON public.message_marks TO authenticated;
DROP POLICY IF EXISTS message_marks_read ON public.message_marks;
CREATE POLICY message_marks_read ON public.message_marks FOR SELECT TO authenticated
  USING (by_user = auth.uid() OR user_role_in_instance(instance_id) IN ('owner', 'admin'));

CREATE OR REPLACE FUNCTION public.write_message_mark(p_message uuid, p_why text, p_off boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE m record;
BEGIN
  SELECT id, instance_id, tenancy_id, sender_user_id INTO m FROM tenant_messages WHERE id = p_message;
  IF m.id IS NULL OR auth.uid() IS NULL OR m.sender_user_id IS NOT DISTINCT FROM auth.uid()
     OR NOT coalesce(user_role_in_instance(m.instance_id) IN ('owner', 'admin', 'member') OR user_is_tenant(m.tenancy_id)
        OR user_is_tenancy_household(m.tenancy_id) OR user_delegated_can(m.tenancy_id, 'message.tenant') OR user_is_enabled_worker(m.tenancy_id), false) THEN
    RAISE EXCEPTION 'that is not a message you can mark' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF p_off THEN DELETE FROM message_marks WHERE message_id = m.id AND by_user = auth.uid();
  ELSE
    INSERT INTO message_marks (message_id, by_user, instance_id, why) VALUES (m.id, auth.uid(), m.instance_id, nullif(left(btrim(coalesce(p_why, '')), 500), ''))
    ON CONFLICT (message_id, by_user) DO UPDATE SET why = EXCLUDED.why, at = now();
  END IF;
END $$;
REVOKE ALL ON FUNCTION public.write_message_mark(uuid, text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.write_message_mark(uuid, text, boolean) TO authenticated;

SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
NOTIFY pgrst, 'reload schema';
