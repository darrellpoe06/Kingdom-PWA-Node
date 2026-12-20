// @vitest-environment jsdom
// The open lesson says whose work it was built from (DR-2096).
import { describe, it, expect } from 'vitest';
import React from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { sourceKey, sourcesOf, sourceLabel } from '../lib/lesson-sources.js';
import LessonSourceCredit from '../components/learn-studio/LessonSourceCredit.jsx';

const L460 = 'll460-understanding-extremist-groups-through-biblical-principles';

describe('the source record, read', () => {
  it('finds a lesson by its number and nothing else by accident', () => {
    expect(sourceKey(L460)).toBe('ll460');
    expect(sourceKey('ll4600')).toBe('');
    expect(sourceKey('sov104-x')).toBe('');
    expect(sourceKey(null)).toBe('');
  });

  it('L460 is USA TODAY\u2019s interview, by the link he sent', () => {
    expect(sourcesOf(L460)).toEqual([
      { link: 'https://youtu.be/Sg2nHNO6Eu0', title: 'A man embedded with Patriot Front for years reveals how they operate | The Excerpt', maker: 'USA TODAY' },
    ]);
  });

  it('his own words, a lesson off the record and a link that is not https all give nothing', () => {
    const rec = { ll1: { kind: 'own', sources: [] }, ll2: { kind: 'sent-in', sources: [{ link: 'javascript:alert(1)', title: 'x' }] } };
    expect(sourcesOf('ll1-a', rec)).toEqual([]);
    expect(sourcesOf('ll2-a', rec)).toEqual([]);
    expect(sourcesOf('ll3-a', rec)).toEqual([]);
  });

  it('a source with no public card is named by where it lives, never by a guess', () => {
    expect(sourceLabel({ link: 'https://www.instagram.com/reel/abc' })).toBe('a reel on Instagram');
    expect(sourceLabel({ link: 'https://example.org/x' })).toBe('the source');
    expect(sourceLabel({ link: 'https://youtu.be/x', title: 'T' })).toBe('T');
  });
});

describe('the credit line on the open lesson', () => {
  const mount = (id) => {
    const box = document.createElement('div');
    box.innerHTML = renderToStaticMarkup(<LessonSourceCredit lessonId={id} />);
    return box;
  };

  it('names the title and the maker, links out safely, and is not read aloud', () => {
    const line = mount(L460).querySelector('[data-testid="lesson-source-credit"]');
    expect(line.textContent).toContain('by USA TODAY');
    expect(line.textContent).not.toMatch(/Darrell/);
    expect(line.textContent).not.toMatch(/https?:/);
    expect(line.hasAttribute('data-read-skip')).toBe(true);
    const a = line.querySelector('a');
    expect(a.getAttribute('href')).toBe('https://youtu.be/Sg2nHNO6Eu0');
    expect(a.getAttribute('rel')).toBe('noopener noreferrer');
    expect(a.textContent).toContain('A man embedded with Patriot Front');
  });

  it('a lesson in his own words shows no line at all', () => {
    expect(mount('ll308-only-yahweh-can-judge-me').innerHTML).toBe('');
  });

  it('is mounted in the lesson reader\u2019s door, where every open lesson passes', () => {
    const door = readFileSync(join(process.cwd(), 'src/components/learn-studio/LessonExperienceDoor.jsx'), 'utf8');
    expect(door).toMatch(/<LessonSourceCredit lessonId=\{lesson\.id\} \/>/);
  });
});
