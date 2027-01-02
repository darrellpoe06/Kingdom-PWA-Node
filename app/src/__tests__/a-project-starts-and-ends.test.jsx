// @vitest-environment jsdom
// DR-2671: a church project is given the day it starts and the day it ends, and both are shown.
import React, { act } from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createRoot } from 'react-dom/client';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
vi.mock('../lib/supabase.js', () => ({ default: null, supabase: null }));
const { default: ChurchProjects } = await import('../components/ChurchProjects.jsx');
const { CLOUD } = await import('../lib/use-church-projects.js');
const { makeProject, projectDays, validateProject } = await import('../lib/church-projects.js');
const { readThing, occurrences } = await import('../lib/live-calendar.js');

let box, root;
afterEach(async () => {
  await act(async () => root?.unmount());
  box?.remove();
  localStorage.clear();
});
const NOW = new Date(2027, 0, 2);
const field = (words) => [...box.querySelectorAll('label')].find((l) => l.textContent.startsWith(words)).querySelector('input');
const type = (el, v) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
const press = (words) => act(async () => [...box.querySelectorAll('button')].find((b) => b.textContent === words).click());

describe('a church project starts here and ends there', () => {
  it('the office gives both days, and the record gets both', async () => {
    const add = vi.fn(async () => ({ data: [{ key: 'x' }] }));
    const io = {
      board: async () => ({
        data: {
          instance: 'i',
          member: true,
          can_edit: true,
          projects: [{ id: 'a', title: 'Paint', stage: 'plan', startOn: '2027-02-01', dueOn: '2027-04-15' }],
        },
      }),
      add,
    };
    box = document.body.appendChild(document.createElement('div'));
    root = createRoot(box);
    await act(async () => root.render(<ChurchProjects isChurchStaff io={io} />));
    await act(async () => {});
    expect(box.textContent).toMatch(/Feb 1(, 2027)? to Apr 15/);
    await type(box.querySelector('[aria-label="Project title"]'), 'Roof');
    await type(field('Starts'), '2027-05-10');
    expect(field('Ends').min).toBe('2027-05-10');
    await type(field('Ends'), '2027-05-01');
    await press('Add project');
    expect(add).not.toHaveBeenCalled();
    expect(box.textContent).toMatch(/The end is before the start/);
    await type(field('Ends'), '2027-06-01');
    await press('Add project');
    expect(add.mock.calls[0][1]).toMatchObject({ title: 'Roof', startOn: '2027-05-10', dueOn: '2027-06-01' });
  });
  it('a project with no start is saved by a record that does not know one yet', () => {
    const insert = vi.fn(() => ({ select: () => null }));
    CLOUD.add.call(null, 'i', makeProject({ id: 'x', title: 'X' }), { from: () => ({ insert }) });
    expect(insert.mock.calls[0][0]).not.toHaveProperty('start_on');
    CLOUD.add.call(null, 'i', makeProject({ id: 'x', title: 'X', startOn: '2027-05-10' }), { from: () => ({ insert }) });
    expect(insert.mock.calls[1][0].start_on).toBe('2027-05-10');
  });
  it('says the days plainly, and one day is still enough', () => {
    expect(projectDays({ startOn: '2027-02-01', dueOn: '2027-04-15' }, NOW)).toBe('Feb 1 to Apr 15');
    expect(projectDays({ startOn: '2026-11-01', dueOn: '2027-02-15' }, NOW)).toBe('Nov 1, 2026 to Feb 15, 2027');
    expect(projectDays({ startOn: '2027-02-01' }, NOW)).toBe('starts Feb 1');
    expect(projectDays({ dueOn: '2027-04-15' }, NOW)).toBe('due Apr 15');
    expect(projectDays({ startOn: '2027-04-15', dueOn: '2027-04-15' }, NOW)).toBe('Apr 15');
    expect(projectDays({}, NOW)).toBe('');
    expect(validateProject({ title: 'X', startOn: '2027-04-15', dueOn: '2027-04-15' }).ok).toBe(true);
  });
  it('is on the calendar from its start to its end', () => {
    const t = readThing({ kind: 'church-project', id: 'a', title: 'Paint', day: '2027-02-01', last: '2027-04-15' });
    expect(occurrences(t, '2027-03-01', '2027-03-31')).toEqual([expect.objectContaining({ on: '2027-02-01', ends: '2027-04-15' })]);
  });
});
