// =============================================================================
// ArrivalsBell — the number in the header, in the bottom bar, and the list
// behind it (DR-0728, DR-0741)
// =============================================================================
// Darrell 2026-10-01: "Why don't the PoeTech App have those types of
// notifications and the number of them if I haven't checked them yet?" The
// launcher badge is the on-the-icon half; this is the in-the-app half. It shows
// the same combined number the icon shows (lib/arrivals-watch.js publishes
// both from one count) and, tapped, lists every arrival newest first; each row
// opens the screen it lives on, in the door the person is already in.
//
// TWO PLACES, ONE LIST (DR-0741). Darrell 2026-10-01, his icon reading 3 and
// the app open on Messages: "Notifications 3... don't see anything... also
// didn't open to wherever they are... why?" and "I like the indicators
// though... just want them to be clear and show what's what". The header
// instance (variant "header") lives in the header cluster beside Help, and
// the header block is NOT rendered while the header is collapsed, which is
// how a phone usually sits. So the bottom bar (components/ChromeDock.jsx)
// mounts a second instance (variant "dock") that shows "N new" and what the
// N is made of ("2 messages · 1 lesson"), and is there whatever the header
// is doing. On a fresh launch with something new, the dock instance opens the
// list once by itself, so the app lands where the arrivals are.
//
// LOOKED AT MEANS GONE (DR-2378). Darrell 2026-12-25, his bell at 65: "Notifications
// dont leave after reviewing them" / "After clicking on the notifications it keeps
// them at 65". A tapped row leaves; closing the list clears what it listed; both are
// kept under "Already looked at". People waiting come before everything else ("Even
// buried the tenants notifications"), and no kind lists more than its newest three
// until asked.
// Self-contained (its own event listener, its own Modal) so the frozen shell
// mounts it with one line.
import React, { useEffect, useState, useMemo, useRef } from 'react';
import WhatRings from './WhatRings.jsx';
import Modal from './Modal.jsx';
import UiIcon from './UiIcon.jsx';
import { ARRIVALS_EVENT, arrivalLanding, noteArrivalOpened, markItemsSeen, isPeople } from '../lib/arrivals.js';
import { DOCK_BTN, DOCK_ICON, DOCK_LABEL } from '../lib/chrome-dock.js';
import { useIntakeHeld } from '../lib/intake-guard.js';

const SERIF = { fontFamily: '"Fraunces", serif' };
const MONO = { fontFamily: '"JetBrains Mono", monospace' };

const BTN = 'inline-flex items-center gap-1 min-h-[36px] px-2 border border-[#1A1815] text-[#1A1815] '
  + 'text-[0.625rem] uppercase tracking-wider font-semibold whitespace-nowrap hover:bg-[#1A1815] hover:text-white '
  + 'focus:outline focus:outline-2 focus:outline-[#B85838]';

export const KIND_WORDS = Object.freeze({
  message: 'Message',
  'lesson-ready': 'Lesson',
  'lesson-review': 'Lesson',
  'lesson-published': 'Lesson',
  'review-queue': 'To review',
  feedback: 'Feedback',
  'lesson-new': 'New lesson',
  'service-new': 'New service',
  'job-new': 'Work order',
  'application-new': 'Rental application',
  'tenant-form-new': 'Tenant form',
  'tenant-wrote': 'Tenant message',
  'grace-help': 'Request for help',
  'church-new': 'New at church',
  'shop-new': 'From a customer',
  'claim-new': 'Invite opened',
  'church-word': 'From the church',
});

/** The plural of each kind's word, for the breakdown. */
const KIND_PLURAL = Object.freeze({
  Message: 'messages',
  Lesson: 'lessons',
  'To review': 'to review',
  Feedback: 'feedback',
  'New lesson': 'new lessons',
  'New service': 'new services',
  'Work order': 'work orders',
  'Request for help': 'requests for help',
  'New at church': 'new at church',
  'From a customer': 'from customers',
  'Invite opened': 'invites opened',
});

/** Once per app launch the dock instance opens the list on its own (DR-0741). */
export const LAUNCH_OPENED_KEY = 'poetech:arrivals-opened-on-launch';

/** The bell's accessible name says the number and what the tap does. */
export function bellLabel(count) {
  const n = Number(count) || 0;
  if (n === 0) return 'Arrivals: nothing new. Open the list';
  return `${n} new arrival${n === 1 ? '' : 's'}. Open the list`;
}

/**
 * What the number is made of, counted from the list itself and said in the
 * list's own words, most first: "2 messages · 1 lesson". A message row may
 * carry a count of unread messages in its thread; that count is what the
 * icon counts, so it is what this says. '' when nothing is new.
 */
export function breakdownText(items) {
  const per = new Map();
  for (const it of Array.isArray(items) ? items : []) {
    if (!it) continue;
    const word = KIND_WORDS[it.kind] || 'New';
    const n = it.kind === 'message' ? Math.max(1, Number(it.count) || 1) : 1;
    per.set(word, (per.get(word) || 0) + n);
  }
  return [...per.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([word, n]) => `${n} ${n === 1 ? word.toLowerCase() : (KIND_PLURAL[word] || `${word.toLowerCase()}s`)}`)
    .join(' · ');
}

/** How many these are; a message row counts its unread messages. */
export const madeOf = (items) => items.reduce((n, it) => n + (it.kind === 'message' ? Math.max(1, Number(it.count) || 1) : 1), 0);

/** The dock button's accessible name: the number and what it is made of. */
export function dockLabel(count, items) {
  const n = Number(count) || 0;
  const made = breakdownText(items);
  return `${n} new${made ? `: ${made}` : ''}. Open the list`;
}

function when(at) {
  const t = Date.parse(at || '');
  return Number.isFinite(t) ? new Date(t).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '';
}

/** How many of one kind are listed before the rest are asked for. */
export const FEW = 3;

/** The list in the order it is read: people first, then each kind newest first. */
export function arrivalGroups(items) {
  const list = Array.isArray(items) ? items : [];
  const by = new Map();
  for (const it of list.filter((x) => !isPeople(x))) {
    const word = KIND_WORDS[it.kind] || 'New';
    by.set(word, [...(by.get(word) || []), it]);
  }
  return [{ key: 'people', rows: list.filter(isPeople) }, ...[...by].map(([key, rows]) => ({ key, rows }))].filter((g) => g.rows.length);
}

function launchOpened(win) {
  try { return win.sessionStorage.getItem(LAUNCH_OPENED_KEY) === '1'; } catch { return true; }
}
function rememberLaunchOpened(win) {
  try { win.sessionStorage.setItem(LAUNCH_OPENED_KEY, '1'); } catch { /* without storage the list simply does not open itself */ }
}

export default function ArrivalsBell({ win = typeof window !== 'undefined' ? window : undefined, variant = 'header' }) {
  const [snap, setSnap] = useState(() => (win && win.__ptArrivals) || { count: 0, items: [], all: [] });
  const [open, setOpen] = useState(false);
  const dock = variant === 'dock';

  useEffect(() => {
    if (!win || typeof win.addEventListener !== 'function') return undefined;
    const onArrivals = (e) => { if (e && e.detail) setSnap(e.detail); };
    win.addEventListener(ARRIVALS_EVENT, onArrivals);
    return () => win.removeEventListener(ARRIVALS_EVENT, onArrivals);
  }, [win]);

  const count = Number(snap.count) || 0;
  const fresh = useMemo(() => (Array.isArray(snap.items) ? snap.items : []), [snap.items]);
  // ONE LOOK CLEARS THEM (Darrell 2026-12-25: "Why would anyone ever click each individual
  // one if there's 5 at the same time?"). Opening the list marks all of it looked at, so the
  // number goes at once; what was new stays in view until the list is closed, and after that
  // it is under Already looked at, to go back to.
  const [thisLook, setThisLook] = useState([]);
  const items = open ? [...fresh, ...thisLook.filter((x) => !fresh.some((f) => f.id === x.id))].sort((a, b) => String(b.at || '').localeCompare(String(a.at || ''))) : fresh;
  const waiting = (Array.isArray(snap.waiting) ? snap.waiting : []).filter((w) => !items.some((x) => x.id === w.id));
  const looked = (Array.isArray(snap.looked) ? snap.looked : []).filter((w) => !items.some((x) => x.id === w.id));
  const quiet = Array.isArray(snap.quiet) ? snap.quiet : [];
  const [whole, setWhole] = useState({});
  const quietRead = useRef(false); // the quiet ones are looked at when their own fold was opened
  const close = () => {
    setOpen(false);
    setWhole({});
    setThisLook([]);
    if (quietRead.current) markItemsSeen(quiet, win);
    quietRead.current = false;
  };
  useEffect(() => {
    if (!open || !fresh.length) return;
    setThisLook((was) => [...fresh, ...was.filter((x) => !fresh.some((f) => f.id === x.id))]);
    markItemsSeen(fresh, win);
  }, [open, fresh, win]);

  // LANDS WHERE THEY ARE (DR-0741): the first time this launch learns that
  // something is new, the dock instance opens the list, once. The header
  // instance never does, so two instances never open two lists.
  // NOTHING INTERRUPTS WORDS COMING IN (DR-0748): not while the person is
  // recording, speaking or typing; the list opens once they are free.
  const held = useIntakeHeld();
  useEffect(() => {
    if (!dock || !win || count === 0 || snap.quietDay || held || launchOpened(win)) return;
    rememberLaunchOpened(win);
    setOpen(true);
  }, [dock, win, count, held, snap.quietDay]);

  const openItem = (item) => {
    setOpen(false);
    if (!win) return;
    markItemsSeen([item], win); // before the page can leave
    if (item.kind === 'feedback') {
      // Replies live in the Feedback sheet the footer button opens; press it.
      try { win.document.querySelector('[aria-label="Open feedback"]')?.click(); } catch { /* no button on this face */ }
      return;
    }
    // A new service is seen when it is TAPPED, not when Church opens (Church
    // is the church door's first screen). The bell still marks nothing: it
    // leaves a note of which item was opened, and the watcher marks that one.
    noteArrivalOpened(item, win.sessionStorage);
    const url = arrivalLanding({ pathname: win.location?.pathname, search: win.location?.search, item });
    if (!url) return;
    try { win.location.assign(url); } catch { win.location.href = url; }
  };

  const made = breakdownText(items);
  const row = (it) => (
    <li key={it.id}>
      <button
        type="button"
        onClick={() => openItem(it)}
        data-testid="arrivals-row"
        data-kind={it.kind}
        className="w-full text-left p-2.5 border border-[#E8E4DC] hover:border-[#B85838] hover:bg-[#FAF8F4] min-h-[44px] focus:outline focus:outline-2 focus:outline-[#B85838]"
      >
        <span className="block text-[0.625rem] uppercase tracking-wider text-[#5A5751]" style={MONO}>
          {KIND_WORDS[it.kind] || 'New'}{it.at ? ` · ${when(it.at)}` : ''}
        </span>
        <span className="block text-sm font-semibold text-[#1A1815]" style={SERIF}>{it.title}</span>
        {it.asked && <span className="block text-xs text-[#1A1815] mt-0.5 break-words" style={SERIF}>You asked: {it.asked.length > 120 ? `${it.asked.slice(0, 120)}…` : it.asked}</span>}
        {it.detail && <span className="block text-xs text-[#5A5751] mt-0.5" style={SERIF}>{it.detail}</span>}
        <span className="block text-[0.625rem] uppercase tracking-wider text-[#B85838] mt-1">
          {it.kind === 'feedback' ? 'Open Feedback' : 'Open'}
        </span>
      </button>
    </li>
  );
  const head = 'text-sm font-semibold text-[#1A1815] mt-4';
  const list = (
    <Modal open={open} onClose={close} label="Arrivals">
      <div className="text-[0.625rem] uppercase tracking-[0.25em] text-[#B85838] font-semibold mb-1 pr-8">Arrivals</div>
      <h2 className="text-xl text-[#1A1815] leading-tight pr-6" style={{ ...SERIF, fontWeight: 600 }} data-testid="arrivals-heading">
        {items.length === 0 ? 'Nothing new' : `${madeOf(items)} new`}
      </h2>
      {made && <p className="text-sm text-[#1A1815] mt-0.5" style={SERIF} data-testid="arrivals-breakdown">{made}</p>}
      {Number(snap.rentals) > 0 && (
        <button
          type="button" data-testid="arrivals-rentals"
          onClick={() => { close(); win.location.assign('/properties/app/?p=applications'); }}
          className="mt-3 w-full text-left p-3 min-h-[44px] bg-[#CC1F1F] text-white text-base font-semibold focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
        >
          Poe Properties has {snap.rentals} waiting for you. Open it there.
          <span className="block text-sm font-normal">Only the people who run it see this line.</span>
        </button>
      )}
      {items.length === 0 && !waiting.length && !Number(snap.rentals) && (
        <p className="text-sm text-[#1A1815] mt-3" style={SERIF} data-testid="arrivals-empty">You are caught up.</p>
      )}
      {waiting.length > 0 && (
        <section data-testid="arrivals-waiting">
          <h3 className={head}>Still waiting on your answer</h3>
          <ul className="mt-2 space-y-2">{waiting.map(row)}</ul>
        </section>
      )}
      <div data-testid="arrivals-list">
        {arrivalGroups(items).map((g) => {
          const all = g.key === 'people' || whole[g.key] || g.rows.length <= FEW + 1;
          return (
            <section key={g.key}>
              <h3 className={head}>{g.key === 'people' ? 'People' : breakdownText(g.rows)}</h3>
              <ul className="mt-2 space-y-2">{(all ? g.rows : g.rows.slice(0, FEW)).map(row)}</ul>
              {!all && (
                <button type="button" onClick={() => setWhole({ ...whole, [g.key]: true })} data-testid="arrivals-rest" className={`${BTN} mt-2 min-h-[44px]`}>
                  Show the other {g.rows.length - FEW}
                </button>
              )}
            </section>
          );
        })}
      </div>
      {quiet.length > 0 && (
        <details className="mt-4" data-testid="arrivals-quiet" onToggle={(e) => { if (e.currentTarget.open) quietRead.current = true; }}>
          <summary className="min-h-[44px] flex items-center cursor-pointer text-sm text-[#5A5751]">New, and kept quiet ({quiet.length}): {breakdownText(quiet)}</summary>
          <ul className="mt-2 space-y-2">{quiet.slice(0, 30).map(row)}</ul>
        </details>
      )}
      {looked.length > 0 && (
        <details className="mt-4" data-testid="arrivals-looked" open={items.length === 0}>
          <summary className="min-h-[44px] flex items-center cursor-pointer text-sm text-[#5A5751]">Already looked at ({looked.length})</summary>
          <ul className="mt-2 space-y-2">{looked.slice(0, 30).map(row)}</ul>
        </details>
      )}
      {snap.uid && <WhatRings choice={snap.choice} win={win} />}
      {items.length + looked.length > 0 && (
        <button type="button" onClick={close} data-testid="arrivals-done" className={`${BTN} mt-4 w-full justify-center min-h-[44px] focus:outline focus:outline-2 focus:outline-[#B85838]`}>Close</button>
      )}
    </Modal>
  );

  if (dock) {
    // In the bar while something is new, and after a look for as long as there is something to go
    // back to: a square button like its neighbours, the number in its ring only when it is new.
    if (count === 0 && !looked.length && !quiet.length && !open) return list;
    const shown = count > 99 ? '99+' : String(count);
    return (
      <>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={count ? dockLabel(count, items) : 'What you already looked at. Open the list'}
          aria-haspopup="dialog"
          aria-expanded={open}
          title={count ? (made ? `${count} new: ${made}` : `${count} new`) : 'Already looked at'}
          data-testid="dock-arrivals"
          data-count={count}
          className={`${DOCK_BTN} focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]`}
        >
          <span aria-hidden="true" className={`relative ${DOCK_ICON}`}>
            <UiIcon name="bell" />
            {count > 0 && (
            <span data-testid="dock-arrivals-count" className="absolute -top-1.5 -right-2.5 min-w-[1.125rem] text-center rounded-full bg-[#B85838] text-white px-1 text-[0.625rem] leading-[1.125rem] font-semibold" style={MONO}>
              {shown}
            </span>
            )}
          </span>
          <span className={DOCK_LABEL}>{count > 0 ? `${shown} new` : 'Alerts'}</span>
        </button>
        {list}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={bellLabel(count)}
        aria-haspopup="dialog"
        aria-expanded={open}
        title={made ? `Arrivals: ${made}` : 'Arrivals'}
        data-testid="arrivals-bell"
        className={BTN}
      >
        <UiIcon name="bell" className="text-base" />
        {count > 0 && (
          <span data-testid="arrivals-count" className="min-w-[1.25rem] text-center rounded-full bg-[#B85838] text-white px-1 leading-5" style={MONO}>
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>
      {list}
    </>
  );
}
