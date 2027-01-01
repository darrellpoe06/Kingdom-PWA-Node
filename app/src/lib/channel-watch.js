// =============================================================================
// channel-watch — one watch of the church's channel, shared by every screen
// =============================================================================
// Darrell 2027-01-01: "I think we should have that down to a specific second when
// it's done... We don't want the live stream link just sitting in there with us
// not being able to go watch it." The screens read the channel once when they
// opened, and never again. This asks again on its own: every 20 seconds while a
// service is live, every minute for three hours after, every five minutes else
// (askAgainMs), and at once when the app comes back to the front. It rests while
// the app is not on screen. One watch per channel, however many screens listen.
// A read that fails keeps what was known.
// =============================================================================
import { useEffect, useState } from 'react';
import { parseYoutubeFeed, askAgainMs } from './youtube-feed.js';

const CHANNEL = /^UC[A-Za-z0-9_-]{22}$/;
const FIRST_RETRY_MS = 60 * 1000;
const watches = new Map();

const hidden = () => typeof document !== 'undefined' && document.visibilityState === 'hidden';

function makeWatch(channelId) {
  const w = { feed: null, listeners: new Set(), timer: null, asking: false, at: 0 };
  const tell = () => w.listeners.forEach((fn) => fn(w.feed));
  const later = () => {
    clearTimeout(w.timer);
    if (w.listeners.size) w.timer = setTimeout(w.ask, w.feed && w.feed.length ? askAgainMs(w.feed) : FIRST_RETRY_MS);
  };
  w.ask = async () => {
    if (w.asking || !w.listeners.size) return;
    if (hidden()) {
      later();
      return;
    }
    w.asking = true;
    let feed = [];
    try {
      const r = await fetch(`/api/church-recent?channel=${encodeURIComponent(channelId)}`);
      feed = r && r.ok ? parseYoutubeFeed(await r.text(), 15) : [];
    } catch {
      /* said below: what was known stays */
    }
    w.asking = false;
    w.at = Date.now();
    if (feed.length || !w.feed) {
      w.feed = feed.length ? feed : w.feed || [];
      tell();
    }
    later();
  };
  w.onFront = () => {
    if (!hidden() && Date.now() - w.at > 15 * 1000) w.ask();
  };
  return w;
}

/** Listen to a channel's feed. `fn(feed)` is called with each new reading. Returns the stop. */
export function watchChannel(channelId, fn) {
  if (!CHANNEL.test(String(channelId || ''))) return () => {};
  let w = watches.get(channelId);
  if (!w) {
    w = makeWatch(channelId);
    watches.set(channelId, w);
  }
  const first = w.listeners.size === 0;
  w.listeners.add(fn);
  if (w.feed && w.feed.length) fn(w.feed);
  if (first) {
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', w.onFront);
    w.ask();
  }
  return () => {
    w.listeners.delete(fn);
    if (w.listeners.size) return;
    clearTimeout(w.timer);
    if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', w.onFront);
    watches.delete(channelId);
  };
}

/** The channel's feed as it stands: null until it was asked, then a list. */
export function useChannelFeed(channelId) {
  const [feed, setFeed] = useState(null);
  useEffect(() => {
    setFeed(null);
    return watchChannel(channelId, setFeed);
  }, [channelId]);
  return feed;
}

/**
 * Is the church live? `known` is false when YouTube could not be asked, and then
 * the published service times decide, as they always have.
 */
export function liveNowFrom(feed) {
  const list = Array.isArray(feed) ? feed : [];
  const video = list.find((v) => v && v.live) || null;
  return { known: !!video || !!(list[0] && list[0].state), video };
}
