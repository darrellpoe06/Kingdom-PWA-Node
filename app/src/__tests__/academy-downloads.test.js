// A download is recorded before its address is made: the refund terms turn on it.
import { describe, expect, it, vi } from 'vitest';
import { loadDownloads, openDownload } from '../modules/academy/lms.js';

const file = { id: 'f1', path: 'products/workbook/1-w.pdf' };
const client = ({ refused = false } = {}) => {
  const order = [];
  return {
    order,
    from: () => ({ select: () => ({ order: async () => ({ data: [file], error: null }) }) }),
    rpc: vi.fn(async (name, args) => (order.push(name), refused ? { data: null, error: { message: 'not yours' } } : { data: args.p_file, error: null })),
    storage: { from: () => ({ createSignedUrl: async () => (order.push('sign'), { data: { signedUrl: 'https://x.test/w' }, error: null }) }) },
  };
};

describe('downloads', () => {
  it('lists the files without making any address', async () => {
    const c = client();
    expect(await loadDownloads(c)).toEqual({ ok: true, files: [file] });
    expect(c.order).toEqual([]);
  });
  it('records first, then signs', async () => {
    const c = client();
    expect(await openDownload(c, file)).toEqual({ ok: true, url: 'https://x.test/w' });
    expect(c.order).toEqual(['academy_record_download', 'sign']);
    expect(c.rpc).toHaveBeenCalledWith('academy_record_download', { p_file: 'f1' });
  });
  it('makes no address when the record is refused', async () => {
    const c = client({ refused: true });
    expect((await openDownload(c, file)).ok).toBe(false);
    expect(c.order).toEqual(['academy_record_download']);
  });
});
