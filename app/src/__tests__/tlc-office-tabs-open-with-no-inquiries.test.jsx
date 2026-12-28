// @vitest-environment jsdom
// Client Growth and Revenue crashed the TLC app for an office with no inquiries: the Revenue entry is null until
// one exists, and the section lookup read `.id` off it. Found 2026-12-28 while previewing the admin screens.
import React, { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, it, expect } from 'vitest';
import Practice from '../components/Practice.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('the TLC office tabs open on an empty office', () => {
  for (const section of ['growth', 'revenue', 'inquiries']) {
    it(`${section} renders with zero inquiries`, async () => {
      const el = document.createElement('div');
      document.body.appendChild(el);
      const root = createRoot(el);
      const noop = () => {};
      await act(async () => {
        root.render(
          createElement(Practice, {
            inquiries: [],
            contractors: [],
            addInquiry: noop,
            updateInquiry: noop,
            deleteInquiry: noop,
            addLead: noop,
            updateLead: noop,
            deleteLead: noop,
            isStaff: true,
            section,
          })
        );
      });
      expect(el.textContent.length).toBeGreaterThan(50);
      // Revenue with nothing to count says so, and does not open some other screen under its name.
      if (section === 'revenue') {
        expect(el.textContent).toContain('No revenue to show yet');
        expect(el.textContent).not.toContain('Match a Preferred Provider');
      }
      await act(async () => root.unmount());
      el.remove();
    });
  }
});

describe('with one inquiry, Revenue shows the estimate, and Client Growth opens its lead form', () => {
  const noop = () => {};
  const mount = async (section, inquiries) => {
    const el = document.createElement('div');
    document.body.appendChild(el);
    const root = createRoot(el);
    await act(async () => {
      root.render(
        createElement(Practice, {
          inquiries,
          contractors: [],
          addInquiry: noop,
          updateInquiry: noop,
          deleteInquiry: noop,
          addLead: noop,
          updateLead: noop,
          deleteLead: noop,
          isStaff: true,
          section,
        })
      );
    });
    return {
      el,
      done: async () => {
        await act(async () => root.unmount());
        el.remove();
      },
    };
  };
  it('revenue', async () => {
    const { el, done } = await mount('revenue', [{ id: 'i1', firstName: 'A', status: 'new', source: 'church', receivedAt: new Date().toISOString() }]);
    expect(el.textContent).toContain('Pipeline Revenue');
    expect(el.textContent).not.toContain('No revenue to show yet');
    await done();
  });
  it('client growth', async () => {
    const { el, done } = await mount('growth', []);
    const add = Array.from(el.querySelectorAll('button')).find((b) => /Log lead/i.test(b.textContent));
    expect(add).toBeTruthy();
    const before = el.querySelectorAll('input').length;
    await act(async () => {
      add.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(el.querySelectorAll('input').length).toBeGreaterThan(before);
    await done();
  });
});
