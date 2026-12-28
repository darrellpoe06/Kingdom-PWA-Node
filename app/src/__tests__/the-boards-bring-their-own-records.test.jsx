// @vitest-environment jsdom
// The build's records come with the boards that show them, and a sender's list and its count always agree (DR-2461).
import { describe, it, expect, afterEach } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { useDecisionLedger, decisionLedger } from '../lib/board-records.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const SRC = join(__dirname, '..');
const IMPORTS = /(?:^|[;\n}])\s*(?:import|export)\s*(?:[\w*{][^'"`;()]*?\bfrom\s*)?['"](\.[^'"]+)['"]/g;

function reaches(entry, wanted) {
  const from = new Map([[join(SRC, entry), null]]);
  const queue = [...from.keys()];
  while (queue.length) {
    const file = queue.shift();
    if (file.endsWith(wanted)) {
      const way = [];
      for (let f = file; f; f = from.get(f)) way.push(f.slice(SRC.length + 1));
      return way.join(' < ');
    }
    if (!/\.jsx?$/.test(file) || statSync(file).size > 3e6) continue;
    for (const m of readFileSync(file, 'utf8')
      .replace(/^\s*\/\/.*$/gm, '')
      .matchAll(IMPORTS)) {
      const at = resolve(dirname(file), m[1]);
      if (existsSync(at) && statSync(at).isFile() && !from.has(at)) {
        from.set(at, file);
        queue.push(at);
      }
    }
  }
  return null;
}

describe('the records', () => {
  it.each(['poe-financial-mvp-v28.jsx', 'components/ChurchHome.jsx', 'modules/properties/PropertiesApp.jsx'])('are not in the first screen of %s', (entry) => {
    expect(reaches(entry, 'build-manifests.js')).toBe(null);
  });
  it.each(['BuildBoard', 'PerpetualReport', 'AriReview', 'GovernanceQueue', 'OperationsIntelligence', 'Discussions', 'ReviewsPeek'])(
    'come with %s',
    (board) => {
      expect(reaches(`components/${board}.jsx`, 'build-manifests.js')).toMatch(/^lib\/build-manifests\.js/);
      expect(readFileSync(join(SRC, 'components/BoardsLazy.jsx'), 'utf8')).toContain(`import('./${board}.jsx')`);
    }
  );
});

describe('a screen that reads the ledger', () => {
  let root;
  afterEach(async () => {
    await act(async () => root.unmount());
    delete globalThis.__DR_LEDGER__;
  });
  it('shows at once without it, and again when it has come', async () => {
    const Shows = () => createElement('p', null, `${useDecisionLedger().items.length} decisions`);
    const box = document.createElement('div');
    root = createRoot(box);
    act(() => root.render(createElement(Shows)));
    expect(box.textContent).toBe('0 decisions');
    globalThis.__DR_LEDGER__ = { ok: true, items: [{ id: 'DR-0001' }] };
    await act(async () => new Promise((go) => setTimeout(go, 50)));
    expect(box.textContent).toBe('1 decisions');
    expect(decisionLedger().items).toHaveLength(1);
  });
});
