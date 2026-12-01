// =============================================================================
// A quoted recording keeps its moment in the record, never on the page (DR-1712)
// =============================================================================
// Darrell 2026-11-30, over Bishop Gwin's lessons: "We need to have a quality
// standards??!!!!!!!! Why no timestamps?" Then, the same day: "I don't need the
// timestamps inside the lessons... just need the quality of the lessons." So a
// source that quotes a person from a recording MAY name the moment of the quoted
// lines (data the gates read, not reading text), and when it does, its link opens
// AT that moment. No quote waits on a timeline: whether it is his is checked
// against the words the archive holds.
import { describe, it, expect } from 'vitest';
import { buildCatalogCourseDescriptors } from '../lib/learn-catalog.js';
import { buildEternalProcessingCourses } from '../lib/eternal-algorithms-course.js';
import {
  isRecordingSource,
  quotesFrom,
  momentProblems,
  hearsTheSpeaker,
  linkAt,
  toClock,
  toSeconds,
  TIME_RE,
  firstMoment,
  openedAtItsMoment,
} from '../lib/recorded-moments.js';

function allLessons() {
  const out = [];
  const seen = new Set();
  for (const c of [...buildCatalogCourseDescriptors(), ...buildEternalProcessingCourses()])
    for (const l of c.schedule) {
      const k = `${c.key}::${l.id}`;
      if (seen.has(k)) continue;
      seen.add(k);
      out.push([k, l]);
    }
  return out;
}

const YT = 'https://youtu.be/jiqAXOEcK0Q';
const SAID = 'He said, "God is able to make all grace abound toward you, and He is able right now."';
const good = {
  claim: SAID,
  title: 'God Is Able! — Bishop Lloyd E. Gwin, Wednesday Bible study, 18 November 2026 (quoted lines at 23:15, 41:02)',
  url: `${YT}?t=1395`,
};

describe('every lesson in the catalog that names the moment of a quoted recording opens it there', () => {
  it('no quoting source names a moment its link does not keep', () => {
    const bad = [];
    for (const [k, l] of allLessons()) for (const p of momentProblems(l)) bad.push(`${k}: ${p}`);
    expect(
      bad,
      'a source that names the moment of its quoted lines links the recording at that second (recorded-moments.js linkAt / openedAtItsMoment)'
    ).toEqual([]);
  });
});

describe('PROVEN TO CATCH', () => {
  it('a named moment with a link that opens at the start fails; no named moment promises nothing', () => {
    // No moment named: none promised (Darrell, later the same day: no timestamps needed on the page; the moment is optional data).
    expect(momentProblems({ sources: [{ ...good, title: 'God Is Able! — Bishop Gwin, 18 November 2026' }] })).toEqual([]);
    expect(momentProblems({ sources: [{ ...good, url: YT }] })).toHaveLength(1);
    expect(momentProblems({ sources: [{ ...good, title: 'God Is Able!', url: YT }] })).toEqual([]);
    expect(hearsTheSpeaker({ sources: [{ ...good, url: YT }] })).toBe(false);
  });

  it('a verse reference never passes for a time', () => {
    expect(TIME_RE.test('Equipped To Win (Ephesians 6:13)')).toBe(false);
    // A verse names no moment, so a link at the start breaks no promise.
    expect(momentProblems({ sources: [{ ...good, title: 'Equipped To Win (Ephesians 6:13)', url: YT }] })).toEqual([]);
  });

  it('an archive.org recording counts; a book scan on the same site does not', () => {
    const tape = {
      claim: SAID,
      title: 'Transference — sermon recording, Next Chapter Radio, 3 January 2016',
      publisher: 'Internet Archive (nextchapterradio upload)',
      url: 'https://archive.org/details/x',
    };
    expect(isRecordingSource(tape)).toBe(true);
    expect(momentProblems({ sources: [tape] })).toEqual([]);
    expect(momentProblems({ sources: [{ ...tape, title: `${tape.title} (quoted lines at 14:20)` }] })).toHaveLength(1);
    expect(momentProblems({ sources: [{ ...tape, title: `${tape.title} (quoted lines at 14:20)`, url: linkAt(tape.url, 860) }] })).toEqual([]);
    const book = {
      title: 'Race, Religion & Racism, Vol. 1',
      publisher: 'Faith One Publishing, 1999 (Internet Archive)',
      url: 'https://archive.org/details/racereligionraci00fred',
    };
    expect(isRecordingSource(book)).toBe(false);
  });
});

describe('a link to hear the whole message, quoting nothing, needs no time', () => {
  it('quotes nothing: exempt; quotes him: held to the standard', () => {
    const hear = { claim: 'A recording of the whole message, linked so the reader can hear him.', title: 'God Is Able!', url: YT };
    expect(quotesFrom(hear)).toBe(false);
    expect(momentProblems({ sources: [hear] })).toEqual([]);
    expect(momentProblems({ sources: [{ ...hear, title: 'God Is Able! (quoted lines at 23:15)' }] })).toEqual([]);
    expect(momentProblems({ sources: [{ ...hear, claim: SAID, title: 'God Is Able! (quoted lines at 23:15)' }] })).toHaveLength(1);
  });
});

describe('the sound form passes, and the helpers build it', () => {
  it('a cited time and a link opened at it pass', () => {
    expect(momentProblems({ sources: [good] })).toEqual([]);
    expect(hearsTheSpeaker({ sources: [good] })).toBe(true);
  });
  it('clock and link helpers agree with each other', () => {
    expect(toClock(1395)).toBe('23:15');
    expect(toClock(3725)).toBe('1:02:05');
    expect(toSeconds('1:02:05')).toBe(3725);
    expect(linkAt(YT, 1395.7)).toBe(`${YT}?t=1395`);
    expect(linkAt('https://www.youtube.com/watch?v=abc&t=5', 61)).toBe('https://www.youtube.com/watch?v=abc&t=61');
    expect(linkAt('https://archive.org/details/x#start/3', 860)).toBe('https://archive.org/details/x?start=860');
  });
});

describe('a long sermon counted in minutes, and a source opened at its own moment', () => {
  it('"at 120:07" is a time; a verse is still not', () => {
    expect(TIME_RE.test('Willie Lynch Syndrome (quoted lines at 120:07)')).toBe(true);
    expect(toSeconds('120:07')).toBe(7207);
    expect(firstMoment('Seed of Hate (70:58; quoted lines at 5:25, 5:36)')).toBe(325);
    expect(firstMoment('Equipped To Win (Ephesians 6:13)')).toBeNull();
  });
  it('opens a recording at the first quoted line, and leaves alone what already opens there or quotes no time', () => {
    const tape = {
      claim: SAID,
      title: 'Transference, sermon recording (quoted lines at 14:20, 31:05)',
      publisher: 'Internet Archive',
      url: 'https://archive.org/details/x',
    };
    expect(openedAtItsMoment(tape).url).toBe('https://archive.org/details/x?start=860');
    expect(momentProblems({ sources: [openedAtItsMoment(tape)] })).toEqual([]);
    const done = { ...tape, url: 'https://archive.org/details/x?start=5' };
    expect(openedAtItsMoment(done)).toBe(done);
    const untimed = { ...tape, title: 'Transference, sermon recording' };
    expect(openedAtItsMoment(untimed)).toBe(untimed);
  });
});
