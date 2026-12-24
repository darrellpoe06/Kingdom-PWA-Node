// =============================================================================
// WhoFixedWhat — the record each worker has made, across every home (DR-2264)
// =============================================================================
// For the owner and the manager, under the Work board. The database decides
// which jobs each of them reads, so a manager sees the homes they were given.
// =============================================================================
import React, { useCallback, useState } from 'react';
import { loadAllWorkOrders } from './cloud.js';
import { homeName } from './homes.js';
import { fixReport, howLong, stayedFixed } from './fix-report.js';

const CLOUD = Object.freeze({ loadAllWorkOrders: () => loadAllWorkOrders() });
const day = (t) => (t ? new Date(t).toLocaleDateString() : 'no date');
const btn =
  'text-[0.6875rem] uppercase tracking-wider px-3 py-2 min-h-[44px] border bg-white text-[#1A1815] border-[#E8E4DC] focus:outline focus:outline-2 focus:outline-[#2F5D50] disabled:opacity-40';

export default function WhoFixedWhat({ rentals = [], io = CLOUD }) {
  const [at, setAt] = useState({ report: null, busy: false, bad: '' });
  const read = useCallback(async () => {
    setAt((s) => ({ ...s, busy: true, bad: '' }));
    const r = await io.loadAllWorkOrders();
    if (!r.ok || r.unreadable?.includes('change history')) {
      setAt({ report: null, busy: false, bad: 'The jobs could not be read just now. Nothing is lost; press Check again.' });
      return;
    }
    setAt({ report: fixReport(r), busy: false, bad: '' });
  }, [io]);
  const place = (id) => {
    const r = rentals.find((x) => x.id === id);
    return r ? homeName(r) : '';
  };
  const { report, busy, bad } = at;

  return (
    <section className="bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3" data-testid="who-fixed-what">
      <h3 className="text-[0.6875rem] uppercase tracking-[0.2em] font-semibold text-[#2F5D50] mb-2">Who fixed what</h3>
      {!report && !bad && <p className="text-sm text-[#5A5751] mb-2">Every worker: how many jobs, how fast, and whether it stayed fixed.</p>}
      {bad && (
        <p role="alert" className="text-sm text-[#8C2F2F] mb-2">
          {bad}
        </p>
      )}
      {report && report.jobs === 0 && <p className="text-sm text-[#5A5751] mb-2">No job has been filed yet. File one above and it starts counting.</p>}
      {report?.people.map((p) => (
        <details key={p.who} className="border-b border-[#E8E4DC] py-1">
          <summary className="cursor-pointer min-h-[44px] py-2 text-sm text-[#1A1815]">
            <strong>{p.who}</strong>: {p.fixed} fixed, {p.open} open
            <span className="block text-[0.8125rem] text-[#5A5751]">
              Usually sent in {howLong(p.toSend)}, fixed in {howLong(p.toFix)}. {stayedFixed(p)}.
            </span>
          </summary>
          <ul className="text-[0.8125rem] text-[#1A1815] pb-2">
            {p.list.map((j) => (
              <li key={j.id} className="py-1">
                {day(j.filed)}: {j.request.title}
                {place(j.request.rental_id) && `, ${place(j.request.rental_id)}`}
                {j.request.status === 'resolved' ? `. Fixed ${day(j.fixed)}` : '. Open'}
                {j.cameBack && <strong>. Came back</strong>}
              </li>
            ))}
          </ul>
        </details>
      ))}
      {report?.untimed > 0 && <p className="text-[0.8125rem] text-[#5A5751] my-2">{report.untimed} fixed before the app kept the time; counted, not timed.</p>}
      <button type="button" className={`${btn} mt-2`} disabled={busy} onClick={read}>
        {busy ? 'Reading…' : report || bad ? 'Check again' : 'Show the record'}
      </button>
    </section>
  );
}
