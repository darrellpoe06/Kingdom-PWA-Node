// Ask about a home before applying, and read our answer here (DR-2582).
//
// Darrell, 2026-12-30: "to discuss things back and forth... so that way we don't have to discuss things through other
// social media apps." A name and a cell number are needed, and there is a daily limit. No account.
import React, { useMemo, useState } from 'react';
import { ANYWHERE, MyTalk } from './ApplicationTalk.jsx';
import TellMe, { QUESTION } from './TellMe.jsx';
import { FIELD, MAIN, PLAIN } from './NasShelf.jsx';
import { keepMyProof, keepMyQuestion, myKeptQuestions, myProof } from './application-status.js';
import { askAboutAHome, myQuestion, sayOnMyQuestion, tellThisPhoneOfAnAnswer } from './home-question-cloud.js';
import { newId } from './new-id.js';

const RING = 'focus:outline focus:outline-2 focus:outline-offset-2';
const LABEL = 'block mt-2 text-[0.8125rem] text-[#5A5751]';
const CLOUD = Object.freeze({ askAboutAHome, myQuestion, sayOnMyQuestion, tellThisPhoneOfAnAnswer });
const ABOUT = Object.freeze({
  title: 'Your question',
  why: 'Read our answer and write back here. So nobody else can read it, type the cell number you asked with. This phone will remember it.',
  key: 'Your cell number',
  wrong: 'That is not the number this question was sent with. Try another, or call us.',
  empty: 'Ask us anything about the home.',
  closed: 'We are not taking more messages here. Please call us.',
  remember: (id) => !myKeptQuestions().some((k) => k.id === id) && keepMyQuestion(id),
});

/** The question and our answers, for whoever asked: under the home, and at its own link. */
export function QuestionPage({ id, io = CLOUD }) {
  const talk = useMemo(() => ({ myTalk: io.myQuestion, sayIt: io.sayOnMyQuestion }), [io]);
  const tell = useMemo(() => ({ tellThisPhone: (q) => io.tellThisPhoneOfAnAnswer(q, myProof(q)) }), [io]);
  return (
    <MyTalk id={id} io={talk} on={ABOUT} look={ANYWHERE}>
      <TellMe id={id} io={tell} about={QUESTION} look={{ ...ANYWHERE, button: PLAIN }} />
    </MyTalk>
  );
}

const tenDigits = (p) => /^1?[2-9]\d{9}$/.test(String(p).replace(/\D/g, ''));

/** `preview`: our own people looking at the page as a stranger sees it. Nothing is sent. */
export default function AskAboutHome({ rentalId, place = '', preview = false, io = CLOUD }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: '', phone: '', body: '' });
  const [id] = useState(newId);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));
  const send = async (e) => {
    e.preventDefault();
    const need = !f.name.trim() ? 'your name' : !tenDigits(f.phone) ? 'your cell number, all ten digits' : !f.body.trim() ? 'your question' : '';
    if (need) return setSaid(`Please write ${need}.`);
    if (preview) return setSaid('This is a preview, so nothing was sent. A person looking for a home sends it from here.');
    setBusy(true);
    setSaid('');
    const r = await io.askAboutAHome({ id, rentalId, name: f.name.trim(), phone: f.phone.trim(), body: f.body.trim() });
    setBusy(false);
    if (!r.ok || !r.data?.sent) return setSaid(`That did not send${r.reason ? `: ${r.reason}` : ''}. What you wrote is still here.`);
    keepMyQuestion(id, place);
    keepMyProof(id, f.phone);
    setSent(true);
  };
  return (
    <div className="mt-2" data-testid={`ask-about-${rentalId}`}>
      <button type="button" className={`${PLAIN} ${RING}`} aria-expanded={open} data-testid="ask-open" onClick={() => setOpen(!open)}>
        {open ? 'Close the question' : 'Ask a question — no account needed'}
      </button>
      {open && sent && (
        <>
          <p role="status" className="mt-2 text-sm text-[#1A1815]">
            We have it. Our answer comes right here, and this phone will show you the way back.
          </p>
          <QuestionPage id={id} io={io} />
        </>
      )}
      {open && !sent && (
        <form onSubmit={send} noValidate>
          <label className={LABEL}>
            Your name
            <input className={FIELD} autoComplete="name" maxLength={80} value={f.name} data-testid="ask-name" onChange={set('name')} />
          </label>
          <label className={LABEL}>
            Your cell number
            <input
              className={FIELD}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={30}
              value={f.phone}
              data-testid="ask-phone"
              onChange={set('phone')}
            />
          </label>
          <label className={LABEL}>
            Your question
            <textarea className={FIELD} rows={3} maxLength={4000} value={f.body} data-testid="ask-body" onChange={set('body')} />
          </label>
          <p className="mt-1 text-[0.8125rem] text-[#5A5751]">Only Poe Properties sees this. We answer here, or we may call or text you.</p>
          {said && (
            <p role="alert" className="mt-1 text-sm text-[#1A1815]" data-testid="ask-said">
              {said}
            </p>
          )}
          <button type="submit" className={`${MAIN} ${RING} mt-2`} disabled={busy} data-testid="ask-send">
            {busy ? 'Sending…' : 'Send'}
          </button>
        </form>
      )}
    </div>
  );
}
