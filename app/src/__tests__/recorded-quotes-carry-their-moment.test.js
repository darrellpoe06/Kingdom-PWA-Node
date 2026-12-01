// =============================================================================
// A quoted recording carries the moment it was said (DR-1712)
// =============================================================================
// Darrell 2026-11-30, over Bishop Gwin's lessons: "We need to have a quality
// standards??!!!!!!!! Why no timestamps?" A lesson that quotes a person from a
// recording cites the time of the quoted lines ("at m:ss") and links to the
// recording OPENED at that time, so the reader can hear it for themselves.
// Measured on main the day this landed: 0 lessons cite a recording with a time,
// and the only recording-shaped sources were book scans (pages, not times).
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

describe('every lesson in the catalog that quotes a recording gives the moment and opens there', () => {
  it('no recorded source lacks its time or its timed link', () => {
    const bad = [];
    for (const [k, l] of allLessons()) for (const p of momentProblems(l)) bad.push(`${k}: ${p}`);
    expect(bad, 'cite the quoted lines "at m:ss" and link the recording at that second (recorded-moments.js linkAt)').toEqual([]);
  });
});

describe('PROVEN TO CATCH', () => {
  it('a recording cited with no time, or a link that opens at the start, fails', () => {
    expect(momentProblems({ sources: [{ ...good, title: 'God Is Able! — Bishop Gwin, 18 November 2026' }] })).toHaveLength(1);
    expect(momentProblems({ sources: [{ ...good, url: YT }] })).toHaveLength(1);
    expect(momentProblems({ sources: [{ ...good, title: 'God Is Able!', url: YT }] })).toHaveLength(2);
    expect(hearsTheSpeaker({ sources: [{ ...good, url: YT }] })).toBe(false);
  });

  it('a verse reference never passes for a time', () => {
    expect(TIME_RE.test('Equipped To Win (Ephesians 6:13)')).toBe(false);
    expect(momentProblems({ sources: [{ ...good, title: 'Equipped To Win (Ephesians 6:13)' }] })).toHaveLength(1);
  });

  it('an archive.org recording counts; a book scan on the same site does not', () => {
    const tape = {
      claim: SAID,
      title: 'Transference — sermon recording, Next Chapter Radio, 3 January 2016',
      publisher: 'Internet Archive (nextchapterradio upload)',
      url: 'https://archive.org/details/x',
    };
    expect(isRecordingSource(tape)).toBe(true);
    expect(momentProblems({ sources: [tape] })).toHaveLength(2);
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
    expect(momentProblems({ sources: [{ ...hear, claim: SAID }] })).toHaveLength(2);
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
