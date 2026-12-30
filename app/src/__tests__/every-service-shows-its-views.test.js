// Views for every service, past the thousandth too (DR-2446).
import { describe, it, expect, vi } from 'vitest';

const rows = Array.from({ length: 1203 }, (_, i) => ({ video_id: `v${i}`, yt_views: i + 1 }));
vi.mock('../lib/supabase.js', () => ({
  default: {
    from: () => ({
      select: () => {
        const first = Promise.resolve({ data: rows.slice(0, 1000), error: null });
        first.order = () => ({ range: async (a, b) => ({ data: rows.slice(a, b + 1), error: null }) });
        return first;
      },
    }),
  },
}));

describe('the view counts', () => {
  it('PROVEN TO CATCH: a library of more than a thousand services keeps every count', async () => {
    const { fetchVideoStats } = await import('../lib/sermon-library-sync.js');
    const got = await fetchVideoStats();
    expect(Object.keys(got)).toHaveLength(1203);
    expect(got.v1202.ytViews).toBe(1203);
  });
});
