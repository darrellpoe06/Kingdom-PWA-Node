// @vitest-environment jsdom
// DR-2278..2281. Darrell, 2026-12-23: "where is the notification", "call the landlord,
// call the references, and take notes", "make sure the landlord is the landlord", "make
// sure that everybody sees all the information", "a place to upload paystubs". Made-up
// people throughout. The database half: 0361-application-work-smoke.sql.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { applicationArrivals, ARRIVALS_EVENT, arrivalCount, markSeen, stillWaiting, tenantFormArrivals } from '../lib/arrivals.js';
import RentalsWaiting from '../components/RentalsWaiting.jsx';
import ApplicationReview from '../modules/properties/ApplicationReview.jsx';
import { ApplicationFields, leftBlank } from '../modules/properties/ApplicationFields.jsx';
import { MyPapers } from '../modules/properties/ApplicationPapers.jsx';
import { readyPaper, sendPapers } from '../modules/properties/application-papers.js';
import { callsFor, gapsIn, ownerMatches, reviewStands, taxRecordPlace } from '../modules/properties/application-review.js';
import { APPLICATION_SECTIONS, homeAsked, monthsCovered, notNeeded, screenDecisionReason, validateApplication } from '../modules/properties/intake.js';
import { tellTheLandlord } from '../modules/properties/tell-the-landlord.js';
import { onRequestPost, alertWords } from '../../functions/api/rental-alert.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
const show = async (el) => {
  const box = document.createElement('div');
  document.body.appendChild(box);
  root = createRoot(box);
  await act(async () => root.render(el));
  await act(async () => {});
  return box;
};
afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.innerHTML = '';
  delete window.__ptArrivals;
  vi.unstubAllGlobals();
});
const type = async (el, value) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });

const ANSWERS = {
  'unit.startDate': '2027-01-15',
  'currentAddress.street': '9 Pine',
  'currentAddress.city': 'Danville',
  'currentAddress.state': 'IL',
  'currentAddress.dateIn': '2024-06-01',
  'currentAddress.landlordName': 'Bo Owner',
  'currentAddress.landlordPhone': '217-555-0111',
  'currentAddress.monthlyRent': '700',
  'currentAddress.reasonForLeaving': 'Closer to work',
  'previousAddress.street': '4 Fir',
  'previousAddress.city': 'Champaign',
  'previousAddress.dateOut': '2023-12-01',
  'previousAddress.landlordName': 'Di Prior',
  'previousAddress.landlordPhone': '217-555-0112',
  'references.name': 'Cy Friend',
  'references.phone': '217-555-0113',
  'references.relationship': 'Coworker since 2019',
  'income.employer': 'Mill',
  'income.monthlySalary': '3000',
};
const APP = {
  id: 'a1',
  applicant_name: 'Ada Sample',
  applicant_phone: '217-555-0100',
  status: 'submitted',
  created_at: '2026-12-23T20:00:00Z',
  rental_id: 'h1',
  answers: ANSWERS,
};

describe('the owners and managers are told', () => {
  it('looked at, it stops adding to the number and stays listed as waiting until it is answered (DR-2378)', () => {
    const items = applicationArrivals([APP], { h1: '1 Oak' });
    const seen = markSeen({ ids: [] }, items, ['application-new']);
    expect(arrivalCount(items, { ids: [] })).toBe(1);
    expect(arrivalCount(items, seen)).toBe(0);
    expect(stillWaiting(items, seen)).toHaveLength(1);
    expect(
      applicationArrivals([
        { ...APP, status: 'reviewing' },
        { ...APP, imported_from: 'past-form' },
      ])
    ).toEqual([]);
    expect(tenantFormArrivals([{ id: 't', status: 'pending', first_name: 'Bo' }])[0].waiting).toBe(true);
  });
  it('the bar says who and which home, in the family app and Poe Properties, never on a church door', async () => {
    const all = applicationArrivals([APP], { h1: '1 Oak' });
    const at = (pathname) => ({
      __ptArrivals: { all },
      location: { pathname, search: '', assign: vi.fn() },
      addEventListener: () => {},
      removeEventListener: () => {},
    });
    expect((await show(createElement(RentalsWaiting, { win: at('/properties/app/') }))).textContent).toMatch(/Ada Sample, 1 Oak/);
    act(() => root.unmount());
    expect((await show(createElement(RentalsWaiting, { win: at('/poetech-app/') }))).textContent).toMatch(/waiting to hear/);
    act(() => root.unmount());
    expect((await show(createElement(RentalsWaiting, { win: at('/lovecorner/app/') }))).textContent).toBe('');
  });
  it('appears the moment the watcher hears of it', async () => {
    window.history.replaceState({}, '', '/properties/app/');
    const box = await show(createElement(RentalsWaiting));
    expect(box.textContent).toBe('');
    await act(async () => window.dispatchEvent(new CustomEvent(ARRIVALS_EVENT, { detail: { all: applicationArrivals([APP]) } })));
    expect(box.textContent).toMatch(/Ada Sample/);
    window.history.replaceState({}, '', '/');
  });
  it('a phone that cannot be rung never holds up or fails the form', async () => {
    expect(
      await tellTheLandlord('application', 'x', async () => {
        throw new Error('offline');
      })
    ).toBe(false);
    expect(await tellTheLandlord('application', '', vi.fn())).toBe(false);
  });
  it('the lock screen names the home and never the person', () => {
    expect(JSON.stringify(alertWords('application', '1 Oak'))).toMatch(/1 Oak/);
  });
  it('the sender rings once, and answers the same for an unknown id', async () => {
    const env = { SUPABASE_URL: 'https://db', SUPABASE_SERVICE_KEY: 'k', VAPID_SUBJECT: 's', VAPID_PUBLIC_KEY: 'p', VAPID_PRIVATE_KEY: 'q' };
    const key = '00000000-0000-4000-8000-000000000001';
    const ask = (body) => onRequestPost({ env, request: { json: async () => body } });
    const calls = [];
    let row = null;
    vi.stubGlobal('fetch', async (url) => {
      calls.push(String(url));
      if (/landlord_alert_for/.test(url)) return new Response(JSON.stringify(row ? [row] : []), { status: 200 });
      return new Response('', { status: 409 });
    });
    expect((await ask({ kind: 'application', key: 'nope' })).status).toBe(400);
    const unknown = await (await ask({ kind: 'application', key })).json();
    row = { row_id: key, instance_id: 'i', place: '1 Oak', user_ids: ['u'] };
    expect(await (await ask({ kind: 'application', key })).json()).toEqual(unknown);
    expect(calls.some((u) => /push_subscriptions/.test(u))).toBe(false); // the lock said it already went
  });
});

describe('every question is seen', () => {
  const keys = APPLICATION_SECTIONS.flatMap((s) => s.fields.filter((f) => f.collect === 'app').map((f) => `${s.id}.${f.id}`));
  const only = [
    'rentalHistory.lateDetail',
    'rentalHistory.damageDetail',
    'rentalHistory.noiseDetail',
    'pets.howMany',
    'pets.describe',
    'background.evictedDetail',
    'background.convictedDetail',
  ];
  it('all of them are on the page with nothing folded, and the needed ones say Needed', async () => {
    const box = await show(createElement(ApplicationFields, { values: {}, set: () => () => {} }));
    expect(box.querySelector('details')).toBeNull();
    const seen = [...box.querySelectorAll('[data-field]')].map((e) => e.dataset.field);
    // The third and fourth homes open once the ones above are filled in and come to less than five years.
    expect(seen.sort()).toEqual(keys.filter((k) => !only.includes(k) && !/^earli/.test(k)).sort());
    expect(box.querySelector('[data-field="currentAddress.landlordPhone"]').closest('label').textContent).toMatch(/Needed/);
  });
  it('needed: one landlord, two family references, and what pays the rent', () => {
    const { missing } = validateApplication({});
    for (const k of [
      'currentAddress.landlordPhone',
      'references.phone',
      'secondReference.name',
      'secondReference.relationship',
      'income.employer',
      'background.evicted',
    ])
      expect(missing).toContain(k);
    for (const k of ['previousAddress.landlordName', 'thirdReference.name', 'fourthReference.name']) expect(missing).not.toContain(k);
  });
  it('with no landlord now, the last one they had is the one we need', () => {
    const { missing } = validateApplication({ 'currentAddress.landlordName': 'None' });
    expect(missing).toContain('previousAddress.landlordPhone');
    expect(validateApplication({ 'currentAddress.landlordName': 'None', 'previousAddress.landlordName': 'None' }).missing).toContain(
      'previousAddress.landlordName'
    );
  });
  it('earlier homes are asked for until they come to five years', () => {
    const now = '2026-12-23';
    const v = { 'currentAddress.dateIn': '2024-03-23' };
    expect(monthsCovered(v, 'currentAddress', now)).toBe(33);
    expect(homeAsked(v, 'previousAddress', now)).toBe(true);
    expect(homeAsked({ 'currentAddress.dateIn': '2020-01-01' }, 'previousAddress', now)).toBe(false);
    const two = { ...v, 'previousAddress.street': '4 Fir', 'previousAddress.dateIn': '2023-03-01', 'previousAddress.dateOut': '2024-03-01' };
    expect(homeAsked(two, 'earlierAddress', now)).toBe(true);
    expect(homeAsked({ ...two, 'previousAddress.dateIn': '2020-01-01' }, 'earlierAddress', now)).toBe(false);
  });
  it('None is an answer: no job, no landlord', () => {
    expect(notNeeded({ 'income.employer': 'none' }, 'income.monthlySalary')).toBe(true);
    expect(notNeeded({ 'income.employer': 'none' }, 'income.otherIncomeMonthly')).toBe(false);
    expect(notNeeded({ 'currentAddress.landlordName': 'my parents' }, 'currentAddress.monthlyRent')).toBe(true);
  });
  it('what was left blank is listed, and what does not apply is not', () => {
    const left = leftBlank({ ...ANSWERS, 'pets.hasPets': 'no' }).map((b) => b.key);
    expect(left).toContain('occupants.adults');
    expect(left).not.toContain('pets.describe');
    expect(left).not.toContain('references.name');
  });
});

describe('his list, 2026-12-23: every item is on the form, once', () => {
  const field = (key) => {
    const [a, b] = key.split('.');
    return APPLICATION_SECTIONS.find((x) => x.id === a)?.fields.find((f) => f.id === b);
  };
  it.each([
    ['property and move-in', ['unit.door', 'unit.startDate', 'unit.payCadence', 'unit.referredBy']],
    [
      'applicant',
      [
        'applicant.firstName',
        'applicant.middleInitial',
        'applicant.lastName',
        'applicant.birthDate',
        'applicant.cellPhone',
        'applicant.homePhone',
        'applicant.workPhone',
        'applicant.email',
      ],
    ],
    ...['currentAddress', 'previousAddress'].map((h) => [
      h,
      ['street', 'city', 'state', 'zip', 'dateIn', 'dateOut', 'monthlyRent', 'landlordName', 'landlordPhone', 'reasonForLeaving', 'paidOnTime'].map(
        (f) => `${h}.${f}`
      ),
    ]),
    [
      'work and income',
      ['income.employer', 'income.supervisorPhone', 'income.startDate', 'income.monthlySalary', 'income.otherIncomeDescription', 'income.otherIncomeMonthly'],
    ],
    ['screening', ['rentalHistory.late', 'background.evicted', 'rentalHistory.damage', 'rentalHistory.noise', 'occupants.howMany', 'pets.hasPets']],
  ])('%s', (_, keys) => {
    for (const k of keys) expect(field(k), k).toBeTruthy();
  });
  it('no question is asked twice in a section, and nothing that was there is gone', () => {
    for (const s of APPLICATION_SECTIONS) expect(new Set(s.fields.map((f) => f.label)).size, s.id).toBe(s.fields.length);
    for (const k of [
      'other.heardAbout',
      'other.anythingElse',
      'emergency.name',
      'vehicles.makeModel',
      'income.occupation',
      'background.bankruptcy',
      'background.convictedDetail',
      'occupants.minors',
    ])
      expect(field(k), k).toBeTruthy();
  });
  it('Not applicable answers a needed question, and lifts what hangs on it', async () => {
    const values = {};
    const set = (k) => (e) => {
      values[k] = e.target.value;
    };
    const box = await show(createElement(ApplicationFields, { values, set }));
    await act(async () => box.querySelector('button[aria-label^="Not applicable: Employer"]').click());
    expect(values['income.employer']).toBe('Not applicable');
    for (const k of ['income.monthlySalary', 'income.supervisorPhone', 'income.startDate']) expect(notNeeded(values, k)).toBe(true);
    expect(validateApplication(values).missing).not.toContain('income.employer');
  });
  it('what they told us comes up in the calls', () => {
    const a = {
      ...APP,
      answers: { ...ANSWERS, 'currentAddress.paidOnTime': 'once', 'rentalHistory.noise': 'yes', 'rentalHistory.noiseDetail': 'A party in 2025' },
    };
    const c = callsFor(a);
    expect(c[0].questions.map((q) => q.id)).toContain('about-noise');
    expect(c.find((x) => x.id === 'landlord-1').questions.find((q) => q.id === 'paid').reported).toBe('Late once or twice');
    expect(c.find((x) => x.id === 'landlord-1').questions.find((q) => q.id === 'treated').reported).toMatch(/A party in 2025/);
  });
});

describe('evaluating, the same way for everyone', () => {
  it('the owner is looked up before each landlord is called', () => {
    expect(callsFor(APP).map((c) => c.id)).toEqual(['applicant', 'owner-1', 'landlord-1', 'owner-2', 'landlord-2', 'reference-1', 'work']);
    expect(taxRecordPlace(ANSWERS, 'currentAddress').url).toBe('https://vermilionil.devnetwedge.com/');
    expect(taxRecordPlace(ANSWERS, 'previousAddress').name).toMatch(/Champaign County/);
    expect(taxRecordPlace({ 'currentAddress.city': 'Peoria' }).url).not.toMatch(/Pine/);
  });
  it('the two names are compared; a company or a different person is a question, not a verdict', () => {
    expect(ownerMatches('Bo Owner', 'OWNER, BO & JANE')).toBe('same');
    expect(ownerMatches('Bo Owner', 'Smith Family Trust')).toBe('differs');
    expect(ownerMatches('Bo Owner', 'Properties LLC')).toBe('');
  });
  it('each question stands beside what the applicant wrote', () => {
    const l = callsFor(APP).find((c) => c.id === 'landlord-1');
    expect(l.questions.find((q) => q.id === 'rent').reported).toBe('$700 a month');
    expect(l.questions.find((q) => q.id === 'dates').reported).toMatch(/Jun 2024/);
    expect(callsFor(APP).find((c) => c.id === 'reference-1').questions[0].reported).toBe('Coworker since 2019');
    expect(gapsIn(ANSWERS).map((g) => g.id)).toEqual(['gap', 'five-years']);
  });
  it('no answer is not done; what does not match is brought back before deciding', () => {
    const calls = [
      { application_id: 'a1', contact: 'landlord-1', outcome: 'no-answer', answers: {} },
      { application_id: 'a1', contact: 'reference-1', outcome: 'spoke', answers: { know: { said: 'Her cousin', agrees: 'differs' } } },
    ];
    const s = reviewStands(APP, calls);
    expect(s.left.map((c) => c.id)).toContain('landlord-1');
    expect(s.left.map((c) => c.id)).not.toContain('reference-1');
    expect(s.differs[0]).toMatchObject({ reported: 'Coworker since 2019', said: 'Her cousin' });
  });
  it('a call is written down on the screen, and the words stay when the save fails', async () => {
    const saved = [];
    let up = false;
    const io = {
      loadCalls: async () => ({ ok: true, calls: [...saved] }),
      recordCall: async (r) => {
        if (!up) return { ok: false, reason: 'offline' };
        saved.push({
          id: 'c',
          application_id: 'a1',
          contact: r.contact,
          outcome: r.outcome,
          spoke_to: r.spokeTo,
          answers: r.answers,
          notes: r.notes,
          by_name: 'Manager',
          called_at: '2026-12-23T21:00:00Z',
        });
        return { ok: true };
      },
    };
    const box = await show(createElement(ApplicationReview, { app: APP, io }));
    const row = box.querySelector('[data-testid="call-owner-1"]');
    expect(row.querySelector('a').getAttribute('href')).toMatch(/vermilionil/);
    await act(async () => [...row.querySelectorAll('button')].find((b) => /Questions/.test(b.textContent)).click());
    await type(row.querySelector('textarea[aria-label="Whose name is on the tax record?"]'), 'Smith Family Trust');
    expect(row.querySelector('[data-testid="owner-match"]').textContent).toMatch(/not the name on the tax record/);
    const save = () => act(async () => [...row.querySelectorAll('button')].find((b) => /^Save/.test(b.textContent)).click());
    await save();
    expect(row.textContent).toMatch(/still here/);
    expect(row.querySelector('textarea').value).toBe('Smith Family Trust');
    up = true;
    await save();
    expect(box.querySelector('[data-testid="review-differs"]').textContent).toMatch(/Bo Owner.*Smith Family Trust/);
    expect(box.querySelector('[data-testid="call-made"]').textContent).toMatch(/by Manager/);
  });
  it('Illinois law is in the refusal: a voucher, an arrest and immigration are never a reason', () => {
    for (const w of ['She has a Section 8 voucher', 'An old arrest came up', 'Immigration papers unclear']) expect(screenDecisionReason(w).refused).toBe(true);
    expect(screenDecisionReason('Landlord reported unpaid rent of three months').ok).toBe(true);
  });
});

describe('pay stubs and papers', () => {
  it('a PDF is made ready; anything else is refused in words', async () => {
    const ok = await readyPaper(new File(['%PDF-1'], 'stub.pdf', { type: 'application/pdf' }), 'paystub');
    expect(ok.paper).toMatchObject({ kind: 'paystub', title: 'stub.pdf', mime: 'application/pdf' });
    expect((await readyPaper(new File(['x'], 'a.exe', { type: 'application/x-msdownload' }), 'other')).why).toMatch(/not a picture or a PDF/);
  });
  it('one that does not go is kept to send again', async () => {
    const r = await sendPapers('a1', [{ title: 'one' }, { title: 'two' }], async (_, p) => ({ ok: p.title === 'one' }));
    expect(r).toEqual({ sent: 1, left: [{ title: 'two' }] });
    const io = { myPapers: async () => ({ ok: true, papers: [{ title: 'one' }] }), sendPapers: async () => ({ sent: 1, left: [] }) };
    const box = await show(createElement(MyPapers, { applicationId: 'a1', waiting: r.left, io }));
    expect(box.textContent).toMatch(/Some papers did not send/);
    await act(async () => [...box.querySelectorAll('button')].find((b) => /Send these papers/.test(b.textContent)).click());
    expect(box.textContent).toMatch(/We have them/);
  });
});
