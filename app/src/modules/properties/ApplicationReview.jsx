// =============================================================================
// ApplicationReview — the calls about one applicant, made and written down here
// (DR-2283). The questions live in application-review.js.
// =============================================================================
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AGREES, NEVER_ASK, OUTCOMES, THE_WAY, affordability, landlordNumberSeen, ownerMatches, reviewStands } from './application-review.js';
import { loadCalls, recordCall } from './application-review-cloud.js';

const btn = 'text-[0.6875rem] uppercase tracking-wider px-3 py-2 min-h-[44px] border focus:outline focus:outline-2 focus:outline-[#2F5D50] disabled:opacity-40';
const ghost = `${btn} inline-flex items-center bg-white text-[#1A1815] border-[#E8E4DC] hover:border-[#1A1815]`;
const primary = `${btn} bg-[#2F5D50] text-white border-[#2F5D50] hover:bg-[#1A1815] hover:border-[#1A1815]`;
const field = 'w-full border border-[#E8E4DC] bg-white text-[#1A1815] px-2 py-2 min-h-[44px] text-sm focus:outline focus:outline-2 focus:outline-[#2F5D50]';
const stamp = (v) => new Date(v).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
const IO = { loadCalls, recordCall };
const RECORD_OUTCOMES = [
  { id: 'spoke', label: 'Yes, I found it' },
  { id: 'no-answer', label: 'Not yet' },
  { id: 'would-not-say', label: 'There is no record to find' },
];

export function TheWay() {
  return (
    <details className="mb-3 border-l-2 border-[#2F5D50] pl-3" data-testid="the-way-to-evaluate">
      <summary className="cursor-pointer min-h-[44px] flex items-center text-sm font-semibold text-[#1A1815]">How we evaluate an applicant</summary>
      <ol className="list-decimal pl-5 text-sm text-[#1A1815] leading-relaxed space-y-1">
        {THE_WAY.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <p className="text-sm text-[#1A1815] mt-2">
        <strong>Never ask about, or decide on:</strong> {NEVER_ASK}
      </p>
    </details>
  );
}

function CallForm({ app, contact, io, onSaved }) {
  const [outcome, setOutcome] = useState('spoke');
  const [spokeTo, setSpokeTo] = useState(contact.name || '');
  const [answers, setAnswers] = useState({});
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const looked = Boolean(contact.record);
  // The two names are compared as it is typed; whoever is looking has the last word.
  const match = looked && contact.landlord ? ownerMatches(contact.landlord, answers.owner?.said) : '';
  const put = (id, patch) => setAnswers((p) => ({ ...p, [id]: { ...(p[id] || {}), ...patch } }));
  const save = async () => {
    setBusy(true);
    setError('');
    const all = match && !answers.owner?.agrees ? { ...answers, owner: { ...answers.owner, agrees: match } } : answers;
    const said = Object.fromEntries(Object.entries(all).filter(([, v]) => v.said?.trim() || v.agrees));
    const r = await io.recordCall({
      applicationId: app.id,
      contact: contact.id,
      outcome,
      spokeTo: looked ? contact.record.name : spokeTo,
      answers: outcome === 'spoke' ? said : {},
      notes,
    });
    setBusy(false);
    if (r.ok) onSaved();
    else setError(`Not saved: ${r.reason}. What you wrote is still here. Press Save again.`);
  };
  return (
    <div className="mt-2 border-l-2 border-[#2F5D50] pl-3" data-testid={`call-form-${contact.id}`}>
      <label className="block text-sm text-[#5A5751]">
        {looked ? 'Did you find it?' : 'How did the call go?'}
        <select className={field} value={outcome} onChange={(e) => setOutcome(e.target.value)} aria-label="How did the call go?">
          {(looked ? RECORD_OUTCOMES : OUTCOMES).map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
      {match && (
        <p role="status" className={`text-sm mt-2 ${match === 'differs' ? 'font-semibold text-[#8C2F2F]' : 'text-[#2F5D50]'}`} data-testid="owner-match">
          {match === 'same'
            ? `The tax record and the application name the same person: ${contact.landlord}.`
            : `The application says the landlord is ${contact.landlord}. That is not the name on the tax record. They may manage it for the owner, so ask before you decide anything.`}
        </p>
      )}
      {outcome === 'spoke' && (
        <>
          {!looked && (
            <label className="block text-sm text-[#5A5751] mt-2">
              Who did you speak with?
              <input className={field} value={spokeTo} onChange={(e) => setSpokeTo(e.target.value)} aria-label="Who did you speak with?" maxLength={200} />
            </label>
          )}
          {contact.questions.map((q) => (
            <div key={q.id} className="mt-3">
              <label className="block text-[0.9375rem] text-[#1A1815]">
                {q.ask}
                {q.reported && <span className="block text-sm text-[#5A5751]">{looked ? 'The application says' : 'For you, not to read out. The application says'}: {q.reported}</span>}
                <textarea
                  className={field}
                  rows={2}
                  value={answers[q.id]?.said || ''}
                  onChange={(e) => put(q.id, { said: e.target.value })}
                  aria-label={q.ask}
                  maxLength={3000}
                />
              </label>
              {q.reported && (
                <select
                  className={`${field} mt-1`}
                  value={answers[q.id]?.agrees || ''}
                  onChange={(e) => put(q.id, { agrees: e.target.value })}
                  aria-label={`Does it match: ${q.ask}`}
                >
                  <option value="">Does it match?</option>
                  {AGREES.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              )}
            </div>
          ))}
        </>
      )}
      <label className="block text-sm text-[#5A5751] mt-3">
        {looked ? 'Notes' : 'Everything else they said'}
        <textarea className={field} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} aria-label="Everything else they said" maxLength={8000} />
      </label>
      <button type="button" className={`${primary} mt-2`} disabled={busy} onClick={save}>
        {busy ? 'Saving' : looked ? 'Save this' : 'Save this call'}
      </button>
      {error && (
        <p role="alert" className="text-sm text-[#8C2F2F] mt-2">
          {error}
        </p>
      )}
    </div>
  );
}

function CallMade({ call, contact }) {
  return (
    <div className="mt-1 text-sm text-[#1A1815]" data-testid="call-made">
      <p className="text-[#5A5751]">
        {(contact.record ? RECORD_OUTCOMES : OUTCOMES).find((o) => o.id === call.outcome)?.label || call.outcome}
        {call.outcome === 'spoke' && call.spoke_to ? `: ${call.spoke_to}` : ''}, {stamp(call.called_at)}
        {call.by_name ? `, by ${call.by_name}` : ''}
      </p>
      <dl>
        {contact.questions
          .filter((q) => call.answers?.[q.id])
          .map((q) => (
            <div key={q.id} className="mt-1">
              <dt className="text-[#5A5751]">{q.ask}</dt>
              <dd className="whitespace-pre-wrap">
                {call.answers[q.id].said || 'No words written'}
                {call.answers[q.id].agrees === 'differs' ? <strong className="text-[#8C2F2F]"> Does not match: {q.reported}</strong> : ''}
              </dd>
            </div>
          ))}
      </dl>
      {call.notes && <p className="mt-1 whitespace-pre-wrap">{call.notes}</p>}
    </div>
  );
}

export default function ApplicationReview({ app, rent = 0, applications = [], io = IO }) {
  const [state, setState] = useState({ kind: 'loading', calls: [] });
  const [open, setOpen] = useState(null);
  const read = useCallback(async () => {
    const r = await io.loadCalls(app.id);
    setState(r.ok ? { kind: 'ok', calls: r.calls } : { kind: 'failed', calls: [] });
  }, [app.id, io]);
  useEffect(() => {
    read();
  }, [read]);
  const stands = useMemo(() => reviewStands(app, state.calls), [app, state.calls]);
  const seen = useMemo(() => landlordNumberSeen(app, applications), [app, applications]);
  return (
    <section className="mt-3 border-t border-[#E8E4DC] pt-3" data-testid="application-review">
      <h4 className="text-[0.625rem] uppercase tracking-wider text-[#5A5751]">Checking the application</h4>
      {state.kind === 'loading' && <p className="text-sm text-[#5A5751]">Reading the calls.</p>}
      {state.kind === 'failed' && (
        <p role="alert" className="text-sm text-[#8C2F2F]">
          The calls could not be read. That is not the same as none being made.{' '}
          <button type="button" className="underline min-h-[44px] focus:outline focus:outline-2" onClick={read}>
            Read again
          </button>
        </p>
      )}
      {state.kind === 'ok' && (
        <>
          <p className="text-[0.9375rem] text-[#1A1815]" data-testid="review-line">
            {stands.line}
          </p>
          <p className="text-[0.9375rem] text-[#1A1815]" data-testid="review-affordability">
            {affordability(app, rent, state.calls).line}
          </p>
          {seen.length > 0 && (
            <div className="my-2 border-l-2 border-[#8C2F2F] pl-3 text-sm text-[#1A1815]" data-testid="landlord-number-seen">
              <strong>Check this landlord is real:</strong>
              {seen.map((s) => (
                <span key={s} className="block">
                  {s}
                </span>
              ))}
            </div>
          )}
          <p className="text-sm text-[#5A5751]" data-testid="review-history">
            {stands.history}
          </p>
          {stands.differs.length > 0 && (
            <div className="mt-2 border-l-2 border-[#8C2F2F] pl-3 text-sm text-[#1A1815]" data-testid="review-differs">
              <strong>Ask the applicant about these before deciding:</strong>
              <ul>
                {stands.differs.map((d) => (
                  <li key={`${d.contact}${d.ask}`}>
                    {d.contact}, &ldquo;{d.ask}&rdquo; The application says {d.reported || 'nothing'}. They said {d.said || 'something different'}.
                  </li>
                ))}
              </ul>
            </div>
          )}
          <ol>
            {stands.list.map((c) => (
              <li key={c.id} className="border-t border-[#E8E4DC] py-2" data-testid={`call-${c.id}`}>
                <span className="block text-[0.9375rem] text-[#1A1815]">
                  {c.done ? '\u2713 ' : ''}
                  {c.who}
                  {c.name ? `: ${c.name}` : ''}
                </span>
                <span className="block text-sm text-[#5A5751]">{c.why}</span>
                <span className="flex flex-wrap gap-2 mt-1">
                  {c.record ? (
                    <a className={ghost} href={c.record.url} target="_blank" rel="noreferrer">
                      Open {c.record.name}
                    </a>
                  ) : c.phone ? (
                    <a className={ghost} href={`tel:${c.phone}`}>
                      Call {c.phone}
                    </a>
                  ) : (
                    <span className="text-sm text-[#5A5751] self-center">No number on the application. Ask the applicant for it.</span>
                  )}
                  <button type="button" className={ghost} aria-expanded={open === c.id} onClick={() => setOpen(open === c.id ? null : c.id)}>
                    {open === c.id ? 'Close the questions' : 'Questions and notes'}
                  </button>
                </span>
                {open === c.id && (
                  <CallForm
                    app={app}
                    contact={c}
                    io={io}
                    onSaved={() => {
                      setOpen(null);
                      read();
                    }}
                  />
                )}
                {c.made.map((m) => (
                  <CallMade key={m.id} call={m} contact={c} />
                ))}
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
