// A door's own look (TLC, church, Properties) stays in that door: it is never written into the shared
// profile snapshot, and the main app never takes a door's look from a snapshot. Synthetic data only.
import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setThemeScope, themeForSnapshot, mayApplySnapshotTheme, readThemePref, saveThemePref } from '../lib/theme-css.js';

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
