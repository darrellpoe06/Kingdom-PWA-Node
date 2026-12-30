// Square test payments for the TLC office (owner and admin). Test money only: nothing shown here is revenue.
// Shows nothing until the server says test mode is on; the server checks the office role on every action.
import React, { useEffect, useState } from 'react';
import { useOfficeInstanceRole, canManageTeam } from '../lib/instance-role.js';
import { payMode, askPay } from '../lib/tlc-pay-client.js';
import { TLC_BTN, TLC_BTN_SMALL, TLC_CARD_STRONG, TLC_EYEBROW } from '../lib/tlc-ui.js';

const usd = (cents) => `${cents < 0 ? '-' : ''}$${(Math.abs(cents) / 100).toFixed(2)}`;

export default function TlcTestPayments() {
  const office = useOfficeInstanceRole();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [link, setLink] = useState(null);
  const [report, setReport] = useState(null);

  useEffect(() => {
    let alive = true;
    payMode().then((mode) => {
      if (alive) setOpen(mode === 'test');
    });
    return () => {
      alive = false;
    };
  }, []);

  if (!open || !canManageTeam(office)) return null;

  const run = async (body, then) => {
    setBusy(true);
    setMessage('');
    const r = await askPay(body);
    setBusy(false);
    if (r.ok) then(r);
    else setMessage(r.message);
  };
  const request = (kind) => run({ action: 'link', kind, attempt: crypto.randomUUID() }, setLink);
  const refresh = () => run({ action: 'report' }, setReport);
  const giveBack = (p) => {
    if (!window.confirm(`Refund test payment ${p.ref}?`)) return;
    run({ action: 'refund', paymentId: p.id }, () => setMessage('Refund sent. Refresh the results in a moment.'));
  };
  const t = report?.totals;

  return (
    <section className={TLC_CARD_STRONG} aria-labelledby="tlc-test-pay">
      <div className={TLC_EYEBROW}>Square · test mode</div>
      <h3 id="tlc-test-pay" className="text-lg font-semibold mb-1">
        Test payments
      </h3>
      <p className="text-sm text-[#5A5751] mb-3">
        Practice money only. Nothing here is revenue or goes into the books. Square is never given a client's name or any clinical detail.
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={TLC_BTN} disabled={busy} onClick={() => request('copay')}>
          Test copay · $1.00
        </button>
        <button type="button" className={TLC_BTN} disabled={busy} onClick={() => request('selfpay')}>
          Test self-pay · $1.00
        </button>
        <button type="button" className={TLC_BTN} disabled={busy} onClick={refresh}>
          Show results
        </button>
      </div>
      {link && (
        <p className="text-sm mt-3">
          <a className="underline font-semibold" href={link.url} target="_blank" rel="noopener noreferrer">
            Open Square's test checkout for {link.ref}
          </a>
        </p>
      )}
      {message && (
        <p className="text-sm mt-3" role="status">
          {message}
        </p>
      )}
      {t && (
        <div className="mt-3">
          <p className="text-sm font-semibold">
            Collected {usd(t.collected)} · refunded {usd(t.refunded)} · Square fees {usd(t.fees)} · net {usd(t.net)} · declined {t.declined}
          </p>
          {t.chargedTwice.length > 0 && (
            <p className="text-sm font-semibold" role="alert">
              Charged twice: {t.chargedTwice.join(', ')}
            </p>
          )}
          {report.partial && <p className="text-sm">Only the newest payments are counted here.</p>}
          {report.payments.length === 0 && <p className="text-sm">No test payments yet.</p>}
          <ul className="mt-2 divide-y divide-[#E8E4DC]">
            {report.payments.map((p) => (
              <li key={p.id} className="py-2 flex flex-wrap items-center gap-2 text-sm">
                <span className="mr-auto">
                  {p.kind} {usd(p.cents)} · {p.status} · {p.ref}
                </span>
                {p.receipt && (
                  <a className="underline" href={p.receipt} target="_blank" rel="noopener noreferrer">
                    Receipt
                  </a>
                )}
                {p.status === 'paid' && (
                  <button type="button" className={TLC_BTN_SMALL} disabled={busy} onClick={() => giveBack(p)}>
                    Refund
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
