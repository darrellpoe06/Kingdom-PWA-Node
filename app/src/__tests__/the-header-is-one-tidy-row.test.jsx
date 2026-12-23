// The tucked-away header says what PoeTech is, in one row. Darrell 2026-12-22:
// "Family Operating System is still capable of fitting without looking crazy...
// we could condense more... and still look very nice".
import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { TextSizeEscapeHatch, BrandLockup, BRAND_EXPLAINS } from '../components/TextSizeControl.jsx';

const row = (name, tagline) => renderToStaticMarkup(<TextSizeEscapeHatch collapsed onShowHeader={() => {}} siteName={name} siteTagline={tagline} />);

describe('the header is one tidy row', () => {
  it('PoeTech carries Family Operating System at both widths, and keeps its tagline where there is room', () => {
    const html = row('PoeTech', 'Life · Soul · Money · Family');
    expect(BRAND_EXPLAINS.PoeTech).toBe('Family Operating System');
    expect(html.match(/Family Operating System/g)).toHaveLength(2); // wide, and phone
    expect(html).toMatch(/data-testid="collapsed-site-tagline" class="[^"]*hidden sm:inline/);
  });
  it('the way back is still words, on the left, before the name', () => {
    const html = row('PoeTech', 'x');
    expect(html).toMatch(/sm:hidden">Header</);
    expect(html).toMatch(/hidden sm:inline">Show header</);
    expect(html.indexOf('show-full-header')).toBeLessThan(html.indexOf('collapsed-site-name'));
  });
  it('the church keeps its own name and its tagline at every width', () => {
    const html = renderToStaticMarkup(<BrandLockup name="The Love Corner" tagline="The Church of the Living God" />);
    expect(html).not.toContain('Family Operating System');
    expect(html).not.toMatch(/collapsed-site-tagline" class="[^"]*hidden/);
  });
  it('the notice line is sentence case on a phone, so it holds one row', () => {
    const shell = readFileSync(resolve(__dirname, '../poe-financial-mvp-v28.jsx'), 'utf8');
    const line = shell.split('\n').find((l) => l.includes('Projections, not promises · Verify'));
    expect(line).toContain('sm:uppercase');
    expect(line).not.toMatch(/[" ]uppercase/);
  });
});
