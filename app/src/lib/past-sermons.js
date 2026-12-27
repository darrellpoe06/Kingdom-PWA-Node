// past-sermons: "Past sermons" opens our own list of every message, on the list itself (Darrell
// 2026-12-27: it "should literally take you to our tab"), and our own records stand in for the
// channel's feed when YouTube does not answer.
import { youtubeThumb } from './youtube-feed.js';
import { extractYoutubeId } from './youtube-title-parse.js';

let wanted = false;
/** Asked by the Past sermons tab just before The Word opens. */
export const askForTheList = () => {
  wanted = true;
};
/** Taken once by the list when it is on the page. */
export const takeTheList = () => {
  const was = wanted;
  wanted = false;
  return was;
};

/** A ref for the list: scrolls it to the top of the screen, only when Past sermons asked for it. */
export const landOnTheList = (el) => {
  if (el && takeTheList()) requestAnimationFrame(() => el.scrollIntoView && el.scrollIntoView({ block: 'start' }));
};

/** Our own messages in the feed's shape, newest first, one entry per video. */
export function fromOurRecords(sermons, limit = 15) {
  const seen = new Set();
  const out = [];
  for (const s of [...(sermons || [])].sort((a, b) => String(b.serviceDate || '').localeCompare(String(a.serviceDate || '')))) {
    const videoId = s.videoId || extractYoutubeId(s.youtubeUrl);
    if (!videoId || seen.has(videoId)) continue;
    seen.add(videoId);
    // noon, so the day is the same day in every time zone the church is read from
    out.push({
      videoId,
      title: s.title || '',
      speaker: s.speaker || '',
      published: s.serviceDate ? `${String(s.serviceDate).slice(0, 10)}T12:00:00-06:00` : '',
      url: `https://www.youtube.com/watch?v=${videoId}`,
      thumbnail: youtubeThumb(videoId),
    });
    if (out.length >= limit) break;
  }
  return out;
}
