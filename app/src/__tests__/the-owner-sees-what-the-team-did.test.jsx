// DR-2265. Darrell 2026-12-22, of the manager: "we're able to see what she's
// doing, and she's not able to see what we're doing." Everyone here is made up.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { teamActivity } from '../modules/properties/team-activity.js';
import { loadTeamActivity } from '../modules/properties/team-activity-cloud.js';
import TeamActivity from '../modules/properties/TeamActivity.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const invites = [
  { claimed_by: 'm', role_label: 'manager', display_name: 'Sample Manager' },
  { claimed_by: 'm', role_label: 'field_worker', display_name: '' },
  { claimed_by: 'w', role_label: 'field_worker', display_name: 'Sample Worker' },
  { claimed_by: 't', role_label: 'tenant', display_name: 'Sample Tenant' },
  { claimed_by: null, role_label: 'manager', display_name: 'Never signed in' },
];
const requests = [{ id: 'j', title: 'Sink leaks' }];
const e = (id, by_user, at, event, to_value, subject = 'work') => ({
  id,
  by_user,
  at,
  event,
  to_value,
  subject,
  subject_id: subject === 'work' ? 'j' : 'r',
  detail: {},
});
const events = [
  e(1, 'm', '2026-12-20T10:00:00Z', 'assigned', 'Sample Worker'),
  e(2, 'w', '2026-12-21T10:00:00Z', 'status', 'resolved'),
  e(3, 'm', '2026-12-22T10:00:00Z', 'status', 'confirmed', 'rent'),
  e(4, 'owner', '2026-12-23T10:00:00Z', 'status', 'cancelled'),
  e(5, 't', '2026-12-23T11:00:00Z', 'filed', 'submitted'),
];

let root, host;
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  host?.remove();
  root = host = null;
});

describe('what the team did', () => {
  it('PROVEN TO CATCH: the manager and workers, in words, and never the family or a tenant', () => {
    const people = teamActivity({ events, invites, requests });
    expect(people.map((p) => [p.name, p.role])).toEqual([
      ['Sample Manager', 'Manager'],
      ['Sample Worker', '1099 worker'],
    ]);
    expect(people[0].lines.map((l) => l.said)).toEqual(['confirmed a rent payment', 'sent Sample Worker: Sink leaks']);
    expect(people[1].lines[0].said).toBe('marked fixed: Sink leaks');
  });

  it('is offered to the owner alone', () => {
    const src = readFileSync(join(process.cwd(), 'src/modules/properties/PropertiesApp.jsx'), 'utf8');
    expect(src).toMatch(/\{role === 'owner' && !preview && <TeamActivity invites=\{invites\} \/>\}/);
  });

  it('a failed read says so and is not an empty list', async () => {
    const refused = {
      from: () => ({ select: () => ({ not: () => ({ order: () => ({ limit: async () => ({ error: { message: 'no' } }) }) }), then: (f) => f({ data: [] }) }) }),
    };
    expect((await loadTeamActivity(refused)).ok).toBe(false);
    host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
    await act(async () => root.render(<TeamActivity invites={invites} io={{ loadTeamActivity: async () => ({ ok: false }) }} />));
    await act(async () => host.querySelector('button').dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(host.querySelector('[role="alert"]')).toBeTruthy();
    expect(host.textContent).not.toMatch(/Nobody you invited/);
  });
});
