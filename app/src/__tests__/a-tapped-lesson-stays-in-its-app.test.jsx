// @vitest-environment jsdom
// A lesson tapped in The Love Corner opens in The Love Corner (DR-2405)
import { describe, it, expect, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { LEARN_CATALOG } from '../lib/learn-catalog.js';
import { lessonHere, lessonAppHere } from '../lib/lesson-here.js';
import { lessonUrl } from '../lib/lesson-links.js';
import InstituteCourseCards from '../components/institute/InstituteCourseCards.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const O = 'https://poetech.us';
const at = (pathname, search = '') => ({ pathname, search, origin: O });
const courses = LEARN_CATALOG.map((c) => ({ key: c.key || c.meta?.key, meta: c.meta }));
const history = courses.find((c) => c.key === 'history-truth');
afterEach(() => window.history.replaceState(null, '', '/'));

describe('a tap stays in the app it is made in', () => {
  it('Historical Truth, tapped in The Love Corner, opens in The Love Corner', () => {
    expect(lessonHere({ courseKey: history.key, course: history, loc: at('/lovecorner/app/') })).toBe(
      `${O}/lovecorner/app/?view=church&sub=learn&course=history-truth`
    );
    // PROVEN TO CATCH: the link this card used before leaves for PoeTech.
    expect(lessonUrl({ courseKey: history.key, course: history, origin: O })).toContain('/poetech-app/');
  });
  it('every course in the catalog, both ways round', () => {
    expect(courses.length).toBeGreaterThan(40);
    for (const course of courses) {
      const go = (loc) => new URL(lessonHere({ courseKey: course.key, course, loc })).pathname;
      expect(go(at('/lovecorner/app/')), course.key).toBe('/lovecorner/app/');
      expect(go(at('/lovecorner/')), course.key).toBe('/lovecorner/app/');
      expect(go(at('/', '?lovecorner=1')), course.key).toBe('/lovecorner/app/');
      expect(go(at('/poetech-app/', '?view=church')), course.key).toBe('/poetech-app/');
    }
  });
  it('outside both lesson apps the lesson’s own app still answers', () => {
    expect(lessonAppHere(at('/properties/app/'))).toBeNull();
    expect(lessonHere({ courseKey: history.key, course: history, loc: at('/moore/app/') })).toContain('/poetech-app/');
  });
  it('the Institute card he tapped carries the church address on the church’s page', () => {
    window.history.replaceState(null, '', '/lovecorner/app/?view=institute');
    const host = document.body.appendChild(document.createElement('div'));
    const root = createRoot(host);
    act(() => root.render(<InstituteCourseCards items={courses.map((course) => ({ course }))} testid="t" label="Courses" />));
    const paths = new Set([...host.querySelectorAll('a')].map((a) => new URL(a.href).pathname));
    expect([...paths]).toEqual(['/lovecorner/app/']);
    act(() => root.unmount());
    host.remove();
  });
  it('no screen taps through the link that is meant for sending', () => {
    const walk = (d) =>
      readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.jsx') ? [join(d, e.name)] : []));
    const bad = walk(join(process.cwd(), 'src', 'components')).filter((f) => /href=\{lessonUrl\(|const href = lessonUrl\(/.test(readFileSync(f, 'utf8')));
    expect(bad).toEqual([]);
  });
});
