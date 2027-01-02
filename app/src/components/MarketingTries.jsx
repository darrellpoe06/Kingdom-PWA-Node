// What we tried, on the client list, for the business that is open (DR-2676). What did not work is kept beside what did.
import React, { useState } from 'react';
import { SOURCES, sourceLabel } from '../lib/crm-engine.js';
import { VERDICTS, faultsOf, resultWords, tally, toTryRow, verdictLabel } from '../lib/marketing-tries.js';

const LABEL = 'block text-xs text-[#5A5751]';
const FIELD = 'focus:outline focus:outline-2 focus:outline-[#B85838] mt-1 w-full p-2 border border-[#E8E4DC] text-sm bg-[#FAF8F4]';
const BUTTON = 'focus:outline focus:outline-2 focus:outline-[#B85838] min-h-[44px] px-3 py-2 text-sm border border-[#1A1815] hover:border-[#B85838]';
const blank = (business) => ({
  business,
  title: '',
  whoFor: '',
  whatWeDid: '',
  source: 'website',
  startsOn: '',
  endsOn: '',
  reached: '',
  verdict: 'open',
  learned: '',
});
const day = (d) => new Date(`${d}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

function TryForm({ start, onSave, onClose }) {
  const [t, setT] = useState(start);
  const [faults, setFaults] = useState([]);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setT({ ...t, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault();
    const wrong = faultsOf(t);
    setFaults(wrong);
    if (wrong.length || busy) return;
    setBusy(true);
    const ok = await onSave(t);
    setBusy(false);
    if (ok) onClose();
    else setFaults(['It was not saved. What you wrote is still here; try again.']);
  };
  return (
    <form onSubmit={save} className="bg-white border border-[#B85838] p-4 space-y-3" data-testid="try-form">
      <label className={LABEL}>
        What did you try?
        <input className={FIELD} value={t.title} onChange={set('title')} />
      </label>
      <label className={LABEL}>
        Who was it for?
        <input className={FIELD} value={t.whoFor} onChange={set('whoFor')} />
      </label>
      <label className={LABEL}>
        What did you do?
        <textarea rows="3" className={FIELD} value={t.whatWeDid} onChange={set('whatWeDid')} />
      </label>
      <label className={LABEL}>
        Where?
        <select className={FIELD} value={t.source} onChange={set('source')}>
          {SOURCES.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <label className={LABEL}>
          Started
          <input type="date" className={FIELD} value={t.startsOn} onChange={set('startsOn')} />
        </label>
        <label className={LABEL}>
          Ended
          <input type="date" className={FIELD} value={t.endsOn} onChange={set('endsOn')} />
        </label>
        <label className={LABEL}>
          How many people it reached, if you know
          <input type="number" min="0" inputMode="numeric" className={FIELD} value={t.reached ?? ''} onChange={set('reached')} />
        </label>
      </div>
      <label className={LABEL}>
        How did it go?
        <select className={FIELD} value={t.verdict} onChange={set('verdict')}>
          {VERDICTS.map((v) => (
            <option key={v.key} value={v.key}>
              {v.label}
            </option>
          ))}
        </select>
      </label>
      <label className={LABEL}>
        What did you learn?
        <textarea rows="2" className={FIELD} value={t.learned} onChange={set('learned')} />
      </label>
      <p className="text-xs text-[#5A5751]">Never write anything about a client here.</p>
      {faults.length > 0 && (
        <ul role="alert" className="text-sm text-[#B85838] list-disc pl-5">
          {faults.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <button
          type="submit"
          className="focus:outline focus:outline-2 focus:outline-[#B85838] min-h-[44px] px-3 py-2 text-sm bg-[#1A1815] text-[#FAF8F4]"
          disabled={busy}
        >
          {busy ? 'Saving…' : 'Save it'}
        </button>
        <button type="button" className={BUTTON} onClick={onClose}>
          Close
        </button>
      </div>
    </form>
  );
}

export default function MarketingTries({ business, label, tries = [], leads = [], io, onSaved = () => {} }) {
  const [open, setOpen] = useState(null); // 'new', or the one being changed
  const { mine, counts } = tally(tries, business);
  const save = async (t) => {
    try {
      const kept = t.remoteUuid ? t : { ...t, id: `try-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` };
      const r = t.remoteUuid ? await io.updateRow(t.remoteUuid, patchOf(t)) : await io.upload(kept);
      if (!r || r.skipped || r.error) return false;
      onSaved({ ...kept, remoteUuid: kept.remoteUuid || r.remoteId });
      return true;
    } catch {
      return false;
    }
  };
  return (
    <section data-testid="marketing-tries" className="bg-white border border-[#E8E4DC] p-4 space-y-3">
      <div className="flex items-baseline justify-between gap-2 flex-wrap">
        <h3 className="text-lg" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }}>
          What we tried for {label}
        </h3>
        {open !== 'new' && (
          <button type="button" className={BUTTON} onClick={() => setOpen('new')}>
            Write down a try
          </button>
        )}
      </div>
      <p className="text-sm text-[#5A5751]" data-testid="try-counts">
        {mine.length
          ? VERDICTS.map((v) => `${v.label}: ${counts[v.key]}`).join(' · ')
          : 'Nothing is written down yet. Each thing you try goes here, and what does not work is kept too.'}
      </p>
      {open === 'new' && <TryForm key={business} start={blank(business)} onSave={save} onClose={() => setOpen(null)} />}
      <ul className="space-y-3">
        {mine.map((t) => (
          <li key={t.id} className="border-l-2 border-[#5A6E3D] pl-3" data-testid="try">
            <p className="text-sm font-semibold">{t.title}</p>
            <p className="text-sm">
              {verdictLabel(t.verdict)} · {sourceLabel(t.source)}
              {t.startsOn && ` · ${day(t.startsOn)}`}
              {t.endsOn && ` to ${day(t.endsOn)}`}
            </p>
            {t.whoFor && <p className="text-sm text-[#5A5751]">For: {t.whoFor}</p>}
            {t.whatWeDid && <p className="text-sm text-[#5A5751]">{t.whatWeDid}</p>}
            <p className="text-sm">{resultWords(t, leads)}</p>
            {t.learned && <p className="text-sm">What we learned: {t.learned}</p>}
            {open === t.id ? (
              <TryForm start={t} onSave={save} onClose={() => setOpen(null)} />
            ) : (
              <button
                type="button"
                className="focus:outline focus:outline-2 focus:outline-[#B85838] min-h-[44px] text-sm underline py-2"
                onClick={() => setOpen(t.id)}
              >
                Change it, or say how it went
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

const patchOf = (t) => {
  const { instance_id: _i, created_by: _c, slug: _s, ...row } = toTryRow(t);
  return row;
};
