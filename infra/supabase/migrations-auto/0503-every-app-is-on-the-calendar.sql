-- 0503: Moore Divahs, TLC and the family's goals have their days on the one calendar too (DR-2663).
--   Darrell, 2027-01-01, over the calendar's own list: "where are the other apps data? Like, we should be able to pick anything from Poe
--   Properties to the Love Corner to whatever we want."
--   Each table's own rules still answer who reads it. No customer, client or applicant is named, and nothing clinical is read.
DO $do$
DECLARE src text := pg_get_functiondef('public.calendar_things(date, date, uuid)'::regprocedure); mark text := $m$    ['stay', $q$$m$; more text := $more$    ['orders', $q$SELECT 'order' kind, o.id, o.instance_id inst, 'Order due: ' || coalesce(nullif(btrim(o.product_type), ''), 'a custom order') title, x.day, CASE WHEN o.delivery = 'pickup' THEN 'They pick it up.' ELSE 'It ships.' END note, o.delivered_at IS NOT NULL done
      FROM custom_orders o CROSS JOIN LATERAL (SELECT ((o.paid_at + make_interval(days => coalesce(o.turnaround_days, 21))) AT TIME ZONE 'America/Chicago')::date AS day) x WHERE o.paid_at IS NOT NULL AND NOT coalesce(o.seed, false) AND x.day BETWEEN $1 AND $2$q$],
    ['licenses', $q$SELECT 'practice' kind, c.id, c.instance_id inst, 'License runs out: ' || c.display_name title, c.license_expires AS day FROM clinicians c WHERE c.license_expires BETWEEN $1 AND $2$q$],
    ['job openings', $q$SELECT 'practice' kind, j.id, j.instance_id inst, 'Job opened: ' || j.title title, (j.posted_at AT TIME ZONE 'America/Chicago')::date AS day, j.closed_at IS NOT NULL done FROM tlc_jobs j WHERE (j.posted_at AT TIME ZONE 'America/Chicago')::date BETWEEN $1 AND $2$q$],
    ['job applications', $q$SELECT 'practice' kind, a.id, a.instance_id inst, 'Somebody applied' || coalesce(': ' || (SELECT j.title FROM tlc_jobs j WHERE j.id = a.job_id), '') title, (a.created_at AT TIME ZONE 'America/Chicago')::date AS day, a.hired_at IS NOT NULL done FROM tlc_job_applications a WHERE (a.created_at AT TIME ZONE 'America/Chicago')::date BETWEEN $1 AND $2$q$],
    ['goals', $q$SELECT 'goal' kind, g.id, g.instance_id inst, 'Goal: ' || g.name title, g.target_date AS day, g.target_amount > 0 AND g.current_amount >= g.target_amount done FROM budget_goals g WHERE NOT coalesce(g.archived, false) AND g.target_date BETWEEN $1 AND $2$q$],
$more$;
BEGIN
  IF position('job openings' IN src) = 0 THEN
    IF position(mark IN src) = 0 THEN RAISE EXCEPTION '0503: the calendar''s lists are not where 0483 put them'; END IF;
    EXECUTE replace(src, mark, more || mark);
  END IF;
END $do$;
