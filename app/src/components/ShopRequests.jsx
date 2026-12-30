// What customers asked for from the shop's app, at the top of the shop's Orders (DR-2509).
import React, { useCallback, useEffect, useState } from 'react';
import { loadRequests, moveRequest, orderFrom } from '../lib/shop-requests.js';
import { markArrivalsSeen, SCREEN_KINDS } from '../lib/arrivals.js';
import { addOrder } from '../lib/use-moore-orders.js';

const SERIF = { fontFamily: '"Fraunces", serif' };
const BTN = 'rounded-lg border px-3 min-h-[44px] text-sm font-semibold disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-[#B85838]';

export default function ShopRequests() {
  const [rows, setRows] = useState([]);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState('');
  const [said, setSaid] = useState('');
  const load = useCallback(async () => {
    const got = await loadRequests();
    setFailed(!got);
    if (got) {
      setRows(got);
      markArrivalsSeen(SCREEN_KINDS['shop-board']);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const act = async (row, stage, words) => {
    setBusy(row.id);
    setSaid('');
    // The request moves first: if that is refused nothing is made, so no order is ever made twice.
    const moved = await moveRequest(row, stage);
    if (moved && stage === 'booked') await addOrder(orderFrom(row));
    setBusy('');
    setSaid(moved ? words : 'That did not go through. Nothing changed. Try again.');
    if (moved) await load();
  };

  if (!rows.length && !failed && !said) return null;
  return (
    <section className="mt-6 rounded-xl border border-[#B85838] bg-white p-3" aria-label="Requests from your app" data-shop-requests>
      <h2 className="text-lg font-bold text-[#1A1815]" style={SERIF}>
        Asked for from your app: {rows.length}
      </h2>
      {failed && (
        <p role="alert" className="mt-1 text-sm text-[#B85838]">
          These could not be read just now. Nothing was lost.
        </p>
      )}
      {said && (
        <p role="status" className="mt-1 text-sm text-[#5A6E3D]">
          {said}
        </p>
      )}
      <ul className="mt-2 space-y-2">
        {rows.map((r) => {
          const name = r.name || 'No name given';
          return (
            <li key={r.id} className="rounded-lg border border-[#E8E2D8] p-3">
              <div className="font-semibold text-[#1A1815]" style={SERIF}>
                {name}
              </div>
              <div className="break-all text-xs text-[#5A5751]">
                {r.contact_value} · {new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                {r.stage === 'new' ? '' : ' · you reached out'}
              </div>
              {r.notes && <p className="mt-1 whitespace-pre-wrap text-sm text-[#1A1815]">{r.notes}</p>}
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy === r.id}
                  className={`${BTN} border-[#B85838] bg-[#B85838] text-white`}
                  aria-label={`Start the order for ${name}`}
                  onClick={() => act(r, 'booked', `The order for ${name} is on your board.`)}
                >
                  Start the order
                </button>
                {r.stage === 'new' && (
                  <button
                    type="button"
                    disabled={busy === r.id}
                    className={`${BTN} border-[#5A5751] text-[#1A1815]`}
                    onClick={() => act(r, 'contacted', `Kept: you reached out to ${name}.`)}
                  >
                    I reached out
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy === r.id}
                  className={`${BTN} border-[#5A5751] text-[#1A1815]`}
                  onClick={() => act(r, 'declined', `Kept: not going ahead with ${name}.`)}
                >
                  Not going ahead
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
