-- 0504: Delete on the board of notes deletes (DR-2664).
--   Darrell, 2027-01-01, 16:03: "Does this workflow work?" and 16:04: "I pushed the button. It does not do anything."
--   No rule let anybody delete a note, so Delete only took it off the list on his phone until the page was read again. Whoever may settle a
--   note, the owner or an admin of the space it was sent to, may delete it. Another house's notes stay another house's (0456).
DROP POLICY IF EXISTS feedback_admin_delete ON public.feedback;
CREATE POLICY feedback_admin_delete ON public.feedback FOR DELETE TO authenticated USING (user_role_in_instance(instance_id) IN ('owner', 'admin'));
GRANT DELETE ON public.feedback TO authenticated;
SELECT public.apply_viewer_readonly_overlay();
SELECT public.apply_assistant_scope_overlay();
