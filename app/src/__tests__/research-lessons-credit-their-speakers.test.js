// @vitest-environment node
// =============================================================================
// Research lessons credit the people who said the words (DR-2035, extended)
// =============================================================================
// Darrell 2026-12-19, on L458 and the lessons like it: "We want all speakers to
// be credited... quality and truth. We lose credibility if you're wrong." Nine
// lessons built from videos he sent in (L455, L458-L463, L465, L473) were
// written before DR-2035's builder fix and named him as the speaker (44
// places) or never named the speaker at all (L473). Each now carries the
// speaker or the maker, a short correction note, and one line citing the
// source's title, maker and link. His name stays only where he is the one who
// SENT the video in.
// =============================================================================
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join(process.cwd(), 'src/lib/living-lessons');
const SENT = {
  ll455: ['PASTORS REBUKE PHILLIP ANTHONY MITCHELL', 'Ashanda At Large', 'f1CfpMyJa9I'],
  ll458: ['Dr Ben Reveals the Shocking Truth', 'Historia Africana', 'bnGbKWHK_8Y'],
  ll459: ['World Leaders Are Tired Now Exposing How Europe Bleeds Black Nations', 'Kenyan Beast', '_u0iE_JsXAo'],
  ll460: ['A man embedded with Patriot Front for years', 'USA TODAY', 'Sg2nHNO6Eu0'],
  ll461: ['DEMOCRATS Help Trump Win Big Oil Giveaway', 'The Young Turks and Keith Edwards', 'Yd2ZmgD7k5A'],
  ll462: ['Ex-Banker Explains America', 'Best of Danny Jones', 'mLcyQ4Rxm5c'],
  ll463: ['Bold White Man Turns On His Own', 'Mack Studio', '1Hk_qZiDgyk'],
  ll465: ['How Jewish Identity Became Entangled With White Supremacy', 'Aidan Simardone', 'fQ0lmiza-mo'],
  ll473: ['Neuroscientist Who Studies Luck', 'The Diary Of A CEO', '9UfsMYCzwuQ'],
};
const NOTE_STARTS = 'A CORRECTION WE MADE.';

/** Every place a text names Darrell other than as the one who sent it in or inside the correction note. */
export function darrellAsSpeaker(body) {
  const k = body.indexOf(NOTE_STARTS);
  const outside = k < 0 ? body : body.slice(0, k);
  return (outside.match(/\bDarrell(?:\s+Poe)?\b(?:'s|\u2019s)?/g) || [])
    .length - (outside.match(/\bsent for study from Darrell\b/g) || []).length;
}

const read = (n) => {
  const file = readdirSync(DIR).find((f) => f.startsWith(`${n}-`));
  const src = readFileSync(join(DIR, file), 'utf8');
  return src.slice(src.indexOf('\nexport default'));
};

describe('lessons built from videos he sent in credit the people who spoke', () => {
  for (const [n, [title, maker, vid]] of Object.entries(SENT)) {
    it(`${n} never names Darrell as the speaker and cites ${maker}`, () => {
      const body = read(n);
      expect(darrellAsSpeaker(body)).toBe(0);
      expect(body).toContain(NOTE_STARTS);
      const line = body.match(/Source sent in for study: ([^`]+?), https:\/\/youtu\.be\/([\w-]{11})\./);
      expect(line, 'a source line').not.toBeNull();
      expect(line[1]).toContain(maker);
      expect(line[1].replace(/\u2019/g, "'")).toContain(title.replace(/\u2019/g, "'"));
      expect(line[2]).toBe(vid);
    });
  }

  it('PROVEN TO CATCH: the original fault (his name as the speaker) is seen', () => {
    expect(darrellAsSpeaker('This lesson comes from Darrell\u2019s teaching on x.')).toBe(1);
    expect(darrellAsSpeaker('Darrell explains central banks help failing institutions.')).toBe(1);
    expect(darrellAsSpeaker('\n\nAccording to Darrell, it stunts people.')).toBe(1);
    expect(darrellAsSpeaker('This lesson was sent for study from Darrell in 2026.')).toBe(0);
    expect(darrellAsSpeaker(`The speaker says. ${NOTE_STARTS} it named Darrell Poe as the one speaking.`)).toBe(0);
  });
});
