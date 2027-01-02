// L713: the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477), and below it what is particular to this lesson.
import { describe, expect, it } from 'vitest';
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll713-pressed-down-and-shaken-together-the-best-deal-in-town.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll713-pressed-down-and-shaken-together-the-best-deal-in-town',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 713,
  added: '2027-01-02',
  spine: [
    ['Luke 6:38', 'good measure, pressed down, and shaken together, and running over'],
    ['Matthew 7:12', 'all things whatsoever ye would that men should do to you, do ye even so to them'],
    ['Ecclesiastes 4:9', 'Two are better than one'],
    ['Ruth 2:16', 'handfuls of purpose'],
    ['Acts 17:26', 'hath made of one blood all nations of men'],
    ['Proverbs 11:1', 'A false balance is abomination to the LORD'],
    ['1 Timothy 6:10', 'the love of money is the root of all evil'],
    ['Matthew 10:14', 'shake off the dust of your feet'],
    ['Ephesians 6:17', 'the sword of the Spirit, which is the word of God'],
    ['John 1:29', 'Behold the Lamb of God'],
  ],
});

describe('L713: told fairly, and nobody is taught to hide harm', () => {
  it('a settlement is told as a claim that was settled, never as a finding', () => {
    expect(lesson.lesson).toMatch(/The government said that it had charged/);
    expect(lesson.levels.teen).toMatch(/to settle government claims/);
    expect(lesson.levels.senior).toMatch(/after the government charged that/);
  });
  it('shaking off the dust never means keeping quiet about harm, at any age', () => {
    expect(lesson.lesson).toMatch(/if someone is hurting you, get help and get away/);
    expect(lesson.levels.child).toMatch(/tell a grown-up you trust/);
    expect(lesson.levels.youth).toMatch(/if somebody is hurting you, you should/);
    expect(lesson.levels.teen).toMatch(/tell a trusted adult today/);
    expect(lesson.levels.senior).toMatch(/you ought to tell someone today/);
  });
});
