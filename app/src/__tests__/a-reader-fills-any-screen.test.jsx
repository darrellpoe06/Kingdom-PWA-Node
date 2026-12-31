// DR-2519: the words of a lesson take the whole width of any screen, and full screen has a button where the words are.
import { describe, it, expect, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import FullScreenButton from '../components/learn-studio/FullScreenButton.jsx';
import { FULLSCREEN_ATTR, FULLSCREEN_EVENT } from '../lib/reader-controller.js';
import { cssWidthCaps, scanCssCaps } from '../../../scripts/consistency-guard.mjs';

const css = readFileSync(resolve(process.cwd(), 'src/components/learn-studio/lesson-experience.css'), 'utf8');
const rule = (name) => new RegExp(`\n\\${name} \\{([^}]*)\\}`).exec(css)[1];
let box, root;
afterEach(() => {
  act(() => root?.unmount());
  box?.remove();
  document.documentElement.removeAttribute(FULLSCREEN_ATTR);
});

describe('a reader fills any screen', () => {
  it('nothing holds the lesson or its words in a middle column', () => {
    for (const name of ['.le-root', '.le-book-text']) {
      expect(rule(name)).toMatch(/max-width: none/);
      expect(rule(name)).not.toMatch(/margin: 0 auto/);
    }
  });
  it('the Learn home is not held in a middle column either', () => {
    const home = readFileSync(resolve(process.cwd(), 'src/components/learn-discover/learn-discover.css'), 'utf8');
    expect(/\n\.ld-root \{([^}]*)\}/.exec(home)[1]).toMatch(/max-width: none/);
  });
  it('the button turns full screen on and off, and follows Esc', async () => {
    const heard = [];
    const hear = (e) => heard.push(e.detail);
    window.addEventListener(FULLSCREEN_EVENT, hear);
    box = document.body.appendChild(document.createElement('div'));
    root = createRoot(box);
    await act(async () => root.render(<FullScreenButton className="x" />));
    const btn = box.querySelector('button');
    const html = document.documentElement;
    await act(async () => btn.click());
    expect(html.hasAttribute(FULLSCREEN_ATTR)).toBe(true);
    expect(btn.textContent).toContain('Exit full screen');
    await act(async () => btn.click());
    expect(html.hasAttribute(FULLSCREEN_ATTR)).toBe(false);
    await act(async () => btn.click());
    await act(async () => html.removeAttribute(FULLSCREEN_ATTR)); // Esc, Back or the corner mark
    expect(btn.getAttribute('aria-label')).toBe('Full screen');
    expect(heard).toEqual([true, false, true]);
    window.removeEventListener(FULLSCREEN_EVENT, hear);
  });
});

describe('no stylesheet holds a page in a middle column (DR-2613)', () => {
  it('the check reads every stylesheet, and today finds none', () => {
    expect(scanCssCaps()).toEqual([]);
  });
  it('PROVEN-TO-CATCH: the cap that held Learn at 1,320 pixels on the church’s iMac is refused', () => {
    expect(cssWidthCaps('.ls-root {\n  color: red;\n  max-width: 1320px;\n}')).toEqual(['.ls-root']);
    expect(cssWidthCaps('.x{max-width:min(60rem,100%)}')).toEqual(['.x']);
  });
  it('a phone rule, no cap at all, and a sign-in box are left alone', () => {
    expect(cssWidthCaps('@media (max-width: 640px) { .a { color: red } } .b{max-width:none} .c{max-width:100%} .pa-formbox{max-width:28rem}')).toEqual([]);
  });
});
