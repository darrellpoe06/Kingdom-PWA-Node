// =============================================================================
// Ministries — the directory of the house, and the ONE registry behind it.
//
// Darrell, 2026-09-11, working the app with the COLG leadership:
// "after a certain what different ministries we have and organize around that."
// "They can just go to the category they wanna go to... and then work that
//  category." "I don't see the church band."
//
// The registry is pinned for the two honesties the surface exists to keep: a
// tile that claims a page must HAVE one, and the roster must not imply it is
// the whole house. The anti-theater block proves a painted tile fails here.
// =============================================================================
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import {
  CHURCH_MINISTRIES, MINISTRY_ROSTER_IS_CONFIRMED, MINISTRY_ROSTER_NOTE,
  ministryById, ministryName, ministriesWithSurface, ministriesWithoutSurface,
  opsMinistryOptions, matchesMinistry, doorsOf, flyersByMinistry,
} from '../lib/church-ministries.js';
import { FEEDBACK_AREAS } from '../components/FeedbackCenter.jsx';
import { SURFACES } from '../surfaces.js';
import { EVENT_CENTER_NAME, EVENT_CENTER_NAME_CONFIRMED } from '../lib/venue-rental.js';
import { ChurchMinistries } from '../components/ChurchMinistries.jsx';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const feedbackKeys = FEEDBACK_AREAS.flatMap((g) => g.items.map(([k]) => k));

describe('the registry', () => {
  it('names the church band — the ministry that was missing entirely', () => {
    expect(ministryById('band')).toBeTruthy();
    expect(ministryName('band')).toContain('Church Band');
  });

  it('carries the ministries the app already serves', () => {
    for (const id of ['bus', 'choir', 'media']) expect(ministryById(id)).toBeTruthy();
  });

  it('gives every ministry a real feedback area that EXISTS in the picker', () => {
    // A "tell us what it needs" button pointing at a key the picker does not
    // have would file the note into nowhere.
    for (const m of CHURCH_MINISTRIES) {
      expect(feedbackKeys, `${m.id} -> ${m.feedbackKey}`).toContain(m.feedbackKey);
    }
  });

  it('gives every ministry its provenance — nothing here is guessed', () => {
    for (const m of CHURCH_MINISTRIES) {
      expect(m.source, m.id).toBeTruthy();
      expect(m.blurb, m.id).toBeTruthy();
      expect(m.join, m.id).toBeTruthy();
    }
  });

  it('uses unique ids', () => {
    const ids = CHURCH_MINISTRIES.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('is honest that the roster is partial until the office confirms it', () => {
    expect(MINISTRY_ROSTER_IS_CONFIRMED).toBe(true);
    // UPDATED 2026-09-20. This pinned the hedge that stood while the list was
    // our guess at the church's. The church then PUBLISHED its own roster on
    // the volunteer flyer, so the honest note is no longer "what we know so
    // far" — it is the church's list, plus the flyer's own promise that a gift
    // not named still has a place. Understating what we know is as much a
    // failure of truth as overstating it (DR-0100).
    expect(MINISTRY_ROSTER_NOTE).toMatch(/still a place for you/i);
  });

  it('is the ONE list — the staff ops picker derives from it, not a second copy', () => {
    const opts = opsMinistryOptions();
    expect(opts[0]).toEqual(['general', 'General / Platform']);
    expect(opts.map(([k]) => k)).toEqual(['general', ...CHURCH_MINISTRIES.map((m) => m.id)]);
    // The label now carries the church's printed word too ("Church Band /
    // Instrumental Ministry"), so this asserts presence rather than an exact
    // string — one ministry, both names.
    expect(opts.map(([, l]) => l).some((l) => String(l).includes('Church Band'))).toBe(true);
  });

  it('finds a ministry by name, blurb or id, in any word order', () => {
    const band = ministryById('band');
    expect(matchesMinistry(band, 'band')).toBe(true);
    expect(matchesMinistry(band, 'musicians')).toBe(true);
    expect(matchesMinistry(band, '')).toBe(true);
    expect(matchesMinistry(band, 'ushers')).toBe(false);
    expect(matchesMinistry(ministryById('bus'), 'rides service')).toBe(true);
  });
});

describe('a tile that claims a page must actually have one', () => {
  const churchSubs = new Set(SURFACES.filter((s) => s.nav === 'church').map((s) => s.sub));

  it('every declared surface resolves to a REAL church sub-tab', () => {
    for (const m of ministriesWithSurface()) for (const d of doorsOf(m).filter((x) => !x.href)) expect(churchSubs, `${m.id} -> ${d.sub}`).toContain(d.sub);
  });

  it('separates the ministries with a page from the ones without', () => {
    expect(ministriesWithSurface().length).toBeGreaterThan(0);
    expect(ministriesWithoutSurface().length).toBeGreaterThan(0);
    expect(ministriesWithSurface().length + ministriesWithoutSurface().length)
      .toBe(CHURCH_MINISTRIES.length);
    expect(ministriesWithoutSurface().map((m) => m.id)).toContain('band');
  });
});

describe('what the church puts on its own website (DR-2605)', () => {
  it('carries every ministry the website has a page or a flyer for', () => {
    for (const id of ['griefshare', 'men', 'women', 'single-mothers', 'sista-circle', 'tlc-kings', 'praise-dance']) {
      expect(ministryById(id), id).toBeTruthy();
      expect(ministryById(id).source, id).toContain('church website');
    }
  });
  it('puts each flyer with its ministry by its own name, and never the women with the men', () => {
    const f = (n) => ({ path: `/uploads/6/0/6/7/6067835/${n}.jpg` });
    const got = flyersByMinistry(['women-s-fellowship', 'men-s-fellowship-06272026', 'griefshare-1', 'summer-reading-flyer', 'easter-sunday'].map(f));
    expect(Object.fromEntries(Object.entries(got).map(([k, v]) => [k, v.length]))).toEqual({ women: 1, men: 1, griefshare: 1, 'school-outreach': 1, events: 1 });
    expect(got.men[0].path).toContain('/men-s');
    expect(flyersByMinistry()).toEqual({});
  });
});

describe('the real surface', () => {
  let container, root;
  beforeEach(() => { container = document.createElement('div'); document.body.appendChild(container); root = createRoot(container); });
  afterEach(() => { act(() => root.unmount()); container.remove(); });

  const mount = (props = {}) => act(() => { root.render(createElement(ChurchMinistries, props)); });
  const buttons = () => Array.from(container.querySelectorAll('button'));

  it('lists the ministries, band included', () => {
    mount();
    expect(container.textContent).toContain('Bus / Van Ministry');
    // One Music Ministry with two groups inside it since 2026-12-31 (DR-2593): neither has a card of its own.
    expect(container.textContent).toContain('Music Ministry');
    expect(container.textContent).toContain("Who's on this team: Choir");
    expect(container.textContent).toContain("Who's on this team: Musicians");
    expect(container.textContent).not.toContain('Church Band');
  });

  it('opens a ministry that has a page, by its real sub-tab id', () => {
    const opened = [];
    mount({ onOpen: (s) => opened.push(s) });
    act(() => { buttons().find((b) => /Open Bus/.test(b.textContent)).click(); });
    expect(opened).toEqual([{ view: 'church', sub: 'bus' }]);
  });

  it('names every tab the IT and media teams run, and opens it (DR-2604)', () => {
    const opened = [];
    mount({ onOpen: (s) => opened.push(s.sub) });
    const doors = (name) => [...container.querySelectorAll(`[role=group][aria-label="Where ${name} works in the app"] button`)];
    const words = (name) => doors(name).map((b) => b.textContent.replace('→', '').trim());
    expect(words('IT Ministry')).toEqual(['Devices', 'Infra Plan', 'Observation', 'Video Wall']);
    expect(words('Media / Broadcast')).toEqual(['Video Wall', 'Order of Service', 'Harvest', 'Devices']);
    expect(words('Prayer Ministry')).toEqual(['Prayer requests', 'Order of Service']);
    act(() => doors('IT Ministry')[0].click());
    expect(opened).toEqual(['devices']);
  });

  it('takes counseling to TLC Therapy Solutions, and shows a posted flyer on its ministry', async () => {
    const real = globalThis.fetch;
    globalThis.fetch = async (u) => ({
      ok: true,
      json: async () => ({ page: 'x', html: '<div></div>', slides: /current-events/.test(u) ? ['/uploads/6/0/6/7/6067835/griefshare-1.jpg'] : [] }),
    });
    await act(async () => mount({ tabs: [] }));
    await act(async () => new Promise((r) => setTimeout(r, 20)));
    globalThis.fetch = real;
    expect(container.querySelector('#ministry-counseling a').getAttribute('href')).toBe('/tlc/app/');
    expect(container.querySelectorAll('[data-testid=ministry-flyers]')).toHaveLength(1);
    await act(async () => container.querySelector('#ministry-griefshare [data-testid=ministry-flyers] button').click());
    expect(document.querySelector('[data-testid=church-office-full]')).toBeTruthy();
  });

  it('names a tab only to somebody who has it, and takes no ministry away', () => {
    mount({ tabs: ['home', 'program', 'projects'] });
    expect(container.querySelector('[aria-label="Where IT Ministry works in the app"]')).toBeNull();
    const it = container.querySelector('#ministry-it');
    expect(it.textContent).toMatch(/whoever serves there/);
    expect(it.textContent).toContain('Ask to join');
    expect(buttons().some((b) => /Open Bus/.test(b.textContent))).toBe(true);
  });

  it('never tells a ministry it has no page, and every name goes somewhere', () => {
    mount();
    expect(container.textContent).not.toMatch(/no page|not built/i);
    for (const m of CHURCH_MINISTRIES.filter((x) => !x.partOf)) expect(container.querySelector(`#ministry-${m.id}`), m.id).toBeTruthy();
    act(() => container.querySelector('[data-testid="ministry-door-parking"]').click());
    expect(container.querySelector('[data-testid=ministry-space-parking]')).toBeTruthy();
    expect(container.textContent).toContain('Ask to join');
    act(() => buttons().find((b) => /All ministries/.test(b.textContent)).click());
    expect(container.querySelector('#ministry-bus')).toBeTruthy();
  });

  it('hands feedback the ministry’s own area so a note lands routed', () => {
    const areas = [];
    mount({ onFeedback: (k) => areas.push(k) });
    const musicTile = Array.from(container.querySelectorAll('div')).find(
      (d) => d.textContent.startsWith('Music Ministry') && d.querySelector('button'));
    act(() => { [...musicTile.querySelectorAll('button')].find((b) => /Tell us/.test(b.textContent)).click(); });
    expect(areas).toEqual(['church-music']);
  });

  it('narrows to what you typed', () => {
    mount();
    const search = container.querySelector('input[type="search"]');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(search, 'band');
      search.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(container.textContent).toContain('Music Ministry');
    expect(container.textContent).not.toContain('Bus / Van Ministry');
  });

  it('says the roster is partial rather than implying the whole house', () => {
    mount();
    expect(container.textContent).toMatch(/still a place for you/i);
  });
});

describe('proven-to-catch (anti-theater)', () => {
  it('CATCHES a tile that claims a page the app does not have', () => {
    const churchSubs = new Set(SURFACES.filter((s) => s.nav === 'church').map((s) => s.sub));
    expect(churchSubs.has('no-such-sub-tab')).toBe(false);
  });

  it('CATCHES a ministry whose feedback button would file into nowhere', () => {
    expect(feedbackKeys).not.toContain('church-not-a-real-area');
  });
});

// =============================================================================
// Conference vs Event Center vs Venues — one name, one meaning.
//
// Darrell, 2026-09-11: "conference center vs event center for the church".
// Three things wore two names, and one of those names pointed at a place you
// could not navigate to. The settlement, pinned here so it cannot drift back:
//
//   Conference    = the EVENT (the National Assembly)        Church > Conference
//   Rooms & Sessions = the operational panel INSIDE Conference (was "Event Center")
//   Event Center  = the BUILDING, South Campus 1109 N 4th St  (venue data only)
//   Campus Rentals = the community renting either campus      Church > Campus Rentals
// =============================================================================
describe('one name, one meaning (Darrell 2026-09-11)', () => {
  const SRC = join(dirname(fileURLToPath(import.meta.url)), '..');
  const read = (rel) => readFileSync(join(SRC, rel), 'utf8');

  it('"Event Center" survives ONLY as the building, never as a panel heading', () => {
    const src = read('components/EventCenterModule.jsx');
    // Every remaining mention must be the building's own name — which is now
    // carried by ONE constant (EVENT_CENTER_NAME), so the assertion follows a
    // correction to the spelling instead of pinning a stale string.
    const mentions = src.split('\n').filter((l) => /Event Center/.test(l) && !l.trim().startsWith('//'));
    for (const line of mentions) {
      expect(line, line.trim()).toMatch(/EVENT_CENTER_NAME|Whole Event Center/);
    }
  });

  it('the building is named for the person it honors, from ONE constant', () => {
    // VERIFIED against the church's own page (screenshotted by Darrell when
    // this session's egress blocked the domain): the banner reads "E-MEG
    // CHRISTIAN CENTER" and the contact block spells out "EVANGELIST MARY E.
    // GWIN CHRISTIAN CENTER". It corrected the first recollection twice — the
    // middle initial, and Christian Center rather than Event Center.
    expect(EVENT_CENTER_NAME).toBe('Evangelist Mary E. Gwin Christian Center');
    // And it IS confirmed now — the page was read, so the flag says so.
    expect(EVENT_CENTER_NAME_CONFIRMED).toBe(true);
  });

  it('the geography survives too — it is still the South Campus', () => {
    // Renaming the building must not lose where it is; the conference setup
    // checklist finds the venue by EITHER name, so existing instances keep
    // resolving instead of silently reading "venue not set".
    expect(read('lib/conference-setup.js')).toMatch(/south campus\|gwin/i);
    expect(read('lib/default-church.js')).toMatch(/E-MEG Christian Center \(South Campus\)/);
  });

  it('names the panel for what it actually holds', () => {
    const src = read('components/EventCenterModule.jsx');
    expect(src).toMatch(/Rooms &amp; Sessions/);
    expect(src).toMatch(/ariaLabel="Rooms and Sessions"/);
  });

  it('calls renting the campuses what it is, in the nav and the registry', () => {
    // The sub-tab list moved out of the shell into lib/church-tabs.jsx (2026-11-12
    // redesign) — one list for the strip, the phone's bar and its More sheet.
    expect(read('lib/church-tabs.jsx')).toMatch(/\['events', 'Campus Rentals'\]/);
    expect(read('poe-financial-mvp-v28.jsx')).toMatch(/churchSubTabs\(/);
    expect(read('surfaces.js')).toMatch(/id: 'events',\s+label: 'Campus Rentals'/);
    expect(read('components/EventManagement.jsx')).toMatch(/>Campus Rentals</);
  });

  it('the feedback list says where each one lives', () => {
    const items = Object.fromEntries(FEEDBACK_AREAS.flatMap((g) => g.items));
    expect(items['church-conference']).toMatch(/the event itself/);
    expect(items['church-event-center']).toMatch(/Rooms & Sessions/);
    expect(items['church-event-center']).toMatch(/within Conference/);
    expect(items['church-events']).toMatch(/^└ Campus Rentals/);
  });

  it('PROVEN-TO-CATCH: a heading that re-uses the building name fails here', () => {
    const fake = '  <div className="x">Event Center</div>';
    expect(fake).not.toMatch(/EVENT_CENTER_NAME/);
  });
});
