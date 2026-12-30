// Before a person is put in a department: what it opens for them and what stays shut, then one yes (DR-2563).
// Darrell 2026-12-30: "I can't choose to put them in office staff. I don't know what they would get access to... I need to be able to
// know what those are and look at it and see what they have access to and don't have access to, and also give it... and take it away."
import React, { useState } from 'react';
import { giveJob, takeJob, whatItOpens } from '../lib/church-areas.js';

const BTN = 'text-sm px-4 py-2 min-h-[44px] border focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838] disabled:opacity-60';
export const MAIN = `${BTN} bg-[#1A1815] text-white border-[#1A1815]`;
export const SOFT = `${BTN} bg-white text-[#1A1815] border-[#C9BFA8]`;

/** The two lists, for a department or for one person. */
export function OpensAndShut({ keys, everyone = true }) {
  const { opens, shut } = whatItOpens(keys);
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <p className="text-sm font-bold text-[#3F5226]">Opens</p>
        <ul className="mt-1 space-y-2 text-sm text-[#1A1815]" data-opens>
          {opens.map((a) => (
            <li key={a.key}>
              ✓ {a.name}
              <span className="block text-[#5A5751]">{a.note}</span>
            </li>
          ))}
          {everyone && (
            <li className="text-[#5A5751]">And what every member has: The Word, Learn, their own record, and reading the calendar and the Order of Service.</li>
          )}
        </ul>
      </div>
      <div>
        <p className="text-sm font-bold text-[#7A1F1F]">Stays shut</p>
        <ul className="mt-1 space-y-1 text-sm text-[#1A1815]" data-shut>
          {shut.map((x) => (
            <li key={x}>✕ {x}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function PutInADepartment({ m, name, job, grants, onRole, onRight, onClose }) {
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const has = job.areas.every((k) => grants.some((g) => g.userId === m.userId && g.capability === k));
  const go = async () => {
    setBusy(true);
    setSaid('');
    // The departments are for members: somebody with a smaller standing is made one first, by the same yes.
    if (!has && m.role !== 'member') {
      const r = await onRole(m.userId, 'member');
      if (r?.skipped) {
        setBusy(false);
        setSaid('That did not go through. Nothing changed.');
        return;
      }
    }
    const r = has ? await takeJob(job, grants, m.userId, (k) => onRight(m.userId, k, false)) : await giveJob(job, (k) => onRight(m.userId, k, true));
    setBusy(false);
    if (r.ok)
      onClose(
        has ? `${name} is out of the ${job.name}. Those tabs are shut.` : `${name} is in the ${job.name}. Their tabs open the next time they open the app.`
      );
    else setSaid('Not all of it went through. Press it again.');
  };
  return (
    <section className="mt-2 border-2 border-[#5A6E3D] bg-white p-3 space-y-3" aria-label={`${name} and the ${job.name}`} data-department={job.key}>
      <h4 className="text-base font-bold text-[#1A1815]">{has ? `Take ${name} out of the ${job.name}?` : `Put ${name} in the ${job.name}?`}</h4>
      <OpensAndShut keys={job.areas} />
      <p className="text-sm text-[#5A5751]">You can open or shut any one of these later, and it changes at once.</p>
      <div className="flex gap-2 flex-wrap">
        <button type="button" className={MAIN} disabled={busy} onClick={go}>
          {busy ? 'Saving…' : has ? 'Yes, take it back' : `Yes, put ${name} in`}
        </button>
        <button type="button" className={SOFT} disabled={busy} onClick={() => onClose('')}>
          Not now
        </button>
      </div>
      {said && (
        <p role="alert" className="text-sm text-[#7A1F1F]">
          {said}
        </p>
      )}
    </section>
  );
}
