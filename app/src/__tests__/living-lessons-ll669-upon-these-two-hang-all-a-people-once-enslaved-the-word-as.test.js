// L669 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED } from '../lib/living-lessons/ll669-upon-these-two-hang-all-a-people-once-enslaved-the-word-as.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll669-upon-these-two-hang-all-a-people-once-enslaved-the-word-as',
  lesson,
  ORDER,
  ADDED,
  order: 669,
  added: '2026-12-27',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Matthew 22:37', 'Thou shalt love the Lord thy God with all thy heart, and with all thy soul, and with all thy mind.'],
    ['Matthew 22:39', 'Thou shalt love thy neighbour as thyself.'],
    ['Matthew 22:40', 'On these two commandments hang all the law and the prophets.'],
    ['Exodus 23:9', 'for ye know the heart of a stranger'],
    ['Ephesians 4:27', 'Neither give place to the devil.'],
    ['Ephesians 4:15', 'speaking the truth in love'],
    ['1 John 4:20', 'and hateth his brother, he is a liar'],
    ['2 Timothy 3:16', 'All scripture is given by inspiration of God'],
    ['Acts 17:26', 'one blood'],
  ],
});

// The wrong is named at every age, and no people is charged as a whole (Darrell: no room for the enemy, and nothing excused).
describe('LL669: the wrong is named, and guilt is never given to a color', () => {
  const places = { adult: lesson.lesson, ...lesson.levels };
  it('every telling says plainly that people were enslaved or held without pay', () => {
    for (const [who, t] of Object.entries(places)) expect(t, who).toMatch(/enslaved|made to work for no pay/);
  });
  it('every telling says that not everyone took part', () => {
    for (const [who, t] of Object.entries(places))
      expect(t, who).toMatch(
        /some refused it|Some said no and helped|people of every color who stood up|does not let us hate back|those of other complexions who opposed/
      );
  });
});
