// DR-2297 — Darrell, 2026-12-24: "Default to this dark look... not the last one that it keeps Defaulting To" and
// "just leave our last state and also default to black".
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { carryThemeIntoScope, readThemePref, setThemePref, setThemeScope } from '../lib/theme-css.js';
import { enterChurchDoorContext } from '../lib/church-own-door.js';
import { enterPropertiesLook } from '../components/PropertiesDoor.jsx';
import { WELCOME_CSS } from '../components/PoePropertiesWelcome.jsx';

beforeEach(() => {
  localStorage.clear();
  setThemeScope('');
});
afterEach(() => {
  localStorage.clear();
  setThemeScope('');
});

describe('each app keeps its own look', () => {
  it('Poe Properties opens black, even on a phone where the church app is maroon', () => {
    localStorage.setItem('poe-theme-pref', 'night');
    enterPropertiesLook();
    expect(readThemePref()).toBe('midnight');
  });

  it('it comes back exactly as he last left it', () => {
    enterPropertiesLook();
    setThemePref('white');
    setThemeScope('');
    enterPropertiesLook();
    expect(readThemePref()).toBe('white');
  });

  it('a choice in the church app stays in the church app', () => {
    localStorage.setItem('poe-theme-pref', 'heritage');
    enterChurchDoorContext('', { pathname: '/lovecorner/app/' });
    expect(readThemePref()).toBe('heritage'); // carried over once, nobody loses a choice
    setThemePref('night');
    setThemeScope('');
    expect(readThemePref()).toBe('heritage');
    enterPropertiesLook();
    expect(readThemePref()).toBe('midnight');
  });

  it('a new phone gets the church its own night look, and carrying nothing breaks nothing', () => {
    enterChurchDoorContext('', { pathname: '/lovecorner/app/' });
    expect(readThemePref()).toBe('night');
    setThemeScope('');
    expect(() => carryThemeIntoScope()).not.toThrow();
  });

  it('a dark choice turns the whole page dark, never dark boxes on a white page', () => {
    expect(WELCOME_CSS).toContain(':is([data-theme="midnight"],[data-theme="night"]).pp-door{');
  });

  it('the phone draws its own bars black for Poe Properties', () => {
    expect(JSON.parse(readFileSync('public/manifest-properties.webmanifest', 'utf8')).theme_color).toBe('#000000');
    expect(readFileSync('src/main.jsx', 'utf8')).toContain('enterPropertiesLook();');
  });
});
