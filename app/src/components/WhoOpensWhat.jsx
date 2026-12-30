// Everybody in the church, and what each one can open; every area, and who has it. Give it and take it away right here (DR-2563).
import React, { useState } from 'react';
import { CHURCH_AREAS, CHURCH_JOBS, jobsOf } from '../lib/church-areas.js';
import { OpensAndShut } from './PutInADepartment.jsx';

const CARD = 'bg-white border border-[#1A1815] p-4 space-y-3';
const PICK = 'text-sm px-2 min-h-[44px] border border-[#8A857C] bg-white text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]';

export default function WhoOpensWhat({ people, grants, nameOf, myUserId, onRight }) {
  const [said, setSaid] = useState('');
  const members = people.filter((m) => m.role === 'member' && m.userId !== myUserId);
  const everything = people.filter((m) => ['owner', 'admin'].includes(m.role));
  const has = (m, key) => grants.some((g) => g.userId === m.userId && g.capability === key);
  const change = async (m, a, on) => {
    setSaid('Saving…');
    const r = await onRight(m.userId, a.key, on);
    setSaid(r?.skipped ? 'That did not go through. Nothing changed.' : `${a.name} is ${on ? 'open to' : 'shut to'} ${nameOf(m)}.`);
  };
  return (
    <div className="space-y-3" data-who-opens-what>
      <section className={CARD}>
        <h3 className="text-base font-bold text-[#1A1815]">What each department opens</h3>
        {CHURCH_JOBS.map((j) => (
          <details key={j.key} className="border border-[#C9BFA8] px-3">
            <summary className="min-h-[44px] py-2 text-base text-[#1A1815] cursor-pointer">
              <b>{j.name}</b>:{' '}
              {people
                .filter((m) => m.role === 'member' && jobsOf(grants, m.userId).some((x) => x.key === j.key))
                .map(nameOf)
                .join(', ') || 'nobody yet'}
            </summary>
            <div className="pb-3">
              <OpensAndShut keys={j.areas} />
            </div>
          </details>
        ))}
        <p className="text-sm text-[#5A5751]">To put somebody in one, go to People and choose it from the box beside their name.</p>
      </section>
      <section className={CARD}>
        <h3 className="text-base font-bold text-[#1A1815]">Who can open each area</h3>
        <p className="text-sm text-[#1A1815]">
          Everything, giving and people’s records included: <b>{everything.map(nameOf).join(', ') || 'nobody'}</b>.
        </p>
        <p role="status" className="text-sm font-semibold text-[#1A1815]">
          {said}
        </p>
        <ul className="space-y-3">
          {CHURCH_AREAS.map((a) => {
            const who = members.filter((m) => has(m, a.key));
            const could = members.filter((m) => !has(m, a.key));
            return (
              <li key={a.key} className="border border-[#C9BFA8] p-3" data-area={a.key}>
                <p className="text-base font-bold text-[#1A1815]">{a.name}</p>
                <p className="text-sm text-[#5A5751]">{a.note}</p>
                <div className="mt-2 flex flex-wrap gap-2 items-center">
                  {who.map((m) => (
                    <span key={m.userId} className="inline-flex items-center border border-[#1A1815] bg-white">
                      <span className="text-sm text-[#1A1815] px-2">{nameOf(m)}</span>
                      <button
                        type="button"
                        aria-label={`Take ${a.name} from ${nameOf(m)}`}
                        className="min-h-[44px] min-w-[44px] text-sm bg-white text-[#1A1815] border-l border-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]"
                        onClick={() => change(m, a, false)}
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                  {!who.length && <span className="text-sm text-[#5A5751]">Nobody yet.</span>}
                  {could.length > 0 && (
                    <select
                      aria-label={`Give ${a.name} to`}
                      className={PICK}
                      value=""
                      onChange={(e) =>
                        e.target.value &&
                        change(
                          could.find((m) => m.userId === e.target.value),
                          a,
                          true
                        )
                      }
                    >
                      <option value="">Give it to…</option>
                      {could.map((m) => (
                        <option key={m.userId} value={m.userId}>
                          {nameOf(m)}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
