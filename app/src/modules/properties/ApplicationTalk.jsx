// An applicant and us, talking in the app before anybody moves in (DR-2578).
//
// Darrell, 2026-12-30: "to see and to discuss things back and forth, even before they become actual
// tenants. So that way we don't have to discuss things through other social media apps."
// No account. The link says which application; the number they applied with says it is them.
import React, { useCallback, useEffect, useState } from 'react';
import { FIELD, MAIN, PLAIN } from './NasShelf.jsx';
import { Words, when } from './MyHomeAsk.jsx';
import MessageWords from '../../components/MessageWords.jsx';
import { keepMyApplication, keepMyProof, myKeptApplications, myProof } from './application-status.js';
import { answerThem, myTalk, noAnswerNeeded, sayIt, theirTalk } from './application-talk-cloud.js';

const RING = 'focus:outline focus:outline-2 focus:outline-offset-2';
const MINE = Object.freeze({ myTalk, sayIt });
const OURS = Object.freeze({ theirTalk, answerThem, noAnswerNeeded });

const APPLICATION = Object.freeze({
  title: 'Talk with us',
  why: 'Write to us and read our answers here. So nobody else can read your messages, type the cell number or email you applied with. This phone will remember it.',
  key: 'Your cell number or email',
  wrong: 'That is not the number or email on this application. Try the other one, or call us.',
  empty: 'Ask us anything about the home or your application. You do not need an account.',
  closed: 'This application is closed. You are welcome to apply for another home.',
  remember: (id) => !myKeptApplications().some((k) => k.id === id) && keepMyApplication(id),
});

// The front door's own look, and the plain one for a card that also shows inside PoeTech, where the door's styles are not loaded.
const DOOR = Object.freeze({ box: 'pp-form mt-4', title: 'pp-panel-title', note: 'pp-panel-note', button: 'pp-btn' });
export const ANYWHERE = Object.freeze({
  box: 'mt-3',
  title: 'text-base font-semibold text-[#1A1815]',
  note: 'text-sm text-[#5A5751] mt-1',
  button: `${MAIN} mt-2`,
  field: FIELD,
  label: 'block mt-2 text-[0.8125rem] text-[#5A5751]',
});

/** The applicant's side, on their own page. `on` is what it is about: an application, or a question asked before one (DR-2582). */
export function MyTalk({ id, io = MINE, everyMs = 30000, on = APPLICATION, look = DOOR, children = null }) {
  const [proof, setProof] = useState(() => myProof(id));
  const [typed, setTyped] = useState('');
  const [talk, setTalk] = useState(null);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const read = useCallback(
    async (key) => {
      const r = await io.myTalk(id, key);
      if (!r.ok) {
        setTalk((t) => t || { who: 'failed' });
        return 'failed';
      }
      setTalk(r.data);
      if (r.data?.who === 'yes') on.remember(id); // opened from a text on another phone: this one remembers it too
      return r.data?.who;
    },
    [id, io, on]
  );
  useEffect(() => {
    read(proof);
  }, [read, proof]);
  const isIn = talk?.who === 'yes';
  useEffect(() => {
    if (!isIn) return undefined;
    const t = setInterval(() => document.visibilityState !== 'hidden' && read(proof), everyMs);
    return () => clearInterval(t);
  }, [isIn, read, proof, everyMs]);
  if (!talk) return null;

  const open = async (e) => {
    e.preventDefault();
    setBusy(true);
    const key = typed.trim();
    const who = await read(key);
    setBusy(false);
    if (who === 'yes') {
      keepMyProof(id, key);
      setProof(key);
      setSaid('');
    } else
      setSaid(
        who === 'rest'
          ? ''
          : who === 'failed'
            ? 'We could not check that just now. Please try again.'
            : on.wrong
      );
  };
  const send = async () => {
    setBusy(true);
    const r = await io.sayIt(id, proof, body.trim());
    setBusy(false);
    if (!r.ok || !r.data?.sent) return setSaid(`That did not send${r.reason ? `: ${r.reason}` : ''}. What you wrote is still here. Press Send again.`);
    setBody('');
    setSaid('We have it. Our answer comes right here.');
    read(proof);
  };
  return (
    <section className={look.box} data-testid="my-talk" aria-label="Messages with Poe Properties">
      <h3 className={look.title}>{on.title}</h3>
      {talk.who === 'failed' ? (
        <p role="alert" className={look.note}>
          Your messages could not be read just now. They have not gone anywhere.{' '}
          <button type="button" className={`underline min-h-[44px] ${RING}`} onClick={() => read(proof)}>
            Try again
          </button>
        </p>
      ) : talk.who === 'rest' ? (
        <p role="alert" className={look.note}>
          That was tried too many times. To keep your messages private, please wait an hour, or call us.
        </p>
      ) : !isIn ? (
        <form onSubmit={open}>
          <p className={look.note}>{on.why}</p>
          <label className={look.label}>
            {on.key}
            <input className={look.field} value={typed} autoComplete="tel" maxLength={200} data-testid="talk-proof" onChange={(e) => setTyped(e.target.value)} />
          </label>
          <button type="submit" className={`${look.button} ${RING}`} disabled={busy || !typed.trim()} data-testid="talk-open">
            {busy ? 'One moment…' : 'Open my messages'}
          </button>
        </form>
      ) : (
        <>
          {talk.words.length ? (
            <Words words={talk.words} them="Poe Properties" />
          ) : (
            <p className={look.note}>{on.empty}</p>
          )}
          {talk.open ? (
            <>
              <label className={look.label}>
                Your message
                <textarea className={look.field} rows={3} maxLength={4000} value={body} data-testid="talk-body" onChange={(e) => setBody(e.target.value)} />
              </label>
              <button type="button" className={`${look.button} ${RING}`} disabled={busy || !body.trim()} data-testid="talk-send" onClick={send}>
                {busy ? 'Sending…' : 'Send'}
              </button>
            </>
          ) : (
            <p className={look.note}>{on.closed}</p>
          )}
          {children}
        </>
      )}
      {said && (
        <p role="status" className={look.note}>
          {said}
        </p>
      )}
    </section>
  );
}

/** Our side, inside the application. */
export function TheirTalk({ app, io = OURS, onChange = () => {}, everyMs = 30000, page = 'application page', careful = ' They read exactly what you write; keep the reason for a decision out of it.' }) {
  const [words, setWords] = useState(null);
  const [bad, setBad] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const read = useCallback(async () => {
    const r = await io.theirTalk(app.id);
    setBad(r.ok ? '' : r.reason || 'the read was refused');
    if (r.ok) setWords(r.data || []);
  }, [app.id, io]);
  useEffect(() => {
    read();
    const t = setInterval(() => document.visibilityState !== 'hidden' && read(), everyMs);
    return () => clearInterval(t);
  }, [read, everyMs]);
  const act = async (go, done) => {
    setBusy(true);
    const r = await go();
    setBusy(false);
    if (!r.ok) return setSaid(`Not saved: ${r.reason}. ${body.trim() ? 'What you wrote is still here.' : ''}`);
    setSaid(done);
    await read();
    onChange();
    return true;
  };
  const last = words?.[words.length - 1];
  const theirs = last?.from_role === 'applicant' && !last.settled_at;
  const first =
    String(app.applicant_name || '')
      .trim()
      .split(/\s+/)[0] || 'them';
  return (
    <section className="mt-3 border-l-2 border-[#2F5D50] pl-3" data-testid={`their-talk-${app.id}`}>
      <h4 className="text-[0.625rem] uppercase tracking-wider text-[#5A5751]">Messages with {first}</h4>
      {bad && (
        <p role="alert" className="text-sm text-[#8C2F2F]">
          The messages could not be read: {bad}. That is not the same as there being none.
        </p>
      )}
      {words?.length === 0 && (
        <p className="text-sm text-[#5A5751]">Nothing said yet. Write here and it shows on their {page}. They need no account.</p>
      )}
      <ul>
        {(words || []).map((m) => (
          <li key={m.id} className="border-t border-[#E8E4DC] py-2">
            <p className="text-[0.75rem] text-[#5A5751]">
              {m.sender_name || (m.from_role === 'manager' ? 'Manager' : m.from_role === 'landlord' ? 'Owner' : 'Applicant')} · {when(m.sent_at)}
            </p>
            <p className="text-sm text-[#1A1815] whitespace-pre-line break-words">
              <MessageWords text={m.body} />
            </p>
          </li>
        ))}
      </ul>
      <label className="block mt-2 text-[0.8125rem] text-[#5A5751]">
        Write to {first}.{careful}
        <textarea className={FIELD} rows={3} maxLength={4000} value={body} data-testid="answer-body" onChange={(e) => setBody(e.target.value)} />
      </label>
      <div className="flex flex-wrap gap-2 mt-2">
        <button
          type="button"
          className={`${MAIN} ${RING}`}
          disabled={busy || !body.trim()}
          data-testid="answer-send"
          onClick={async () => {
            if (await act(() => io.answerThem(app.id, body.trim()), `Sent. It is on their ${page} now.`)) setBody('');
          }}
        >
          {busy ? 'Sending…' : 'Send'}
        </button>
        {theirs && (
          <button
            type="button"
            className={`${PLAIN} ${RING}`}
            disabled={busy}
            data-testid="no-answer"
            onClick={() => act(() => io.noAnswerNeeded(app.id), 'Done. It is no longer waiting on you.')}
          >
            No answer needed
          </button>
        )}
      </div>
      {said && (
        <p role="status" className="text-sm text-[#1A1815] mt-2">
          {said}
        </p>
      )}
    </section>
  );
}
