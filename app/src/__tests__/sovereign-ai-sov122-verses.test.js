// @vitest-environment node
// =============================================================================
// sov122 — every quotation is the corpus verbatim, the Word frames the hour,
// the four questions and the matched response are carried in every band, what
// is only the newsletter's stays the newsletter's, the house is traced to its
// real files, and the lesson is whole in every band (DR-1864)
// =============================================================================
// Sovereign A.I. week 122, "Saying peace when there is no peace", is built from
// a reliability engineering newsletter Darrell forwarded with one word, Lesson,
// and a question about our own workers (Gmail thread 1a255da78a18ad6c). Built
// by scripts/sov122-fill.mjs, every verse filled from the KJV on disk, written
// as its own file under app/src/lib/sovereign-ai-lessons/ (DR-1830).
//
// SHAPE. The shared Living Lesson gate's pure checks (helpers/living-lesson-gate.js,
// DR-1477) are run on this Sovereign A.I. module by name; then the checks
// particular to this lesson.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, and that what the lesson says of our own outside
// witness, loop limits, restore drill, backup voice and home health check is
// what those files say. It cannot prove the Kubernetes page as read on
// 2026-12-14 (a fact about that day), nor the newsletter's jitter and
// load-shedding counsel (its first-hand hosts were refused by the sandbox).
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import * as WEEK_FILE from '../lib/sovereign-ai-lessons/sov122-saying-peace-when-there-is-no-peace.js';
import { fourBandFaults, fk, words, overlapOf, FOUR_BANDS } from './fixtures/four-band-ladder.js';
import {
  lessonGateFaults,
  stringsOf,
  corpusText,
  quotedPairs,
  verbatimFaults,
  voiceFaults,
  adversaryFaults,
  bareQuoteFaults,
} from './helpers/living-lesson-gate.js';

const ID = 'sov122-saying-peace-when-there-is-no-peace';
const MODULE = SOVEREIGN_AI_MODULES.find((m) => m.id === ID);
const REPO = join(process.cwd(), '..');
const src = (rel) => {
  const p = join(REPO, rel);
  return existsSync(p) ? readFileSync(p, 'utf8') : '';
};
const clone = () => JSON.parse(JSON.stringify(MODULE));

const READER_PLACES = ['bigIdea', 'inApp', 'lesson', 'child', 'youth', 'teen', 'senior'];
const TEACHING_PLACES = ['lesson', 'child', 'youth', 'teen', 'senior'];
const place = (M, p) => (['child', 'youth', 'teen', 'senior'].includes(p) ? M.levels[p] : M[p]);
const SPINE = [
  ['Jeremiah 6:14', 'saying, Peace, peace; when there is no peace'],
  ['Proverbs 27:23', 'know the state of thy flocks'],
  ['Luke 10:42', 'But one thing is needful'],
  ['Mark 6:31', 'rest a while'],
  ['1 Samuel 17:39', 'for I have not proved them'],
];
const REVIEW = 're-review: 2027-01-20';

// MEASURED 2026-12-14 on the written module (scripts/sov122-fill.mjs output):
// 22 anchor references. The anchor exact; the quoted floor a little low.
const ANCHOR_COUNT = 22;
const QUOTED_FLOOR = 100;

describe('sov122 is its own file, in the catalog, and is the whole lesson', () => {
  it('the file carries ORDER 122, its day, and the in-flight hold of 114..121', () => {
    expect(WEEK_FILE.ORDER).toBe(122);
    expect(WEEK_FILE.ADDED).toBe('2026-12-14');
    expect(WEEK_FILE.HELD).toEqual([114, 115, 116, 117, 118, 119, 120, 121]);
    expect(WEEK_FILE.default.id).toBe(ID);
  });

  it('the module exists once, as week 122, with all four bands opening on the title', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov122-/.test(m.id))).toHaveLength(1);
    for (const b of FOUR_BANDS) {
      expect(typeof MODULE.levels[b]).toBe('string');
      expect(MODULE.levels[b].startsWith(MODULE.title), b).toBe(true);
    }
  });

  it('carries its own prayer, to Yahweh, closing in Jesus’ Name', () => {
    expect(MODULE.prayer).toMatch(/^Yahweh,/);
    expect(MODULE.prayer).toMatch(/In Jesus’ Name, Amen\.$/);
  });
});

describe('the shared Living Lesson gate, run on this week check by check', () => {
  it('every check is empty', () => {
    const all = lessonGateFaults(MODULE, { spine: SPINE });
    for (const [name, faults] of Object.entries(all)) expect(faults, name).toEqual([]);
  });

  it(`at least ${QUOTED_FLOOR} referenced quotations are swept, so the sweep is not vacuous`, () => {
    const n = stringsOf(MODULE).reduce((a, t) => a + quotedPairs(t).filter((p) => p.ref).length, 0);
    expect(n).toBeGreaterThanOrEqual(QUOTED_FLOOR);
  });

  it('PROVEN-TO-CATCH: one altered word inside a quotation is caught', () => {
    const L = clone();
    L.lesson = L.lesson.replace('when there is no peace', 'when there is no rest');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the newsletter quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The guide said "a reliable system is one where recovery is almost boring."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalized adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God keeps the flock. Satan says peace.';
    expect(voiceFaults(L).length).toBeGreaterThan(0);
    expect(adversaryFaults(L)).toEqual(['Satan']);
  });
});

describe('anchor.ref names every verse quoted in a reader place, and nothing more', () => {
  const refs = MODULE.anchor.ref
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
  const quoted = new Set(
    READER_PLACES.flatMap((p) =>
      quotedPairs(place(MODULE, p))
        .map((q) => q.ref)
        .filter(Boolean)
    )
  );

  it(`the anchor carries exactly ${ANCHOR_COUNT} references, each resolving in the corpus, opening on the false peace`, () => {
    expect(refs.length).toBe(ANCHOR_COUNT);
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs.slice(0, 2)).toEqual(['Jeremiah 6:14', 'Proverbs 27:23']);
  });

  it('both ways: nothing on the anchor that a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].filter((r) => !refs.includes(r))).toEqual([]);
    expect(refs.filter((r) => !quoted.has(r))).toEqual([]);
  });

  it('the opening verse is the anchor of no earlier week of this course', () => {
    const earlier = SOVEREIGN_AI_MODULES.filter((m) => m.id !== ID).map((m) =>
      String((m.anchor && m.anchor.ref) || '')
        .split(';')[0]
        .trim()
    );
    expect(earlier).not.toContain('Jeremiah 6:14');
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place Jeremiah 6:14 and Proverbs 27:23 are quoted before the first word about computers', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(/\b(computer|server|system|software|A\.I\.|program|machine|API)s?\b/);
      expect(tech, `${p} teaches the machine`).toBeGreaterThan(0);
      expect(body.indexOf('(Jeremiah 6:14)'), `${p}: the false peace stands before the machines`).toBeLessThan(tech);
      expect(body.indexOf('(Proverbs 27:23)'), `${p}: the flock stands before the machines`).toBeLessThan(tech);
    }
  });

  it('every teaching place asks the four questions and tells our own green light that was wrong', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} four questions`).toMatch(/four (separate |different )?questions|fourfold/i);
      expect(t, `${p} the lockout`).toMatch(/twenty hours|almost a whole day/i);
      expect(t, `${p} Matthew 6:20`).toContain('(Matthew 6:20)');
    }
  });

  it('every teaching place keeps the one thing under load, and rests the tired rather than restarting them', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} Luke 10:42`).toContain('(Luke 10:42)');
      expect(t, `${p} Mark 6:31`).toContain('(Mark 6:31)');
      expect(t, `${p} rest, not replace`).toMatch(/did not (replace|send them away|dismiss)|Not replaced/i);
      expect(t, `${p} restarting can make it worse`).toMatch(/worse|cascad|fall over|bigger/i);
    }
    for (const p of ['lesson', 'youth', 'teen', 'senior']) {
      expect(place(MODULE, p), `${p} load shedding named`).toMatch(/load shedding/i);
      expect(place(MODULE, p), `${p} readiness named`).toMatch(/readiness/i);
      expect(place(MODULE, p), `${p} jitter named`).toMatch(/jitter/i);
    }
  });

  it('every teaching place proves the rescue before the day and writes it plain', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} 1 Samuel 17:39`).toContain('(1 Samuel 17:39)');
      expect(t, `${p} 1 Samuel 17:37`).toContain('(1 Samuel 17:37)');
      expect(t, `${p} Habakkuk 2:2`).toContain('(Habakkuk 2:2)');
      expect(t, `${p} proportion`).toContain('(Luke 14:28)');
    }
  });

  it('the earlier weeks are NAMED, not re-taught', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const w of ['week eighty-five', 'week one hundred four', 'week one hundred seven']) expect(t, `${p} ${w}`).toMatch(new RegExp(w, 'i'));
    }
  });

  it('Darrell’s question about our workers is answered in every teaching place, and nothing is changed', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} the workers`).toMatch(/workers|helpers/i);
      expect(t, `${p} nothing changed`).toMatch(
        /did not change|Neither is (changed|altered)|not changed|No worker (was |is )?(changed|altered)|changed no worker|No worker changed/i
      );
    }
  });

  it('THE BRIGHT LINE: every keeper we build sleeps, and He does not', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toMatch(/THE (BRIGHT LINE|MOST IMPORTANT PART)/);
      expect(t, `${p} Psalms 121:4`).toContain('(Psalms 121:4)');
    }
  });

  it('Jesus is confessed as the Lamb of Yahweh in every teaching place, and the Eternal Son in the lesson and the older bands', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/Lamb of Yahweh/);
      expect(place(MODULE, p), p).toContain('(John 1:29)');
      expect(place(MODULE, p), p).toContain('(Colossians 1:17)');
      expect(place(MODULE, p), p).toContain('(Hebrews 13:8)');
    }
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/Eternal Son/);
  });

  it('no decision record is recited, no link is printed, and the sponsor is left out', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
    for (const s of stringsOf(MODULE)) expect(s).not.toMatch(/https?:|www\.|github\.com|kubernetes\.io/i);
    for (const s of stringsOf(MODULE)) expect(s).not.toMatch(/Oracle|stateful architecture/i);
  });
});

describe('the tiers held apart in every reader place', () => {
  it('every teaching place carries the dated re-review and what is still open', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toContain(REVIEW);
      expect(t, `${p} says what is still open`).toMatch(/still open|remain open/i);
    }
  });

  it('the newsletter’s counsel is taught as reported, and the blocked read is said', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/only told to us|Only reported|Reported by the newsletter only|REPORTED|presented as the newsletter's own/);
      expect(place(MODULE, p), `${p} the read was blocked`).toMatch(/could not open|blocked|closed to our tools|could not be reached/i);
    }
  });

  it('the arithmetic is ours and correct', () => {
    expect(Math.round(30 * 24 * 60 * 0.001 * 10) / 10).toBe(43.2);
    expect(Math.round(365 * 24 * 0.001 * 100) / 100).toBe(8.76);
    expect(Math.round(365 * 24 * 60 * 0.0001 * 10) / 10).toBe(52.6);
    for (const p of ['lesson', 'teen', 'senior']) {
      for (const n of ['43.2', '8.76', '52.6']) expect(place(MODULE, p), `${p} ${n}`).toContain(n);
    }
  });
});

// -----------------------------------------------------------------------------
// The house, measured. If one of these fails, the records changed: edit the
// words in scripts/sov122-fill.mjs and run it with --rebuild so the page keeps
// telling the truth, in either direction (DR-0100).
// -----------------------------------------------------------------------------
describe('our own house: every claim the lesson makes is still true of the repository', () => {
  it('the outside witness checks usable, added after a ~20-hour lockout while the page served', () => {
    const s = src('.github/workflows/site-health.yml');
    expect(s).toMatch(/USABLE\s+— the BACKEND answers on the path the app uses/);
    expect(s).toMatch(/locked out for ~20 hours/);
    expect(s).toMatch(/Site-up is not app-usable/);
  });

  it('every NAS loop runs under a wall-clock timeout, a daily cap and a single-flight lock', () => {
    const s = src('infra/nas-loops/run.mjs');
    expect(s).toMatch(/1\. BUDGET\s+per-run wall-clock TIMEOUT/);
    expect(s).toMatch(/per-day CALL\s*\n\/\/\s+CAP/);
    expect(s).toMatch(/2\. LOCK\s+per-loop single-flight lockdir/);
  });

  it('the database backup is restored into a scratch database on drill days, weekly by default', () => {
    const s = src('infra/nas-db-backup/db_backup.sh');
    expect(s).toMatch(/A backup that has never been restored is a claim/);
    expect(s).toMatch(/BACKUP_DRILL_EVERY_DAYS:-7/);
    expect(s).toMatch(/SCRATCH="poetech_restore_drill"/);
  });

  it('the reading voice falls back to the device’s own voice and rests the dark road by cause', () => {
    const s = src('app/src/lib/voice-service.js');
    expect(s).toMatch(/the reader fell back to the phone's Web Speech/);
    expect(s).toMatch(/export const LITE_REST_MS = Object\.freeze\(\{ timeout: 30 \* 1000, road: 45 \* 1000/);
  });

  it('the home health check only observes and alerts: it restarts nothing and rests nothing (the stated gap)', () => {
    const s = src('infra/nas-loops/loops/health-check.sh');
    expect(s).toMatch(/it only observes/);
    expect(s).not.toMatch(/\b(systemctl restart|docker restart|synopkg restart)\b/);
  });
});

describe('provenance: the generator', () => {
  it('names the thread, fills every verse from the KJV on disk, measures before it writes, and writes its own file', () => {
    const g = src('scripts/sov122-fill.mjs');
    expect(g).toMatch(/1a255da78a18ad6c/);
    expect(g).toMatch(/import \{ kjvText \} from '\.\/lib\/kjv\.mjs'/);
    expect(g).toMatch(/return `"\$\{t\}" \(\$\{r\}\)`/);
    expect(g.indexOf('fourBandFaults(filled)')).toBeGreaterThan(0);
    expect(g.indexOf('fourBandFaults(filled)')).toBeLessThan(g.indexOf('writeSovLessonFile({'));
    expect(g).not.toMatch(/writeFileSync\(CATALOG/);
  });
});

describe('the four bands, measured on this tree', () => {
  it('passes the house four-band ladder with no faults', () => {
    expect(fourBandFaults(MODULE)).toEqual([]);
  });

  it('the measurements are what the record says they are', () => {
    // MEASURED 2026-12-14 by scripts/sov122-fill.mjs: adult 1,997 prose words;
    // child 0.541 / youth 0.623 / teen 0.614 / senior 0.861; grades 2.24 <
    // 4.10 < 5.63 < 9.31; worst overlap 0.094. Pinned with tolerance.
    expect(words(MODULE.lesson)).toBeGreaterThanOrEqual(1850);
    const g = Object.fromEntries(FOUR_BANDS.map((b) => [b, fk(MODULE.levels[b])]));
    expect(g.child).toBeLessThanOrEqual(5.0);
    expect(g.teen).toBeLessThanOrEqual(6.0);
    expect(g.senior).toBeLessThanOrEqual(10.0);
    let worst = 0;
    for (let i = 0; i < FOUR_BANDS.length; i += 1) {
      for (let j = i + 1; j < FOUR_BANDS.length; j += 1) worst = Math.max(worst, overlapOf(MODULE.levels[FOUR_BANDS[i]], MODULE.levels[FOUR_BANDS[j]]));
      worst = Math.max(worst, overlapOf(MODULE.levels[FOUR_BANDS[i]], MODULE.lesson));
    }
    expect(worst).toBeLessThan(0.25);
  });
});
