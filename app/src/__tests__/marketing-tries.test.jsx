// What we tried, and what came of it (DR-2687).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import MarketingTries from '../components/MarketingTries.jsx';
import { newLead } from '../lib/crm-engine.js';
import { toCrmLeadRow } from '../lib/crm-sync.js';
import { cameOf, faultsOf, fromTryRow, resultWords, tally, toTryRow } from '../lib/marketing-tries.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const TRY = {
  id: 'try-1',
  remoteUuid: 'u1',
  business: 'tlc',
  title: 'A page for couples',
  whoFor: 'Couples by video',
  whatWeDid: 'One page',
  source: 'website',
  startsOn: '2027-01-04',
  endsOn: '2027-02-04',
  reached: 40,
  verdict: 'open',
  learned: '',
};
const lead = (stage, more = {}) =>
  newLead({ pipeline: 'tlc-client-intake', name: 'Made Up', contactValue: 'x@test.local', stage, links: { tryId: 'try-1' }, ...more });

describe('the count is the client list, and nothing else', () => {
  it('counts only the people marked as coming from it, and who said yes', () => {
    const leads = [lead('new'), lead('intake-scheduled'), lead('lost'), lead('new', { links: {} }), lead('new', { seed: true })];
    expect(cameOf(TRY, leads)).toEqual({ came: 3, won: 1 });
    expect(resultWords(TRY, leads)).toBe('Reached 40 people. 3 people came from it, and 1 said yes.');
  });
  it('says so when nobody is marked, and when the reach was never written down', () => {
    expect(resultWords({ ...TRY, reached: null }, [])).toBe(
      'How many it reached was not written down. Nobody on the client list is marked as coming from it yet.'
    );
  });
  it('the mark travels to the list and back, and so does the try', () => {
    expect(toCrmLeadRow(lead('new')).links).toEqual({ tryId: 'try-1' });
    const row = toTryRow(TRY, { tenantId: 'i', userId: 'p' });
    expect(fromTryRow({ ...row, id: 'u1' })).toMatchObject(TRY);
    expect(toTryRow({ ...TRY, reached: '', verdict: 'amazing' })).toMatchObject({ reached: null, verdict: 'open' });
  });
  it('one business does not count another’s, and what did not work is counted beside what did', () => {
    const t = tally([TRY, { ...TRY, id: '2', verdict: 'did-not' }, { ...TRY, id: '3', business: 'realestate', verdict: 'worked' }], 'tlc');
    expect([t.mine.length, t.counts]).toEqual([2, { open: 1, worked: 0, 'did-not': 1, 'cannot-tell': 0 }]);
  });
});

describe('what may not be written', () => {
  it('a promise of a cure, anything about a client, days backwards, or no name', () => {
    expect(faultsOf(TRY)).toEqual([]);
    expect(faultsOf({ ...TRY, whatWeDid: 'We will cure your anxiety' })).toHaveLength(1);
    expect(faultsOf({ ...TRY, learned: 'my client told a friend' })).toHaveLength(1);
    expect(faultsOf({ ...TRY, title: ' ', endsOn: '2027-01-01' })).toHaveLength(2);
  });
});

describe('the page', () => {
  let box, root;
  beforeEach(() => {
    box = document.body.appendChild(document.createElement('div'));
    root = createRoot(box);
  });
  afterEach(() => {
    act(() => root.unmount());
    box.remove();
  });
  const show = (props) => act(async () => root.render(<MarketingTries business="tlc" label="TLC" {...props} />));
  const button = (t) => [...box.querySelectorAll('button')].find((b) => b.textContent.trim() === t);
  const press = (t) => act(async () => button(t).click());
  const type = (label, value) =>
    act(async () => {
      const el = [...box.querySelectorAll('label')].find((l) => l.textContent.startsWith(label)).querySelector('input, textarea, select');
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value);
      el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    });

  it('a try is written down and kept for that business', async () => {
    const io = { upload: vi.fn(async () => ({ uploaded: true, remoteId: 'new' })), updateRow: vi.fn() };
    const onSaved = vi.fn();
    await show({ io, onSaved });
    expect(box.textContent).toContain('Nothing is written down yet');
    await press('Write down a try');
    await press('Save it');
    expect(box.textContent).toContain('Say what you tried.');
    expect(io.upload).not.toHaveBeenCalled();
    await type('What did you try?', 'Wrote to ten schools');
    await press('Save it');
    expect(io.upload.mock.calls[0][0]).toMatchObject({ business: 'tlc', title: 'Wrote to ten schools', verdict: 'open' });
    expect(onSaved.mock.calls[0][0].remoteUuid).toBe('new');
    expect(box.querySelector('[data-testid="try-form"]')).toBeNull();
  });
  it('how it went is said later, on the same record', async () => {
    const io = { upload: vi.fn(), updateRow: vi.fn(async () => ({ updated: true })) };
    await show({ io, tries: [TRY], leads: [lead('intake-scheduled')] });
    expect(box.textContent).toContain('1 person came from it, and 1 said yes.');
    await press('Change it, or say how it went');
    await type('How did it go?', 'did-not');
    await type('What did you learn?', 'Ask the front office first');
    await press('Save it');
    expect(io.updateRow).toHaveBeenCalledWith('u1', expect.objectContaining({ verdict: 'did-not', learned: 'Ask the front office first' }));
    expect(io.updateRow.mock.calls[0][1]).not.toHaveProperty('instance_id');
  });
  it('when it is not saved it says so, and what was written is still there', async () => {
    await show({ io: { upload: async () => ({ skipped: 'insert-error' }) } });
    await press('Write down a try');
    await type('What did you try?', 'A sign');
    await press('Save it');
    expect(box.textContent).toContain('It was not saved.');
    expect(box.querySelector('input').value).toBe('A sign');
  });
});
