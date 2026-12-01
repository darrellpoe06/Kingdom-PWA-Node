// L361 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477),
// for Bishop Gwin's Love Unlimited message in his own words (DR-1713): on its own
// number and day, the spine in every band, every quotation verbatim, our voice
// naming Yahweh (his quoted lines are his voice, voiceAllowFor), the three
// talk-together directions per band, real band shares and no reworded copy, two
// parables and ten questions. Below it, what is particular to this lesson: his
// three points in his order, after the kinds of love he opened with.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED, HIS_LINES } from '../lib/living-lessons/ll361-i-want-to-love-like-him.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';
import { voiceAllowFor } from '../lib/bishop-gwin-lessons.js';

livingLessonGate({
  id: 'll361-i-want-to-love-like-him',
  lesson,
  ORDER,
  ADDED,
  order: 361,
  added: '2026-12-01',
  // [reference, a span every text quotes]: the anchor, the cross, the least of these, the testimony, the feast, love in deed, the new heart.
  spine: [
    ['1 John 4:16', 'God is love; and he that dwelleth in love dwelleth in God, and God in him'],
    ['Romans 5:8', 'while we were yet sinners, Christ died for us'],
    ['Matthew 25:40', 'ye have done it unto me'],
    ['Mark 5:19', 'tell them how great things the Lord hath done for thee'],
    ['Luke 14:14', 'for they cannot recompense thee'],
    ['1 John 3:18', 'let us not love in word, neither in tongue; but in deed and in truth'],
    ['Ezekiel 36:26', 'A new heart also will I give you'],
  ],
  // His quoted lines say God as he preached it; the church's name carries it too.
  voiceAllow: [...voiceAllowFor(HIS_LINES), /The Church Of The Living God/g],
});

describe('L361 — Bishop Gwin’s outline, in his order', () => {
  const at = (s) => lesson.lesson.indexOf(s);
  const inOrder = (points) => {
    for (const p of points) expect(at(p), p).toBeGreaterThan(-1);
    expect(points.map(at)).toEqual([...points.map(at)].sort((a, b) => a - b));
  };

  it('the adult lesson walks his message in his order: the call to give, the text, the kinds of love, then his three points', () => {
    inOrder([
      'BEFORE THE MESSAGE: THE CALL TO GIVE',
      'THE TEXT AND THE TITLE',
      'THE PETALS AND THE KINDS OF LOVE',
      'ONE: OUR LOVE SHOULD LOOK LIKE THE LOVE OF JESUS',
      'TWO: OUR LOVE SHOULD TAKE US TO UNEXPECTED PLACES',
      'THREE: TO LOVE LIKE HIM IS GOING TO COST YOU',
      'THE WORD WEIGHS IT',
    ]);
  });

  it('each point opens with his own words for it', () => {
    inOrder([
      '‘Number one, our love should look like the love of Jesus.’',
      '‘Number two, our love should take us to unexpected places.’',
      '‘To love like Him is going to cost you.’',
    ]);
  });

  it('quotes at least twelve of his lines, eight of them in the adult lesson', () => {
    expect(HIS_LINES.length).toBeGreaterThanOrEqual(12);
    expect(HIS_LINES.filter((l) => lesson.lesson.includes(`‘${l}’`)).length).toBeGreaterThanOrEqual(8);
  });
});
