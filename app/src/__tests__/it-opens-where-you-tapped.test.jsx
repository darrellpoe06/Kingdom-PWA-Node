// DR-2297, DR-0274, DR-0131 — Darrell, 2026-12-24: a document "opens at the bottom of the screen, but I can't see that",
// and "moving a person's visual to another part of the screen real fast... they get dizzy."
import { afterEach, describe, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import DocumentsDesk from '../modules/properties/DocumentsDesk.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
afterEach(() => {
  act(() => root?.unmount());
  document.body.innerHTML = '';
});
const door = { id: 'd1', address: '1 Sample Street', city: 'Champaign', state: 'IL', monthly_rent: 900, isRented: true };

describe('it opens where you tapped', () => {
  it('the paper opens inside the row that was tapped, and nothing moves the screen', () => {
    const jump = vi.fn();
    Element.prototype.scrollIntoView = jump;
    window.scrollTo = jump;
    const host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
    act(() => root.render(<DocumentsDesk door={door} tenancy={{ id: 't1', status: 'active' }} />));
    const button = [...host.querySelectorAll('button')].find((b) => b.textContent === 'Open');
    const row = button.closest('.border-b');
    const opened = () => host.querySelector('[data-testid="document-open"]');
    act(() => button.click());
    expect(row.contains(opened())).toBe(true);
    expect(button.textContent).toBe('Close');
    expect(jump).not.toHaveBeenCalled();
    act(() => button.click());
    expect(opened()).toBeNull();
    delete Element.prototype.scrollIntoView;
  });

  it('a picture opens under the picture that was tapped', () => {
    const src = readFileSync('src/modules/properties/DoorPictures.jsx', 'utf8');
    expect(src.indexOf('door-pictures-open')).toBeLessThan(src.indexOf('</ul>'));
    expect(src).not.toMatch(/scrollIntoView|scrollTo\(/);
    expect(readFileSync('src/modules/properties/DocumentsDesk.jsx', 'utf8')).not.toMatch(/scrollIntoView|scrollTo\(/);
  });
});
