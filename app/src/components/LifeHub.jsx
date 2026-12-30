// =============================================================================
// LifeHub — Christina's home view, opt-in, wired to real records
// =============================================================================
// The structure and the counts come from lib/life-hub.js; the choice to see
// this screen comes from lib/home-view-prefs.js, whose DEFAULT_HOME_VIEW is
// 'lifehub' (DR-1046). This line used to say it "defaults to OFF" — true when
// it shipped opt-in under DR-0464, and FALSE from the moment the approval
// landed, while line 20 below already said the opposite. A file that states
// its own default twice will eventually state it two ways (DR-0076: the
// records are the proof and must stay true). Everything here is rendered
// from records this app already holds, and a tile with no record shows no
// number (DR-0061 — a painted number on the family's front screen is worse
// than none).
//
// THE HERITAGE FINISH (DR-1046 Phase 3, Christina 2026-10-15): the same
// records, wearing the reference image — a welcome banner, six colored
// navigation cards, Today's Focus and My Goals, Quick Actions as colored icon
// tiles, and two cards the reference adds: Recent Messages and Recent
// Activity. Both read records: Recent Messages hears the page's single DM
// watcher (the unread count and the newest unread sender it already
// broadcasts), Recent Activity is lib/home-activity.js over incidents,
// projects, notes, photos, goals and finished focus items. Since Darrell's
// approval (relayed by Christina 2026-10-15, DR-1046) THIS IS THE HOME: the
// default in lib/home-view-prefs.js is 'lifehub'; a device that chose the
// Current View keeps it, and the Current View stays one tap away up top.
//
// COLORS ARE CLASSES, NEVER INLINE. contrast-guard reads the theme CSS as the
// single source of truth and an inline hex cannot be remapped per theme, which
// is how a midnight-blue accent once rendered 2.84:1 on black. Every surface
// here uses the palette classes the rest of the cockpit uses, so this view
// inherits the theme the reader already chose and stays inside the contrast
// gate — including at Big Print, where the chrome must not grow (DR-0438).
// The six tile fills and the hero's gold caption are literal tokens with
// midnight twins in lib/theme-css.js.
//
// THE UNREAD COUNT IS THE WATCHER'S, NOT OURS. lib/dm-notify.js owns the only
// direct-message subscription in the page on purpose (a second one would mean a
// second realtime channel over the same rows), and it broadcasts every change
// as DM_UNREAD_EVENT. This view listens and shows nothing until it hears — so
// the badge is late rather than invented, which is the right way round. A
// literal 4 sat on the Messages tile in the mockup; that number is exactly what
// this refuses to draw.
import { PersonPicture } from './ProfileCard.jsx';
import React, { useEffect, useMemo, useState } from 'react';
import { hubTiles, actionsFor, hasRealCount } from '../lib/life-hub.js';
import { useHomePrefs, setHomeView, setHubDensity, HUB_DENSITIES } from '../lib/home-view-prefs.js';
import { DM_UNREAD_EVENT } from '../lib/notify-readiness.js';
import {
  focusForDay, focusProgress, addFocusItem, toggleFocusItem, removeFocusItem,
  addGoal, daysUntil, GOAL_STATUSES,
} from '../lib/daily-focus.js';
import { recentActivity, agoLabel } from '../lib/home-activity.js';
import WorkOrderTriage from './WorkOrderTriageLazy.jsx';
import HomeHero from './shell/HomeHero.jsx';
import FamilyStories from './FamilyStories.jsx';
import HubCamera from './HubCamera.jsx';
import CamerasTile from './CamerasTile.jsx';
import UiIcon from './UiIcon.jsx';
import { HUB_SECTIONS, DEFAULT_LAYOUT, normalizeLayout, isStandard, moveSection, toggleHidden, layoutRuns, loadHubLayout, saveHubLayout, hiddenLine } from '../lib/hub-layout.js';

const CARD = 'bg-white border border-[#E8E4DC] rounded-2xl p-4';
const MUTED = 'text-[#5A5751]';
const FOCUS_RING = 'focus:outline focus:outline-2 focus:outline-[#B85838]';
const CHIP = 'border border-[#E8E4DC] px-2.5 py-1 rounded-full text-[0.625rem] uppercase tracking-wider min-h-[36px]';

// The six tiles' fills and icons, keyed by the tile's key (lib/life-hub.js).
// Fills are the theme's own tokens (forest, navy, deep teal, gold-text,
// charcoal, terracotta); white reads on each at 5.2:1 or better, measured.
const TILE_STYLE = {
  bigPicture: { fill: 'bg-[#1F3A2E]', icon: 'chart' },
  // DR-1055: this tile was keyed 'learn' and carried an open book until
  // Darrell said "Books doesn't currently go to the Books tab it goes to
  // Church Learn...". It now opens the ledger, so the ICON MOVES WITH IT —
  // an open book over the family's accounts is the same lie the sub-label
  // was. The fill is unchanged (navy, white on it measured at 5.2:1+).
  books:      { fill: 'bg-[#1B2A4A]', icon: 'coins' },
  messages:   { fill: 'bg-[#1C3F38]', icon: 'chat' },
  realEstate: { fill: 'bg-[#8A6510]', icon: 'home' },
  projects:   { fill: 'bg-[#2B2F2D]', icon: 'folder' },
  tlc:        { fill: 'bg-[#9E4A2A]', icon: 'heart' },
};
// One fill and one glyph per action. Every fill is a token with a midnight
// twin in theme-css.js (heritage-home.test.jsx pins that), so the tiles keep
// their contrast in every theme; the few fills that go bright at midnight
// flip their ink there too.
const ACTION_STYLE = {
  focus: { fill: 'bg-[#1F3A2E]', icon: 'check' },
  goal: { fill: 'bg-[#1B2A4A]', icon: 'pin' },
  lesson: { fill: 'bg-[#9E4A2A]', icon: 'bookOpen' },
  notes: { fill: 'bg-[#3A2A4A]', icon: 'pencil' },
  create: { fill: 'bg-[#5A6E3D]', icon: 'palette' },
  voice: { fill: 'bg-[#8A6510]', icon: 'mic' },
  scripture: { fill: 'bg-[#1C3F38]', icon: 'cross' },
  recipes: { fill: 'bg-[#2B2F2D]', icon: 'chefHat' },
  health: { fill: 'bg-[#9E4A2A]', icon: 'heart' },
  games: { fill: 'bg-[#1B2A4A]', icon: 'dice' },
  tvtime: { fill: 'bg-[#3A2A4A]', icon: 'monitor' },
  library: { fill: 'bg-[#1F3A2E]', icon: 'book' },
  photo: { fill: 'bg-[#8A6510]', icon: 'upload' },
  vault: { fill: 'bg-[#2B2F2D]', icon: 'shield' },
  research: { fill: 'bg-[#1C3F38]', icon: 'globe' },
  cameras: { fill: 'bg-[#1B2A4A]', icon: 'eye' },
  databack: { fill: 'bg-[#3A2A4A]', icon: 'sliders' },
  markets: { fill: 'bg-[#5A6E3D]', icon: 'chart' },
  advocacy: { fill: 'bg-[#9E4A2A]', icon: 'landmark' },
  scribe: { fill: 'bg-[#1F3A2E]', icon: 'tools' },
  crm: { fill: 'bg-[#8A6510]', icon: 'users' },
  inventory: { fill: 'bg-[#2B2F2D]', icon: 'folder' },
  forecast: { fill: 'bg-[#1C3F38]', icon: 'calendar' },
  cohorts: { fill: 'bg-[#1B2A4A]', icon: 'sparkle' },
};
const ACTIVITY_ICON = { incident: 'alert', project: 'folder', note: 'dove', photo: 'eye', goal: 'pin', focus: 'check' };

export default function LifeHub({ data = {}, setData = null, setView = null, setChurchView = null, setBooksView = null, welcomeName = '', viewer = null, surfaces = null, workOrderOps = null }) {
  const { density } = useHomePrefs();
  const [unread, setUnread] = useState(0);
  const [newest, setNewest] = useState(null);
  const [focusText, setFocusText] = useState('');
  const [goalText, setGoalText] = useState('');
  const [goalBy, setGoalBy] = useState('');
  // A panel the Hub renders itself (DR-1153): 'stories' is the family's years
  // in pictures, opened by the Big Picture tile and the Add a photo action.
  const [panel, setPanel] = useState(null);
  // THE READER'S OWN ORDER (DR-1201), kept on this device.
  const [layout, setLayoutState] = useState(() => loadHubLayout());
  const [arranging, setArranging] = useState(false);
  const setLayout = (next) => { setLayoutState(next); saveHubLayout(next); };

  // The page's single DM watcher tells every surface that needs to know.
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onUnread = (e) => {
      const n = Number(e?.detail?.next);
      setUnread(Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
      setNewest(e?.detail?.newest && e.detail.newest.senderName ? e.detail.newest : null);
    };
    window.addEventListener(DM_UNREAD_EVENT, onUnread);
    return () => window.removeEventListener(DM_UNREAD_EVENT, onUnread);
  }, []);

  const tiles = useMemo(() => hubTiles(data, { unread }), [data, unread]);
  // The doors THIS viewer may open, by the nav's own rule (DR-1196). The
  // registry comes in from the shell with the viewer: it is shell-only
  // (module-boundary-guard), so a component never imports it.
  const actions = useMemo(() => actionsFor(density, { viewer, surfaces }), [density, viewer, surfaces]);
  const activity = useMemo(() => recentActivity(data, { limit: 5 }), [data]);
  const focusList = data.dailyFocus || [];
  const todays = focusForDay(focusList);
  const progress = focusProgress(focusList);
  const goals = data.goals || [];

  const write = (key, fn) => { if (setData) setData((d) => ({ ...d, [key]: fn(d[key] || []) })); };
  const go = (view, churchView, hub = null) => {
    if (hub) { setPanel(hub); return; }
    if (!view || !setView) return;
    setView(view);
    if (churchView && setChurchView) setChurchView(churchView);
  };
  const submitFocus = (e) => {
    e.preventDefault();
    const t = focusText.trim();
    if (!t) return;
    write('dailyFocus', (list) => addFocusItem(list, t));
    setFocusText('');
  };
  const submitGoal = (e) => {
    e.preventDefault();
    const t = goalText.trim();
    if (!t) return;
    write('goals', (list) => addGoal(list, { title: t, targetDate: goalBy || null }));
    setGoalText('');
    setGoalBy('');
  };
  const openMessages = () => go('messages', null);

  // THE SECTIONS, BY NAME (DR-1201): each person arranges them (lib/hub-layout.js).
  const SECTION = {
    welcome: (
      <>
      <HomeHero name={welcomeName} />
      {/* THE CAMERAS OPTION, first after the welcome (DR-1237): for the family
          and a device holding a grant; its line is read from the camera road. */}
      <CamerasTile viewer={viewer} setView={setView} />
      </>
    ),
    tiles: (
      <>
      {/* THE SIX TILES. Two columns at 360px, three from sm up, six from lg —
          the text gets the width and the chrome never does (DR-0410 / DR-0438). */}
      <nav aria-label="Life Hub" className="ts-grid-collapse grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {tiles.map((t) => {
          const st = TILE_STYLE[t.key] || { fill: 'bg-[#1F3A2E]', icon: 'folder' };
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => go(t.view, t.churchView, t.hub)}
              className={`relative rounded-2xl ${st.fill} text-white p-3 min-h-[6.25rem] flex flex-col items-center justify-center text-center gap-1 shadow-sm hover:opacity-95 ${FOCUS_RING}`}
            >
              <span aria-hidden="true" className="text-[1.5rem] leading-none mb-1"><UiIcon name={st.icon} /></span>
              <span className="text-sm font-semibold leading-tight" style={{ fontFamily: '"Fraunces", serif' }}>{t.label}</span>
              <span className="block text-[0.625rem] opacity-85">{t.sub}</span>
              {/* A real count from a record. Above zero it is news and wears
                  terracotta; a real zero is honest but not an alert, so it
                  sits quietly in the tile's own ink. */}
              {hasRealCount(t) && (
                <span className={`absolute top-2 right-2 min-w-[1.25rem] h-5 px-1.5 rounded-full text-[0.625rem] font-semibold grid place-items-center ${t.count > 0 ? 'bg-[#9E4A2A] text-white' : 'border border-white/40 text-white/80'}`} aria-label={`${t.count} on record`}>{t.count}</span>
              )}
            </button>
          );
        })}
      </nav>
      </>
    ),
    messages: (
      <>
        {/* RECENT MESSAGES — what the single DM watcher has told this page, and
            nothing more: the unread count and the newest unread sender. The
            three chips are the Messages surface's own three tabs; each opens
            Messages, where the threads live. No preview is invented. */}
        <section aria-labelledby="hub-messages-h" className={CARD} data-testid="hub-messages">
          <div className="flex items-baseline justify-between gap-2">
            <h3 id="hub-messages-h" className="text-sm font-semibold flex items-center gap-2"><span aria-hidden="true" className="text-[#5A6E3D]"><UiIcon name="chat" /></span>Recent Messages</h3>
            <button type="button" onClick={openMessages} className={`text-[0.625rem] uppercase tracking-wider text-[#2A5A8E] font-semibold ${FOCUS_RING}`}>View all →</button>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {['Direct', 'Groups', 'Voicemail'].map((k) => (
              <button key={k} type="button" onClick={openMessages} aria-label={`Open ${k} messages`} className={`${CHIP} ${FOCUS_RING} ${k === 'Direct' ? 'bg-[#E8E4DC] border-[#1A1815]' : ''}`}>{k}</button>
            ))}
          </div>
          <div className="mt-3 text-sm" data-testid="hub-messages-body">
            {unread > 0 ? (
              <button type="button" onClick={openMessages} className={`w-full text-left flex items-center gap-3 ${FOCUS_RING}`}>
                <PersonPicture userId={(newest && (newest.peerUserId || newest.senderUserId)) || null} size={32}><span aria-hidden="true" className="w-8 h-8 rounded-full bg-[#E8E4DC] text-[#1A1815] grid place-items-center font-semibold" style={{ fontFamily: '"Fraunces", serif' }}>{(newest && newest.senderName ? newest.senderName : '?').slice(0, 1).toUpperCase()}</span></PersonPicture>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold truncate">{newest && newest.senderName ? newest.senderName : 'New message'}</span>
                  <span className={`block text-xs ${MUTED}`}>{unread === 1 ? '1 unread message' : `${unread} unread messages`}{newest && newest.at ? ` · ${agoLabel(newest.at)}` : ''}</span>
                </span>
                <span aria-hidden="true" className="w-2 h-2 rounded-full bg-[#2A5A8E]" />
              </button>
            ) : (
              <p className={`text-xs ${MUTED}`}>Nothing unread. Open Messages to read or write to the family.</p>
            )}
          </div>
        </section>
      </>
    ),
    focus: (
      <>
        {/* TODAY'S FOCUS + MY GOALS — real records (lib/daily-focus.js). */}
        <section aria-labelledby="hub-focus-h" className={CARD}>
          <div className="flex items-baseline justify-between gap-2">
            <h3 id="hub-focus-h" className="text-sm font-semibold flex items-center gap-2"><span aria-hidden="true" className="text-[#5A6E3D]"><UiIcon name="check" /></span>Today&apos;s Focus</h3>
            {todays.length > 0 && (
              <span className={`text-[0.625rem] ${MUTED}`}>{progress.done} of {progress.total} done</span>
            )}
          </div>
          <ul className="mt-2 space-y-1">
            {todays.map((f) => (
              <li key={f.id} className="flex items-start gap-2">
                <input
                  id={`focus-${f.id}`}
                  type="checkbox"
                  checked={!!f.done}
                  onChange={() => write('dailyFocus', (list) => toggleFocusItem(list, f.id))}
                  className={`mt-0.5 ${FOCUS_RING}`}
                />
                <label htmlFor={`focus-${f.id}`} className={`text-sm ${f.done ? MUTED : ''}`}>{f.label}</label>
                <button
                  type="button"
                  onClick={() => write('dailyFocus', (list) => removeFocusItem(list, f.id))}
                  aria-label={`Remove ${f.label}`}
                  className={`ml-auto text-[0.625rem] ${MUTED} ${FOCUS_RING}`}
                >
                  Remove
                </button>
              </li>
            ))}
            {todays.length === 0 && <li className={`text-xs ${MUTED}`}>Nothing yet for today.</li>}
          </ul>
          <form onSubmit={submitFocus} className="mt-2 flex flex-wrap gap-2">
            <label htmlFor="hub-focus-new" className="sr-only">Add to today&apos;s focus</label>
            <input
              id="hub-focus-new"
              value={focusText}
              onChange={(e) => setFocusText(e.target.value)}
              placeholder="One thing that matters today"
              className={`flex-1 min-w-0 border border-[#E8E4DC] bg-white p-2 text-sm ${FOCUS_RING}`}
            />
            <button type="submit" className={`border border-[#1A1815] px-3 py-2 text-[0.625rem] uppercase tracking-wider min-h-[36px] ${FOCUS_RING}`}>Add</button>
          </form>

          {/* MY GOALS — also a real record, and deliberately WITHOUT a typed
              percentage. A number a person types about their own progress is as
              invented as the checklist this replaces, so a goal shows days and
              linked work, never a self-reported 60%. */}
          <h3 id="hub-goals-h" className="mt-4 text-sm font-semibold flex items-center gap-2"><span aria-hidden="true" className="text-[#5A6E3D]"><UiIcon name="pin" /></span>My Goals</h3>
          <ul className="mt-2 space-y-1" aria-labelledby="hub-goals-h">
            {goals.map((g) => {
              const days = daysUntil(g);
              return (
                <li key={g.id} className="flex items-baseline justify-between gap-2">
                  <span className="text-sm">{g.title}</span>
                  <span className={`text-[0.625rem] ${MUTED}`}>
                    {GOAL_STATUSES.includes(g.status) ? g.status : 'open'}
                    {typeof days === 'number' ? ` · ${days} day${days === 1 ? '' : 's'}` : ''}
                  </span>
                </li>
              );
            })}
            {goals.length === 0 && <li className={`text-xs ${MUTED}`}>No goals set yet.</li>}
          </ul>
          <form onSubmit={submitGoal} className="mt-2 flex flex-wrap gap-2">
            <label htmlFor="hub-goal-new" className="sr-only">Add a goal</label>
            <input
              id="hub-goal-new"
              value={goalText}
              onChange={(e) => setGoalText(e.target.value)}
              placeholder="Something you are working toward"
              className={`flex-1 min-w-0 border border-[#E8E4DC] bg-white p-2 text-sm ${FOCUS_RING}`}
            />
            <label htmlFor="hub-goal-by" className="sr-only">Target date</label>
            <input
              id="hub-goal-by"
              type="date"
              value={goalBy}
              onChange={(e) => setGoalBy(e.target.value)}
              className={`border border-[#E8E4DC] bg-white p-2 text-sm ${FOCUS_RING}`}
            />
            <button type="submit" className={`border border-[#1A1815] px-3 py-2 text-[0.625rem] uppercase tracking-wider min-h-[36px] ${FOCUS_RING}`}>Set</button>
          </form>
        </section>
      </>
    ),
    actions: (
      <>
        {/* QUICK ACTIONS — doors to the tabs the tiles do not open, none of them
            twice (DR-1196): eight, twelve or sixteen by density, whole rows of
            four. Every one lands somewhere real and open to this viewer; the
            two that have no destination scroll to the record on this page. */}
        <section aria-labelledby="hub-actions-h" className={CARD}>
          <h3 id="hub-actions-h" className="text-sm font-semibold flex items-center gap-2"><span aria-hidden="true" className="text-[#5A6E3D]"><UiIcon name="sparkle" /></span>Quick Actions</h3>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {actions.map((a) => {
              const st = ACTION_STYLE[a.key] || { fill: 'bg-[#1F3A2E]', icon: 'folder' };
              return (
                <button
                  key={a.key}
                  type="button"
                  onClick={() => {
                    if (a.view || a.hub) return go(a.view, a.churchView, a.hub);
                    const id = a.key === 'focus' ? 'hub-focus-new' : 'hub-goal-new';
                    try { document.getElementById(id)?.focus(); } catch { /* non-browser */ }
                    return undefined;
                  }}
                  className={`flex flex-col items-center gap-1.5 text-center text-[0.625rem] leading-tight min-h-[36px] ${FOCUS_RING}`}
                >
                  <span aria-hidden="true" className={`w-10 h-10 rounded-xl grid place-items-center text-white text-[1.125rem] ${st.fill}`}><UiIcon name={st.icon} /></span>
                  <span>{a.label}</span>
                </button>
              );
            })}
          </div>

          {/* RECENT ACTIVITY — lib/home-activity.js over the records. Empty is
              said plainly; nothing is painted. */}
          <h3 id="hub-activity-h" className="mt-4 text-sm font-semibold flex items-center gap-2"><span aria-hidden="true" className="text-[#5A6E3D]"><UiIcon name="calendar" /></span>Recent Activity</h3>
          <ul className="mt-2 space-y-1.5" aria-labelledby="hub-activity-h" data-testid="hub-activity">
            {activity.map((e) => (
              <li key={e.id}>
                <button type="button" onClick={() => go(e.view, null)} className={`w-full text-left flex items-start gap-2 ${FOCUS_RING}`}>
                  <span aria-hidden="true" className="mt-0.5 w-6 h-6 rounded-md border border-[#E8E4DC] grid place-items-center text-[#5A6E3D] text-[0.75rem] shrink-0"><UiIcon name={ACTIVITY_ICON[e.kind] || 'folder'} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold truncate">{e.title}</span>
                    {e.sub && <span className={`block text-[0.625rem] ${MUTED} truncate`}>{e.sub}</span>}
                  </span>
                  <span className={`text-[0.625rem] ${MUTED} whitespace-nowrap`}>{agoLabel(e.at)}</span>
                </button>
              </li>
            ))}
            {activity.length === 0 && <li className={`text-xs ${MUTED}`}>Nothing recorded yet. Incidents, projects, notes, photos, goals and finished focus items show here as they happen.</li>}
          </ul>
          {/* WORK ORDER TRIAGE (DR-1213) — every work order in the system, Real
              Estate's and Poe Properties', in the order it came in, with its
              notes. Recent Activity is a mix of six; this is the queue. */}
          <WorkOrderTriage incidents={data.incidents || []} rentals={(data.inflows && data.inflows.rentals) || []} {...(workOrderOps || {})} />
        </section>
      </>
    ),
  };

  return (
    <div className="space-y-4">
      {/* The live camera, or a painted home that says what the space is for, in
          the space beside the title (Darrell, 2026-10-21; HubCamera.jsx). Beside
          the title from md up; under it on a phone. */}
      <header className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(16rem,22rem)] items-start">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Life Hub</h2>
          <p className={`text-xs ${MUTED}`}>Everything in one place. Your own view — the Current View is still there.</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Chrome stays chrome: fixed text-[0.625rem] so it does not grow with
              the reader's text size (DR-0438), and it wraps rather than
              widening the row on a 360px phone. */}
          {HUB_DENSITIES.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setHubDensity(d)}
              aria-pressed={density === d}
              className={`${CHIP} ${FOCUS_RING} ${density === d ? 'border-[#1A1815] bg-white' : ''}`}
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setHomeView('current')}
            className={`${CHIP} border-[#1A1815] ${FOCUS_RING}`}
          >
            Current View
          </button>
          <button
            type="button"
            onClick={() => setArranging((v) => !v)}
            aria-expanded={arranging}
            className={`${CHIP} ${FOCUS_RING} ${arranging ? 'border-[#1A1815] bg-white' : ''}`}
            data-testid="hub-arrange"
          >
            Arrange
          </button>
        </div>
      </div>
      <HubCamera setView={setView} />
      </header>
      {/* ARRANGE, IN PLACE (DR-1201; UX-PATTERNS 2e): opens under its button.
          Every section moves and hides; the header stays, because it is the
          way back. */}
      {arranging && (
        <div className={CARD} data-testid="hub-arrange-panel">
          <p className={`text-xs ${MUTED} mb-2`}>Move what you use first to the top, and hide what you do not use. Kept on this device.</p>
          <ol className="space-y-1">
            {normalizeLayout(layout).order.map((id, i, all) => {
              const sec = HUB_SECTIONS.find((x) => x.id === id);
              const hidden = normalizeLayout(layout).hidden.includes(id);
              return (
                <li key={id} className="flex flex-wrap items-center gap-1.5" data-testid={`hub-arrange-${id}`} data-hidden={hidden ? 'true' : 'false'}>
                  <span className={`text-sm flex-1 min-w-[10rem] ${hidden ? MUTED : ''}`}>{sec.label}{hidden ? ' (hidden)' : ''}</span>
                  <button type="button" onClick={() => setLayout(moveSection(layout, id, -1))} disabled={i === 0} aria-label={`Move ${sec.label} up`} className={`${CHIP} ${FOCUS_RING} disabled:opacity-30`} data-testid={`hub-arrange-${id}-up`}>Up</button>
                  <button type="button" onClick={() => setLayout(moveSection(layout, id, 1))} disabled={i === all.length - 1} aria-label={`Move ${sec.label} down`} className={`${CHIP} ${FOCUS_RING} disabled:opacity-30`} data-testid={`hub-arrange-${id}-down`}>Down</button>
                  <button type="button" onClick={() => setLayout(toggleHidden(layout, id))} aria-pressed={!hidden} className={`${CHIP} ${FOCUS_RING}`} data-testid={`hub-arrange-${id}-show`}>{hidden ? 'Show' : 'Hide'}</button>
                </li>
              );
            })}
          </ol>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button type="button" onClick={() => setLayout(DEFAULT_LAYOUT)} disabled={isStandard(layout)} className={`${CHIP} ${FOCUS_RING} disabled:opacity-30`} data-testid="hub-arrange-reset">Back to the standard order</button>
            <button type="button" onClick={() => setArranging(false)} className={`${CHIP} border-[#1A1815] ${FOCUS_RING}`} data-testid="hub-arrange-done">Done</button>
          </div>
        </div>
      )}

      {panel === 'stories' && <FamilyStories onClose={() => setPanel(null)} />}

      {panel === null && (<>
      {hiddenLine(layout) && !arranging && (
        <p className={`text-xs ${MUTED}`} data-testid="hub-hidden-line">
          {hiddenLine(layout)}{' '}
          <button type="button" onClick={() => setArranging(true)} className={`underline min-h-[36px] ${FOCUS_RING}`} data-testid="hub-hidden-arrange">Arrange</button>
        </p>
      )}
      {layoutRuns(layout).map((run) => (run.kind === 'block'
        ? <React.Fragment key={run.id}>{SECTION[run.id]}</React.Fragment>
        : (
          <div key={run.ids.join('+')} className="ts-grid-collapse grid grid-cols-1 lg:grid-cols-3 gap-4" data-testid="hub-cards">
            {run.ids.map((id) => <React.Fragment key={id}>{SECTION[id]}</React.Fragment>)}
          </div>
        )))}
      </>)}
    </div>
  );
}
