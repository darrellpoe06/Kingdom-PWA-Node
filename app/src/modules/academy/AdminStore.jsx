// Products, the files buyers download, and orders.
import React, { useCallback, useEffect, useState } from 'react';
import supabase from '../../lib/supabase.js';
import { money } from './catalog.js';
import { Said, useAction } from './AdminLessons.jsx';
import * as A from './admin.js';

const FOCUS = 'focus:outline focus:outline-2';
const DOWNLOADS = ['ebook', 'audiobook', 'workbook'];
const day = (iso) => (iso ? new Date(iso).toLocaleDateString('en-US', { timeZone: 'America/Chicago' }) : '');

export default function AdminStore() {
  const [state, setState] = useState(null);
  const load = useCallback(async () => setState(await A.loadStore(supabase)), []);
  useEffect(() => {
    load();
  }, [load]);
  const act = useAction(load);
  if (!state) return <p role="status">Loading the store…</p>;
  if (!state.ok) return <Said result={state} />;
  const { products, files, orders } = state;
  const titleOf = (id) => products.find((p) => p.id === id)?.title || id;
  return (
    <div className="pa-form">
      <h2 style={{ margin: 0 }}>Products</h2>
      {products.map((p) => (
        <div key={p.id} className="pa-card">
          <p>
            {p.title}: {money(p.price_cents / 100)}
          </p>
          <label className="pa-check">
            <input
              type="checkbox"
              checked={p.status === 'published'}
              disabled={act.busy}
              onChange={(e) => act.run(() => A.setOnSale(supabase, p.id, e.target.checked))}
            />
            <span>On sale when checkout is open</span>
          </label>
          {DOWNLOADS.includes(p.kind) && (
            <>
              <ul className="pa-list">
                {files
                  .filter((f) => f.product_id === p.id)
                  .map((f) => (
                    <li key={f.id}>
                      {f.label}{' '}
                      <button
                        type="button"
                        className={`pa-btn pa-btn-line ${FOCUS}`}
                        onClick={() => window.confirm(`Remove ${f.label}?`) && act.run(() => A.removeProductFile(supabase, f))}
                      >
                        Remove
                      </button>
                    </li>
                  ))}
              </ul>
              <label className="pa-field">
                <span>Add the file buyers receive</span>
                <input
                  type="file"
                  accept=".pdf,.epub,.mp3,.m4a,.m4b,.zip"
                  disabled={act.busy}
                  onChange={(e) => {
                    const chosen = e.target.files?.[0];
                    if (chosen) act.run(() => A.addProductFile(supabase, p.id, chosen));
                  }}
                />
              </label>
            </>
          )}
        </div>
      ))}
      <Said result={act.said} />
      <h2 style={{ margin: 0 }}>Orders</h2>
      {!orders.length && <p className="pa-muted">No paid orders yet.</p>}
      <ul className="pa-list">
        {orders.map((o) => (
          <li key={o.id}>
            {day(o.paid_at)} {o.buyer_email}: {titleOf(o.product_id)}, {money(o.price_cents / 100)}
            {o.test ? ' (test)' : ''}
            {o.status === 'refunded' ? ' (refunded)' : ''}
            {o.status === 'paid' && o.user_id && (
              <>
                {' '}
                <button type="button" className={`pa-btn pa-btn-line ${FOCUS}`} onClick={() => act.run(() => A.refundFacts(supabase, o, products))}>
                  Refund check
                </button>
              </>
            )}
            {['printed', 'collection'].includes(o.product_id) && o.status === 'paid' && (
              <>
                {' '}
                {o.shipped_at ? (
                  `Shipped ${day(o.shipped_at)}`
                ) : (
                  <button type="button" className={`pa-btn pa-btn-line ${FOCUS}`} onClick={() => act.run(() => A.markShipped(supabase, o.id))}>
                    Mark shipped
                  </button>
                )}
              </>
            )}
          </li>
        ))}
      </ul>
      <p className="pa-muted">
        Refunds are made in your Square dashboard. A full refund ends the buyer’s access by itself; a part refund leaves access in place.
      </p>
      <p className="pa-muted">The shipping address for a printed book is on the order in your Square dashboard.</p>
    </div>
  );
}
