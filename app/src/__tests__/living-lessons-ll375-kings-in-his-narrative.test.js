// L375 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED } from '../lib/living-lessons/ll375-kings-in-his-narrative-suffer-now-reign-later.js';
import { describe, it, expect } from 'vitest';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll375-kings-in-his-narrative-suffer-now-reign-later',
  lesson,
  ORDER,
  ADDED,
  order: 375,
  added: '2026-12-08',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Revelation 1:6', 'hath made us kings and priests'],
    ['2 Timothy 2:12', 'If we suffer, we shall also reign with him'],
    ['Galatians 6:7', 'whatsoever a man soweth, that shall he also reap'],
    ['Proverbs 16:32', 'he that ruleth his spirit than he that taketh a city'],
    ['Psalms 115:1', 'Not unto us, O LORD, not unto us, but unto thy name give glory'],
    ['Daniel 6:3', 'an excellent spirit was in him'],
  ],
});

describe('L375 — what is particular to this lesson', () => {
  it('is a spoken teaching rendered, never quoted, and names the two lessons it stands beside', () => {
    expect(lesson.lesson).toMatch(/a teaching spoken aloud by a man in a hard season/);
    expect(lesson.facilitator.howToRun).toMatch(/L374/);
    expect(lesson.facilitator.howToRun).toMatch(/L370/);
  });
  it('states his people’s history as record and names it persecution', () => {
    for (const text of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) {
      expect(text).toMatch(/Black (people in America|Americans)/);
      expect(text).toMatch(/persecution/);
      expect(text).toContain('all that will live godly in Christ Jesus shall suffer persecution');
    }
  });
  it('teaches wealth in three places and promises no price', () => {
    expect(lesson.lesson).toMatch(/Wealth of the mind inside your child, Wealth of the mind inside yourself, and Wealth in the earth/);
    for (const text of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) expect(text).toMatch(/promises no price/);
    expect(lesson.facilitator.talkingPoints.join(' ')).toMatch(/the speaker’s own counsel; the Word promises no price/);
  });
  it('hands every band the frame and says we need us all', () => {
    for (const text of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior]) {
      expect(text).toContain('the worlds were framed by the word of God');
      expect(text).toContain('the eye cannot say unto the hand, I have no need of thee');
      expect(text).toMatch(/We need us all/);
    }
    expect(lesson.levels.child).toContain('from everlasting to everlasting, thou art God');
    expect(lesson.levels.child).toMatch(/we need each kid and each family/);
  });
  it('tests a historian and a church by the Word, and takes no glory', () => {
    expect(lesson.lesson).toContain('let God be true, but every man a liar');
    expect(lesson.lesson).toMatch(/carry the name and not be of the Way/);
    expect(lesson.lesson).toContain('my glory will I not give to another');
  });
});
