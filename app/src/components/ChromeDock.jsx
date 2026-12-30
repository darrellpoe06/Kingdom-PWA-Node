// =============================================================================
// ChromeDock — the app's bottom bar; nothing floats over the Word (DR-0716)
// =============================================================================
// Darrell 2026-09-30, a screenshot of the L202 lesson reader on his Galaxy
// Fold 7 (open, ~900 CSS px, dark, A44), with five things floating over the
// lesson words: "Put the feedback and other floating options on the task bars
// somewhere they make sense... they can still do what they do however it will
// make the reader better and less blocked... make sense?" And, minutes later:
// "Like the text size etc..."
//
// So they live here, in one full-width bar pinned to the bottom of the screen,
// each a square bordered button with a short word under its icon, the same
// family as the A / A+ / A++ / A+++ / A44 chips:
//
//   left   Feedback · Give (Church only) · network status · Top
//          (below 640px these fold into one "More" button, so a 360px phone
//          keeps the read-aloud controls on one line beside it)
//   right  the read-aloud controls: TTSControl portals its speaker button,
//          its mini-bar or its reading pill into the slot this bar registers
//          (lib/chrome-dock.js). The open panel is still a panel above the bar.
//
// Every control keeps doing exactly what it did: Feedback calls the same
// onFeedback, Give opens the same ChurchGivePanel, the dot is the same
// NetworkStatus, Top is the same scroll, the reader is the same reader.
//
// It is a BAR, not a floater: a solid background, full width, and a spacer
// of the same height at the end of the page, so the last line of a lesson
// scrolls up above it rather than living under it. At Largest and Big Print
// the text-size row is itself a fixed bottom bar (index.css .ts-escape-hatch),
// so this bar stands on top of it (--ts-hatch-h) and the two read as one.
// Its height goes out as --chrome-dock-h so the reader's panel and the app's
// passing prompts stand above it too.
//
// The bar is laid out in px and is NOT a .ts-chrome-region (the reader's own
// controls carry their own cap; a zoomed bar around them would shrink them
// twice). Each BUTTON is its own chrome region, in rem, like the text-size
// chips, so the bar is the same 48px at Normal and at A44.
// =============================================================================
import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import NetworkStatus from './NetworkStatus.jsx';
import ArrivalsBell from './ArrivalsBell.jsx';
import { ChurchGiveDockButton } from './ChurchGiving.jsx';
import UiIcon from './UiIcon.jsx';
import HeldChanges from './HeldChanges.jsx';
import { useUpdateReady, loadUpdateNow, UPDATE_READY_WORDS } from '../lib/update-while-reading.js';
import { useTextSize } from '../lib/text-size.js';
import { useComfortCollapsed, useInReader } from '../lib/comfort-bar.js';
import { useDeviceClass } from '../lib/use-device-class.js';
import { BOTTOM_NAV, NAV_ICONS, NAV_WORDS } from '../lib/nav-items.jsx';
import { CHURCH_BOTTOM_NAV, CHURCH_TAB_ICONS, churchTabGroups } from '../lib/church-tabs.jsx';
import { requestChurchHomeSection, requestChurchHomeTop, readChurchHomeSection, subscribeCurrentChurchHomeSection } from '../lib/church-home-section.js';
import { MONEY_BOTTOM_NAV, moneyMoreSections, sectionFor } from '../lib/money-nav.js';
import { pageBy, showsPageChips } from '../lib/tv-paging.js';
import { motionBehavior } from '../lib/gentle-motion.js';
import {
  DOCK_BTN,
  DOCK_BTN_ON,
  DOCK_HEIGHT_PX,
  DOCK_ICON,
  DOCK_LABEL,
  scrollPageToTop,
  setDockSlot,
  markDockMounted,
  useScrolledDeep,
  usePhoneWidth,
  useMoneyPhoneWidth,
  useReaderLive,
} from '../lib/chrome-dock.js';

export function DockLabel({ children }) {
  return <span className={DOCK_LABEL}>{children}</span>;
}

export default function ChromeDock({ onFeedback, feedbackOpen = false, church = null, showGive = false, nav = null }) {
  const updateReady = useUpdateReady();
  useEffect(() => markDockMounted(), []);
  const [moreOpen, setMoreOpen] = useState(false);
  const [netHealthy, setNetHealthy] = useState(true);
  const deep = useScrolledDeep();
  const barRef = useRef(null);
  const moreRef = useRef(null);

  // The reader's slot: TTSControl portals into it while it is mounted. The
  // slot is PUBLISHED from an effect keyed on the element, not from the ref
  // callback: under React.StrictMode (main.jsx) the development tree runs
  // every effect's cleanup and then the effect again, and a ref callback is
  // not re-run with it, so a ref-time publish was wiped by the cleanup and the
  // reader floated over the page in development while docking in production
  // (measured 2026-11-17 on the church door at 390px: the slot in the DOM
  // with 0 children, the pill and the speaker fixed at the corner).
  const [slotEl, setSlotEl] = useState(null);
  const slotRef = useCallback((el) => setSlotEl(el || null), []);
  useEffect(() => {
    setDockSlot(slotEl);
    return () => setDockSlot(null);
  }, [slotEl]);

  // Publish the bar's real height so the reader's panel and the app's passing
  // prompts stand above it (index.css), and clear it when the bar leaves.
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const doc = document.documentElement;
    const el = barRef.current;
    const publish = () => {
      const h = el ? Math.round(el.getBoundingClientRect().height) : 0;
      doc.style.setProperty('--chrome-dock-h', `${h || DOCK_HEIGHT_PX}px`);
    };
    publish();
    let ro = null;
    if (el && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(publish);
      ro.observe(el);
    }
    return () => {
      if (ro) ro.disconnect();
      doc.style.setProperty('--chrome-dock-h', '0px');
    };
  }, []);

  // The More menu closes on a tap outside it and on Escape.
  useEffect(() => {
    if (!moreOpen || typeof document === 'undefined') return undefined;
    const onDown = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) setMoreOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [moreOpen]);

  const onHealthChange = useCallback((h) => setNetHealthy(!!h), []);
  const toTop = () => {
    setMoreOpen(false);
    scrollPageToTop();
  };
  // A TV PAGES BY CLICKING (2026-10-07; Darrell on the Firestick: "Can't
  // scroll lists of lessons on Firestick... how can we choose from the whole
  // list?"). Silk's pointer scrolls only at the screen edge and never an inner
  // box; index.css flattens the boxes on a TV and these two chips walk the
  // page most of a screen per click. lib/tv-paging.js.
  const deviceClass = useDeviceClass();
  const pageChips = showsPageChips(deviceClass);
  const pageUp = () => {
    setMoreOpen(false);
    pageBy('up', { behavior: motionBehavior() });
  };
  const pageDown = () => {
    setMoreOpen(false);
    pageBy('down', { behavior: motionBehavior() });
  };
  const FOCUS = 'focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';

  // THE READER'S ONE SLIM ROW (Darrell 2026-10-01, the Fold folded, L202 at
  // A+++: "Bottom tab is too much!!!!! We needed less room undermining the
  // reader...."). Inside a lesson the header's big-text bottom block starts
  // folded (lib/comfort-bar.js) and this bar is the only bottom chrome:
  // Controls (opens the folded block, at Largest / Big Print where it is the
  // bottom block), A- / A+, Feedback and Give inline, More for the rest, and
  // the reader on the right.
  const inReader = useInReader();
  // ONE ROW WHILE THE WORD PLAYS, TOO (DR-0744; Darrell 2026-10-01, L206 on
  // his phone, the mini-bar on one line and Controls / A- / A+ / Feedback /
  // Give / More on a second: "the controls can't be further condensed to fit
  // one level together instead of two at the bottom?"). Twelve 44px buttons
  // do not fit a phone's width on one line, so while the reader's mini-bar
  // or pill is in the bar on a phone, the comfort buttons ride inside More
  // (one tap away, nothing removed) and the row is: More, then the reader.
  // Wider than a phone, everything stays inline as before.
  const phone = usePhoneWidth();
  const readerLive = useReaderLive(slotEl);
  const oneRow = inReader && phone && readerLive;
  // THE FIVE-TAB BAR ON A PHONE, OUTSIDE THE READER (DR-1046, Phase 2).
  // Christina 2026-10-15: "On mobile, use a clean bottom navigation system
  // with access to all additional features through a More menu." The shell
  // hands the bar `nav` ({ groups, view, homeView, onNavigate }); on a phone
  // and off a lesson, the bar's left group is Home · Big Picture · Books ·
  // Messages and More holds every other section, grouped as the sidebar
  // groups them, above the buttons More always held (Feedback, Give, status,
  // Top). Inside a lesson NOTHING here changes: the one-row reader bar is
  // measured law (DR-0716 / DR-0744). Wider than a phone the tab strip or the
  // sidebar is the nav and the bar stays what it was.
  // INSIDE MONEY the four tabs are Money's own (Christina 2026-10-28: "Use a
  // simplified bottom navigation system ... Overview, Transactions, Budget,
  // Goals, More") — the app's ONE bar (DR-0716), never a second bar. More then
  // leads with the rest of Money, above every other section as before.
  // Money rides the bar at EVERY width below the laptop rail (MONEY_PHONE_QUERY,
  // 1024px): her Samsung's 640–1023px screen got the sideways strip instead.
  // Outside Money the bar's tabs keep the 640px phone rule exactly as before.
  const underLg = useMoneyPhoneWidth();
  const moneyMode = !!nav && !!nav.money && underLg && !inReader;
  const tabsMode = (!!nav && phone && !inReader) || moneyMode;
  const moneyNav = moneyMode ? nav.money : null;
  const moneySection = moneyNav ? (sectionFor(moneyNav.booksView) || { id: 'overview' }).id : null;
  // THE BAR ONLY OFFERS WHAT THIS DOOR ALLOWS (Darrell 2026-11-11, a Love
  // Corner screenshot: "Maybe those bottom controls are only available inside
  // PoeTech... that's the add initially or also?"). It was an ADD: BOTTOM_NAV
  // arrived with DR-1046 Phase 2 as a FIXED list, while the church-only rule
  // (DR-0640) lives in navItems — which filters the church door down to the
  // `church` tab alone. The static list bypassed that filter, so a phone on
  // the Love Corner offered Home, Big Picture, Money and Messages: four
  // PoeTech surfaces inside a church app.
  //
  // Derived, not a second list (DR-0677): the dock keeps only the tabs whose
  // view the shell's own nav already permits. Inside PoeTech every one is
  // permitted and the bar is unchanged; on a church-only door none is, and the
  // bar carries no platform section at all.
  const allowedViews = new Set((nav && Array.isArray(nav.groups) ? nav.groups : []).flatMap((g) => (Array.isArray(g.items) ? g.items.map(([id]) => id) : [])));
  const bottomTabs = allowedViews.size ? BOTTOM_NAV.filter((t) => allowedViews.has(t.view)) : BOTTOM_NAV;
  // THE CHURCH DOOR GETS THE CHURCH'S OWN BAR (the 2026-11-12 redesign, brief
  // §10: "a clean mobile bottom navigation bar"). The same rule as above,
  // applied the other way: when the door permits ONLY the church, the bar
  // carries Home · Watch · Word from lib/church-tabs.jsx (with Give and More
  // already here), and More lists every Church sub-tab the shell gated for
  // this reader (nav.churchTabs — the SAME list the strip draws, DR-0677),
  // grouped. Inside PoeTech nothing changes: the platform tabs stay.
  const churchOnly = allowedViews.size === 1 && allowedViews.has('church') && Array.isArray(nav && nav.churchTabs);
  const churchTabs = churchOnly ? CHURCH_BOTTOM_NAV : [];
  const churchGroups = churchOnly ? churchTabGroups(nav.churchTabs) : [];
  // The home's open section: the shell's (when it passes one) or what the home publishes (DR-1484).
  const liveSection = useSyncExternalStore(subscribeCurrentChurchHomeSection, readChurchHomeSection, () => null);
  const homeSection = (nav && nav.churchHomeSection) || liveSection;
  // Home lights only while no other bar tab claims the home's open section (Watch → worship, Events → times).
  const claimedSection = (sec) => !!sec && CHURCH_BOTTOM_NAV.some((x) => x.section === sec);
  const churchTabActive = (t) =>
    nav && nav.view === 'church' && nav.churchView === t.churchView && (t.section ? homeSection === t.section : !claimedSection(homeSection));
  const goChurchTab = (t) => {
    setMoreOpen(false);
    if (t.section) requestChurchHomeSection(t.section);
    if (nav && nav.onNavigate) nav.onNavigate('church', null, t.churchView);
    // Home is the door's starting place: no section asked for, the top of the page (DR-1579).
    if (t.key === 'church-home') {
      requestChurchHomeTop();
      scrollPageToTop();
    }
  };
  const tabActive = (t) =>
    nav && nav.view === t.view && (!t.home || (nav.homeView || 'current') === t.home) && (!t.churchView || nav.churchView === t.churchView);
  const goTab = (t) => {
    setMoreOpen(false);
    if (nav && nav.onNavigate) {
      if (t.churchView) nav.onNavigate(t.view, t.home, t.churchView);
      else nav.onNavigate(t.view, t.home);
    }
  };
  const goSection = (id) => {
    setMoreOpen(false);
    if (nav && nav.onNavigate) nav.onNavigate(id, null);
  };
  const goQuick = (q) => {
    setMoreOpen(false);
    if (nav && nav.onNavigate) nav.onNavigate(q.view, null, q.churchView);
  };
  const [comfortCollapsed, setComfortCollapsed] = useComfortCollapsed();
  const [size, setSize, steps] = useTextSize();
  const sizeAt = Math.max(
    0,
    steps.findIndex((st) => st.key === size)
  );
  const sizeNow = steps[sizeAt] || steps[0];
  const stepSize = (d) => {
    const j = Math.min(steps.length - 1, Math.max(0, sizeAt + d));
    setSize(steps[j].key);
  };

  const feedbackBtn = (
    <button
      type="button"
      onClick={() => {
        setMoreOpen(false);
        if (onFeedback) onFeedback();
      }}
      aria-label="Open feedback"
      aria-pressed={feedbackOpen || undefined}
      title="Tell us what's working / not working / missing"
      data-testid="dock-feedback"
      className={`${DOCK_BTN} ${FOCUS}`}
    >
      <span aria-hidden="true" className={`poe-dock-accent text-[#B85838] ${DOCK_ICON}`}>
        <UiIcon name="chat" />
      </span>
      <DockLabel>Feedback</DockLabel>
    </button>
  );
  // On the church door Give is a bar tab (CHURCH_BOTTOM_NAV); elsewhere it rides beside Feedback as before.
  const giveBtn = showGive && !churchOnly ? <ChurchGiveDockButton church={church} /> : null;

  // A- / A+ IN THE BAR, NOT ONLY IN A LESSON (DR-2567; Darrell 2026-12-30, the
  // Order of Service on his Fold: "I don't want to have to open something to do
  // it... where we can just push it right there at the bottom"). One pair, in
  // the left corner of every screen this bar is on; in a lesson it stays where
  // it was, in the comfort row. The header's Aa and Personalize keep theirs.
  const sizeButtons = (
    <>
      <button
        type="button"
        data-testid="dock-text-smaller"
        onClick={() => stepSize(-1)}
        disabled={sizeAt === 0}
        aria-label={sizeAt === 0 ? 'Smaller text (already the smallest)' : `Smaller text size (now ${sizeNow.name})`}
        title="Smaller text"
        className={`${DOCK_BTN} ${FOCUS} disabled:opacity-50`}
      >
        <span aria-hidden="true" className="text-[0.875rem] leading-none">
          A−
        </span>
      </button>
      <button
        type="button"
        data-testid="dock-text-bigger"
        onClick={() => stepSize(1)}
        disabled={sizeAt === steps.length - 1}
        aria-label={sizeAt === steps.length - 1 ? 'Bigger text (already the biggest)' : `Bigger text size (now ${sizeNow.name})`}
        title="Bigger text"
        className={`${DOCK_BTN} ${FOCUS} disabled:opacity-50`}
      >
        <span aria-hidden="true" className="text-[1.125rem] leading-none">
          A+
        </span>
      </button>
    </>
  );

  // The reader's comfort buttons: inline on the slim row, or inside More
  // while the Word plays on a phone (oneRow). One set of buttons either way.
  const comfortButtons = (
    <>
      {/* Controls: open / fold the big-text block (account, Subscribe,
          help, all sizes, voice, colors). Shown only where that block
          is the bottom block (Largest, Big Print; index.css). */}
      <button
        type="button"
        data-testid="dock-controls"
        onClick={() => {
          setMoreOpen(false);
          setComfortCollapsed(!comfortCollapsed);
        }}
        aria-expanded={!comfortCollapsed}
        aria-label={comfortCollapsed ? 'Controls: show account, subscribe, help, every text size, voice and colors' : 'Controls: fold them away again'}
        title={comfortCollapsed ? 'Show the controls' : 'Fold the controls'}
        className={`dock-controls ${comfortCollapsed ? DOCK_BTN : DOCK_BTN_ON} ${FOCUS}`}
      >
        <span aria-hidden="true" className={DOCK_ICON}>
          {comfortCollapsed ? '▴' : '▾'}
        </span>
        <DockLabel>Controls</DockLabel>
      </button>
      {sizeButtons}
      {feedbackBtn}
      {giveBtn}
    </>
  );
  const moreLabel = oneRow
    ? `More: Controls, text size, Feedback, Give, network status${netHealthy ? '' : ' (a connection check is failing)'}, back to top`
    : tabsMode
      ? `More: every other section, Feedback, Give, network status${netHealthy ? '' : ' (a connection check is failing)'}, back to top`
      : `More: Feedback, Give, network status${netHealthy ? '' : ' (a connection check is failing)'}, back to top`;

  return (
    <>
      {/* The page's own room for the bar: the last line scrolls above it. */}
      <div aria-hidden="true" data-testid="chrome-dock-spacer" className="print:hidden" style={{ height: `${DOCK_HEIGHT_PX}px` }} />
      <div
        ref={barRef}
        data-testid="chrome-dock"
        data-in-reader={inReader ? 'true' : 'false'}
        data-one-row={oneRow ? 'true' : 'false'}
        data-money-mode={moneyMode ? 'true' : 'false'}
        data-read-skip
        data-reading-chrome
        data-read-no-expand
        role="toolbar"
        aria-label="App controls"
        className="chrome-dock fixed inset-x-0 z-[80] bg-[#FAF8F4] print:hidden"
        style={{ bottom: 'var(--ts-hatch-h, 0px)', boxShadow: '0 -1px 0 rgba(128, 128, 128, 0.6)', paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="chrome-dock-row flex flex-wrap items-center gap-[3px] px-[4px]" style={{ minHeight: `${DOCK_HEIGHT_PX}px` }}>
          {!inReader && (
            <div className="dock-size-corner flex items-center gap-[3px] shrink-0" data-testid="dock-size" role="group" aria-label="Text size">
              {sizeButtons}
            </div>
          )}
          {/* WHAT ARRIVED, where it can always be seen (DR-0741). The header's
              bell leaves with the collapsed header; this one stays: "N new",
              what the N is made of in its name, the same list behind it, and
              it opens that list itself once per launch when something is new.
              Drawn only while N > 0, so the bar keeps its room otherwise. */}
          {/* On the church door the header's bell never collapses (DR-1483), so the bar carries no second one. */}
          {!churchOnly && <ArrivalsBell variant="dock" />}
          {/* A NEWER VERSION IS WAITING ON THE READING — SAID HERE, IN THE BAR,
              NEVER OVER THE WORDS (Darrell 2026-11-24, of the DR-1503 line
              pinned across the lesson text: "Can't see the reading when a new
              update is available, find another way to give a notice without
              undermining the lessons live"). One bar button, drawn only while
              an update waits; its name carries the whole sentence; the tap is
              the same loadUpdateNow (stops the reading cleanly, then reloads). */}
          {updateReady && (
            <button
              type="button"
              onClick={() => loadUpdateNow()}
              aria-label={UPDATE_READY_WORDS}
              title={UPDATE_READY_WORDS}
              data-testid="dock-update-ready"
              className={`${DOCK_BTN_ON} min-h-[44px] ${FOCUS}`}
            >
              <span aria-hidden="true" className={DOCK_ICON}>
                ↻
              </span>
              <DockLabel>Update</DockLabel>
            </button>
          )}
          {/* Changes made with no signal, until they are sent (DR-2466). Drawn only while one waits. */}
          <HeldChanges />
          {inReader && !oneRow && (
            <div className="flex items-center gap-[3px] shrink-0" data-testid="dock-reader-row" role="group" aria-label="Reading comfort">
              {comfortButtons}
            </div>
          )}
          {tabsMode && (
            <div className="flex items-center gap-[3px] shrink-0" data-testid="dock-tabs" role="group" aria-label="Sections">
              {moneyNav
                ? MONEY_BOTTOM_NAV.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      data-testid={`dock-money-${t.key}`}
                      onClick={() => {
                        setMoreOpen(false);
                        moneyNav.setBooksView(t.sub);
                      }}
                      aria-current={moneySection === t.sub ? 'page' : undefined}
                      title={t.words}
                      className={`${moneySection === t.sub ? DOCK_BTN_ON : DOCK_BTN} ${FOCUS}`}
                    >
                      <span aria-hidden="true" className={DOCK_ICON}>
                        <UiIcon name={t.icon} />
                      </span>
                      <DockLabel>{t.words}</DockLabel>
                    </button>
                  ))
                : churchTabs.length
                  ? churchTabs.map((t) =>
                      t.give ? (
                        <ChurchGiveDockButton key={t.key} church={church} className="poe-dock-church" />
                      ) : (
                        <button
                          key={t.key}
                          type="button"
                          data-testid={`dock-tab-${t.key}`}
                          onClick={() => goChurchTab(t)}
                          aria-current={churchTabActive(t) ? 'page' : undefined}
                          title={t.words}
                          className={`${churchTabActive(t) ? DOCK_BTN_ON : DOCK_BTN} poe-dock-church ${FOCUS}`}
                        >
                          <span aria-hidden="true" className={DOCK_ICON}>
                            <UiIcon name={t.icon} />
                          </span>
                          <DockLabel>{t.words}</DockLabel>
                        </button>
                      )
                    )
                  : bottomTabs.map((t) => (
                      <button
                        key={t.key}
                        type="button"
                        data-testid={`dock-tab-${t.key}`}
                        onClick={() => goTab(t)}
                        aria-current={tabActive(t) ? 'page' : undefined}
                        title={t.words}
                        className={`${tabActive(t) ? DOCK_BTN_ON : DOCK_BTN} poe-dock-compact ${FOCUS}`}
                      >
                        <span aria-hidden="true" className={DOCK_ICON}>
                          <UiIcon name={t.icon} />
                        </span>
                        <DockLabel>{t.words}</DockLabel>
                      </button>
                    ))}
            </div>
          )}
          {(!churchOnly || oneRow) && (
            <div ref={moreRef} className="dock-more-wrap flex items-center gap-[3px] shrink-0">
              {/* Below 640px: ONE button holds the rest, so a 360px phone keeps
                the read-aloud mini-bar on the same line. A mark on it when the
                network status folded inside is not healthy. */}
              <button
                type="button"
                data-testid="dock-more"
                onClick={() => setMoreOpen((o) => !o)}
                aria-expanded={moreOpen}
                aria-haspopup="true"
                aria-label={moreLabel}
                title="More"
                className={`${moneyMode ? 'lg:hidden' : 'sm:hidden'} ${moreOpen ? DOCK_BTN_ON : DOCK_BTN} ${FOCUS}`}
              >
                <span aria-hidden="true" className={DOCK_ICON}>
                  ⋯
                </span>
                <DockLabel>More</DockLabel>
                {!netHealthy && (
                  <span
                    aria-hidden="true"
                    data-testid="dock-more-alert"
                    className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#C2410C] border border-white"
                  />
                )}
              </button>
              {/* ONE list, two shapes: a menu above More on a phone, the bar's
                own buttons from 640px up. One NetworkStatus instance either way,
                so the connection is probed once, not twice. In the reader,
                Feedback and Give ride the slim row instead; while the Word
                plays on a phone the whole slim row rides here (DR-0744), as a
                wrapped row of the same square buttons. */}
              <div
                data-testid="dock-items"
                role="group"
                aria-label={oneRow ? 'Controls, text size, feedback, giving and status' : 'Feedback, giving and status'}
                className={`${moreOpen ? 'flex' : 'hidden'} absolute bottom-full left-[4px] right-[4px] mb-[4px] poe-dock-menu flex-row flex-wrap items-center gap-[4px] p-[4px] bg-[#FAF8F4] border-2 border-[#1A1815] shadow-lg min-w-[144px] max-h-[70vh] overflow-y-auto ${moneyMode ? 'lg:static lg:flex lg:mb-0 lg:p-0 lg:border-0 lg:shadow-none lg:min-w-0 lg:bg-transparent' : 'sm:static sm:flex sm:mb-0 sm:p-0 sm:border-0 sm:shadow-none sm:min-w-0 sm:bg-transparent'}`}
              >
                {moneyNav && (
                  <div data-testid="dock-more-group-money" className="w-full flex flex-wrap items-center gap-[4px]">
                    <span className="w-full text-[0.5625rem] uppercase tracking-[0.18em] text-[#5A5751] px-[2px] pt-[2px]">Money</span>
                    {moneyMoreSections().map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        data-testid={`dock-more-money-${s.id}`}
                        onClick={() => {
                          setMoreOpen(false);
                          moneyNav.setBooksView(s.id);
                        }}
                        aria-current={moneySection === s.id ? 'page' : undefined}
                        title={s.label}
                        className={`${moneySection === s.id ? DOCK_BTN_ON : DOCK_BTN} ${FOCUS}`}
                      >
                        <span aria-hidden="true" className={DOCK_ICON}>
                          <UiIcon name={s.icon} />
                        </span>
                        <DockLabel>{s.label}</DockLabel>
                      </button>
                    ))}
                  </div>
                )}
                {tabsMode &&
                  churchGroups.map((g) => (
                    <div key={`church-${g.key}`} data-testid={`dock-more-church-${g.key}`} className="w-full flex flex-wrap items-center gap-[4px]">
                      <span className="w-full text-[0.5625rem] uppercase tracking-[0.18em] text-[#5A5751] px-[2px] pt-[2px]">{g.label}</span>
                      {g.items.map(([id, words]) => {
                        const on = nav.view === 'church' && nav.churchView === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            data-testid={`dock-more-church-tab-${id}`}
                            onClick={() => goChurchTab({ churchView: id, section: null })}
                            aria-current={on ? 'page' : undefined}
                            title={words}
                            className={`${on ? DOCK_BTN_ON : DOCK_BTN} ${FOCUS}`}
                          >
                            <span aria-hidden="true" className={DOCK_ICON}>
                              <UiIcon name={CHURCH_TAB_ICONS[id] || 'folder'} />
                            </span>
                            <DockLabel>{words}</DockLabel>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                {tabsMode &&
                  nav.groups &&
                  !churchOnly &&
                  nav.groups.map((g) => (
                    <div key={g.key} data-testid={`dock-more-group-${g.key}`} className="w-full flex flex-wrap items-center gap-[4px]">
                      {g.label && <span className="w-full text-[0.5625rem] uppercase tracking-[0.18em] text-[#5A5751] px-[2px] pt-[2px]">{g.label}</span>}
                      {g.items.map(([id]) => (
                        <button
                          key={id}
                          type="button"
                          data-testid={`dock-more-${id}`}
                          onClick={() => goSection(id)}
                          aria-current={nav.view === id ? 'page' : undefined}
                          title={NAV_WORDS[id] || id}
                          className={`${nav.view === id ? DOCK_BTN_ON : DOCK_BTN} ${FOCUS}`}
                        >
                          <span aria-hidden="true" className={DOCK_ICON}>
                            <UiIcon name={NAV_ICONS[id] || 'folder'} />
                          </span>
                          <DockLabel>{NAV_WORDS[id] || id}</DockLabel>
                        </button>
                      ))}
                      {/* Quick links (DR-1424): a door straight to a tab inside a
                      section, e.g. Learn, Church's lessons and courses. */}
                      {(g.links || []).map((q) => {
                        const on = nav.view === q.view && nav.churchView === q.churchView;
                        return (
                          <button
                            key={`q-${q.key}`}
                            type="button"
                            data-testid={`dock-more-quick-${q.key}`}
                            onClick={() => goQuick(q)}
                            aria-current={on ? 'page' : undefined}
                            title={q.title}
                            className={`${on ? DOCK_BTN_ON : DOCK_BTN} ${FOCUS}`}
                          >
                            <span aria-hidden="true" className={DOCK_ICON}>
                              <UiIcon name={q.icon} />
                            </span>
                            <DockLabel>{q.words}</DockLabel>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                {oneRow && comfortButtons}
                {!inReader && feedbackBtn}
                {!inReader && giveBtn}
                <NetworkStatus variant="dock" onHealthChange={onHealthChange} />
                {/* On a phone Top also rides in the menu, so it is reachable
                  even while the reader's mini-bar fills the line. */}
                <button
                  type="button"
                  onClick={toTop}
                  data-testid="dock-more-top"
                  aria-label="Back to the top of the page"
                  title="Back to top"
                  className={`${moneyMode ? 'lg:hidden' : 'sm:hidden'} ${DOCK_BTN} ${FOCUS}`}
                >
                  <span aria-hidden="true" className={DOCK_ICON}>
                    <UiIcon name="chevronUp" />
                  </span>
                  <DockLabel>Top</DockLabel>
                </button>
              </div>
            </div>
          )}
          {/* BACK TO TOP, in the bar (Darrell 2026-08-15: "a way to get back to
              the top"). Shown once the page is more than a screen deep, as
              before. On a phone, in the reader or while the reader's mini-bar
              or pill is in the bar, this inline copy steps aside (index.css)
              and the one in More carries it. */}
          {pageChips && (
            <>
              <button
                type="button"
                onClick={pageUp}
                data-testid="dock-page-up"
                aria-label="Up one screen"
                title="Up one screen"
                className={`shrink-0 ${DOCK_BTN} ${FOCUS}`}
              >
                <span aria-hidden="true" className={DOCK_ICON}>
                  ▲
                </span>
                <DockLabel>Up</DockLabel>
              </button>
              <button
                type="button"
                onClick={pageDown}
                data-testid="dock-page-down"
                aria-label="Down one screen"
                title="Down one screen"
                className={`shrink-0 ${DOCK_BTN} ${FOCUS}`}
              >
                <span aria-hidden="true" className={DOCK_ICON}>
                  ▼
                </span>
                <DockLabel>Down</DockLabel>
              </button>
            </>
          )}
          {deep && (
            <button
              type="button"
              onClick={toTop}
              data-testid="dock-top"
              aria-label="Back to the top of the page"
              title="Back to top"
              className={`dock-top-inline shrink-0 ${DOCK_BTN} ${FOCUS}`}
            >
              <span aria-hidden="true" className={DOCK_ICON}>
                <UiIcon name="chevronUp" />
              </span>
              <DockLabel>Top</DockLabel>
            </button>
          )}
          {/* The reader's slot. Scrolls sideways within itself if a very
              narrow screen cannot hold the pill, never pushing the page wide.
              On a phone, while the mini-bar or pill plays, it takes its own
              line directly on top of the row (index.css). */}
          <div className="chrome-dock-reader-wrap flex-1 min-w-[44px] overflow-x-auto tab-scroll">
            <div ref={slotRef} data-testid="chrome-dock-reader" className="chrome-dock-reader ml-auto w-max flex items-center gap-[3px]" />
          </div>
        </div>
      </div>
    </>
  );
}
