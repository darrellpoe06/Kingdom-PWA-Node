// What the manager and each worker did, for the owner alone (DR-2265).
import React, { useState } from 'react';
import { teamActivity } from './team-activity.js';
import { loadTeamActivity } from './team-activity-cloud.js';

const CLOUD = Object.freeze({ loadTeamActivity });
const FIRST = 20;

export default function TeamActivity({ invites = [], io = CLOUD }) {
  const [at, setAt] = useState({ people: null, busy: false, bad: false });
  const read = async () => {
    setAt((s) => ({ ...s, busy: true }));
    const r = await io.loadTeamActivity();
    setAt({ people: r.ok ? teamActivity({ ...r, invites }) : null, busy: false, bad: !r.ok, unread: !!r.unread });
  };
  return (
    <section className="bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3" data-testid="team-activity">
      <h3 className="text-[0.6875rem] uppercase tracking-[0.2em] font-semibold text-[#2F5D50] mb-2">What your team did</h3>
      <p className="text-sm text-[#5A5751] mb-2">Your manager and each worker: what they changed, which home&rsquo;s records and papers they opened, and why. Only the owners see this list.</p>
      {at.bad && (
        <p role="alert" className="text-sm text-[#8C2F2F] mb-2">
          It could not be read just now. Press Check again.
        </p>
      )}
      {at.unread && (
        <p role="alert" className="text-sm text-[#8C2F2F] mb-2">
          Which records they opened could not be read just now, so this list is not complete.
        </p>
      )}
      {at.people?.length === 0 && <p className="text-sm text-[#5A5751] mb-2">Nobody you invited has signed in yet.</p>}
      {at.people?.map((p) => (
        <details key={p.id} className="border-b border-[#E8E4DC] py-1">
          <summary className="cursor-pointer min-h-[44px] py-2 text-sm text-[#1A1815]">
            <strong>{p.name}</strong>, {p.role}
            <span className="block text-[0.8125rem] text-[#5A5751]">
              {p.lines.length ? `Last: ${p.lines[0].said}, ${new Date(p.lines[0].at).toLocaleString()}` : 'Nothing yet.'}
            </span>
          </summary>
          <ul className="text-[0.8125rem] text-[#1A1815] pb-2">
            {p.lines.slice(0, FIRST).map((l) => (
              <li key={l.id} className="py-1">
                {new Date(l.at).toLocaleString()}: {l.said}
              </li>
            ))}
            {p.lines.length > FIRST && <li className="py-1 text-[#5A5751]">and {p.lines.length - FIRST} earlier</li>}
          </ul>
        </details>
      ))}
      <button
        type="button"
        disabled={at.busy}
        onClick={read}
        className="mt-2 text-[0.6875rem] uppercase tracking-wider px-3 py-2 min-h-[44px] border bg-white text-[#1A1815] border-[#E8E4DC] focus:outline focus:outline-2 focus:outline-[#2F5D50] disabled:opacity-40"
      >
        {at.busy ? 'Reading…' : at.people || at.bad ? 'Check again' : 'Show what they did'}
      </button>
    </section>
  );
}
