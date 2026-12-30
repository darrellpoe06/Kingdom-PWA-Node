// =============================================================================
// JobFacts — what we know before they go, and they can go without it (DR-2298)
// =============================================================================
// Darrell, 2026-12-24: "sometimes crews have to go without any information... we
// don't want to stop ourselves from being able to work without certain data
// points, but at the same time, we want to have the place for all of the data
// points". So everything has a place, what is missing is said out loud, and
// nothing here ever turns a button off.
// =============================================================================
import React, { useCallback, useEffect, useState } from 'react';
import { FACTS, knownFacts, readJobFacts, saveJobFacts, unknownFacts } from './job-crew.js';

const btn = 'text-[0.6875rem] uppercase tracking-wider px-3 py-2 min-h-[44px] border focus:outline focus:outline-2 focus:outline-[#2F5D50] disabled:opacity-40';
const field = 'block w-full text-sm border border-[#E8E4DC] bg-white text-[#1A1815] px-2 py-2 min-h-[44px] mt-1';
const CLOUD = Object.freeze({ readJobFacts, saveJobFacts });
const listed = (fs) => fs.map((f) => f.unknown).join(', ');

/** The same list for everyone who reads it: what we know, then what we do not. */
export function FactsList({ facts, looking = false }) {
  const missing = unknownFacts(facts, { looking });
  return (
    <>
      <dl className="text-sm text-[#1A1815]">
        {knownFacts(facts).map((f) => (
          <div key={f.id} className="py-1">
            <dt className="inline font-semibold">{f.label}: </dt>
            <dd className="inline" style={{ whiteSpace: 'pre-wrap' }}>
              {facts[f.id]}
            </dd>
          </div>
        ))}
      </dl>
      {missing.length > 0 && (
        <p className="text-sm text-[#5A5751]" data-testid="facts-missing">
          We do not know yet: {listed(missing)}.
        </p>
      )}
    </>
  );
}

/** For a worker who is signed in: read only. */
export function JobFactsRead({ requestId, read = readJobFacts }) {
  const [facts, setFacts] = useState(null);
  useEffect(() => {
    let on = true;
    read(requestId).then((r) => on && r.ok && setFacts(r.data));
    return () => {
      on = false;
    };
  }, [requestId, read]);
  if (!facts) return null;
  return (
    <section className="mt-2" data-testid="job-facts-read">
      <h4 className="text-xs font-semibold text-[#2F5D50]">Good to know before you go</h4>
      <FactsList facts={facts} />
    </section>
  );
}

export default function JobFacts({ request, io = CLOUD }) {
  const [facts, setFacts] = useState(null);
  const [failed, setFailed] = useState(false);
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const read = useCallback(async () => {
    const r = await io.readJobFacts(request.id);
    setFailed(!r.ok);
    if (r.ok) setFacts(r.data || {});
  }, [io, request.id]);
  useEffect(() => {
    read();
  }, [read]);
  const save = async () => {
    setBusy(true);
    const r = await io.saveJobFacts(request.id, draft);
    setBusy(false);
    if (r.ok) {
      setFacts(r.data || {});
      setDraft(null);
      setSaid('Saved. What belongs to the home is kept for the next job here.');
    } else setSaid(`That was not saved: ${r.error || r.reason}. Everything you typed is still here.`);
  };
  return (
    <section className="mt-2 border-l-2 border-[#E8E4DC] pl-3" data-testid="job-facts">
      <h4 className="text-xs font-semibold text-[#2F5D50]">What we know before they go</h4>
      {failed && (
        <p role="alert" className="text-sm text-[#8C2F2F]">
          This could not be read just now. You can still send the crew.{' '}
          <button type="button" className="underline min-h-[44px] focus:outline focus:outline-2" onClick={read}>
            Read again
          </button>
        </p>
      )}
      {facts && !draft && (
        <>
          <FactsList facts={facts} />
          {unknownFacts(facts).length > 0 && <p className="text-sm text-[#5A5751]">You can send them now and find out there.</p>}
          <button
            type="button"
            className={`${btn} mt-1 bg-white text-[#1A1815] border-[#E8E4DC] hover:border-[#1A1815]`}
            onClick={() => {
              setDraft({ ...facts });
              setSaid('');
            }}
          >
            {knownFacts(facts).length ? 'Add or change' : 'Write down what we know'}
          </button>
        </>
      )}
      {draft && (
        <div className="mt-1">
          {[
            ['home', 'About this home, kept for every job here'],
            ['job', 'About this job'],
          ].map(([of, title]) => (
            <fieldset key={of} className="mb-2">
              <legend className="text-xs text-[#5A5751]">{title}</legend>
              {FACTS.filter((f) => f.of === of).map((f) => (
                <label key={f.id} className="block text-sm text-[#5A5751] mb-2">
                  {f.label}
                  <input
                    className={field}
                    value={draft[f.id] || ''}
                    maxLength={500}
                    placeholder={f.hint}
                    onChange={(e) => setDraft({ ...draft, [f.id]: e.target.value })}
                  />
                </label>
              ))}
            </fieldset>
          ))}
          <p className="text-sm text-[#5A5751] mb-2">Leave blank what you do not know. How to get in is shown only to people doing the job.</p>
          <button type="button" className={`${btn} mr-2 bg-[#2F5D50] text-white border-[#2F5D50]`} disabled={busy} onClick={save}>
            {busy ? 'Saving…' : 'Save'}
          </button>
          <button type="button" className={`${btn} bg-white text-[#1A1815] border-[#E8E4DC]`} onClick={() => setDraft(null)}>
            Cancel
          </button>
        </div>
      )}
      {said && (
        <p role="status" className="text-sm text-[#5A5751] mt-1">
          {said}
        </p>
      )}
    </section>
  );
}
