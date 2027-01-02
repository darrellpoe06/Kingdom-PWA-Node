// A tenant wrote and nobody has answered: said at the top of every page of Poe Properties, and of PoeTech, until somebody does (DR-2705).
// It reads the picture the bell already keeps, so it shows for exactly the people who hear that home. One answer clears it for everybody.
import React, { useEffect, useState } from 'react';
import { ARRIVALS_EVENT } from '../lib/arrivals-event.js';
import { isReviewerStranger } from '../lib/reviewer-lens.js';
import supabase from '../lib/supabase.js';

const wrote = (snap) => (snap?.all || []).filter((i) => i?.kind === 'tenant-wrote');
const settle = async (id) => !(await supabase.rpc('tenant_needs_no_answer', { p_message: id })).error;
const BTN = 'min-h-[44px] px-3 text-sm border focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';

export default function TenantsWaiting({ onAnswer = null, noAnswer = settle, win = typeof window !== 'undefined' ? window : undefined }) {
  const [items, setItems] = useState(() => wrote(win?.__ptArrivals));
  const [gone, setGone] = useState([]);
  const [bad, setBad] = useState('');
  useEffect(() => {
    if (!win) return undefined;
    const hear = (e) => setItems(wrote(e.detail));
    win.addEventListener(ARRIVALS_EVENT, hear);
    setItems(wrote(win.__ptArrivals));
    return () => win.removeEventListener(ARRIVALS_EVENT, hear);
  }, [win]);
  const open = items.filter((i) => !gone.includes(i.id));
  // A tenant's name is never on a new person's screen (DR-2504).
  if (!open.length || isReviewerStranger(win?.localStorage)) return null;
  return (
    <section className="bg-white border-2 border-[#8C2F2F] p-3 mb-3" data-testid="tenants-waiting">
      <h2 className="text-base font-semibold text-[#1A1815]" role="status">
        {open.length === 1 ? 'A tenant wrote, and nobody has answered' : `${open.length} tenants wrote, and nobody has answered`}
      </h2>
      <ul>
        {open.map((i) => (
          <li key={i.id} className="py-2">
            <p className="text-sm text-[#1A1815]">
              {i.who}
              {i.place ? `, ${i.place}` : ''}, {new Date(i.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
            <div className="flex flex-wrap gap-2 mt-1">
              <button
                type="button"
                className={`${BTN} bg-[#2F5D50] border-[#2F5D50] text-white`}
                onClick={() => (onAnswer ? onAnswer(i.href) : win.location.assign(i.href))}
              >
                Read and answer
              </button>
              <button
                type="button"
                className={`${BTN} bg-white border-[#E8E4DC] text-[#1A1815]`}
                onClick={async () => {
                  const ok = await noAnswer(i.messageId).catch(() => false);
                  setBad(ok ? '' : 'That was not saved. Press it again.');
                  if (ok) setGone((g) => [...g, i.id]);
                }}
              >
                No answer needed
              </button>
            </div>
          </li>
        ))}
      </ul>
      {bad && (
        <p role="alert" className="text-sm text-[#8C2F2F]">
          {bad}
        </p>
      )}
    </section>
  );
}
