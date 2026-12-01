// @vitest-environment node
// =============================================================================
// the Learn tab opens Learn's front page (DR-1709)
// =============================================================================
// Darrell, 2026-12-01, from the live app with the ALL menu open ON Learn:
// "Clicking the learn tab does not take a user to the same front page...!!!!!!!"
//
// THE CAUSE, in one line of the shell. The menu tile and the tab strip both end
// in `setChurchView(id)`. Tapping the tab you are ALREADY on -- and the menu
// marks it as current, `aria-current="page"` + `lch-tile-on` -- sets that state
// to the value it already holds, so React bails out of the render and the Learn
// surface is never touched. The menu closes, so the tap LOOKS like it worked.
//
// So the tap now ASKS Learn for its front page (lib/learn-home.js), and the two
// Learn surfaces take the request: the Learning Zone door (LearnDiscoverEntry)
// and Learn Studio, which closes the open lesson, the shelf, the course and the
// search box. The saved place is deliberately NOT cleared -- going home is not
// forgetting, and "pick up where you left off" is the way back.
// =============================================================================
import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { requestLearnHome, subscribeLearnHome, takePendingLearnHome, resetLearnHome } from '../lib/learn-home.js';

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(join(SRC, rel), 'utf8');

describe('the request store', () => {
  beforeEach(() => resetLearnHome());

  it('tells every live listener, and a live listener consumes the request (DR-1499)', () => {
    let told = 0;
    subscribeLearnHome(() => {
      told += 1;
    });
    requestLearnHome();
    expect(told).toBe(1);
    // Consumed: it must NOT replay into the next Learn that mounts, or a tap two
    // screens ago closes a lesson the reader just opened from a link.
    expect(takePendingLearnHome()).toBe(false);
  });

  it('holds the request for a Learn that mounts after the tap, once only', () => {
    requestLearnHome(); // nothing listening yet
    expect(takePendingLearnHome()).toBe(true);
    expect(takePendingLearnHome()).toBe(false);
  });

  it('one listener throwing never blocks the rest', () => {
    let reached = false;
    subscribeLearnHome(() => {
      throw new Error('this listener is broken');
    });
    subscribeLearnHome(() => {
      reached = true;
    });
    expect(() => requestLearnHome()).not.toThrow();
    expect(reached).toBe(true);
  });

  it('unsubscribes', () => {
    let told = 0;
    const off = subscribeLearnHome(() => {
      told += 1;
    });
    off();
    requestLearnHome();
    expect(told).toBe(0);
  });
});

describe('PROVEN TO CATCH: the old behaviour was a tap that changed nothing', () => {
  // Each assertion below fails if its wiring is reverted to what shipped before.
  it('the Love Corner menu and bar ask for the front page before setting the tab', () => {
    const header = read('components/shell/LoveCornerHeader.jsx');
    expect(header).toContain("from '../../lib/learn-home.js'");
    // go() is the one dispatcher behind both the ALL menu tiles and the bar.
    const go = header.split('const go = (id) => {')[1].split('};')[0];
    expect(go).toContain("if (id === 'learn') requestLearnHome();");
    expect(go).toContain('setChurchView(id)');
  });

  it('the church tab strip asks too, so both roads behave the same', () => {
    const shell = read('poe-financial-mvp-v28.jsx');
    expect(shell).toContain("from './lib/learn-home.js'");
    expect(shell).toContain("if (id === 'learn') requestLearnHome(); setChurchView(id);");
  });

  it('Learn Studio closes what navigation owns, and nothing else', () => {
    const studio = read('components/learn-studio/LearnStudio.jsx');
    expect(studio).toContain("from '../../lib/learn-home.js'");
    const effect = studio.split('const goHome = () => {')[1].split('};')[0];
    for (const call of ['setOpen(null)', 'setShelf(null)', 'setCourseKey(null)', "setQuery('')"]) expect(effect, call).toContain(call);
    // The place record is the way BACK. Clearing it here would turn "go to the
    // front page" into "lose your place", which is the opposite of the ask.
    expect(effect).not.toContain('clearPlace');
    expect(studio).toContain('takePendingLearnHome()');
  });

  it('the Learning Zone door returns to the Zone, however deep the reader went', () => {
    const entry = read('components/learn-discover/LearnDiscoverEntry.jsx');
    expect(entry).toContain("from '../../lib/learn-home.js'");
    // NOT a bare search for setMode('discover'): the back button has always
    // contained that, so the loose assertion passed with the subscription torn
    // out (measured 2026-12-01, the revert it failed to catch). The listener
    // ITSELF has to be the thing that goes home.
    expect(entry).toContain("const home = () => setMode('discover');");
    expect(entry).toContain('subscribeLearnHome(home)');
    expect(entry).toContain('takePendingLearnHome()');
  });

  it('the menu really does mark the tab the reader is already on', () => {
    // The premise the whole fix rests on: the tile Darrell tapped was current.
    const menus = read('components/shell/LoveCornerMenus.jsx');
    expect(menus).toContain("aria-current={churchView === id ? 'page' : undefined}");
  });
});
