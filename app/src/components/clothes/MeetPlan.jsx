// The day, the time and the place for one gift, from either side (DR-2617). Darrell 2026-12-31: "when I expect to deliver it to wherever,
// and schedule that with Deacon Smith." One side names it; the other says it works or names another.
import React, { useState } from 'react';
import { planWords } from '../../lib/clothes-giving.js';
import { churchDateKey } from '../../lib/home-week.js';
import { BTN, FIELD, MAIN } from '../wall/wall-look.js';
import { LABEL } from './PersonForm.jsx';

/** Three fields, wherever a plan is written: day, clock and where. */
export function PlanFields({ plan, set, how, must = false }) {
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <label className={LABEL}>
          {how === 'picked_up' ? 'Come which day?' : 'Bring it which day?'}
          <input type="date" className={`${FIELD} focus:outline`} value={plan.day} required={must} min={churchDateKey(new Date())} onChange={set('day')} />
        </label>
        <label className={LABEL}>
          What time?
          <input type="time" className={`${FIELD} focus:outline`} value={plan.clock} required={must} onChange={set('clock')} />
        </label>
      </div>
      <label className={LABEL}>
        {how === 'picked_up' ? 'Where do we come?' : 'Where will you bring it?'}
        <input
          className={`${FIELD} focus:outline`}
          value={plan.where}
          maxLength={160}
          placeholder={how === 'picked_up' ? 'The address, or where to meet' : 'The church, or where we agree'}
          onChange={set('where')}
        />
      </label>
    </>
  );
}

/** `run` does the thing and says how it went. `other` is who is asked: 'the clothes ministry', or the giver's name. */
export default function MeetPlan({ g, io, run, other, mine = false }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [plan, setPlan] = useState({ day: '', clock: '', where: g.meet_where || '' });
  const set = (k) => (e) => setPlan((x) => ({ ...x, [k]: e.target.value }));
  const go = async (what, done) => {
    setBusy(true);
    const r = await run(what, done);
    setBusy(false);
    if (r?.ok) setOpen(false);
  };
  return (
    <div className="space-y-2 border border-[#5A5751] p-3" data-testid="meet-plan">
      <p>{planWords(g, { mine, other })}</p>
      {open && <PlanFields plan={plan} set={set} how={g.how} />}
      <div className="flex flex-wrap gap-2">
        {!open && g.mine_to_say && (
          <button
            type="button"
            className={`${MAIN} focus:outline`}
            disabled={busy}
            onClick={() => go(() => io.sayItWorks(g), `Good. ${other === 'the clothes ministry' ? 'The clothes ministry' : other} is told.`)}
          >
            That works
          </button>
        )}
        {open ? (
          <>
            <button
              type="button"
              className={`${MAIN} focus:outline`}
              disabled={busy || !plan.day || !plan.clock}
              onClick={() => go(() => io.setMeet(g.id, plan), `${other === 'the clothes ministry' ? 'The clothes ministry' : other} is asked if that works.`)}
            >
              Ask if that works
            </button>
            <button type="button" className={`${BTN} focus:outline`} onClick={() => setOpen(false)}>
              Not now
            </button>
          </>
        ) : (
          <button type="button" className={`${BTN} focus:outline`} disabled={busy} onClick={() => setOpen(true)}>
            {g.pickup_at ? 'Choose another day or place' : 'Choose a day and place'}
          </button>
        )}
      </div>
    </div>
  );
}
