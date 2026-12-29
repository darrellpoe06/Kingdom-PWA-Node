// The owner chooses what one person opens in the church, administrators too (0416, DR-2455).
import React, { useState } from 'react';
import { CHURCH_AREAS, CHURCH_JOBS, giveJob, jobsOf, NEVER_IN_AN_AREA } from '../lib/church-areas.js';

const BTN = 'text-sm px-3 py-2 min-h-[44px] border focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838] disabled:opacity-60';
const MAIN = `${BTN} bg-[#1A1815] text-white border-[#1A1815]`;
const SOFT = `${BTN} bg-white text-[#1A1815] border-[#C9BFA8]`;

export default function ChooseWhatTheyOpen({ m, name, grants = [], myRole, isSelf = false, onRole, onRight }) {
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState('');
  const on = (key) => grants.some((g) => g.userId === m.userId && g.capability === key);
  if (isSelf || !['owner', 'admin'].includes(myRole)) return null;

  if (m.role === 'admin') {
    if (myRole !== 'owner') return null;
    // Everything at once, or area by area. Going to area by area starts with nothing open, so nobody keeps a door by accident.
    const choose = async () => {
      setBusy('role');
      await onRole(m.userId, 'member');
      for (const a of CHURCH_AREAS) if (on(a.key)) await onRight(m.userId, a.key, false);
      setBusy('');
      setSure(false);
    };
    return (
      <div className="sm:col-span-2 border border-[#B85838] p-3 space-y-2" data-choose>
        <p className="text-base text-[#1A1815]">
          <b>{name} opens everything in the church office,</b> giving and people’s records included.
        </p>
        {!sure && (
          <button type="button" className={MAIN} onClick={() => setSure(true)}>
            Choose what they open instead
          </button>
        )}
        {sure && (
          <>
            <p className="text-sm text-[#1A1815]">{name} becomes a member, with every area shut. Then you check the ones you want, right here.</p>
            <div className="flex gap-2 flex-wrap">
              <button type="button" className={MAIN} disabled={!!busy} onClick={choose}>
                {busy ? 'Changing…' : 'Yes, let me choose'}
              </button>
              <button type="button" className={SOFT} onClick={() => setSure(false)}>
                Leave it
              </button>
            </div>
          </>
        )}
      </div>
    );
  }
  if (m.role !== 'member') return null;
  return (
    <fieldset className="sm:col-span-2 border border-[#5A6E3D] p-3 space-y-1" data-choose>
      <legend className="text-base text-[#1A1815] px-1">
        <b>What {name} runs</b>
      </legend>
      <p className="text-sm text-[#5A5751]">A check opens that area and nothing else. Take it off and it shuts at once. {NEVER_IN_AN_AREA}</p>
      {CHURCH_JOBS.map((j) =>
        jobsOf(grants, m.userId).includes(j) ? (
          <p key={j.key} className="text-base text-[#3F5226]" data-job={j.key}>
            ✓ {name} is a {j.name.toLowerCase()}.
          </p>
        ) : (
          <div key={j.key} className="pb-1">
            <button
              type="button"
              className={MAIN}
              disabled={!!busy}
              onClick={async () => {
                setBusy(j.key);
                await giveJob(j, (k) => onRight(m.userId, k, true));
                setBusy('');
              }}
            >
              Make {name} a {j.name.toLowerCase()}
            </button>
            <span className="block text-sm text-[#5A5751] mt-1">{j.note}</span>
          </div>
        )
      )}
      {CHURCH_AREAS.map((a) => (
        <label key={a.key} className="flex items-start gap-3 min-h-[44px] py-2 text-base text-[#1A1815] cursor-pointer">
          <input
            type="checkbox"
            className="mt-1 w-5 h-5 accent-[#5A6E3D]"
            data-right={a.key}
            checked={on(a.key)}
            disabled={busy === a.key}
            onChange={async (e) => {
              const yes = e.target.checked;
              setBusy(a.key);
              await onRight(m.userId, a.key, yes);
              setBusy('');
            }}
          />
          <span>
            {a.name}
            <span className="block text-sm text-[#5A5751]">{a.note}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
