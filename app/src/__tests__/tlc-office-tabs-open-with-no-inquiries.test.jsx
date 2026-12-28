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
        root.render(createElement(Practice, { inquiries: [], contractors: [], addInquiry: noop, updateInquiry: noop, deleteInquiry: noop, addLead: noop, updateLead: noop, deleteLead: noop, isStaff: true, section }));
      });
      expect(el.textContent.length).toBeGreaterThan(50);
      await act(async () => root.unmount());
      el.remove();
    });
  }
});
