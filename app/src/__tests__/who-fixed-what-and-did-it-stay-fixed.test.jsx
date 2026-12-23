// DR-2264. Darrell 2026-12-22: "see who did the support, how quickly, how well,
// how long it stayed fixed." Every job here is made up.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { fixReport, howLong, stayedFixed } from '../modules/properties/fix-report.js';
import WhoFixedWhat from '../modules/properties/WhoFixedWhat.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const NOW = Date.parse('2026-12-23T12:00:00Z');
const job = (id, over) => ({ id, rental_id: 'h1', title: 'Sink leaks', area: 'Kitchen', status: 'resolved', assigned_to_label: 'Worker One', ...over });
const ev = (subject_id, at, event, to_value, from_value = null) => ({ subject_id, at, event, to_value, from_value });
const requests = [
  job('a', { created_at: '2026-10-01T08:00:00Z' }),
  job('b', { created_at: '2026-10-20T08:00:00Z', assigned_to_label: 'Worker Two' }),
  job('c', { created_at: '2026-12-20T08:00:00Z', area: 'Bath', title: 'Fan' }),
  job('d', { created_at: '2026-12-21T08:00:00Z', status: 'submitted', assigned_to_label: null, rental_id: 'h2' }),
  job('e', { created_at: '2026-12-21T08:00:00Z', status: 'cancelled' }),
];
const events = [
  ev('a', '2026-10-01T10:00:00Z', 'assigned', 'Worker One'),
  ev('a', '2026-10-02T10:00:00Z', 'status', 'resolved', 'scheduled'),
  ev('b', '2026-10-20T09:00:00Z', 'assigned', 'Worker Two'),
  ev('b', '2026-10-20T13:00:00Z', 'status', 'resolved', 'scheduled'),
  ev('c', '2026-12-20T09:00:00Z', 'assigned', 'Worker One'),
  ev('c', '2026-12-20T10:00:00Z', 'status', 'resolved', 'scheduled'),
];

let root, host;
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  host?.remove();
  root = host = null;
});

describe('who fixed what', () => {
  const { people, jobs } = fixReport({ requests, events }, NOW);
  const one = people.find((p) => p.who === 'Worker One');

  it('counts and times each worker from the clock on the job', () => {
    expect(jobs).toBe(4);
    expect(people.map((p) => p.who)).toEqual(['Worker One', 'Worker Two', 'Nobody named']);
    expect(one).toMatchObject({ jobs: 2, fixed: 2, open: 0 });
    expect(howLong(people[1].toSend)).toBe('1 hour');
    expect(howLong(people[1].toFix)).toBe('4 hours');
  });

  it('PROVEN TO CATCH: the same trouble within 30 days counts against the first fix, not the second', () => {
    expect(stayedFixed(one)).toBe('0 of 1 stayed fixed 30 days, 1 came back');
    expect(stayedFixed(people[1])).toBe('1 of 1 stayed fixed 30 days');
  });

  it('three days after a fix is too soon to call it a success', () => {
    const r = fixReport({ requests: [requests[2]], events }, NOW);
    expect(stayedFixed(r.people[0])).toMatch(/Too soon to say/);
  });

  it('a job opened again came back, and one with no clock is counted and not timed', () => {
    const again = [ev('a', '2026-10-02T10:00:00Z', 'status', 'resolved'), ev('a', '2026-10-05T10:00:00Z', 'status', 'in-progress', 'resolved')];
    expect(fixReport({ requests: [{ ...requests[0], status: 'in-progress' }], events: again }, NOW).people[0].cameBack).toBe(1);
    const old = fixReport({ requests: [requests[0]], events: [] }, NOW);
    expect(old.untimed).toBe(1);
    expect(howLong(old.people[0].toFix)).toBe('not timed');
  });
});

describe('on the Work board', () => {
  const show = async (answer) => {
    host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
    await act(async () => root.render(<WhoFixedWhat rentals={[{ id: 'h1', address: '1 Sample Way' }]} io={{ loadAllWorkOrders: async () => answer }} />));
    await act(async () => host.querySelector('button').dispatchEvent(new MouseEvent('click', { bubbles: true })));
  };
  it('says each worker in a line, with the jobs under it', async () => {
    await show({ ok: true, requests, events, unreadable: [] });
    expect(host.textContent).toMatch(/Worker Two: 1 fixed, 0 open/);
    expect(host.textContent).toMatch(/Sink leaks, 1 Sample Way/);
  });
  it('a read that lost the clock is not shown as a record', async () => {
    await show({ ok: true, requests, events: [], unreadable: ['change history'] });
    expect(host.querySelector('[role="alert"]')).toBeTruthy();
    expect(host.textContent).not.toMatch(/fixed,/);
  });
});
