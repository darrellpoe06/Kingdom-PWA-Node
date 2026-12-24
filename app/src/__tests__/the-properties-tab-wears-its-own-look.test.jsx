// @vitest-environment jsdom
// The Properties tab inside PoeTech wears Poe Properties' look (DR-2322).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it } from 'vitest';
import PropertiesLook, { innerLookCss } from '../modules/properties/PropertiesLook.jsx';
import { THEMES, THEME_CSS, readThemePref, setThemeScope } from '../lib/theme-css.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
const show = (outer) => {
  const host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  act(() =>
    root.render(
      <div data-theme={outer}>
        <style>{THEME_CSS}</style>
        <p className="bg-white" id="around" />
        <PropertiesLook>
          <p className="bg-white" id="card" />
          <p className="bg-[#2F5D50] text-[#1A1815]" id="chosen" />
        </PropertiesLook>
      </div>
    )
  );
};
const paint = (id) => getComputedStyle(document.getElementById(id)).backgroundColor;
beforeEach(() => {
  localStorage.clear();
  setThemeScope('');
});
afterEach(() => {
  act(() => root.unmount());
  document.body.innerHTML = '';
});

it('opens black and red inside a maroon PoeTech, and leaves the maroon around it alone', () => {
  localStorage.setItem('poe-theme-pref', 'night');
  show('night');
  expect(paint('card')).toBe('rgb(20, 20, 20)');
  expect(paint('around')).not.toBe('rgb(20, 20, 20)');
  expect(document.querySelector('.pp-inner').dataset.theme).toBe('midnight');
});
it('anybody can change it here; it stays theirs, and PoeTech’s own colors do not move', () => {
  localStorage.setItem('poe-theme-pref', 'heritage');
  show('heritage');
  const pick = document.querySelector('[data-testid="properties-colors"]');
  expect(pick.options[0].textContent).toBe('Black and red');
  expect(pick.options).toHaveLength(THEMES.length);
  act(() => {
    pick.value = 'slate';
    pick.dispatchEvent(new Event('change', { bubbles: true }));
  });
  expect(document.querySelector('.pp-inner').dataset.theme).toBe('slate');
  expect(localStorage.getItem('poe-theme-pref:properties')).toBe('slate');
  expect(readThemePref()).toBe('heritage');
});
it('the red is written after the look, so no look paints it green again', () => {
  const css = innerLookCss('midnight');
  expect(css).toContain('.pp-inner[data-theme="midnight"] .bg-white');
  expect(css.lastIndexOf('.pp-door.pp-inner .text-\\[\\#2F5D50\\]')).toBeGreaterThan(css.lastIndexOf('[data-theme="midnight"] .text-\\[\\#2F5D50\\]'));
});
