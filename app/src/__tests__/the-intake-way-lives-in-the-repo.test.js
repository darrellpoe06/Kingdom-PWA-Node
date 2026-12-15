// The intake Way lives in the repo, not in an hourly prompt.
// =============================================================================
// DR-1902. The lesson-intake Routine re-sent an 11,500-character standing
// prompt into a live session 24 times a day, unchanged between firings. The
// rules moved to docs/templates/lesson-intake-way.md, where they are free to
// keep. That move is only safe while the file still CARRIES them -- a rule
// that quietly fell out on the way is worse than one re-sent hourly, because
// nothing would say so. Every non-negotiable the prompt used to hold inline is
// pinned here by its own case, so dropping one reddens the case that names it.
//
// Deliberately offline: it reads the file on disk. No network, no gh, no model.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const WAY = join(ROOT, 'docs', 'templates', 'lesson-intake-way.md');
const read = () => readFileSync(WAY, 'utf8');

describe('the Way file exists at the path the Routine points at', () => {
  it('is on disk where the prompt sends the reader', () => {
    expect(existsSync(WAY)).toBe(true);
  });

  it('says plainly that it carries nothing new', () => {
    // If this file ever becomes the place a NEW rule is invented, the move
    // stops being a move and becomes an edit nobody reviewed.
    expect(read()).toContain('Nothing below is new');
  });
});

describe('every non-negotiable the hourly prompt carried inline is still here', () => {
  // Each entry is one rule. The label is what a reader loses if the line goes.
  const RULES = [
    ['a row is read by id and tags, never by its body', 'Never a body'],
    ["Darrell's first account", 'f13843f2-742b-4f8a-82af-7ecfbdc536ec'],
    ["Darrell's phone account", 'c2a6c39a-ae99-4ff7-83c6-b927e2e7f1cc'],
    ['a member row needs the Governor', 'lesson-approved'],
    ['a member is named only on their own say-so', 'lesson-name-ok'],
    ['and never when they asked to stay anonymous', 'lesson-anonymous'],
    ['a member row is reported by id, never by name', 'never by name'],
    ['all four age bands or the band gate fails', 'child, youth, teen, senior'],
    ['published is a deploy, not a push', 'lesson-published'],
    ['and it is decided by the commit, not the list', 'never by list position'],
    ["the public road never carries a person's words", 'must never serve `inbox-lesson-body.yml`'],
    ['the dispatches go one at a time', 'one at a time'],
    ['a recording is waiting, not ready', 'voice-failed'],
    ['never guess who was speaking', 'Never guess a voice'],
    ['one teaching is one lesson', 'parallel-compared'],
    ['the verses come from the corpus, verbatim', 'KJV corpus on disk'],
    ['a build cleans up after itself', 'P65'],
    ['nothing matching ends silently', 'End silently'],
  ];

  for (const [lost, line] of RULES) {
    it(`still says: ${lost}`, () => {
      expect(read()).toContain(line);
    });
  }
});

describe('the cheap first read is the gate, not a suggestion', () => {
  // This is the part that actually saves the budget: a tick that finds nothing
  // must cost nothing. Without it the file is just the old prompt in a new
  // place, and the hourly dispatch comes straight back.
  it('opens with the cheapest read before anything else', () => {
    expect(read()).toContain('The cheap first read');
  });

  it('ends the tick silently when the builder is on hold', () => {
    const src = read();
    expect(src).toContain('vendor_limit: hold');
    expect(src).toContain('end the tick silently');
  });

  it('reports a standing blocker once, not once an hour', () => {
    expect(read()).toContain('once**, not once an hour');
  });

  it('treats an unnamed queue as unbuildable rather than guessing', () => {
    const src = read();
    expect(src).toContain('by unknown');
    expect(src).toContain('an unnamed queue is an unbuildable queue');
  });

  it('never reads an unread queue as an empty one', () => {
    expect(read()).toContain('An unread queue is never an empty one');
  });
});

describe('the record that moved it says why', () => {
  const DR = join(ROOT, 'docs', 'decisions', 'DR-1902-a-token-cost-is-a-candidate-for-its-own-replacement.md');

  it('DR-1902 is on disk', () => {
    expect(existsSync(DR)).toBe(true);
  });

  it('keeps the measurement that justifies the move', () => {
    // DR-0076 section 4: a quantitative claim is a measurement on the real
    // artifact. Lose these numbers and the decision reads as a preference.
    const src = readFileSync(DR, 'utf8');
    expect(src).toContain('11,500 characters');
    expect(src).toContain('24 firings a day');
    expect(src).toContain('750k tokens');
  });

  it('keeps the aim in the words it was given in', () => {
    expect(readFileSync(DR, 'utf8')).toContain('Until we no longer need an AI');
  });
});
