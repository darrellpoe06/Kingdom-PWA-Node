// The applicant's own page: one word, a date, and what happens next (DR-2248).
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { HOME_GONE, STANDS_AS } from './application-status.js';
import { finishMyApplication, myApplicationAnswered, myApplicationStatus, myMoneyDay } from './applications-cloud.js';
import { iLooked, phoneCanBeTold, tellThisPhone } from './application-news.js';
import { SignYes } from './SignYes.jsx';
import { signingWords, storedWords } from './sign-form.js';
import { dayWords, today } from './waiting-list.js';
import { MyPapers } from './ApplicationPapers.jsx';
import { ApplicationFields, leftBlank } from './ApplicationFields.jsx';
import { MyTalk } from './ApplicationTalk.jsx';

const OPEN = ['submitted', 'reviewing', 'waitlisted'];
const day = (iso) => (iso ? new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '');
const CLOUD = Object.freeze({ iLooked, tellThisPhone, myApplicationStatus, myApplicationAnswered, finishMyApplication, myMoneyDay });

/** The questions still without an answer, on the page, for the one who sent it (DR-2280). */
function FinishIt({ id, io }) {
  const [need, setNeed] = useState(null);
  const [values, setValues] = useState({});
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const [yes, setYes] = useState(false);
  const [asked, setAsked] = useState(false);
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
  const words = signingWords('these answers');
  const typed = Object.values(values).some((v) => String(v).trim());
  const save = async () => {
    setAsked(true);
    if (!yes) return;
    setBusy(true);
    const { failed, ...answers } = values;
    const r = await io.finishMyApplication(id, answers, undefined, storedWords(words));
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
      <SignYes words={words} checked={yes} onChange={setYes} asked={asked} />
      <button type="button" className="pp-btn focus:outline focus:outline-2 focus:outline-offset-2" disabled={busy || !typed} onClick={save}>
        {busy ? 'Sending…' : 'Send these answers'}
      </button>
    </div>
  );
}

/** Told the moment it moves, on this phone, with no account (DR-2319). */
function TellMe({ id, io, can = phoneCanBeTold() }) {
  const [at, setAt] = useState('');
  if (can === 'no') return null;
  if (can === 'home-screen')
    return (
      <p className="pp-panel-note" data-testid="tell-home-screen">
        An iPhone does not let a page like this one ring it. Keep this link: the page changes by itself the moment we do, and we will call or text you.
      </p>
    );
  if (at === 'on')
    return (
      <p role="status" className="pp-panel-note" data-testid="tell-on">
        Done. This phone will be told when your application moves or we write to you. It will not say what until you open it.
      </p>
    );
  return (
    <div className="mt-3">
      <button
        type="button"
        className="pp-btn focus:outline focus:outline-2 focus:outline-offset-2"
        disabled={at === 'busy'}
        data-testid="tell-me"
        onClick={async () => {
          setAt('busy');
          const r = await io.tellThisPhone(id);
          setAt(r.ok ? 'on' : r.reason === 'not-allowed' ? 'no' : 'failed');
        }}
      >
        {at === 'busy' ? 'One moment…' : 'Tell this phone when it changes'}
      </button>
      {at === 'no' && <p role="alert" className="pp-panel-note">This phone has alerts turned off for this site. That is all right: we will call or text you.</p>}
      {at === 'failed' && <p role="alert" className="pp-panel-note">That did not work just now. You can press it again. We will also call or text you.</p>}
    </div>
  );
}

/** On the waiting list: the day they told us, and changing it themselves (DR-2566). */
function MyDay({ id, day = '', io, onSaved }) {
  const [to, setTo] = useState(day);
  const [at, setAt] = useState('');
  return (
    <div className="pp-form mt-3" data-testid="my-money-day">
      <p className="pp-panel-note">
        {day ? `You told us you will have the first month’s rent and the deposit ${dayWords(day)}.` : 'Tell us the day you will have the first month’s rent and the deposit.'}
      </p>
      <label>
        {day ? 'Has the day changed?' : 'The day'}
        <input type="date" min={today()} value={to} onChange={(e) => setTo(e.target.value)} />
      </label>
      <button
        type="button"
        className="pp-btn focus:outline focus:outline-2 focus:outline-offset-2"
        disabled={!to || to === day || at === 'busy'}
        onClick={async () => {
          setAt('busy');
          const r = await io.myMoneyDay(id, to);
          setAt(r.ok ? 'saved' : 'failed');
          if (r.ok) onSaved();
        }}
      >
        {at === 'busy' ? 'Saving…' : 'Save this day'}
      </button>
      {at === 'saved' && <p role="status" className="pp-panel-note">Thank you. We have it.</p>}
      {at === 'failed' && <p role="alert" className="pp-panel-note">That did not save. Choose today or a day after it, and press Save again, or call us.</p>}
    </div>
  );
}

const AGAIN_MS = 60000;
/** `ours`: our own people looking at exactly what the applicant sees. Nothing here acts, and it is not counted as them. */
export default function ApplicationStatus({ id, io = CLOUD, ours = false }) {
  const [at, setAt] = useState({ loading: true });
  const read = useCallback(async () => {
    setAt({ loading: true });
    setAt({ loading: false, ...(await io.myApplicationStatus(id)) });
  }, [id, io]);
  useEffect(() => {
    read();
  }, [read]);
  // While it is open it keeps itself true; nobody has to press anything.
  useEffect(() => {
    const t = setInterval(async () => {
      if (document.visibilityState === 'hidden') return;
      const r = await io.myApplicationStatus(id);
      if (r?.ok) setAt({ loading: false, ...r });
    }, AGAIN_MS);
    return () => clearInterval(t);
  }, [id, io]);
  const saw = useRef('');
  useEffect(() => {
    if (ours || !at.ok || !STANDS_AS[at.status] || saw.current === at.status) return;
    saw.current = at.status;
    io.iLooked?.(id);
  }, [at, id, io, ours]);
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
          <p className="pp-panel-note">{at.homeGone ? HOME_GONE : s.body}</p>
          <p className="pp-panel-note">
            Sent {day(at.sentAt)}
            {at.decidedAt ? `. Decided ${day(at.decidedAt)}` : ''}.
          </p>
        </div>
      )}
      {!ours && at.ok && at.status === 'waitlisted' && !at.homeGone && (
        <MyDay id={id} day={at.moneyOn} io={io} onSaved={async () => { const r = await io.myApplicationStatus(id); if (r?.ok) setAt({ loading: false, ...r }); }} />
      )}
      {!ours && at.ok && s && <MyTalk id={id} />}
      {!ours && at.ok && [...OPEN, 'approved'].includes(at.status) && <TellMe id={id} io={io} />}
      {!ours && at.ok && s && <FinishIt id={id} io={io} />}
      {!ours && at.ok && OPEN.includes(at.status) && <MyPapers applicationId={id} />}
      {!ours && (
        <button type="button" className="pp-btn mt-3 focus:outline focus:outline-2 focus:outline-offset-2" onClick={read} disabled={at.loading}>
          Check again
        </button>
      )}
    </section>
  );
}
