// =============================================================================
// TenantForm — one link, one page, and they are in
// =============================================================================
// Darrell, 2026-12-23: "our users can interact with it without having any
// issues or even needing anything from us. It should be self-explanatory and
// obvious."
//
// A tenant opens the link from a text. The page asks who they are, a PIN to
// come back with, and what we need to know about their home; one button sends
// it. Their login is made by the same button. If the landlord sent them the
// link they are in at once; if not, it says plainly that it waits for a yes.
// Every answer stays on the page until it is saved.
// =============================================================================
import React, { useEffect, useMemo, useState } from 'react';
import { DETAIL_SECTIONS, whatIsMissing } from './tenant-form.js';
import { KeepCopy, SignYes } from './SignYes.jsx';
import { myCopyLines, signingWords, storedWords } from './sign-form.js';
import { openLogin, submitTenantForm, myFormStatus, myHomeDetails, saveTenancyDetails } from './tenant-form-cloud.js';
import { loadMyLandlordSeat } from './cloud.js';
import { formatPhone } from '../../lib/member-contact.js';

const QUESTIONS = Object.fromEntries(DETAIL_SECTIONS.flatMap((s) => s.fields.map((f) => [f.key, f.label])));
const CLOUD = Object.freeze({ openLogin, submitTenantForm, myFormStatus, myHomeDetails, saveTenancyDetails, loadMyLandlordSeat: () => loadMyLandlordSeat() });
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E10600]';
const WAIT_MS = 20000;
const late = { ok: false, reason: 'late' };
const within = (promise) => {
  let t;
  const slow = new Promise((resolve) => {
    t = setTimeout(() => resolve(late), WAIT_MS);
  });
  return Promise.race([Promise.resolve(promise).catch(() => late), slow]).finally(() => clearTimeout(t));
};
const WHY = {
  pin: 'That number already has a login here, and this PIN does not open it. Type the 6-digit PIN you chose before.',
  login: 'Your login could not be made. Check your number and PIN, then press Send again.',
  closed: 'This link is not taking forms right now. Please call us.',
  send: 'That did not send. Press Send again, or call us.',
  late: 'No answer yet. Check your signal, then press Send again.',
};

/** One question: a label you can tap, and the right keyboard for the answer. */
export function Question({ field, value, onChange }) {
  const common = { value: value || '', onChange: (e) => onChange(e.target.value), 'data-testid': `home-${field.key}` };
  return (
    <label>
      {field.label}
      {field.type === 'select' ? (
        <select {...common}>
          <option value="">Choose one</option>
          {field.options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      ) : field.type === 'textarea' ? (
        <textarea rows={3} maxLength={400} placeholder={field.placeholder} {...common} />
      ) : (
        <input type={field.type} inputMode={field.inputMode} maxLength={400} placeholder={field.placeholder} {...common} />
      )}
    </label>
  );
}

/** What we already have for their home, to check and correct, never to type again (DR-2272). */
function WhatWeHave({ io }) {
  const [home, setHome] = useState(null);
  const [v, setV] = useState({});
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const [yes, setYes] = useState(false);
  const [asked, setAsked] = useState(false);
  useEffect(() => {
    let on = true;
    within(io.myHomeDetails()).then((r) => {
      if (!on || !r?.ok || !r.tenancyId) return;
      setHome(r);
      setV(r.details);
    });
    return () => {
      on = false;
    };
  }, [io]);
  if (!home) return null;
  const words = signingWords('that what is on this page is right');
  const save = async () => {
    setAsked(true);
    if (!yes) return;
    setBusy(true);
    const same = JSON.stringify(v) === JSON.stringify(home.details);
    const r = await within(io.saveTenancyDetails(home.tenancyId, v, undefined, storedWords(words)));
    setBusy(false);
    if (r?.ok) {
      setHome({ ...home, details: v, checkedAt: new Date().toISOString() });
      setYes(false);
      setAsked(false);
    }
    setSaid(r?.ok ? (same ? 'Thank you. We noted that nothing has changed.' : 'Saved. Thank you.') : 'That did not save. Everything you typed is still here. Press Save again.');
  };
  return (
    <div className="pp-form mt-4" data-testid="what-we-have">
      <h3 className="pp-panel-title">Is this still right?</h3>
      <p className="pp-panel-note">This is what we have for your home. Change only what is different. You never fill it all out again.</p>
      {home.checkedAt && <p className="pp-panel-note">Last checked {new Date(home.checkedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}.</p>}
      {DETAIL_SECTIONS.map((s) => (
        <fieldset key={s.title}>
          <legend>{s.title}</legend>
          {s.fields.map((f) => (
            <Question key={f.key} field={f} value={v[f.key]} onChange={(x) => setV((p) => ({ ...p, [f.key]: x }))} />
          ))}
        </fieldset>
      ))}
      <SignYes words={words} checked={yes} onChange={setYes} asked={asked} />
      <button type="button" className={`pp-btn mt-3 ${FOCUS}`} onClick={save} disabled={busy} data-testid="what-we-have-save">
        {busy ? 'Saving…' : JSON.stringify(v) === JSON.stringify(home.details) ? 'Nothing has changed' : 'Save what changed'}
      </button>
      {said && (
        <p role="status" className="pp-panel-note">
          {said}
        </p>
      )}
    </div>
  );
}

export default function TenantForm({ rentalId, session = null, onOpenApp, io = CLOUD }) {
  const signedIn = Boolean(session?.user?.id);
  const [who, setWho] = useState({ first: '', last: '', phone: '', email: '', pin: '' });
  const [answers, setAnswers] = useState({});
  const [stage, setStage] = useState(signedIn ? 'checking' : 'form'); // checking | form | waiting | in | landlord
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState('');
  const [tried, setTried] = useState(false);
  const [yes, setYes] = useState(false);
  const [copy, setCopy] = useState(null);

  // Someone coming back to the link is told where they stand, not asked twice.
  // A landlord opening the link he is about to send must not become a tenant.
  const uid = session?.user?.id || null;
  const cameSignedIn = React.useRef(signedIn);
  useEffect(() => {
    if (!uid || !cameSignedIn.current) return undefined;
    let on = true;
    Promise.all([within(io.loadMyLandlordSeat()), within(io.myFormStatus())]).then(([seat, mine]) => {
      if (!on) return;
      if (seat?.ok && seat.seat) setStage('landlord');
      else if (mine?.ok && mine.state === 'approved') setStage('in');
      else if (mine?.ok && mine.state === 'pending') setStage('waiting');
      else {
        setNote(mine?.ok && mine.state === 'more-info' ? mine.note : '');
        setStage('form');
      }
    });
    return () => {
      on = false;
    };
  }, [uid, io]);

  const fullName = `${who.first} ${who.last}`.trim();
  const words = signingWords('this form about my home', fullName);
  const need = useMemo(() => whatIsMissing({ ...who, signedIn }), [who, signedIn]);
  const set = (k) => (e) => setWho((p) => ({ ...p, [k]: e.target.value }));

  const send = async () => {
    setTried(true);
    setFailed('');
    if (need.length || busy || !yes) return;
    setBusy(true);
    if (!signedIn) {
      const login = await within(io.openLogin({ phone: who.phone, pin: who.pin, name: `${who.first} ${who.last}`.trim() }));
      if (!login?.ok) {
        setBusy(false);
        setFailed(WHY[login?.reason] || WHY.login);
        return;
      }
    }
    const res = await within(io.submitTenantForm({ rentalId, ...who, details: answers, signed: storedWords(words) }));
    setBusy(false);
    if (!res?.ok) {
      setFailed(WHY[res?.reason] || WHY.send);
      return;
    }
    setCopy(myCopyLines({ what: 'tenant form', name: fullName, words: storedWords(words), answers: { Phone: who.phone, Email: who.email, ...answers }, labels: QUESTIONS }));
    setStage(res.state === 'in' ? 'in' : 'waiting');
  };

  if (stage === 'checking') return <p className="pp-panel-note p-3">One moment…</p>;

  if (stage === 'in' || stage === 'waiting') {
    return (
      <div className="pp-step">
        <div className="pp-panel" data-testid={`tenant-form-${stage}`} role="status">
          <span className="pp-kicker">Poe Properties</span>
          <h2 className="pp-panel-title">{stage === 'in' ? 'You are in. Welcome home.' : 'We have your form. Thank you.'}</h2>
          {stage === 'in' ? (
            <>
              <p className="pp-panel-lead">From here you can message us, report something broken with a picture, and see your rent and payments.</p>
              <button type="button" className={`pp-btn mt-3 ${FOCUS}`} onClick={onOpenApp}>
                Open my home
              </button>
            </>
          ) : (
            <p className="pp-panel-lead">
              Your landlord checks it and says yes. Nothing else is needed from you. Come back to this same link any time to see if you are in.
            </p>
          )}
          <KeepCopy lines={copy} name="My tenant form" />
          <p className="pp-panel-note">
            {who.phone
              ? `Next time, sign in with ${formatPhone(who.phone) || who.phone} and your 6-digit PIN.`
              : 'Next time, sign in with your cell number and your 6-digit PIN.'}
          </p>
          {stage === 'in' && io.myHomeDetails && <WhatWeHave io={io} />}
        </div>
      </div>
    );
  }

  const landlord = stage === 'landlord';
  return (
    <div className="pp-step">
      <div className="pp-panel pp-form" data-testid="tenant-form">
        <span className="pp-kicker">Your home</span>
        <h2 className="pp-panel-title">Tell us about your home</h2>
        <p className="pp-panel-lead">Takes about three minutes. Press Send and you will have your own login to message us, report repairs and see your rent.</p>
        <p className="pp-panel-note">Rented from us a while? We may already have the rest. Fill in the starred ones, press Send, and check what we have on the next page.</p>
        {landlord && (
          <p className="pp-panel-note" data-testid="tenant-form-landlord">
            This is what your tenant sees. You are signed in as the landlord, so Send is off here. To fill it in for them, use Applications, Current tenants.
          </p>
        )}
        {note && (
          <p className="pp-panel-note" role="status">
            Your landlord asked: {note}
          </p>
        )}
        <fieldset className="mt-4">
          <legend>About you</legend>
          <label>
            First name *
            <input value={who.first} onChange={set('first')} autoComplete="given-name" data-testid="home-first" />
          </label>
          <label>
            Last name *
            <input value={who.last} onChange={set('last')} autoComplete="family-name" data-testid="home-last" />
          </label>
          <label>
            Cell phone *
            <input value={who.phone} onChange={set('phone')} type="tel" inputMode="tel" autoComplete="tel" data-testid="home-phone" />
            <span className="pp-help">Use the number we text you on.</span>
          </label>
          <label>
            Email, if you use one
            <input value={who.email} onChange={set('email')} type="email" autoComplete="email" />
          </label>
          {!signedIn && (
            <label>
              Choose a 6-digit PIN *
              <input
                value={who.pin}
                onChange={(e) => setWho((p) => ({ ...p, pin: e.target.value.replace(/\D/g, '').slice(0, 6) }))}
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                data-testid="home-pin"
              />
              <span className="pp-help">You sign in with your cell number and this PIN. Write it down.</span>
            </label>
          )}
        </fieldset>
        {DETAIL_SECTIONS.map((s) => (
          <fieldset key={s.title}>
            <legend>{s.title}</legend>
            {s.fields.map((f) => (
              <Question key={f.key} field={f} value={answers[f.key]} onChange={(v) => setAnswers((p) => ({ ...p, [f.key]: v }))} />
            ))}
          </fieldset>
        ))}
        <p className="pp-panel-note">Only the starred ones are needed. We never ask for your Social Security number or a bank account here.</p>
        {!landlord && <SignYes words={words} checked={yes} onChange={setYes} asked={tried && need.length === 0} />}
        {!landlord && (
          <button type="button" className={`pp-btn mt-3 ${FOCUS}`} onClick={send} disabled={busy} data-testid="tenant-form-send">
            {busy ? 'Sending…' : 'Send'}
          </button>
        )}
        {tried && need.length > 0 && (
          <p role="alert" className="pp-panel-note" data-testid="tenant-form-missing">
            Still needed: {need.join(', ')}.
          </p>
        )}
        {failed && (
          <p role="alert" className="pp-panel-note" data-testid="tenant-form-failed">
            {failed} Everything you typed is still here.
          </p>
        )}
      </div>
    </div>
  );
}
