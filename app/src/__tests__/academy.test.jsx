// Poe Properties Academy, Phase 1: the preview gate, the addresses, the brief's
// section order and figures, and the wall between the Academy and private records.
import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COURSES, COMPLETE, INDIVIDUAL_VALUE, TOOLS, FAQS } from '../modules/academy/catalog.js';
import { CHAPTERS } from '../modules/academy/chapters.js';
import { parsePath, pathFor, onAcademyPath, PAGES } from '../modules/academy/routes.js';
import { mayPreview, HoldingPage } from '../modules/academy/AcademyGate.jsx';
import AcademyApp from '../modules/academy/AcademyApp.jsx';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const dir = here('../modules/academy/');
const render = (path) => {
  window.history.replaceState(null, '', path);
  return renderToStaticMarkup(<AcademyApp />);
};

describe('who sees the preview', () => {
  it('lets the two stewards in and nobody else', () => {
    expect(mayPreview({ user: { email: 'darrellpoe06@gmail.com' } })).toBe(true);
    expect(mayPreview({ user: { email: 'mrspoe06@gmail.com' } })).toBe(true);
    for (const s of [undefined, null, {}, { user: {} }, { user: { email: 'student@example.com' } }]) expect(mayPreview(s)).toBe(false);
  });
  it('shows a stranger no price, course or dashboard', () => {
    const html = renderToStaticMarkup(<HoldingPage />);
    expect(html).toContain('not open yet');
    expect(html).not.toMatch(/\$\d|COURSE 0|Dashboard/);
  });
});

describe('addresses', () => {
  it('reads /academy and every page under it', () => {
    expect(parsePath('/academy')).toEqual({ page: 'home', id: '' });
    expect(parsePath('/academy/course/investor')).toEqual({ page: 'course', id: 'investor' });
    expect(parsePath('/academy/nope').page).toBe('home');
    for (const p of PAGES) expect(parsePath(pathFor(p)).page).toBe(p);
    expect(onAcademyPath('/academy/')).toBe(true);
    for (const p of ['/', '/properties/app/', '/academy-old', '/poetech-app/']) expect(onAcademyPath(p)).toBe(false);
  });
  it('boots the Academy from main.jsx and ships its own page', () => {
    expect(readFileSync(here('../main.jsx'), 'utf8')).toContain("import('./modules/academy/AcademyGate.jsx')");
    expect(readFileSync(here('../../vite.config.js'), 'utf8')).toContain('./academy/index.html');
    expect(readFileSync(here('../../public/_redirects'), 'utf8')).toMatch(/^\/academy\/\*\s+\/academy\/\s+200$/m);
  });
});

describe('the figures in the brief', () => {
  it('prices five courses and sums them', () => {
    expect(COURSES.map((c) => c.price)).toEqual([197, 97, 397, 497, 197]);
    expect(INDIVIDUAL_VALUE).toBe(1385);
    expect(COMPLETE.price).toBe(997);
  });
  it('covers all 26 chapters once, each with lessons', () => {
    expect(COURSES.flatMap((c) => c.chapters.map((ch) => ch.n))).toEqual(Array.from({ length: 26 }, (_, i) => i + 1));
    for (const ch of CHAPTERS) expect(ch.lessons.length).toBeGreaterThan(0);
  });
  it('lists 13 tools and 9 questions, and every course tool exists', () => {
    expect(TOOLS).toHaveLength(13);
    expect(FAQS).toHaveLength(9);
    for (const c of COURSES) for (const t of c.tools) expect(TOOLS.some((x) => x.id === t)).toBe(true);
  });
});

describe('the pages', () => {
  it('runs the homepage sections in the brief’s order', () => {
    const order = [...render('/academy/').matchAll(/data-section="(\w+)"/g)].map((m) => m[1]);
    expect(order).toEqual(['hero', 'welcome', 'glance', 'path', 'complete', 'tools', 'bookstore', 'free', 'faq', 'closing']);
  });
  it('carries no rental listing or portal wording on the homepage', () => {
    expect(render('/academy/')).not.toMatch(/Looking for a Place|I Live Here|I Do the Work|I Manage Properties|I Own Properties/);
  });
  it('renders a page for each course', () => {
    for (const c of COURSES) {
      const html = render(`/academy/course/${c.id}`);
      expect(html).toContain('Chapter and lesson breakdown');
      expect(html).toContain(c.chapters[0].title.replace(/'/g, '&#x27;'));
    }
  });
  it('labels both dashboards as demonstration data', () => {
    for (const p of ['dashboard', 'admin']) expect(render(`/academy/${p}`)).toContain('DEMONSTRATION DATA');
  });
});

describe('the wall', () => {
  it('touches only academy_ tables and functions, and imports no tenant module', () => {
    const used = [];
    for (const f of readdirSync(dir).filter((n) => /\.jsx?$/.test(n))) {
      const src = readFileSync(dir + f, 'utf8');
      expect(src, f).not.toMatch(/\.storage\.|modules\/properties|\.\.\/properties/);
      for (const m of src.matchAll(/\.(?:from|rpc)\(\s*['"]([\w-]+)/g)) used.push(m[1]);
    }
    expect(used.length).toBeGreaterThan(0);
    for (const name of used) expect(name).toMatch(/^academy_/);
  });
});
