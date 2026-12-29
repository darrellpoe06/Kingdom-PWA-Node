// DR-2520: a finished church project shows the day it was finished, and only a changed day is sent.
import { describe, it, expect, afterEach, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
vi.mock('../lib/supabase.js', () => ({ default: null, supabase: null }));
import { useChurchBoard } from '../lib/use-church-projects.js';
import { makeProject } from '../lib/church-projects.js';

let box, root, board;
afterEach(() => {
  act(() => root?.unmount());
  box?.remove();
});
const WALL = { id: 'wall', title: 'Wall', areaId: 'worship-av', stage: 'done', owner: 'A/V', doneOn: '2026-07-03', notes: '' };

describe('a finished project has its day', () => {
  it('keeps the day it is given', () => {
    expect(makeProject(WALL).doneOn).toBe('2026-07-03');
    expect(makeProject({ title: 'x' }).doneOn).toBeNull();
  });
  it('sends the day only when it was changed', async () => {
    const change = vi.fn(async () => ({ data: [{ key: 'wall' }] }));
    const io = { board: async () => ({ data: { instance: 'i', member: true, can_edit: true, projects: [WALL] } }), change };
    const Show = () => {
      board = useChurchBoard(io);
      return null;
    };
    box = document.body.appendChild(document.createElement('div'));
    root = createRoot(box);
    await act(async () => root.render(<Show />));
    await act(async () => board.edit('wall', { ...WALL, notes: 'new' }));
    expect(change.mock.calls[0][2]).not.toHaveProperty('done_on');
    await act(async () => board.edit('wall', { ...WALL, doneOn: '2026-07-05' }));
    expect(change.mock.calls[1][2].done_on).toBe('2026-07-05');
  });
});
