// DR-2518 (0447): an owner reads every name, cell and email somebody has had. Made-up people.
import { describe, it, expect, afterEach, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
vi.mock('../lib/supabase.js', () => ({ supabase: null }));
import PersonHistory, { loadHistory } from '../modules/properties/PersonHistory.jsx';

let box, root;
afterEach(() => {
  act(() => root?.unmount());
  box?.remove();
});
const ROWS = [
  { id: '2', at: '2026-12-29T18:00:00Z', by_role: 'landlord', by_name: 'June Park', changes: { cell: { was: '5550100440', now: '5550100441' } } },
  { id: '1', at: '2026-12-24T18:00:00Z', by_role: 'record', by_name: null, changes: { cell: { was: null, now: '5550100440' } } },
];

describe('everybody is kept from first to latest', () => {
  it('shows the first and the latest, and who changed it, with nothing to press', async () => {
    const load = vi.fn(async () => ({ ok: true, changes: ROWS }));
    box = document.body.appendChild(document.createElement('div'));
    root = createRoot(box);
    await act(async () => root.render(<PersonHistory record="bus_drivers" ids={['d1']} instanceId="s1" load={load} />));
    const list = box.querySelector('[data-testid="first-to-latest"]');
    await act(async () => {
      list.open = true;
      list.dispatchEvent(new Event('toggle'));
    });
    expect(load).toHaveBeenCalledWith('bus_drivers', ['d1'], 's1');
    expect(list.textContent).toMatch(/Latest: 5550100441.*June Park.*First: 5550100440.*already on file/);
    expect(list.querySelector('button')).toBeNull();
  });
  it('asks the database for that person alone, and a failure is said, never an empty list', async () => {
    const rpc = vi.fn(async () => ({ data: ROWS, error: null }));
    expect(await loadHistory('bus_drivers', ['d1'], null, { rpc })).toEqual({ ok: true, changes: ROWS });
    expect(rpc).toHaveBeenCalledWith('first_to_latest', { p_record: 'bus_drivers', p_subjects: ['d1'], p_instance: null });
    expect(await loadHistory('bus_drivers', ['d1'], null, { rpc: async () => ({ data: null, error: { message: 'no' } }) })).toEqual({ ok: false });
    expect(await loadHistory('bus_drivers', ['d1'], null, null)).toEqual({ ok: false });
  });
});
