// DR-2295. Darrell, 2026-12-24: "use this application to see who the problem
// is", manager or tenant, and "we deal in respect". Made-up people.
import { describe, it, expect, vi, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { howLong, howWeTalk, wordsToLookAt } from '../modules/properties/respect.js';
import HowWeTalk, { MarkMessage, ReadItOnceMore } from '../modules/properties/HowWeTalk.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root, host;
const show = async (el) => {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  await act(async () => root.render(el));
};
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  document.body.innerHTML = '';
  root = null;
});
const press = (el) => act(async () => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));
const button = (w) => [...host.querySelectorAll('button')].find((b) => b.textContent.includes(w));

const msg = (id, who, role, at, body) => ({ id, tenancy_id: 't', sender_user_id: who, from_role: role, sent_at: `2026-12-24T${at}:00Z`, body });
const DATA = {
  messages: [
    msg('1', 'ten', 'tenant', '10:00', 'The heat is out'),
    msg('2', 'man', 'manager', '15:00', 'You people never listen'),
    msg('3', 'ten', 'tenant', '15:05', 'Shut up, you are a liar'),
    msg('4', 'own', 'landlord', '15:35', 'We are taking care of it.'),
  ],
  marks: [{ message_id: '2', by_user: 'ten', why: 'She talks down to us' }],
  tenancies: [{ id: 't', tenant_user_id: 'ten', tenant_name: 'Ann Tenant' }],
};
const INVITES = [{ claimed_by: 'man', display_name: 'Mae Manager', role_label: 'manager' }];

describe('both sides, by the same measure', () => {
  it('names who was marked first, with what came before, and how long a tenant waited', () => {
    const p = howWeTalk({ ...DATA, invites: INVITES });
    expect(p.map((x) => x.name)).toEqual(['Mae Manager', 'Ann Tenant', 'Family']);
    expect(p[0]).toMatchObject({ marked: 1, sent: 1, answers: 5 * 3600000 });
    expect(p[0].looks[0].before).toEqual({ body: 'The heat is out', who: 'Ann Tenant' });
    expect(p[1].looks[0].words).toEqual(expect.arrayContaining(['Shut up']));
    expect(p[2].answers).toBe(30 * 60000);
    expect(howLong(5 * 3600000)).toBe('about 5 hours');
  });
  it('an ordinary message about trash, a slow drain or a dead battery is not a problem', () => {
    for (const s of [
      'The trash was not picked up',
      'You are right, the drain is slow',
      'The battery is dead, it will kill the lock',
      'You got it, thank you',
      'Assistant manager here',
    ])
      expect(wordsToLookAt(s), s).toEqual([]);
    for (const s of ['you are so lazy', "You're a liar", 'I will hurt you', 'that is stupid']) expect(wordsToLookAt(s).length, s).toBe(1);
  });
  it('the owner reads the words themselves and is told what is not in it', async () => {
    await show(<HowWeTalk invites={INVITES} io={{ loadHowWeTalk: async () => ({ ok: true, ...DATA }) }} />);
    await press(button('Show how we talk'));
    expect(host.textContent).toContain('Mae Manager, Manager');
    expect(host.textContent).toContain('Marked as not respectful: She talks down to us');
    expect(host.textContent).not.toMatch(/Ann Tenant marked/);
    expect(host.textContent).toContain('Texts and calls outside the app are not in it');
  });
});

describe('on the thread', () => {
  it('somebody else’s message can be marked and taken back; their own cannot', async () => {
    const mark = vi.fn(async () => ({ ok: true }));
    const onMarked = vi.fn();
    await show(<MarkMessage message={{ id: '2' }} mark={mark} onMarked={onMarked} />);
    await press(button('This was not respectful'));
    await press(button('Tell the owners'));
    expect(mark).toHaveBeenCalledWith('2', '', false);
    expect(onMarked).toHaveBeenCalledWith('2', true);
    await act(async () => root.render(<MarkMessage message={{ id: '2' }} mine mark={mark} />));
    expect(host.textContent).toBe('');
  });
  it('whoever is writing is asked to read it once more, and is not stopped', async () => {
    await show(<ReadItOnceMore body="this is stupid" />);
    expect(host.textContent).toMatch(/We deal in respect.*“stupid”/);
    await act(async () => root.render(<ReadItOnceMore body="We are on our way" />));
    expect(host.textContent).toBe('');
  });
});
