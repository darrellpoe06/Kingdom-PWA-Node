// Who was sent an invite and where it stands; who the team is, with a name, a job and a face (DR-2454).
// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { inviteStanding, toDriverShape, toRideRequestShape, whatToExpect } from '../lib/bus-ministry.js';
import BusRoster from '../components/BusRoster.jsx';
import BusTeam, { YourDriver } from '../components/BusTeam.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const MADE = '2026-12-27T19:40:00Z';
const SENT = '2026-12-27T19:45:00Z';
const UNTIL = '2027-01-10T19:40:00Z';
const NOW = Date.parse('2026-12-28T00:00:00Z');
const PIC = 'data:image/jpeg;base64,AAAA';
const row = (more) => toDriverShape({ id: 'd1', display_name: 'Deacon Sam Hill', driver_role: 'coordinator', phone: '217-555-0100', ...more }, 'me');
let root;
let box;
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
});
const draw = async (el) => {
  box = document.createElement('div');
  document.body.replaceChildren(box);
  root = createRoot(box);
  await act(async () => root.render(el));
};
const tap = async (t) => {
  const b = [...box.querySelectorAll('button, a')].find((x) => x.textContent.trim().startsWith(t));
  expect(b, `a button: ${t}`).toBeTruthy();
  b.addEventListener('click', (e) => e.preventDefault());
  await act(async () => b.click());
};

describe('where an invite stands', () => {
  const says = (more) => inviteStanding(row(more), NOW);
  it('says each step in order, and never that a text was delivered or read', () => {
    expect(says({})).toMatchObject({ key: 'none' });
    expect(says({ invite_made_at: MADE, invite_until: UNTIL }).words).toBe('Invite made Dec 27, 1:40 PM. Not sent from here yet, and not used yet.');
    const sent = says({ invite_made_at: MADE, invite_until: UNTIL, invite_sent_at: SENT, invite_sent_by: 'text' });
    expect(sent.words).toBe('Invite opened as a text Dec 27, 1:45 PM. Waiting for them to sign in.');
    expect(sent.words).not.toMatch(/delivered|read|received/);
    expect(says({ invite_made_at: MADE, invite_until: MADE })).toMatchObject({ key: 'ended' });
    expect(says({ user_id: 'u1', connected_at: SENT }).words).toBe('Their phone is connected, since Dec 27, 1:45 PM.');
  });
  it('writes down how it was handed over, once it was', async () => {
    const handed = vi.fn();
    await draw(<BusRoster drivers={[row({})]} canEdit office reportSkip={() => {}} invite={async () => ({ token: 'a1'.repeat(32) })} handed={handed} />);
    expect(box.querySelector('[data-testid="still-waiting"]').textContent).toContain('Deacon Sam Hill');
    await tap('Invite them');
    expect(handed).not.toHaveBeenCalled();
    await tap('Text it');
    expect(handed).toHaveBeenCalledWith('d1', 'text');
  });
  it('a second invite is asked for by name, and says the last one stops', async () => {
    await draw(<BusRoster drivers={[row({ invite_made_at: MADE, invite_until: UNTIL })]} canEdit office reportSkip={() => {}} />);
    expect(box.textContent).toContain('Make a new invite');
    expect(box.textContent).toContain('the last one stops working');
  });
});

describe('the team a rider sees', () => {
  const team = [
    { id: 'd1', name: 'Deacon Sam Hill', job: 'coordinator', picture: null },
    { id: 'd2', name: 'Brother Lee Park', job: 'driver', picture: PIC },
  ];
  it('is a name with its title, a job, what the job does, and a face', async () => {
    await draw(<BusTeam team={team} />);
    expect(box.textContent).toContain('Deacon Sam Hill · Coordinator');
    expect(box.textContent).toContain('answers every ride request');
    expect(box.querySelector('img').getAttribute('src')).toBe(PIC);
  });
  it('the driver coming is shown by face with what to expect', async () => {
    const ride = toRideRequestShape({ id: 'r1', status: 'scheduled', assigned_driver_id: 'd2', assigned_driver_name: 'Brother Lee Park' }, 'me');
    await draw(<YourDriver ride={ride} team={team} />);
    expect(box.querySelector('img').getAttribute('src')).toBe(PIC);
    expect(box.textContent).toBe('Your ride is set. Brother Lee Park is driving, and has your phone number.');
  });
  it('promises nothing that is not decided', () => {
    expect(whatToExpect('scheduled', undefined)).toContain('will show here');
    expect(whatToExpect('new')).toContain('Someone will answer it here');
    expect(whatToExpect('completed', 'x')).toBe('');
  });
});
