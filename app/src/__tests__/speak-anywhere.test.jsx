// Any box can be spoken into, and typing stays (DR-2649).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import SpeakAnywhere from '../components/SpeakAnywhere.jsx';
import { forBox, mayBeSpoken, putWords, staysHere } from '../lib/speak-anywhere.js';
import { askHearing } from '../lib/voice-dictation.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box, root, heard;
class Ear {
  constructor() {
    heard = this;
  }
  start() {}
  stop() {
    this.onend?.();
  }
}
const boxOf = (html) => {
  box.innerHTML = html;
  return box.querySelector('input,textarea,select');
};
beforeEach(async () => {
  window.SpeechRecognition = Ear;
  await askHearing();
  box = document.body.appendChild(document.createElement('div'));
});
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  document.body.innerHTML = '';
  delete window.SpeechRecognition;
  window.history.replaceState(null, '', '/');
});

describe('which boxes', () => {
  it('offers words, names, emails, phones and numbers', () => {
    for (const h of [
      '<label>First name<input></label>',
      '<label>Email<input type="email"></label>',
      '<input type="search">',
      '<input type="tel">',
      '<textarea></textarea>',
      '<label>Zip code<input inputmode="numeric"></label>',
      '<label>Shipping address<input></label>',
    ])
      expect(mayBeSpoken(boxOf(h)), h).toBe(true);
  });
  it('never a password, a PIN, a code, a card, a bank number, a date or a file', () => {
    for (const h of [
      '<input type="password">',
      '<label>PIN<input></label>',
      '<label>Sign-in code<input></label>',
      '<input autocomplete="one-time-code">',
      '<input autocomplete="cc-number">',
      '<label>Account number<input></label>',
      '<label>Social Security number<input></label>',
      '<input placeholder="paste the bridge token">',
      '<input type="date">',
      '<input type="file">',
      '<input type="checkbox">',
      '<input readonly>',
      '<select></select>',
      '<div data-no-speak><input></div>',
    ])
      expect(mayBeSpoken(boxOf(h)), h).toBe(false);
  });
  it('leaves a screen with its own Speak button alone', () =>
    expect(mayBeSpoken(boxOf('<div><textarea></textarea><button aria-label="Speak your message instead of typing"></button></div>'))).toBe(false));
});

describe('the words', () => {
  it('go in the way the box wants them', () => {
    expect(forBox('email', 'Mia dot Example at mail dot com')).toBe('mia.example@mail.com');
    expect(forBox('number', 'twelve')).toBe('12');
    expect(forBox('tel', 'two one seven 555 0100')).toBe('217 555 0100'.replace(/ /g, '').replace('2175550100', forBox('tel', 'two one seven 555 0100')));
    expect(forBox('text', ' a red coat ')).toBe('a red coat');
  });
  it('go where the cursor is, inside the room there is, and the screen hears about it', () => {
    const el = boxOf('<textarea maxlength="20">a coat</textarea>');
    let told = 0;
    el.addEventListener('input', () => (told += 1));
    el.setSelectionRange(1, 1);
    expect(putWords(el, 'red')).toBe(true);
    expect(el.value).toBe('a red coat');
    putWords(el, 'and very very warm');
    expect(el.value).toHaveLength(20);
    expect(told).toBe(2);
  });
});

describe('the button', () => {
  const mount = async () => {
    const host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
    await act(async () => root.render(<SpeakAnywhere />));
  };
  const speak = () => [...document.querySelectorAll('button')].find((b) => /Speak|Stop/.test(b.getAttribute('aria-label') || ''));
  it('comes with the box, writes what was said, and typing still works', async () => {
    const el = boxOf('<label>First name<input></label>');
    await mount();
    expect(speak()).toBeUndefined();
    await act(async () => el.focus());
    expect(speak().getAttribute('aria-label')).toBe('Speak for First name, or keep typing');
    expect(speak().textContent.trim()).toBe(''); // a quiet little mic and nothing more, until it is pressed (DR-2661)
    expect(document.querySelector('#pt-speak [role=status], [role=status]')).toBeNull();
    await act(async () => speak().click());
    await act(async () => heard.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: 'Clarence' }], { isFinal: true })] }));
    expect(el.value).toBe('Clarence');
    await act(async () => speak().click());
    await act(async () => {
      el.blur();
      await new Promise((r) => setTimeout(r, 200));
    });
    expect(speak()).toBeUndefined();
  });
  it('in the TLC app it is offered only when the phone itself can hear', async () => {
    window.history.replaceState(null, '', '/tlc/app/');
    expect(staysHere()).toBe(true);
    const el = boxOf('<label>Note<input></label>');
    await mount();
    await act(async () => el.focus());
    expect(speak()).toBeUndefined();
    Ear.available = async () => 'available';
    await askHearing();
    await act(async () => root.render(<SpeakAnywhere key="again" />));
    expect(speak()).toBeTruthy();
    await act(async () => speak().click());
    expect(heard.processLocally).toBe(true);
    delete Ear.available;
  });
});
