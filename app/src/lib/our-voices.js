// Our own voices, by name. Only the list: a file that needs to know whose voice is whose does not bring the engine with it.

// THE VOICES A PERSON MAY KEEP (DR-2533). Darrell 2026-12-29: "give us an option to download a voice that's permanent...
// you could pick whatever and it's like there because you put it on your phone." `person` and `kind` are what the
// pickers say. John, Norman, Bryce and Kristin were made by Bryce Beattie from public domain recordings (their own
// cards, read 2026-12-29), so they may be used in anything, paid or free.
const piper = (name, label, person, kind) =>
  Object.freeze({ id: `en_US-${name}-medium`, path: `en/en_US/${name}/medium/en_US-${name}-medium`, label, person, kind });
export const DEVICE_VOICES = Object.freeze({
  male: piper('ryan', 'Ryan (male)', 'Ryan', 'male'),
  female: piper('amy', 'Amy (female)', 'Amy', 'female'),
  john: piper('john', 'John (male)', 'John', 'male'),
  norman: piper('norman', 'Norman (male)', 'Norman', 'male'),
  bryce: piper('bryce', 'Bryce (male)', 'Bryce', 'male'),
  kristin: piper('kristin', 'Kristin (female)', 'Kristin', 'female'),
});

// THE FAMILY'S VOICES (DR-2539). Darrell 2026-12-29: "This is an African-American church... we need to make sure we hear ourselves."
// Blended from his own voice and named by him for his family. Our own machine at the house speaks them; a phone cannot keep one yet.
const family = (person, kind) => Object.freeze({ person, kind });
export const FAMILY_VOICES = Object.freeze({
  michael: family('Michael', 'male'),
  james: family('James', 'male'),
  joseph: family('Joseph', 'male'),
  bo: family('Bo', 'male'),
  isaac: family('Isaac', 'male'),
  nancy: family('Nancy', 'female'),
  elaine: family('Elaine', 'female'),
  sharon: family('Sharon', 'female'),
  cheryl: family('Cheryl', 'female'),
  jeanette: family('Jeanette', 'female'),
  lynette: family('Lynette', 'female'),
  anice: family('Anice', 'female'),
});
/** Every voice that is ours, wherever it is spoken. */
export const OUR_VOICES = Object.freeze({ ...FAMILY_VOICES, ...DEVICE_VOICES });

/** The order every voice list is drawn in: our family first (DR-2539). A group that is not named here is still drawn, last. */
export const VOICE_GROUPS = Object.freeze(['Our family', 'Default', 'Your voices', 'Voices & accents']);
/** The groups that have something in them, in that order. None is ever dropped: that hid the family's twelve (DR-2621). */
export const voiceGroupsIn = (groups) =>
  [...VOICE_GROUPS, ...Object.keys(groups || {}).filter((g) => !VOICE_GROUPS.includes(g))].filter((g) => groups && groups[g] && groups[g].length);
