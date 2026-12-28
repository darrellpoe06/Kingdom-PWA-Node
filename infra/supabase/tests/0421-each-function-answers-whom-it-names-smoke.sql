-- 0421: who may call what, and every table behind its own rules.
BEGIN;
DO $$
DECLARE bad text;
BEGIN
  SELECT string_agg(relname, ', ') INTO bad FROM pg_class WHERE relnamespace = 'public'::regnamespace AND relkind = 'r' AND NOT relrowsecurity;
  IF bad IS NOT NULL THEN RAISE EXCEPTION '0421: no row rules on %', bad; END IF;

  SELECT string_agg(proname, ', ') INTO bad FROM pg_proc WHERE pronamespace = 'public'::regnamespace
     AND (has_function_privilege('anon', oid, 'execute') OR has_function_privilege('authenticated', oid, 'execute'))
     AND proname = ANY (ARRAY[
    'assign_named_jobs_to_worker', 'file_tenant_details', 'grant_book_entitlement', 'home_of_request',
    'job_crew_by_key', 'lesson_inbox_release_dead_claims', 'lesson_inbox_stale_sweep', 'stay_wall_family_row',
    'stay_wall_file', 'stay_wall_unlist', 'sync_property_access', 'audit_write', 'rentals_tier_notify'
     ]);
  IF bad IS NOT NULL THEN RAISE EXCEPTION '0421: a phone can call %', bad; END IF;

  SELECT string_agg(proname, ', ') INTO bad FROM pg_proc WHERE pronamespace = 'public'::regnamespace
     AND has_function_privilege('anon', oid, 'execute') AND proname = ANY (ARRAY[
    'add_to_job', 'add_user_to_instance', 'admin_set_family_password', 'change_job_crew',
    'church_object_shared_with_my_office', 'claim_property_access', 'content_reaction_counts', 'content_reactors',
    'curriculum_preview_part', 'decide_portal_request', 'door_guest_link_close', 'door_guest_link_open',
    'door_of_my_tenancy', 'door_role_of_user', 'door_shares_pictures_with', 'feature_use_metrics',
    'give_voice_consent', 'household_shared_legal_documents', 'i_was_removed_from', 'institute_completion',
    'institute_issue_credential', 'is_platform_steward', 'join_church_instance_at',
    'legal_document_visible_to_household', 'legal_object_shared_with_me', 'lesson_share_ledger',
    'mark_member_lesson_messaged', 'member_lesson_outbox', 'member_lesson_queue', 'my_assigned_work_orders',
    'my_identity_emails', 'my_lesson_rows', 'my_portal_status', 'my_venue_requests',
    'property_document_request_signatures', 'property_document_sign', 'property_energy_hourly',
    'provision_child_member', 'provision_church_instance', 'record_presence', 'registerable_doors',
    'remember_picture_name', 'remove_my_voice', 'rent_payee_for_tenancy', 'review_member_lesson',
    'revoke_portal_access', 'save_tenancy_details', 'save_tenancy_details_signed', 'schema_migrations_health',
    'send_voice_sample', 'set_church_profile', 'set_downloads_open', 'set_lesson_parity_hold',
    'set_member_classification', 'set_member_relationship', 'set_member_role', 'set_property_role',
    'stay_wall_ask_removal', 'stay_wall_decide', 'stay_wall_remove', 'stay_wall_submit', 'stay_wall_use_in_listing',
    'stay_wall_wording_attest', 'submit_tenant_form', 'submit_tenant_form_signed', 'tell_tenant',
    'tenancy_row_in_tenant_window', 'usage_calendar_metrics', 'usage_flow_metrics',
    'user_can_review_portal_requests', 'user_delegated_can', 'user_delegated_can_rental',
    'user_is_assigned_to_request', 'user_is_enabled_worker', 'user_is_tenancy_household', 'user_is_tenant',
    'user_is_tenant_side_only', 'user_keeps_tenant_record', 'user_may_name_pictures', 'user_on_crew',
    'user_runs_request', 'user_usage_metrics', 'voice_enrollment_labels', 'write_message_mark',
    'written_by_tenant_side'
     ]);
  IF bad IS NOT NULL THEN RAISE EXCEPTION '0421: a stranger can call %', bad; END IF;

  -- The signed-in still can: spot checks across the apps.
  SELECT string_agg(n, ', ') INTO bad FROM unnest(ARRAY['set_member_role', 'my_portal_status', 'submit_tenant_form', 'record_presence', 'my_lesson_rows', 'claim_property_access']) n
   WHERE NOT EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = n AND has_function_privilege('authenticated', oid, 'execute'));
  IF bad IS NOT NULL THEN RAISE EXCEPTION '0421: a signed-in person lost %', bad; END IF;

  IF has_table_privilege('authenticated', 'public.role_capabilities', 'insert') OR has_table_privilege('anon', 'public.role_capabilities', 'select')
    THEN RAISE EXCEPTION '0421: the list of what a role may do is open'; END IF;
END $$;

-- A function made after this is open only to those it names.
CREATE FUNCTION public.smoke_0421() RETURNS int LANGUAGE sql AS 'SELECT 1';
REVOKE ALL ON FUNCTION public.smoke_0421() FROM PUBLIC;
DO $$ BEGIN
  IF has_function_privilege('anon', 'public.smoke_0421()', 'execute') OR has_function_privilege('authenticated', 'public.smoke_0421()', 'execute')
    THEN RAISE EXCEPTION '0421: a new function is open to everyone'; END IF;
END $$;
SELECT '0421 WHO MAY CALL SMOKE: PASS' AS result;
ROLLBACK;
