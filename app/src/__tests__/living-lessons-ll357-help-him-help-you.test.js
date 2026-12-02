// L357 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. His own quoted lines are his voice, not
// ours (voiceAllowFor, DR-1713). Below it, what is particular to this lesson:
// Bishop Gwin's teaching on Luke 15, in his order.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED, UNCHECKED, HIS_LINES } from '../lib/living-lessons/ll357-help-him-help-you.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';
import { voiceAllowFor } from '../lib/bishop-gwin-lessons.js';

livingLessonGate({
  id: 'll357-help-him-help-you',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 357,
  added: '2026-12-01',
  // 89 referenced quotations: richly Scriptural, the whole of Luke 15 read in the KJV across the bands.
  minQuoted: 85,
  // His lines are his voice; the church's own name is a name, not our voice.
  voiceAllow: [...voiceAllowFor(HIS_LINES), /The Church Of The Living God/g],
  // [reference, a span every text quotes]: the complaint, the Lord's purpose, and one span for each turn of Luke 15.
  spine: [
    ['Luke 15:2', 'This man receiveth sinners, and eateth with them'],
    ['Luke 5:32', 'I came not to call the righteous, but sinners to repentance'],
    ['Luke 15:6', 'Rejoice with me; for I have found my sheep which was lost'],
    ['Luke 15:10', 'there is joy in the presence of the angels of God over one sinner that repenteth'],
    ['Luke 15:17', 'when he came to himself'],
    ['Luke 15:20', 'his father saw him, and had compassion, and ran'],
    ['Luke 15:24', 'he was lost, and is found'],
  ],
});

describe('L357 — Bishop Gwin’s teaching, in his order', () => {
  it('the adult lesson walks his movements and his six points in his order', () => {
    const at = (s) => lesson.lesson.indexOf(s);
    const points = [
      'WHO IS SPEAKING',
      'THE MESSAGE CAME OUT OF CHAOS',
      'THE LEAST OF THESE',
      'HE GOES TO THEM',
      'CHANGE YOUR SEAT',
      'THE PHARISEE AND THE PUBLICAN',
      'ONE: YOU MAY HAVE LOST, BUT YOU ARE STILL VALUABLE',
      'TWO: YOU ARE WORTH THE SEARCH',
      'THREE: EVERYTHING THAT GLITTERS IS NOT GOLD',
      'FOUR: HE CAME TO HIMSELF',
      'FIVE: THE FATHER RESTORES HIM',
      'SIX: LOST AT HOME',
      'THE WORD WEIGHS IT',
      'WHAT TO DO THIS WEEK',
      'TALK ABOUT IT TOGETHER',
    ];
    for (const p of points) expect(at(p), p).toBeGreaterThan(-1);
    expect(points.map(at)).toEqual([...points.map(at)].sort((a, b) => a - b));
  });

  it('his trivia of the day is answered from the text itself, which never names him prodigal', () => {
    const q = lesson.quiz.questions.find((x) => /trivia of the day/.test(x.q));
    expect(q.explain).toContain('(Luke 15:13)');
    expect(JSON.stringify(lesson.levels)).not.toMatch(/\$2 bill|you're not going to get no/);
  });
});
