// DR-2613: a second window of the app, or the hourly renewal, does not take a page away from the person running it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

const auth = vi.hoisted(() => ({ tell: null, session: null, answer: null }));
vi.mock('../lib/supabase.js', () => {
  const supabase = { auth: { getSession: async () => ({ data: { session: auth.session } }) } };
  return {
    default: supabase,
    supabase,
    onAuthChange: (f) => {
      auth.tell = f;
      return () => {};
    },
  };
});
vi.mock('../lib/access-requests.js', () => ({ myChurchAccess: () => auth.answer() }));
vi.mock('../lib/kept.js', () => ({ askKept: (_, ask) => ask() }));

const as = (id) => ({ user: { id } });
const can =
  (...capabilities) =>
  async () => ({ ok: true, instanceId: 'i', instanceSlug: 'colg', role: 'member', capabilities });
let root, seen;
beforeEach(() => vi.resetModules());
afterEach(() => act(() => root?.unmount()));
const open = async () => {
  const { useChurchAccess } = await import('../lib/church-access-store.js');
  seen = [];
  const Page = () => {
    seen.push(useChurchAccess().capabilities.join());
    return null;
  };
  root = createRoot(document.createElement('div'));
  await act(async () => root.render(<Page />));
  await act(async () => auth.tell(auth.session));
  await act(async () => {});
};

describe('what the office gave a person stays while the app asks again', () => {
  it('PROVEN-TO-CATCH: the same person heard from again is never shown with nothing', async () => {
    [auth.session, auth.answer] = [as('clifton'), can('write:it')];
    await open();
    expect(seen.at(-1)).toBe('write:it');
    seen.length = 0;
    await act(async () => auth.tell(as('clifton')));
    await act(async () => {});
    expect(seen).not.toContain('');
  });
  it('what the office takes back is gone at the next answer', async () => {
    [auth.session, auth.answer] = [as('clifton'), can('write:it')];
    await open();
    auth.answer = can();
    await act(async () => auth.tell(as('clifton')));
    await act(async () => {});
    expect(seen.at(-1)).toBe('');
  });
  it('somebody else on the same computer, or nobody, starts from nothing at once', async () => {
    [auth.session, auth.answer] = [as('clifton'), can('write:it')];
    await open();
    auth.answer = () => new Promise(() => {});
    auth.session = as('visitor');
    await act(async () => auth.tell(as('visitor')));
    expect(seen.at(-1)).toBe('');
  });
});
