// =============================================================================
// useFileFinishedPlaces — every finished reading on this device reaches the
// account, whichever course is open (DR-2269)
// =============================================================================
// A finished place was filed only while ITS OWN course was the open one
// (ChurchLearn CourseView), so a lesson finished from Latest, Find or a shared
// link stayed on the tablet and every other device read lower. Each is sent
// once a visit; a row that already holds the reading and its versions is skipped.
import { useEffect, useRef } from 'react';
import { placeFinishes, versionsRead } from './learn-resume.js';

export function placesToFile(places = [], recordFor = () => null) {
  return (Array.isArray(places) ? places : []).filter((p) => {
    if (!p?.lessonId || !p.courseKey || placeFinishes(p) <= 0) return false;
    const rec = recordFor(p.lessonId);
    if (!rec || !rec.completedAt) return true;
    const have = new Set(rec.versionsRead || []);
    return versionsRead(p).some((v) => !have.has(v));
  });
}

export function useFileFinishedPlaces({ ready, places, recordFor, file }) {
  const sent = useRef(new Set());
  useEffect(() => {
    if (!ready || typeof file !== 'function') return;
    for (const p of placesToFile(places, recordFor)) {
      const read = versionsRead(p);
      const key = `${p.lessonId}:${read.join(',')}`;
      if (sent.current.has(key)) continue;
      sent.current.add(key);
      file(p.lessonId, p.courseKey, { versionsRead: read });
    }
  }, [ready, places, recordFor, file]);
}
