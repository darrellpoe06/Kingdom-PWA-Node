// A door's own look (TLC, church, Properties) stays in that door: it is never written into the shared
// profile snapshot, and the main app never takes a door's look from a snapshot. Synthetic data only.
import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { giveBackTheirLook, setThemeScope, themeForSnapshot, mayApplySnapshotTheme, readThemePref, saveThemePref } from '../lib/theme-css.js';

const here = dirname(fileURLToPath(import.meta.url));

describe('theme scope and the shared snapshot', () => {
  beforeEach(() => {
    localStorage.clear();
    setThemeScope('');
  });
  it('the main app carries and applies its own look', () => {
    expect(mayApplySnapshotTheme()).toBe(true);
    expect(themeForSnapshot('midnight')).toBe('midnight');
  });
  it('the look chosen on this device is never changed by the profile; a new device still takes it (DR-2557)', () => {
    expect(mayApplySnapshotTheme()).toBe(true); // nothing chosen here yet
    saveThemePref('night');
    expect(mayApplySnapshotTheme()).toBe(false);
  });
  it('a device the TLC look was put on goes back to its own, once, and a later choice of it is kept', () => {
    localStorage.setItem('poe-theme-pref', 'tlcblue');
    localStorage.setItem('poe-theme-pref:church', 'night');
    giveBackTheirLook();
    expect(readThemePref()).toBe('night');
    saveThemePref('tlcblue'); // chosen by hand afterwards
    giveBackTheirLook();
    expect(readThemePref()).toBe('tlcblue');
  });
  it('nobody else is moved: any other look stays, and with nothing to go back to it is left alone', () => {
    localStorage.setItem('poe-theme-pref', 'rose');
    localStorage.setItem('poe-theme-pref:church', 'night');
    giveBackTheirLook();
    expect(readThemePref()).toBe('rose');
    localStorage.clear();
    localStorage.setItem('poe-theme-pref', 'tlcblue');
    giveBackTheirLook();
    expect(readThemePref()).toBe('tlcblue');
  });
  it("a door writes the main app's saved look, never its own, and never applies a snapshot look", () => {
    saveThemePref('sapphire'); // the main app's explicit choice
    setThemeScope('tlc', 'tlcblue');
    saveThemePref('tlcblue'); // the door's own look, stored under its own key
    expect(readThemePref('tlcblue')).toBe('tlcblue');
    expect(themeForSnapshot('tlcblue')).toBe('sapphire');
    expect(mayApplySnapshotTheme()).toBe(false);
    setThemeScope('');
    expect(readThemePref('heritage')).toBe('sapphire'); // the main app is untouched by the door
  });
  it('with no shared choice, a door carries nothing', () => {
    setThemeScope('tlc', 'tlcblue');
    expect(themeForSnapshot('tlcblue')).toBeUndefined();
  });
  it('PROVEN TO CATCH: the shell routes every snapshot read and write through the guards', () => {
    const shell = readFileSync(join(here, '..', 'poe-financial-mvp-v28.jsx'), 'utf8');
    expect(shell).toContain('if (p.theme && mayApplySnapshotTheme()) setTheme(p.theme);');
    expect(shell).toContain('if (parsed.theme && mayApplySnapshotTheme()) {');
    expect(shell).toContain('theme: themeForSnapshot(theme) };');
    expect(shell).toContain('debtSnowballExtra, theme: themeForSnapshot(theme) }))');
  });
});
