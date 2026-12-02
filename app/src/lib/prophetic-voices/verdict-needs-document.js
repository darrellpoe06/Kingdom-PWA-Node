// A verdict against a voice names the document it rests on (DR-1779).
//
// Darrell 2026-12-01: "Go get Darby's evidence or don't disagree ever" and
// "Why would we believe the government over the participants who were
// persecuted?" A lesson may weigh a voice's claim, but only from a document
// read in full and named as primary. A summary alone is not enough.

const VERDICT =
  /goes beyond (the evidence|the record|what the document)|record shows something different|record differs from him|(claim|that) is false|is not true|not supported|no evidence|does not stand|\bhoax\b|old lie|false claim/i;

const readerText = (m) => [m.lesson, ...Object.values(m.levels || {})].filter(Boolean).join('\n');

export const passesVerdict = (m) => VERDICT.test(readerText(m));

export const namesAPrimaryDocument = (m) => (m.sources || []).some((s) => /^Primary\b/.test(String(s.claim || '')));

// The lessons that pass a verdict and name no primary document.
export const verdictsWithoutDocument = (modules) =>
  modules
    .filter((m) => passesVerdict(m) && !namesAPrimaryDocument(m))
    .map((m) => m.id)
    .sort();
