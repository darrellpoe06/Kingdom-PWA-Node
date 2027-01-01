// =============================================================================
// ApplicationsTab — the applications people have sent, where the landlord works
// =============================================================================
// Darrell, 2026-12-20: "Tenant application can't be found?!!!!!" and "Already
// submitted today... we need that data and workflows to be flawless".
//
// An application was written to `rental_applications` and no screen read it
// (DR-2119). This is that screen: every application this person may read, the
// ones waiting first, each with who applied, for which door, how to reach
// them, everything they answered, and the buttons that say where it stands.
//
// It loads its own rows and reads them back after every write, so what is on
// screen is what the database holds. A read that fails says so; it never says
// "none".
// =============================================================================
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import PastApplicationDoor, { WhoOpened } from './PastApplicationDoor.jsx';
import { applicationBoard, answerSections, planDecision, STATUS_LABEL } from './applications.js';
// The bell's own event name, from the light file: arrivals.js itself would bring
// the whole lesson library into the properties app (DR-1597).
import { SEEN_EVENT } from '../../lib/assigned-work.js';
import { loadApplications, patchApplication } from './applications-cloud.js';
import WaitingList, { MoneyAsk } from './WaitingList.jsx';
import { PAID_REASON, WAIT_REASON, moneyDay, today, whoHasIt } from './waiting-list.js';
import { finishText, statusText, someoneElseChosen } from './application-status.js';
import TheirSide from './TheirSide.jsx';
import { TheirTalk } from './ApplicationTalk.jsx';
import HomeQuestions from './HomeQuestions.jsx';
import { tellTheApplicant } from './tell-the-landlord.js';
import { PapersSent } from './ApplicationPapers.jsx';
import { leftBlank } from './ApplicationFields.jsx';
import PastApplications from './PastApplications.jsx';
import ApplicationReview, { TheWay } from './ApplicationReview.jsx';
import { DeleteForGood, Marks, WhatIsKept } from './ApplicationRecord.jsx';
import { EveryHomesPeople } from './PlacePeople.jsx';
import { outcomeOf, tenantsOnRecord } from './place-people.js';
import { smsHref } from '../../lib/dispatch.js';
import { moveIn } from './tenant-form-cloud.js';

const WAIT_MS = 15000;

/** A promise that answers, or says it did not, inside fifteen seconds. */
function within(promise, what) {
  let timer;
  const late = new Promise((_, refuse) => {
    timer = setTimeout(() => refuse(new Error(`${what} did not answer in 15 seconds.`)), WAIT_MS);
  });
  return Promise.race([promise, late]).finally(() => clearTimeout(timer));
}

const btn = 'text-[0.6875rem] uppercase tracking-wider px-3 py-2 min-h-[44px] border focus:outline focus:outline-2 focus:outline-[#2F5D50] disabled:opacity-40';
const ghost = `${btn} bg-white text-[#1A1815] border-[#E8E4DC] hover:border-[#1A1815]`;
const primary = `${btn} bg-[#2F5D50] text-white border-[#2F5D50] hover:bg-[#1A1815] hover:border-[#1A1815]`;

const when = (iso) => {
  const t = Date.parse(iso || '');
  if (!Number.isFinite(t)) return 'no date recorded';
  return new Date(t).toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
};

// One object for the life of the page: a default built inside the arguments
// would be a new one on every render, and the read below would never rest.
const CLOUD = { loadApplications, patchApplication, moveIn };
const NONE = [];

/** What this tab clears on the bell; pinned equal to SCREEN_KINDS by test. */
export const APPLICATION_KINDS = Object.freeze(['application-new']);

export default function ApplicationsTab({ instanceId = null, rentals = [], tenancies = NONE, canBringIn = false, onMovedIn = () => {}, io = CLOUD }) {
  const [state, setState] = useState({ loading: true, ok: false, reason: '', applications: [] });
  const [open, setOpen] = useState(null);
  const [deciding, setDeciding] = useState(null); // { id, status }
  const [reason, setReason] = useState('');
  const [how, setHow] = useState(''); // 'now': the home is theirs. 'later': the waiting list. Unpicked is a plain approval, as before.
  const [day, setDay] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [said, setSaid] = useState('');
  const [look, setLook] = useState('');

  const read = useCallback(async () => {
    try {
      const r = await within(io.loadApplications(), 'The applications');
      if (!r?.ok) {
        setState({ loading: false, ok: false, reason: r?.error || r?.reason || 'the read was refused', applications: [] });
        return;
      }
      setState({ loading: false, ok: true, reason: '', applications: r.applications || [], talkUnread: Boolean(r.talkUnread) });
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(SEEN_EVENT, { detail: { kinds: [...APPLICATION_KINDS] } })); // they are on the screen now (DR-2214)
    } catch (e) {
      setState({ loading: false, ok: false, reason: e?.message || 'the read failed', applications: [] });
    }
  }, [io]);

  useEffect(() => {
    read();
  }, [read]);

  const board = useMemo(() => applicationBoard(state.applications, rentals), [state.applications, rentals]);

  const write = async (app, status, why = '', money = {}) => {
    setError('');
    setSaid('');
    let plan;
    try {
      plan = planDecision(app, { status, reason: why, ...money });
    } catch (e) {
      setError(e.message);
      return false;
    }
    setBusy(true);
    try {
      const r = await within(io.patchApplication(app.id, plan.patch), 'The save');
      if (!r?.ok) throw new Error(`That was not saved: ${r?.error || r?.reason || 'the database refused it'}.`);
      if (['reviewing', 'approved', 'waitlisted', 'declined'].includes(status)) tellTheApplicant(app.id);
      setSaid(status === 'declined' || status === 'withdrawn' ? `${plan.statement} It is under Past applications now.` : plan.statement);
      setDeciding(null);
      setReason('');
      await read();
      return true;
    } catch (e) {
      setError(e?.message || 'That was not saved.');
      return false;
    } finally {
      setBusy(false);
    }
  };

  /** They brought it: the home is theirs, and whoever else is on that list is told next. */
  const paid = async (app) => {
    if (!(await write(app, 'approved', PAID_REASON, { moneyIn: today() }))) return;
    const others = state.applications.filter((o) => o.id !== app.id && o.status === 'waitlisted' && o.rental_id === app.rental_id).length;
    setSaid(
      `The home is ${app.applicant_name}’s. Next: They are moving in, below.${others ? ` Then text the ${others === 1 ? 'other person' : `${others} other people`} on that list.` : ''}`
    );
    setOpen(app.id);
  };
  const patchOne = async (app, patch, words) => {
    setSaid('');
    setBusy(true);
    try {
      const r = await within(io.patchApplication(app.id, patch), 'The save');
      if (!r?.ok) throw new Error(`That was not saved: ${r?.error || r?.reason || 'the database refused it'}.`);
      setSaid(words);
      await read();
    } finally {
      setBusy(false);
    }
  };

  const homeOf = (app) => rentals.find((r) => r.id === app.rental_id) || null;
  const livesAt = (r) => (r ? tenancies.find((t) => t.rental_ref === r.slug && t.instance_id === r.instance_id && t.status !== 'ended') || null : null);
  const sameName = (a, b) =>
    String(a || '')
      .trim()
      .toLowerCase() ===
    String(b || '')
      .trim()
      .toLowerCase();
  const settleIn = async (app) => {
    setError('');
    setSaid('');
    setBusy(true);
    const rental = homeOf(app);
    const r = await io.moveIn({ app, rental, door: livesAt(rental) }).catch((e) => ({ ok: false, error: e?.message }));
    setBusy(false);
    if (!r?.ok) {
      setError(`Not done: ${r?.error || r?.reason || 'the save was refused'}.`);
      return;
    }
    setSaid(
      `${app.applicant_name} is on this home, filled in from their application.${r.left?.length ? ` Still to do: ${r.left.join(', ')}. Press it again.` : ''} Their lease is ready under Documents.`
    );
    onMovedIn();
    await read();
  };

  const tenants = useMemo(() => tenantsOnRecord(rentals, tenancies), [rentals, tenancies]);
  const want = look.trim().toLowerCase();
  const pastRows = board.rows.filter(
    (a) =>
      a.done &&
      (!want || `${a.applicant_name} ${a.applicant_phone} ${a.applicant_email} ${a.door} ${JSON.stringify(a.answers || {})}`.toLowerCase().includes(want))
  );

  const one = (app) => {
    const isOpen = open === app.id;
    const came = outcomeOf(app, tenants);
    const blanks = isOpen && !app.past ? leftBlank(app.answers || {}) : [];
    return (
      <li key={app.id} className="border border-[#E8E4DC] p-2" data-testid={`application-${app.id}`}>
        <button
          type="button"
          className="w-full text-left min-h-[44px] focus:outline focus:outline-2"
          aria-expanded={isOpen}
          data-testid={`application-open-${app.id}`}
          onClick={() => {
            setOpen(isOpen ? null : app.id);
            setDeciding(null);
            setError('');
          }}
        >
          <span className="block text-[0.9375rem] text-[#1A1815]">
            {app.applicant_name || 'No name given'}
            <span
              className={`ml-2 text-[0.625rem] uppercase tracking-wider px-1.5 py-0.5 ${app.waiting ? 'bg-[#2F5D50] text-white' : 'border border-[#E8E4DC] text-[#5A5751]'}`}
            >
              {app.statusLabel}
            </span>
            {app.talk && (
              <span className="ml-2 text-[0.625rem] uppercase tracking-wider px-1.5 py-0.5 bg-[#2F5D50] text-white" data-testid={`application-wrote-${app.id}`}>
                Wrote to you
              </span>
            )}
          </span>
          <span className="block text-[0.8125rem] text-[#5A5751]">
            {app.door} · sent {when(app.created_at)}
          </span>
          {came.got && (
            <span className="block text-[0.8125rem] font-semibold text-[#2F5D50]" data-testid={`application-came-${app.id}`}>
              {came.words}
            </span>
          )}
        </button>

        {isOpen && app.closed && (
          <div className="mt-2 border-t border-[#E8E4DC] pt-2">
            <PastApplicationDoor app={app} />
          </div>
        )}
        {isOpen && !app.closed && (
          <div className="mt-2 border-t border-[#E8E4DC] pt-2" data-testid={`application-detail-${app.id}`}>
            <p className="text-[0.875rem] text-[#1A1815] leading-relaxed">
              {app.applicant_phone ? (
                <a className="underline mr-3" href={`tel:${app.applicant_phone}`}>
                  {app.applicant_phone}
                </a>
              ) : (
                <span className="text-[#5A5751] mr-3">No phone given</span>
              )}
              {app.applicant_email ? (
                <a className="underline" href={`mailto:${app.applicant_email}`}>
                  {app.applicant_email}
                </a>
              ) : (
                <span className="text-[#5A5751]">No email given</span>
              )}
            </p>

            {answerSections(app).map((s) => (
              <div key={s.id} className="mt-2">
                <h4 className="text-[0.625rem] uppercase tracking-wider text-[#5A5751]">{s.title}</h4>
                <dl className="text-[0.8125rem] leading-relaxed">
                  {s.rows.map((r) => (
                    <div key={r.key} className="flex flex-wrap gap-x-2">
                      <dt className="text-[#5A5751]">
                        {r.label}
                        {/[?:]$/.test(r.label) ? '' : ':'}
                      </dt>
                      <dd className="text-[#1A1815] break-words">{r.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}

            {!app.past && blanks.length > 0 && (
              <div className="mt-3 border-l-2 border-[#8C2F2F] pl-3 text-sm text-[#1A1815]" data-testid={`application-blanks-${app.id}`}>
                <p>
                  <strong>{blanks.length} questions have no answer:</strong>{' '}
                  {[...new Set(blanks.map((b) => b.section))]
                    .map(
                      (s) =>
                        `${s} (${blanks
                          .filter((b) => b.section === s)
                          .map((b) => b.label.replace(/[?:]$/, ''))
                          .join(', ')})`
                    )
                    .join('; ')}
                  .
                </p>
                <p className="text-[#5A5751]">
                  {app.answers?.['other.leftBlank'] ? 'They saw these and chose to send it without them.' : 'They may not have seen these questions.'}
                </p>
                {app.applicant_phone && app.waiting && (
                  <a
                    className={`${ghost} inline-flex items-center mt-1`}
                    href={smsHref(app.applicant_phone, finishText(app))}
                    data-testid={`application-finish-${app.id}`}
                  >
                    Text them to finish it
                  </a>
                )}
              </div>
            )}
            {canBringIn && app.imported_from && <WhoOpened applicationId={app.id} />}
            {!app.past && <TheirTalk app={app} onChange={read} />}
            {!app.past && <TheirSide key={app.status} app={app} />}
            {!app.past && <PapersSent applicationId={app.id} />}
            {!app.past && <ApplicationReview app={app} rent={rentals.find((r) => r.id === app.rental_id)?.monthly_rent} applications={state.applications} />}

            {app.decision_reason && (
              <p className="text-[0.8125rem] text-[#1A1815] mt-2" data-testid={`application-reason-${app.id}`}>
                {STATUS_LABEL[app.status] || app.status}
                {app.decided_at ? ` ${when(app.decided_at)}` : ''}: {app.decision_reason}
              </p>
            )}
            <Marks app={app} />

            <div className="flex flex-wrap gap-2 mt-3">
              {app.status === 'submitted' && (
                <button type="button" className={ghost} disabled={busy} onClick={() => write(app, 'reviewing')}>
                  Mark as being reviewed
                </button>
              )}
              {app.status !== 'approved' && (
                <button
                  type="button"
                  className={primary}
                  disabled={busy}
                  onClick={() => {
                    setDeciding({ id: app.id, status: 'approved' });
                    setReason(app.status === 'waitlisted' ? PAID_REASON : '');
                    setHow(app.status === 'waitlisted' ? 'now' : '');
                    setDay(moneyDay(app));
                    setError('');
                  }}
                >
                  Approve
                </button>
              )}
              {canBringIn &&
                app.status === 'approved' &&
                !app.imported_from &&
                homeOf(app) &&
                !sameName(livesAt(homeOf(app))?.tenant_name, app.applicant_name) && (
                  <button type="button" className={primary} disabled={busy} onClick={() => settleIn(app)}>
                    They are moving in: set up the home
                  </button>
                )}
              {app.status === 'approved' && !came.got && !app.imported_from && (
                <button type="button" className={ghost} disabled={busy} onClick={() => write(app, 'waitlisted', WAIT_REASON, { moneyOn: moneyDay(app) })} data-testid={`to-waiting-${app.id}`}>
                  Put them on the waiting list
                </button>
              )}
              {app.status !== 'declined' && (
                <button
                  type="button"
                  className={ghost}
                  disabled={busy}
                  onClick={() => {
                    setDeciding({ id: app.id, status: 'declined' });
                    setReason('Chose from everyone who applied for this home, by the same standard.');
                    setError('');
                  }}
                >
                  Decline
                </button>
              )}
              {(app.waiting || app.status === 'waitlisted') && (
                <button type="button" className={ghost} disabled={busy} onClick={() => write(app, 'withdrawn')}>
                  They withdrew
                </button>
              )}
              {!app.imported_from && app.applicant_phone && (
                <a
                  className={`${ghost} inline-flex items-center`}
                  href={smsHref(app.applicant_phone, statusText(app, { chosen: someoneElseChosen(app, state.applications, rentals) }))}
                  data-testid={`application-tell-${app.id}`}
                >
                  {app.status === 'declined' ? 'Text them the answer' : 'Text them where it stands'}
                </a>
              )}
            </div>

            {deciding?.id === app.id && (
              <div className="mt-2" data-testid="application-decide">
                {deciding.status === 'approved' && app.status !== 'waitlisted' && (
                  <MoneyAsk
                    app={app}
                    has={whoHasIt(app, state.applications)}
                    how={how}
                    setHow={(v) => {
                      setHow(v);
                      if (v === 'later' && !reason.trim()) setReason(WAIT_REASON);
                      if (v === 'now' && reason === WAIT_REASON) setReason('');
                    }}
                    day={day}
                    setDay={setDay}
                  />
                )}
                <label className="block">
                  <span className="block text-[0.625rem] uppercase tracking-wider text-[#5A5751] mb-1">
                    For our own record. The applicant is never shown or told this.
                  </span>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={3}
                    data-testid="application-reason"
                    placeholder="Income, references, payment history: the same criteria for every applicant."
                    className="w-full border border-[#E8E4DC] px-2 py-2 text-[0.875rem] focus:outline focus:outline-2 focus:outline-[#2F5D50]"
                  />
                </label>
                <div className="flex flex-wrap gap-2 mt-2">
                  <button type="button" className={primary} disabled={busy} onClick={() => (deciding.status === 'approved' && how === 'later' && app.status !== 'waitlisted' ? write(app, 'waitlisted', reason, { moneyOn: day }) : write(app, deciding.status, reason, deciding.status === 'approved' && how === 'now' ? { moneyIn: today() } : {}))}>
                    Record it
                  </button>
                  <button
                    type="button"
                    className={ghost}
                    disabled={busy}
                    onClick={() => {
                      setDeciding(null);
                      setError('');
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {canBringIn && (
              <DeleteForGood
                app={app}
                onGone={async (words) => {
                  setOpen(null);
                  setSaid(words);
                  await read();
                }}
              />
            )}

            {error && (
              <p role="alert" className="text-[0.8125rem] text-[#8C2F2F] leading-relaxed mt-2" data-testid="applications-error">
                {error}
              </p>
            )}
          </div>
        )}
      </li>
    );
  };

  return (
    <>
    <HomeQuestions rentals={rentals} applications={state.applications} />
    <section className="bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3" data-testid="applications">
      <div className="flex flex-wrap items-baseline justify-between gap-3 mb-2">
        <h3 className="text-[0.625rem] uppercase tracking-[0.25em] font-semibold text-[#2F5D50]">Applications</h3>
        <button type="button" className={ghost} onClick={read} disabled={busy || state.loading}>
          Read again
        </button>
      </div>

      {state.loading ? (
        <p className="text-[0.8125rem] text-[#6B665E]" data-testid="applications-loading">
          Reading the applications.
        </p>
      ) : !state.ok ? (
        <p role="alert" className="text-[0.875rem] text-[#8C2F2F] leading-relaxed" data-testid="applications-unread">
          The applications could not be read: {state.reason}. That is not the same as there being none. Nothing has been lost; press Read again.
        </p>
      ) : (
        <>
          <p className="text-[0.875rem] text-[#1A1815] leading-relaxed mb-2" data-testid="applications-statement">
            {board.statement}
          </p>
          {state.talkUnread && (
            <p role="alert" className="text-[0.8125rem] text-[#8C2F2F] mb-2">
              Whether an applicant has written could not be read just now. Press Read again.
            </p>
          )}
          <TheWay />
          <WhatIsKept />
          {canBringIn && <PastApplications instanceId={instanceId} rentals={rentals} here={state.applications.filter((a) => a.imported_from)} onDone={read} />}
          {said && (
            <p role="status" className="text-[0.8125rem] text-[#2F5D50] mb-2" data-testid="applications-said">
              {said}
            </p>
          )}
          <WaitingList applications={state.applications} rentals={rentals} busy={busy} onPaid={paid} onPatch={patchOne} />
          {error && !open && (
            <p role="alert" className="text-[0.8125rem] text-[#8C2F2F] mb-2">
              {error}
            </p>
          )}
          <ul className="space-y-2">{board.rows.filter((a) => !a.done).map(one)}</ul>
          <EveryHomesPeople rentals={rentals} tenancies={tenancies} applications={state.applications} />
          {board.done > 0 && (
            <details className="mt-3" data-testid="past-applications">
              <summary className="cursor-pointer min-h-[44px] flex items-center text-sm text-[#1A1815]">Past applications ({board.done})</summary>
              <input
                type="search"
                value={look}
                onChange={(e) => setLook(e.target.value)}
                placeholder="Name, phone or address"
                aria-label="Look through past applications"
                className="w-full border border-[#E8E4DC] bg-white text-[#1A1815] px-2 py-2 min-h-[44px] text-sm mb-2"
              />
              <ul className="space-y-2">{pastRows.map(one)}</ul>
              {pastRows.length === 0 && <p className="text-sm text-[#5A5751]">Nobody by that.</p>}
            </details>
          )}
        </>
      )}
    </section>
    </>
  );
}
