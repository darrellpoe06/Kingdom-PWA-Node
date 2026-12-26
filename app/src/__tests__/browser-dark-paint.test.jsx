// @vitest-environment jsdom
// Darrell 2026-12-25, Poe Properties in Samsung's browser: "Colors are all black... only the
// text changes... fix it!!!!!!" The browser was painting its own dark mode over the page.
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import BrowserDarkNote from '../components/BrowserDarkNote.jsx';
import { THEME_CSS } from '../lib/theme-css.js';

const src = (f) => readFileSync(join(process.cwd(), 'src', f), 'utf8');
const SAMSUNG = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36';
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
    render(<BrowserDarkNote theme="white" />);
    expect(screen.getByRole('note').textContent).toMatch(/choose Light mode/);
    fireEvent.click(screen.getByRole('button', { name: 'Got it' }));
    expect(screen.queryByRole('note')).toBeNull();
    cleanup();
    render(<BrowserDarkNote theme="rose" />);
    expect(screen.queryByRole('note')).toBeNull();
  });
  it('is never shown to anyone else', () => {
    phone(SAMSUNG, false);
    render(<BrowserDarkNote theme="white" />);
    phone('Mozilla/5.0 (Linux; Android 10) Chrome/130.0 Mobile Safari/537.36', true);
    render(<BrowserDarkNote theme="white" />);
    phone(SAMSUNG, true);
    render(<BrowserDarkNote theme="midnight" />);
    render(<BrowserDarkNote theme="night" />);
    expect(screen.queryByRole('note')).toBeNull();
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
