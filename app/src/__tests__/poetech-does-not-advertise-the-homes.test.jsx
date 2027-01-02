// PoeTech, signed out, is about PoeTech (DR-2699). Poe Properties advertises the homes, at its own door. And nobody is met by a PIN pad (DR-0958).
import { afterEach, describe, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
vi.mock('../components/PasswordAuth.jsx', () => ({ default: () => <div data-testid="password-auth">Create your profile</div> }));
const { default: PublicFrontDoor } = await import('../components/PublicFrontDoor.jsx');
const read = (f) => readFileSync(join(__dirname, '..', f), 'utf8');

let root;
let box;
const mount = async (props = {}) => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  await act(async () => root.render(<PublicFrontDoor {...props} />));
};
const q = (id) => box.querySelector(`[data-testid="${id}"]`);
afterEach(async () => {
  await act(async () => root?.unmount());
  box?.remove();
  root = null;
});

describe('poetech.us, signed out', () => {
  it('PROVEN TO CATCH: no home, no rent and no Poe Properties on it, and it never asks for them', async () => {
    await mount();
    expect(q('front-door-welcome').textContent).toContain('One app for the whole house.');
    expect(box.textContent).not.toMatch(/Poe Properties|places? available|places to live|\/mo\b|Apply|Book a stay/i);
    expect(read('components/PublicFrontDoor.jsx')).not.toMatch(/modules\/properties|loadPublicVacancies|VacancyCard/);
  });
  it('is the welcome, never the PIN form, and both Sign in buttons open it and come back', async () => {
    await mount();
    for (const id of ['front-door-sign-in-top', 'front-door-sign-in']) {
      expect(q('password-auth')).toBeNull();
      await act(async () => q(id).click());
      expect(q('password-auth')).toBeTruthy();
      await act(async () => q('front-door-back').click());
      expect(q('front-door-welcome')).toBeTruthy();
    }
  });
  it('the church’s own door keeps its own sign-in and nothing of PoeTech’s', async () => {
    await mount({ brand: { name: 'The Love Corner' } });
    expect(q('password-auth')).toBeTruthy();
    expect(q('front-door-welcome')).toBeNull();
  });
  it('the shell still opens on this door, and not on the PIN form', () => {
    const shell = read('poe-financial-mvp-v28.jsx');
    expect(shell).toMatch(/__gate === 'gate' \? <PublicFrontDoor brand=/);
    expect(shell).not.toMatch(/<PasswordAuth\b|import PasswordAuth from/);
  });
});

describe('Poe Properties still advertises every one of them', () => {
  it('its own door reads the homes and shows them with no account, and a shared listing opens there', () => {
    const door = read('components/PropertiesDoor.jsx');
    expect(door).toMatch(/loadPublicVacancies\(/);
    expect(door).toMatch(/advertised-now-shelf/);
    expect(read('modules/properties/apply-link.js')).toMatch(/POE_PROPERTIES\.scope\}l\/|\$\{base\}l\//);
  });
});
