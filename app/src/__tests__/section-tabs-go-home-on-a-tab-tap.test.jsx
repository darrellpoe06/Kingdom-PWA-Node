// =============================================================================
// SectionTabs goes home when the surface is asked for its front page (DR-1710)
// =============================================================================
// Darrell, 2026-12-01, after the Learn-only first pass: "Records?!!!!!!! Fix
// it...." My Record keeps its section in this shared strip, so tapping the tab
// he was already on left him wherever he had wandered -- the same dead tap as
// Learn, on the 57 surfaces that mount SectionTabs.
//
// The source assertions in a-tab-tap-opens-its-front-page.test.js pin the
// WIRING. This one mounts the real primitive and proves the BEHAVIOUR: drive the
// strip off its default, ask, and it must come back. A reset that only looks
// right in source is the thing this repo keeps catching (DR-0076 section 3).
// =============================================================================
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import SectionTabs from '../components/SectionTabs.jsx';
import { requestSurfaceHome, resetSurfaceHome } from '../lib/surface-home.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// The documented shape: { id, label, icon?, render } (SectionTabs.jsx:22).
const SECTIONS = [
  { id: 'record', label: 'Record', render: () => createElement('p', null, 'the record') },
  { id: 'shelf', label: 'Shelf', render: () => createElement('p', null, 'the shelf') },
  { id: 'covenant', label: 'Covenant', render: () => createElement('p', null, 'the covenant') },
];

let host = null;
let root = null;

function mount(props = {}) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => {
    root.render(createElement(SectionTabs, { sections: SECTIONS, ariaLabel: 'My church record', idBase: 'probe', defaultId: 'record', ...props }));
  });
  return host;
}

/** The id of the tab the strip currently shows as selected. */
function selected(el) {
  const on = [...el.querySelectorAll('[role="tab"]')].find((b) => b.getAttribute('aria-selected') === 'true');
  return on ? on.textContent.trim().toLowerCase() : null;
}

function tap(el, label) {
  const btn = [...el.querySelectorAll('[role="tab"]')].find((b) => b.textContent.trim() === label);
  act(() => {
    btn.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  });
}

describe('SectionTabs answers the ask', () => {
  beforeEach(() => resetSurfaceHome());
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  it('comes back to its defaultId after the reader wandered off it', () => {
    const el = mount();
    expect(selected(el)).toBe('record');
    tap(el, 'Covenant');
    expect(selected(el)).toBe('covenant');
    act(() => requestSurfaceHome());
    expect(selected(el)).toBe('record'); // My Record's own front page
  });

  it('goes to the FIRST section when the surface declares no default', () => {
    const el = mount({ defaultId: null });
    tap(el, 'Shelf');
    expect(selected(el)).toBe('shelf');
    act(() => requestSurfaceHome());
    expect(selected(el)).toBe('record'); // the first, which is what the initialiser picks
  });

  it('the bug, reproduced: with nothing asking, the strip keeps the reader there', () => {
    // NOT labelled proven-to-catch, because asserting that nothing changes when
    // nothing happens proves nothing. The real proof is the REVERT, run before
    // this shipped: tearing subscribeSurfaceHome out of SectionTabs fails two of
    // these four cases (recorded in DR-1710). This case only pins the shape of
    // the old behaviour -- the tap bailed out of the shell's render, so nothing
    // ever reached this strip and it kept the section the reader wandered to.
    const el = mount();
    tap(el, 'Covenant');
    expect(selected(el)).toBe('covenant');
  });

  it('a controlled strip is left to its owner', () => {
    // activeId wins over inner state, so the ask must not yank a panel the
    // surface itself is driving.
    const el = mount({ activeId: 'covenant' });
    expect(selected(el)).toBe('covenant');
    act(() => requestSurfaceHome());
    expect(selected(el)).toBe('covenant');
  });
});
