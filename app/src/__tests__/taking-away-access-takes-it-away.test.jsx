// =============================================================================
// TAKING AWAY ACCESS TAKES IT AWAY, AND THE CHECK MARKS CAN CHANGE (DR-2222)
// =============================================================================
// Darrell 2026-12-22: "she's not able to see what we're doing... unless we say
// she can see. And we also have check marks on those". The database half is
// proven on a real PostgreSQL (0357-taking-away-access-smoke.sql).
// =============================================================================
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, it, expect, vi, afterEach } from 'vitest';
import PeopleTab from '../modules/properties/PeopleTab.jsx';
import { peopleOnDoor } from '../modules/properties/people.js';
import { giveAccessBack, setPropertyRole } from '../modules/properties/people-cloud.js';
import { revokeInvite } from '../modules/properties/cloud.js';
import { buildTenancyNote, buildHistory } from '../modules/properties/model.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const door = { id: 't1', instance_id: 'i1', rental_ref: 'D1' };
const invite = (over) => ({
  id: 'inv1',
  instance_id: 'i1',
  tenancy_id: 't1',
  email: 'manager@example.com',
  role_label: 'manager',
  display_name: 'Sample Manager',
  capabilities: ['request.manage', 'rentroll.view'],
  claimed_at: '2026-12-01T00:00:00Z',
  ...over,
});

let root, host;
const show = async (props) => {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  await act(async () => root.render(<PeopleTab door={door} place={door} onInvite={() => {}} {...props} />));
};
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  if (host) host.remove();
  root = host = null;
});
const button = (words) => [...host.querySelectorAll('button')].find((b) => b.textContent.includes(words));
const press = (el) => act(async () => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));

/** A database that changes `rows` rows, and remembers what it was asked. */
const cloud = (rows) => {
  const asked = [];
  return {
    asked,
    rpc: async (fn, args) => (asked.push({ fn, args }), { data: rows, error: null }),
    from: () => ({
      update: (patch) => ({
        in: (_, ids) => ({ select: async () => (asked.push({ patch, ids }), { data: ids.slice(0, rows).map((id) => ({ id })), error: null }) }),
      }),
    }),
  };
};

describe('the owner', () => {
  it('changes one person’s check marks after the invitation, and saves exactly what is checked', async () => {
    const onCapabilities = vi.fn(async () => ({ ok: true }));
    await show({ invites: [invite()], onCapabilities, onRevoke: () => {} });
    await press(button('Change what they may do'));
    const rent = host.querySelector('[data-testid="person-cap-rentroll.view"]');
    expect(rent.checked).toBe(true);
    await press(rent);
    await press(button('Save'));
    expect(onCapabilities.mock.calls[0][1]).toEqual(['request.manage']);
    expect(host.querySelector('[data-testid="person-check-marks"]'), 'it closes once saved').toBeNull();
  });
  it('takes away every invitation that puts a person on the door, not only the first', async () => {
    const onRevoke = vi.fn();
    await show({ invites: [invite(), invite({ id: 'inv2', tenancy_id: null, scope_ref: '*', capabilities: ['message.tenant'] })], onRevoke });
    await press(button('Take away access'));
    expect(onRevoke.mock.calls[0][0].ids).toEqual(['inv1', 'inv2']);
    expect(onRevoke.mock.calls[0][0].capabilities).toContain('message.tenant');
  });
  it('gives access back, because a second invitation to the same person is refused', async () => {
    const onRestore = vi.fn();
    await show({ invites: [invite({ revoked: true })], onRestore });
    await press(button('Give Sample Manager access back'));
    expect(onRestore.mock.calls[0][0].ids).toEqual(['inv1']);
  });
});

describe('everyone else', () => {
  it('is not handed the three buttons', async () => {
    await show({ invites: [invite()] });
    expect(button('Take away access')).toBeUndefined();
    expect(button('Change what they may do')).toBeUndefined();
  });
  it('a write that changed nobody is said as refused, never as done', async () => {
    for (const write of [
      (c) => revokeInvite(['a'], c),
      (c) => giveAccessBack(['a'], c),
      (c) => setPropertyRole(['a'], 'manager', ['request.manage'], '', c),
    ]) {
      expect((await write(cloud(0))).ok).toBe(false);
      expect((await write(cloud(1))).ok).toBe(true);
    }
  });
  it('a check mark outside the role never reaches the database, and none at all is refused', async () => {
    const c = cloud(1);
    await setPropertyRole(['a'], 'field_worker', ['docs.add', 'rent.adjust'], '', c);
    expect(c.asked[0].args).toMatchObject({ p_role: 'field_worker', p_capabilities: ['docs.add'] });
    expect((await setPropertyRole(['a'], 'manager', [], '', c)).reason).toBe('no-capabilities');
  });
});

describe('a note only the family sees', () => {
  it('is marked on the row and in the history; an ordinary note is unchanged', () => {
    expect(buildTenancyNote({ authorRole: 'owner', body: 'x', familyOnly: true }).family_only).toBe(true);
    expect(buildTenancyNote({ authorRole: 'owner', body: 'x' })).not.toHaveProperty('family_only');
    const [e] = buildHistory({ notes: [{ id: 'n', body: 'x', author_role: 'landlord', family_only: true, created_at: '2026-12-01T00:00:00Z' }] });
    expect(e.who).toContain('only the family sees this');
  });
  it('a person removed by one invitation and present by another is not listed as removed', () => {
    const { people, removed } = peopleOnDoor([invite(), invite({ id: 'inv2', revoked: true })], { instanceId: 'i1', tenancyId: 't1', scopeRef: 'D1' });
    expect([people.length, removed.length]).toEqual([1, 0]);
  });
});
