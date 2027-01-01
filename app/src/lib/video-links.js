// A link to a video plays here, in the app, and does not send the person away (DR-2643).
//
// Darrell, 2027-01-01: "We want everything to link back into the app. We don't want it to link out to YouTube if we don't have to."
//
// One listener for the whole app, put up by the player itself (FloatingPlayer), so a link leaves only where there is no player to
// open. It covers every link there is and every one that comes later: a service, a whole month of them, a song, a lesson's source.
import { playsHere } from './message-links.js';
import { uploadsPlaylistId } from './church-live.js';
import { COLG_DEFAULT_CHURCH } from './default-church.js';
import { openFloating } from './floating-player.js';

const YOUTUBE = /(^|\.)(youtube\.com|youtube-nocookie\.com)$/i;
const LIST = /^[\w-]{10,}$/;
const list = (id) => `https://www.youtube-nocookie.com/embed/videoseries?list=${id}&autoplay=1&playsinline=1&rel=0`;

/** What to play for a link: a video, a whole list, or all of a channel. Null when the link is something else. */
export function playerFor(href, church = COLG_DEFAULT_CHURCH) {
  let u;
  try {
    u = new URL(href);
  } catch {
    return null;
  }
  const one = playsHere(href);
  if (one?.kind === 'youtube') return one.src;
  if (!YOUTUBE.test(u.hostname)) return null;
  const many = u.searchParams.get('list');
  if (u.pathname === '/playlist' && LIST.test(many || '')) return list(many);
  const [, first, id] = u.pathname.split('/');
  if (first === 'channel' && uploadsPlaylistId(id)) return list(uploadsPlaylistId(id));
  // A name instead of a number: ours we know. Another channel's name cannot be played, so that link still opens it.
  const ours = new URL(church.media.youtube).pathname.toLowerCase();
  return u.pathname.replace(/\/$/, '').toLowerCase() === ours ? list(uploadsPlaylistId(church.youtubeChannelId)) : null;
}

/** Opens a tapped video link in the app's own player. True when it did. */
export function playTapped(e, open = openFloating) {
  if (e.defaultPrevented || e.button > 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return false;
  const a = e.target?.closest?.('a[href]');
  const src = a && playerFor(a.href);
  if (!src) return false;
  e.preventDefault();
  open({ src, title: (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 120) || 'Video', big: true });
  return true;
}
