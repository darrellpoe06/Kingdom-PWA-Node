// The administration page: real records only. The database refuses every write to anyone but an administrator.
import React, { useCallback, useEffect, useState } from 'react';
import supabase from '../../lib/supabase.js';
import { Go } from './nav.jsx';
import { COURSES, COMPLETE, money } from './catalog.js';
import { useSession, Frame } from './Account.jsx';
import AdminLessons, { Said, useAction } from './AdminLessons.jsx';
import AdminStore from './AdminStore.jsx';
import * as A from './admin.js';

const FOCUS = 'focus:outline focus:outline-2';
const PRODUCTS = [...COURSES.map((c) => ({ id: c.id, title: c.title })), { id: 'complete-academy', title: COMPLETE.title }];
const titleOf = (id) => PRODUCTS.find((p) => p.id === id)?.title || id;
const day = (iso) => new Date(iso).toLocaleDateString('en-US', { timeZone: 'America/Chicago' });

function People() {
  const [state, setState] = useState(null);
  const [pick, setPick] = useState({ user: '', product: PRODUCTS[0].id });
  const load = useCallback(async () => setState(await A.loadPeople(supabase)), []);
  useEffect(() => {
    load();
  }, [load]);
  const act = useAction(load);
  if (!state) return <p role="status">Loading students…</p>;
  if (!state.ok) return <Said result={state} />;
  const { students, held, certificates, sales } = state;
  const name = (id) => students.find((s) => s.user_id === id)?.full_name || 'Account without a profile';
  const active = held.filter((h) => !h.revoked_at);
  return (
    <div className="pa-form">
      <div className="pa-grid pa-grid-tight" style={{ marginTop: 0 }}>
        {[
          ['Registered students', students.length],
          ['Active course access', active.length],
          ['Certificates issued', certificates.length],
          ['Paid orders', sales.length],
          ['Course sales', money(sales.reduce((sum, o) => sum + o.price_cents, 0) / 100)],
        ].map(([label, value]) => (
          <article key={label} className="pa-card">
            <p className="pa-kpi">{value}</p>
            <p className="pa-muted">{label}</p>
          </article>
        ))}
      </div>
      <p className="pa-muted">Course sales count paid, unrefunded orders, before Square’s fees. Test orders are left out.</p>
      <h2 style={{ margin: 0 }}>Give access</h2>
      <label className="pa-field">
        <span>Student</span>
        <select value={pick.user} onChange={(e) => setPick({ ...pick, user: e.target.value })}>
          <option value="">Choose a student</option>
          {students.map((s) => (
            <option key={s.user_id} value={s.user_id}>
              {s.full_name || 'No name'} (joined {day(s.created_at)})
            </option>
          ))}
        </select>
      </label>
      <label className="pa-field">
        <span>Course</span>
        <select value={pick.product} onChange={(e) => setPick({ ...pick, product: e.target.value })}>
          {PRODUCTS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        className={`pa-btn pa-btn-line ${FOCUS}`}
        disabled={act.busy}
        onClick={() => act.run(() => A.grant(supabase, pick.user, pick.product, held))}
      >
        Give access without payment
      </button>
      <Said result={act.said} />
      <ul className="pa-list">
        {active.map((h) => (
          <li key={h.id}>
            {name(h.user_id)}: {titleOf(h.product_id)} ({h.source}){' '}
            <button
              type="button"
              className={`pa-btn pa-btn-line ${FOCUS}`}
              onClick={() => window.confirm(`Remove ${titleOf(h.product_id)} from ${name(h.user_id)}?`) && act.run(() => A.removeAccess(supabase, h.id))}
            >
              Remove access
            </button>
          </li>
        ))}
      </ul>
      <h2 style={{ margin: 0 }}>Certificates</h2>
      {!certificates.length && <p className="pa-muted">None issued yet.</p>}
      <ul className="pa-list">
        {certificates.map((c) => (
          <li key={c.id}>
            {c.holder_name}: {c.course_title}, {day(c.issued_at)}{' '}
            {c.revoked_at ? (
              '(withdrawn)'
            ) : (
              <button
                type="button"
                className={`pa-btn pa-btn-line ${FOCUS}`}
                onClick={() => window.confirm(`Withdraw the certificate for ${c.holder_name}?`) && act.run(() => A.withdrawCertificate(supabase, c.id))}
              >
                Withdraw
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function AdminScreen() {
  const session = useSession();
  const [check, setCheck] = useState(null);
  const uid = session?.user?.id;
  useEffect(() => {
    if (!uid) return undefined;
    let on = true;
    A.amAdmin(supabase).then((r) => on && setCheck(r));
    return () => {
      on = false;
    };
  }, [uid]);
  if (session === undefined) return <Frame title="Academy administration" lead="One moment…" />;
  if (!session)
    return (
      <Frame title="Academy administration" lead="Sign in to continue.">
        <p className="pa-row">
          <Go to="login" className="pa-btn pa-btn-red">
            Sign in
          </Go>
        </p>
      </Frame>
    );
  if (!check) return <Frame title="Academy administration" lead="Checking your account…" />;
  if (!check.ok || !check.admin)
    return <Frame title="Academy administration" lead={check.ok ? 'This account is not an Academy administrator.' : check.message} />;
  return (
    <section className="pa-sec">
      <div className="pa-wrap" style={{ maxWidth: '52rem' }}>
        <h1 className="pa-h2">Academy administration</h1>
        <div className="pa-rule" />
        <People />
        <AdminStore />
        <AdminLessons />
      </div>
    </section>
  );
}
