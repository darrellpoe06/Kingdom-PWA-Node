// How the manager, the workers and the tenants talk, for the owner alone (DR-2295).
import React, { useEffect, useState } from 'react';
import { howLong, howWeTalk, loadHowWeTalk, loadMarks, markMessage, wordsToLookAt } from './respect.js';

const btn =
  'text-[0.6875rem] uppercase tracking-wider px-3 py-2 min-h-[44px] border bg-white text-[#1A1815] border-[#E8E4DC] focus:outline focus:outline-2 focus:outline-[#2F5D50] disabled:opacity-40';
const CLOUD = Object.freeze({ loadHowWeTalk });

/** Said before sending, never a stop: the person writing decides. */
export function ReadItOnceMore({ body }) {
  const words = wordsToLookAt(body);
  if (!words.length) return null;
  return (
    <p role="status" className="text-sm text-[#8A6510] mb-2" data-testid="read-it-once-more">
      We deal in respect. Read this once more before you send it: {words.map((w) => `“${w}”`).join(', ')}.
    </p>
  );
}

/** Under somebody else's message: this was not respectful, and why. */
export function MarkMessage({ message, mine = false, marked = false, onMarked = () => {}, mark = markMessage }) {
  const [open, setOpen] = useState(false);
  const [why, setWhy] = useState('');
  const [bad, setBad] = useState('');
  if (mine) return null;
  const send = async (off) => {
    const r = await mark(message.id, why, off);
    if (!r.ok) {
      setBad('That was not saved. Press it again.');
      return;
    }
    setBad('');
    setOpen(false);
    onMarked(message.id, !off);
  };
  if (marked)
    return (
      <p className="text-xs text-[#5A5751]">
        You marked this as not respectful. Only the owners see that.{' '}
        <button type="button" className="underline min-h-[44px] focus:outline focus:outline-2" onClick={() => send(true)}>
          Take it back
        </button>
      </p>
    );
  return (
    <div>
      {!open ? (
        <button type="button" className="text-xs underline text-[#5A5751] min-h-[44px] focus:outline focus:outline-2" onClick={() => setOpen(true)}>
          This was not respectful
        </button>
      ) : (
        <>
          <label className="block text-xs text-[#5A5751]">
            What was wrong with it? Only the owners read this. The person who wrote it is not told
            <input
              className="block w-full text-sm border border-[#E8E4DC] bg-white text-[#1A1815] px-2 py-2 min-h-[44px] mt-1"
              maxLength={500}
              value={why}
              onChange={(e) => setWhy(e.target.value)}
            />
          </label>
          <button type="button" className={`${btn} mt-1 mr-2`} onClick={() => send(false)}>
            Tell the owners
          </button>
          <button type="button" className={`${btn} mt-1`} onClick={() => setOpen(false)}>
            Cancel
          </button>
        </>
      )}
      {bad && (
        <p role="alert" className="text-xs text-[#8C2F2F]">
          {bad}
        </p>
      )}
    </div>
  );
}

/** The messages this person already marked, so the thread can say so. */
export function useMyMarks(me, load = loadMarks) {
  const [ids, setIds] = useState(new Set());
  useEffect(() => {
    let on = true;
    if (me) load().then((r) => on && r.ok && setIds(new Set(r.marks.filter((k) => k.by_user === me).map((k) => k.message_id))));
    return () => {
      on = false;
    };
  }, [me, load]);
  const set = (id, yes) =>
    setIds((s) => {
      const n = new Set(s);
      if (yes) n.add(id);
      else n.delete(id);
      return n;
    });
  return [ids, set];
}

export default function HowWeTalk({ invites = [], io = CLOUD }) {
  const [at, setAt] = useState({ people: null, busy: false, bad: false });
  const read = async () => {
    setAt((s) => ({ ...s, busy: true }));
    const r = await io.loadHowWeTalk();
    setAt({ people: r.ok ? howWeTalk({ ...r, invites }) : null, busy: false, bad: !r.ok });
  };
  return (
    <section className="bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3" data-testid="how-we-talk">
      <h3 className="text-[0.6875rem] uppercase tracking-[0.2em] font-semibold text-[#2F5D50] mb-2">How everyone talks to each other</h3>
      <p className="text-sm text-[#5A5751] mb-2">
        Manager, workers and tenants, by the same measure. A message is here because somebody marked it, or because of a word worth a look. Read it, and what
        came before it, then decide. Only the owners see this. Texts and calls outside the app are not in it.
      </p>
      {at.bad && (
        <p role="alert" className="text-sm text-[#8C2F2F] mb-2">
          It could not be read just now. Press Check again.
        </p>
      )}
      {at.people?.length === 0 && <p className="text-sm text-[#5A5751] mb-2">No messages in the app yet.</p>}
      {at.people?.map((p) => (
        <details key={p.id} className="border-b border-[#E8E4DC] py-1" data-testid="how-one-talks">
          <summary className="cursor-pointer min-h-[44px] py-2 text-sm text-[#1A1815]">
            <strong>{p.name}</strong>
            {p.name === p.role ? '' : `, ${p.role}`}
            <span className="block text-[0.8125rem] text-[#5A5751]">
              {p.sent} message{p.sent === 1 ? '' : 's'}. {p.marked ? `${p.marked} marked as not respectful. ` : ''}
              {p.looks.length ? `${p.looks.length} worth reading.` : 'Nothing to look at.'}
              {p.answers !== null ? ` Usually answers a tenant in ${howLong(p.answers)}.` : ''}
            </span>
          </summary>
          <ul className="text-[0.8125rem] text-[#1A1815] pb-2">
            {p.looks.map((l) => (
              <li key={l.id} className="border-t border-[#F0EDE6] py-2">
                {l.before && (
                  <span className="block text-[#5A5751]">
                    Before it, {l.before.who} wrote: {l.before.body}
                  </span>
                )}
                <span className="block">
                  {new Date(l.at).toLocaleString()}: {l.body}
                </span>
                {l.words.length > 0 && <span className="block text-[#5A5751]">Words worth a look: {l.words.join(', ')}</span>}
                {l.marks.map((k) => (
                  <span key={k.by_user} className="block text-[#8C2F2F]">
                    Marked as not respectful{k.why ? `: ${k.why}` : ''}
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </details>
      ))}
      <button type="button" disabled={at.busy} onClick={read} className={`${btn} mt-2`}>
        {at.busy ? 'Reading…' : at.people || at.bad ? 'Check again' : 'Show how we talk'}
      </button>
    </section>
  );
}
