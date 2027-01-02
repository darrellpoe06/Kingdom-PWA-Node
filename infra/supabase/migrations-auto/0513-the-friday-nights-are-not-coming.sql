-- 0513: The five Friday Family Fun Nights still ahead are not happening, so they come off the calendar (DR-2700).
--   Darrell, 2027-01-02, 11:48 AM: "I'm telling you right now, it's not happening"; 11:49: "All those events happened in the past." What is past stays. Taken off the way a person takes one off: written down, and never
--   put back from that flyer (0486, 0492). One the office puts on by hand is wanted again, and stays.
BEGIN;
UPDATE public.ministry_ops o SET archived_at = now(), updated_at = now()
  FROM public.calendar_book b
 WHERE b.event_id = o.id AND b.key LIKE 'flyer:friday-family-fun-nights:%' AND b.state = 'on' AND o.archived_at IS NULL;
UPDATE public.calendar_log l SET words = 'It is not happening. A flyer is not a schedule.'
 WHERE l.did = 'taken off' AND l.words = '' AND l.who IS NULL AND NOT l.by_ari AND l.title LIKE 'Friday Family Fun Night: %' AND l.at > now() - interval '1 hour';
COMMIT;
