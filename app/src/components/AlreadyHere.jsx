// Somebody already in the church who signed in a new way (DR-2669): the office is told who they are and what they already do, before they
// are brought in a second time. A name asks; a person answers.
import React, { useState } from 'react';
import { opsMinistryLabel } from '../lib/ministry-ops.js';
import { makeThemOne, sayTwoPeople, undoOne } from '../lib/church-newcomers.js';

const serif = { fontFamily: 'Fraunces, serif' };
const BTN = 'text-sm px-3 min-h-[44px] border border-[#1A1815] font-semibold disabled:opacity-50 focus:outline focus:outline-2 focus:outline-[#B85838]';
/** "IT (leader), Media (leader), Choir" */
export const servesWords = (serves = []) =>
  serves
    .map((s) => {
      const [m, job] = String(s).split(':');
      return `${m === 'choir' ? 'Choir' : opsMinistryLabel(m)}${job ? ` (${job})` : ''}`;
    })
    .join(', ');
const WHY = {
  'two-vaults': 'Both have a sealed password vault, and one cannot open the other. Nothing was changed.',
  'already-joined': 'One of these was already joined to another account. Nothing was changed.',
};

/** One match: { user_id, name, waiting, member_id, member_name, serves, since, mine_to_join }. */
export default function AlreadyHere({ m, onDone }) {
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const [join, setJoin] = useState('');
  const act = async (fn) => {
    setBusy(true);
    setSaid('');
    const r = await fn();
    setBusy(false);
    return r;
  };
  const yes = async () => {
    const r = await act(() => makeThemOne(m.user_id, m.member_id));
    if (!r.ok) {
      setSaid(WHY[r.reason] || 'That did not go through. Nothing was changed. Try again.');
      return;
    }
    setJoin(r.join);
    setSaid(`Done. ${m.member_name} is one person here, with everything both had. Either way of signing in opens it.`);
  };
  const no = async () => {
    const r = await act(() => sayTwoPeople(m.user_id, m.member_id));
    if (r.ok) onDone();
    else setSaid('That did not go through. Nothing was changed. Try again.');
  };
  const undo = async () => {
    const r = await act(() => undoOne(join));
    if (r.ok) {
      setJoin('');
      setSaid('Undone. They are two accounts again.');
    } else setSaid('That did not go through. Nothing was changed. Try again.');
  };
  const does = servesWords(m.serves);
  return (
    <div className="mt-2 border-2 border-[#1A1815] bg-[#FAF8F4] p-3 text-sm text-[#1A1815]" style={serif} data-testid="already-here">
      {!join && (
        <>
          <p className="text-base font-semibold">{m.member_name} is already in the church.</p>
          <p>
            {does ? `On your lists: ${does}. ` : ''}
            {m.waiting ? 'This looks like the same person signing in a new way.' : 'The same name is in the church twice.'}
          </p>
          <div className="mt-2 flex gap-2 flex-wrap">
            {m.mine_to_join && (
              <button type="button" disabled={busy} className={`${BTN} bg-[#1A1815] text-white`} onClick={yes}>
                {busy ? 'One moment…' : 'Same person: make them one'}
              </button>
            )}
            <button type="button" disabled={busy} className={`${BTN} bg-white`} onClick={no}>
              No, two different people
            </button>
          </div>
          {!m.mine_to_join && (
            <p className="mt-2">
              If it is the same person, they can make it one themselves: in their profile, add the cell number and PIN they used before. Or the owner of the app
              can do it here.
            </p>
          )}
        </>
      )}
      {said && (
        <p role="status" className="mt-2">
          {said}
        </p>
      )}
      {join && (
        <div className="mt-2 flex gap-2 flex-wrap">
          <button type="button" disabled={busy} className={`${BTN} bg-white`} onClick={undo}>
            Undo
          </button>
          <button type="button" className={`${BTN} bg-[#1A1815] text-white`} onClick={onDone}>
            Done
          </button>
        </div>
      )}
    </div>
  );
}
