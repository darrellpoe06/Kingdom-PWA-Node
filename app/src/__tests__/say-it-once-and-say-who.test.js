// Said once, and whoever said it is named first (DR-2596).
import { describe, it, expect } from 'vitest';
import { sayOnce, saysAgain, sentencesOf } from '../lib/say-once.js';
import { makerName, withCredit } from '../lib/lesson-sources.js';
import { allPeople, peopleByAge, stoodOn, withTheirNames } from '../lib/lesson-people.js';
import { learnInventory } from '../lib/learn-presentation/integrity.js';

const LESSONS = learnInventory().flatMap((c) => c.lessons);
const LEVELS = ['adult', 'senior', 'teen', 'youth', 'child'];

describe('said once', () => {
  it('a sentence that only says the last one again is left out; a new one, and the Word, stay', () => {
    const got = sayOnce([
      'She worked nights for ten years.',
      'She worked nights for ten long years. Then she opened a bakery. "Be ye doers of the word" (James 1:22)',
      'For ten years she was working nights. The bakery feeds the street. "Be ye doers of the word" (James 1:22)',
    ]);
    expect(got).toEqual([
      'She worked nights for ten years.',
      'Then she opened a bakery. "Be ye doers of the word" (James 1:22)',
      'The bakery feeds the street.',
    ]);
    expect(sayOnce(['Trust Him.', 'Trust Him.'])[1]).toBe('Trust Him.'); // too short to judge: left alone
  });
  it('a contrast is never taken for a repeat', () => {
    const t = ['People care when one group is hurt.', 'When another group is hurt, people do not care.'];
    expect(sayOnce(t)).toEqual(t);
  });
  it('a name or a number the first one did not have is news, and U.S. is not the end of a sentence', () => {
    const t = ['She sailed a big ship for years.', 'She sailed a big ship for 19 years in the U.S. Navy.'];
    expect(sayOnce(t)).toEqual(t);
    expect(sentencesOf(t[1])).toHaveLength(1);
  });
  it('a quotation is never cut in two', () => {
    expect(sentencesOf('He said "Go. Sin no more." (John 8:11) Then he left.')).toEqual(['He said "Go. Sin no more." (John 8:11)', 'Then he left.']);
  });
  it('no lesson, at any age, says one thing twice in what the people said', () => {
    const twice = [];
    for (const r of allPeople()) {
      const lesson = LESSONS.find((l) => l.id === r.lesson);
      for (const level of LEVELS) {
        if (level === 'child') continue;
        const paras = peopleByAge(lesson, level, false)
          .here.split(/\n\n/)
          .slice(1)
          .map((p) => sentencesOf(p).filter((x) => !/"/.test(x)));
        paras.forEach((p, i) =>
          p.forEach(
            (x) =>
              paras
                .slice(0, i)
                .flat()
                .some((y) => saysAgain(x, y)) && twice.push(`${r.lesson.slice(0, 12)} ${level}: ${x.slice(0, 110)}`)
          )
        );
      }
    }
    expect(twice).toEqual([]);
  });
  it('not one point is lost: each is in this sitting or a later one', () => {
    for (const r of allPeople()) {
      const lesson = LESSONS.find((l) => l.id === r.lesson);
      const { here, parts } = peopleByAge(lesson, 'adult', false);
      expect((here + parts.join(' ')).length, r.lesson).toBeGreaterThan(200);
      expect(here + parts.join(' '), r.lesson).not.toMatch(/\[\[|The record bears this out/);
      expect(r.people.flatMap((p) => p.said).some(stoodOn)).toBe(false);
    }
  });
});

describe('credit first', () => {
  it('names whoever put it online before anything they said, once', () => {
    const rec = { ll1: { kind: 'sent-in', sources: [{ link: 'https://x.test/a', maker: 'Asia Star' }] } };
    const l = { id: 'll1-a' };
    expect(withCredit('A TITLE.\n\nTHE ISSUE. Words.', l, rec).split('\n\n')[1]).toBe(
      'WHO WE HEARD. This came from Asia Star, who put it online. This lesson weighs it by the Word.'
    );
    expect(withCredit('A TITLE\n\nTHAT RUNS ON. Words.', l, rec)).toMatch(/^WHO WE HEARD/);
    expect(withCredit('A TITLE.\n\nAsia Star said it.', l, rec)).not.toContain('WHO WE HEARD');
    expect(withCredit('A TITLE.', { id: 'll2-a' }, rec)).toBe('A TITLE.');
  });
  it('a card that names nobody is not made into a name', () => {
    for (const x of ['', 'Instagram creator', 'A recorded live panel of pastors', 'Cable news broadcast', 'YouTube Movies', 'Senate hearing recording'])
      expect(makerName(x), x).toBe('');
    expect(makerName('Chaka Zulu 𓋹')).toBe('Chaka Zulu');
    expect(makerName('Myth Vision Podcast (host Derek Lambert)')).toBe('Myth Vision Podcast');
    expect(makerName('A.J. Brown')).toBe('A.J. Brown');
  });
  it('the only one on a record is called by the name on the video, and their own words are left as they are', () => {
    const r = withTheirNames({
      lesson: 'l',
      sources: [{ maker: 'Asia Star' }],
      people: [{ name: 'The speaker', said: [{ point: 'The speaker left.', words: 'the speaker of the house' }] }],
    });
    expect(r.people[0]).toEqual({ name: 'Asia Star', said: [{ point: 'Asia Star left.', words: 'the speaker of the house' }] });
    const two = {
      lesson: 'l',
      sources: [{ maker: 'Asia Star' }],
      people: [
        { name: 'The speaker', said: [] },
        { name: 'Lee', said: [] },
      ],
    };
    expect(withTheirNames(two)).toBe(two);
  });
  it('lesson 686 opens with Asia Star', () => {
    const l = LESSONS.find((x) => x.id.startsWith('ll686-'));
    expect(withCredit(l.lesson, l).split('\n\n')[1]).toContain('Asia Star');
    expect(l.lesson).not.toMatch(/[Tt]he speaker/);
  });
});

describe('a part is worth opening', () => {
  it('no lesson, at any age, sends anybody to a part of a couple of minutes', () => {
    const small = { child: 225, youth: 350, teen: 450, adult: 600, senior: 600 };
    const thin = [];
    for (const r of allPeople()) {
      const lesson = LESSONS.find((l) => l.id === r.lesson);
      for (const level of LEVELS)
        for (const [i, p] of peopleByAge(lesson, level, false).parts.entries()) {
          const n = p.split(/\s+/).length;
          if (n < small[level] * 0.85) thin.push(`${r.lesson.slice(0, 12)} ${level} part ${i + 2}: ${n} words`); // what is said once is a little shorter than what was measured
        }
    }
    expect(thin).toEqual([]);
  });
  it('lesson 686 is one lesson, and does not tell her testimony again as a trade to be warned about', () => {
    const l = LESSONS.find((x) => x.id.startsWith('ll686-'));
    const { here, parts } = peopleByAge(l, 'adult', false);
    expect(parts).toEqual([]);
    expect(here).toContain('ASIA STAR.');
    expect(here).toContain('is Asia Star’s own name for it');
    expect(here).not.toMatch(/BEFORE YOU WALK IN|HOW IT WORKS/);
  });
});
