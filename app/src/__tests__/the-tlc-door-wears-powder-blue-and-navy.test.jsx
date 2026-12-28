// @vitest-environment jsdom
// =============================================================================
// DR-2471 — the TLC door's approved direction: powder blue & navy, scheduling
// first, and care cards that are drawn only where they have a real place to open.
// =============================================================================
import { describe, it, expect, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { THEME_CSS, THEMES, TLC_DEFAULT_THEME } from '../lib/theme-css.js';
import { contrastRatio, scanContrast } from '../../../scripts/contrast-guard.mjs';
import { TLC_BRAND, TLC_TEAM, TLC_SERVICES } from '../lib/tlc-practice.js';
import { FAMILY_MINISTRIES, tlcClinicianLine } from '../lib/family-ministries.js';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TLC_CARE_CARDS, careCards, careCardsWaiting } from '../lib/tlc-home-cards.js';
import TlcHome from '../components/TlcHome.jsx';
import TlcWelcome from '../components/TlcWelcome.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const FIELD = '#FAFCFE';
const CARD = '#FFFFFF';
const TRAY = '#DCECF5';
const INK = '#183B56';
const MUTED = '#53617A';
const NAVY = '#183B56';
const ACCENT = '#1F5373';
const GOLD = '#C5A574';
const GOLD_TEXT = '#7A6230';

let root = null;
let container = null;
async function mount(el) {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => {
    root.render(el);
  });
  return container;
}
afterEach(async () => {
  if (root)
    await act(async () => {
      root.unmount();
    });
  if (container) container.remove();
  root = null;
  container = null;
});

describe('the palette, measured', () => {
  it('every text pairing clears WCAG AA, and champagne is never text', () => {
    for (const bg of [FIELD, CARD, TRAY]) {
      expect(contrastRatio(INK, bg)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(MUTED, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(ACCENT, bg)).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrastRatio('#FFFFFF', NAVY)).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(GOLD_TEXT, FIELD)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(INK, GOLD)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(GOLD, FIELD)).toBeLessThan(4.5); // why it is ornament only
  });

  it('the theme carries exactly these values, is the door default, and passes the guard', () => {
    const rules = THEME_CSS.replace(/\/\*[\s\S]*?\*\//g, ' ')
      .split('\n')
      .filter((l) => l.startsWith('[data-theme="tlcblue"]'))
      .join('\n');
    for (const hex of [FIELD, INK, MUTED, NAVY, ACCENT, TRAY, GOLD, GOLD_TEXT]) expect(rules, `${hex} missing`).toContain(hex);
    expect(TLC_DEFAULT_THEME).toBe('tlcblue');
    expect(THEMES.find((t) => t.key === 'tlcblue').color).toBe(FIELD);
    expect(
      THEMES.some((t) => t.key === 'tlc'),
      'ivory & forest must stay in the picker'
    ).toBe(true);
    const { themes, violations } = scanContrast();
    expect(themes.tlcblue).toBeTruthy();
    expect(violations.filter((v) => v.theme === 'tlcblue')).toEqual([]);
  });

  it('no true red and no dark page in the palette (DR-0099; the brief)', () => {
    const rules = THEME_CSS.split('\n')
      .filter((l) => l.startsWith('[data-theme="tlcblue"]'))
      .join('\n');
    expect(rules).not.toMatch(/#(B01E1E|FF0000|B3261E)/i);
    expect(rules).toContain('color-scheme:light');
  });
});

describe('the care cards are drawn only where they open something real', () => {
  it('the approved six, in the approved order', () => {
    expect(TLC_CARE_CARDS.map((c) => c.label)).toEqual([
      'My Appointments',
      'My Therapist & Care Team',
      'Forms & Documents',
      'Billing & Payments',
      'Resources & Wellness Tools',
      'Messages & Updates',
    ]);
  });

  it('with no client portal address: three cards, and the other three wait on the portal — never a dead card', () => {
    const have = { bookingUrl: TLC_BRAND.bookingUrl, portalUrl: '', onCareTeam: () => {}, onResources: () => {} };
    const cards = careCards(have);
    expect(cards.map((c) => c.id)).toEqual(['book', 'find-team', 'resources']);
    for (const c of cards) expect(Boolean(c.href) || typeof c.onOpen === 'function').toBe(true);
    expect(careCardsWaiting(have).map((c) => [c.id, c.needs])).toEqual([
      ['forms', 'portal'],
      ['billing', 'portal'],
      ['messages', 'portal'],
    ]);
  });

  it('with the portal address: all six, the three records cards opening the portal', () => {
    const cards = careCards({ bookingUrl: TLC_BRAND.bookingUrl, portalUrl: 'https://example.test/portal', onCareTeam: () => {}, onResources: () => {} });
    expect(cards.length).toBe(6);
    expect(cards.filter((c) => c.href === 'https://example.test/portal').map((c) => c.id)).toEqual(['forms', 'billing', 'messages']);
  });

  it('PROVEN-TO-CATCH: a portal address that is not https draws nothing', () => {
    expect(careCards({ portalUrl: 'javascript:alert(1)' })).toEqual([]);
    expect(careCards({ portalUrl: 'http://example.test' })).toEqual([]);
  });

  it('the shipped brand carries the practice\u2019s TherapyNotes portal, so the shipped home draws all six', () => {
    expect(TLC_BRAND.portalUrl).toMatch(/^https:\/\/www\.therapyportal\.com\/p\/[a-z0-9]+\/$/);
    expect(careCards({ bookingUrl: TLC_BRAND.bookingUrl, portalUrl: TLC_BRAND.portalUrl, onCareTeam: () => {}, onResources: () => {} })).toHaveLength(6);
  });
});

describe('the home and the welcome say what the practice approved', () => {
  it('scheduling a telehealth session is the first action on the home, and opens the live scheduler', async () => {
    await mount(
      createElement(TlcHome, {
        signedIn: true,
        name: 'Ada',
        tiles: careCards({ bookingUrl: TLC_BRAND.bookingUrl, onCareTeam: () => {}, onResources: () => {} }),
        hour: 9,
      })
    );
    const home = container.querySelector('[data-testid="tlc-home"]');
    const cta = home.querySelector('[data-testid="tlc-home-schedule"]');
    expect(home.querySelector('[aria-label="Schedule a session"]').textContent).toContain('Schedule a Telehealth Therapy Session');
    expect(cta.getAttribute('href')).toBe(TLC_BRAND.bookingUrl);
    const firstTile = home.querySelector('[data-testid^="tlc-home-tile-"]');
    expect(cta.compareDocumentPosition(firstTile) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(home.textContent).toContain('My Appointments');
    expect(home.textContent).not.toContain('Billing & Payments');
  });

  it('the refinements hold: telehealth only, the team line, the guest line, the kept lines (DR-2471)', async () => {
    expect(TLC_BRAND.tagline).toBe('Real Solutions for Real Life.');
    expect(TLC_BRAND.blurb).toBe('Connect with our team of licensed mental health professionals.');
    await mount(createElement(TlcHome, { tiles: [], hour: 9 }));
    const text = container.textContent;
    expect(text).toContain('Sign in to manage your appointments, connect with your care team, and access your wellness resources.');
    expect(text).not.toContain('keep your place in your lessons');
    expect(text).not.toMatch(/in[- ]person/i);
    expect(text).not.toContain('Christina Poe');
    // the scheduling card is a light card with the video mark and one navy button
    const card = container.querySelector('[data-testid="tlc-home-schedule"]');
    expect(card.className).toContain('bg-white');
    expect(card.className).not.toContain('bg-[#1A1815]');
    expect(card.textContent).toContain('Schedule a Telehealth Therapy Session');
    expect(card.querySelector('svg'), 'the video visit mark').toBeTruthy();
  });

  it('Christ-centered care is offered, never required, in words on both screens', async () => {
    await mount(createElement(TlcHome, { tiles: [] }));
    for (const line of ['Therapy \u2022 Support \u2022 Growth', 'Compassionate, Culturally Responsive Mental Health Care'])
      expect(container.textContent).toContain(line);
    expect(container.textContent).toContain('Christ-Centered if Desired');
    expect(container.textContent).toContain('They are never required. Everyone is welcome.');
    await act(async () => {
      root.unmount();
    });
    container.remove();
    await mount(createElement(TlcWelcome));
    const w = container.textContent;
    for (const line of ['Therapy \u2022 Support \u2022 Growth', 'Compassionate, Culturally Responsive Mental Health Care', 'Christ-Centered if Desired'])
      expect(w).toContain(line);
  });
});

describe('a practice with a team, by telehealth (the practice, 2026-12-28)', () => {
  it('Christina Poe, LCSW stays an active treating clinician among the team; the count is counted, not typed', () => {
    expect(TLC_TEAM[0].name).toBe('Christina Poe, LCSW');
    expect(TLC_TEAM).toHaveLength(7);
    expect(FAMILY_MINISTRIES.tlc.clinicians).toBe(TLC_TEAM.length);
    expect(tlcClinicianLine()).toBe('7-clinician team');
    // the brand speaks of the team, not of one clinician
    expect(TLC_BRAND.blurb).toBe('Connect with our team of licensed mental health professionals.');
  });

  it('no TLC entry point says in-person or centers the practice on one clinician', () => {
    const read = (f) => readFileSync(join(process.cwd(), 'src/__tests__', f), 'utf8');
    for (const f of [
      '../components/Practice.jsx',
      '../components/PromoBanners.jsx',
      '../components/MooreDoor.jsx',
      '../lib/family-ministries.js',
      '../lib/tlc-practice.js',
      '../components/TlcPublicDoor.jsx',
      '../components/TlcHome.jsx',
      '../components/TlcWelcome.jsx',
      '../../public/tlc/index.html',
      '../../tlc/app/index.html',
      '../../public/manifest-tlc.webmanifest',
    ]) {
      const src = read(f)
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .split('\n')
        .filter((l) => !/^\s*(\/\/|\*|\{\/\*|<!--)/.test(l))
        .join('\n');
      const tlcOnly =
        f.includes('PromoBanners') || f.includes('family-ministries') || f.includes('MooreDoor')
          ? src
              .split('\n')
              .filter((l) => /tlc|TLC|therap/i.test(l))
              .join('\n')
          : src;
      expect(/(?<!signed-)\bin[- ]person\b/i.test(tlcOnly), `${f} still says in-person`).toBe(false);
      expect(/Christina Poe, LCSW \+/.test(src), `${f} still centers one clinician`).toBe(false);
    }
    expect(FAMILY_MINISTRIES.tlc.modes).toBe('by telehealth');
    // she stays a provider a new inquiry can name
    expect(read('../components/Practice.jsx')).toContain('<option value="christina">');
  });

  it('every appointment a client can book is named telehealth', () => {
    expect(TLC_SERVICES).toHaveLength(6);
    for (const svc of TLC_SERVICES) expect(svc.desc, svc.name).toMatch(/^Telehealth · /);
  });

  it('faith integration is offered, never required, wherever it is named', () => {
    expect(TLC_BRAND.faithLine).toMatch(/available if you want them/);
    expect(TLC_BRAND.faithLine).toMatch(/never required/);
    for (const s of TLC_SERVICES) if (/faith/i.test(s.for)) expect(s.for, s.name).toMatch(/if desired/);
    expect(FAMILY_MINISTRIES.tlc.tagline).toMatch(/if desired/);
  });
});

describe('TLC keeps its own identity', () => {
  it('obeys only the light powder-blue look inside the door; a saved family palette is ignored', async () => {
    const t = await import('../lib/theme-css.js');
    t.setThemeScope('tlc', t.TLC_DEFAULT_THEME);
    try {
      for (const other of ['night', 'midnight', 'cream', 'lovecorner', 'tlc']) {
        localStorage.setItem('poe-theme-pref:tlc', other);
        expect(t.readThemePref()).toBe('tlcblue');
      }
      expect(t.themesForScope().map((x) => x.key)).toEqual(['tlcblue']);
    } finally { t.setThemeScope(''); localStorage.clear(); }
    expect(t.themesForScope()).toHaveLength(t.THEMES.length);
  });
  it('repeats every powder-blue rule one attribute deeper, so a nested TLC screen beats a dark family theme', async () => {
    const { THEME_CSS } = await import('../lib/theme-css.js');
    const lines = THEME_CSS.split('\n');
    const base = lines.filter((l) => l.startsWith('[data-theme="tlcblue"]'));
    expect(base.length).toBeGreaterThan(50);
    expect(lines.filter((l) => l.startsWith('[data-theme] [data-theme="tlcblue"]'))).toHaveLength(base.length);
  });
});

describe('a text-color repaint touches text color only', () => {
  // A navy Save button went navy-on-navy: `[style*="color: …"]` also matches `outline-color:` and `border-color:`.
  it('matches an inline `color` and never outline, border or background color', () => {
    const selectors = THEME_CSS.split('\n')
      .filter((l) => l.startsWith('[data-theme="tlcblue"] [style'))
      .map((l) => l.slice(0, l.indexOf('{')));
    expect(selectors).toHaveLength(4);
    const box = document.createElement('div');
    box.setAttribute('data-theme', 'tlcblue');
    const el = document.createElement('button');
    box.appendChild(el);
    document.body.appendChild(box);
    const hits = (style) => {
      el.setAttribute('style', style);
      return selectors.some((s) => el.matches(s));
    };
    for (const rgb of ['184, 88, 56', '90, 110, 61', '90, 87, 81', '26, 24, 21']) {
      expect(hits(`color: rgb(${rgb});`), rgb).toBe(true);
      expect(hits(`margin: 0px; color: rgb(${rgb});`), rgb).toBe(true);
      for (const other of ['outline-color', 'border-color', 'background-color'])
        expect(hits(`${other}: rgb(${rgb});`), `${other} ${rgb}`).toBe(false);
    }
    box.remove();
  });
});
