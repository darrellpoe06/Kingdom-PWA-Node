// What is kept about an application, what was decided and when, and the owner's way to
// delete one for good (DR-2392).
import React, { useEffect, useState } from 'react';
import { STATUS_LABEL } from './applications.js';
import * as record from './application-record.js';

const BTN = 'px-3 py-2 min-h-[44px] text-sm border focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#2F5D50] disabled:opacity-40';
const GHOST = `${BTN} bg-white text-[#1A1815] border-[#E8E4DC]`;
const GONE = `${BTN} bg-[#8C2F2F] text-white border-[#8C2F2F]`;
const day = (v) => new Date(v).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
const when = (v) => new Date(v).toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export function WhatIsKept() {
  return (
    <details className="mb-3 border-l-2 border-[#2F5D50] pl-3" data-testid="what-is-kept">
      <summary className="cursor-pointer min-h-[44px] flex items-center text-sm font-semibold text-[#1A1815]">What is saved, and what is not</summary>
      <dl className="text-sm text-[#1A1815] leading-relaxed space-y-2">
        {record.WHAT_IS_KEPT.map(([what, kept]) => (
          <div key={what}>
            <dt className="font-semibold">{what}</dt>
            <dd>{kept}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

/** Every change of where it stands, oldest first. Quiet when there is only the last one, shown already. */
export function Marks({ app, ops = record }) {
  const [rows, setRows] = useState([]);
  useEffect(() => {
    let on = true;
    ops.loadMarks(app.id).then((r) => on && setRows(r.ok ? r.data || [] : []));
    return () => {
      on = false;
    };
  }, [app.id, app.status, app.decision_reason, ops]);
  if (rows.length < 2) return null;
  return (
    <div className="mt-2 text-[0.8125rem] text-[#1A1815]" data-testid={`application-marks-${app.id}`}>
      <p className="font-semibold">Every change, oldest first</p>
      <ul>
        {rows.map((m) => (
          <li key={m.at}>
            {when(m.at)}: {STATUS_LABEL[m.status] || m.status}
            {m.by_name ? `, by ${m.by_name}` : ''}
            {m.reason ? `. ${m.reason}` : ''}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DeleteForGood({ app, onGone = () => {}, ops = record }) {
  const [step, setStep] = useState(''); // '' | 'ask' | 'test' | 'real'
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState('');
  const who = app.applicant_name || 'No name given';
  const until = record.keepUntil(app);
  const go = async () => {
    setBusy(true);
    setBad('');
    const r = await ops.deleteApplication(app.id, { test: step === 'test', name });
    setBusy(false);
    if (r.ok) onGone(`${who}: deleted for good.`);
    else setBad(`Not deleted: ${r.reason}.`);
  };
  if (!step)
    return (
      <button type="button" className={`${GHOST} mt-3`} onClick={() => setStep('ask')} data-testid={`application-delete-${app.id}`}>
        Delete for good
      </button>
    );
  return (
    <div className="mt-3 border border-[#8C2F2F] p-3 text-sm text-[#1A1815] space-y-2" data-testid="application-delete-ask">
      <p className="font-semibold">Delete {who} for good?</p>
      <p>
        Their answers, papers, call notes, reasons and signed copy all go. It cannot be undone. The last {record.BACKUPS_KEPT} nightly backups still hold it
        until they are replaced.
      </p>
      {step === 'ask' && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={GHOST} onClick={() => setStep('test')}>
            It was a test
          </button>
          <button type="button" className={GHOST} onClick={() => setStep('real')}>
            It was a real person
          </button>
        </div>
      )}
      {step === 'real' && until && (
        <p data-testid="application-keep-until">
          A real person can bring a fair housing case for two years. It is safer to keep this one until {day(until)}. It is yours to decide.
        </p>
      )}
      {step === 'real' && (
        <label className="block">
          <span className="block mb-1">Type their name to delete it</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="off"
            className="w-full border border-[#E8E4DC] bg-white text-[#1A1815] px-2 py-2 min-h-[44px]"
          />
        </label>
      )}
      <div className="flex flex-wrap gap-2">
        {step !== 'ask' && (
          <button type="button" className={GONE} disabled={busy || (step === 'real' && !record.sameName(name, app.applicant_name))} onClick={go}>
            {busy ? 'Deleting…' : 'Yes, delete it for good'}
          </button>
        )}
        <button
          type="button"
          className={GHOST}
          disabled={busy}
          onClick={() => {
            setStep('');
            setName('');
            setBad('');
          }}
        >
          Keep it
        </button>
      </div>
      {bad && (
        <p role="alert" className="text-[#8C2F2F]">
          {bad}
        </p>
      )}
    </div>
  );
}
