// DR-2637 — every part of a service plays, and an empty link never does.
// The feed below is the church channel's own, as it stood at 3:03 AM on 2027-01-01.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { parseYoutubeFeed, foldTwins, titleWithPart, lengthWords, askAgainMs, churchDay } from '../lib/youtube-feed.js';
import { withChannelRows, channelRow } from '../lib/the-word-channel-rows.js';
import { serviceArrivals } from '../lib/arrivals.js';
import { watchChannel, liveNowFrom } from '../lib/channel-watch.js';
import { stateOf, withStates } from '../../functions/api/church-recent.js';
import { LiveWorshipBar } from '../components/LiveWorshipBar.jsx';
import { COLG_DEFAULT_CHURCH } from '../lib/default-church.js';
import { __resetLivePlayerPrefs } from '../lib/live-player-prefs.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const NYE = "&quot;TLC 2027 New Year's Eve Celebration!&quot; - ft: Bryan Andrew Wilson, Jennifer Jenkins, and more";
const entry = (id, title, published, views) =>
  `<entry><yt:videoId>${id}</yt:videoId><title>${title}</title><published>${published}</published><media:group><media:community><media:statistics views="${views}"/></media:community></media:group></entry>`;
const WAITING = 'TsGnds6j8YU',
  SECOND = 't5mr1YIVMHg',
  SIX_SECONDS = 'he_MWyZE6A0',
  FIRST = 'Dk2lzZQHmrY';
const FEED = `<feed xmlns="x">${[
  entry(WAITING, NYE, '2027-01-01T06:18:49+00:00', 0),
  entry(SECOND, NYE, '2027-01-01T04:59:19+00:00', 175),
  entry(SIX_SECONDS, NYE, '2027-01-01T04:57:44+00:00', 46),
  entry(FIRST, NYE, '2027-01-01T02:54:00+00:00', 207),
  entry('MgNkms0_SPs', '12 - 30 - 2026 Bishop Lloyd E. Gwin Wednesday Bible Study "I CAN\'T COME DOWN!"', '2026-12-31T16:07:26+00:00', 57),
].join('')}</feed>`;
const player = (o, when) => ({ videoDetails: o, microformat: { playerMicroformatRenderer: { liveBroadcastDetails: when } } });
const SAID = {
  [WAITING]: { ...player({ lengthSeconds: '0', isUpcoming: true }, { isLiveNow: false }), playabilityStatus: { status: 'LIVE_STREAM_OFFLINE' } },
  [SECOND]: player({ lengthSeconds: '4595' }, { isLiveNow: false, startTimestamp: '2027-01-01T05:02:11+00:00', endTimestamp: '2027-01-01T06:18:46+00:00' }),
  [SIX_SECONDS]: player({ lengthSeconds: '5' }, { isLiveNow: false, startTimestamp: '2027-01-01T04:55:41+00:00', endTimestamp: '2027-01-01T04:55:54+00:00' }),
  [FIRST]: player({ lengthSeconds: '1426' }, { isLiveNow: false, startTimestamp: '2027-01-01T04:25:14+00:00', endTimestamp: '2027-01-01T04:49:01+00:00' }),
  MgNkms0_SPs: player({ lengthSeconds: '2400' }),
};
const NOW = Date.parse('2027-01-01T06:19:30Z');
const ask = async (id) => stateOf(SAID[id]);
const told = async (now = NOW, who = ask) => withStates(FEED, { now, ask: who });

describe('New Year’s Eve, from the channel’s own feed', () => {
  it('keeps both real videos in order, and neither the empty link nor the six-second start', async () => {
    const vids = parseYoutubeFeed((await told()).xml, 15);
    expect(vids.map((v) => v.videoId)).toEqual([SECOND, FIRST, 'MgNkms0_SPs']);
    expect(titleWithPart(vids[0])).toMatch(/Part 2$/);
    expect(titleWithPart(vids[1])).toMatch(/Part 1$/);
    expect(titleWithPart(vids[2])).not.toMatch(/Part/);
    expect([lengthWords(vids[0].seconds), lengthWords(vids[1].seconds)]).toEqual(['1 hr 17 min', '24 min']);
  });
  it('knows the end to the second, and both belong to December 31', async () => {
    const vids = parseYoutubeFeed((await told()).xml, 15);
    expect(vids[0].endedAt).toBe('2027-01-01T06:18:46+00:00');
    expect([churchDay(vids[0]), churchDay(vids[1])]).toEqual(['2026-12-31', '2026-12-31']);
    expect(channelRow(vids[0])).toMatchObject({ serviceDate: '2026-12-31', videoId: SECOND });
  });
  it('when YouTube could not be asked, the feed alone still hides the empty link and keeps both', () => {
    const ids = parseYoutubeFeed(FEED, 15).map((v) => v.videoId);
    expect(ids).not.toContain(WAITING);
    expect(ids).toEqual(expect.arrayContaining([SECOND, FIRST]));
  });
  it('an archive copy of the empty link hides with it, and both parts are rows', async () => {
    const vids = parseYoutubeFeed((await told()).xml, 15);
    const rows = withChannelRows([{ id: 'a', videoId: WAITING, title: 'x', serviceDate: '2027-01-01' }], vids);
    expect(rows.map((r) => r.videoId)).toEqual([SECOND, FIRST, 'MgNkms0_SPs']);
  });
  it('the bell never rings for an empty link', async () => {
    expect(serviceArrivals(parseYoutubeFeed((await told()).xml, 15)).map((a) => a.videoId)).not.toContain(WAITING);
  });
  it('two with one title that were not two streams are still one message, the later posting', () => {
    const a = { videoId: 'aaaaaaa', title: 'Same', published: '2026-12-07T06:00:00Z', state: 'ended', seconds: 5000 };
    const b = { videoId: 'bbbbbbb', title: 'Same', published: '2026-12-06T20:00:00Z', state: 'ended', seconds: 5000, startedAt: '2026-12-06T17:00:00Z' };
    expect(foldTwins([a, b]).map((v) => v.videoId)).toEqual(['aaaaaaa']);
  });
});

describe('the relay', () => {
  it('holds a fresh ending 15 seconds and a quiet channel five minutes', async () => {
    expect((await told()).hold).toBe(15);
    expect((await told(NOW + 5 * 3600 * 1000)).hold).toBe(300);
  });
  it('a video it could not ask about carries nothing, and the feed is whole', async () => {
    const { xml, hold } = await told(NOW, async () => null);
    expect(xml).not.toContain('<tlc:now');
    expect(xml.match(/<entry/g)).toHaveLength(5);
    expect(hold).toBe(300);
  });
  it('live is live, and asked again every 20 seconds', async () => {
    const live = async (id) =>
      id === WAITING ? stateOf(player({ lengthSeconds: '0', isUpcoming: false }, { isLiveNow: true, startTimestamp: '2027-01-01T06:19:00+00:00' })) : ask(id);
    const vids = parseYoutubeFeed((await told(NOW, live)).xml, 15);
    expect(vids[0]).toMatchObject({ videoId: WAITING, live: true });
    expect(liveNowFrom(vids)).toMatchObject({ known: true, video: { videoId: WAITING } });
    expect(askAgainMs(vids, NOW)).toBe(20000);
  });
});

describe('the watch and the live bar', () => {
  let box, root;
  const tick = (ms) =>
    act(async () => {
      await vi.advanceTimersByTimeAsync(ms);
    });
  beforeEach(() => {
    vi.useFakeTimers({ now: NOW });
    sessionStorage.clear();
    localStorage.clear();
    __resetLivePlayerPrefs();
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
  });
  afterEach(() => {
    act(() => root.unmount());
    box.remove();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  const LIVE_XML = `<feed>${entry(SECOND, NYE, '2027-01-01T04:59:19+00:00', 0).replace('</entry>', '<tlc:now state="live" start="2027-01-01T05:02:11+00:00" end="" seconds="0"/></entry>')}</feed>`;

  it('is up on a Thursday night while the church is live, and gone within half a minute of the end', async () => {
    let xml = LIVE_XML;
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, text: async () => xml }))
    );
    await act(async () => {
      root.render(<LiveWorshipBar church={COLG_DEFAULT_CHURCH} view="overview" onOpenChurch={() => {}} now={new Date(NOW)} />);
    });
    await tick(10);
    expect(box.querySelector('iframe').src).toContain(`/embed/${SECOND}?`);
    xml = (await told()).xml;
    await tick(30000);
    expect(box.querySelector('iframe')).toBeNull();
  });
  it('one channel is one watch, and a failed read keeps what was known', async () => {
    let ok = true;
    const f = vi.fn(async () => ({ ok, text: async () => LIVE_XML }));
    vi.stubGlobal('fetch', f);
    const a = vi.fn(),
      b = vi.fn();
    const stopA = watchChannel(COLG_DEFAULT_CHURCH.youtubeChannelId, a);
    const stopB = watchChannel(COLG_DEFAULT_CHURCH.youtubeChannelId, b);
    await vi.advanceTimersByTimeAsync(10);
    expect(f).toHaveBeenCalledTimes(1);
    ok = false;
    await vi.advanceTimersByTimeAsync(25000);
    expect(f).toHaveBeenCalledTimes(2);
    expect(b.mock.calls.at(-1)[0]).toHaveLength(1);
    stopA();
    stopB();
    await vi.advanceTimersByTimeAsync(60000);
    expect(f).toHaveBeenCalledTimes(2);
  });
});
