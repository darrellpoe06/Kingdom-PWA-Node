// @vitest-environment jsdom
// Loading the owner's book in one step, corrected files, tables in a lesson, and the one launch switch.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { importLessons, importQuizzes, loadBook, outline, parseQuiz, quizWords, sha256 } from '../modules/academy/admin.js';
import { CHAPTER_TOOLS } from '../modules/academy/chapterTools.js';
import { toolById } from '../modules/academy/catalog.js';
import { LAUNCHED } from '../modules/academy/launch.js';
import { mayPreview } from '../modules/academy/AcademyGate.jsx';

const saved = [];
vi.mock('../lib/supabase.js', () => {
  const q = {
    select: () => q,
    eq: () => q,
    maybeSingle: () => q,
    upsert: (row) => (saved.push(row), q),
    then: (f) => Promise.resolve({ data: null, error: null }).then(f),
  };
  return {
    default: { from: () => q, auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }), getSession: async () => ({ data: {} }) } },
  };
});
const { default: LessonText, tableOf } = await import('../modules/academy/LessonText.jsx');

const [first] = outline('investor');

describe('a corrected lesson file', () => {
  const file = async (body, was) => JSON.stringify({ format: 'poe-academy-lessons', version: 1, lessons: [{ id: first.id, body, was: await sha256(was) }] });
  const database = (body) => {
    const updated = [];
    const client = {
      from: () => ({
        select: async () => ({ data: [{ id: first.id, body }], error: null }),
        insert: async () => ({ error: null }),
        update: (patch) => ({ eq: async () => (updated.push(patch.body), { error: null }) }),
      }),
    };
    return { client, updated };
  };
  it('replaces exactly the text it says it corrects', async () => {
    const d = database('the old words');
    await importLessons(d.client, await file('the new words', 'the old words'));
    expect(d.updated).toEqual(['the new words']);
  });
  it('leaves a lesson the owner has edited', async () => {
    const d = database('the old words, and mine');
    await importLessons(d.client, await file('the new words', 'the old words'));
    expect(d.updated).toEqual([]);
  });
});

describe('a corrected quiz file', () => {
  const oldText = 'Why?\n* because\n- never';
  const run = async (stored) => {
    const did = [];
    const from = (table) => {
      let gone = false;
      let added = false;
      const q = {
        select: () => q,
        order: () => q,
        insert: () => ((added = true), did.push(`insert ${table}`), q),
        update: () => q,
        delete: () => ((gone = true), q),
        eq: () => q,
        in: () => q,
        maybeSingle: () => q,
        then: (f) => {
          if (gone) return (did.push(`delete ${table}`), Promise.resolve({ error: null }).then(f));
          const data = {
            academy_lessons: [{ id: first.id }],
            academy_quizzes: [{ id: 'old', lesson_id: first.id, status: 'published' }],
            academy_quiz_questions: stored,
          }[table];
          return Promise.resolve({ data: added || !data ? [{ id: 'q1', position: 1 }] : data, error: null }).then(f);
        },
      };
      return q;
    };
    const quiz = {
      lesson_id: first.id,
      title: 'Check',
      pass_pct: 70,
      text: 'Why?\n* because of this\n- never',
      was: await sha256(quizWords(parseQuiz(oldText).questions)),
    };
    const r = await importQuizzes({ from }, JSON.stringify({ format: 'poe-academy-quizzes', quizzes: [quiz] }));
    return { r, did };
  };
  it('publishes the new quiz, then removes the one it corrects', async () => {
    const { r, did } = await run([{ prompt: 'Why?', choices: ['because', 'never'] }]);
    expect(r.ok).toBe(true);
    expect(did).toEqual(['insert academy_quizzes', 'insert academy_quiz_questions', 'insert academy_quiz_keys', 'delete academy_quizzes']);
  });
  it('keeps a quiz that was changed by hand', async () => {
    const { r, did } = await run([{ prompt: 'Why?', choices: ['my own', 'never'] }]);
    expect(r.message).toContain('1 lessons already had one');
    expect(did).toEqual([]);
  });
});

describe('the one-step loader', () => {
  it('refuses files that are not the lesson or quiz file', async () => {
    for (const texts of [[], ['not json'], ['{"format":"other"}']]) expect((await loadBook({}, texts)).ok).toBe(false);
  });
});

// A small stand-in for the database. `lose` names a reply that never arrives, before or after the write happened.
function store(lose = () => null) {
  const tables = { academy_lessons: [], academy_quizzes: [], academy_quiz_questions: [], academy_quiz_keys: [], academy_entitlements: [] };
  let serial = 0;
  const from = (table) => {
    const tests = [];
    let op = 'select';
    let input = null;
    const hit = () => tables[table].filter((r) => tests.every((t) => t(r)));
    const act = () => {
      if (op === 'insert' || op === 'upsert') {
        const rows = [].concat(input).map((r) => ({ id: r.id || `row-${++serial}`, ...(table === 'academy_quizzes' ? { status: 'draft' } : {}), ...r }));
        tables[table].push(...rows);
        return rows;
      }
      const rows = hit();
      if (op === 'update') rows.forEach((r) => Object.assign(r, input));
      if (op === 'delete') {
        tables[table] = tables[table].filter((r) => !rows.includes(r));
        if (table === 'academy_quizzes')
          tables.academy_quiz_questions = tables.academy_quiz_questions.filter((x) => !rows.some((r) => r.id === x.quiz_id));
      }
      return rows.map((r) => ({ ...r }));
    };
    const q = {
      select: () => q,
      order: () => q,
      maybeSingle: () => q,
      insert: (v) => ((op = 'insert'), (input = v), q),
      upsert: (v) => ((op = 'upsert'), (input = v), q),
      update: (v) => ((op = 'update'), (input = v), q),
      delete: () => ((op = 'delete'), q),
      eq: (k, v) => (tests.push((r) => r[k] === v), q),
      neq: (k, v) => (tests.push((r) => (r[k] || '') !== v), q),
      in: (k, v) => (tests.push((r) => v.includes(r[k])), q),
      then: (ok, bad) => {
        const lost = lose({ table, op, input });
        if (lost === 'before') return Promise.reject(new Error('gone')).then(ok, bad);
        const data = act();
        if (lost === 'after') return Promise.reject(new Error('gone')).then(ok, bad);
        return Promise.resolve({ data, error: null }).then(ok, bad);
      },
    };
    return q;
  };
  return { client: { from, auth: { getUser: async () => ({ data: { user: { id: 'me' } }, error: null }) } }, tables };
}

describe('a reply that never arrives', () => {
  const lessons = outline('investor').slice(0, 3);
  const files = [
    JSON.stringify({ format: 'poe-academy-lessons', lessons: lessons.map((l) => ({ id: l.id, body: 'Words' })) }),
    JSON.stringify({ format: 'poe-academy-quizzes', quizzes: lessons.map((l) => ({ lesson_id: l.id, title: 'Check', pass_pct: 70, text: 'One?\n* a\n- b\n\nTwo?\n- c\n* d' })) }),
  ];
  const once = (match, when) => {
    let done = false;
    return (step) => (!done && match(step) ? ((done = true), when) : null);
  };
  const whole = (tables) => {
    expect(tables.academy_quizzes.map((q) => [q.lesson_id, q.status])).toEqual(lessons.map((l) => [l.id, 'published']));
    expect(tables.academy_quiz_questions.length).toBe(6);
  };

  it.each([
    ['the questions are not saved', (s) => s.table === 'academy_quiz_questions' && s.op === 'insert', 'before'],
    ['the keys are saved but the answer is lost', (s) => s.table === 'academy_quiz_keys' && s.op === 'insert', 'after'],
    ['the quiz is published but the answer is lost', (s) => s.table === 'academy_quizzes' && s.op === 'update', 'after'],
  ])('finishes the load when %s, with no quiz twice and none half made', async (_, match, when) => {
    const d = store(once(match, when));
    const r = await loadBook(d.client, files, { wait: 0 });
    expect(r.ok).toBe(true);
    expect(r.message).toContain('3 published lessons, 3 quizzes, 6 questions');
    expect(r.message).not.toContain('drafts');
    whole(d.tables);
  });

  it('says to choose the files again when the server stays silent, and that run clears what was half made', async () => {
    let down = true;
    let saves = 0;
    const d = store((s) => (down && s.table === 'academy_quiz_keys' && s.op === 'insert' && ++saves > 1 ? 'before' : down && saves > 1 && s.op === 'delete' ? 'before' : null));
    const first = await loadBook(d.client, files, { wait: 0 });
    expect(first.ok).toBe(false);
    expect(first.message).toContain('Choose both files again');
    expect(d.tables.academy_quizzes.some((q) => q.status === 'draft')).toBe(true);
    down = false;
    const second = await loadBook(d.client, files, { wait: 0 });
    expect(second.message).toContain('3 published lessons, 3 quizzes, 6 questions');
    whole(d.tables);
  });
});

describe('a table in a lesson', () => {
  it('is read from lines of cells and nothing else', () => {
    expect(tableOf('| Item | Amount |\n| Rent | $900 |')).toEqual([
      ['Item', 'Amount'],
      ['Rent', '$900'],
    ]);
    expect(tableOf('| one line only |')).toBeNull();
    expect(tableOf('Ordinary text\nover two lines')).toBeNull();
  });
  it('renders with a named box for each blank cell and saves it', async () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const el = document.body.appendChild(document.createElement('div'));
    await act(async () => createRoot(el).render(<LessonText body={'| Item | Amount |\n| Rent | $________ |'} user={{ id: 'u' }} lessonId="l1" />));
    expect(el.querySelectorAll('th').length).toBe(2);
    const box = el.querySelector('td input');
    expect(box.getAttribute('aria-label')).toBe('Amount, row 1');
    await act(async () => el.querySelector('button').click());
    expect(saved.at(-1)).toMatchObject({ worksheet_key: 'lesson:l1' });
  });
});

describe('the launch switch', () => {
  it('is off, so only a steward may preview until it is on', () => {
    expect(LAUNCHED).toBe(false);
    const student = { user: { email: 'student@example.com' } };
    expect(mayPreview(student)).toBe(false);
    expect(mayPreview(student, true)).toBe(true);
  });
  it('offers only calculators that exist', () => {
    for (const ids of Object.values(CHAPTER_TOOLS)) for (const id of ids) expect(toolById(id)).not.toBeNull();
  });
});

describe('a buyer whose email Square refuses', () => {
  const answer = (status, body) => ({ ok: status === 200, status, json: async () => body, clone: () => answer(status, body) });
  it('still gets a checkout, without the filled-in address', async () => {
    const { createSquarePaymentLink } = await import('../../functions/_lib/square.js');
    const sent = [];
    const fetchImpl = async (_, init) => {
      const body = JSON.parse(init.body);
      sent.push(body);
      if (body.pre_populated_data) return answer(400, { errors: [{ code: 'INVALID_EMAIL_ADDRESS', field: 'pre_populated_data.buyer_email' }] });
      return answer(200, { payment_link: { id: 'L', url: 'https://square.link/u/x', order_id: 'O' } });
    };
    const r = await createSquarePaymentLink({ idempotency_key: 'k', order: {}, pre_populated_data: { buyer_email: 'a@b' } }, { fetchImpl });
    expect(r.url).toBe('https://square.link/u/x');
    expect(sent.map((b) => [b.idempotency_key, Boolean(b.pre_populated_data)])).toEqual([
      ['k', true],
      ['k-plain', false],
    ]);
  });
  it('is not retried for any other refusal', async () => {
    const { createSquarePaymentLink } = await import('../../functions/_lib/square.js');
    let calls = 0;
    const fetchImpl = async () => ((calls += 1), answer(400, { errors: [{ code: 'BAD_REQUEST', field: 'order' }] }));
    const r = await createSquarePaymentLink({ order: {}, pre_populated_data: { buyer_email: 'a@b.co' } }, { fetchImpl });
    expect([r.error, calls]).toEqual(['square-400', 1]);
  });
});
