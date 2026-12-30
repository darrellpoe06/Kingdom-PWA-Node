// @vitest-environment jsdom
// DR-2528: on a phone the keyboard gives an Enter by itself while a word is finished or spoken. Only the Send button sends there.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

const db = vi.hoisted(() => ({ sent: [], answer: null }));
vi.mock('../lib/voice-dictation.js', () => ({ useVoiceDictation: () => ({ supported: false }) }));
vi.mock('../lib/supabase.js', () => ({
  default: {},
  onAuthChange: (cb) => {
    cb({ user: { id: 'me' } });
    return () => {};
  },
  supabase: { auth: { getUser: async () => ({ data: { user: null } }) } },
}));
vi.mock('../lib/direct-messages-sync.js', () => ({
  subscribeDirectMessages: () => () => {},
  loadMyDmDevices: async () => [],
  sendDirectMessage: (to, text) => {
    db.sent.push(text);
    return new Promise((done) => {
      db.answer = done;
    });
  },
  markThreadRead: async () => {},
  markThreadReadLocal: (rows) => rows,
  groupDmThreads: () => [],
  threadMessages: () => [],
  isSendableBody: (b) => typeof b === 'string' && b.trim().length > 0,
}));
import DirectMessages from '../components/DirectMessages.jsx';
import { entersSend, holdEnter } from '../lib/enter-sends.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box, root, phone;
beforeEach(() => {
  db.sent = [];
  window.matchMedia = (q) => ({ matches: /pointer: coarse/.test(q) && phone, addEventListener() {}, removeEventListener() {} });
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});
const open = () => {
  act(() => root.render(<DirectMessages roster={[{ userId: 'u2', displayName: 'Cal' }]} />));
  act(() => [...box.querySelectorAll('button')].find((b) => /Cal/.test(b.textContent)).click());
};
const area = () => box.querySelector('textarea');
const type = (v) =>
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(area(), v);
    area().dispatchEvent(new Event('input', { bubbles: true }));
  });
const enter = (more = {}) => act(async () => area().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, ...more })));
const send = () => act(async () => [...box.querySelectorAll('button')].find((b) => /^Send/.test(b.textContent)).click());

it('on a phone an Enter sends nothing, however many the keyboard gives, and the words stay whole', async () => {
  phone = true;
  open();
  type('You');
  await enter();
  await enter();
  await enter();
  expect(db.sent).toEqual([]);
  expect(area().value).toBe('You');
  expect(area().placeholder).not.toMatch(/Enter sends/);
  type('You are welcome here');
  await send();
  expect(db.sent).toEqual(['You are welcome here']);
});
it('on a computer Enter still sends, once, and what is typed meanwhile is kept for the next one', async () => {
  phone = false;
  open();
  type('Good morning');
  await enter();
  type('and');
  await enter(); // the first is still on its way
  expect(db.sent).toEqual(['Good morning']);
  await act(async () => db.answer({ sent: true }));
  expect(area().value).toBe('and');
});
it('an Enter that belongs to a word still being made never sends', async () => {
  phone = false;
  open();
  type('ne');
  await enter({ isComposing: true });
  await enter({ keyCode: 229 });
  await enter({ shiftKey: true });
  expect(db.sent).toEqual([]);
});
it('a message that did not go is put back in the box', async () => {
  phone = true;
  open();
  type('See you at 7');
  await send();
  expect(area().value).toBe('');
  await act(async () => db.answer({ skipped: 'error' }));
  expect(area().value).toBe('See you at 7');
});
it('the boxes inside forms hold it too', () => {
  phone = true;
  const e = { key: 'Enter', preventDefault: vi.fn() };
  holdEnter(e);
  expect(e.preventDefault).toHaveBeenCalled();
  expect(entersSend(e)).toBe(false);
});
