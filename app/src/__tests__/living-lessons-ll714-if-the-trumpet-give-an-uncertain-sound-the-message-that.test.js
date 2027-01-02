// L714: the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477), and below it what is particular to this lesson.
import { describe, expect, it } from 'vitest';
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll714-if-the-trumpet-give-an-uncertain-sound-the-message-that.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll714-if-the-trumpet-give-an-uncertain-sound-the-message-that',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 714,
  added: '2027-01-02',
  spine: [
    ['1 Corinthians 14:8', 'if the trumpet give an uncertain sound'],
    ['Matthew 7:7', 'knock, and it shall be opened unto you'],
    ['Isaiah 62:6', 'I have set watchmen upon thy walls'],
    ['Proverbs 18:13', 'He that answereth a matter before he heareth it'],
    ['Deuteronomy 19:15', 'at the mouth of two witnesses'],
    ['Habakkuk 2:2', 'Write the vision, and make it plain upon tables'],
    ['Acts 12:16', 'But Peter continued knocking'],
    ['Psalms 121:4', 'shall neither slumber nor sleep'],
    ['Revelation 3:20', 'Behold, I stand at the door, and knock'],
    ['John 1:29', 'Behold the Lamb of God'],
  ],
});

describe('L714: told straight, and nobody is exposed', () => {
  const all = JSON.stringify(lesson);
  it('whoever wrote is not named, nor the home, nor a word of what was written', () => {
    expect(all).toMatch(/is not named, and what was written stays private/);
    expect(all).not.toMatch(/Koehn|Champaign|Danville|Street,|\$\d/);
  });
  it('it does not claim the bell is proven', () => {
    expect(lesson.lesson).toMatch(/and not before/);
    expect(lesson.levels.teen).toMatch(/do not yet have the right to say that we know/);
  });
  it('a young person in danger is given somebody to call', () => {
    expect(lesson.levels.teen).toMatch(/dial 988/);
  });
});
