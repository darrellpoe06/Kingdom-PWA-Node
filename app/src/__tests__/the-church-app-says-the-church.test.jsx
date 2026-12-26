// @vitest-environment jsdom
// Darrell 2026-12-25: "This should not be saying PoeTech. This should be saying Love Corner...
// We want it to be the church." And: "it starts at eternal algorithms, which would be kind of
// confusing... I got defaults for the reasons I have them."
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { execSync } from 'node:child_process';
import PinGate from '../components/PinGate.jsx';
import AuthModal from '../components/AuthModal.jsx';
import { doorNameHere } from '../lib/app-doors.js';
import { initialChurchView, parseNav } from '../lib/nav-history.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box;
let root;
const show = async (path, el) => {
  window.history.replaceState({}, '', path);
  box = document.createElement('div');
  document.body.append(box);
  root = createRoot(box);
  await act(async () => root.render(el));
  return document.body.textContent;
};
afterEach(() => {
  act(() => root?.unmount());
  box?.remove();
  root = null;
});

describe('a sheet every app shares says the app it is in', () => {
  it.each([
    ['/lovecorner/app/', 'The Love Corner'],
    ['/poetech-app/?lovecorner=1', 'The Love Corner'],
    ['/properties/app/', 'Poe Properties'],
    ['/moore/app/', 'Moore Divahs'],
    ['/tlc/app/', 'TLC Therapy Solutions'],
    ['/poetech-app/', 'PoeTech'],
  ])('%s', async (path, name) => {
    const pin = await show(path, <PinGate mode="enter" title="Welcome back" onSubmit={async () => ({ ok: true })} />);
    expect(doorNameHere()).toBe(name);
    expect(pin).toContain(`${name} · Secure sign-in`);
    act(() => root.unmount());
    box.remove();
    expect(await show(path, <AuthModal open mode="signup" onClose={() => {}} />)).toContain(`${name} · Welcome`);
  });
});

describe('a visit starts on the Learning Zone, not the retired page', () => {
  it('an address left on Eternal Algorithms starts on Learn', () => {
    expect(initialChurchView('?view=church&sub=eternal-algorithms')).toBe('learn');
  });
  it('and Back still returns to it when a button inside the app opened it', () => {
    expect(parseNav('?view=church&sub=eternal-algorithms').churchView).toBe('eternal-algorithms');
  });
});

it('PoeTech is spelled one way where people read it', () => {
  let hits = '';
  try {
    hits = execSync(
      "grep -rnE '\\b(PoTech|Po Tech|Poe Tech)\\b' src public --include=*.js --include=*.jsx --include=*.html --include=*.webmanifest --exclude-dir=__tests__",
      { encoding: 'utf8' }
    );
  } catch {
    /* grep finds nothing: the answer we want */
  }
  expect(hits).toBe('');
});
