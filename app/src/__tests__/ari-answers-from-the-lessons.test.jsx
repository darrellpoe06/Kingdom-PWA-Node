// Ari answers a child from the Word and the lessons (DR-2447). Darrell 2026-12-27: the kids ask Ari at the end of class
// and it does not work; source the lessons; and let what they do not answer start new ones.
// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { FIRST_QUESTIONS, firstAnswer } from '../lib/first-questions.js';
import { askAri, mayBeLeft, lessonBook } from '../lib/ask-ari.js';
import { GROWN_UP_NOW } from '../lib/ask-the-lessons.js';
import { AriChat } from '../components/kids/KidsAdventure.jsx';
import QuestionsAsked, { lessonRequest } from '../components/classes/QuestionsAsked.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const corpus = (book) => JSON.parse(readFileSync(join(__dirname, '../../public/bible/kjv', `${book.replace(/ /g, '')}.json`), 'utf8'));
const says = (t) => [{ role: 'user', content: t }];
const noKey = (over = {}) => ({
  band: 'child',
  hasKey: () => false,
  tutor: vi.fn(async () => ({ ok: false, error: 'http_401' })),
  leave: vi.fn(async () => true),
  ...over,
});

describe('the questions children ask most', () => {
  it('every quotation is the verse it names, and there is no quotation without one', () => {
    let n = 0;
    for (const { answer } of FIRST_QUESTIONS) {
      const quoted = [...answer.matchAll(/"([^"]+)"( \(([1-3]? ?[A-Z][A-Za-z ]+) (\d+):(\d+)\))?/g)];
      expect(quoted.length, answer.slice(0, 50)).toBeGreaterThan(0);
      for (const [, words, , book, c, v] of quoted) {
        if (!book) {
          expect(answer, words).toMatch(/\([1-3]? ?[A-Z][a-z ]+\d+:\d+\)/);
          continue;
        }
        expect(corpus(book).chapters[c - 1][v - 1], `${book} ${c}:${v}`).toContain(words);
        n += 1;
      }
    }
    expect(n).toBeGreaterThan(60);
  });
  it('our own voice says Yahweh, never honors the adversary, and stays short enough for a child', () => {
    for (const { answer } of FIRST_QUESTIONS) {
      const ours = answer.replace(/"[^"]*"/g, '');
      expect(ours, answer.slice(0, 40)).not.toMatch(/\b(God|GOD|LORD)\b|\b(Satan|Lucifer|The Devil|Devil)\b/);
      expect(answer.split(/\s+/).length, answer.slice(0, 40)).toBeLessThan(115);
    }
  });
  it.each([
    ['Who is Jesus?', /Son of Yahweh/],
    ['hey Ari, who made God??', /Nobody made Yahweh/],
    ["What's sin", /in the eyes of Yahweh/],
    ['Why did Jesus have to die?', /died for our sins/],
    ['why do bad things happen to good people', /hard question/],
    ["I'm scared at night", /What time I am afraid/],
    ['a kid at school keeps teasing me', /tell a grown-up/],
    ['Can my dog go to heaven?', /does not tell us for sure/],
    ['how do I get saved', /Trust Jesus/],
  ])('%s', (q, a) => expect(firstAnswer(q)).toMatch(a));
  it('a question about something else is not caught by them', () => {
    for (const q of ['How do airplanes fly?', 'What is a video game?', 'Is Egypt in Africa?', 'Who was Leah?']) expect(firstAnswer(q), q).toBe('');
  });
});

describe('Ari, for a child who is not signed in', () => {
  it('PROVEN TO CATCH: answers with no key and never asks the road that refuses him', async () => {
    const o = noKey();
    const r = await askAri({ id: 'x' }, says('Who is Jesus?'), o);
    expect(r).toMatchObject({ ok: true, source: 'word' });
    expect(o.tutor).not.toHaveBeenCalled();
    expect(o.leave).not.toHaveBeenCalled();
  });
  it('answers from a lesson, and names it', async () => {
    const r = await askAri({ id: 'x' }, says('Why did Cain kill Abel?'), noKey());
    expect(r).toMatchObject({ ok: true, source: 'lesson' });
    expect(r.reply).toMatch(/Cain got angry at Abel and killed him because he was jealous/);
    expect(r.lesson.title).toBeTruthy();
  }, 60000);
  it('says so when no lesson answers, and the question reaches the teachers with no name', async () => {
    const o = noKey();
    const r = await askAri({ id: 'll1-x' }, says('How do airplanes fly?'), o);
    expect(r).toMatchObject({ ok: true, source: 'teachers', saved: true });
    expect(r.reply).toBe(
      'We do not have a lesson that answers that yet. I saved your question for the teachers, without your name, so they can make a lesson about it.'
    );
    expect(o.leave).toHaveBeenCalledWith({ p_question: 'How do airplanes fly?', p_band: 'child', p_lesson: 'll1-x' });
  });
  it('never says it was saved when it was not', async () => {
    const r = await askAri({ id: 'x' }, says('How do airplanes fly?'), noKey({ leave: async () => false }));
    expect(r.reply).toMatch(/Ask your teacher\.$/);
    expect(r.reply).not.toMatch(/saved/);
  });
  it('a child who is being hurt is told to tell a grown-up now, and nothing is kept', async () => {
    for (const q of ['my dad hits me', 'I want to die', 'I wish I was dead', 'he touched me and it was bad']) {
      const o = noKey();
      expect(await askAri({}, says(q), o), q).toMatchObject({ reply: GROWN_UP_NOW, source: 'care' });
      expect(o.leave).not.toHaveBeenCalled();
      expect(o.tutor).not.toHaveBeenCalled();
    }
  });
  it('words that say who or where are never left', () => {
    for (const q of ['my name is Ana and I like pie', 'I live on Elm street', 'call 217 555 0100', 'a@b.co', 'www.x.com is good', 'why?'])
      expect(mayBeLeft(q), q).toBe(false);
    expect(mayBeLeft('How do airplanes fly?')).toBe(true);
  });
  it('a phone with the key still reaches the house for what the lessons do not hold', async () => {
    const tutor = vi.fn(async () => ({ ok: true, reply: 'From the house.', source: 'local' }));
    const o = noKey({ hasKey: () => true, tutor });
    expect(await askAri({}, says('How do airplanes fly?'), o)).toMatchObject({ reply: 'From the house.' });
    expect(o.leave).not.toHaveBeenCalled();
  });
  it('the lessons are read into the phone once', () => {
    const load = vi.fn(async () => ({ rows: [], idf: () => 1 }));
    lessonBook('test-band', load);
    lessonBook('test-band', load);
    expect(load).toHaveBeenCalledTimes(1);
  });
});

describe('the screens', () => {
  let box;
  let root;
  const show = async (el) => {
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
    await act(async () => root.render(el));
  };
  afterEach(() => {
    act(() => root.unmount());
    box.remove();
  });
  it('the child reads the answer and can open the lesson it came from', async () => {
    await show(
      <AriChat
        module={{ id: 'x' }}
        firstQuestion="Who?"
        ask={async () => ({ ok: true, reply: 'Because.', source: 'lesson', lesson: { lessonId: 'll9-y', courseKey: 'living-lessons', title: 'The Nine' } })}
      />
    );
    await act(async () => {});
    expect(box.textContent).toContain('Here is what a lesson says:');
    expect(box.textContent).toContain('Because.');
    expect(box.querySelector('[data-testid="ari-lesson"]').getAttribute('href')).toContain('ll9-y');
  });
  it('a teacher sees what was asked, and can make it a lesson', async () => {
    const row = { id: 'q1', question: 'How do airplanes fly?', band: 'child', times: 3 };
    const send = vi.fn(async () => ({ ok: true }));
    const decide = vi.fn(async () => ({ ok: true }));
    await show(<QuestionsAsked instanceId="i" me="t" load={async () => ({ ok: true, questions: [row] })} send={send} decide={decide} />);
    await act(async () => {});
    expect(box.textContent).toContain('asked 3 times');
    await act(async () => [...box.querySelectorAll('button')].find((b) => b.textContent === 'Ask for a lesson for everyone').click());
    expect(send).toHaveBeenCalledWith({ body: lessonRequest(row), tags: ['lesson'], source: 'class-question' });
    expect(decide).toHaveBeenCalledWith('q1', 'lesson', 't');
    expect(box.textContent).toContain('It waits for approval first.');
    expect(box.textContent).toContain('None are waiting.');
  });
  it('a question that could not be sent stays on the list', async () => {
    const decide = vi.fn();
    await show(
      <QuestionsAsked
        instanceId="i"
        me="t"
        load={async () => ({ ok: true, questions: [{ id: 'q1', question: 'How do airplanes fly?', band: 'child', times: 1 }] })}
        send={async () => ({ ok: false })}
        decide={decide}
      />
    );
    await act(async () => {});
    await act(async () => [...box.querySelectorAll('button')].find((b) => b.textContent === 'Ask for a lesson for everyone').click());
    expect(decide).not.toHaveBeenCalled();
    expect(box.textContent).toContain('How do airplanes fly?');
    expect(box.textContent).toContain('did not save');
  });
});
