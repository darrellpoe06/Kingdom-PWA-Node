// A default written as { a, b } inside a component's own line is a NEW object at every draw. When an effect waits on it,
// the page reads, draws, and reads again without end. Found 2026-12-26 on the page every applicant sees after Send, and
// on the papers a landlord opens (DR-2410): each of those phones asked the database again and again until it was closed.
import { describe, it, expect, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { vi } from 'vitest';

const calls = vi.hoisted(() => ({ mine: 0, sent: 0 }));
vi.mock('../modules/properties/application-papers.js', async (original) => ({
  ...(await original()),
  myPapers: async () => ((calls.mine += 1), { ok: calls.mine < 50, papers: [] }),
  loadPapers: async () => ((calls.sent += 1), calls.sent < 50 ? { ok: true, papers: [] } : new Promise(() => {})),
}));
const { MyPapers, PapersSent } = await import('../modules/properties/ApplicationPapers.jsx');

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
let host;
const draw = async (el) => {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  await act(async () => root.render(el));
  await act(async () => new Promise((r) => setTimeout(r, 60)));
};
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
});

const walk = (d) =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.name === '__tests__' ? [] : e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.jsx') ? [join(d, e.name)] : []
  );
/** A component whose own line makes a fresh road at every draw. */
export const freshRoads = (src) =>
  [...src.matchAll(/function [A-Z]\w*\(\{([^)]*)\)/g)].filter((m) => /\b(io|ops|api|client|deps) = \{ ?\w/.test(m[1])).map((m) => m[0].slice(0, 80));

describe('a page reads once', () => {
  it('the page after Send asks for my papers once', async () => {
    await draw(<MyPapers applicationId="a" />);
    expect(calls.mine).toBe(1);
  });
  it('the papers inside an application are read once', async () => {
    await draw(<PapersSent applicationId="a" />);
    expect(calls.sent).toBe(1);
  });
  it('no component makes its road at every draw', () => {
    const files = walk(join(process.cwd(), 'src'));
    expect(files.length).toBeGreaterThan(200);
    expect(files.flatMap((f) => freshRoads(readFileSync(f, 'utf8')).map((x) => `${f}: ${x}`))).toEqual([]);
  });
  it('PROVEN TO CATCH: the old line is caught, and one made once is not', () => {
    expect(freshRoads('export function MyPapers({ applicationId, waiting = [], io = { myPapers, sendPapers } }) {')).toHaveLength(1);
    expect(freshRoads('export function MyPapers({ applicationId, io = ROAD }) {')).toHaveLength(0);
  });
});
