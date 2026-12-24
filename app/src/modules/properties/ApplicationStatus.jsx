// The applicant's own page: one word, a date, and what happens next (DR-2248).
import React, { useCallback, useEffect, useState } from 'react';
import { STANDS_AS } from './application-status.js';
import { finishMyApplication, myApplicationAnswered, myApplicationStatus } from './applications-cloud.js';
import { MyPapers } from './ApplicationPapers.jsx';
import { ApplicationFields, leftBlank } from './ApplicationFields.jsx';

const day = (iso) => (iso ? new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '');
const CLOUD = Object.freeze({ myApplicationStatus, myApplicationAnswered, finishMyApplication });

/** The questions still without an answer, on the page, for the one who sent it (DR-2280). */
function FinishIt({ id, io }) {
  const [need, setNeed] = useState(null);
  const [values, setValues] = useState({});
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let here = true;
    io.myApplicationAnswered?.(id).then((r) => {
      if (!here || !r?.ok || !r.open) return;
      const have = Object.fromEntries(r.answered.map((k) => [k, 'yes']));
      setNeed(leftBlank(have).map((b) => b.key));
    });
    return () => {
      here = false;
    };
  }, [id, io]);
  if (said) return <p role="status" className="pp-panel-lead">{said}</p>;
  if (!need?.length) return null;
  const typed = Object.values(values).some((v) => String(v).trim());
  const save = async () => {
    setBusy(true);
    const r = await io.finishMyApplication(id, values);
    setBusy(false);
    if (r.ok) setSaid('Thank you. We have your answers.');
    else setSaid('');
    if (!r.ok) setValues((v) => ({ ...v, failed: 'yes' }));
  };
  return (
    <div className="pp-form mt-3" data-testid="finish-application">
      <h3 className="pp-panel-title">Finish your application</h3>
      <p className="pp-panel-note">These questions still have no answer. We call your landlord and your references before we decide, so please fill in all you can.</p>
      <ApplicationFields values={values} only={need} set={(key) => (e) => setValues((p) => ({ ...p, [key]: e.target.value }))} />
      {values.failed && <p role="alert" className="pp-panel-note">That did not save. Everything you typed is still here. Press Send again.</p>}
      <button type="button" className="pp-btn focus:outline focus:outline-2 focus:outline-offset-2" disabled={busy || !typed} onClick={save}>
        {busy ? 'Sending…' : 'Send these answers'}
      </button>
    </div>
  );
}

export default function ApplicationStatus({ id, io = CLOUD }) {
  const [at, setAt] = useState({ loading: true });
  const read = useCallback(async () => {
    setAt({ loading: true });
    setAt({ loading: false, ...(await io.myApplicationStatus(id)) });
  }, [id, io]);
  useEffect(() => {
    read();
  }, [read]);
  const s = STANDS_AS[at.status];
  return (
    <section className="pp-panel" data-testid="application-status">
      <span className="pp-kicker">Your application</span>
      {at.loading ? (
        <p className="pp-panel-note">One moment…</p>
      ) : !at.ok ? (
        <p role="alert" className="pp-panel-note">
          We could not reach your application just now. It has not gone anywhere. Press Check again.
        </p>
      ) : !s ? (
        <p className="pp-panel-note">We do not have an application at this link. Check that you opened the whole link, or call us.</p>
      ) : (
        <div aria-live="polite">
          <h2 className="pp-panel-lead">{s.title}</h2>
          <p className="pp-panel-note">{s.body}</p>
          <p className="pp-panel-note">
            Sent {day(at.sentAt)}
            {at.decidedAt ? `. Decided ${day(at.decidedAt)}` : ''}.
          </p>
        </div>
      )}
      {at.ok && s && <FinishIt id={id} io={io} />}
      {at.ok && ['submitted', 'reviewing'].includes(at.status) && <MyPapers applicationId={id} />}
      <button type="button" className="pp-btn mt-3 focus:outline focus:outline-2 focus:outline-offset-2" onClick={read} disabled={at.loading}>
        Check again
      </button>
    </section>
  );
}
