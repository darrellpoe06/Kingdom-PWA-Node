// =============================================================================
// TenantForms — every home with a tenant, and where their form stands
// =============================================================================
// Darrell, 2026-12-22 and 23: "send out a link for each one of these locations
// to our current tenants, or be able to just fill it out with the current
// tenant's information in it". One row per home: text the link, say yes, read
// the answers, or fill it in for them. It reads its own rows and reads them
// back after every write.
// =============================================================================
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DETAIL_FIELDS,
  DETAIL_SECTIONS,
  STANDS,
  applicationText,
  boardStatement,
  changeLines,
  checkAgainText,
  homesBoard,
  lastChecked,
  openHomes,
  tenantFormText,
  tenantFormUrl,
} from './tenant-form.js';
import { SignedRecord } from './SignYes.jsx';
import { decideTenantForm, fillFromApplication, loadRecordChanges, loadTenantForms, readyToText, saveTenancyDetails, tenancyFor } from './tenant-form-cloud.js';
import { loadApplications } from './applications-cloud.js';
import { APPLICATIONS_CHANGED, applicationsFor, fillPlan } from './past-applications.js';
import { stillGains, takenAway } from './keep-who-lives-here.js';
import { applyUrl } from './apply-link.js';
import { smsHref } from '../../lib/dispatch.js';
import { formatPhone } from '../../lib/member-contact.js';
import { phoneLoginEmail } from '../../lib/supabase.js';
import { SEEN_EVENT } from '../../lib/assigned-work.js';

/** What this list clears on the bell; pinned equal to SCREEN_KINDS by test. */
export const TENANT_FORM_KINDS = Object.freeze(['tenant-form-new']);
const LABELS = Object.fromEntries(DETAIL_SECTIONS.flatMap((s) => s.fields.map((f) => [f.key, f.label])));
const CLOUD = Object.freeze({ loadTenantForms, loadApplications, fillFromApplication, readyToText, decideTenantForm, saveTenancyDetails, tenancyFor, loadRecordChanges });
const btn = 'text-[0.6875rem] uppercase tracking-wider px-3 py-2 min-h-[44px] border focus:outline focus:outline-2 focus:outline-[#2F5D50] disabled:opacity-40';
const ghost = `${btn} bg-white text-[#1A1815] border-[#E8E4DC] hover:border-[#1A1815]`;
const primary = `${btn} bg-[#2F5D50] text-white border-[#2F5D50] hover:bg-[#1A1815] hover:border-[#1A1815]`;
const box = 'block w-full text-sm border border-[#E8E4DC] bg-white text-[#1A1815] px-2 py-2 mt-1';

const go = (href) => {
  if (href && typeof window !== 'undefined') window.location.href = href;
};

/** The landlord fills in, or corrects, the answers himself. */
function FillIn({ row, onSave, onClose }) {
  const [v, setV] = useState(row.answers);
  const [busy, setBusy] = useState(false);
  return (
    <div className="border-t border-[#E8E4DC] mt-2 pt-2" data-testid="fill-in-for-them">
      {DETAIL_SECTIONS.map((s) => (
        <fieldset key={s.title} className="mb-2">
          <legend className="text-xs font-semibold text-[#2F5D50]">{s.title}</legend>
          {s.fields.map((f) => (
            <label key={f.key} className="block text-xs text-[#1A1815] mb-2">
              {f.label}
              {f.type === 'select' ? (
                <select className={box} value={v[f.key] || ''} onChange={(e) => setV((p) => ({ ...p, [f.key]: e.target.value }))}>
                  <option value="">Choose one</option>
                  {f.options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <input
                  className={box}
                  type={f.type === 'textarea' ? 'text' : f.type}
                  value={v[f.key] || ''}
                  onChange={(e) => setV((p) => ({ ...p, [f.key]: e.target.value }))}
                />
              )}
            </label>
          ))}
        </fieldset>
      ))}
      <button
        type="button"
        className={`${primary} mr-2`}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await onSave(v);
          setBusy(false);
        }}
      >
        {busy ? 'Saving…' : 'Save'}
      </button>
      <button type="button" className={ghost} onClick={onClose}>
        Cancel
      </button>
    </div>
  );
}

/** Their own application, already on file, so nobody types it again. */
function FromApplication({ row, applications, busy, onUse }) {
  const likely = useMemo(() => applicationsFor(row, applications), [row, applications]);
  const [id, setId] = useState(likely[0]?.theirs ? likely[0].app.id : '');
  if (!likely.length) return null;
  const sent = (app) => new Date(app.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  // Nobody is named on this home: whoever applied for it is one tap away.
  const here = row.name ? [] : likely.filter((l) => l.here).slice(0, 5);
  return (
    <>
    {here.length > 0 && (
      <div className="mt-2" data-testid={`who-lives-here-${row.id}`}>
        <p className="text-xs text-[#1A1815]">Who lives here? These people applied for this home. Tap the one who moved in.</p>
        {here.map(({ app }) => (
          <button key={app.id} type="button" className={`${ghost} mr-2 mt-1`} disabled={busy} onClick={() => onUse(app)}>
            {app.applicant_name}, {sent(app)}
          </button>
        ))}
      </div>
    )}
    <label className="block text-xs text-[#1A1815] mt-2" data-testid={`from-application-${row.id}`}>
      {row.name ? 'Use an application they already sent' : here.length ? 'Or choose from everyone who ever applied' : 'Who lives here? Choose from everyone who ever applied'}
      <span className="flex flex-wrap gap-2 mt-1">
        <select
          className="flex-1 min-w-0 text-sm border border-[#E8E4DC] bg-white text-[#1A1815] px-2 py-2 min-h-[44px]"
          value={id}
          onChange={(e) => setId(e.target.value)}
        >
          <option value="">Choose one</option>
          {likely.map(({ app, theirs, here }) => (
            <option key={app.id} value={app.id}>
              {app.applicant_name}, {sent(app)}
              {theirs ? ' (looks like them)' : here ? ' (applied for this home)' : ''}
            </option>
          ))}
        </select>
        <button type="button" className={ghost} disabled={busy || !id} onClick={() => onUse(likely.find((l) => l.app.id === id).app)}>
          Use it
        </button>
      </span>
    </label>
    </>
  );
}

/** What this record said before, who changed it, and when. Read when it is opened. */
function WhatChanged({ tenancyId, load }) {
  const [state, setState] = useState(null);
  const open = async (e) => {
    if (!e.currentTarget.open || state?.ok) return;
    setState(await load(tenancyId));
  };
  return (
    <details className="mt-2 text-sm" onToggle={open} data-testid="what-changed">
      <summary className="cursor-pointer min-h-[44px] flex items-center text-[#1A1815]">What has changed</summary>
      {!state ? (
        <p className="text-[#5A5751]">Reading.</p>
      ) : !state.ok ? (
        <p role="alert" className="text-[#8C2F2F]">
          The changes could not be read. Close this and open it again.
        </p>
      ) : state.changes.length === 0 ? (
        <p className="text-[#5A5751]">Nothing has changed since it was first filled in.</p>
      ) : (
        <ul>
          {changeLines(state.changes).map((c) => (
            <li key={c.id} className="border-t border-[#F0EDE6] py-1 text-[#1A1815]">
              <span className="block text-xs text-[#5A5751]">
                {new Date(c.at).toLocaleDateString('en-US', { dateStyle: 'medium' })}, by {c.by}
              </span>
              {c.lines.length ? c.lines.map((l) => <span key={l} className="block">{l}</span>) : 'Checked. Nothing had changed.'}
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}

function Home({ row, busy, act, applications, owner, loadChanges }) {
  const [open, setOpen] = useState(false);
  const [filling, setFilling] = useState(false);
  const [phone, setPhone] = useState(row.phone);
  const good = Boolean(phoneLoginEmail(phone));
  const asked = row.request;
  const shown = asked ? asked.details || {} : row.answers;
  const told = DETAIL_FIELDS.filter((f) => shown[f.key]);
  const name = asked ? `${asked.first_name} ${asked.last_name}`.trim() : row.name;
  const checked = lastChecked(row);
  const href = good ? smsHref(phone, tenantFormText({ name, place: row.place, rentalId: row.id, known: told.length > 0 })) : '';
  return (
    <li className="border border-[#E8E4DC] p-3" data-testid={`tenant-home-${row.id}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-[#1A1815]">{row.place}</span>
        <span className="text-xs text-[#5A5751]">{STANDS[row.stands]}</span>
      </div>
      <div className="text-xs text-[#5A5751]">
        {name || 'No tenant name on file'}
        {(asked?.phone || row.phone) && ` · ${formatPhone(asked?.phone || row.phone) || asked?.phone || row.phone}`}
      </div>

      {checked.line && (
        <p className={`text-xs mt-1 ${checked.due ? 'font-semibold text-[#8A6510]' : 'text-[#5A5751]'}`} data-testid="last-checked">
          {checked.line}
        </p>
      )}
      {checked.due && good && (
        <a className={`${primary} inline-flex items-center mt-2`} href={smsHref(phone, checkAgainText({ name, place: row.place, rentalId: row.id }))}>
          Text them to check it
        </a>
      )}

      {owner && asked && (
        <div className="mt-2">
          <p className="text-xs text-[#1A1815] mb-1">
            {name} says they live here. Say yes only if you know them: it opens this home’s messages, repairs and rent to them.
            {asked.matched_tenancy_id ? ' Their number or email matches your records.' : ' Their number and email are not in your records.'}
          </p>
          <button type="button" className={`${primary} mr-2`} disabled={busy} onClick={() => act.yes(row)}>
            Yes, let them in
          </button>
          <button type="button" className={ghost} disabled={busy} onClick={() => act.no(row)}>
            Not them
          </button>
        </div>
      )}

      {owner && !asked && row.stands !== 'filled' && <FromApplication row={row} applications={applications} busy={busy} onUse={(app) => act.use(row, app)} />}
      {owner && !asked && !row.invite?.claimed_at && (row.stands !== 'filled' || row.filledBy === 'landlord') && (
        <div className="mt-2">
          {!row.phone && (
            <label className="block text-xs text-[#1A1815] mb-2">
              Their cell phone
              <input className={box} type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </label>
          )}
          <button type="button" className={`${primary} mr-2`} disabled={busy || !good} onClick={() => act.text(row, phone, href)}>
            {row.invite ? 'Text it again' : row.stands === 'filled' ? 'Text them their login' : 'Text them the form'}
          </button>
          <button type="button" className={ghost} onClick={() => act.copy(row)}>
            Copy the link
          </button>
        </div>
      )}

      {told.length > 0 && (
        <button type="button" className={`${ghost} mt-2 mr-2`} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Hide their answers' : 'Read their answers'}
        </button>
      )}
      {told.length > 0 && row.request && <SignedRecord subjectId={row.request.id} labels={LABELS} />}
      {row.door && row.stands === 'filled' && <SignedRecord subjectId={row.door.id} labels={LABELS} />}
      {row.door && row.stands === 'filled' && loadChanges && <WhatChanged tenancyId={row.door.id} load={loadChanges} />}
      {!asked && !filling && (owner || row.door) && (
        <button type="button" className={`${ghost} mt-2`} onClick={() => setFilling(true)}>
          {told.length ? 'Correct it' : 'Fill it in for them'}
        </button>
      )}
      {open && (
        <dl className="mt-2 text-sm" data-testid="tenant-answers">
          {told.map((f) => (
            <div key={f.key} className="border-t border-[#F0EDE6] py-1">
              <dt className="text-xs text-[#5A5751]">{f.label}</dt>
              <dd className="text-[#1A1815]">{shown[f.key]}</dd>
            </div>
          ))}
        </dl>
      )}
      {filling && (
        <FillIn
          row={row}
          onClose={() => setFilling(false)}
          onSave={async (v) => {
            if (await act.fill(row, v)) setFilling(false);
          }}
        />
      )}
    </li>
  );
}

export default function TenantForms({ rentals = [], doors = [], invites = [], onChanged = () => {}, owner = true, io = CLOUD }) {
  const [state, setState] = useState({ loading: true, ok: false, requests: [], details: [], reason: '' });
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const [bad, setBad] = useState('');
  const [applications, setApplications] = useState([]);
  // Filled a moment ago. The homes above are read again on their own time, and
  // until they are, a second press would write the same person twice.
  const [justFilled, setJustFilled] = useState({});

  const read = useCallback(async () => {
    const r = await io.loadTenantForms();
    setState(
      r.ok
        ? { loading: false, ok: true, requests: r.requests, details: r.details, reason: '' }
        : { loading: false, ok: false, requests: [], details: [], reason: r.error || r.reason }
    );
    if (r.ok && typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(SEEN_EVENT, { detail: { kinds: [...TENANT_FORM_KINDS] } }));
    const a = await io.loadApplications?.();
    if (a?.ok) setApplications(a.applications || []);
  }, [io]);
  useEffect(() => {
    read();
    window.addEventListener(APPLICATIONS_CHANGED, read);
    return () => window.removeEventListener(APPLICATIONS_CHANGED, read);
  }, [read]);

  const rows = useMemo(
    () =>
      homesBoard({ rentals, doors, invites, requests: state.requests, details: state.details }).map((r) =>
        justFilled[r.id] && !r.request && r.stands !== 'filled' ? { ...r, stands: 'filled', filledBy: 'landlord', name: r.name || justFilled[r.id] } : r
      ),
    [rentals, doors, invites, state, justFilled]
  );

  const offers = useMemo(() => fillPlan(rows, applications).filter((p) => !justFilled[p.row.id]), [rows, applications, justFilled]);
  // An answer somebody took away is not offered back (DR-2323).
  const [gone, setGone] = useState({});
  useEffect(() => {
    let on = true;
    for (const { row } of offers) {
      if (row.door && Object.keys(row.answers).length && io.loadRecordChanges)
        io.loadRecordChanges(row.door.id).then((r) => on && r?.ok && setGone((g) => ({ ...g, [row.id]: takenAway(r.changes, row.answers) })));
    }
    return () => {
      on = false;
    };
  }, [offers, io]);
  const plan = useMemo(() => offers.filter((p) => stillGains(p, gone[p.row.id])), [offers, gone]);
  const open = useMemo(() => openHomes(rentals), [rentals]);

  const run = async (work, done) => {
    setBusy(true);
    setSaid('');
    setBad('');
    const r = await work();
    setBusy(false);
    if (!r?.ok) {
      setBad(`That was not done: ${r?.error || r?.reason || 'no answer'}.`);
      return false;
    }
    setSaid(done);
    await read();
    onChanged();
    return true;
  };
  const act = {
    text: async (row, phone, href) => {
      if (
        await run(
          () => io.readyToText({ row, name: row.name, phone }),
          `Ready. Press send in your messages. They are let in when they fill it in with that number.`
        )
      )
        go(href);
    },
    copy: async (row, url = tenantFormUrl(row.id)) => {
      try {
        await navigator.clipboard.writeText(url);
        setSaid(`Link copied for ${row.place}.`);
      } catch {
        setSaid(url);
      }
    },
    yes: (row) =>
      run(async () => {
        const who = `${row.request.first_name} ${row.request.last_name}`.trim();
        const tenancyId = row.request.matched_tenancy_id || row.door?.id;
        const t = tenancyId
          ? { ok: true, door: { id: tenancyId } }
          : await io.tenancyFor({ rental: row.rental, door: null, name: who, phone: row.request.phone });
        return t.ok ? io.decideTenantForm({ requestId: row.request.id, decision: 'approved', tenancyId: t.door.id }) : t;
      }, 'They are in, and their answers are on this home.'),
    no: (row) => run(() => io.decideTenantForm({ requestId: row.request.id, decision: 'denied' }), 'Turned away. Nothing was opened to them.'),
    use: (row, app) =>
      run(
        async () => {
          const r = await io.fillFromApplication({ row, app });
          if (r?.ok) setJustFilled((p) => ({ ...p, [row.id]: app.applicant_name }));
          return r;
        },
        `Filled in from ${app.applicant_name}’s application. Read it over, and correct anything that has changed.`
      ),
    // Each home on its own: one that fails is named, and the rest still land.
    useAll: async () => {
      setBusy(true);
      setSaid('');
      setBad('');
      const missed = [];
      for (const { row, app } of plan) {
        const r = await io.fillFromApplication({ row, app, leave: gone[row.id] });
        if (!r?.ok) missed.push(row.place);
        else setJustFilled((p) => ({ ...p, [row.id]: app.applicant_name }));
      }
      setBusy(false);
      const done = plan.length - missed.length;
      if (done) setSaid(`${done} home${done === 1 ? '' : 's'} filled in. Read them over and correct anything that has changed.`);
      if (missed.length) setBad(`Not filled in: ${missed.join(', ')}. Press the button again.`);
      await read();
      onChanged();
    },
    fill: (row, v) =>
      run(async () => {
        const t = row.door
          ? { ok: true, door: row.door }
          : await io.tenancyFor({ rental: row.rental, door: null, name: row.name || 'Tenant', phone: row.phone });
        return t.ok ? io.saveTenancyDetails(t.door.id, v) : t;
      }, 'Saved on this home.'),
  };

  return (
    <section className="bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3" data-testid="tenant-forms">
      {open.length > 0 && (
        <div className="mb-4" data-testid="send-an-application">
          <h3 className="text-[0.625rem] uppercase tracking-[0.25em] font-semibold text-[#2F5D50] mb-2">New tenants: send the application</h3>
          <ul className="space-y-2">
            {open.map((h) => (
              <li key={h.id} className="border border-[#E8E4DC] p-3">
                <div className="text-sm font-semibold text-[#1A1815] mb-1">{h.place}</div>
                <a
                  className={`${primary} inline-flex items-center mr-2`}
                  href={`sms:?&body=${encodeURIComponent(applicationText({ place: h.place, rentalId: h.id }))}`}
                >
                  Text the application
                </a>
                <button type="button" className={ghost} onClick={() => act.copy(h, applyUrl(h.id))}>
                  Copy the link
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <h3 className="text-[0.625rem] uppercase tracking-[0.25em] font-semibold text-[#2F5D50] mb-2">Current tenants</h3>
      {state.loading ? (
        <p className="text-sm text-[#5A5751]">Reading the forms.</p>
      ) : !state.ok ? (
        <p role="alert" className="text-sm text-[#8C2F2F]">
          The forms could not be read: {state.reason}. That is not the same as there being none.{' '}
          <button type="button" className={ghost} onClick={read}>
            Read again
          </button>
        </p>
      ) : (
        <>
          <p className="text-sm text-[#1A1815] mb-2">{boardStatement(rows)}</p>
          {said && (
            <p role="status" className="text-sm text-[#2F5D50] mb-2 break-words">
              {said}
            </p>
          )}
          {bad && (
            <p role="alert" className="text-sm text-[#8C2F2F] mb-2">
              {bad}
            </p>
          )}
          {owner && plan.length > 0 && (
            <div className="border-2 border-[#2F5D50] p-3 mb-2" data-testid="already-known">
              <p className="text-sm font-semibold text-[#1A1815]">
                You already have {plan.length === 1 ? 'an application from 1 tenant' : `applications from ${plan.length} tenants`}.
              </p>
              <ul className="text-sm text-[#1A1815] my-1">
                {plan.map(({ row, app }) => (
                  <li key={row.id}>
                    {row.place}: {app.applicant_name}, sent {new Date(app.created_at).getFullYear()}
                  </li>
                ))}
              </ul>
              <p className="text-xs text-[#5A5751] mb-2">This adds their phone, email, household, emergency contact, vehicle and pets. Anything already on the home stays.</p>
              <button type="button" className={primary} disabled={busy} onClick={act.useAll}>
                {busy ? 'Filling in…' : plan.length === 1 ? 'Fill in this home' : `Fill in all ${plan.length} homes`}
              </button>
            </div>
          )}
          <ul className="space-y-2">
            {rows.map((row) => (
              <Home key={`${row.id}-${row.stands}`} row={row} busy={busy} act={act} applications={applications} owner={owner} loadChanges={io.loadRecordChanges} />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
