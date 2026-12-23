// =============================================================================
// ZERO DOORS IS SAID ONLY WHEN THE BOOKS SAID ZERO (DR-2263)
// =============================================================================
// Darrell 2026-12-23, over real doors: "What happened to the doors".
// =============================================================================
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import RealEstateDoor from '../components/RealEstateDoor.jsx';
import { doorState } from '../lib/real-estate-door.js';
import { __resetSyncFreshness, markSynced, markSyncFailed, registerResync } from '../lib/sync-freshness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root, host;
const show = async (rentals) => {
  if (!root) {
    host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
  }
  await act(async () => root.render(<RealEstateDoor state={doorState({ rentals, entities: [] })} scoped={false} />));
};
beforeEach(() => __resetSyncFreshness());
afterEach(async () => {
  vi.useRealTimers();
  if (root) await act(async () => root.unmount());
  host?.remove();
  root = host = null;
});

describe('the Real Estate tab before, during and after the read', () => {
  it('PROVEN TO CATCH: nothing has answered yet, so no zero is shown', async () => {
    await show([]);
    expect(host.textContent).toMatch(/Bringing in your homes/);
    expect(host.textContent).not.toMatch(/0 doors|\$0|No property is on the books/);
  });

  it('a read that failed says so, says nothing was deleted, and tries again by itself', async () => {
    vi.useFakeTimers();
    const again = vi.fn(async () => {});
    registerResync('rentals', again);
    await show([]);
    await act(async () => markSyncFailed('rentals'));
    expect(host.textContent).toMatch(/did not load.*Nothing has been deleted/);
    await act(async () => vi.advanceTimersByTimeAsync(3100));
    expect(again).toHaveBeenCalledTimes(1);
    await act(async () => host.querySelector('button').dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(again).toHaveBeenCalledTimes(2);
  });

  it('an answered read of none is honestly none, and homes on the device show at once', async () => {
    await show([]);
    await act(async () => markSynced('rentals', { rows: 0 }));
    expect(host.textContent).toMatch(/0 doors/);
    await act(async () => markSyncFailed('rentals'));
    await show([{ id: 'a', name: '1 Sample Way', status: 'paying', rent: 900 }]);
    expect(host.textContent).toMatch(/1 door/);
  });

  it('homes are read before every other table, not after', () => {
    const src = readFileSync(join(process.cwd(), 'src/poe-financial-mvp-v28.jsx'), 'utf8');
    expect(src.indexOf('await rentalsSync.initialSync(')).toBeGreaterThan(0);
    expect(src.indexOf('await rentalsSync.initialSync(')).toBeLessThan(src.indexOf('for (const t of tables) {'));
  });
});
