// @vitest-environment jsdom
// Your own picture stands where a letter did, once there is one (Darrell 2026-12-27; DR-2429).
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

const H = vi.hoisted(() => ({ me: null, other: null }));
vi.mock('../lib/profiles-sync.js', async (orig) => ({
  ...(await orig()),
  loadMyProfile: async () => H.me,
  loadProfile: async (id) => (id === 'u2' ? H.other : null),
}));
const { PersonPicture } = await import('../components/ProfileCard.jsx');

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let host;
let root;
beforeEach(() => {
  host = document.createElement('div');
  root = createRoot(host);
});
afterEach(() => act(() => root.unmount()));
const draw = async (props) => {
  await act(async () => {
    root.render(<PersonPicture {...props}>D</PersonPicture>);
  });
};

describe('a person’s own picture', () => {
  it('replaces the letter for the one signed in, and for the one who wrote', async () => {
    H.me = { photoThumb: 'data:image/png;base64,ME' };
    H.other = { photoThumb: 'data:image/png;base64,YOU' };
    await draw({ mine: true });
    expect(host.querySelector('img').getAttribute('src')).toContain('ME');
    expect(host.textContent).toBe('');
    await draw({ userId: 'u2' });
    expect(host.querySelector('img').getAttribute('src')).toContain('YOU');
  });
  it('the letter stays for a visitor and for someone with no picture', async () => {
    H.me = { photoThumb: '' };
    await draw({ mine: true });
    expect(host.textContent).toBe('D');
    await draw({});
    expect(host.textContent).toBe('D');
  });
});
