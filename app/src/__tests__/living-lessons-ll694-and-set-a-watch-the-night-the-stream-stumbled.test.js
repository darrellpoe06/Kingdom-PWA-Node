// L694 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477),
// and below it what is particular to this lesson: the record told as it was, with what is not proven said.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED } from '../lib/living-lessons/ll694-and-set-a-watch-the-night-the-stream-stumbled.js';
import { lessonPoints } from '../lib/lesson-format.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll694-and-set-a-watch-the-night-the-stream-stumbled',
  lesson,
  ORDER,
  ADDED,
  order: 694,
  added: '2027-01-01',
  minQuoted: 85,
  spine: [
    ['Nehemiah 4:9', 'we made our prayer unto our God, and set a watch against them day and night'],
    ['Mark 13:37', 'And what I say unto you I say unto all, Watch.'],
    ['Proverbs 18:13', 'He that answereth a matter before he heareth it, it is folly and shame unto him.'],
    ['Ecclesiastes 4:9', 'Two are better than one'],
    ['Proverbs 6:7-8', 'Which having no guide, overseer, or ruler, Provideth her meat in the summer'],
    ['Revelation 14:13', 'rest from their labours; and their works do follow them'],
    ['Psalms 127:1', 'except the LORD keep the city, the watchman waketh but in vain'],
  ],
});

describe('L694 — the watch, and the work that outlives us', () => {
  const bands = [lesson.lesson, ...Object.values(lesson.levels)];
  it('every band is weighed by the Word, closes on the Lamb who was offered once, and says why He allows it', () => {
    for (const t of bands) {
      expect(t).toContain('WEIGHED BY THE WORD.');
      expect(t).toMatch(/THE LAMB\./);
      expect(t).toMatch(/Hebrews 10:12/);
      expect(t).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('tells what was gained and that it was found together, and owns the answer given too fast', () => {
    for (const t of bands) {
      expect(t).toMatch(/Bryan Andrew Wilson/);
      expect(t).toMatch(/Darrell/);
      expect(t).toMatch(/seven|tried and tried/i);
    }
  });
  it('says what is not proven, and gives no address or make of ours away', () => {
    expect(lesson.inApp).toMatch(/it was not proven/);
    for (const k of ['teen', 'senior']) expect(lesson.levels[k]).toMatch(/has not been proven|we claim no more than that/);
    expect(JSON.stringify(lesson)).not.toMatch(/192\.168|100\.\d+\.|Ollama|NVIDIA|Synology/i);
  });
  it('the speaker is handed every point', () => {
    expect(lessonPoints(lesson.lesson).length).toBeGreaterThanOrEqual(17);
  });
});
