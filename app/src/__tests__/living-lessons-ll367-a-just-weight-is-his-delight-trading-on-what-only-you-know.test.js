// L367 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll367-a-just-weight-is-his-delight-trading-on-what-only-you-know.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';
import { describe, it, expect } from 'vitest';
import { processLanguage } from '../lib/process-language.js';

livingLessonGate({
  id: 'll367-a-just-weight-is-his-delight-trading-on-what-only-you-know',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 367,
  added: '2026-12-07',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 11:1', 'a just weight is his delight'],
    ['Proverbs 11:13', 'he that is of a faithful spirit concealeth the matter'],
    ['Luke 16:10', 'He that is faithful in that which is least is faithful also in much'],
    ['Proverbs 28:20', 'he that maketh haste to be rich shall not be innocent'],
    ['Proverbs 18:18', 'The lot causeth contentions to cease'],
    ['Luke 12:2', 'there is nothing covered, that shall not be revealed'],
  ],
});

// What is particular to L367 (DR-1784): every fact about the story stays
// REPORTED (one newsletter; what was not read back is in UNCHECKED, DR-1689), no person and no
// company is named, and the newsletter's lead story is named as already taught
// (L339) rather than taught again (one teaching, one lesson, DR-0610).

const places = { lesson: lesson.lesson, inApp: lesson.inApp, ...lesson.levels };
const ourVoice = (t) =>
  String(t)
    .split('"')
    .filter((_, i) => i % 2 === 0)
    .join(' ');

describe('L367 — what is particular to this lesson', () => {
  it('keeps the story at its weight: every teaching place says the facts are reported, and UNCHECKED (not the reader) holds what was not read back', () => {
    for (const [place, text] of Object.entries(places)) {
      expect(/reported/i.test(text), `${place} does not say the story is reported`).toBe(true);
    }
    // DR-1689: the reader is told the tier, never our errand; the errand lives in UNCHECKED.
    expect(processLanguage(lesson)).toEqual([]);
    expect(UNCHECKED).toMatch(/None was read back from the regulator/);
  });

  it('names no person and no company: the host, the leader, the operator and the market stay unnamed', () => {
    const all = Object.values(places).join(' ') + JSON.stringify(lesson.quiz) + JSON.stringify(lesson.facilitator) + JSON.stringify(lesson.stories);
    for (const name of ['Kalshi', 'Polymarket', 'Martha', 'Stewart', 'Trump', 'Anthropic', 'Nvidia', 'CFTC', 'Commodity Futures']) {
      expect(ourVoice(all).includes(name), name).toBe(false);
    }
  });

  it('names the lesson that already teaches the newsletter’s lead story instead of teaching it again', () => {
    expect(lesson.lesson).toMatch(/already taught in The Profit of the Earth Is for All/);
  });

  it('is proven to catch: an unnamed-check sentence and a named company both fail the checks above', () => {
    const bare = 'A company stopped bets on what a leader would say.';
    expect(/reported/i.test(bare)).toBe(false);
    expect(ourVoice('One market, Kalshi, ran an ad.').includes('Kalshi')).toBe(true);
  });
});
