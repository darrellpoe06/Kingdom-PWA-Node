// =============================================================================
// The Life Hub is OPT-IN, wired to real records, and reversible
// =============================================================================
// Darrell 2026-09-17, relaying three home-view mockups from his wife Christina
// with three decisions: the Current View stayed the default front door (until
// DR-1046 made the Hub the home on 2026-10-15; the test below pins THAT), the two
// tiles with no record behind them get real records, and the phone nav folds.
//
// FIVE PLACES THIS COULD HAVE GONE WRONG, and every one is a checked property
// rather than a note in a record nobody reads.
//
//   1. SOMEBODY'S FRONT DOOR CHANGING WITHOUT THEM CHOOSING IT. The default is
//      'current', including when storage is blocked, and `Home` renders the
//      existing dashboard until a reader picks otherwise.
//   2. A TILE THAT OPENS NOTHING. Two of the six would have: there is no
//      `view === 'learn'` route in this app (Learn is the church door with
//      churchView 'learn'). Every destination is checked AGAINST THE HOST FILE
//      itself, so a renamed route fails here instead of under a family
//      member's thumb (DR-0330).
//   3. A PAINTED NUMBER ON THE FAMILY'S FRONT SCREEN. Her mockup carries a
//      literal 4 on Messages, as mockups do. Counts come from records or do
//      not appear, and zero unread draws no badge (DR-0061).
//   4. TWO RECORDS THAT EXIST IN CODE AND NOWHERE IN THE APP. Today's Focus and
//      My Goals shipped as a tested lib with no surface; these checks prove the
//      hub actually writes them into the world.
//   5. CHROME THAT GROWS WITH THE TEXT. The switches are fixed-size chrome and
//      the file declares no width cap, so the reader's text size moves the
//      words and not the furniture (DR-0410 / DR-0438 / DR-0246).
import { newFocusItem } from '../lib/daily-focus.js'; // his own day, not London's: this failed after six at night
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';

// A controlled React input ignores a plain `el.value = x`: React's own value
// tracker sees no change, so the state never updates. This is the standard
// native-setter route. Without it every write check below would fail for a
// reason that has nothing to do with the code under test.
const typeInto = (el, value) => {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
};
import LifeHub from '../components/LifeHub.jsx';
import { Home } from '../components/BigPictureDashboard.jsx';
import {
  HOME_VIEWS, HUB_DENSITIES, DENSITY_ACTIONS, HOME_VIEW_KEY,
  getHomeView, setHomeView, setHubDensity, __resetHomePrefs, readPref, DEFAULT_HOME_VIEW,
} from '../lib/home-view-prefs.js';
import { HUB_TILES, HUB_ACTIONS, HOST_VIEWS, hubTiles, actionsFor, overlappingActions, hasRealCount, openProjectCount, doorCount } from '../lib/life-hub.js';
import { surfaceById } from '../surfaces.js';
import { CAMERAS_TILE } from '../lib/cameras-tile.js';
import { surfaceAccess } from '../lib/surface-access.js';
import { PROJECT_STATUSES_ACTIVE } from '../lib/opportunity-capacity.js';
import { DM_UNREAD_EVENT } from '../lib/notify-readiness.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const HOST = readFileSync(join(ROOT, 'app', 'src', 'poe-financial-mvp-v28.jsx'), 'utf8');
const HUB_SRC = readFileSync(join(ROOT, 'app', 'src', 'components', 'LifeHub.jsx'), 'utf8');
// Comments are stripped before any wiring claim is checked: a commented-out
// mount must never satisfy a check about what the app does.
const codeOnly = (s) => s.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/^\s*\/\/.*$/gm, ' ');

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let container, root;
beforeEach(() => {
  __resetHomePrefs();
  try { localStorage.clear(); } catch { /* blocked storage is a case this must survive */ }
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => { act(() => root.unmount()); container.remove(); __resetHomePrefs(); });

const noop = () => {};
const world = {
  debts: [], accounts: [], transactions: [],
  inflows: { rentals: [{ id: 'r1' }, { id: 'r2' }, { id: 'r3' }] },
  // 'on-hold' is deliberately here: it is neither active nor complete, so a
  // count that used `status !== 'complete'` instead of the shared active list
  // diverges by one. Without it the two definitions agreed by accident and the
  // check had no teeth.
  projects: [{ id: 'p1', status: 'active' }, { id: 'p2', status: 'planning' }, { id: 'p3', status: 'complete' }, { id: 'p4', status: 'on-hold' }],
  dailyFocus: [], goals: [],
};
// The registry rides in from the shell, as it does in the app (the Hub never
// imports it: module-boundary-guard). No viewer reads as a visitor.
const hubProps = (over = {}) => ({ data: world, setData: noop, setView: noop, setChurchView: noop, setBooksView: noop, surfaces: surfaceById, ...over });
const render = (el) => { act(() => root.render(el)); };
const text = () => container.textContent || '';

describe('the Life Hub is the front door (DR-1046, Darrell\'s approval 2026-10-15); a chosen view is kept', () => {
  it('defaults to the Life Hub', () => {
    // Checked at the SINGLE source the module actually reads, because a break
    // that flipped the real default used to hide behind the test reset.
    expect(DEFAULT_HOME_VIEW).toBe('lifehub');
    expect(getHomeView()).toBe('lifehub');
    const src = readFileSync(join(ROOT, 'app', 'src', 'lib', 'home-view-prefs.js'), 'utf8');
    expect(src).toMatch(/homeView: read\(HOME_VIEW_KEY, HOME_VIEWS, DEFAULT_HOME_VIEW\)/);
  });

  it('and defaults to current when storage throws, rather than guessing', () => {
    // A private window, blocked site data, or a browser that throws on access
    // must not flip somebody's front door. Tested on the pure reader, because
    // the module-level read happens once at import and cannot be re-run.
    expect(readPref(() => { throw new Error('blocked'); }, HOME_VIEWS, 'current')).toBe('current');
    expect(readPref(() => null, HOME_VIEWS, 'current')).toBe('current');
    expect(readPref(() => 'lifehub', HOME_VIEWS, 'current')).toBe('lifehub');
    expect(readPref(() => 'nonsense', HOME_VIEWS, 'current')).toBe('current');
    // The allowed list's first entry is deliberately NOT the fallback here: a
    // catch that returned allowed[0] instead of the fallback passed the earlier
    // version of this check by coincidence.
    expect(readPref(() => { throw new Error('blocked'); }, ['a', 'b'], 'z')).toBe('z');
  });

  it('Home renders the Life Hub by default, and the dashboard when the reader chooses the Current View', () => {
    render(createElement(Home, { data: world, setView: noop, setData: noop, dismissWelcome: noop, totals: {}, entityRollups: [], reserves: {}, upcomingEvents: [] }));
    expect(text()).toContain('Life Hub');
    expect(text()).not.toContain('Try the Life Hub');
    act(() => setHomeView('current'));
    render(createElement(Home, { data: world, setView: noop, dismissWelcome: noop, totals: {}, entityRollups: [], reserves: {}, upcomingEvents: [] }));
    expect(text()).toContain('Try the Life Hub');
  });

  it('rides at the end of the Overview tab row, never on a line of its own', () => {
    // Darrell 2026-09-24, of the button alone on a full-width row above the
    // tabs: "Try the hub is taking up a lot of space... why?!"
    act(() => setHomeView('current'));
    render(createElement(Home, { data: world, setView: noop, dismissWelcome: noop, totals: {}, entityRollups: [], reserves: {}, upcomingEvents: [] }));
    const btn = container.querySelector('[data-testid="try-life-hub"]');
    const row = container.querySelector('[data-testid="overview-tab-row"]');
    expect(btn).toBeTruthy();
    expect(row).toBeTruthy();
    expect(row.contains(btn)).toBe(true);
    expect(row.querySelector('[role="tab"]')).toBeTruthy();
  });

  it('and switches to the hub only when the preference says so', () => {
    act(() => setHomeView('lifehub'));
    render(createElement(Home, { data: world, setView: noop, setData: noop }));
    expect(text()).toContain('Life Hub');
    expect(text()).toContain("Today's Focus");
  });

  it('is reversible from both sides without hunting for a setting', () => {
    // The TRANSITION is the property, not the end state. Checking only that
    // the preference reads 'current' after the click passed even when the
    // setter REFUSED it — because it had never left 'current' in that test.
    act(() => setHomeView('lifehub'));
    expect(getHomeView(), 'the hub was never entered, so going back proves nothing').toBe('lifehub');
    render(createElement(LifeHub, hubProps()));
    // A BUTTON, not the sentence in the header that also says "Current View" —
    // a break that renamed the control passed the earlier version of this
    // check on that prose alone.
    const back = [...container.querySelectorAll('button')].find((b) => (b.textContent || '').trim() === 'Current View');
    expect(back, 'the hub has no way back to the current view').toBeTruthy();
    act(() => back.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(getHomeView()).toBe('current');
    act(() => root.render(createElement(Home, { data: world, setView: noop, dismissWelcome: noop })));
    expect(text()).toContain('Try the Life Hub');
  });
});

describe('the switch passes the wiring through, not just the screen', () => {
  // The write and navigation checks elsewhere render LifeHub directly, so they
  // cannot see a prop that Home stops forwarding. These render the real switch.
  it('forwards the world setter, so a focus item still lands', () => {
    let written = null;
    act(() => setHomeView('lifehub'));
    render(createElement(Home, { data: world, setData: (fn) => { written = fn(world); }, setView: noop, setChurchView: noop }));
    const input = container.querySelector('#hub-focus-new');
    act(() => typeInto(input, 'Through the switch'));
    act(() => input.closest('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(written, 'Home did not forward setData').toBeTruthy();
    expect(written.dailyFocus[0].label).toBe('Through the switch');
  });

  it('forwards the church setter, so a two-half destination lands both halves', () => {
    // Until 2026-10-15 this rode the Books/"Learn & Grow" tile. Darrell sent
    // the home grid and said "Books doesn't currently go to the Books tab it
    // goes to Church Learn...", so that tile now opens the ledger and Learn
    // travels as the "Open a lesson" Quick Action. The property under test is
    // unchanged: Home must forward BOTH setters, or a church sub-view opens
    // the church door and then sits on whatever tab was last shown.
    const calls = [];
    act(() => setHomeView('lifehub'));
    render(createElement(Home, {
      data: world, setData: noop,
      setView: (v) => calls.push(['view', v]),
      setChurchView: (v) => calls.push(['churchView', v]),
    }));
    const btn = [...container.querySelectorAll('button')].find((b) => (b.textContent || '').includes('Open a lesson'));
    expect(btn, 'the "Open a lesson" action did not render').toBeTruthy();
    act(() => btn.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(calls, 'Home did not forward setChurchView').toEqual([['view', 'church'], ['churchView', 'learn']]);
  });
});

describe('every tile opens something that exists in this app', () => {
  it('names only real top-level views, checked against the host file — or a panel the Hub itself renders', () => {
    for (const t of HUB_TILES) {
      if (t.hub) {
        // A `hub` destination is a panel inside the Hub (DR-1153), so there is
        // no host route to check; the Hub must render that panel by name.
        expect(t.view, `${t.key} names both a view and a hub panel`).toBeNull();
        expect(codeOnly(HUB_SRC).includes(`panel === '${t.hub}'`), `the Hub renders no '${t.hub}' panel`).toBe(true);
        continue;
      }
      expect(HOST_VIEWS, `${t.key} names ${t.view}`).toContain(t.view);
      expect(HOST.includes(`view === '${t.view}'`), `the host has no route for ${t.view}`).toBe(true);
    }
  });

  it('ROUTES LEARN THROUGH THE CHURCH DOOR, because there is no learn view', () => {
    // The defect this check exists for: `view === 'learn'` does not exist, and
    // anything pointing at it would open nothing at all. It used to guard the
    // Learn TILE; since DR-1055 that tile opens the ledger and Learn travels as
    // a Quick Action, so the check moved to the action. The property is the
    // same one and it is still worth a gate.
    expect(HOST.includes("view === 'learn'")).toBe(false);
    const lesson = HUB_ACTIONS.find((a) => a.key === 'lesson');
    expect(lesson, 'Learn must stay reachable from the home screen').toBeTruthy();
    expect(lesson.view).toBe('church');
    expect(lesson.churchView).toBe('learn');
    expect(HOST.includes("churchView === 'learn'")).toBe(true);
    // And no tile may quietly re-acquire the dead route.
    for (const t of HUB_TILES) expect(t.view).not.toBe('learn');
  });

  it('THE BOOKS TILE OPENS THE BOOKS, and says so (DR-1055)', () => {
    // Darrell, 2026-10-15, from the home grid: "Books doesn't currently go to
    // the Books tab it goes to Church Learn..."
    const books = HUB_TILES.find((t) => t.key === 'books');
    expect(books, 'the Books tile is gone').toBeTruthy();
    // 'Money' since Darrell 2026-10-21 ("call the Books tab the Money tab"); the
    // id stays 'books' so nothing that routes on it changes.
    expect(books.label).toBe('Money');
    expect(books.view).toBe('books');
    expect(books.churchView).toBe(null);
    // A tile that opens nothing is a lie (DR-0330) — the host must route it.
    expect(HOST.includes("view === 'books'"), 'the host has no books route').toBe(true);
    // AND THE SUB-LABEL MOVED WITH IT. Pointing the tile at the ledger while
    // leaving "Learn & Grow" underneath would be the same lie inverted, and a
    // worse one: a tile that says it teaches and opens the family's money.
    expect(books.sub).not.toMatch(/learn/i);
  });

  it('drives both setters when a tile needs a sub-view', () => {
    const calls = [];
    render(createElement(LifeHub, hubProps({
      setView: (v) => calls.push(['view', v]),
      setChurchView: (v) => calls.push(['churchView', v]),
    })));
    const btn = [...container.querySelectorAll('button')].find((b) => (b.textContent || '').includes('Open a lesson'));
    expect(btn, 'the "Open a lesson" action did not render').toBeTruthy();
    act(() => btn.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(calls).toEqual([['view', 'church'], ['churchView', 'learn']]);
  });
});

describe('a number appears only when a record produced it', () => {
  it('shows NO count on the tiles this app has no record for', () => {
    const tiles = hubTiles(world, { unread: 0 });
    for (const key of ['bigPicture', 'books', 'tlc']) {
      const tile = tiles.find((t) => t.key === key);
      // A renamed key must fail LOUDLY here. Before DR-1055 this list said
      // 'learn'; when that tile became 'books', find() returned undefined and
      // the check would have passed vacuously on a tile that no longer exists.
      expect(tile, `there is no ${key} tile to check`).toBeTruthy();
      expect(hasRealCount(tile), `${key} painted a number`).toBe(false);
    }
  });

  it('counts doors and active projects from the records themselves', () => {
    const tiles = hubTiles(world, { unread: 0 });
    expect(tiles.find((t) => t.key === 'realEstate').count).toBe(doorCount(world));
    expect(tiles.find((t) => t.key === 'realEstate').count).toBe(3);
    expect(tiles.find((t) => t.key === 'projects').count).toBe(openProjectCount(world.projects));
    expect(tiles.find((t) => t.key === 'projects').count).toBe(2); // active + planning, not on-hold
  });

  it('and uses the SAME active-status list as the capacity layer', () => {
    // If the hub and the Action Queue ever disagreed about "open", one of them
    // would be lying to the same reader on the same screen.
    const only = world.projects.filter((p) => PROJECT_STATUSES_ACTIVE.includes(p.status)).length;
    expect(openProjectCount(world.projects)).toBe(only);
  });

  it('DRAWS NO MESSAGES BADGE AT ZERO UNREAD — the mockup literal never ships', () => {
    render(createElement(LifeHub, hubProps()));
    const tile = [...container.querySelectorAll('button')].find((b) => (b.textContent || '').includes('Stay Connected'));
    expect(tile.textContent).not.toMatch(/\d/);
    expect(hubTiles(world, { unread: 0 }).find((t) => t.key === 'messages').count).toBeNull();
  });

  it("and shows the watcher's real count when it reports one", () => {
    render(createElement(LifeHub, hubProps()));
    act(() => {
      window.dispatchEvent(new window.CustomEvent(DM_UNREAD_EVENT, { detail: { prev: 0, next: 2, visible: true } }));
    });
    const tile = [...container.querySelectorAll('button')].find((b) => (b.textContent || '').includes('Stay Connected'));
    expect(tile.textContent).toContain('2');
  });

  it('never trusts a junk count', () => {
    for (const bad of [undefined, null, NaN, -4, 'four']) {
      expect(hubTiles(world, { unread: bad }).find((t) => t.key === 'messages').count).toBeNull();
    }
  });
});

describe("Today's Focus and My Goals are written into the world", () => {
  it('adds a focus item through the record, not into component state', () => {
    let written = null;
    render(createElement(LifeHub, hubProps({ setData: (fn) => { written = fn(world); } })));
    const input = container.querySelector('#hub-focus-new');
    const form = input.closest('form');
    act(() => typeInto(input, 'Call the plumber'));
    act(() => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(written, 'nothing was written to the world').toBeTruthy();
    expect(written.dailyFocus).toHaveLength(1);
    // `label`, which is the record's real field name. The first version of the
    // view rendered {f.text} and would have shown an empty row for every item
    // the family added; this check is why that never shipped.
    expect(written.dailyFocus[0].label).toBe('Call the plumber');
    expect(written.dailyFocus[0].done).toBe(false);
    expect(written.dailyFocus[0].day, 'a focus item with no day recycles yesterday').toBeTruthy();
  });

  it('and renders the item by its real field, not an invented one', () => {
    const withFocus = { ...world, dailyFocus: [newFocusItem('Call the plumber')] };
    render(createElement(LifeHub, hubProps({ data: withFocus })));
    expect(text()).toContain('Call the plumber');
  });

  it('adds a goal through the record', () => {
    let written = null;
    render(createElement(LifeHub, hubProps({ setData: (fn) => { written = fn(world); } })));
    const input = container.querySelector('#hub-goal-new');
    const form = input.closest('form');
    act(() => typeInto(input, 'Pay off the truck'));
    act(() => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(written.goals).toHaveLength(1);
    expect(written.goals[0].title).toBe('Pay off the truck');
  });

  it('refuses an empty submission rather than writing a blank row', () => {
    let calls = 0;
    render(createElement(LifeHub, hubProps({ setData: () => { calls += 1; } })));
    const form = container.querySelector('#hub-focus-new').closest('form');
    act(() => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(calls).toBe(0);
  });

  it('NO GOAL CARRIES A TYPED PERCENTAGE — a self-reported number is invented', () => {
    const withGoal = { ...world, goals: [{ id: 'g1', title: 'Finish the deck', status: 'active' }] };
    render(createElement(LifeHub, hubProps({ data: withGoal })));
    const section = [...container.querySelectorAll('section')].find((s) => (s.textContent || '').includes('My Goals'));
    expect(section.textContent).not.toMatch(/%/);
  });

  it('and the hub is the FIRST surface to reach these records', () => {
    // They shipped as a tested lib with no caller. If a second surface ever
    // renders them this can be relaxed — but silently having none again is the
    // failure this catches.
    expect(codeOnly(HUB_SRC)).toMatch(/from '\.\.\/lib\/daily-focus\.js'/);
  });
});

describe('her three looks all ship, as density', () => {
  it('gives each density the number of Quick Actions her mockup showed', () => {
    expect(HUB_DENSITIES).toEqual(['airy', 'photo', 'compact']);
    // Her mockups' 4 / 8 / 6, doubled when the actions became doors to every
    // other tab (DR-1196): whole rows of four.
    expect(DENSITY_ACTIONS).toEqual({ airy: 8, photo: 16, compact: 12 });
    for (const d of HUB_DENSITIES) expect(actionsFor(d)).toHaveLength(DENSITY_ACTIONS[d]);
  });

  it('and every one of them is reachable from the hub itself', () => {
    render(createElement(LifeHub, hubProps()));
    for (const d of HUB_DENSITIES) {
      const btn = [...container.querySelectorAll('button')].find((b) => (b.textContent || '').trim() === d);
      expect(btn, `${d} has no control`).toBeTruthy();
    }
  });

  it('changes the rendered action count when the density changes', () => {
    render(createElement(LifeHub, hubProps()));
    const count = () => {
      const s = [...container.querySelectorAll('section')].find((x) => (x.textContent || '').includes('Quick Actions'));
      return s.querySelectorAll('button').length;
    };
    // No viewer handed in reads as a visitor: the signed-in and family doors
    // are not drawn, so photo density shows the 14 open to anyone, not 16.
    // (Without the registry every door would read as open; the shell always
    // hands it in, and hubProps does the same.)
    expect(count()).toBe(8);
    act(() => setHubDensity('photo'));
    expect(count()).toBe(14);
    act(() => setHubDensity('compact'));
    expect(count()).toBe(12);
  });

  it('a family member at photo density sees the full sixteen, with the family doors in them', () => {
    const viewer = { signedIn: true, isFamilyMember: true };
    act(() => setHubDensity('photo'));
    render(createElement(LifeHub, hubProps({ viewer })));
    const s = [...container.querySelectorAll('section')].find((x) => (x.textContent || '').includes('Quick Actions'));
    const labels = [...s.querySelectorAll('button')].map((b) => (b.textContent || '').trim());
    expect(labels).toHaveLength(16);
    expect(labels).toContain('Open the Vault');
    // The cameras are a TILE under the welcome now (DR-1237), so no action
    // opens them (DR-1196: no two doors to one place).
    expect(labels).not.toContain('See the cameras');
    act(() => setHubDensity('airy'));
  });

  it('no Quick Action opens what a tile or another action opens; every door names its surface and matches it (DR-1196)', () => {
    // Darrell, 2026-10-21: "Have more options, none that overlap, so we have
    // more options and advertise the other tabs."
    expect(overlappingActions(HUB_ACTIONS, HUB_TILES)).toEqual([]);
    // The Cameras tile (DR-1237) counts as a tile: an action to 'cameras' would duplicate it.
    expect(overlappingActions(HUB_ACTIONS, [...HUB_TILES, CAMERAS_TILE])).toEqual([]);
    expect(overlappingActions([...HUB_ACTIONS, { key: 'cams2', label: 'See the cameras', view: 'cameras', churchView: null }], [...HUB_TILES, CAMERAS_TILE]))
      .toEqual([{ key: 'cams2', destination: 'cameras', same: 'tile cameras' }]);
    // PROVEN TO CATCH: a door to Money duplicates the Money tile; a second
    // door to Notes duplicates the first.
    const dupTile = [...HUB_ACTIONS, { key: 'money', label: 'Open Money', view: 'books', churchView: null }];
    expect(overlappingActions(dupTile, HUB_TILES)).toEqual([{ key: 'money', destination: 'books', same: 'tile books' }]);
    const dupAction = [...HUB_ACTIONS, { key: 'notes2', label: 'Notes again', view: 'notes', churchView: null }];
    expect(overlappingActions(dupAction, HUB_TILES)).toEqual([{ key: 'notes2', destination: 'notes', same: 'action notes' }]);
    // Every door names a registered surface whose view and sub are its own,
    // so the access rule it is filtered by is the rule for the tab it opens.
    for (const a of HUB_ACTIONS) {
      if (!a.view) continue;
      const s = surfaceById[a.surface];
      expect(s, `${a.key} names no registered surface`).toBeTruthy();
      expect(s.view, `${a.key} opens ${a.view} but its surface is ${s.view}`).toBe(a.view);
      expect(s.sub || null, `${a.key} sub drifted from its surface`).toBe(a.churchView || null);
    }
  });

  it('draws only the doors this viewer may open, by the nav\'s own rule (DR-1196; a shut door is never drawn, DR-0330)', () => {
    const keys = (viewer) => actionsFor('photo', { viewer, surfaces: surfaceById }).map((a) => a.key);
    const visitor = keys({ signedIn: false });
    expect(visitor).not.toContain('vault');
    expect(visitor).not.toContain('crm');
    expect(visitor).toContain('notes');
    expect(visitor).toContain('recipes');
    const signedIn = keys({ signedIn: true });
    expect(signedIn).toContain('vault');
    expect(signedIn).toContain('library');
    expect(signedIn).not.toContain('crm');
    const family = keys({ signedIn: true, isFamilyMember: true });
    // The cameras are the tile under the welcome (DR-1237), never an action.
    expect(family).not.toContain('cameras');
    expect(HUB_ACTIONS.some((a) => a.view === 'cameras')).toBe(false);
    expect(family).toHaveLength(16);
    // The family-only doors (Inventory, Forecast, Academy, Scribe) sit past
    // the sixteenth for the family, so they are open but not drawn at any
    // density today: the density is the cut, never the key.
    expect(surfaceAccess(surfaceById.inventory, { signedIn: true, isFamilyMember: true }).allowed).toBe(true);
    expect(HUB_ACTIONS.findIndex((a) => a.key === 'inventory')).toBeGreaterThanOrEqual(16);
    // Reviewer mode is not a key (DR-0104): the family's CRM door leaves with it.
    const reviewer = keys({ signedIn: true, isFamilyMember: true, reviewerMode: true });
    expect(reviewer).not.toContain('crm');
    expect(reviewer).toContain('vault');
  });

  it('shows Notes and Create at every density, and each opens its real view (DR-1196)', () => {
    // Darrell, 2026-10-21, with the Hub on his phone: "Add notes and create to
    // the quick links." Notes is the Thinking Space; Create is the Creation
    // Workspace. Both must survive the airiest look, not only the densest.
    for (const d of HUB_DENSITIES) {
      const keys = actionsFor(d).map((a) => a.key);
      expect(keys, `${d} lost Notes`).toContain('notes');
      expect(keys, `${d} lost Create`).toContain('create');
    }
    const notes = HUB_ACTIONS.find((a) => a.key === 'notes');
    const create = HUB_ACTIONS.find((a) => a.key === 'create');
    expect(notes.label).toBe('Open Notes');
    expect(create.label).toBe('Open Create');
    expect(HOST.includes("view === 'notes'"), 'the Thinking Space route is gone').toBe(true);
    expect(HOST.includes("view === 'create'"), 'the Creation Workspace route is gone').toBe(true);
    const setView = vi.fn();
    render(createElement(LifeHub, hubProps({ setView })));
    const btn = (label) => [...container.querySelectorAll('button')].find((b) => (b.textContent || '').trim() === label);
    act(() => btn('Open Notes').click());
    expect(setView).toHaveBeenLastCalledWith('notes');
    act(() => btn('Open Create').click());
    expect(setView).toHaveBeenLastCalledWith('create');
  });

  it('and every action either routes somewhere real or lands on a record here', () => {
    for (const a of HUB_ACTIONS) {
      if (a.hub) {
        expect(codeOnly(HUB_SRC).includes(`panel === '${a.hub}'`), `${a.key} opens a panel the Hub does not render`).toBe(true);
      } else if (a.view) {
        expect(HOST.includes(`view === '${a.view}'`), `${a.key} routes to a missing view`).toBe(true);
      } else {
        expect(['focus', 'goal']).toContain(a.key);
      }
    }
  });
});

describe('the furniture stays furniture', () => {
  it('declares no width cap, so the words keep the width', () => {
    expect(HUB_SRC.includes('max-w-')).toBe(false);
  });

  it('sizes its own chrome in fixed units rather than with the reader’s text', () => {
    const chrome = HUB_SRC.match(/className=\{?[`"][^`"]*uppercase tracking-wider[^`"]*[`"]/g) || [];
    expect(chrome.length, 'no chrome control found to check').toBeGreaterThan(0);
    // rem, never px: a fixed-px size does not scale with the text-size control
    // and consistency-guard hard-fails any new one. The chrome stays SMALL, in
    // the same unit as the prose, so it never outgrows the words.
    for (const c of chrome) expect(c, c).toMatch(/text-\[0\.625rem\]/);
    // Small type, full-size thumb. The house target is 36px (ui-standards-set),
    // and the first version of this view used 32 — so the property checked here
    // is that no control declares a target BELOW it. Written as the property
    // rather than "every chrome class has min-h", which also caught a heading
    // that needs no thumb target at all.
    for (const m of HUB_SRC.match(/min-h-\[(\d+)px\]/g) || []) {
      expect(Number(m.match(/\d+/)[0]), m).toBeGreaterThanOrEqual(36);
    }
    expect(HUB_SRC, 'a fixed-px font size does not scale with the reader').not.toMatch(/text-\[\d+px\]/);
  });

  it('USES NO INLINE COLOR, so every surface follows the theme', () => {
    // An inline hex cannot be remapped per theme, which is how a midnight
    // accent once rendered at 2.84:1 on black (contrast-guard's founding bug).
    expect(HUB_SRC).not.toMatch(/style=\{\{[^}]*(color|background)/i);
  });

  it('keeps the tiles two-up on a phone and three-up above it', () => {
    expect(HUB_SRC).toMatch(/grid-cols-2 sm:grid-cols-3/);
  });
});

describe('the preference is remembered on the device, honestly', () => {
  it('writes the choice under a namespaced key', () => {
    act(() => setHomeView('current'));
    let stored = null;
    try { stored = localStorage.getItem(HOME_VIEW_KEY); } catch { /* blocked */ }
    expect(HOME_VIEW_KEY).toBe('poetech:home-view');
    expect(stored).toBe('current');
  });

  it('refuses a value it does not know', () => {
    act(() => setHomeView('whatever'));
    expect(getHomeView()).toBe('lifehub');
  });

  it('and says out loud that per-person means per-device here', () => {
    const src = readFileSync(join(ROOT, 'app', 'src', 'lib', 'home-view-prefs.js'), 'utf8');
    expect(src.replace(/\s*\n\s*\/\/\s*/g, ' ')).toMatch(/per person here means per device/i);
    expect(src).toMatch(/profile row|schema change/i);
  });
});

// EACH PERSON ARRANGES THEIR OWN LIFE HUB (DR-1201). Darrell, 2026-10-21:
// "edit our front screens so all sections can be edited by users to arrange as
// they please."
describe('the Life Hub is arranged by the person reading it', () => {
  const order = () => [...container.querySelectorAll('[data-testid^="hub-arrange-"][data-hidden]')].map((li) => li.getAttribute('data-testid').replace('hub-arrange-', ''));
  const clickId = async (id) => { await act(async () => { container.querySelector(`[data-testid="${id}"]`).click(); }); };
  afterEach(() => { try { localStorage.removeItem('poetech:home-hub-layout.v1'); } catch { /* blocked */ } });

  it('PROVEN TO CATCH: Arrange opens in place; a section moves up and the page follows; Hide hides it with a line and the way back; the standard order returns', async () => {
    render(createElement(LifeHub, hubProps()));
    await clickId('hub-arrange');
    expect(container.querySelector('[data-testid="hub-arrange-panel"]')).toBeTruthy();
    expect(order()).toEqual(['welcome', 'tiles', 'messages', 'focus', 'actions']);
    await clickId('hub-arrange-actions-up');
    await clickId('hub-arrange-actions-up');
    await clickId('hub-arrange-actions-up');
    expect(order()).toEqual(['welcome', 'actions', 'tiles', 'messages', 'focus']);
    // The page itself follows: Quick Actions now renders above the tiles.
    const html = container.innerHTML;
    expect(html.indexOf('Quick Actions')).toBeLessThan(html.indexOf('aria-label="Life Hub"'));
    await clickId('hub-arrange-tiles-show');
    await clickId('hub-arrange-done');
    expect(container.querySelector('nav[aria-label="Life Hub"]'), 'a hidden section still rendered').toBe(null);
    expect(container.querySelector('[data-testid="hub-hidden-line"]').textContent).toMatch(/^One section is hidden on this device\. Arrange$/);
    // Kept on this device.
    expect(JSON.parse(localStorage.getItem('poetech:home-hub-layout.v1')).hidden).toEqual(['tiles']);
    await clickId('hub-hidden-arrange');
    await clickId('hub-arrange-reset');
    expect(order()).toEqual(['welcome', 'tiles', 'messages', 'focus', 'actions']);
    expect(localStorage.getItem('poetech:home-hub-layout.v1')).toBe(null);
    expect(container.querySelector('nav[aria-label="Life Hub"]')).toBeTruthy();
  });

  it('the header stays: the Arrange control, the densities and Current View are never in the arrangeable list', async () => {
    render(createElement(LifeHub, hubProps()));
    await clickId('hub-arrange');
    expect(order()).not.toContain('header');
    expect(container.querySelector('[data-testid="hub-arrange"]')).toBeTruthy();
    const up = container.querySelector('[data-testid="hub-arrange-welcome-up"]');
    expect(up.disabled).toBe(true);
    expect(up.getAttribute('aria-label')).toBe('Move Welcome up');
  });
});
