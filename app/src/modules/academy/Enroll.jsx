// The enrollment page. It says "not open" unless the payment server says otherwise.
import React, { useEffect, useState } from 'react';
import supabase from '../../lib/supabase.js';
import { Go, useNav } from './nav.jsx';
import { BOOKS, COMPLETE, CONTACT_EMAIL, COURSES, money } from './catalog.js';
import { itemFor, keepIntent } from './intent.js';
import { adClick, track } from './pixel.js';
import { Heading } from './blocks.jsx';
import { useSession } from './Account.jsx';
import { checkoutMode, productFor, startCheckout } from './shop.js';

export default function Enroll() {
  const { id } = useNav();
  const session = useSession();
  const [mode, setMode] = useState(null);
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let on = true;
    checkoutMode().then((m) => on && setMode(m));
    return () => {
      on = false;
    };
  }, []);
  const item = itemFor(id);
  const what = item ? `${item.title} — ${money(item.price)}` : null;
  const open = Boolean(mode && what);
  useEffect(() => keepIntent(id), [id]);
  const pay = async () => {
    setBusy(true);
    setSaid('');
    const r = await startCheckout(supabase, productFor(id), { fbc: adClick() });
    if (r.ok) {
      track('InitiateCheckout', { value: item.price, name: item.title });
      return window.location.assign(r.url);
    }
    setSaid(r.message);
    return setBusy(false);
  };
  // "Enroll Now" with nothing chosen: offer everything that is for sale, once payments are open.
  if (mode && !item) return <Choose />;
  return (
    <section className="pa-sec">
      <div className="pa-wrap">
        <Heading
          level={1}
          title={open ? 'Enroll' : 'Enrollment is not open yet'}
          lead={
            open
              ? 'You pay on Square’s secure page. Your purchase opens once Square confirms the payment.'
              : 'No payment is taken and no account is created on this page.'
          }
        />
        <div className="pa-card pa-center">
          {what && (
            <>
              <p className="pa-eyebrow">You were looking at</p>
              <p className="pa-price" style={{ fontSize: '1.4rem' }}>
                {what}
              </p>
            </>
          )}
          {mode === 'test' && <p className="pa-demo">Test mode: Square’s test cards only. No real money moves.</p>}
          <div className="pa-row">
            <Go to="courses" className="pa-btn pa-btn-line">
              Explore Courses
            </Go>
            {open && session && (
              <button type="button" className="pa-btn pa-btn-red focus:outline focus:outline-2" disabled={busy} onClick={pay}>
                {busy ? 'Opening payment…' : 'Continue to payment'}
              </button>
            )}
            {open && !session && (
              <>
                <Go to="register" className="pa-btn pa-btn-red">
                  Create your account
                </Go>
                <Go to="login" className="pa-btn pa-btn-line">
                  Sign in to enroll
                </Go>
              </>
            )}
            {!open && (
              <a className="pa-btn pa-btn-red" href={`mailto:${CONTACT_EMAIL}?subject=Poe%20Properties%20Academy%20interest`}>
                Email Us Your Interest
              </a>
            )}
          </div>
          <p role="status" className="pa-said pa-said-no">
            {said}
          </p>
          {/student profile|Academy account/.test(said) && <Go to="account">Set up my student profile</Go>}
          {/Confirm your email/.test(said) && <Go to="account">Open My account</Go>}
          {open && (
            <p className="pa-muted">
              Refunds within 14 days, with conditions for downloads and substantially completed courses. <Go to="terms">Read the terms</Go>.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

const forSale = [
  { id: 'complete', title: COMPLETE.title, price: COMPLETE.price },
  ...COURSES.map((c) => ({ id: c.id, title: c.title, price: c.price })),
  ...BOOKS.filter((b) => !b.later).map((b) => ({ id: b.id, title: b.name, price: b.price })),
];

const Choose = () => (
  <section className="pa-sec">
    <div className="pa-wrap">
      <Heading level={1} title="Choose what to enroll in" lead="You pay on Square’s secure page." />
      <div className="pa-card pa-center">
        <ul className="pa-list" style={{ paddingLeft: 0 }}>
          {forSale.map((x) => (
            <li key={x.id} style={{ listStyle: 'none' }}>
              <Go to="enroll" id={x.id} className="pa-btn pa-btn-line">
                {x.title} — {money(x.price)}
              </Go>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);
