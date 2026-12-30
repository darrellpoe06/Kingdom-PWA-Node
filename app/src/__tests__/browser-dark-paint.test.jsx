// @vitest-environment jsdom
// Darrell 2026-12-25, Poe Properties in Samsung's browser: "Colors are all black... only the
// text changes... fix it!!!!!!" The browser was painting its own dark mode over the page.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import BrowserDarkNote from '../components/BrowserDarkNote.jsx';
import { THEME_CSS } from '../lib/theme-css.js';

const src = (f) => readFileSync(join(process.cwd(), 'src', f), 'utf8');
const SAMSUNG = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box;
let root;
const cleanup = () => {
  if (root) act(() => root.unmount());
  if (box) box.remove();
  root = box = null;
};
const render = (what) => {
  cleanup();
  box = document.createElement('div');
  document.body.append(box);
  root = createRoot(box);
  act(() => root.render(what));
  return box.querySelector('[role="note"]');
};
const phone = (ua, dark) => {
  vi.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue(ua);
  window.matchMedia = () => ({ matches: dark });
};

beforeEach(() => window.localStorage.clear());
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('a browser is asked to leave our colors alone', () => {
  it('in every theme, right after the form an old browser reads', () => {
    const said = [...THEME_CSS.matchAll(/color-scheme:(light|dark)( only)?/g)].map((m) => m[0]);
    expect(said.length).toBeGreaterThanOrEqual(24);
    for (let i = 0; i < said.length; i += 2) expect(said[i + 1]).toBe(`${said[i]} only`);
    expect(src('index.css')).toMatch(/color-scheme: light;[\s\S]{0,500}color-scheme: light only;/);
  });
});

describe('the tip beside the color circles', () => {
  it('shows on a dark Samsung phone with a light color picked, and goes for good on Got it', () => {
    phone(SAMSUNG, true);
    expect(render(<BrowserDarkNote theme="white" />).textContent).toMatch(/choose Light mode/);
    act(() => box.querySelector('button').click());
    expect(box.querySelector('[role="note"]')).toBeNull();
    expect(render(<BrowserDarkNote theme="rose" />)).toBeNull();
  });
  it('is never shown to anyone else', () => {
    phone(SAMSUNG, false);
    expect(render(<BrowserDarkNote theme="white" />)).toBeNull();
    phone('Mozilla/5.0 (Linux; Android 10) Chrome/130.0 Mobile Safari/537.36', true);
    expect(render(<BrowserDarkNote theme="white" />)).toBeNull();
    phone(SAMSUNG, true);
    expect(render(<BrowserDarkNote theme="midnight" />)).toBeNull();
    expect(render(<BrowserDarkNote theme="night" />)).toBeNull();
  });
  it('sits in every app that has the circles', () => {
    for (const f of [
      'components/PropertiesDoor.jsx',
      'components/MooreDoor.jsx',
      'components/TlcPublicDoor.jsx',
      'components/TTSControl.jsx',
      'poe-financial-mvp-v28.jsx',
    ]) {
      expect(src(f), f).toContain('<BrowserDarkNote theme={theme} />');
    }
  });
});
