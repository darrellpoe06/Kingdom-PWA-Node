// DR-2298. Darrell, 2026-12-24: "sometimes crews have to go without any information... we don't want to stop ourselves
// from being able to work without certain data points, but... have the place for all of the data points." Made-up facts.
import { describe, it, expect, vi, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { FACTS, unknownFacts } from '../modules/properties/job-crew.js';
import JobFacts, { JobFactsRead } from '../modules/properties/JobFacts.jsx';
import JobCrew from '../modules/properties/JobCrew.jsx';
import JobLook from '../modules/properties/JobLook.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const KEY = 'a'.repeat(64);
let root, host;
const show = async (el) => {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  await act(async () => root.render(el));
  for (let i = 0; i < 3; i += 1) await act(async () => new Promise((r) => setTimeout(r, 0)));
};
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  document.body.innerHTML = '';
  root = null;
});
const press = (el) => act(async () => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));
const button = (w) => [...host.querySelectorAll('button')].find((b) => b.textContent.includes(w));
const at = (id) => host.querySelector(`[data-testid="${id}"]`);
const labelled = (w) => [...host.querySelectorAll('label')].find((l) => l.textContent.includes(w)).querySelector('input,select,textarea');
const type = (el, v) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, v);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });

const JOB = { id: 'j1', title: 'Leak under the sink' };
const page = (over) => ({
  openJobLook: async () => ({
    ok: true,
    data: {
      name: 'Coby',
      part: 'lead',
      answer: null,
      job: { title: JOB.title, created_at: '2026-12-24T12:00:00Z' },
      place: { address: '1 Sample St' },
      pictures: [],
      history: null,
      facts: {},
      ...over,
    },
  }),
});

describe('a job with nothing written down', () => {
  it('says what is not known, and the crew can still be sent', async () => {
    const io = { readJobFacts: async () => ({ ok: true, data: {} }) };
    const add = vi.fn(async () => ({ ok: true, data: {} }));
    await show(
      <>
        <JobFacts request={JOB} io={io} />
        <JobCrew request={JOB} io={{ loadCrew: async () => ({ ok: true, crew: [] }), addToJob: add }} />
      </>
    );
    expect(at('facts-missing').textContent).toContain('where to park');
    expect(at('job-facts').textContent).toContain('You can send them now and find out there.');
    await press(button('Add someone'));
    await type(labelled('Their name'), 'Coby');
    await press(button('Add them'));
    expect(add).toHaveBeenCalledTimes(1);
  });

  it('a read that fails says so and still does not stop the crew', async () => {
    await show(<JobFacts request={JOB} io={{ readJobFacts: async () => ({ ok: false }) }} />);
    expect(host.querySelector('[role="alert"]').textContent).toContain('You can still send the crew');
    expect(at('facts-missing')).toBeNull();
  });

  it('the worker opens the page and is told plainly what we do not know', async () => {
    await show(<JobLook token={KEY} io={page()} />);
    expect(at('facts-missing').textContent).toContain('how to get in');
    expect(button('Send').disabled).toBe(false);
  });
});

describe('what is written down', () => {
  it('saves one fact with the rest left blank, and keeps the typing when a save fails', async () => {
    const save = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, error: 'no signal' })
      .mockResolvedValueOnce({ ok: true, data: { water_off: 'Under the stairs' } });
    await show(<JobFacts request={JOB} io={{ readJobFacts: async () => ({ ok: true, data: {} }), saveJobFacts: save }} />);
    await press(button('Write down what we know'));
    await type(labelled('Where the water shuts off'), 'Under the stairs');
    await press(button('Save'));
    expect(labelled('Where the water shuts off').value).toBe('Under the stairs');
    await press(button('Save'));
    expect(save).toHaveBeenLastCalledWith('j1', { water_off: 'Under the stairs' });
    expect(at('job-facts').textContent).toContain('kept for the next job here');
    expect(at('facts-missing').textContent).not.toContain('where the water shuts off');
  });

  it('someone only asked to look is not told there is a way in to ask about', async () => {
    await show(<JobLook token={KEY} io={page({ part: 'looking', facts: { parking: 'Driveway' } })} />);
    expect(host.textContent).toContain('Where to park: Driveway');
    expect(at('facts-missing').textContent).not.toContain('how to get in');
    expect(unknownFacts({}, { looking: true })).toHaveLength(FACTS.length - 1);
  });

  it('a signed-in worker reads the same list', async () => {
    await show(<JobFactsRead requestId="j1" read={async () => ({ ok: true, data: { bring: 'A ladder' } })} />);
    expect(at('job-facts-read').textContent).toContain('What to bring: A ladder');
  });
});
