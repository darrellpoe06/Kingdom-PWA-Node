// "I live in one of your homes" (DR-2497). For somebody signed in whom nothing on record matched yet: they say which home, and
// write to us at once. Nobody is left looking at homes for rent when they already live in one.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { PLAIN, MAIN, FIELD } from './NasShelf.jsx';
import MessageWords from '../../components/MessageWords.jsx';
import { CONNECT } from './connect-cloud.js';

const SMALL = 'text-[0.8125rem] text-[#5A5751]';
const RING = 'focus:outline focus:outline-2';
export const when = (at) => new Date(at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export function Words({ words, them }) {
  return (
    <ul className="my-2">
      {words.map((w) => (
        <li key={w.id} className="border-t border-[#E8E4DC] py-2">
          <p className="text-[0.75rem] text-[#5A5751]">
            {w.mine ? 'You' : them} · {when(w.at)}
          </p>
          <p className="text-sm text-[#1A1815] whitespace-pre-line break-words">
            <MessageWords text={w.body} />
          </p>
        </li>
      ))}
    </ul>
  );
}

export default function MyHomeAsk({ onIn = () => {}, io = CONNECT, everyMs = 30000 }) {
  const [mine, setMine] = useState(undefined);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: '', home: '', body: '' });
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const into = useRef(onIn);
  into.current = onIn;
  const load = useCallback(async () => {
    const r = await io.mine();
    if (!r.ok) return setMine((m) => m ?? null);
    setMine(r.data || null);
    if (r.data?.state === 'connected') into.current();
  }, [io]);
  useEffect(() => {
    load();
  }, [load]);
  const waiting = mine?.state === 'waiting';
  useEffect(() => {
    if (!waiting) return undefined;
    const t = setInterval(() => document.visibilityState !== 'hidden' && load(), everyMs);
    return () => clearInterval(t);
  }, [waiting, load, everyMs]);
  if (mine === undefined) return null;
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const ready = f.body.trim() && (mine || (f.name.trim() && f.home.trim()));
  const send = async () => {
    setBusy(true);
    const r = await io.write(f.body.trim(), f.name.trim(), f.home.trim());
    setBusy(false);
    if (!r.ok) return setSaid(`Not sent: ${r.reason}. What you wrote is still here.`);
    setF((x) => ({ ...x, body: '' }));
    setSaid('We have it. The answer comes right here.');
    load();
  };
  if (!mine && !open)
    return (
      <section className="border-2 border-[#2F5D50] bg-white p-3 mb-3" data-testid="my-home-ask">
        <p className="text-sm text-[#1A1815]">
          <strong>Do you live in one of our homes?</strong> Tell us which one, and you can write to us now.
        </p>
        <button type="button" className={`${MAIN} ${RING} mt-2`} data-testid="i-live-here" onClick={() => setOpen(true)}>
          Yes, I live here
        </button>
      </section>
    );
  return (
    <section className="border-2 border-[#2F5D50] bg-white p-3 mb-3" data-testid="my-home-ask">
      <h3 className="text-sm font-semibold text-[#1A1815]">{mine ? `Your home: ${mine.home}` : 'Which home is yours?'}</h3>
      {waiting && <p className={SMALL}>We are matching you to your home. You can write to us here until then.</p>}
      {mine?.state === 'no' && <p className={SMALL}>We could not match you to a home. If that is wrong, write to us here.</p>}
      {mine && <Words words={mine.words} them="Poe Properties" />}
      {!mine && (
        <>
          <label className={`block mt-2 ${SMALL}`}>
            Your name
            <input className={FIELD} autoComplete="name" maxLength={80} value={f.name} data-testid="ask-name" onChange={set('name')} />
          </label>
          <label className={`block mt-2 ${SMALL}`}>
            Your address
            <input className={FIELD} autoComplete="street-address" maxLength={160} value={f.home} data-testid="ask-home" onChange={set('home')} />
          </label>
        </>
      )}
      <label className={`block mt-2 ${SMALL}`}>
        Your message
        <textarea className={FIELD} rows={3} maxLength={4000} value={f.body} data-testid="ask-body" onChange={set('body')} />
      </label>
      <button type="button" className={`${MAIN} ${RING} mt-2`} disabled={busy || !ready} data-testid="ask-send" onClick={send}>
        {busy ? 'Sending…' : 'Send'}
      </button>
      {said && (
        <p role="status" className="text-sm text-[#1A1815] mt-2">
          {said}
        </p>
      )}
      {!mine && (
        <button type="button" className={`${PLAIN} ${RING} mt-2 ml-2`} onClick={() => setOpen(false)}>
          Close
        </button>
      )}
    </section>
  );
}
