// stamp-recorded-quotes (DR-1712): every quoted line of a recording gets the moment it was
// said, from the recording's own timeline, or the lesson is left untouched and the reason named.
import { describe, it, expect } from 'vitest';
import { stamp, momentOf, indexTimeline, clock } from '../../../scripts/stamp-recorded-quotes.mjs';
import { momentProblems } from '../lib/recorded-moments.js';

const V = 'jiqAXOEcK0Q';
const W = 'WQIcLeynG0w';
const TL = {
  [V]: [
    [0.4, 'Hallelujah. We do give God the glory.'],
    [65.2, 'God is able to make all grace'],
    [67.9, 'abound toward you, church.'],
    [3725.6, 'He is able right now.'],
  ],
  [W]: [[12.3, 'You are equipped to win']],
};
const src = `export default {
  lesson: 'He said, "God is able to make all grace abound toward you" (at {{at:${V}}}) and later "he is able right now." (at {{at:${V}}}) and "You are equipped to win" (at {{at:${W}}}).',
  sources: [
    { claim: 'Among his lines: "God is able to make all grace abound toward you".', title: 'God Is Able! (quoted lines at {{times:${V}}})', publisher: 'YouTube', url: 'https://youtu.be/${V}?t={{first:${V}}}' },
  ],
};`;

describe('a quote is found in its recording and stamped with the second it began', () => {
  it('spans two caption lines, ignores case and punctuation, and reads past the hour', () => {
    const idx = indexTimeline(TL[V]);
    expect(momentOf(idx, 'God is able to make all grace abound toward you')).toBe(65.2);
    expect(momentOf(idx, 'He is able right now.')).toBe(3725.6);
    expect(clock(3725.6)).toBe('1:02:05');
  });

  it('writes each moment, the source list of moments, and a link that opens at the first', () => {
    const { text, problems } = stamp(src, TL);
    expect(problems).toEqual([]);
    expect(text).toContain('"God is able to make all grace abound toward you" (at 1:05)');
    expect(text).toContain('"he is able right now." (at 1:02:05)');
    expect(text).toContain('"You are equipped to win" (at 0:12)');
    expect(text).toContain('(quoted lines at 1:05, 1:02:05)');
    expect(text).toContain(`https://youtu.be/${V}?t=65`);
    expect(text).not.toMatch(/\{\{(at|times|first):/);
  });

  it('the stamped source passes the recorded-quote gate', () => {
    const { text } = stamp(src, TL);
    const sources = [
      {
        claim: 'Among his lines: "God is able to make all grace abound toward you".',
        title: /title: '([^']+)'/.exec(text)[1],
        publisher: 'YouTube',
        url: /url: '([^']+)'/.exec(text)[1],
      },
    ];
    expect(momentProblems({ sources })).toEqual([]);
  });
});

describe('PROVEN TO CATCH: it refuses rather than guesses', () => {
  it('a quote whose words are not in the timeline leaves the whole lesson untouched', () => {
    const bad = src.replace('he is able right now.', 'he is able right now and forever');
    const { text, problems } = stamp(bad, TL);
    expect(text).toBe(bad);
    expect(problems.join()).toMatch(/NOT IN THE TIMELINE: "he is able right now and forever"/);
  });

  it('a recording with no timeline is named, never stamped from nowhere', () => {
    const { text, problems } = stamp(src, { [V]: TL[V] });
    expect(text).toBe(src);
    expect(problems.join()).toMatch(new RegExp(`${W}: no timeline`));
  });

  it('a moment token anywhere but right after a quote is never left for a reader', () => {
    const stray = src.replace("lesson: 'He said,", "lesson: 'At {{at:" + V + '}} he said,');
    const { text, problems } = stamp(stray, TL);
    expect(text).toBe(stray);
    expect(problems.join()).toMatch(/token left unstamped/);
  });

  it('a source listing a recording the lesson never quotes is named', () => {
    const extra = src.replace(`(quoted lines at {{times:${V}}})`, `(quoted lines at {{times:${V}}}, {{times:B6aZq8dPRT0}})`);
    expect(stamp(extra, TL).problems.join()).toMatch(/B6aZq8dPRT0: a source lists its quoted lines/);
  });
});
