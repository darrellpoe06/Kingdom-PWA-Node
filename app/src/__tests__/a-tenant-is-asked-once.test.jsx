// A tenant is asked once, inside their own Messages, whether their phone should ring (DR-2412).
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import RingMyPhone from '../modules/properties/RingMyPhone.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let host;
let root;
let outcome;
const Control = ({ onChange }) => <button data-testid="on" onClick={() => onChange(outcome)} />;
const open = async (s = {}) => {
  if (root) act(() => root.unmount());
  root = createRoot(host);
  const status = async () => ({ supported: true, permission: 'default', subscribed: false, ...s });
  await act(async () => root.render(<RingMyPhone status={status} Control={Control} vapidPublicKey={s.key === undefined ? 'k' : s.key} />));
};
const at = (id) => host.querySelector(`[data-testid="${id}"]`);
const tap = (el) => act(async () => el.click());
beforeEach(() => {
  localStorage.clear();
  outcome = { ok: true };
  host = document.body.appendChild(document.createElement('div'));
});
afterEach(() => {
  act(() => root?.unmount());
  root = null;
  host.remove();
});

describe('a tenant is asked once', () => {
  it('asks in plain words, and a yes says it will ring and is not asked again', async () => {
    await open();
    expect(at('ring-my-phone').textContent).toMatch(/Want this phone to ring when we write to you\?/);
    await tap(at('on'));
    expect(at('ring-on').textContent).toMatch(/will ring/);
    await open();
    expect(host.textContent).toBe('');
  });
  it('a no is kept', async () => {
    await open();
    await tap([...host.querySelectorAll('button')].find((b) => b.textContent === 'No thank you'));
    expect(host.textContent).toBe('');
    await open();
    expect(host.textContent).toBe('');
  });
  it('a yes that did not take is never called done', async () => {
    outcome = { ok: false, reason: 'save-failed' };
    await open();
    await tap(at('on'));
    expect(at('ring-on')).toBeNull();
    expect(at('ring-my-phone')).toBeTruthy();
  });
  it('says nothing where it cannot work or already rings', async () => {
    for (const s of [{ supported: false }, { permission: 'denied' }, { subscribed: true }, { key: '' }]) {
      await open(s);
      expect(host.textContent, JSON.stringify(s)).toBe('');
    }
  });
  it('only a tenant in their own Messages meets it, never a landlord looking at their page', () => {
    const app = readFileSync(join(process.cwd(), 'src/modules/properties/PropertiesApp.jsx'), 'utf8');
    expect(app).toContain('{tenant && me && <RingMyPhone />}');
    expect(app).toMatch(/me=\{preview \? null : me\}/);
  });
});
