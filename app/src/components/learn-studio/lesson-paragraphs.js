// lesson-paragraphs — which paragraph each spoken segment sits in (split out
// of LessonExperience.jsx to keep that file under its line budget, DR-1339;
// LessonExperience re-exports it, so its importers are unchanged).

/**
 * Which paragraph each spoken segment sits in, and the first segment of each
 * paragraph -- computed from the text itself, so Read can highlight, turn the
 * page and start "Read Aloud" at the page you are on. segmentText() returns
 * EXACT substrings of the whitespace-collapsed text (lib/tts.js), so a moving
 * indexOf over the same collapse finds every one; nothing is guessed.
 */
export function mapSegmentsToParagraphs(paragraphs, segments) {
  const starts = [];
  let full = '';
  for (const p of paragraphs) {
    if (full) full += ' ';
    starts.push(full.length);
    full += String(p).replace(/\s+/g, ' ').trim();
  }
  const segPara = [];
  const firstSeg = paragraphs.map(() => -1);
  let cursor = 0;
  segments.forEach((seg, si) => {
    const at = full.indexOf(seg, cursor);
    let pi = si > 0 ? segPara[si - 1] : 0;
    if (at >= 0) {
      cursor = at + seg.length;
      pi = 0;
      while (pi + 1 < starts.length && starts[pi + 1] <= at) pi += 1;
    }
    segPara.push(pi);
    if (firstSeg[pi] < 0) firstSeg[pi] = si;
  });
  for (let i = firstSeg.length - 1; i >= 0; i -= 1) {
    if (firstSeg[i] < 0) firstSeg[i] = i + 1 < firstSeg.length ? firstSeg[i + 1] : Math.max(0, segments.length - 1);
  }
  return { segPara, firstSeg };
}
