// =============================================================================
// process-language — a lesson tells the reader the subject, not our research
// process (DR-1689)
// =============================================================================
// Darrell, 2026-11-26: "I'm annoyed by lessons saying they didn't research!!!!"
// A reader-facing sentence like "we did not read the full article", "the video
// could not be fetched from the cloud" or "recurly.com did not resolve on our
// network" hands the reader the writer's errand instead of the lesson. The fix
// is to DO the research and state what the record shows; where a point is
// genuinely disputed, name the dispute and who holds it; where it cannot be
// supported, leave it out.
//
// PROCESS_RE is the measuring regex of 2026-11-26, widened by the shapes that
// regex missed (getaddrinfo, "could not be fetched", "carried as search-verified").
// TEACHING_RE marks sentences where the same words TEACH (the house doctrine
// "under-claiming a verified truth is as much a failure of truth as
// over-claiming an unverified one", 1 Timothy 5:19's unverified accusation, a
// buyer's list of what remains unverified, the Bereans, a quotation whose
// attribution is disputed). Those are knowledge, not an excuse, and stay.
// =============================================================================

export const PROCESS_RE =
  /(not (yet )?(been )?(independently )?(verified|fetched)|could not (be )?(verif|fetch|confirm)|(could not|did not|have not|didn't|couldn't) (read|fetch|verify|check|confirm) (the|its|his|her|their|that|this|any|it)\b|unverified|not checked against|was not (checked|confirmed)|we (could|did) not (find|locate) (a|the|any) source|only (its|the) publisher(’s|'s)? description|getaddrinfo|ENOTFOUND|did not resolve on our network|carried as search-verified|could not be (opened|reached) from here|from the cloud, so|WHAT WE (DID|COULD) NOT (CHECK|CONFIRM|VERIFY)|nobody here (opened|read)|(helper|runner) with web access|this course could not fetch|we did not telephone)/i;

export const TEACHING_RE = new RegExp(
  [
    // the house doctrine on under- and over-claiming, in all its phrasings
    String.raw`(over-?claim|overstat|over-?stat|inflat|exaggerat|assert|talking up|over-?stating)\w*[^.]{0,60}\bunverified (one|thing|matter|harm)`,
    String.raw`unverified claims honestly`,
    String.raw`trust nothing unverified`,
    String.raw`VERIFIABLY right`,
    String.raw`mark (plainly )?what is unverified`,
    String.raw`unverified work gets mocked`,
    String.raw`"I did not verify this"|I did not check this`,
    String.raw`what (the decision did not do|this decision did NOT do|the decision did not accomplish)[^.]{0,30}what was not verified`,
    String.raw`verification that was itself unverified`,
    String.raw`what it did not do, what was not verified`,
    // an exercise addressed to the reader ("you"), teaching them to mark it
    String.raw`\byou (could not|have not|have NOT) (confirm|verified)|you have not verified|you have NOT verified|still unverified as of`,
    // Scripture and narrative usage (the subject, not our errand)
    String.raw`unverified accusation`,
    String.raw`could not read the (very )?Bible|many could not read`,
    String.raw`could not read the much more important`,
    String.raw`did not read (it out loud|the whole verse)`,
    // A THIRD PARTY who did not read it is the SUBJECT, not our errand
    // (DR-1706). ll346 teaches why a verse gets twisted -- "WE CAN GET IT
    // WRONG TOO. Some people did not read the verse. Some read it too fast."
    // That is the lesson, and the first-person shapes this gate is for
    // ("we could not read its text", "nobody here read") are untouched.
    String.raw`Some (people|readers|of us) (did not|do not|never) read (the|that|it)\b`,
    String.raw`you have not read (it|the chapter)`,
    String.raw`Thessalonica|Berea`,
    String.raw`they were not fetched, they were generated`,
    // practice the lesson teaches the reader to do
    String.raw`unverified deal|what remains unverified|clean story unverified|(DESCRIPTION|description) he had not yet verified|an unverified description`,
    String.raw`an unverified wheel|by means of an unverified claim|defended with an unverified claim`,
    // a disputed attribution or a source's own concession, named as knowledge
    String.raw`attribution (is|as) unverified|treat the attribution as unverified`,
    String.raw`concedes (it )?is unverified|concedes it is unverified|own summary concedes`,
    String.raw`could not confirm Khafre`,
    String.raw`did not confirm that the live site still updated|did not check that the website still updated`,
  ].join('|'),
  'i'
);

const split = (t) => String(t).split(/(?<=[.!?])\s+/);

/** The lesson's own string fields this gate reads. Exported so the test can
 *  assert what is in it, and what is deliberately NOT (see readerFields). */
export const FIELDS_SCANNED = ['lesson', 'bigIdea', 'inApp'];

/** Reader-facing text fields of a lesson, by name. */
export function readerFields(lesson) {
  const out = {};
  if (!lesson) return out;
  // honestNote is NOT here (DR-1706, measured 2026-11-30). It is the lesson's
  // integrity record -- what is verified, what is only the publisher's word,
  // what is contested and who contests it -- and NOTHING renders it: the one
  // `honestNote` on a surface (YahwehByCentury.jsx:337) belongs to a THREAD in
  // yahweh-by-century.js, not to a lesson. Scanning it made this gate demand
  // that 16 prophetic-voices lessons stop recording true limits of their
  // sourcing, which would make the record claim more certainty than it has --
  // the DR-0076 failure this gate was never meant to cause. The exemption is
  // self-policing: `no surface renders a lesson's honestNote` in
  // lessons-carry-no-process-language.test.js fails the day one does, and the
  // field goes straight back into this list.
  for (const k of FIELDS_SCANNED) if (typeof lesson[k] === 'string') out[k] = lesson[k];
  for (const [k, v] of Object.entries(lesson.levels || {})) if (typeof v === 'string') out[`levels.${k}`] = v;
  (lesson.benefits || []).forEach((b, i) => {
    if (typeof b === 'string') out[`benefits.${i}`] = b;
  });
  const qs = (lesson.quiz && lesson.quiz.questions) || [];
  qs.forEach((q, i) => {
    if (q && typeof q.explain === 'string') out[`quiz.${i}.explain`] = q.explain;
  });
  return out;
}

/** Every process-language sentence in a lesson's reader-facing fields. */
export function processLanguage(lesson) {
  const hits = [];
  for (const [field, text] of Object.entries(readerFields(lesson))) {
    for (const s of split(text)) if (PROCESS_RE.test(s) && !TEACHING_RE.test(s)) hits.push({ field, sentence: s.trim() });
  }
  return hits;
}
