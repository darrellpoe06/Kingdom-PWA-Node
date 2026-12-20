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
  return (outside.match(/\bDarrell(?:\s+Poe)?\b(?:'s|\u2019s)?/g) || []).length - (outside.match(/\bsent for study from Darrell\b/g) || []).length;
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
    expect(darrellAsSpeaker(`The speaker says. ${NOTE_STARTS} it named the wrong person as the one speaking.`)).toBe(0);
  });
});

// =============================================================================
// Every lesson built from a row is on the record, and the reader shows who made
// what was sent in (DR-2096)
// =============================================================================
// Darrell 2026-12-19, on L460 still reading "Darrell's insights" on his phone:
// "I can't have my name on other people's narratives", "We have over a thousand
// lessons.... we can't have bad information" and "There are other people on the
// other lessons." Measured that hour: 88 lessons were built from links he sent
// in; 12 cited the maker and the link, 18 named the maker with no link, 58
// carried neither. living-lessons-sources.json is now the record: a lesson
// built from a row is either his own words or lists its sources, each with
// the title and maker from the source's own public card, and the open lesson
// shows that line above its words (LessonSourceCredit). The credit is not
// written into the lesson text: several lessons are gated to print no link,
// and a narrator would read a web address aloud.
// =============================================================================
const SOURCES = JSON.parse(readFileSync(join(process.cwd(), 'src/lib/living-lessons-sources.json'), 'utf8'));
const ROW = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/;
const NAME = /\bDarrell(?:\s+Poe)?\b/;

/** What a lesson built from a row still owes the record: [] when it is on it, soundly. Pure. */
export function owedBy(n, src, record) {
  const head = src.slice(0, src.indexOf('\nexport default'));
  if (!ROW.test(head)) return [];
  const entry = record[n];
  if (!entry) return [`${n} is built from a row and is not in living-lessons-sources.json: add it as his own words, or with the sources he sent in`];
  if (!['own', 'app-link', 'sent-in'].includes(entry.kind)) return [`${n} has no kind the record knows`];
  if (entry.kind !== 'sent-in') return [];
  const owed = [];
  if (!(entry.sources || []).length) owed.push(`${n} is sent-in and lists no source`);
  for (const s of entry.sources || []) {
    if (!/^https:\/\/[^\s?#]+$/.test(s.link || '')) owed.push(`${n} has a source whose link is not a plain https address`);
    if (NAME.test(`${s.title || ''} ${s.maker || ''}`)) owed.push(`${n} credits him as the maker of what he only sent in`);
  }
  return owed;
}

describe('a lesson built from a row is on the record of who made it', () => {
  const files = readdirSync(DIR).filter((f) => /^ll\d+-.*\.js$/.test(f));

  it('every such lesson is his own words or lists each source he sent in', () => {
    const owed = files.flatMap((f) => owedBy(f.split('-')[0], readFileSync(join(DIR, f), 'utf8'), SOURCES));
    expect(owed).toEqual([]);
  });

  it('every YouTube source carries the maker its public card gave', () => {
    const bare = Object.entries(SOURCES).flatMap(([n, v]) => (v.sources || []).filter((s) => /youtu\.be/.test(s.link) && !(s.maker && s.title)).map(() => n));
    expect(bare).toEqual([]);
  });

  it('L460 names the man whose account it is, the reporter he told it to, and never the one who sent it in', () => {
    const body = read('ll460');
    expect(body).toContain('Alex Hadlock');
    expect(body).toContain('Will Carless');
    expect(body).not.toMatch(NAME);
  });

  it('no correction note names him: the fault was a wrong name, and the note does not repeat it', () => {
    const named = files.filter((f) => {
      const src = readFileSync(join(DIR, f), 'utf8');
      const k = src.indexOf(NOTE_STARTS);
      return k >= 0 && NAME.test(src.slice(k));
    });
    expect(named).toEqual([]);
  });

  it('PROVEN TO CATCH: a lesson off the record, an empty entry, a tracked link and his name as maker are each seen', () => {
    const src = '// from agent_inbox row c4a36aa4-4504-40e3-af14-6f5f34c27d75\n\nexport default { lesson: \'x\' };';
    const good = { ll900: { kind: 'sent-in', sources: [{ link: 'https://youtu.be/AAAAAAAAAAA', title: 'T', maker: 'Some Channel' }] } };
    expect(owedBy('ll900', src, good)).toEqual([]);
    expect(owedBy('ll901', src, good)).toHaveLength(1);
    expect(owedBy('ll900', src, { ll900: { kind: 'sent-in', sources: [] } })).toEqual(['ll900 is sent-in and lists no source']);
    expect(owedBy('ll900', src, { ll900: { kind: 'sent-in', sources: [{ link: 'https://youtu.be/AAAAAAAAAAA?is=track' }] } })).toHaveLength(1);
    expect(owedBy('ll900', src, { ll900: { kind: 'sent-in', sources: [{ link: 'https://youtu.be/AAAAAAAAAAA', maker: 'Darrell Poe' }] } })).toHaveLength(1);
    expect(owedBy('ll900', src, { ll900: { kind: 'his' } })).toEqual(['ll900 has no kind the record knows']);
    expect(owedBy('ll902', "// typed by hand\nexport default { lesson: 'x' };", good)).toEqual([]);
  });
});
