// @vitest-environment jsdom
// Darrell, 2026-12-28, on Signups: edit a person from here too, and wherever he wants (DR-2488, 0432).
import { afterEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import EditPerson from '../components/EditPerson.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box;
let root;
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  box?.remove();
});
const settle = () => act(async () => new Promise((r) => setTimeout(r, 40)));
const press = async (words) => {
  await act(async () => [...box.querySelectorAll('button')].find((b) => b.textContent.trim() === words).click());
  await settle();
};
const type = (el, v) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
const open = async (answers = {}, row = { user_id: 'u1', email: 'amos@example.com' }) => {
  const did = [];
  const ask = async (fn, body) => {
    did.push([fn, body]);
    const a = {
      person_as_written: { name: 'Amos Reed', email: 'amos@example.com', phones: [] },
      persons_rental_places: [{ id: 'p1', role_label: 'field_worker', capabilities: ['docs.add'], place: 'Every rental', everywhere: true, came_in: false }],
      admin_write_person: { saved: true },
      set_property_role: 1,
      ...answers,
    }[fn];
    return a instanceof Error ? { error: a } : { data: a };
  };
  box = document.createElement('div');
  document.body.append(box);
  root = createRoot(box);
  await act(async () => root.render(createElement(EditPerson, { row, ask })));
  if (box.querySelector('button')) await press('Edit');
  return did;
};
const boxes = () => [...box.querySelectorAll('[data-testid="person-name-form"] input')];

describe('edit a person from any list', () => {
  it('shows the four boxes with what is known, and where they are on the rentals', async () => {
    await open();
    expect(boxes().map((i) => i.value)).toEqual(['Amos', 'Reed', '', 'amos@example.com']);
    expect(box.textContent).toContain('Poe Properties: 1099 worker, Every rental, has not opened it yet');
  });
  it('a cell alone is sent alone', async () => {
    const did = await open();
    await type(boxes()[2], '(555) 010-1432');
    await press('Save');
    expect(did.find((d) => d[0] === 'admin_write_person')[1]).toEqual({ p_user: 'u1', p_first: null, p_last: null, p_phone: '(555) 010-1432', p_email: null });
    expect(box.querySelector('[role="status"]').textContent).toContain('Saved: Amos Reed · (555) 010-1432');
  });
  it('a title kept with a name is not taken off by saving a number', async () => {
    const did = await open({ person_as_written: { name: 'Elder Amos Reed', email: '', phones: [] } });
    await type(boxes()[2], '5550101432');
    await press('Save');
    expect(did.find((d) => d[0] === 'admin_write_person')[1].p_first).toBeNull();
  });
  it('a number that is somebody else’s is said, and one tap makes them one', async () => {
    const did = await open({ admin_write_person: { reason: 'two-accounts', one: 'u1', two: 'u2' }, admin_same_person: { joined: 'j' } });
    await type(boxes()[2], '5550101432');
    await press('Save');
    expect(box.textContent).toContain('Nothing was changed yet');
    await press('Yes, make them one');
    expect(did.find((d) => d[0] === 'admin_same_person')[1]).toEqual({ p_one: 'u1', p_two: 'u2' });
  });
  it('makes a worker a manager from here', async () => {
    const did = await open();
    await press('Change what they may do');
    await act(async () => box.querySelector('[data-testid="person-way-manager"]').click());
    await act(async () => [...box.querySelectorAll('[data-testid="person-check-marks"] button')].find((b) => b.textContent.trim() === 'Save').click());
    await settle();
    expect(did.find((d) => d[0] === 'set_property_role')[1]).toMatchObject({ p_invites: ['p1'], p_role: 'manager' });
  });
  it('says why when it cannot be opened, and is not offered on our own probe', async () => {
    await open({ person_as_written: new Error('function does not exist') });
    expect(box.querySelector('[role="alert"]').textContent).toContain('still being updated');
    act(() => root.unmount());
    root = null;
    box.remove();
    await open({}, { user_id: 'x', category: 'our-probe' });
    expect(box.textContent).toBe('');
  });
  it('is on Signups and on the Admin members list, and the People tab uses the same form', () => {
    const at = (f) => readFileSync(`src/${f}`, 'utf8');
    for (const f of ['components/AccessUsageMetrics.jsx', 'components/AdminConsole.jsx']) expect(at(f)).toContain('<EditPerson ');
    for (const f of ['components/EditPerson.jsx', 'modules/properties/PeopleTab.jsx']) expect(at(f)).toContain('<PersonDetails ');
  });
});
