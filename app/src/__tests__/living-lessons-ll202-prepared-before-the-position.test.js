// L202 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477),
// rebuilt under DR-1713 so the lesson teaches what Bishop Gwin said: his lines
// (HIS_LINES, held to his recorded words by bishop-gwin-lessons-quote-him.test.js)
// and his five points in his order. Below the gate, what is particular to this
// lesson: the points in order, who spoke in the Wednesday class (DR-0711), and
// Evangelist Mary E. Gwin's service and Darrell's code on Numbers 27:20, each in
// every reading and each said to be Darrell's own account (DR-0727).
import { describe, it, expect } from 'vitest';
import lesson, { HIS_LINES } from '../lib/living-lessons-rebuilt/ll202-prepared-before-the-position-homecoming-legacy-good-success-and-represent.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';
import { voiceAllowFor } from '../lib/bishop-gwin-lessons.js';

const id = 'll202-prepared-before-the-position-homecoming-legacy-good-success-and-represent';

livingLessonGate({
  id,
  lesson,
  ORDER: 202,
  ADDED: '2026-09-30',
  order: 202,
  added: '2026-09-30',
  // [reference, a span every text quotes]: the anchor and one span for each of his five points.
  spine: [
    ['Joshua 1:8', 'then thou shalt have good success'],
    ['Joshua 1:9', 'Be strong and of a good courage'],
    ['Psalms 139:14', 'I am fearfully and wonderfully made'],
    ['Psalms 145:4', 'One generation shall praise thy works to another'],
    ['Numbers 27:20', 'that all the congregation of the children of Israel may be obedient'],
    ['Matthew 5:16', 'Let your light so shine before men'],
    ['Romans 8:35', 'Who shall separate us from the love of Christ?'],
  ],
  // His lines are his voice (he says God, as he preached it); the church's own name is a name.
  voiceAllow: [...voiceAllowFor(HIS_LINES), /The Church Of The Living God/gi],
});

const readings = { lesson: lesson.lesson, ...lesson.levels };

describe('L202 — Bishop Gwin’s outline, and only his outline', () => {
  it('the adult lesson walks his five points in his order, then the close', () => {
    const at = (s) => lesson.lesson.indexOf(s);
    const points = [
      'ONE: SUCCESS REQUIRES COURAGE',
      'TWO: DO NOT LET OTHERS DEFINE YOU',
      'THREE: HOMECOMING IS ABOUT LEGACY',
      'FOUR: ONLY YAHWEH DEFINES SUCCESS',
      'FIVE: REPRESENT',
      'ONCE A CHRISTIAN, ALWAYS A CHRISTIAN',
      'THE WORD WEIGHS IT',
    ];
    for (const p of points) expect(at(p), p).toBeGreaterThan(-1);
    expect(points.map(at)).toEqual([...points.map(at)].sort((a, b) => a - b));
  });

  it('each point carries his own line for it', () => {
    for (const l of [
      'Brings me to point number one. Success requires courage.',
      'Number two, don’t let the campus define you.',
      'Number three, homecoming is about legacy.',
      'Number four only God defines success.',
      'Number five, paint the church orange.',
      'Once a Christian, always a Christian.',
    ]) {
      expect(lesson.lesson, l).toContain(`‘${l}’`);
    }
  });

  it('says once, plainly, which message his lines come from', () => {
    expect(lesson.lesson.match(/from his Sunday message of that title/g)).toHaveLength(1);
  });
});

describe('L202 — who spoke, and what Darrell gave after the class (DR-0711, DR-0727)', () => {
  it('Darrell’s code on Numbers 27:20 is in every reading, as his', () => {
    for (const [where, t] of Object.entries(readings)) {
      expect(t, where).toMatch(/that all the congregation of the children of Israel may be obedient\.?" \(Numbers 27:20\)/);
      expect(t, where).toContain('Darrell calls that a code.');
      expect(t, where).toContain('Leaders follow the code of conduct inside the Word.');
    }
  });

  it('Evangelist Mary E. Gwin’s service is in every reading, by Darrell’s account', () => {
    for (const [where, t] of Object.entries(readings)) {
      for (const s of [
        'Evangelist Mary E. Gwin',
        'choir director',
        'Christina, who now directs the choir',
        'adult education',
        'Parkland College',
        'MBA',
        'rent-to-own stores',
        'E-MEG Christian Center',
        'Darrell',
      ])
        expect(t, `${where}: ${s}`).toContain(s);
      expect(t, where).toMatch(/thank Yahweh/i);
    }
  });

  it('nothing of Darrell’s is put in Bishop Gwin’s mouth: DP’s words are DP’s', () => {
    expect(lesson.lesson).toMatch(/Darrell Poe \(DP\) told of the app he is building for his son/);
    expect(lesson.lesson).toMatch(/Darrell Poe \(DP\) added that the brain keeps changing/);
    for (const l of HIS_LINES) expect(l).not.toMatch(/\bapp\b|\bAI\b|brain|code of conduct/i);
  });
});
