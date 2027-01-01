// The week's Bible study sheet is typed on, kept, and nobody else's to read (DR-2631).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import StudySheet from '../components/lovecorner/StudySheet.jsx';
import { asWords, keepHere, loadNotes, sendNotes } from '../lib/study-sheet.js';

const S = (id, day) => ({
  id,
  day,
  title: 'RAP Bible Study',
  preached_on: '2026-12-27',
  passage: 'Nehemiah 6:1-3',
  speaker: 'Bishop Gwin',
  points: ['Plan while you pray', 'Keep building'],
  picture: null,
});
const make = (over = {}) => {
  const sent = [];
  return {
    sent,
    loadSheets: async () => ({ ok: true, sheets: [S('new', '2026-12-30'), S('old', '2026-12-23')] }),
    whoIsIt: async () => 'me',
    loadNotes: async (id) => (id === 'old' ? { 0: 'Last week' } : {}),
    keepHere: () => true,
    sendNotes: async (sheet, uid, notes) => (sent.push({ sheet, uid, notes }), 'saved'),
    ...over,
  };
};
let box, root;
beforeEach(() => {
  window.localStorage.clear();
  box = document.createElement('div');
  document.body.append(box);
  root = createRoot(box);
});
afterEach(() => act(() => root.unmount()));
const show = (io, more = {}) => act(async () => root.render(<StudySheet io={io} pause={0} {...more} />));
const type = (el, words) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(el, words);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 5));
  });

describe('the study sheet', () => {
  it('opens to the newest week with a place to write under each point, and saves as it is typed', async () => {
    const io = make();
    await show(io);
    expect(box.textContent).toContain('Wednesday, December 30, 2026');
    const boxes = [...box.querySelectorAll('textarea')];
    expect(boxes).toHaveLength(3);
    await type(boxes[1], 'Nehemiah kept working');
    expect(io.sent.at(-1)).toEqual({ sheet: 'new', uid: 'me', notes: { 1: 'Nehemiah kept working' } });
    expect(box.textContent).toContain('Only you can read it.');
  });
  it('an earlier week opens with what was written then', async () => {
    await show(make());
    await act(async () => {
      const s = box.querySelector('select');
      s.value = 'old';
      s.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(box.querySelector('textarea').value).toBe('Last week');
  });
  it('with no signal it stays on the phone and says so, and somebody not signed in is told where it is', async () => {
    await show(make({ sendNotes: async () => 'waiting' }));
    await type(box.querySelector('textarea'), 'x');
    expect(box.textContent).toContain('when there is a signal');
    act(() => root.unmount());
    root = createRoot(box);
    await show(make({ whoIsIt: async () => null, sendNotes: async () => 'here' }));
    await type(box.querySelector('textarea'), 'x');
    expect(box.textContent).toContain('on this phone only');
  });
  it('the passage opens under its name, and with no sheet the page is as it was', async () => {
    await show(make(), { verse: async () => 'So built we the wall' });
    await act(async () => [...box.querySelectorAll('button')].find((b) => b.textContent === 'Read Nehemiah 6:1-3').click());
    expect(box.textContent).toContain('So built we the wall (KJV)');
    await show(make({ loadSheets: async () => ({ ok: false, sheets: [] }) }), { children: <p>The picture</p> });
  });
  it('what is waiting on the phone is never covered by an older copy from the account', async () => {
    const q = {
      select: () => q,
      eq: () => q,
      maybeSingle: async () => ({ data: { notes: { 0: 'older' } }, error: null }),
      upsert: vi.fn(async () => ({ error: null })),
    };
    const client = { from: () => q };
    keepHere('s', 'me', { 0: 'newer' });
    expect(await loadNotes('s', 'me', client)).toEqual({ 0: 'newer' });
    expect(await sendNotes('s', 'me', { 0: 'newer' }, client)).toBe('saved');
    expect(await loadNotes('s', 'me', client)).toEqual({ 0: 'older' });
    expect(
      await loadNotes('s', 'someone-else', {
        from: () => ({ ...q, select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }) }),
      })
    ).toEqual({});
  });
  it('reads as plain words when it is sent', () => {
    expect(asWords(S('a', '2026-12-30'), { 0: 'My note', more: 'Amen' }, (d) => d)).toMatch(
      /1\. Plan while you pray\nMy note\n\n2\. Keep building\n\nMore notes\nAmen$/
    );
  });
});
