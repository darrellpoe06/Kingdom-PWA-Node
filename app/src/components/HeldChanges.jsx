// "2 waiting", in the bottom bar: the changes made with no signal that are still on this phone (DR-2466, lib/held.js). It is
// there only while something waits. The moment one is kept it says so, and says so again when it has gone. One that could not
// go is never dropped in silence: the person is told why and decides.
import React, { useEffect, useRef, useState } from 'react';
import { HELD_CHANGED, heldChanges, keepSending, letGo, sendHeld, sendMine } from '../lib/held.js';
import { onAuthChange } from '../lib/supabase.js';
import { asOf, offline } from '../lib/kept.js';
import { DOCK_BTN_ON, DOCK_LABEL } from '../lib/chrome-dock.js';

const FOCUS = 'focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';
const BTN = `min-h-[44px] px-3 border border-[#1A1815] text-base ${FOCUS}`;
const DOES = { insert: 'New', ask: 'New', upsert: 'Marked', update: 'Changed', delete: 'Removed' };
const WHY = {
  changed: 'Someone else changed this while yours waited. Theirs is on the list now.',
  gone: 'This was removed by someone else while yours waited.',
  refused: 'The church’s records did not accept this one.',
};

export default function HeldChanges({ alone = false }) {
  const [list, setList] = useState(() => heldChanges());
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const count = useRef(list.length);
  useEffect(() => keepSending(), []);
  useEffect(() => {
    const look = () => {
      const now = heldChanges();
      if (now.length > count.current)
        setNote(offline() ? 'No signal. Kept on this phone. It sends by itself.' : 'The church could not be reached. Kept on this phone. It sends by itself.');
      else if (!now.length && count.current) setNote('Sent. Nothing is waiting.');
      if (!now.length) setOpen(false);
      count.current = now.length;
      setList(now);
    };
    window.addEventListener(HELD_CHANGED, look);
    const off = onAuthChange(() => {
      count.current = heldChanges().length; // another person's phone now: nothing was just kept or sent
      setList(heldChanges());
      sendHeld().catch(() => {});
    });
    return () => {
      window.removeEventListener(HELD_CHANGED, look);
      if (typeof off === 'function') off();
    };
  }, []);
  useEffect(() => {
    if (!note) return undefined;
    const t = setTimeout(() => setNote(''), 7000);
    return () => clearTimeout(t);
  }, [note]);
  const asks = list.filter((h) => h.why).length;
  if (!list.length && !note) return null;
  // `alone`: a door with no bottom bar of its own (Poe Properties) gets one of these, only while something waits.
  const Frame = alone ? 'div' : React.Fragment;
  return (
    <Frame {...(alone ? { className: 'fixed inset-x-0 bottom-0 z-[80] flex justify-end p-2 print:hidden' } : {})}>
      {note && !open && (
        <p
          role="status"
          data-testid="held-note"
          className="absolute bottom-full inset-x-2 mb-2 border-2 border-[#1A1815] bg-white p-3 text-base text-[#1A1815]"
        >
          {note}
        </p>
      )}
      {list.length > 0 && (
        <button
          type="button"
          data-testid="dock-held"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className={`${DOCK_BTN_ON} min-h-[44px] ${FOCUS}`}
          title="Changes kept on this phone until the signal is back"
        >
          <span aria-hidden="true" className="text-base font-semibold leading-none">
            {list.length}
          </span>
          <span className={DOCK_LABEL}>{asks ? 'Needs you' : 'Waiting'}</span>
        </button>
      )}
      {open && list.length > 0 && (
        <section
          aria-label="Waiting to send"
          data-testid="held-list"
          className="absolute bottom-full inset-x-2 mb-2 max-h-[60vh] overflow-y-auto border-2 border-[#1A1815] bg-white p-3 text-base text-[#1A1815]"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Waiting to send</h2>
            <button type="button" onClick={() => setOpen(false)} className={BTN}>
              Close
            </button>
          </div>
          <p className="mt-1">These are on this phone only. They send by themselves when the signal is back.</p>
          <ul className="mt-2 divide-y divide-[#E8E4DC]">
            {list.map((h) => (
              <li key={h.n} className="py-2">
                <p className="font-semibold">
                  {DOES[h.op.kind]} · {h.words}
                </p>
                <p>{h.why ? WHY[h.why] : `Kept ${asOf(h.at)}.`}</p>
                <div className="mt-1 flex flex-wrap gap-2">
                  {h.why === 'changed' && (
                    <button type="button" onClick={() => sendMine(h.n).catch(() => {})} className={BTN}>
                      Use mine
                    </button>
                  )}
                  <button type="button" onClick={() => letGo(h.n)} className={BTN}>
                    {h.why === 'changed' ? 'Keep theirs' : h.why ? 'Take it off this list' : 'Do not send'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {!asks && (
            <button type="button" onClick={() => sendHeld().catch(() => {})} className={`${BTN} mt-2 w-full`}>
              Try now
            </button>
          )}
        </section>
      )}
    </Frame>
  );
}
