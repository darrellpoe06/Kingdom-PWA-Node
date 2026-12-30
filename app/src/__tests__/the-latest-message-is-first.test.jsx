// @vitest-environment jsdom
// =============================================================================
// The latest message is the first one read, and the box to write in is above it (DR-2376)
// =============================================================================
// Darrell, 2026-12-25: "Who reads text from old to new... makes users have to
// scroll!!!!!" The names and words below are made up.
import { describe, it, expect, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { newestFirst, latestTurnFirst } from '../lib/newest-first.js';
import { ThreadTab } from '../modules/properties/PropertiesApp.jsx';

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root = null;
let box = null;
afterEach(() => {
  if (root) act(() => root.unmount());
  if (box) box.remove();
  root = null;
  box = null;
});

describe('newestFirst', () => {
  it('puts the latest first whatever the date field is called, and leaves the given list alone', () => {
    const rows = [
      { id: 1, sent_at: '2026-01-01T10:00:00Z' },
      { id: 2, sent_at: '2026-01-03T10:00:00Z' },
      { id: 3, sent_at: '2026-01-02T10:00:00Z' },
    ];
    expect(newestFirst(rows).map((r) => r.id)).toEqual([2, 3, 1]);
    expect(rows.map((r) => r.id)).toEqual([1, 2, 3]);
    for (const f of ['created_at', 'createdAt', 'atIso', 'at']) {
      expect(
        newestFirst([
          { id: 1, [f]: '2026-01-01' },
          { id: 2, [f]: '2026-01-02' },
        ])[0].id
      ).toBe(2);
    }
    expect(
      newestFirst([
        { id: 1, at: 5 },
        { id: 2, at: 9 },
      ])[0].id
    ).toBe(2);
  });
  it('two at the same moment: the later one first; no date goes last; nothing is lost', () => {
    const t = '2026-01-01T10:00:00Z';
    expect(newestFirst([{ id: 0 }, { id: 1, at: t }, { id: 2, at: t }]).map((r) => r.id)).toEqual([2, 1, 0]);
    expect(newestFirst(null)).toEqual([]);
  });
  it('a question keeps its answer under it, the latest question first', () => {
    const m = [
      { role: 'user', content: 'q1' },
      { role: 'assistant', content: 'a1' },
      { role: 'user', content: 'q2' },
      { role: 'assistant', content: 'a2' },
    ];
    expect(latestTurnFirst(m).map((x) => x.content)).toEqual(['q2', 'a2', 'q1', 'a1']);
  });
});

describe("a door's Messages", () => {
  it('opens on the latest message, with the box to write in above it', () => {
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
    const messages = [
      { id: 'a', from_role: 'tenant', sent_at: '2026-01-01T10:00:00Z', body: 'the first words' },
      { id: 'b', from_role: 'landlord', sent_at: '2026-01-05T10:00:00Z', body: 'the latest words' },
    ];
    act(() => root.render(createElement(ThreadTab, { messages, onSend: () => {} })));
    const text = box.textContent;
    expect(text.indexOf('the latest words')).toBeGreaterThan(-1);
    expect(text.indexOf('the latest words')).toBeLessThan(text.indexOf('the first words'));
    const write = box.querySelector('textarea');
    const latest = [...box.querySelectorAll('div')].filter((d) => d.textContent === 'the latest words')[0];
    expect(write.compareDocumentPosition(latest) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

// Every screen, so the next message list cannot be drawn oldest first either.
const files = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.name === '__tests__' ? [] : e.isDirectory() ? files(join(dir, e.name)) : e.name.endsWith('.jsx') ? [join(dir, e.name)] : []
  );
// Not a thread somebody reads: `why` says what it is.
const NOT_A_THREAD = {
  'components/ChurchLearn.jsx': "the old lesson page's tutor, retired by DR-2375",
  'components/Rentals.jsx': 'messages brought in from a file, ticked one by one before they are kept',
};
const OLDEST_FIRST = /(?:^|[\s{(.])(?:messages|convo|comments)(?:\s*\|\|\s*\[\]\))?\.map\(\(\w+(?:, \w+)?\) => \(/;
const oldestFirst = (source) => source.split('\n').filter((l) => OLDEST_FIRST.test(l));

describe('every message list in the three apps', () => {
  it('the check catches a list drawn oldest first, and passes one that is not', () => {
    expect(oldestFirst('        {messages.map((m) => (')).toHaveLength(1);
    expect(oldestFirst('  {t.messages.map((m, i) => (')).toHaveLength(1);
    expect(oldestFirst('  {(tv?.messages || []).map((m) => (')).toHaveLength(1);
    expect(oldestFirst('  {newestFirst(messages).map((m) => (')).toHaveLength(0);
  });
  it('is drawn latest first', () => {
    const found = files(SRC).flatMap((f) => {
      const name = f.slice(SRC.length + 1);
      return NOT_A_THREAD[name] ? [] : oldestFirst(readFileSync(f, 'utf8')).map((l) => `${name}: ${l.trim().slice(0, 90)}`);
    });
    expect(found, 'draw it through newestFirst from lib/newest-first.js').toEqual([]);
  });
  it('no thread is scrolled to its end on opening', () => {
    const found = files(SRC).filter((f) => /scrollTop = \w+\.scrollHeight|endRef\.current\?\.scrollIntoView/.test(readFileSync(f, 'utf8')));
    expect(found).toEqual([]);
  });
});
