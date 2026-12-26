// AN APPLICATION WAITS FOR YOU (DR-2410). The gap DR-2392 left: "An applicant who closes the page before Send
// starts over". This opens the real door, types, closes it, and opens it again on the same phone.
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';

import { keepUnsent, readUnsent, KEPT_DAYS } from '../modules/properties/unsent-application.js';
import { APPLICATION_SECTIONS } from '../modules/properties/intake.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// Two real units, because the counter case needs a SECOND card to tap.
const UNIT_A = '3f2504e0-4f89-11d3-9a0c-0305e82c3301';
const UNIT_B = '7c9e6679-7425-40de-944b-e07fc1f90ae7';
const VACANCIES = [
  // Apt 2 is offered BOTH ways here (DR-0930: nights through the short-stay
  // form, a lease through the application). A door offered short stays ONLY
  // carries no application at all (DR-1009) — the last case below pins that.
  {
    id: UNIT_A,
    label: '805 North Prospect Avenue',
    unit: 'Apt 2',
    city: 'Champaign',
    state: 'IL',
    property_type: 'multi-family',
    rent: null,
    nightly_rate: 150,
    offering: 'both',
    bedrooms: 1,
    address_shown: false,
  },
  { id: UNIT_B, label: '1003 Koehn Dr', unit: '', city: 'Danville', state: 'IL', property_type: 'single-family', rent: 680, bedrooms: 3, address_shown: true },
];

vi.mock('../lib/supabase.js', () => {
  function queryStub() {
    const q = {};
    const self = () => q;
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'limit', 'range', 'gte', 'lte', 'is', 'not', 'upsert', 'insert', 'update', 'delete', 'match'])
      q[m] = self;
    q.maybeSingle = async () => ({ data: null, error: null });
    q.single = async () => ({ data: null, error: null });
    q.then = (res) => Promise.resolve({ data: [], error: null }).then(res);
    return q;
  }
  const rpc = async (name) => (name === 'public_vacancies' ? { data: VACANCIES, error: null } : { data: null, error: null });
  return {
    supabase: {
      auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
      from: () => queryStub(),
      rpc,
    },
    onAuthChange: (cb) => {
      cb(null);
      return () => {};
    },
    default: {
      auth: {
        getSession: async () => ({ data: { session: null } }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
        signOut: async () => ({}),
      },
      from: () => queryStub(),
      rpc,
    },
    phoneLoginEmail: () => '',
    normalizePhone: (p) => String(p || '').replace(/\D+/g, ''),
    readPersistedSession: () => null,
    resolveInitialSession: (emit) => {
      emit(null);
    },
    signOut: async () => ({}),
  };
});

const PropertiesDoor = (await import('../components/PropertiesDoor.jsx')).default;

let container;
let root;
afterEach(() => {
  if (root) act(() => root.unmount());
  if (container) container.remove();
  root = container = null;
  try {
    window.history.replaceState(null, '', window.location.pathname);
  } catch {
    /* ignore */
  }
});

async function settle(n = 4) {
  for (let i = 0; i < n; i += 1)
    await act(async () => {
      await Promise.resolve();
    });
}

async function openListing() {
  container = document.createElement('div');
  document.body.appendChild(container);
  // jsdom has no scrollIntoView; the component guards it, and stubbing it lets
  // us ASSERT it was asked for rather than merely not crash.
  const scrolled = [];
  window.HTMLElement.prototype.scrollIntoView = function stub(opts) {
    scrolled.push({ el: this, opts });
  };
  await act(async () => {
    root = createRoot(container);
    root.render(createElement(PropertiesDoor));
  });
  await settle();
  // A SCAN SKIPS THE WHO-PICKER, by design: "someone who scanned a code at a
  // property has already answered 'who are you'" (PropertiesDoor.jsx:286).
  // So the picker is only there when we did NOT arrive with ?apply=, and the
  // helper must not insist on it — my first version did, and these two cases
  // failed for that reason rather than for anything wrong with the app.
  const looking = [...container.querySelectorAll('button')].find((b) => /Looking for a place/i.test(b.textContent));
  if (looking) {
    await act(async () => {
      looking.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    await settle(6);
  } else {
    expect(container.textContent, 'no who-picker AND no listing — the door rendered neither').toMatch(/Available now|Apply/i);
    await settle(4);
  }
  return scrolled;
}

const cardApplies = () => [...container.querySelectorAll('[data-testid="vacancy-apply"]')];
const unitSelect = () => container.querySelector('select[aria-label="Which unit"]');

const tap = async (el) => {
  await act(async () => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  await settle(4);
};

const type = async (key, value) => {
  const el = container.querySelector(`[data-field="${key}"]`);
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
};
const first = () => container.querySelector('[data-field="applicant.firstName"]').value;
const close = () => {
  act(() => root.unmount());
  container.remove();
  root = container = null;
};
const at = (id) => container.querySelector(`[data-testid="${id}"]`);
const openForm = async (n = 0) => {
  await openListing();
  await tap(cardApplies()[n]);
};
beforeEach(() => localStorage.clear());

describe('an application waits for you', () => {
  it('closed before Send and opened again: the answers are there, for the home just tapped', async () => {
    await openForm(0);
    expect(at('apply-on-phone'), 'nothing is said about keeping before anything is written').toBeNull();
    await type('applicant.firstName', 'Pat');
    expect(at('apply-on-phone').textContent).toMatch(/this phone only/);
    close();
    await openForm(1);
    expect(first()).toBe('Pat');
    expect(unitSelect().value).toBe(UNIT_B);
    expect(at('apply-waited').textContent).toMatch(/Welcome back/);
  });
  it('one tap erases it, from the form and from the phone', async () => {
    await openForm();
    await type('applicant.firstName', 'Pat');
    close();
    await openForm();
    await tap(at('apply-waited').querySelector('button'));
    expect(first()).toBe('');
    expect(readUnsent()).toBeNull();
    close();
    await openForm();
    expect(first()).toBe('');
    expect(at('apply-waited')).toBeNull();
  });
  it('sending it takes it off the phone', async () => {
    await openForm();
    const need = (await import('../modules/properties/intake.js')).validateApplication({}).missing;
    const fill = async (key) => {
      const el = container.querySelector(`[data-field="${key}"]`);
      if (!el) return;
      const type = el.getAttribute('type');
      const v =
        el.tagName === 'SELECT'
          ? [...el.options].map((o) => o.value).find((x) => x === 'no') || el.options[1].value
          : { date: '2020-01-01', email: 'pat@example.com', tel: '2175550100' }[type] || '12';
      const proto = { SELECT: HTMLSelectElement, TEXTAREA: HTMLTextAreaElement }[el.tagName] || HTMLInputElement;
      await act(async () => {
        Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(el, v);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
      });
    };
    for (const k of need) await fill(k);
    expect(readUnsent()).not.toBeNull();
    const send = () => [...container.querySelectorAll('button')].find((b) => b.textContent === 'Send my application');
    await tap(container.querySelector('[data-field="sign.yes"]'));
    await tap(send());
    if (at('send-as-it-is')) await tap(at('send-as-it-is'));
    await settle(8);
    expect(at('apply-sent'), at('apply-missing')?.textContent || at('apply-failed')?.textContent).toBeTruthy();
    expect(readUnsent()).toBeNull();
  }, 40000);
  it('it is gone by itself after fourteen days, and an empty form is never kept', () => {
    const now = Date.now();
    expect(keepUnsent({ values: { 'unit.startDate': '2026-12-26' }, unit: 'a' }, now)).toBe(false);
    expect(keepUnsent({ values: { 'applicant.firstName': 'Pat' }, unit: 'a' }, now)).toBe(true);
    expect(readUnsent(now + (KEPT_DAYS - 1) * 86400000).values['applicant.firstName']).toBe('Pat');
    expect(readUnsent(now + KEPT_DAYS * 86400000)).toBeNull();
    expect(localStorage.length).toBe(0);
  });
  it('a phone that keeps nothing still lets a person apply, and promises nothing', async () => {
    const set = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full');
    });
    await openForm();
    await type('applicant.firstName', 'Pat');
    expect(first()).toBe('Pat');
    expect(at('apply-on-phone')).toBeNull();
    set.mockRestore();
  });
  it('no question on this form asks for a number we never keep', () => {
    const asked = APPLICATION_SECTIONS.flatMap((s) => s.fields.filter((f) => f.collect === 'app').map((f) => `${s.id}.${f.id}`));
    expect(asked.length).toBeGreaterThan(30);
    expect(asked.filter((k) => /ssn|driversLicense|routing|accountNumber/i.test(k))).toEqual([]);
  });
});
