// DR-1639: The Word tab opens on Bishop Gwin's latest message, in big.
// Darrell 2026-11-24: "The Word tab needs to be updated... it should be
// inviting... BG's latest in big like the Home tab does."
import { describe, it, expect, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { wordLatest, latestDate } from '../lib/word-latest.js';
import { fromOurRecords } from '../lib/past-sermons.js';
import WordLatestMessage from '../components/WordLatestMessage.jsx';

const CHANNEL = 'UC' + 'a'.repeat(22);
const FEED = [
  { videoId: 'guest00001a', title: '11-22-2026 Elder Brown Sunday Service', published: '2026-11-22T17:00:00+00:00' },
  { videoId: 'gwin000001b', title: '11-18 -2026 Bishop Lloyd E. Gwin Wednesday Bible Study', published: '2026-11-19T01:00:00+00:00' },
  { videoId: 'gwin000002c', title: '11-15-2026 Bishop Lloyd E. Gwin Sunday', published: '2026-11-15T17:00:00+00:00' },
];

describe('which message The Word tab leads with', () => {
  // Darrell 2026-11-30: "Why isn't the latest video going to the top or main video". The newest leads.
  it("is the channel's newest upload, with Bishop Gwin's latest one tap away when it is another video", () => {
    expect(wordLatest(FEED)).toEqual({ video: FEED[0], his: false, hisLatest: FEED[1] });
  });
  it('calls the newest his only when it is his, and offers nothing extra then', () => {
    expect(wordLatest(FEED.slice(1))).toEqual({ video: FEED[1], his: true, hisLatest: null });
    expect(wordLatest([FEED[0]])).toEqual({ video: FEED[0], his: false, hisLatest: null });
  });
  it('has nothing to lead with when the feed is empty or malformed', () => {
    expect(wordLatest([])).toBeNull();
    expect(wordLatest(null)).toBeNull();
    expect(wordLatest([{ videoId: '', title: 'Bishop Gwin' }])).toBeNull();
  });
  it('dates the message in words, and says nothing for an unreadable date', () => {
    expect(latestDate('2026-11-19T01:00:00+00:00')).toMatch(/2026/);
    expect(latestDate('not a date')).toBe('');
  });
});

describe('the hero on screen', () => {
  let host;
  let root;
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });
  const mount = (feed) => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => {
      root.render(createElement(WordLatestMessage, { feed, channelId: CHANNEL }));
    });
  };

  it('plays the newest video at full width, names it, offers his latest, and points to the library', () => {
    mount(FEED);
    const hero = host.querySelector('[data-testid="word-latest"]');
    expect(hero).toBeTruthy();
    expect(hero.textContent).toMatch(/The latest message/);
    expect(host.querySelector('[data-testid="word-latest-title"]').textContent).toBe(FEED[0].title);
    expect(hero.querySelector('iframe').getAttribute('src')).toContain('/embed/guest00001a');
    const sw = host.querySelector('[data-testid="word-latest-switch"]');
    expect(sw.textContent).toMatch(/Bishop Gwin’s latest message/);
    act(() => sw.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(hero.textContent).toMatch(/Bishop Gwin’s latest message/);
    expect(host.querySelector('[data-testid="word-latest-title"]').textContent).toBe(FEED[1].title);
    const frame = hero.querySelector('iframe');
    expect(frame.getAttribute('src')).toContain('/embed/gwin000001b');
    expect(frame.parentElement.className).toMatch(/\bw-full\b/);
    expect(hero.textContent).toMatch(/library below/);
  });

  it('renders nothing until the feed answers, so the tab is never a dead frame', () => {
    mount([]);
    expect(host.querySelector('[data-testid="word-latest"]')).toBeNull();
  });
});

// It left on 2026-12-27: YouTube's feed answered 503 and the page showed nothing. Our own records lead then.
describe('the message stays on top when YouTube is quiet', () => {
  it('our own newest leads, his by the record even when the title does not name him', () => {
    const ours = fromOurRecords([
      { title: 'IF NOT NOW - WHEN?', serviceDate: '2026-12-16', videoId: 'ours000001a', speaker: 'Bishop Lloyd E. Gwin' },
      { title: "GOD'S PLAN, GOD'S TIMING", serviceDate: '2026-12-23', videoId: 'ours000002b', speaker: null },
    ]);
    const pick = wordLatest(ours);
    expect(pick.video.videoId).toBe('ours000002b');
    expect(pick.hisLatest.videoId).toBe('ours000001a');
    expect(latestDate(pick.video.published)).toContain('December 23, 2026');
  });
});

describe('The Word tab carries the hero first, at full width, and the library under it is as wide', () => {
  const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'components', 'Pulpit.jsx'), 'utf8');
  it('mounts the hero on the feed the tab already reads, before the epigraph and the library', () => {
    const hero = src.indexOf('<WordLatestMessage feed={channelFresh.length ? channelFresh : fromOurRecords(');
    expect(hero).toBeGreaterThan(0);
    expect(hero).toBeLessThan(src.indexOf('Nehemiah 8 epigraph'));
    expect(hero).toBeLessThan(src.indexOf('<LibraryPanel'));
    // The whole tab is full width (DR-0246, DR-2526): nothing in it is held to a column.
    expect(src).toContain('<div>\n      <SectionTitle eyebrow="Church · The Word — Migdal">');
    expect(src).not.toMatch(/className="[^"]*max-w-(xl|[2-7]xl|prose)/);
  });
});
