// DR-2558: every Sunday is there, every line can be changed where it stands, and what was changed is kept.
// Run against a small copy of the two tables, so what the page says is what was written.
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const db = { church_service_programs: [], church_service_segments: [], church_service_program_changes: [] };
let n = 0;
let down = false;
function from(name) {
  db[name] ||= [];
  const q = { where: [], op: 'select' };
  const run = () => {
    if (down && q.op !== 'select') return { data: null, error: { message: 'no road' } };
    const hit = (r) => q.where.every(([c, v]) => (Array.isArray(v) ? v.includes(r[c]) : r[c] === v));
    if (q.op === 'insert') {
      const rows = [].concat(q.rows).map((r) => ({ id: `row-${(n += 1)}`, ...r }));
      db[name].push(...rows);
      return { data: q.one ? rows[0] : rows, error: null };
    }
    if (q.op === 'update') db[name].forEach((r) => hit(r) && Object.assign(r, q.row));
    if (q.op === 'delete') db[name] = db[name].filter((r) => !hit(r));
    const rows = db[name].filter(hit).map((r) => ({ ...r }));
    return { data: q.one ? rows[0] || null : rows, error: null };
  };
  const api = {
    select: () => api,
    order: () => api,
    limit: () => api,
    insert: (rows) => Object.assign(q, { op: 'insert', rows }) && api,
    update: (row) => Object.assign(q, { op: 'update', row }) && api,
    delete: () => Object.assign(q, { op: 'delete' }) && api,
    eq: (c, v) => q.where.push([c, v]) && api,
    in: (c, v) => q.where.push([c, v]) && api,
    single: () => Object.assign(q, { one: true }) && api,
    maybeSingle: () => Object.assign(q, { one: true }) && api,
    then: (ok, no) => Promise.resolve(run()).then(ok, no),
  };
  return api;
}
vi.mock('../lib/supabase.js', () => ({
  default: {
    from: (name) => from(name),
    rpc: async () => ({ data: null, error: null }),
    auth: { getSession: async () => ({ data: { session: { user: { id: 'u1', email: 'x@test.local', user_metadata: { name: 'Steward' } } } } }) },
    // No word ever comes from the database that something changed: the page must ask.
    channel: () => ({
      on() {
        return this;
      },
      subscribe() {
        return this;
      },
    }),
    removeChannel: () => {},
  },
  onAuthChange: () => () => {},
}));
vi.mock('../lib/church-instance.js', () => ({ churchInstanceId: async () => 'church' }));
vi.mock('../lib/service-program.js', async (orig) => ({
  ...(await orig()),
  getServiceProgramAccess: async () => ({ signedIn: true, canSee: true, canEdit: true, isFinalizer: true, role: 'owner', sector: 'worship' }),
}));

const { default: ServiceProgram } = await import('../components/ServiceProgram.jsx');
const sp = await import('../lib/service-program.js');
const NOW = new Date(2026, 11, 30, 9, 20);
const NYE = {
  id: 'nye',
  instance_id: 'church',
  service_date: '2026-12-31',
  service_type: 'sunday',
  title: 'Order of Worship',
  theme: "New Year's Eve Service",
  start_time: '22:30',
  status: 'draft',
};
const line = (id, program_id, sort_order, title, who, extra = {}) => ({
  id,
  program_id,
  sort_order,
  title,
  sector: 'welcome',
  owner_name: who[0] || null,
  personnel: who,
  planned_minutes: 5,
  flexible: true,
  cues: {},
  song_ids: [],
  ...extra,
});

let root;
let box;
const settle = () =>
  act(async () => {
    for (let i = 0; i < 40; i += 1) await Promise.resolve();
  });
const mount = async () => {
  box = document.createElement('div');
  document.body.appendChild(box);
  root = createRoot(box);
  await act(async () => root.render(createElement(ServiceProgram)));
  await settle();
};
const button = (name) => [...box.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') || b.textContent || '').trim() === name);
const tap = async (name) => {
  const b = button(name);
  if (!b) throw new Error(`no button "${name}"`);
  await act(async () => b.click());
  await settle();
};
const type = async (el, value) => {
  const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement : el.tagName === 'SELECT' ? HTMLSelectElement : HTMLInputElement;
  await act(async () => {
    Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(el, value);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
  await act(async () => el.dispatchEvent(new FocusEvent('focusout', { bubbles: true })));
  await settle();
};
const lineBox = (title) => [...box.querySelectorAll('[data-testid="order-line"]')].find((d) => d.textContent.includes(title));
const field = (title, label) => [...lineBox(title).querySelectorAll('label')].find((l) => l.textContent.startsWith(label)).querySelector('input,textarea');
const seg = (title, program) => db.church_service_segments.find((s) => s.title === title && s.program_id === program);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: NOW });
  localStorage.clear();
  down = false;
  db.church_service_programs = [{ ...NYE }];
  db.church_service_program_changes = [];
  db.church_service_segments = [
    line('a', 'nye', 10, 'Call to Worship', ['Brother One']),
    line('b', 'nye', 20, 'Announcements', ['Sister Two']),
    line('c', 'nye', 30, 'Selection', [], { auxiliary: 'Choir' }),
  ];
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
});
afterEach(async () => {
  await act(async () => root?.unmount());
  box?.remove();
  root = null;
  vi.useRealTimers();
});

describe('every line of the order is changed where it stands', () => {
  it('puts somebody else on a line, writes what they do and what goes on the wall, and keeps it', async () => {
    await mount();
    await tap('Edit the order');
    expect(box.querySelectorAll('[data-testid="order-line"]')).toHaveLength(3);
    await tap('Take Sister Two off Announcements');
    await type(box.querySelector('[aria-label="Put somebody on Announcements"]'), 'Sister Three');
    await type(field('Announcements', 'What they are doing'), 'The fish fry and the new members class');
    await type(field('Announcements', 'Media'), 'Slides 1 to 4 on the wall');
    await type(field('Announcements', 'Minutes'), '8');
    expect(seg('Announcements', 'nye')).toMatchObject({
      personnel: ['Sister Three'],
      owner_name: 'Sister Three',
      notes: 'The fish fry and the new members class',
      cues: { media: 'Slides 1 to 4 on the wall' },
      planned_minutes: 8,
    });
    expect(lineBox('Announcements').textContent).toContain('Saved');
    await act(async () => root.unmount());
    box.remove();
    await mount();
    expect(box.textContent).toContain('Sister Three');
    expect(box.textContent).not.toContain('Sister Two');
  });
  it('the small Edit opens that line right there, and only that one', async () => {
    await mount();
    await tap('Edit Announcements');
    expect(box.querySelectorAll('[data-testid="order-line"]')).toHaveLength(1);
    expect(lineBox('Announcements')).toBeTruthy();
  });
  it('moves a line, adds one at the end', async () => {
    await mount();
    await tap('Edit the order');
    await tap('Move Announcements up');
    expect([seg('Announcements', 'nye').sort_order, seg('Call to Worship', 'nye').sort_order]).toEqual([10, 20]);
    await tap('＋ Add a part at the end');
    expect(seg('New part', 'nye').sort_order).toBe(40);
    expect(lineBox('New part')).toBeTruthy();
  });
  it('a change that did not save says so, and is still on the screen', async () => {
    await mount();
    await tap('Edit the order');
    down = true;
    await type(field('Announcements', 'Minutes'), '12');
    expect(seg('Announcements', 'nye').planned_minutes).toBe(5);
    expect(lineBox('Announcements').textContent).toContain('Not saved');
    expect(field('Announcements', 'Minutes').value).toBe('12');
  });
});

describe('every Sunday has its order', () => {
  it('opens on the service to come, with a year of Sundays after it', async () => {
    await mount();
    expect(box.querySelector('#sp-pick').value).toBe('nye');
    const options = [...box.querySelectorAll('#sp-pick option')].map((o) => o.textContent);
    expect(options).toHaveLength(53);
    expect(options[1]).toContain('Jan 3 2027');
  });
  it('a Sunday picked and edited is written down, stays on the screen, and leaves the service before it alone', async () => {
    await mount();
    await type(box.querySelector('#sp-pick'), 'sunday:2027-01-10');
    expect(box.textContent).toContain('Announcements');
    expect(db.church_service_programs).toHaveLength(1);
    await tap('Edit this Sunday');
    const made = db.church_service_programs.find((p) => p.service_date === '2027-01-10');
    expect(box.querySelector('#sp-pick').value).toBe(made.id);
    expect(box.querySelectorAll('[data-testid="order-line"]')).toHaveLength(3);
    expect(db.church_service_programs.find((p) => p.id === 'nye').status).toBe('draft');
    await tap('Take Sister Two off Announcements');
    expect(seg('Announcements', made.id).personnel).toEqual([]);
    expect(seg('Announcements', 'nye').personnel).toEqual(['Sister Two']);
  });
  it('a change to one Sunday is in the next one that nobody has opened', () => {
    const programs = [{ id: 'j3', serviceDate: '2027-01-03', serviceType: 'sunday' }];
    const [next] = sp.sundaysAhead(programs, { now: NOW });
    expect(next.serviceDate).toBe('2027-01-10');
    expect(sp.readyLines(next, programs, [{ id: 'x', programId: 'j3', title: 'Announcements', personnel: ['Sister Three'], sortOrder: 10 }])[0]).toMatchObject({
      title: 'Announcements',
      personnel: ['Sister Three'],
    });
  });
  it('past services stay to look back on, latest first', () => {
    const at = (id, serviceDate) => ({ id, serviceDate, status: 'archived' });
    expect(sp.servicesByTime([at('b', '2026-10-18'), at('c', '2027-01-03'), at('a', '2026-10-11')], '2026-12-30')).toMatchObject({
      toCome: [{ id: 'c' }],
      before: [{ id: 'b' }, { id: 'a' }],
    });
  });
  it('two services can be held the same day, by their start times', () => {
    const programs = [{ id: 'm', serviceDate: '2027-01-03', serviceType: 'special', startTime: '11:00:00' }];
    expect(sp.existingOrderFor(programs, '2027-01-03', 'special', { startTime: '11:00' })?.id).toBe('m');
    expect(sp.existingOrderFor(programs, '2027-01-03', 'special', { startTime: '18:00' })).toBe(null);
  });
});

describe('a service says its own time (DR-2585)', () => {
  it('never fills in Sunday’s time for another day', async () => {
    const { usualStart, timeToCheck } = sp;
    const posted = [
      { day: 'Sunday', time: '11:00 AM' },
      { day: 'Wednesday', time: '1:00 PM' },
      { day: 'Wednesday', time: '6:00 PM' },
    ];
    expect(usualStart('sunday', '2027-01-03', posted)).toBe('11:00');
    expect(usualStart('sunday', '2026-12-31', posted)).toBe('');
    expect(usualStart('special', '2026-12-31', posted)).toBe('');
    const p = { id: 'x', serviceDate: '2026-12-31', serviceType: 'sunday' };
    expect(timeToCheck({ ...p, startTime: '11:00' }, posted)).toBe(true);
    expect(timeToCheck({ ...p, startTime: '22:00' }, posted)).toBe(false);
    expect(timeToCheck({ ...p, serviceType: 'special', startTime: '11:00' }, posted)).toBe(false);
    await mount();
    await tap('＋ Add a service');
    expect(box.querySelector('#sp-start').value).toBe('');
    expect(box.querySelector('#sp-start').required).toBe(true);
    await type(box.querySelector('#sp-type'), 'sunday');
    expect(box.querySelector('#sp-start').value).toBe('11:00');
    await type(box.querySelector('#sp-date'), '2026-12-31');
    expect(box.querySelector('#sp-start').value).toBe('');
  });
  it('says so on an order that still carries it, and opens the day and time', async () => {
    db.church_service_programs = [{ ...NYE, start_time: '11:00' }];
    await mount();
    expect(box.querySelector('[data-testid="sp-time-check"]').textContent).toContain('This is on a Thursday');
    await tap('Set the day and time');
    expect(box.querySelector('#sp-start').value).toBe('11:00');
  });
  it('is on the church calendar with its own time', async () => {
    const { servicesAsEvents } = await import('../lib/services-told.js');
    expect(servicesAsEvents([{ id: '1', name: 'Watch Night', date: '2026-12-31', time: '22:00' }])).toMatchObject([{ id: 'told-1', name: 'Watch Night', date: '2026-12-31', time: '10:00 PM' }]);
    expect(servicesAsEvents([{ id: '2', name: 'Noon', date: '2026-12-31', time: '12:05:00' }])[0].time).toBe('12:05 PM');
  });
});
