// @vitest-environment jsdom
// DR-2275. Darrell, 2026-12-23: "will be able to prove that they actually read it...
// had the opportunity at least to read it, and that we can have that as a record
// every single time they do it?" / "All documents...". Made-up people. The
// database half: infra/supabase/tests/0360-document-reading-smoke.sql.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const H = vi.hoisted(() => ({ opened: [], progress: [], fail: false }));
vi.mock('../lib/supabase.js', () => {
  const client = {
    rpc: async (name, a) => {
      if (H.fail) return { data: null, error: { message: 'offline' } };
      if (name === 'property_document_opened') {
        H.opened.push(a);
        return { data: 'r1', error: null };
      }
      H.progress.push(a);
      return { data: null, error: null };
    },
  };
  return { default: client, supabase: client };
});
import { DocReader } from '../modules/properties/DocReader.jsx';
import { sendToEach } from '../modules/properties/SendToEveryTenant.jsx';
import { atEnd, howLong, proofLines, readingLine } from '../modules/properties/doc-reading.js';
import { textDataUrl } from '../modules/properties/doc-signing.js';

const DOC = { id: 'd1', title: 'House rules', storage_path: textDataUrl(['Rule one', 'Rule two']), uploaded_at: '2026-12-20T18:00:00Z', content_hash: 'abc' };
const read = (x) => ({ document_id: 'd1', reader_role: 'tenant', opened_at: '2026-12-21T18:00:00Z', reached_end_at: null, seconds_open: 0, ...x });

let root;
const show = async (props) => {
  const box = document.createElement('div');
  document.body.appendChild(box);
  root = createRoot(box);
  await act(async () => root.render(createElement(DocReader, props)));
  await act(async () => {
    await vi.waitFor(() => expect(H.opened.length + Number(H.fail)).toBeGreaterThan(0));
    await new Promise((r) => setTimeout(r, 20));
  });
  return box;
};
afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.innerHTML = '';
  Object.assign(H, { opened: [], progress: [], fail: false });
});

const tall = (el, top) => {
  for (const [k, v] of [
    ['scrollHeight', 1000],
    ['clientHeight', 300],
    ['scrollTop', top],
  ])
    Object.defineProperty(el, k, { value: v, configurable: true, writable: true });
};

describe('opening a paper', () => {
  it('is written with the exact version; a short paper is at its end at once', async () => {
    const end = vi.fn();
    await show({ doc: DOC, onEnd: end });
    expect(H.opened[0]).toMatchObject({ p_doc: 'd1' });
    expect(H.opened[0].p_doc_version).toMatch(/^[0-9a-f]{64}$/);
    expect(end).toHaveBeenCalledTimes(1);
  });
  it('a long paper is not at its end until it is scrolled there', async () => {
    const proto = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollHeight');
    Object.defineProperty(Element.prototype, 'scrollHeight', { configurable: true, get: () => 1000 });
    const end = vi.fn();
    const box = await show({ doc: DOC, onEnd: end });
    expect(end).not.toHaveBeenCalled();
    const region = box.querySelector('[role="region"]');
    tall(region, 700);
    await act(async () => region.dispatchEvent(new Event('scroll', { bubbles: true })));
    expect(end).toHaveBeenCalledTimes(1);
    expect(H.progress.at(-1)).toMatchObject({ p_read: 'r1', p_end: true });
    Object.defineProperty(Element.prototype, 'scrollHeight', proto);
  });
  it('when the opening could not be written it says so, and the end does not count', async () => {
    H.fail = true;
    const end = vi.fn();
    const box = await show({ doc: DOC, onEnd: end });
    expect(box.textContent).toMatch(/could not record that you opened this/);
    expect(end).not.toHaveBeenCalled();
  });
  it('a file that cannot be shown is never at its end', async () => {
    const end = vi.fn();
    const box = await show({ doc: { ...DOC, storage_path: 'data:application/msword;base64,AAAA' }, onEnd: end });
    expect(box.textContent).toMatch(/cannot be signed here/);
    expect(end).not.toHaveBeenCalled();
  });
});

describe('what the record says', () => {
  it('not opened, opened, and read to the end are different, and unknown is not "not opened"', () => {
    expect(readingLine(DOC, [])).toBe('Not opened by the tenant yet');
    expect(readingLine(DOC, [], false)).toMatch(/could not be shown/);
    expect(readingLine(DOC, [read()])).toMatch(/once.*Has not reached the end/);
    expect(readingLine(DOC, [read(), read({ reached_end_at: '2026-12-21T18:04:00Z' })])).toMatch(/2 times.*Reached the end/);
    expect(readingLine(DOC, [read({ reader_role: 'landlord' })])).toBe('Not opened by the tenant yet');
  });
  it('the full record lists every opening and signature, and claims no more than it knows', () => {
    const t = proofLines(
      DOC,
      [
        {
          document_id: 'd1',
          signature: 'Ada Sample',
          signer_role: 'tenant',
          signed_at: '2026-12-21T18:05:00Z',
          attestation: 'I read it',
          consent: 'I consent',
          doc_version: 'abc',
        },
      ],
      [read({ seconds_open: 240 }), read()]
    ).join('\n');
    expect(t.match(/by the tenant, open/g)).toHaveLength(2);
    expect(t).toMatch(/open 4 minutes/);
    expect(t).toMatch(/Ada Sample, as tenant/);
    expect(t).toMatch(/cannot show what a person understood/);
  });
  it('small helpers', () => {
    expect(howLong(1)).toBe('1 second');
    expect(atEnd({ scrollTop: 0, clientHeight: 100, scrollHeight: 500 })).toBe(false);
    expect(atEnd(null)).toBe(false);
  });
});

describe('one paper to every tenant', () => {
  it('each gets their own copy to sign; whoever has it is left alone; a failure is named', async () => {
    const made = [];
    const asked = [];
    const io = {
      loadDoorPapers: async () => ({ ok: true, documents: [{ id: 'x', tenancy_id: 't2', storage_path: DOC.storage_path, sign_status: 'signed' }] }),
      addDocument: async (r) => {
        made.push(r);
        return r.tenancy_id === 't3' ? { ok: false } : { ok: true, document: { id: `n-${r.tenancy_id}` } };
      },
      requestSignatures: async (id, who) => {
        asked.push([id, who]);
        return { ok: true };
      },
    };
    const r = await sendToEach(
      { ...DOC, kind: 'rules' },
      ['t1', 't2', 't3'].map((id) => ({ id, instance_id: 'i', tenant_name: id })),
      false,
      io
    );
    expect(r).toEqual({ sent: ['t1'], had: ['t2'], failed: ['t3'] });
    expect(asked).toEqual([['n-t1', ['tenant']]]);
    expect(made[0].storage_path).toBe(DOC.storage_path);
  });
});
