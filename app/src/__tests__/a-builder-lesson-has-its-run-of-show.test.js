// =============================================================================
// A BUILDER LESSON HAS ITS RUN OF SHOW (DR-1979)
// =============================================================================
// Measured 2026-12-16: every lesson the NAS home builder (DR-0669) landed had
// talking points but no facilitator.howToRun, so each counted as "waiting" in
// the library ratchet (DR-1266). Main stood at exactly the frozen waiting
// count, and every open builder PR read one over and failed. The builder now
// writes the hour (run_of_show in infra/nas-lesson-builder/lesson_builder.py)
// and scripts/backfill-run-of-show.mjs gave the landed ones theirs. This file
// is the standing check: a builder lesson without its run of show fails here,
// by name, before the ratchet's bare count does.
// =============================================================================
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { runOfShow, movementTitlesFromLesson, titleCase, readAloud } from '../../../scripts/lib/run-of-show.mjs';
import { insertHowToRun, jsString, BUILDER_MARK } from '../../../scripts/lib/run-of-show.mjs';

const DIR = join(process.cwd(), 'src', 'lib', 'living-lessons');
const files = readdirSync(DIR).filter((f) => /^ll\d+-.*\.js$/.test(f));
const builderFiles = files.filter((f) => readFileSync(join(DIR, f), 'utf8').slice(0, 600).includes(BUILDER_MARK));

// The same expected hour infra/nas-lesson-builder/test_lesson_builder.py pins
// (RUN_OF_SHOW_EXPECTED), so the Python and JS layouts cannot drift unseen.
const EXPECTED =
  'Sixty minutes. 0-10: read Psalms 23:1 and John 10:11 aloud. 10-23: The Lord Is My Shepherd. ' +
  '23-37: The Good Shepherd Gives His Life. 37-50: Goodness and Mercy. 50-60: the talking points, then the quiz.';

describe('the run of show is laid out from the lesson itself', () => {
  it('reads the anchors, then the movements in order, then the talk and the quiz', () => {
    const lesson = [
      'THE SHEPHERD PSALM.',
      'This lesson comes from a message.',
      '1. Points to carry.\n2. Another point.',
      '1. THE LORD IS MY SHEPHERD. Psalm 23 opens on Him.',
      '2. THE GOOD SHEPHERD GIVES HIS LIFE. John 10 shows Him.',
      '3. GOODNESS AND MERCY. They follow.',
      'TALK ABOUT IT TOGETHER.',
    ].join('\n\n');
    const titles = movementTitlesFromLesson(lesson);
    expect(titles).toEqual(['The Lord Is My Shepherd', 'The Good Shepherd Gives His Life', 'Goodness and Mercy']);
    expect(runOfShow({ anchorRef: 'Psalms 23:1; John 10:11', movementTitles: titles })).toBe(EXPECTED);
  });

  it('names the verses plainly and keeps small words low', () => {
    expect(readAloud('Romans 8:28')).toBe('Romans 8:28');
    expect(readAloud('A 1:1; B 2:2; C 3:3')).toBe('A 1:1, B 2:2 and C 3:3');
    expect(titleCase('STAND ON THE MIGHTY HAND OF YAHWEH')).toBe('Stand on the Mighty Hand of Yahweh');
  });
});

describe('every lesson the NAS builder wrote carries its run of show', () => {
  it('there are builder lessons to check (the check is not empty)', () => {
    expect(builderFiles.length).toBeGreaterThan(0);
  });

  it('each one has facilitator.howToRun', async () => {
    const missing = [];
    for (const f of builderFiles) {
      const L = (await import(/* @vite-ignore */ join(DIR, f))).default;
      if (!L?.facilitator?.howToRun) missing.push(f);
    }
    expect(missing, 'run: node scripts/backfill-run-of-show.mjs').toEqual([]);
  });

  it('PROVEN-TO-CATCH: a facilitator without it is placed into, and a quote survives', () => {
    const src = "export default {\n  facilitator: {\n    talkingPoints: [\n      'One',\n    ],\n  },\n  lesson: `x`,\n};\n";
    const out = insertHowToRun(src, "Sixty minutes. 0-10: read Yahweh's Word aloud.");
    expect(out).toContain('    howToRun:\n      "Sixty minutes. 0-10: read Yahweh\'s Word aloud.",\n  },');
    expect(insertHowToRun('export default { lesson: `x` };', 'y')).toBeNull();
    expect(jsString("a'b\\c")).toBe('"a\'b\\\\c"');
    expect(jsString('plain')).toBe("'plain'");
    expect(jsString(`both ' and "`)).toBe(`'both \\' and "'`);
  });
});
