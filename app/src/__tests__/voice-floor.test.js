// DR-1729: only ONE voice reads at a time. The lesson screen's narrator and the app's READ panel
// each take the floor before they speak; whoever held it is quieted first.
import { describe, it, expect, beforeEach } from 'vitest';
import { takeFloor, leaveFloor, floorHolder, _resetFloorForTests } from '../lib/voice-floor.js';
import { clauseSegments, stopIsNotAnEnd } from '../lib/speech-shape.js';

beforeEach(() => _resetFloorForTests());

describe('one voice at a time', () => {
  it('a second reader quiets the first, and is not quieted by taking the floor again itself', () => {
    const quiet = [];
    takeFloor('app-reader', () => quiet.push('app'));
    takeFloor('lesson-narrator', () => quiet.push('lesson'));
    expect(quiet).toEqual(['app']);
    takeFloor('lesson-narrator', () => quiet.push('lesson'));
    expect(quiet).toEqual(['app']);
    takeFloor('app-reader', () => quiet.push('app'));
    expect(quiet).toEqual(['app', 'lesson']);
    expect(floorHolder()).toBe('app-reader');
  });
  it('a reader that left is not quieted, and one that throws never blocks the next', () => {
    const quiet = [];
    takeFloor('lesson-narrator', () => quiet.push('lesson'));
    leaveFloor('lesson-narrator');
    takeFloor('app-reader', () => {
      throw new Error('cannot stop');
    });
    expect(quiet).toEqual([]);
    expect(() => takeFloor('lesson-narrator', () => {})).not.toThrow();
    expect(floorHolder()).toBe('lesson-narrator');
  });
});

describe('a full stop that does not end the sentence does not cut the reading', () => {
  it('a title and initials stay in one spoken sentence (the lesson Darrell sent)', () => {
    const t =
      'In October 1997 Dr. Frederick K.C. Price began teaching Race, Religion & Racism on his Ever Increasing Faith television program. He was the founder.';
    expect(clauseSegments(t)).toEqual([
      'In October 1997 Dr. Frederick K.C. Price began teaching Race, Religion & Racism on his Ever Increasing Faith television program.',
      'He was the founder.',
    ]);
  });
  it('decimals and verse marks stay whole; real sentence ends still cut, "I." included', () => {
    expect(clauseSegments('So did I. Then he left. It cost 3.5 dollars. See v. 3 and St. Paul. The end.')).toEqual([
      'So did I.',
      'Then he left.',
      'It cost 3.5 dollars.',
      'See v. 3 and St. Paul.',
      'The end.',
    ]);
    expect(stopIsNotAnEnd('He went home.', ' Then he slept.')).toBe(false);
  });
  it('every segment is still an exact substring, in order (the follow-along depends on it)', () => {
    const t = 'Mr. A. B. Carter met Dr. King at 2.30 in St. Louis. "Fear not." (Luke 2:10) Rev. Jones spoke.';
    let at = 0;
    for (const seg of clauseSegments(t)) {
      const i = t.indexOf(seg, at);
      expect(i).toBeGreaterThanOrEqual(at);
      at = i + seg.length;
    }
  });
});
