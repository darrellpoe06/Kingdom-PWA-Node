// @vitest-environment jsdom
// DR-2664. Darrell 2027-01-01, over a note he had just declined that stood there still, saying "Being worked on": "Does this workflow work?" and
// "I pushed the button. It does not do anything."
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FeedbackPromotePanel } from '../components/FeedbackCenter.jsx';
import { boardNotes, deleteNote, whereOf } from '../lib/feedback-board.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const note = (id, text, triageStatus = 'new', more = {}) => ({
  id,
  text,
  currentView: 'church-bus',
  triageStatus,
  createdAt: '2026-12-31T12:00:00Z',
  userId: 'u',
  screenshots: [],
  ...more,
});
const NOTES = [
  note('a', 'Not working: I filled out the ride request and it did not go through. | [bug]'),
  note('b', 'Missing: bigger letters on the bus page please'),
  note('c', 'Not working: the bus list is cut off', 'promoted'),
];
let host;
let root;
const calls = [];
const supabase = {
  from: (table) => {
    const q = { table };
    const end = { eq: (_c, id) => ({ select: async () => (calls.push({ ...q, id }), { data: [{ id }], error: null }) }) };
    return { update: (patch) => ((q.patch = patch), end), delete: () => ((q.gone = true), end) };
  },
};
const show = async (feedback = NOTES, more = {}) => {
  calls.length = 0;
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  const talkIo = {
    read: async () => ({ ok: true, data: { status: 'new', now: null, talk: [] } }),
    add: vi.fn(async () => ({ ok: true, data: { status: 'promoted', now: '2027-01-01T22:00:00Z', talk: [] } })),
  };
  await act(async () =>
    root.render(
      createElement(FeedbackPromotePanel, {
        feedback,
        addProject: vi.fn(),
        addIncident: vi.fn(),
        deleteFeedback: vi.fn(),
        triageDeps: { supabase },
        ledger: { items: [] },
        talkIo,
        ...more,
      })
    )
  );
  return talkIo;
};
const press = (w) => act(async () => [...host.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith(w)).click());
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  vi.unstubAllGlobals();
});

describe('a note is read, settled, and leaves the list', () => {
  it('its words and its page are on the screen, not a blank "Tester note"', async () => {
    await show();
    expect(host.textContent).toContain('I filled out the ride request and it did not go through.');
    expect(host.textContent).toContain('bigger letters on the bus page');
    expect(host.textContent).toContain('Bus Ministry');
    expect(host.textContent).not.toContain('Tester note');
    expect(host.textContent).toMatch(/Waiting on us \(2\).*Being worked on \(1\)/);
  });
  it('declined, it goes to Finished, the next one comes up, and every line about it is the new one', async () => {
    vi.stubGlobal('prompt', () => 'The bus form was replaced.');
    await show();
    await press('Decline');
    expect(calls[0]).toMatchObject({ table: 'feedback', id: 'a', patch: { triage_status: 'declined', triage_notes: 'The bus form was replaced.' } });
    expect(host.textContent).toMatch(/Waiting on us \(1\).*Finished \(1\)/);
    expect(host.textContent).toContain('It is under Finished now.');
    expect(host.textContent).not.toContain('I filled out the ride request');
    await press('Finished');
    expect(host.textContent).toContain('Already decided, "The bus form was replaced."');
    expect(host.textContent).not.toContain('The sender reads: Being worked on');
  });
  it('"Do it right away" moves it to Being worked on and says so', async () => {
    const io = await show();
    await press('Do it right away');
    expect(io.add).toHaveBeenCalled();
    expect(host.textContent).toContain('first in line to be built');
    expect(host.textContent).toContain('Being worked on (2)');
  });
  it('Delete deletes where the note is kept, and a refusal is said', async () => {
    vi.stubGlobal('confirm', () => true);
    await show();
    await press('× Delete');
    expect(calls[0]).toMatchObject({ table: 'feedback', id: 'a', gone: true });
    expect(host.textContent).toMatch(/Deleted\..*Waiting on us \(1\)/);
    const none = { from: () => ({ delete: () => ({ eq: () => ({ select: async () => ({ data: [], error: null }) }) }) }) };
    expect(await deleteNote({ supabase: none, note: NOTES[0] })).toMatchObject({ ok: false });
    expect(await deleteNote({ supabase: none, note: { id: 'x' } })).toMatchObject({ ok: true });
  });
  it('a note from a door is settled in the door’s own table, in its own word', async () => {
    vi.stubGlobal('prompt', () => 'done');
    await show([note('d', 'The page is stuck when I press send', 'reading', { source: 'door' })]);
    await press('Being worked on');
    await press('Fixed');
    expect(calls[0]).toMatchObject({ table: 'door_feedback', patch: { status: 'answered', office_note: 'done' } });
    expect(host.textContent).toContain('Finished (1)');
  });
  it('a note told twice is one, and every status stands somewhere', () => {
    expect(boardNotes([NOTES[0], NOTES[0]])).toHaveLength(1);
    expect(['new', 'reviewed', 'promoted', 'in-progress', 'needs-info', 'fixed', 'declined'].map(whereOf)).toEqual([
      'waiting',
      'waiting',
      'working',
      'working',
      'asked',
      'done',
      'done',
    ]);
  });
});
