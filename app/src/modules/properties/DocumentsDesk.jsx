// =============================================================================
// DocumentsDesk — every document for a home, finished where it is opened
// (DR-0936, DR-2276). Moved out of PropertiesApp.jsx, and given the home's own
// record, the people and jobs a paper can be about, and a line for every blank.
// =============================================================================
import React, { useEffect, useMemo, useState } from 'react';
import { LEASE_TERMS, PICKED, availableDocuments, buildDocument } from './documents.js';
import { blanksIn, fillIn, isHouseNote, recordsForHome } from './home-place.js';
import { LAW_PAGES } from './jurisdictions.js';
import { DAY_BLANKS, HOUSE_CHOICES, carryNote, lawSaid, defaultAnswers, leaseDates, sayDate, wholeName, yearFrom } from './document-defaults.js';
import { loadTenantRecord } from './tenant-form-cloud.js';
import { livesHere } from './WhoLivesHere.jsx';
import { localToday } from '../../lib/giving-records.js';
import { fetchLawWatch, lawLine } from '../../lib/law-watch.js';
import { kindForGenerated, textDataUrl } from './doc-signing.js';
import { addDocument, updateTenancy } from './cloud.js';
import HouseLease from './HouseLease.jsx';
import { loadHouseLease } from './house-lease.js';
import { loadApplications } from './applications-cloud.js';

const serif = { fontFamily: '"Fraunces", serif' };
const btn = 'text-[0.6875rem] uppercase tracking-wider px-3 py-2 min-h-[44px] border focus:outline focus:outline-2 focus:outline-[#2F5D50] disabled:opacity-40';
const ghost = `${btn} bg-white text-[#1A1815] border-[#E8E4DC] hover:border-[#1A1815]`;
const primary = `${btn} bg-[#2F5D50] text-white border-[#2F5D50] hover:bg-[#1A1815] hover:border-[#1A1815]`;
const card = 'bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3';
const field = 'w-full border border-[#E8E4DC] bg-white text-[#1A1815] px-2 py-2 min-h-[44px] text-sm focus:outline focus:outline-2 focus:outline-[#2F5D50]';
const h3 = 'text-[0.625rem] uppercase tracking-[0.25em] font-semibold text-[#2F5D50] mb-2';

/** Blanks answered by choosing. Which notice period applies is a fact about the home. */
const CHOICES = {
  '5 days or 30 days': [
    ['5 days', 'No housing voucher, and the mortgage is not federally backed: 5 days'],
    ['30 days', 'A housing voucher helps pay, or the mortgage is federally backed: 30 days'],
  ],
  'repair, inspection, or showing': [
    ['Repair', 'Repair'],
    ['Inspection', 'Inspection'],
    ['Showing the home', 'Showing the home'],
  ],
  rentersInsurance: [
    ['Required', 'Yes, it is required'],
    ['Not required', 'No, it is encouraged'],
  ],
};
/** The template's own field names, said the way a person says them. */
const SAID = {
  leaseStart: 'First day of the lease',
  leaseEnd: 'Last day of the lease',
  rent: 'Monthly rent',
  deposit: 'Security deposit',
  tenant: 'Tenant\u2019s full name',
  property: 'Address',
  lateFee: 'Late fee',
  tenantUtilities: 'Utilities the tenant pays',
  landlordUtilities: 'Utilities you pay',
  rentersInsurance: 'Is renter\u2019s insurance required?',
  occupants: 'Everyone who will live there',
};
const say = (k) => SAID[k] || k.charAt(0).toUpperCase() + k.slice(1);
/** What the house decided last time, kept on this device so it is not asked twice. */
const KEPT = 'poe-properties:lease-choices';
const houseChoices = () => {
  try {
    return JSON.parse(window.localStorage.getItem(KEPT)) || {};
  } catch {
    return {};
  }
};
const LEASE_TERMS_SHOWN = Object.fromEntries(['rentDueDay', 'guestDays', 'tenantUtilities', 'landlordUtilities'].map((k) => [k, LEASE_TERMS[k]]));
const here = 'mt-3 border-l-4 border-[#2F5D50] pl-3 pb-2';
const PICK = { application: 'Who applied', worker: 'Which worker', request: 'Which job' };
const kindOf = (id) => (id === 'work-order' ? 'request' : id === 'contractor-1099' ? 'worker' : 'application');

/** Each paper under what is really happening, so the one for leaving is never beside the one for living here. */
const WHEN = [
  ['While they live here', ['lease-whole-unit', 'lease-by-room', 'house-rules', 'pet-addendum', 'notice-entry', 'work-order']],
  ['The day they move in', ['move-in-condition']],
  ['When rent is behind', ['rent-plan', 'notice-late-rent']],
  ['Only when they are moving out', ['move-out-deposit']],
  ['Someone who applied', ['application-approved', 'application-declined', 'report-notice']],
  ['Someone who works for us', ['contractor-1099']],
];

export default function DocumentsDesk({
  rental = null,
  rentals = [],
  tenancy = null,
  workers = [],
  requests = [],
  onFiled,
  load = loadApplications,
  file = addDocument,
  watch = fetchLawWatch,
  loadRecord = loadTenantRecord,
  loadHouse = loadHouseLease,
  keepOnHome = updateTenancy,
  canEditLease = false,
  today = null,
}) {
  const [openId, setOpenId] = useState(null);
  const [leavingYes, setLeavingYes] = useState(false);
  const [picked, setPicked] = useState('');
  const [answers, setAnswers] = useState({});
  const [apps, setApps] = useState([]);
  const [details, setDetails] = useState({});
  const [dates, setDates] = useState(null);
  const [room, setRoom] = useState({ name: '', tenant: '', monthly_rent: '', deposit: '' }); // one co-renter's room
  const [utilities, setUtilities] = useState({}); // this home's own, never the next one's
  const [busy, setBusy] = useState(false);
  // Our own lease and usual terms, when we have saved them (DR-2305).
  const [house, setHouse] = useState({ ok: true, lease: null });
  const businessId = rental?.instance_id || tenancy?.instance_id || null;
  useEffect(() => {
    let here = true;
    if (businessId)
      loadHouse(businessId).then(
        (x) => here && setHouse({ ...x, read: true }),
        () => here && setHouse({ ok: false })
      );
    return () => {
      here = false;
    };
  }, [businessId, loadHouse]);
  const ours = useMemo(() => house.lease?.terms || {}, [house]);
  // The late fee and the insurance answer are worked out per home below, so they are not printed as they were typed.
  const usual = Object.fromEntries(Object.entries(ours).filter(([k]) => !HOUSE_CHOICES.includes(k)));
  const [law, setLaw] = useState(null);
  useEffect(() => {
    let here = true;
    watch().then(
      (r) => here && setLaw(r),
      () => {}
    );
    return () => {
      here = false;
    };
  }, [watch]);
  useEffect(() => {
    let here = true;
    load().then(
      (r) => here && r?.ok && setApps(r.applications.filter((a) => !a.closed)),
      () => {}
    );
    return () => {
      here = false;
    };
  }, [load]);
  const tenancyId = tenancy?.id || null;
  useEffect(() => {
    let here = true;
    setDetails({});
    if (tenancyId)
      loadRecord(tenancyId).then(
        (r) => here && r?.ok && setDetails(r.details || {}),
        () => {}
      );
    return () => {
      here = false;
    };
  }, [tenancyId, loadRecord]);
  const day = today || localToday();
  // Everything we hold about this home and its tenant, joined before a paper is opened (DR-2292).
  const base = useMemo(() => {
    const r = recordsForHome({ rental, tenancy, rentals });
    const name = r.tenancy && wholeName(r.tenancy.tenant_name, { rentalId: rental?.id, phone: tenancy?.tenant_phone }, apps);
    return { ...r, tenancy: r.tenancy && { ...r.tenancy, tenant_name: name }, details, today: day };
  }, [rental, tenancy, rentals, day, details, apps]);
  const term = leaseDates({ tenancy: base.tenancy, details, today: day });
  const runs = { start: dates?.start || term.start, end: dates?.end || (dates?.start ? yearFrom(dates.start) : term.end) };
  const isLease = (id) => id === 'lease-whole-unit' || id === 'lease-by-room';
  const lists = {
    application: apps
      .filter((a) => !rental?.id || a.rental_id === rental.id || !a.rental_id)
      .map((a) => ({ id: a.id, label: a.applicant_name || 'No name given', row: a })),
    worker: workers.map((w) => ({ id: w.key, label: w.name, row: w })),
    request: requests.map((r) => ({ id: r.id, label: r.title || 'A job', row: r })),
  };
  // Any document opens. With nobody picked, the person or the job is a line to fill in.
  const recordsOf = (id) => {
    if (PICKED.includes(id)) return { ...base, [kindOf(id)]: lists[kindOf(id)].find((x) => x.id === picked)?.row || {} };
    return isLease(id) && base.tenancy
      ? {
          ...base,
          tenancy: { ...base.tenancy, lease_start: runs.start, lease_end: runs.end },
          leaseTerms: { ...usual, ...utilities },
          leaseTemplate: house.lease?.body,
          room,
        }
      : base;
  };
  const list = availableDocuments({ ...base, application: {}, worker: {}, request: {} });
  const open = openId ? buildDocument(openId, recordsOf(openId)) : null;
  const known = useMemo(
    () => defaultAnswers({ today: day, details, house: openId ? { ...houseChoices(), ...ours } : {}, rent: base.tenancy?.monthly_rent, place: rental?.city || rental?.address || '' }),
    [day, details, openId, base, ours, rental]
  );
  const asked = open?.ok ? blanksIn(open.lines.filter((l) => !isHouseNote(l))) : [];
  const ruled = Object.fromEntries(asked.filter(lawSaid).map((k) => [k, lawSaid(k)]));
  const said = { ...known, ...ruled, ...answers };
  const spoken = Object.fromEntries(Object.entries(said).map(([k, v]) => [k, DAY_BLANKS.includes(k) ? sayDate(v) : v]));
  const lines = open?.ok ? fillIn(open.lines, spoken) : [];
  const page = lines.filter((l) => !isHouseNote(l));
  // A blank is printed in words, never by the template's own name for it.
  const inWords = (l) => l.replace(/\[([a-zA-Z]+)\]/g, (whole, k) => (SAID[k] ? `[${SAID[k]}]` : whole));
  // Asked: only what nobody has told us. The rest is filled in, and one tap away from being changed.
  const unknown = asked.filter((k) => !known[k] && !ruled[k]);
  const filled = asked.filter((k) => known[k] && !ruled[k]);
  const left = blanksIn(page);
  // A paper about somebody leaving is not opened over somebody who lives here until it is said (DR-2320).
  const asksFirst = (id) => openId === id && id === 'move-out-deposit' && livesHere(tenancy) && !leavingYes;
  const start = (id) => {
    setLeavingYes(false);
    setOpenId(openId === id ? null : id);
    setPicked('');
    setAnswers({});
    setDates(null);
    setUtilities({});
  };
  // It opens under the one that was tapped and the screen never moves: DR-0131, DR-0274.
  const save = async () => {
    setBusy(true);
    try {
      window.localStorage.setItem(
        KEPT,
        JSON.stringify({ ...houseChoices(), ...Object.fromEntries(HOUSE_CHOICES.filter((k) => answers[k]).map((k) => [k, answers[k]])) })
      );
    } catch {
      /* a private window: asked again next time */
    }
    const r = await file({
      instance_id: tenancy.instance_id,
      tenancy_id: tenancy.id,
      rental_ref: rental?.id || null,
      kind: kindForGenerated(open.id),
      title: open.title,
      storage_path: textDataUrl(lines.map(inWords)),
      mime_type: 'text/plain',
      source: 'generated',
    });
    // What was settled on the lease is now what the home says (DR-2303): nobody types the days or the deposit twice.
    let home = '';
    if (r.ok && open.id === 'lease-whole-unit') {
      const deposit = Number(String(said.deposit || '').replace(/[^\d.]/g, ''));
      const patch = {
        ...(runs.start !== tenancy.lease_start ? { lease_start: runs.start } : {}),
        ...(runs.end !== tenancy.lease_end ? { lease_end: runs.end } : {}),
        ...(deposit > 0 && !(Number(tenancy.deposit) > 0) ? { deposit } : {}),
      };
      if (Object.keys(patch).length) {
        const k = await keepOnHome(tenancy.id, patch, {
          summary: 'lease days and deposit kept from the lease that was filed.',
          instanceId: tenancy.instance_id,
        });
        home = k?.ok ? ' The days and deposit are on the home too.' : ' The home itself was not updated: change it under Edit tenant.';
      }
    }
    setBusy(false);
    onFiled?.(r.ok ? `Filed to this tenancy's papers ${new Date().toLocaleString()}. Send it for signature under Files.${home}` : `Not filed: ${r.reason}`);
  };
  const ask = (k) => (
    <label key={k} className="block text-sm text-[#5A5751]">
      {say(k)}
      {CHOICES[k] ? (
        <select className={field} value={said[k] || ''} onChange={(e) => setAnswers({ ...answers, [k]: e.target.value })} aria-label={say(k)}>
          <option value="">Choose</option>
          {CHOICES[k].map(([v, words]) => (
            <option key={v} value={v}>
              {words}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={DAY_BLANKS.includes(k) ? 'date' : 'text'}
          className={field}
          value={said[k] || ''}
          onChange={(e) => setAnswers({ ...answers, [k]: e.target.value })}
          aria-label={say(k)}
          maxLength={400}
        />
      )}
    </label>
  );
  const row = (d) => (
          <div key={d.id} className="border-b border-[#E8E4DC] py-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-[0.9375rem] text-[#1A1815]" style={serif}>
                {d.title}
              </span>
              {d.ready ? (
                <button type="button" className={ghost} aria-expanded={openId === d.id} onClick={() => start(d.id)}>
                  {openId === d.id ? 'Close' : 'Open'}
                </button>
              ) : (
                <span className="text-[0.75rem] text-[#5A5751]">Choose a home first</span>
              )}
            </div>
            <div className="text-sm text-[#5A5751]" style={serif}>
              {d.why}
            </div>
            {openId === d.id && open && !open.ok && (
              <div className={here}>
                <h3 className={h3}>Not for this home yet</h3>
                <p className="text-sm text-[#1A1815]" style={serif}>
                  {open.message || 'This home is not set up for that paper.'}
                </p>
              </div>
            )}
            {asksFirst(d.id) && (
              <div className={here} data-testid="is-it-a-move-out">
                <p className="text-[0.9375rem] text-[#1A1815]" style={serif}>
                  Is {tenancy.tenant_name} moving out?
                </p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <button type="button" className={primary} data-testid="no-lives-here" onClick={() => start(d.id)}>
                    No, they live here
                  </button>
                  <button type="button" className={ghost} data-testid="yes-moving-out" onClick={() => setLeavingYes(true)}>
                    Yes, they are moving out
                  </button>
                </div>
              </div>
            )}
            {openId === d.id && open?.ok && !asksFirst(d.id) && (
              <div className={here} data-testid="document-open">
                <h3 className={h3}>{open.title}</h3>
                {open.id === 'rent-plan' && (
                  <p className="text-sm font-semibold text-[#1A1815] mb-3" data-testid="carry-note">
                    {carryNote(tenancy?.monthly_rent || rental?.monthly_rent)}
                  </p>
                )}
                {PICKED.includes(open.id) && lists[kindOf(open.id)].length > 0 && (
                  <label className="block text-sm text-[#5A5751] mb-3">
                    {PICK[kindOf(open.id)]}
                    <select className={field} value={picked} onChange={(e) => setPicked(e.target.value)} aria-label={PICK[kindOf(open.id)]}>
                      <option value="">Fill it in by hand</option>
                      {lists[kindOf(open.id)].map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.label}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {isLease(open.id) && (
                  <div className="mb-3">
                    {open.id === 'lease-by-room' && (
                      <div className="grid gap-2 sm:grid-cols-2 mt-2" data-testid="room-lease">
                        {[
                          ['name', 'Which room', 'The front bedroom'],
                          ['tenant', 'Co-renter\u2019s full name', ''],
                          ['monthly_rent', 'Rent for the room each month', '1000'],
                          ['deposit', 'Security deposit', ''],
                        ].map(([k, label, hint]) => (
                          <label key={k} className="block text-sm text-[#5A5751]">
                            {label}
                            <input
                              className={field}
                              value={room[k]}
                              placeholder={hint}
                              maxLength={120}
                              onChange={(e) => setRoom({ ...room, [k]: /rent|deposit/.test(k) ? e.target.value.replace(/[^\d.]/g, '') : e.target.value })}
                            />
                          </label>
                        ))}
                      </div>
                    )}
                    {open.before?.length > 0 && (
                      <div className="border-l-2 border-[#8A6510] pl-3 mt-3 text-sm text-[#1A1815]" data-testid="before-a-room-lease">
                        <strong>Before anyone signs, ask the city, the insurer and your lawyer:</strong>
                        <ul>
                          {open.before.map((b) => (
                            <li key={b}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {open.id === 'lease-whole-unit' && rental?.unit && (
                      <p className="text-sm text-[#5A5751] mt-1">
                        This home is one of several in its building. If you pay any bill for the building, say which one here.
                      </p>
                    )}
                  </div>
                )}
                {unknown.length > 0 && (
                  <div className="mb-3" data-testid="document-blanks">
                    <p className="text-sm font-semibold text-[#1A1815] mb-1">{unknown.length === 1 ? 'Only this is missing' : 'Only these are missing'}</p>
                    <div className="grid gap-2 sm:grid-cols-2">{unknown.map(ask)}</div>
                  </div>
                )}
                {(isLease(open.id) || filled.length > 0) && (
                  <details className="mb-3" data-testid="document-filled">
                    <summary className="cursor-pointer text-sm text-[#1A1815] underline min-h-[44px] flex items-center">
                      Everything else is filled in. Change something
                    </summary>
                    {isLease(open.id) && (
                      <div className="mb-2" data-testid="lease-days">
                        <div className="grid gap-2 sm:grid-cols-2">
                          <label className="block text-sm text-[#5A5751]">
                            First day of the lease
                            <input type="date" className={field} value={runs.start} onChange={(e) => setDates({ start: e.target.value })} />
                          </label>
                          <label className="block text-sm text-[#5A5751]">
                            Last day of the lease
                            <input
                              type="date"
                              className={field}
                              value={runs.end}
                              min={runs.start}
                              onChange={(e) => setDates({ start: runs.start, end: e.target.value })}
                            />
                          </label>
                        </div>
                        <p className="text-sm text-[#5A5751] mt-1">{term.why}</p>
                        {open.id === 'lease-whole-unit' && (
                          <div className="grid gap-2 sm:grid-cols-2 mt-2">
                            {['tenantUtilities', 'landlordUtilities'].map((k) => (
                              <label key={k} className="block text-sm text-[#5A5751]">
                                {say(k)}
                                <input
                                  className={field}
                                  value={utilities[k] ?? ours[k] ?? LEASE_TERMS[k]}
                                  maxLength={400}
                                  onChange={(e) => setUtilities({ ...utilities, [k]: e.target.value })}
                                />
                              </label>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                    {filled.length > 0 && <div className="grid gap-2 sm:grid-cols-2">{filled.map(ask)}</div>}
                  </details>
                )}
                <pre className="text-sm whitespace-pre-wrap text-[#1A1815] border-t border-[#E8E4DC] pt-3" style={serif} data-testid="document-page">
                  {page.map(inWords).join('\n').trim()}
                </pre>
                <details className="mt-3 text-sm text-[#5A5751]">
                  <summary className="cursor-pointer min-h-[44px] flex items-center">For you, not on the paper: the law behind it</summary>
                  {open.regulated && <p className="mb-2">{open.regulated}</p>}
                  <p className="mb-2">This is a draft. Counsel reviews it before anyone signs. It is not legal advice.</p>
                  <ul>
                    {Object.entries(LAW_PAGES).map(([id, p]) => (
                      <li key={id}>
                        <a className="underline" href={p.url} target="_blank" rel="noreferrer">
                          {p.name}
                        </a>
                        , read {p.readOn}
                        {law?.state[id] === 'changed' ? '. It has changed since' : ''}
                      </li>
                    ))}
                  </ul>
                </details>
                {left.length > 0 && (
                  <p className="text-sm text-[#5A5751] mt-2" data-testid="document-left">
                    Still to fill in: {left.map(say).join('; ')}.
                  </p>
                )}
                {tenancy?.id && !PICKED.includes(open.id) && (
                  <button type="button" className={`${primary} mt-2`} disabled={busy || left.includes('day they moved out')} onClick={save}>
                    {left.includes('day they moved out') ? 'Say the day they moved out first' : busy ? 'Filing' : 'File it with this tenant\u2019s papers'}
                  </button>
                )}
              </div>
            )}
          </div>
  );
  return (
    <>
      <section className={card} data-testid="documents-desk">
        <h3 className={h3}>Documents for this home</h3>
        <p className="text-sm text-[#5A5751]" style={serif}>
          Each one opens finished from what we already know about this home and its tenant. Anything missing has a line to fill in. Every draft goes to counsel
          before anyone signs it.
        </p>
        {law && (
          <p
            className={`text-sm mt-1 ${law.changed.length ? 'font-semibold text-[#8C2F2F]' : 'text-[#5A5751]'}`}
            role={law.changed.length ? 'alert' : undefined}
            data-testid="law-watch"
          >
            {lawLine(law)}
          </p>
        )}
        {!house.ok && (
          <p role="alert" className="text-sm text-[#8C2F2F] my-2" data-testid="house-lease-unread">
            Your own lease could not be read just now, so a lease opened here has the standard words. Open this page again before you file one.
          </p>
        )}
        {canEditLease && businessId && house.ok && (
          <details className="border-b border-[#E8E4DC]" data-testid="our-lease">
            <summary className="cursor-pointer min-h-[44px] flex items-center text-sm text-[#1A1815] underline">Change our lease and our usual terms</summary>
            <HouseLease
              key={house.read ? 'read' : 'reading'}
              instanceId={businessId}
              lease={house.lease}
              usual={{ lateFee: '10%', rentersInsurance: 'Not required', ...LEASE_TERMS_SHOWN, ...houseChoices() }}
              onSaved={(lease) => setHouse({ ok: true, read: true, lease })}
            />
          </details>
        )}
        {WHEN.map(([when, ids]) => (
          <React.Fragment key={when}>
            <h4 className="text-sm font-semibold text-[#1A1815] mt-4">{when}</h4>
            {list.filter((d) => ids.includes(d.id)).map(row)}
          </React.Fragment>
        ))}
        {list.filter((d) => !WHEN.some(([, ids]) => ids.includes(d.id))).map(row)}
      </section>
    </>
  );
}

