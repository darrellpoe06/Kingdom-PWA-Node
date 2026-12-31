// The TLC home shows who you would be talking to before any card (DR-2601).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import TlcHome from '../components/TlcHome.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
let el;
afterEach(async () => {
  await act(async () => root.unmount());
  el.remove();
});
const tile = (id, admin) => ({ id, label: id, admin, onOpen() {} });

it('runs welcome and scheduling, then the faces, then the cards, then the office’s tools', async () => {
  el = document.body.appendChild(document.createElement('div'));
  root = createRoot(el);
  await act(async () =>
    root.render(<TlcHome signedIn name="Example" tiles={[tile('inquiries', true), tile('forms', false)]} team={<p>THE FACES</p>} hour={13} />)
  );
  const at = (words) => el.textContent.indexOf(words);
  const order = ['Good afternoon', 'Schedule a Telehealth', 'THE FACES', 'forms', 'Practice administration', 'inquiries'].map(at);
  expect(order.every((x) => x >= 0)).toBe(true);
  expect(order).toEqual([...order].sort((a, b) => a - b));
  for (const kept of ['Real Solutions for Real Life.', 'Therapy • Support • Growth', 'Culturally Responsive', 'Christ-Centered if Desired', 'Get wisdom'])
    expect(at(kept), kept).toBeGreaterThanOrEqual(0);
});
it('hands the home its team on both doors, and never folds the faces away', () => {
  const door = readFileSync('src/components/TlcPublicDoor.jsx', 'utf8');
  expect(door.match(/team=\{<CareTeam \/>\}/g)).toHaveLength(2);
  expect(door).not.toMatch(/<Fold id="tlc-find-team"/);
});
