// =============================================================================
// HouseLease — the one place we change our lease and our usual terms (DR-2305)
// =============================================================================
// What is saved here is used on every lease after it. A lease already filed or
// signed is its own paper and never changes. What the app fills in stands in
// brackets, in words; the rest is ordinary writing.
// =============================================================================
import React, { useState } from 'react';
import { DEFAULT_LEASE } from './lease-template.js';
import { USUAL_TERMS, saveHouseLease, sectionFrom, sectionText, takenOut } from './house-lease.js';

const btn = 'text-[0.6875rem] uppercase tracking-wider px-3 py-2 min-h-[44px] border focus:outline focus:outline-2 focus:outline-[#2F5D50] disabled:opacity-40';
const ghost = `${btn} bg-white text-[#1A1815] border-[#E8E4DC] hover:border-[#1A1815]`;
const primary = `${btn} bg-[#2F5D50] text-white border-[#2F5D50] hover:bg-[#1A1815] hover:border-[#1A1815]`;
const field =
  'block w-full border border-[#E8E4DC] bg-white text-[#1A1815] px-2 py-2 min-h-[44px] text-sm mt-1 focus:outline focus:outline-2 focus:outline-[#2F5D50]';
const written = (sections) => sections.map((s) => ({ heading: s.heading, writing: sectionText(s) }));

export default function HouseLease({ instanceId, lease = null, usual = {}, onSaved = () => {}, save = saveHouseLease }) {
  const standard = written(DEFAULT_LEASE);
  const [parts, setParts] = useState(() => (lease?.body?.length ? written(lease.body) : standard));
  const [terms, setTerms] = useState(lease?.terms || {});
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const [bad, setBad] = useState('');
  const body = parts.map((p) => sectionFrom(p.heading, p.writing)).filter((s) => s.heading && s.clauses.length);
  const changed = JSON.stringify(body) !== JSON.stringify(standard.map((p) => sectionFrom(p.heading, p.writing)));
  const missing = takenOut(body);
  const set = (i, writing) => setParts(parts.map((p, n) => (n === i ? { ...p, writing } : p)));
  const keep = async () => {
    setBusy(true);
    setSaid('');
    setBad('');
    const kept = { body: changed ? body : null, terms: Object.fromEntries(Object.entries(terms).filter(([, v]) => String(v).trim())) };
    const r = await save({ instanceId, ...kept });
    setBusy(false);
    if (!r?.ok) {
      setBad(`Not saved: ${r?.error || r?.reason || 'try again'}. Everything you wrote is still here.`);
      return;
    }
    setSaid(`Saved ${new Date().toLocaleString()}. Every lease from now on uses this. The version before it is kept.`);
    onSaved({ body: kept.body || [], terms: kept.terms, at: new Date().toISOString() });
  };
  return (
    <div data-testid="house-lease">
      <p className="text-sm text-[#5A5751] mb-2">
        Change it once here and every new lease uses it. Leases already filed do not change.{' '}
        {changed ? 'This is your own lease.' : 'This is the standard lease.'}
      </p>
      <fieldset className="mb-3">
        <legend className="text-sm font-semibold text-[#1A1815]">Our usual terms</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {USUAL_TERMS.map((t) => (
            <label key={t.id} className="block text-sm text-[#5A5751]">
              {t.label}
              <input
                className={field}
                value={terms[t.id] ?? usual[t.id] ?? ''}
                placeholder={t.hint}
                maxLength={400}
                onChange={(e) => setTerms({ ...terms, [t.id]: e.target.value })}
              />
            </label>
          ))}
        </div>
        <p className="text-sm text-[#5A5751] mt-1">A late fee written as a percent is worked out in dollars from each home’s rent.</p>
      </fieldset>
      <p className="text-sm font-semibold text-[#1A1815]">The words of the lease</p>
      <p className="text-sm text-[#5A5751] mb-2">What is in [brackets] the app fills in for each home. Leave a blank line between paragraphs.</p>
      {parts.map((p, i) => (
        <details key={`${i}-${p.heading}`} className="border-b border-[#E8E4DC]">
          <summary className="cursor-pointer min-h-[44px] flex items-center text-sm text-[#1A1815]">
            {p.heading}
            {standard[i] && p.writing !== standard[i].writing ? ' (changed)' : ''}
          </summary>
          <textarea
            className={field}
            rows={Math.min(16, 4 + p.writing.split('\n').length)}
            value={p.writing}
            aria-label={p.heading}
            onChange={(e) => set(i, e.target.value)}
          />
          {standard[i] && p.writing !== standard[i].writing && (
            <button type="button" className={`${ghost} my-2`} onClick={() => set(i, standard[i].writing)}>
              Put back the standard words
            </button>
          )}
        </details>
      ))}
      {missing.length > 0 && (
        <p role="alert" className="text-sm text-[#8C2F2F] mt-2" data-testid="house-lease-missing">
          Your changes took out: {missing.join('; ')}. A lease needs these. You can still save it.
        </p>
      )}
      <div className="flex flex-wrap gap-2 mt-3">
        <button type="button" className={primary} disabled={busy} onClick={keep}>
          {busy ? 'Saving' : 'Save our lease'}
        </button>
        {changed && (
          <button type="button" className={ghost} disabled={busy} onClick={() => setParts(standard)}>
            Go back to the standard lease
          </button>
        )}
      </div>
      {said && (
        <p role="status" className="text-sm text-[#1A1815] mt-2">
          {said}
        </p>
      )}
      {bad && (
        <p role="alert" className="text-sm text-[#8C2F2F] mt-2">
          {bad}
        </p>
      )}
    </div>
  );
}
