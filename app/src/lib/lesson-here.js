// lesson-here: a lesson tapped inside an app opens in that same app (DR-2405).
//
// Darrell 2026-12-26: "When I click on Historical Truth inside the Love Corner App... it takes me
// to PoeTech... it should never switch to the other one... some will not have PoeTech."
//
// lessonUrl is the link to SEND: the lesson's subject picks the app (DR-1428). A tap is not a send.
// Every lesson is in both apps (DR-1430), so a tap stays in the one the person is standing in.
import { lessonUrl, LESSON_DOORS } from './lesson-links.js';
import { isChurchDoorContext } from './church-own-door.js';

/** The lesson app this page is, or null when it is neither (another business's app, the public site). */
export function lessonAppHere(loc = typeof window === 'undefined' ? null : window.location) {
  const pathname = String(loc?.pathname || '');
  if (isChurchDoorContext(String(loc?.search || ''), { pathname })) return LESSON_DOORS.lovecorner;
  return pathname.startsWith(LESSON_DOORS.poetech.path) ? LESSON_DOORS.poetech : null;
}

/** The address for a tap. Outside both lesson apps the lesson's own app answers, as before. */
export function lessonHere({ courseKey, lessonId, course, loc = typeof window === 'undefined' ? null : window.location } = {}) {
  return lessonUrl({ courseKey, lessonId, course, origin: loc?.origin, path: lessonAppHere(loc)?.path });
}
