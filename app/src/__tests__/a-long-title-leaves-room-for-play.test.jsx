// A lesson's long title is drawn as its name and the rest of it, so Read Aloud stays on the first screen (L669, 2026-12-27).
// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import BookTitle, { splitTitle } from '../components/learn-studio/BookTitle.jsx';
import { LIVING_LESSONS_MODULES } from '../lib/living-lessons-class.js';

describe('a long title leaves room for Play', () => {
  it('no lesson loses a letter of its title', () => {
    expect(LIVING_LESSONS_MODULES.length).toBeGreaterThan(500);
    for (const l of LIVING_LESSONS_MODULES) expect(splitTitle(l.title).join('')).toBe(l.title);
  });

  it('PROVEN-TO-CATCH: a hundred-letter title is split at its own colon or dash, and a short one is left alone', () => {
    expect(splitTitle('Upon These Two Hang All: a People Once Enslaved, the Word as the Whole Curriculum, and No Room Given to the Enemy')[0]).toBe(
      'Upon These Two Hang All:'
    );
    expect(splitTitle('He Giveth Thee Power to Get Wealth')).toEqual(['He Giveth Thee Power to Get Wealth', '']);
    const long = LIVING_LESSONS_MODULES.filter((l) => l.title.length >= 100);
    const whole = long.filter((l) => !splitTitle(l.title)[1]).map((l) => l.title);
    expect(whole.length / long.length, whole.slice(0, 5).join('\n')).toBeLessThan(0.1);
  });

  it('one heading holds all of it', () => {
    const html = renderToStaticMarkup(
      <BookTitle title="Much More Than This: Business Kept Inside the Word, and Rather Losing Here Than Winning Without Him" />
    );
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html.replace(/<[^>]+>/g, '')).toBe('Much More Than This: Business Kept Inside the Word, and Rather Losing Here Than Winning Without Him');
  });
});
