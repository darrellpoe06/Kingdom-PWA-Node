// @vitest-environment node
// History in a lesson (DR-1894): the scaffold every new Living Lesson starts
// from asks for the earliest record stated plainly, the contested points named
// once, and a close on the heart of Yahweh. Darrell gave that correction on
// L377 (DR-1817); this keeps the next lesson from needing it again.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SCAFFOLD = readFileSync(join(process.cwd(), '..', 'scripts', 'new-lesson.mjs'), 'utf8');

/** What the scaffold's adult-lesson prompt is missing, by name. */
export function scaffoldGaps(src) {
  const line = src.split('\n').find((l) => l.includes('the adult lesson: sections in CAPITALS')) || '';
  const gaps = [];
  if (!/earliest record stated plainly/.test(line)) gaps.push('the earliest record');
  if (!/contested points with what is said and what the record gives/.test(line)) gaps.push('the contested points');
  if (!/close on the heart of Yahweh/.test(line)) gaps.push('the close');
  if (!/no longer than the teaching needs/.test(line)) gaps.push('the length');
  if (!/DR-1894/.test(line)) gaps.push('the record');
  return gaps;
}

describe('the lesson scaffold asks for history the way DR-1894 says', () => {
  it('the adult prompt names the earliest record, the contested points, the close and the length', () => {
    expect(scaffoldGaps(SCAFFOLD)).toEqual([]);
  });

  it('PROVEN TO CATCH: a scaffold with the line cut back is named for each thing it lost', () => {
    const cut = SCAFFOLD.replace(/; where it carries history[^']*\(DR-1894\)/, '');
    expect(cut).not.toBe(SCAFFOLD);
    expect(scaffoldGaps(cut)).toEqual(['the earliest record', 'the contested points', 'the close', 'the length', 'the record']);
  });
});
