// L360 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Below it, what is particular to this lesson:
// Bishop Gwin's Sunday outline (four stages, seven ways) and his Wednesday
// points, in his order (DR-1713).
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED, UNCHECKED, HIS_LINES } from '../lib/living-lessons/ll360-theres-always-another-way.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';
import { voiceAllowFor } from '../lib/bishop-gwin-lessons.js';

livingLessonGate({
  id: 'll360-theres-always-another-way',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 360,
  added: '2026-12-01',
  // His lines are his voice; the church's own name is a proper name, not our voice.
  voiceAllow: [...voiceAllowFor(HIS_LINES), /The Church Of The Living God/g],
  // [reference, a span every text quotes]: the anchor, the rebuke, and the ways out he named.
  spine: [
    ['Luke 9:56', 'And they went to another village'],
    ['Luke 9:55', 'Ye know not what manner of spirit ye are of'],
    ['Ephesians 4:26', 'Be ye angry, and sin not'],
    ['James 5:16', 'Confess your faults one to another'],
    ['1 Peter 5:7', 'for he careth for you'],
    ['Romans 12:21', 'overcome evil with good'],
  ],
});

describe('L360 — Bishop Gwin’s outline, and only his outline', () => {
  it('the adult lesson walks his Sunday sermon, then his Wednesday study, in his order', () => {
    const at = (s) => lesson.lesson.indexOf(s);
    const points = [
      'WHAT ANGER IS',
      'THE FOUR STAGES',
      'THE VILLAGE THAT WOULD NOT RECEIVE HIM',
      'ONE: PRAY',
      'TWO: IDENTIFY THE SOURCE OF YOUR ANGER',
      'THREE: CONFESS YOUR FAULTS',
      'FOUR: GIVE YAHWEH YOUR ANGER',
      'FIVE: FORGIVE OTHERS THE WAY YOU WANT TO BE FORGIVEN',
      'SIX: DO NOT LET ANYBODY OR ANYTHING SEPARATE YOU FROM THE LOVE OF YAHWEH',
      'SEVEN: LOOK FOR ANOTHER WAY',
      'THE STUDY ON WEDNESDAY',
      'FIVE: HIS FACE WAS SET',
      'SIX: EVERYBODY WILL NOT RECEIVE YOU',
      'SEVEN: DO NOT LET ANGER SPEAK FOR YOU',
      'THE WORD WEIGHS IT',
      'WHAT TO DO THIS WEEK',
      'TALK TOGETHER',
    ];
    for (const p of points) expect(at(p), p).toBeGreaterThan(-1);
    expect(points.map(at)).toEqual([...points.map(at)].sort((a, b) => a - b));
  });

  it('his seven ways and his three Wednesday points are printed in his own words, in his order', () => {
    const at = (s) => lesson.lesson.indexOf(`‘${s}’`);
    const his = [
      'You don’t lose it when you’re praying. You only lose it when you’re not praying.',
      'identify the source of your anger.',
      'confess your anger.',
      'Give God your anger.',
      'Forgive others the way you want to be forgiven.',
      'Don’t let their anger become your anger. Don’t let their wilderness become your wilderness.',
      'Look for another way.',
      'The detours happen, but the destination remains the same.',
      'Everybody won’t receive you.',
      'Don’t let anger speak for you.',
    ];
    for (const h of his) expect(HIS_LINES).toContain(h);
    for (const h of his) expect(at(h), h).toBeGreaterThan(-1);
    expect(his.map(at)).toEqual([...his.map(at)].sort((a, b) => a - b));
  });
});
