// DR-2293, DR-2294. Darrell, 2026-12-24: "thorough understanding of what's going
// on before they get there", "take people out and not allow them to see certain
// things", "those messages are our businesses not tenants", and one lease for a
// family, another for a co-renter. Made-up people.
import { describe, it, expect, vi, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { PARTS, answerLine, crewText, jobUrl, readJobKey } from '../modules/properties/job-crew.js';
import JobCrew from '../modules/properties/JobCrew.jsx';
import JobLook from '../modules/properties/JobLook.jsx';
import TellTheTenant, { LastTold } from '../modules/properties/TellTheTenant.jsx';
import MyWorkOrders from '../modules/properties/MyWorkOrders.jsx';
import DocumentsDesk from '../modules/properties/DocumentsDesk.jsx';
import { DEFAULT_LEASE } from '../modules/properties/lease-template.js';
import { buildDocument } from '../modules/properties/documents.js';
import { canSwitchToByRoom } from '../modules/properties/coliving.js';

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

const JOB = { id: 'j1', title: 'Leak under the sink', tenancy_id: 't1' };

describe('the link', () => {
  it('opens one job, and a mangled one opens nothing', () => {
    expect(readJobKey(new URL(jobUrl(KEY)).search)).toBe(KEY);
    expect(jobUrl('nope')).toBeNull();
    expect(readJobKey('?job=abc')).toBeNull();
    expect(crewText({ name: 'Coby Sample', part: 'looking', title: JOB.title, token: KEY })).toMatch(
      /Hi Coby.*if you can do it, how much, and when\?.*Leak under the sink.*job=a{64}/s
    );
    expect(answerLine({ can: true, price: '$120', when: 'Friday' })).toBe('Can do it. Price: $120. When: Friday');
  });
});

describe('who is on the job', () => {
  const crew = [
    {
      id: 'c1',
      request_id: 'j1',
      name: 'Coby',
      phone: '2175550100',
      part: 'looking',
      sees_pictures: true,
      sees_history: false,
      can_document: false,
      token: KEY,
      added_at: '2026-12-24T12:00:00Z',
      opened_at: 'x',
      answer: { can: true, price: '$90' },
    },
    { id: 'c2', request_id: 'j1', name: 'Izzy', part: 'helper', token: KEY, added_at: '2026-12-20T12:00:00Z', ended_at: '2026-12-22T12:00:00Z' },
  ];
  const io = () => ({
    loadCrew: vi.fn(async () => ({ ok: true, crew })),
    addToJob: vi.fn(async () => ({ ok: true, data: { token: KEY } })),
    changeCrew: vi.fn(async () => ({ ok: true })),
  });
  it('shows what they answered, changes what they see, gives them the job, and takes them off; whoever left stays in the history', async () => {
    const i = io();
    const assign = vi.fn(async () => {});
    await show(<JobCrew request={JOB} io={i} onAssign={assign} />);
    expect(host.textContent).toContain('Can do it. Price: $90');
    expect(host.textContent).toMatch(/Izzy Extra hands, Dec 20 to Dec 22/);
    expect(host.textContent).toContain('People on this job (1)');
    await press(labelled('What was done at this home before'));
    expect(i.changeCrew).toHaveBeenLastCalledWith('c1', { history: true });
    await press(button('Give them the job'));
    expect(i.changeCrew).toHaveBeenLastCalledWith('c1', { part: 'lead', pictures: true, history: true, document: true });
    expect(assign).toHaveBeenCalled();
    await press(button('Take them off'));
    expect(i.changeCrew).toHaveBeenLastCalledWith('c1', { off: true });
  });
  it('a second pair of hands is added with only what you choose', async () => {
    const i = io();
    await show(<JobCrew request={JOB} io={i} />);
    await press(button('Add someone'));
    await type(labelled('Their name'), 'Mo');
    await type(labelled('What for'), 'helper');
    const boxes = [...at('crew-add').querySelectorAll('input[type=checkbox]')];
    expect(boxes.map((b) => b.checked)).toEqual([true, false, true]);
    await press(boxes[0]);
    await press(button('Add them'));
    expect(i.addToJob).toHaveBeenCalledWith(
      expect.objectContaining({ requestId: 'j1', name: 'Mo', part: 'helper', sees: { pictures: false, history: false, document: true } })
    );
    expect(PARTS.map((p) => p.id)).toEqual(['looking', 'lead', 'helper', 'follow-up']);
  });
});

describe('what the worker sees before going', () => {
  const page = {
    part: 'looking',
    job: { title: JOB.title, detail: 'Water on the floor', priority: 'high', created_at: '2026-12-24T12:00:00Z' },
    place: { address: '1 Oak', city: 'Danville', state: 'IL' },
    pictures: [
      { id: 'p1', picture: true, at: '2026-12-24T12:00:00Z', note: 'here' },
      { id: 'v1', video: true, at: '2026-12-24T12:00:00Z' },
    ],
    history: [{ title: 'Old leak', at: '2025-01-02T12:00:00Z', did: 'New trap', status: 'resolved' }],
  };
  it('the pictures, the video, what was done before, and three answers back', async () => {
    const answerJobLook = vi.fn(async () => ({ ok: true, data: true }));
    const jobLookMedia = vi.fn(async () => ({ ok: true, data: 'data:image/jpeg;base64,AA' }));
    await show(<JobLook token={KEY} io={{ openJobLook: async () => ({ ok: true, data: page }), jobLookMedia, answerJobLook }} />);
    expect(host.querySelectorAll('img')).toHaveLength(1);
    expect(button('Play the video')).toBeTruthy();
    expect(jobLookMedia).toHaveBeenCalledTimes(1); // the video waits to be asked for
    expect(host.textContent).toContain('Old leak. New trap');
    expect(host.textContent).toContain('Please tell us, not the tenant, what it might be');
    await type(labelled('How much'), '$90');
    await press(button('Send'));
    expect(answerJobLook, 'a yes is signed first (DR-2318)').not.toHaveBeenCalled();
    await press(host.querySelector('[data-field="sign.yes"]'));
    await press(button('Send'));
    expect(answerJobLook.mock.calls[0][3]).toMatch(/my electronic signature/);
    expect(answerJobLook.mock.calls[0][1]).toMatchObject({ can: true, price: '$90' });
  });
  it('a link that was turned off says so', async () => {
    await show(<JobLook token={KEY} io={{ openJobLook: async () => ({ ok: true, data: null }) }} />);
    expect(host.textContent).toMatch(/closed, or the link was turned off/);
  });
  it('a worker who is signed in sees the tenant’s pictures on My work orders', async () => {
    await show(
      <MyWorkOrders
        jobs={[{ id: 'j1', title: 'Leak', priority: 'normal', status: 'scheduled' }]}
        loadPictures={async () => ({ ok: true, pictures: [{ id: 'p', image_data: 'data:image/jpeg;base64,AA', note: 'under the sink' }] })}
      />
    );
    expect(at('job-pictures').querySelector('img').alt).toBe('under the sink');
  });
});

describe('what the tenant is told', () => {
  it('one update and a day, sent by us', async () => {
    const tell = vi.fn(async () => ({ ok: true }));
    await show(<TellTheTenant request={JOB} tell={tell} />);
    await press(button('Update the tenant'));
    expect(labelled('What the tenant reads').value).toBe('We are taking care of it.');
    await type(labelled('Expected to be done by'), '2027-01-04');
    await press(button('Send it to the tenant'));
    expect(tell).toHaveBeenCalledWith('j1', 'We are taking care of it.', '2027-01-04');
  });
  it('they read the last update, never a note of ours', async () => {
    await show(
      <LastTold
        request={JOB}
        notes={[
          { request_id: 'j1', for_tenant: true, body: 'Expected by January 4, 2027.' },
          { request_id: 'j1', body: 'Could be the roof' },
        ]}
      />
    );
    expect(at('tenant-update').textContent).toBe('Expected by January 4, 2027.');
  });
  it('the lease promises the updates and keeps our messages ours', () => {
    const t = DEFAULT_LEASE.flatMap((s) => s.clauses).join('\n');
    expect(t).not.toMatch(/every message/);
    expect(t).toMatch(/is their own, and is not part of what Tenant is shown/);
  });
});

describe('one family, or a co-renter', () => {
  const HOME = { id: 'h1', slug: 'h1', address: '1 Oak Street', city: 'Danville', state: 'IL', monthly_rent: 900 };
  it('a room lease opens, names the room and the co-renter, and includes the utilities', async () => {
    await show(
      <DocumentsDesk
        rental={HOME}
        rentals={[HOME]}
        today="2026-12-24"
        watch={async () => null}
        load={async () => ({ ok: true, applications: [] })}
        loadRecord={async () => ({ ok: true, details: {} })}
      />
    );
    await press([...at('documents-desk').children].find((d) => d.textContent.startsWith('Room lease')).querySelector('button'));
    await type(labelled('Which room'), 'The front bedroom');
    await type(labelled('Co-renter'), 'Lee Roomer');
    const t = at('document-page').textContent;
    expect(t).toMatch(/and Lee Roomer \("Tenant"\)/);
    expect(t).toMatch(/The front bedroom, a private bedroom at 1 Oak Street/);
    expect(t).toMatch(/Landlord pays for: all of them/);
    expect(t).toMatch(/begins on December 24, 2026/);
    expect(t).toMatch(/no camera, microphone or sensor inside any room/);
    expect(at('before-a-room-lease').textContent).toMatch(/Zoning/);
  });
  it('the family lease is untouched by it, and switching a home to by-the-room still asks the checklist', () => {
    const t = buildDocument('lease-whole-unit', { door: HOME, tenancy: { tenant_name: 'Ada Sample' }, today: '2026-12-24' }).lines.join('\n');
    expect(t).toMatch(/Landlord pays for: none/);
    expect(t).not.toMatch(/co-renter/i);
    expect(canSwitchToByRoom([]).ok).toBe(false);
  });
});
