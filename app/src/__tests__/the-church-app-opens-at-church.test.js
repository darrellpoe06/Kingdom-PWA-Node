// THE CHURCH APP OPENS AT CHURCH (DR-2411). Found live 2026-12-26: poetech.us/lovecorner/app/ with nothing after it
// showed "Welcome to Your PoeTech Family OS" to a visitor. Darrell, 2026-12-25: the church app must not say PoeTech.
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseNav, initialChurchView } from '../lib/nav-history.js';
import { onBareDoor } from '../lib/bare-door.js';
import { isTlcDoorContext } from '../lib/tlc-door.js';
import { getBusiness } from '../lib/business-registry.js';

const at = (path) => window.history.replaceState(null, '', path);
afterEach(() => at('/'));

describe('the church app opens at church', () => {
  it('its bare address, a stray word, and a link to PoeTech’s first page all open the church', () => {
    for (const q of ['', '?utm_source=text', '?view=nothing', '?view=overview']) {
      at(`/lovecorner/app/${q}`);
      expect(parseNav(window.location.search).view, q || 'bare').toBe('church');
      expect(initialChurchView(window.location.search)).toBe('home');
    }
  });
  it('a link to one lesson, or to Learn, still opens there', () => {
    at('/lovecorner/app/?view=church&sub=learn');
    expect(initialChurchView(window.location.search)).toBe('learn');
    at('/lovecorner/app/?view=learn');
    expect(parseNav(window.location.search)).toMatchObject({ view: 'church', churchView: 'learn' });
  });
  it('PoeTech still opens on its own first page, and so does a door opened by its name', () => {
    at('/poetech-app/');
    expect(parseNav(window.location.search).view).toBe('overview');
    at('/poetech-app/?view=books');
    expect(parseNav(window.location.search).view).toBe('books');
  });
  it('the app asks this one place which page opens first', () => {
    const shell = readFileSync(join(process.cwd(), 'src/poe-financial-mvp-v28.jsx'), 'utf8');
    const first = shell.slice(shell.indexOf('function getInitialView()'), shell.indexOf('function getInitialChurchView()'));
    expect(first).toContain('return parseNav(window.location.search).view;');
  });
});

// Looked at live the same morning: poetech.us/moore/app/ and poetech.us/tlc/app/ showed PoeTech's front page.
describe('Moore Divahs and TLC open as themselves at their plain address', () => {
  it('the path is the door, with or without a stray word after it', () => {
    for (const q of ['', '?utm_source=text']) {
      at(`/moore/app/${q}`);
      expect([onBareDoor('moore'), onBareDoor('tlc')]).toEqual([true, false]);
      at(`/tlc/app/${q}`);
      expect(isTlcDoorContext()).toBe(true);
    }
    expect(getBusiness('moore-divahs')).toBeTruthy();
    const boot = readFileSync(join(process.cwd(), 'src/main.jsx'), 'utf8');
    expect(boot).toMatch(/__isMooreDoor = __params\.get\('moore'\) === '1' \|\| onBareDoor\('moore'\)/);
    expect(boot).toMatch(/else if \(__isMooreDoor \|\|/);
  });
  it('a notification that names its page still lands on that page', () => {
    at('/moore/app/?view=messages&dm=x');
    expect(onBareDoor('moore')).toBe(false);
    at('/tlc/app/?view=messages');
    expect(isTlcDoorContext()).toBe(false);
  });
  it('PoeTech is never taken for either', () => {
    at('/poetech-app/');
    expect([onBareDoor('moore'), isTlcDoorContext()]).toEqual([false, false]);
  });
});
