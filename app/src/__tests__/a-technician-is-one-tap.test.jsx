// DR-2523: a church technician is given everything the job needs in one tap, and nothing else. Made-up people.
import { describe, it, expect, afterEach, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
vi.mock('../lib/supabase.js', () => ({ default: null, supabase: null, onAuthChange: () => () => {} }));
import { CHURCH_AREAS, CHURCH_JOBS, areaOpensTab, giveJob, jobsOf, planParts } from '../lib/church-areas.js';
import ChooseWhatTheyOpen from '../components/ChooseWhatTheyOpen.jsx';
import { churchSubTabs } from '../lib/church-tabs.jsx';

const tech = CHURCH_JOBS.find((j) => j.key === 'it');
let box, root;
afterEach(() => {
  act(() => root?.unmount());
  box?.remove();
});

describe('a technician is one tap', () => {
  it('opens the tabs of the job and none of the office\u2019s', () => {
    const tabs = churchSubTabs({ signedIn: true, officeRole: 'member', capabilities: tech.areas }).map(([id]) => id);
    for (const id of ['projects', 'videowall', 'devices', 'infra-plan', 'program']) expect(tabs).toContain(id);
    for (const id of ['giving-book', 'observe', 'harvest']) expect(tabs).not.toContain(id);
    expect(areaOpensTab('infra-plan', [])).toBe(false);
    expect(tech.areas.every((k) => CHURCH_AREAS.some((a) => a.key === k))).toBe(true);
  });
  it('IT and AI are two departments, and the office opens both', () => {
    const ai = CHURCH_JOBS.find((j) => j.key === 'ai');
    expect(planParts(false, tech.areas)).toEqual(['it']);
    expect(planParts(false, ai.areas)).toEqual(['ai']);
    expect(planParts(true, [])).toEqual(['it', 'ai']);
    expect(planParts(false, [])).toEqual([]);
    expect(areaOpensTab('devices', ai.areas)).toBe(false);
  });
  it('gives each area, stops at a refusal, and says who holds the job', async () => {
    const give = vi.fn(async () => ({ status: 'granted' }));
    expect(await giveJob(tech, give)).toEqual({ ok: true });
    expect(give.mock.calls.map((c) => c[0])).toEqual(tech.areas);
    expect((await giveJob(tech, async () => ({ skipped: 'no' }))).ok).toBe(false);
    const all = tech.areas.map((capability) => ({ userId: 'u', capability }));
    expect(jobsOf(all, 'u')).toEqual([tech]);
    expect(jobsOf(all.slice(1), 'u')).toEqual([]);
  });
  it('the owner presses it under Rights, and a member is not shown it', async () => {
    const onRight = vi.fn(async () => ({}));
    box = document.body.appendChild(document.createElement('div'));
    root = createRoot(box);
    const show = (myRole) =>
      act(async () =>
        root.render(<ChooseWhatTheyOpen m={{ userId: 'u', role: 'member' }} name="Cal" grants={[]} myRole={myRole} onRole={vi.fn()} onRight={onRight} />)
      );
    await show('member');
    expect(box.textContent).toBe('');
    await show('owner');
    await act(async () => [...box.querySelectorAll('button')].find((b) => /Put Cal in the IT department/.test(b.textContent)).click());
    expect(onRight.mock.calls).toEqual(tech.areas.map((k) => ['u', k, true]));
  });
});
