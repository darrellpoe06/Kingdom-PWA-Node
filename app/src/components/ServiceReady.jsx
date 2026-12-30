// What is ready for this part of the service, one tap each, and a way to keep what is up for any part (DR-2544).
import React, { useEffect, useState } from 'react';
import { churchInstanceId } from '../lib/church-instance.js';
import { currentDoor } from '../lib/app-doors.js';
import { changeReady, comingService, partNow, readyFor } from '../lib/service-ready.js';

const TAP =
  'min-h-[44px] px-3 text-sm font-semibold border border-[#1A1815] bg-white text-[#1A1815] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';

/** The words ready for one part. */
export function ReadyChips({ part, onSay }) {
  return readyFor(part).map((words) => (
    <button key={words} type="button" className={TAP} onClick={() => onSay(words)}>
      {words}
    </button>
  ));
}

const findChurch = () => churchInstanceId();
// In the church's own app it is there at once. Anywhere else it waits to be asked for: asking makes a person known to the church.
const inChurchApp = () => currentDoor()?.key === 'lovecorner';
export default function ServiceReady({ up = '', onSay, church = findChurch, load = comingService, change = changeReady, atOnce = inChurchApp }) {
  const [at, setAt] = useState(null); // { id, plan }
  const [part, setPart] = useState('');
  const [said, setSaid] = useState('');
  const [open, setOpen] = useState(atOnce);
  useEffect(() => {
    if (!open) return undefined;
    let over = false;
    (async () => {
      const id = await church();
      const plan = id && (await load(id));
      if (over) return;
      if (!plan?.parts?.length) {
        if (!atOnce()) setSaid('No service is planned yet, or the office has not opened it to you.');
        return;
      }
      setAt({ id, plan });
      setPart(partNow(plan));
    })().catch(() => {});
    return () => {
      over = true;
    };
  }, [church, load, open, atOnce]);
  if (!at) {
    if (open && !said) return null;
    return (
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {!open && (
          <button type="button" className={TAP} onClick={() => setOpen(true)}>
            Order of service
          </button>
        )}
        <span role="status" className="text-sm text-[#1A1815]">
          {said}
        </span>
      </div>
    );
  }
  const here = at.plan.parts.find((p) => p.id === part);
  const kept = (here?.ready || []).includes(up);
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2" data-testid="service-ready" role="group" aria-label="Ready for this part of the service">
      <select value={part} aria-label="Part of the service" onChange={(e) => setPart(e.target.value)} className={`${TAP} max-w-full`}>
        {at.plan.parts.map((p, n) => (
          <option key={p.id} value={p.id}>
            {n + 1}. {p.title}
          </option>
        ))}
      </select>
      <ReadyChips part={here} onSay={onSay} />
      {up && here && (
        <button
          type="button"
          className={TAP}
          aria-pressed={kept}
          onClick={async () => {
            setSaid('Keeping it…');
            const got = await change(at.id, at.plan, part, (list) => (kept ? list.filter((x) => x !== up) : [...list, up]));
            if (got.ok) setAt({ ...at, plan: got.plan });
            setSaid(got.ok ? '' : 'That could not be kept just now. Try again.');
          }}
        >
          {kept ? `✓ Kept for ${here.title} (tap to let it go)` : `+ Keep ${up} for ${here.title}`}
        </button>
      )}
      <span role="status" className="text-sm text-[#7A1F1F]">
        {said}
      </span>
    </div>
  );
}
