// A class makes a lesson out of what it asked (DR-2449). Darrell 2026-12-27: the Word first, facts that say who said
// them, the teacher approves it for the class, and anything wider waits for him.
// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { __setBibleFetcher } from '../lib/bible-kjv.js';
import {
  STEPS,
  blankLesson,
  draftHere,
  fromRow,
  keepDraft,
  lessonsOn,
  namesIn,
  openPassage,
  passageName,
  stillNeeds,
  toRow,
  widerWords,
} from '../lib/class-lesson.js';
import { lessonBook } from '../lib/ask-ari.js';
import { toClasses } from '../lib/church-class-sync.js';
import ClassLessons, { LessonsToRead } from '../components/classes/ClassLessons.jsx';
import { ShowTheLesson } from '../components/classes/LessonPage.jsx';
import QuestionsAsked from '../components/classes/QuestionsAsked.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const bible = async (url) => {
  const file = String(url).split('/').slice(-2).join('/').split('?')[0];
  return { ok: true, json: async () => JSON.parse(readFileSync(join(__dirname, '../../public/bible', file), 'utf8')) };
};
const whole = (over = {}) =>
  blankLesson({
    title: 'Why we pray',
    question: 'Why do we pray?',
    word: ['Matthew 6:6'],
    found: [{ says: 'Jesus prayed early in the morning.', who: 'Mark 1:35' }],
    said: 'We came to see that He hears us.',
    live: 'Pray before school.',
    teach: ['Who hears us?'],
    ...over,
  });
const klass = (over = {}) => ({ id: 'c1', name: 'Sunday', band: 'child', students: [{ id: 's1', name: 'Ana' }], reads: [], lessons: [], ...over });

let root;
let box;
beforeEach(() => {
  window.localStorage.clear();
  __setBibleFetcher(bible);
});
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  __setBibleFetcher(null);
});
const draw = async (el) => {
  box = document.createElement('div');
  document.body.replaceChildren(box);
  root = createRoot(box);
  await act(async () => root.render(el));
};
const rest = () => act(async () => new Promise((go) => setTimeout(go, 20)));
const btn = (t) => [...box.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith(t) || (b.getAttribute('aria-label') || '').startsWith(t));
const tap = async (t) => {
  const b = btn(t);
  expect(b, `a button: ${t}`).toBeTruthy();
  await act(async () => b.click());
  await rest();
};
const type = async (label, words) => {
  const el = [...box.querySelectorAll('input, textarea')].find(
    (x) => x.getAttribute('aria-label') === label || (x.closest('label') && x.closest('label').textContent.startsWith(label))
  );
  expect(el, `a field: ${label}`).toBeTruthy();
  await act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, words);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
};

describe('the way a lesson is made', () => {
  it('the Word is opened before anything is searched', () => {
    expect(STEPS.map((s) => s.key)).toEqual(['ask', 'word', 'found', 'talk', 'live', 'teach']);
  });
  it('is not ready until every part that matters is there', () => {
    expect(stillNeeds(whole())).toEqual([]);
    expect(stillNeeds(blankLesson()).map((n) => n.step)).toEqual([0, 1, 4, 5]);
    expect(stillNeeds(whole({ found: [{ says: 'Somebody said so', who: ' ' }] })).map((n) => n.step)).toEqual([2]);
  });
  it('goes to the database and back the same', () => {
    const back = fromRow({ ...toRow(whole()), id: 'x', state: 'ready' });
    expect(toRow(back)).toEqual(toRow(whole()));
  });
  it('names a passage one way, and refuses what is not one', () => {
    expect(passageName('john 3:16-18')).toBe('John 3:16-18');
    expect(passageName('1 john 5:14')).toBe('1 John 5:14');
    expect(passageName('For God so loved the world')).toBeNull();
    // The database keeps passages by this pattern (0411).
    for (const p of ['john 3:16-18', '1 john 5:14', 'Psalm 23', 'Song of Solomon 2:4', 'jude 6'])
      expect(passageName(p)).toMatch(/^([1-3] )?[A-Z][A-Za-z ]{1,28} [0-9]{1,3}(:[0-9]{1,3}(-[0-9]{1,3})?)?$/);
  });
  it('the words of a passage are the Bible’s own', async () => {
    const r = await openPassage('John 11:35');
    expect(r.verses).toEqual([expect.objectContaining({ v: 35, text: 'Jesus wept.' })]);
    expect((await openPassage('John 11:99')).ok).toBe(false);
  });
  it('tells the teacher when a child’s name stands in it', () => {
    expect(namesIn(whole({ said: 'Ana’s idea was good.' }), [{ name: 'Ana' }, { name: 'Leo' }])).toEqual(['Ana']);
    expect(namesIn(whole({ said: 'An analogy.' }), [{ name: 'Ana' }])).toEqual([]);
  });
  it('what the class said to each other never leaves the class', () => {
    const w = widerWords(whole(), 'Kids, 6–10');
    expect(w).toContain('Matthew 6:6');
    expect(w).not.toContain('He hears us');
  });
  it('our lessons offer passages that are real, and things said with the lesson named', async () => {
    const got = lessonsOn(await lessonBook('child'), 'Why should we forgive people?');
    expect(got.passages.length).toBeGreaterThan(2);
    for (const p of got.passages) expect((await openPassage(p)).ok, p).toBe(true);
    expect(got.things.length).toBeGreaterThan(0);
    for (const t of got.things) expect(t.who).toMatch(/^Our lesson, /);
  }, 60000);
  it('lessons that could not be read are never shown as none', () => {
    expect(toClasses({ classes: [{ id: 'c1' }], lessons: null })[0].lessons).toBeNull();
  });
});

describe('a teacher with the class', () => {
  const run = async (over = {}) => {
    const save = vi.fn(async (_, d, state) => ({ ok: true, lesson: { ...d, id: 'l1', state } }));
    const decide = vi.fn(async () => ({ ok: true }));
    const props = { c: klass(), me: 'me', day: '2026-12-27', act: vi.fn(async (w) => (await w()).ok), save, decide, ...over };
    await draw(<ClassLessons {...props} />);
    return props;
  };
  it('goes from a child’s question to a lesson that is ready', async () => {
    const p = await run({ asked: { id: 'q1', question: 'Why do we pray?' } });
    await tap('Next');
    await type('A passage', 'matthew 6:6');
    await tap('Open it');
    expect(box.textContent).toContain('enter into thy closet');
    await tap('Next');
    await type('What is true about it', 'Jesus prayed early.');
    await type('Who says so', 'Mark 1:35');
    await tap('Next');
    await tap('Next');
    await type('This week we will', 'Pray before school.');
    await tap('Next');
    expect(btn('7.')).toBeTruthy();
    await tap('Next');
    expect(btn('I have read it').disabled).toBe(true);
    await tap('one thing to teach back');
    await type('They can tell 1', 'Who hears us?');
    await tap('Next');
    await tap('I have read it');
    const [cls, d, state] = p.save.mock.calls[0];
    expect([cls, state, d.question, d.word]).toEqual(['c1', 'ready', 'Why do we pray?', ['Matthew 6:6']]);
    expect(p.decide).toHaveBeenCalledWith('q1', 'lesson', 'me');
    expect(draftHere('me', 'c1')).toBeNull();
  }, 60000);
  it('a lesson half made is still there after the page closes, and when a save fails', async () => {
    await run({ save: vi.fn(async () => ({ ok: false })) });
    await tap('Make a lesson');
    await type('Our question', 'Who made the sea?');
    await tap('Save and finish later');
    expect(box.textContent).toContain('safe on this phone');
    act(() => root.unmount());
    await run();
    await tap('Go on with');
    expect(box.querySelector('textarea').value).toBe('Who made the sea?');
  });
  it('a new question never writes over a lesson half made', async () => {
    keepDraft('me', 'c1', blankLesson({ question: 'Mine first' }));
    await run({ asked: { id: 'q1', question: 'Why do we pray?' } });
    expect(box.querySelector('textarea').value).toBe('Mine first');
    expect(box.textContent).toContain('half made');
  });
  it('asks before it sends one for everyone, and names what might be a child', async () => {
    const send = vi.fn(async () => ({ ok: true }));
    await run({ send, c: klass({ lessons: [whole({ id: 'l1', state: 'ready', live: 'Thank Ana.' })] }) });
    await tap('Why we pray');
    await tap('Ask for it to be for everyone');
    expect(send).not.toHaveBeenCalled();
    expect(box.textContent).toContain('It says Ana');
    await tap('Send it');
    expect(send.mock.calls[0][0].tags).toEqual(['lesson']);
  });
});

describe('the class and the family', () => {
  it('a family sees the ready ones only', async () => {
    await draw(<LessonsToRead c={klass({ lessons: [whole({ id: 'a', state: 'ready' }), whole({ id: 'b', state: 'working', title: 'Not yet' })] })} />);
    expect(box.textContent).toContain('Why we pray');
    expect(box.textContent).not.toContain('Not yet');
  });
  it('goes up on the screen one part at a time, the question and then the Word', async () => {
    await draw(<ShowTheLesson l={whole()} onClose={() => {}} />);
    expect(box.textContent).toContain('We asked');
    await tap('Next');
    expect(box.textContent).toContain('enter into thy closet');
    expect(btn('Back').disabled).toBe(false);
  });
  it('a question can be made with a class, and still be asked for everyone', async () => {
    const onMake = vi.fn();
    const q = { id: 'q1', question: 'Why do we pray?', band: 'child', times: 1 };
    await draw(
      <QuestionsAsked
        instanceId="i"
        me="me"
        load={async () => ({ ok: true, questions: [q] })}
        classes={[klass(), klass({ id: 'c2', name: 'Two' })]}
        onMake={onMake}
      />
    );
    expect(btn('Ask for a lesson for everyone')).toBeTruthy();
    await tap('Make it with a class');
    await tap('Two');
    expect(onMake).toHaveBeenCalledWith(q, expect.objectContaining({ id: 'c2' }));
  });
});
