// A service on the calendar opens into its parts, each with its time (DR-2626).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, it, expect } from 'vitest';
import { readParts } from '../lib/service-parts.js';
import ServiceParts, { isService } from '../components/calendar/ServiceParts.jsx';

const line = (program_id, i, title, planned_minutes) => ({
  id: `${program_id}${i}`,
  program_id,
  sort_order: i,
  title,
  planned_minutes,
  personnel: ['Deacon A'],
});
const db = (programs, segments, fail = false) => ({
  from: (t) => {
    let rows = t === 'church_service_programs' ? programs : segments;
    const q = {
      select: () => q,
      neq: () => q,
      order: () => q,
      limit: () => q,
      lte: (c, v) => ((rows = rows.filter((r) => r[c] <= v)), q),
      eq: (c, v) => ((rows = rows.filter((r) => r[c] === v)), q),
      then: (go) => go({ data: rows, error: fail ? { message: 'no' } : null }),
    };
    return q;
  },
});
const P = (id, service_date, start_time = '11:00') => ({ id, service_date, service_type: 'sunday', start_time, status: 'draft' });
const LINES = [line('a', 1, 'Call to Worship', 5), line('a', 2, 'Praise', 20), line('a', 3, 'Message', 30)];

describe('the parts of a service', () => {
  it('says each part and when it starts', async () => {
    const r = await readParts('2027-01-03', '11:00', db([P('a', '2027-01-03')], LINES));
    expect(r.parts.map((p) => `${p.at} ${p.title}`)).toEqual(['11:00 AM Call to Worship', '11:05 AM Praise', '11:25 AM Message']);
  });
  it('counts from the hour the calendar says, when the order still holds Sunday’s', async () => {
    const r = await readParts('2026-12-31', '22:30', db([P('a', '2026-12-31')], LINES));
    expect(r.parts[0].at).toBe('10:30 PM');
  });
  it('a Sunday nobody opened follows the last one, and another day with no order has no parts', async () => {
    const r = await readParts('2027-01-10', '11:00', db([P('a', '2027-01-03')], LINES));
    expect(r.ready).toBe(true);
    expect(r.parts.map((p) => p.title)).toEqual(['Call to Worship', 'Praise', 'Message']);
    expect((await readParts('2027-01-07', '19:00', db([P('a', '2027-01-03')], LINES))).parts).toEqual([]);
  });
  it('somebody who may not read an order is shown none, and a failed read is not an empty order', async () => {
    expect((await readParts('2027-01-03', '11:00', db([], []))).parts).toEqual([]);
    expect(await readParts('2027-01-03', '11:00', db([], [], true))).toBe(null);
  });
  it('draws them, and only a service has parts', async () => {
    const box = document.createElement('div');
    const o = { kind: 'weekly', title: 'Sunday Worship', on: '2027-01-03', clock: '11:00' };
    await act(async () => createRoot(box).render(<ServiceParts o={o} read={(d, c) => readParts(d, c, db([P('a', d)], LINES))} />));
    expect(box.textContent).toMatch(/Sunday Worship, 11:00 AM.*11:05 AM.*Praise/);
    expect(isService(o)).toBe(true);
    expect(isService({ kind: 'weekly', title: 'Bible Study' })).toBe(false);
  });
});
