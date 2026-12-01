// @vitest-environment jsdom
// =============================================================================
// The open header is a row shorter: voice and colors are one press away (DR-1735)
// =============================================================================
// Darrell 2026-12-01: "The header should be able to be using less space... make
// sense?" Copy and behavior are tested together: the button that says "Voice &
// colors" is pressed and the controls it names are what show; closed, they are
// hidden but still mounted, so no setting is lost.
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import HeaderMore, { HEADER_MORE_KEY } from '../components/HeaderMore.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let host, root;
beforeEach(() => {
  window.localStorage.clear();
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});
const mount = () => act(() => root.render(createElement(HeaderMore, null, createElement('select', { 'data-testid': 'voice' }))));
const q = (s) => host.querySelector(s);
const press = () => act(() => q('[data-testid="header-more-toggle"]').click());

describe('the header’s voice and colors', () => {
  it('start closed: hidden, still mounted, and the button says what it opens', () => {
    mount();
    expect(q('[data-testid="header-more-toggle"]').textContent).toContain('More');
    expect(q('[data-testid="header-more-toggle"]').getAttribute('aria-expanded')).toBe('false');
    expect(q('[data-testid="header-more-controls"]').className).toBe('hidden');
    expect(q('[data-testid="voice"]')).toBeTruthy();
  });

  it('PROVEN-TO-CATCH: pressing the button shows the controls in the row, pressing again hides them', () => {
    mount();
    press();
    expect(q('[data-testid="header-more-controls"]').className).toBe('contents');
    expect(q('[data-testid="header-more-toggle"]').getAttribute('aria-expanded')).toBe('true');
    press();
    expect(q('[data-testid="header-more-controls"]').className).toBe('hidden');
  });

  it('remembers on the device that a person wants them showing', () => {
    mount();
    press();
    expect(window.localStorage.getItem(HEADER_MORE_KEY)).toBe('1');
    act(() => root.unmount());
    root = createRoot(host);
    mount();
    expect(q('[data-testid="header-more-controls"]').className).toBe('contents');
  });

  it('the shell puts the reading voice and the theme swatches inside it, and keeps the text-size control outside', () => {
    const src = readFileSync(resolve(__dirname, '../poe-financial-mvp-v28.jsx'), 'utf8');
    const a = src.indexOf('<HeaderMore>');
    const b = src.indexOf('</HeaderMore>');
    expect(a).toBeGreaterThan(0);
    const inside = src.slice(a, b);
    expect(inside).toContain('<ReadingVoiceControl variant="header"');
    expect(inside).toContain('aria-label="Theme selector"');
    expect(inside).not.toContain('<TextSizeControl');
    expect(src.slice(0, a)).toContain('<TextSizeControl variant="header" />');
  });

  // DR-1769, Darrell 2026-12-01: "we only need certain things at times and we always need the text size adjusters".
  it('needed always stays in the row; needed at times sits behind More', () => {
    const src = readFileSync(resolve(__dirname, '../poe-financial-mvp-v28.jsx'), 'utf8');
    const a = src.indexOf('<HeaderMore>');
    const b = src.indexOf('</HeaderMore>');
    const row = src.slice(src.lastIndexOf('header-comfort-row', a), a);
    const inside = src.slice(a, b);
    for (const always of ['<TextSizeControl variant="header" />', '<HelpButton', '<GarageHeaderButton />', '<ArrivalsBell />', '<AuthBanner />', '<FreshnessDot compact />']) {
      expect(row, always).toContain(always);
      expect(inside, always).not.toContain(always);
    }
    for (const atTimes of ['<TierSwitcher', '💳 Subscribe', '<AppDoorControls', '<ReadingVoiceControl', 'aria-label="Theme selector"', 'build {typeof __BUILD_SHA__']) {
      expect(inside, atTimes).toContain(atTimes);
    }
  });
});
