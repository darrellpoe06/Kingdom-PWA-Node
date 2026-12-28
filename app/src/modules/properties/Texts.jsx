// The texts to send, one person at a time from the phone in your hand, and who sent each one, when (DR-2487).
//
// Darrell, 2026-12-28: "sometimes we want the managers to text everybody. We want to make sure we can see when they text."
// A phone never tells us a text went, so the one who sent it says so, with one tap.
import React, { useCallback, useEffect, useState } from 'react';
import { PLAIN, MAIN } from './NasShelf.jsx';

const SMALL = 'text-[0.8125rem] text-[#5A5751]';
const RING = 'focus:outline focus:outline-2';
export const smsTo = (phone, body) => `sms:${String(phone).replace(/[^\d+]/g, '')}?&body=${encodeURIComponent(body)}`;
const when = (at) => new Date(at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

function One({ t, onWent, busy }) {
  const [opened, setOpened] = useState(false);
  if (t.texted_at)
    return (
      <li className="border-t border-[#E8E4DC] py-2 text-sm text-[#1A1815]">
        <b>{t.to_name}</b>
        {t.home && t.home !== t.to_name ? `, ${t.home}` : ''}: texted by {t.texted_name || 'somebody'}, {when(t.texted_at)}{' '}
        <button type="button" className={`underline min-h-[44px] ${RING}`} disabled={busy} onClick={() => onWent(t.id, false)}>
          It did not go
        </button>
      </li>
    );
  return (
    <li className="border-t border-[#E8E4DC] py-2 text-sm text-[#1A1815]">
      <p>
        <b>{t.to_name}</b>
        {t.home && t.home !== t.to_name ? `, ${t.home}` : ''}
        {t.mine ? '' : ` · ${t.asked_name || 'a manager'} is texting this one`}
      </p>
      {!t.phone ? (
        <p className={SMALL}>No phone number yet.</p>
      ) : opened ? (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`Did the text to ${t.to_name} go?`}>
          <span>Did it go?</span>
          <button type="button" className={`${MAIN} ${RING}`} disabled={busy} data-testid={`went-${t.id}`} onClick={() => onWent(t.id, true)}>
            Yes, it went
          </button>
          <button type="button" className={`${PLAIN} ${RING}`} disabled={busy} onClick={() => setOpened(false)}>
            Not yet
          </button>
        </div>
      ) : (
        <a className={`${PLAIN} ${RING} inline-flex items-center min-h-[44px]`} href={smsTo(t.phone, t.body)} onClick={() => setOpened(true)}>
          Text {t.to_name}
        </a>
      )}
    </li>
  );
}

export default function Texts({ instanceId, ops, round = null, title = 'Texts' }) {
  const [rows, setRows] = useState(null);
  const [why, setWhy] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const r = await ops.loadTexts(instanceId);
    setWhy(r.ok ? '' : r.reason);
    setRows(r.ok ? r.data || [] : []);
  }, [instanceId, ops]);
  useEffect(() => {
    load();
  }, [load]);
  const went = async (id, yes) => {
    setBusy(true);
    const r = await ops.itWasTexted(id, yes);
    if (!r.ok) setWhy(r.reason);
    else await load();
    setBusy(false);
  };
  if (!rows) return <p className={SMALL}>Reading&hellip;</p>;
  const mine = round ? rows.filter((t) => t.round === round) : rows;
  if (why) return <p className="text-sm text-[#8C2F2F]">The texts could not be read: {why}.</p>;
  if (!mine.length) return round ? null : <p className={SMALL}>No texts yet.</p>;
  const left = mine.filter((t) => !t.texted_at);
  const done = mine.filter((t) => t.texted_at);
  return (
    <div className="mt-3" data-testid="texts">
      <p className="text-sm text-[#1A1815] font-semibold" aria-live="polite">
        {title}: {done.length} of {mine.length} texted
      </p>
      {left.length > 0 && <p className={SMALL}>One person at a time. A group text would show them each other.</p>}
      <ul>
        {left.map((t) => (
          <One key={t.id} t={t} onWent={went} busy={busy} />
        ))}
      </ul>
      {done.length > 0 && (
        <details open={!!round || !left.length}>
          <summary className="min-h-[44px] flex items-center cursor-pointer text-sm text-[#1A1815] underline">Already texted ({done.length})</summary>
          <ul>
            {done.map((t) => (
              <One key={t.id} t={t} onWent={went} busy={busy} />
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
