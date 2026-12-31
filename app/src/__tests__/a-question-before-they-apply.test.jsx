// Somebody can ask about a home before they apply, and we answer in the app (DR-2582).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import AskAboutHome, { QuestionPage } from '../modules/properties/AskAboutHome.jsx';
import HomeQuestions, { sortQuestions } from '../modules/properties/HomeQuestions.jsx';
import YourApplications from '../modules/properties/YourApplications.jsx';
import { VacancyCard } from '../modules/properties/Storefront.jsx';
import { keepMyProof, keepMyQuestion, myKeptQuestions, myProof, questionUrl, readQuestionTarget } from '../modules/properties/application-status.js';
import { answerQuestion, askAboutAHome } from '../modules/properties/home-question-cloud.js';
import { questionsWaiting, whoIsWaiting } from '../modules/properties/applications-cloud.js';
import { loadApplicantTalk } from '../modules/properties/inbox-cloud.js';
import { arrivalNotification, combineArrivals, questionArrivals } from '../lib/arrivals.js';
import { messageWords, onRequestPost } from '../../functions/api/rental-alert.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const ID = '22222222-2222-4222-8222-222222222222';
const HOME = '33333333-3333-4333-8333-333333333333';
let root;
let box;
const show = async (el) => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  await act(async () => root.render(el));
};
const at = (id) => box.querySelector(`[data-testid="${id}"]`);
const press = (el) => act(async () => el.click());
const type = (el, v) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
beforeEach(() => window.localStorage.clear());
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  root = null;
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
});

/** The database's own rule, in small. */
const cloud = () => {
  const words = [];
  return {
    askAboutAHome: vi.fn(async ({ body }) => (words.push({ id: 'w1', mine: true, body, at: '2026-12-30T20:00:00Z' }), { ok: true, data: { sent: true } })),
    myQuestion: vi.fn(async (id, proof) => ({ ok: true, data: /555.?0100$/.test(proof) ? { who: 'yes', open: true, words: [...words] } : { who: 'no' } })),
    sayOnMyQuestion: vi.fn(
      async (id, proof, body) => (
        words.push({ id: `w${words.length + 1}`, mine: true, body, at: '2026-12-30T21:00:00Z' }),
        { ok: true, data: { who: 'yes', sent: true } }
      )
    ),
    tellThisPhoneOfAnAnswer: vi.fn(async () => ({ ok: true })),
  };
};
const fill = async (name, phone, body) => {
  await type(at('ask-name'), name);
  await type(at('ask-phone'), phone);
  await type(at('ask-body'), body);
  await press(at('ask-send'));
};

describe('somebody looking at a home', () => {
  it('needs a name, a whole cell number and a question', async () => {
    const io = cloud();
    await show(<AskAboutHome rentalId={HOME} io={io} />);
    await press(at('ask-open'));
    await fill('', '217-555-0100', 'Pets?');
    expect(at('ask-said').textContent).toMatch(/your name/);
    await fill('Ada', '555-0100', 'Pets?');
    expect(at('ask-said').textContent).toMatch(/ten digits/);
    await fill('Ada', '217-555-0100', ' ');
    expect(at('ask-said').textContent).toMatch(/your question/);
    expect(io.askAboutAHome).not.toHaveBeenCalled();
  });
  it('asks, reads it back, writes more, and this phone keeps the way back', async () => {
    const io = cloud();
    await show(<AskAboutHome rentalId={HOME} place="Oak House" io={io} />);
    await press(at('ask-open'));
    await fill('Ada Sample', '217-555-0100', 'Are pets allowed?');
    const sent = io.askAboutAHome.mock.calls[0][0];
    expect(sent).toMatchObject({ rentalId: HOME, name: 'Ada Sample', phone: '217-555-0100', body: 'Are pets allowed?' });
    expect(box.textContent).toMatch(/Are pets allowed/);
    await type(at('talk-body'), 'One cat');
    await press(at('talk-send'));
    expect(io.sayOnMyQuestion).toHaveBeenCalledWith(sent.id, '217-555-0100', 'One cat');
    expect(myKeptQuestions()).toEqual([{ id: sent.id, place: 'Oak House' }]);
    expect(myProof(sent.id)).toBe('217-555-0100');
  });
  it('what did not send is still there, and pressing Send again is the same question', async () => {
    const io = { ...cloud(), askAboutAHome: vi.fn(async () => ({ ok: false, reason: 'no signal' })) };
    await show(<AskAboutHome rentalId={HOME} io={io} />);
    await press(at('ask-open'));
    await fill('Ada', '2175550100', 'Pets?');
    expect(at('ask-said').textContent).toMatch(/did not send: no signal/);
    expect(at('ask-body').value).toBe('Pets?');
    await press(at('ask-send'));
    expect(io.askAboutAHome.mock.calls[0][0].id).toBe(io.askAboutAHome.mock.calls[1][0].id);
    await press(at('ask-open'));
    await press(at('ask-open'));
    expect(at('ask-body').value).toBe('Pets?');
  });
  it('a preview sends nothing', async () => {
    const io = cloud();
    await show(<AskAboutHome rentalId={HOME} preview io={io} />);
    await press(at('ask-open'));
    await fill('Ada', '2175550100', 'Pets?');
    expect(io.askAboutAHome).not.toHaveBeenCalled();
    expect(at('ask-said').textContent).toMatch(/nothing was sent/);
  });
  it('is offered on the card of every listed home, short stays too', async () => {
    await show(
      <ul>
        <VacancyCard unit={{ id: 'a', rentalId: HOME, label: 'Oak House' }} photos={[]} />
        <VacancyCard unit={{ id: 'b', rentalId: ID, label: 'Elm House', offering: 'short-term' }} photos={[]} />
      </ul>
    );
    expect(at(`ask-about-${HOME}`)).toBeTruthy();
    expect(at(`ask-about-${ID}`)).toBeTruthy();
  });
});

describe('the way back', () => {
  it('the link alone shows no words; the number does', async () => {
    const io = cloud();
    io.myQuestion = vi.fn(async (id, proof) => ({
      ok: true,
      data:
        proof === '2175550100'
          ? { who: 'yes', open: true, words: [{ id: 'w', mine: false, body: 'One cat is fine.', at: '2026-12-30T20:00:00Z' }] }
          : { who: 'no' },
    }));
    await show(<QuestionPage id={ID} io={io} />);
    expect(box.textContent).not.toMatch(/One cat/);
    await type(at('talk-proof'), '2175550100');
    await press(at('talk-open'));
    expect(box.textContent).toMatch(/One cat is fine/);
    expect(myKeptQuestions()[0].id).toBe(ID);
  });
  it('is on the front page for whoever asked, and the link is read back', async () => {
    keepMyQuestion(ID, 'Oak House');
    keepMyProof(ID, '2175550100');
    await show(<YourApplications />);
    expect(box.textContent).toMatch(/Your question/);
    expect(box.textContent).not.toMatch(/Your application/);
    expect(box.querySelector('a').href).toBe(questionUrl(ID));
    expect(readQuestionTarget(new URL(questionUrl(ID)).search)).toBe(ID);
    expect(readQuestionTarget('?question=x')).toBe(null);
  });
});

describe('our side', () => {
  const q = (id, role, sent_at, more = {}) => ({
    id,
    rental_id: HOME,
    asker_name: `Ada ${id}`,
    asker_phone: '2175550100',
    stopped_at: null,
    created_at: sent_at,
    home_question_messages: [{ id: `m${id}`, from_role: role, sent_at, settled_at: null }],
    ...more,
  });
  it('waiting first, stopped and answered after', () => {
    const got = sortQuestions([q('1', 'landlord', '9'), q('2', 'asker', '5'), q('3', 'asker', '7', { stopped_at: 'x' })]);
    expect(got.map((r) => [r.id, r.waiting])).toEqual([
      ['2', true],
      ['1', false],
      ['3', false],
    ]);
  });
  it('reads it, answers it, texts the link, sees they applied, and stops a number', async () => {
    const rows = [q('1', 'asker', '2026-12-30T20:00:00Z')];
    const io = {
      loadQuestions: async () => ({ ok: true, data: rows }),
      theirTalk: async () => ({
        ok: true,
        data: [{ id: 'm', from_role: 'applicant', sender_name: 'Ada 1', body: 'Pets?', sent_at: '2026-12-30T20:00:00Z', settled_at: null }],
      }),
      answerThem: vi.fn(async () => ({ ok: true })),
      noAnswerNeeded: vi.fn(async () => ({ ok: true })),
      stopTheirQuestions: vi.fn(async () => ({ ok: true })),
    };
    await show(<HomeQuestions rentals={[{ id: HOME, display_name: 'Oak House' }]} applications={[{ applicant_phone: '(217) 555-0100' }]} io={io} />);
    expect(box.textContent).toMatch(/1 waiting on you/);
    expect(box.textContent).toMatch(/Oak House/);
    expect(box.textContent).toMatch(/They have applied/);
    await press(at('question-1').querySelector('button'));
    expect(box.textContent).toMatch(/Pets\?/);
    expect(decodeURIComponent(at('question-text').href)).toContain(questionUrl('1'));
    await type(at('answer-body'), 'One cat');
    await press(at('answer-send'));
    expect(io.answerThem).toHaveBeenCalledWith('1', 'One cat');
    await press(at('question-stop'));
    expect(io.stopTheirQuestions).toHaveBeenCalledWith('1', true);
  });
  it('a failed read never says there are none', async () => {
    await show(<HomeQuestions io={{ loadQuestions: async () => ({ ok: false, reason: 'down' }) }} />);
    expect(box.textContent).toMatch(/could not be read: down/);
    expect(box.textContent).not.toMatch(/None yet/);
  });
  it('waits in the bell until answered, settled or stopped, and a lock screen never says who', async () => {
    const m = (role, sent_at, more = {}, home = {}) => ({
      id: sent_at,
      question_id: ID,
      from_role: role,
      sent_at,
      settled_at: null,
      home_questions: { asker_name: 'Ada', rental_id: HOME, stopped_at: null, ...home },
      ...more,
    });
    const client = (data, error = null) => ({
      from: () => {
        const s = { select: () => s, order: () => s, limit: async () => ({ data, error }) };
        return s;
      },
    });
    const [a] = questionArrivals((await questionsWaiting(client([m('asker', '2'), m('landlord', '1')]))).questions, {});
    expect(a).toMatchObject({ waiting: true, title: 'Someone asked about a home' });
    expect(combineArrivals({ message: null, lessons: [], queue: [], feedback: [], catalog: [], questions: [a] }).map((i) => i.id)).toContain('home-question:2');
    expect(JSON.stringify(arrivalNotification(a))).not.toMatch(/Ada/);
    for (const list of [[m('landlord', '2'), m('asker', '1')], [m('asker', '2', { settled_at: 'x' })], [m('asker', '2', {}, { stopped_at: 'x' })]])
      expect((await questionsWaiting(client(list))).questions).toEqual([]);
    expect((await questionsWaiting(client(null, { message: 'down' }))).ok).toBe(false);
  });
  it('is read beside the applications for the bell, and one failed read never hides the applications', async () => {
    const client = (bad) => ({
      from: (t) => {
        const s = {
          select: () => s,
          order: () => s,
          limit: async () => (t === 'home_question_messages' && bad ? { data: null, error: { message: 'down' } } : { data: [], error: null }),
        };
        return s;
      },
    });
    expect(await whoIsWaiting(client(false))).toMatchObject({ ok: true, applications: [], questions: [] });
    const failed = await whoIsWaiting(client(true));
    expect(failed.ok).toBe(true);
    expect(failed.questions).toBeUndefined();
  });
  it('is in the owners’ inbox beside the applicants, and one failed read is said', async () => {
    const client = (qErr) => ({
      from: (t) => {
        const s = {
          select: () => s,
          eq: () => s,
          order: () => s,
          limit: async () =>
            t === 'home_question_messages'
              ? { data: qErr ? null : [{ id: 'q', from_role: 'asker', body: 'Pets?', sent_at: '1', home_questions: { asker_name: 'Ada' } }], error: qErr }
              : {
                  data: [{ id: 'a', from_role: 'landlord', sender_name: 'Us', body: 'Yes', sent_at: '2', rental_applications: { applicant_name: 'Bo' } }],
                  error: null,
                },
        };
        return s;
      },
    });
    const r = await loadApplicantTalk('i', 100, client(null));
    expect(r.data.map((m) => [m.way, m.from, m.to])).toEqual([
      ['out', 'Us', 'Bo, who applied'],
      ['in', 'Ada, asking about a home', ''],
    ]);
    expect(await loadApplicantTalk('i', 100, client({ message: 'x' }))).toMatchObject({ ok: true, part: true });
  });
});

describe('the phones', () => {
  it('ring only after it saved', async () => {
    const ring = vi.fn();
    const rpc = (data, error = null) => ({ rpc: async () => ({ data, error }) });
    await askAboutAHome({ id: ID }, rpc({ sent: true }), ring);
    await answerQuestion(ID, 'hi', rpc('m'), ring);
    await askAboutAHome({ id: ID }, rpc(null, { message: 'that is all we can take for today' }), ring);
    expect(ring).toHaveBeenCalledTimes(2);
  });
  it('the sender asks both sides, opens the question page, and says no name or word', async () => {
    const asked = [];
    vi.stubGlobal('fetch', async (u, init) => {
      const what = String(u).split('/').pop();
      asked.push([what, JSON.parse(init.body)]);
      if (what === 'question_answered_for')
        return Response.json([{ instance_id: 'i', status: 'answered', moved_at: 't', endpoint: 'https://p.test/1', p256dh: 'k', auth: 'a' }]);
      return what === 'push_sends' ? new Response('', { status: 409 }) : Response.json([]);
    });
    const env = { SUPABASE_URL: 'https://db.test', SUPABASE_SERVICE_KEY: 'k', VAPID_PUBLIC_KEY: 'a', VAPID_PRIVATE_KEY: 'b', VAPID_SUBJECT: 'mailto:a@b.c' };
    const r = await onRequestPost({
      request: new Request('https://x.test/', { method: 'POST', body: JSON.stringify({ kind: 'home-question', key: ID }) }),
      env,
    });
    expect(await r.json()).toEqual({ ok: true });
    expect(asked.map((a) => a[0])).toEqual(['question_to_ring', 'question_answered_for', 'push_sends']);
    expect(asked[1][1]).toEqual({ p_question: ID });
    expect(asked[2][1][0]).toMatchObject({ url: `/properties/app/?question=${ID}`, title: 'Poe Properties wrote to you' });
    expect(JSON.stringify(messageWords({ side: 'asker', who: 'Ada', body: 'secret' }))).not.toMatch(/Ada|secret/);
  });
});
