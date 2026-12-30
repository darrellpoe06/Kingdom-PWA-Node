// =============================================================================
// properties/intake — the Poe Properties rental application, as REAL fields
// =============================================================================
// SOURCE, named (DR-0076 §8): Darrell, 2026-08-26 — "Data from our intake form
// in our forms from drive... go find it and add that as our intake." Read from
// his Drive: **APPLICATION FOR RENTAL** (`application.pdf`, My Drive, the paper
// form Poe Properties has used), whose sections are reproduced here field for
// field. The Google Forms of the same application ("Poe Rental Application",
// "Poe Properties, LLC ~ Application") are the same instrument in Forms clothing;
// Drive cannot export a Form's question list, so the PDF is the verbatim source.
//
// THIS FILE IS THE FIELD MODEL ONLY — pure data + validation. It is deliberately
// NOT a live public form yet: DR-0101 §7 makes the fair-housing / FCRA guardrail
// non-negotiable before any screening decision is recorded, and two findings
// below are the Governor's to settle first. Building the model now means the
// surface is a render away, and the questions it renders are HIS, not invented.
//
// ── TWO FINDINGS THE SOURCE FORM CARRIES (DR-0100: say it plainly) ───────────
//
// 1. SSN + DRIVER'S LICENSE. The paper form collects both. Storing a Social
//    Security number changes what this database IS — breach exposure, retention
//    duty, and a standard of care well past anything the app holds today. So
//    the model marks them `collect: 'out-of-band'`: the application NEVER puts
//    an SSN in the app; the landlord takes it directly when screening runs, by
//    whatever channel their screening provider requires. Flipping that is a
//    Governor decision with real consequences, not a field toggle.
//
// 2. THE AUTHORIZATION TEXT IS BORROWED AND STALE. The PDF's consumer-report
//    authorization names **On-Site.com** as the screening vendor and cites
//    **California Civil Code §1786.22** — Poe Properties operates in Illinois,
//    and there is no evidence in the repo that On-Site.com is the provider in
//    use. That paragraph must be reviewed by a licensed professional and
//    rewritten to the real provider and the governing state before it is shown
//    to a single applicant. It is carried here as `LEGAL_REVIEW_REQUIRED`, not
//    reproduced as if it were ours.
//
// The FCRA rights summary and the background questions ARE substantively
// standard and are kept — they exist to protect the applicant.
// =============================================================================

import { PET_APPLICATION_NOTE, PET_QUESTION_NOTE } from './pet-policy.js';

/** How a field is handled. Nothing here is decoration — each changes behavior. */
// 'app'          — asked and stored in the app.
// 'out-of-band'  — asked by the landlord directly; never stored here.
// 'derived'      — the app already knows it (the door, the date).
const F = (id, label, type, opts = {}) => Object.freeze({
  id, label, type, collect: opts.collect || 'app', required: !!opts.required,
  help: opts.help || '', options: opts.options || null, repeat: opts.repeat || 1, na: !!opts.na,
});

// NOT APPLICABLE IS AN ANSWER (Darrell, 2026-12-23): "make essential screening
// information required while allowing applicants to select 'Not Applicable' where
// appropriate". `na` puts that button beside the box; it is what None always meant.
export const NOT_APPLICABLE = 'Not applicable';
const YES_NO_NA = [{ value: 'no', label: 'No' }, { value: 'yes', label: 'Yes' }, { value: 'na', label: 'Not applicable: I have never rented' }];
const PAID = [
  { value: 'always', label: 'Always on time' },
  { value: 'once', label: 'Late once or twice' },
  { value: 'often', label: 'Late more than twice' },
  { value: 'na', label: NOT_APPLICABLE },
];

export const APPLICATION_SECTIONS = Object.freeze([
  Object.freeze({
    id: 'unit', title: 'The place applied for',
    note: 'Every adult 18 or older completes their own application.',
    fields: [
      F('door', 'Apartment / unit', 'door', { collect: 'derived', required: true }),
      F('rent', 'Rent', 'money', { collect: 'derived' }),
      // ANY CADENCE (DR-1003): the renter says how they would like to pay,
      // having read the true month beside each price on the card.
      F('payCadence', 'How often you would like to pay', 'choice', {
        required: true,
        options: [
          { value: 'monthly', label: 'Monthly' },
          { value: 'weekly', label: 'Weekly' },
          { value: 'biweekly', label: 'Every two weeks' },
        ],
        help: 'The listing shows what each comes to in a month; monthly is usually the better deal.',
      }),
      F('startDate', 'Date you want to move in', 'date', { required: true }),
      // Darrell, 2026-12-30: who gets a home can turn on the day it is in hand (DR-2566).
      F('moneyOn', 'The day you will have the first month’s rent and the deposit', 'date', {
        required: true,
        help: 'If you have it now, choose today. When more than one person is approved, the home goes to the first who brings both.',
      }),
      F('referredBy', 'Agent / referred by', 'text'),
    ],
  }),
  Object.freeze({
    id: 'applicant', title: 'Applicant',
    fields: [
      F('firstName', 'First name', 'text', { required: true }),
      F('lastName', 'Last name', 'text', { required: true }),
      F('middleInitial', 'M.I.', 'text'),
      F('ssn', 'Social Security number', 'ssn', { collect: 'out-of-band', help: 'Given directly to the landlord when screening runs — never stored in this app.' }),
      F('driversLicense', "Driver's license #", 'text', { collect: 'out-of-band', help: 'Shown to the landlord in person or through the screening provider.' }),
      F('birthDate', 'Birth date', 'date', { required: true }),
      F('homePhone', 'Home phone, if you have one', 'tel'),
      F('workPhone', 'Work phone, if you have one', 'tel'),
      F('email', 'Email', 'email', { help: 'Optional — a cell phone works instead.' }),
      F('cellPhone', 'Cell phone', 'tel', { required: true, help: 'This is how you sign in to Poe Properties once you are approved.' }),
    ],
  }),
  Object.freeze({
    id: 'currentAddress', title: 'Current address',
    fields: [
      F('street', 'Street address', 'text', { required: true }),
      F('city', 'City', 'text', { required: true }),
      F('state', 'State', 'text', { required: true }),
      F('zip', 'ZIP', 'text', { required: true }),
      F('dateIn', 'Date you moved in', 'date', { required: true }),
      F('dateOut', 'Date you are moving out', 'date'),
      // WHO THEY RENT FROM, AND WHAT THEY PAY — MANDATORY (Darrell, 2026-10-21,
      // DR-1199: "we do need their last landlord's name and phone number
      // directly from them so we can at least have someone telling us who they
      // rented from... and their monthly rent that they paid should be
      // mandatory as well... to guarantee that we have the information to
      // validate the people who are applying"). The validator refuses the
      // application without them; the form marks them with the asterisk.
      F('landlordName', 'Landlord name', 'text', { required: true, na: true, help: 'The owner, or whoever manages it for the owner. No landlord now? Press Not applicable, and give us the last one you had, below.' }),
      F('landlordPhone', 'Landlord phone', 'tel', { required: true }),
      F('monthlyRent', 'Monthly rent', 'money', { required: true }),
      F('paidOnTime', 'How did you pay the rent there?', 'choice', { options: PAID, required: true }),
      F('reasonForLeaving', 'Reason for leaving', 'text', { required: true, na: true }),
    ],
  }),
  // THE LAST FIVE YEARS (Darrell, 2026-12-23, DR-2280): "the last 5 years is what
  // we prefer... if you only got a landlord for 1 year, well, we want you to give
  // us more landlords, However, we're going to make it mandatory for just 1".
  // Each earlier home is asked only while the ones above it cover less than five.
  ...[
    ['previousAddress', 'The home before that'],
    ['earlierAddress', 'The home before that one'],
    ['earliestAddress', 'And the one before'],
  ].map(([id, title]) => Object.freeze({
    id, title,
    fields: [
      F('street', 'Street address', 'text'),
      F('city', 'City', 'text'),
      F('state', 'State', 'text'),
      F('zip', 'ZIP', 'text'),
      F('dateIn', 'Date you moved in', 'date'),
      F('dateOut', 'Date you moved out', 'date'),
      F('landlordName', 'Landlord name', 'text', { na: true }),
      F('landlordPhone', 'Landlord phone', 'tel'),
      F('monthlyRent', 'Monthly rent', 'money'),
      F('paidOnTime', 'How did you pay the rent there?', 'choice', { options: PAID }),
      F('reasonForLeaving', 'Reason for leaving', 'text'),
    ],
  })),
  Object.freeze({
    id: 'occupants', title: 'Other occupants',
    note: 'Names and birth dates of everyone who will live in the unit.',
    fields: [
      F('howMany', 'How many people will live there, counting you?', 'number', { required: true }),
      F('adults', 'Occupants 18 or older (name + birth date)', 'people'),
      F('minors', 'Occupants under 18 (name + birth date)', 'people'),
    ],
  }),
  Object.freeze({
    id: 'pets', title: 'Pets',
    // ASKED, NEVER PROMOTED (DR-2306). The question says only that an assistance
    // animal is not a pet; what a pet costs is said to the person who answers yes.
    note: PET_QUESTION_NOTE,
    noteWhenYes: Object.freeze({ field: 'hasPets', note: PET_APPLICATION_NOTE }),
    fields: [
      F('hasPets', 'Any pets?', 'yesno', { required: true }),
      F('howMany', 'How many?', 'text'),
      F('describe', 'Describe', 'text', { help: 'For each pet: kind, breed, age and weight.' }),
    ],
  }),
  Object.freeze({
    id: 'income', title: 'Employment & income',
    fields: [
      F('occupation', 'Occupation', 'text', { repeat: 2 }),
      F('employer', 'Employer / company', 'text', { repeat: 2, required: true, na: true, help: 'No job now? Press Not applicable, and tell us below what pays the rent. A benefit, a voucher or support counts the same.' }),
      F('monthlySalary', 'Monthly pay', 'money', { repeat: 2, required: true }),
      F('supervisorName', 'Supervisor name', 'text', { repeat: 2 }),
      F('supervisorPhone', 'Employer’s phone (your supervisor or the office)', 'tel', { repeat: 2, required: true }),
      F('startDate', 'Date you started there', 'date', { repeat: 2, required: true, help: 'This tells us how long you have worked there.' }),
      F('endDate', 'Last day, if you have left', 'date', { repeat: 2 }),
      F('otherIncomeDescription', 'Other income: what it is', 'text', { repeat: 2, required: true }),
      F('otherIncomeMonthly', 'Other income: how much a month', 'money', { repeat: 2, required: true }),
    ],
  }),
  Object.freeze({
    id: 'emergency', title: 'Emergency contacts',
    fields: [
      F('name', 'Name', 'text', { repeat: 2 }),
      F('address', 'Address', 'text', { repeat: 2 }),
      F('phone', 'Phone', 'tel', { repeat: 2 }),
      F('relationship', 'Relationship', 'text', { repeat: 2 }),
    ],
  }),
  // FOUR REFERENCES, TWO OF THEM FAMILY (Darrell, 2026-12-23): "4 personal
  // references, 2 family and 2 friend, but minimum 2 family. You can have all
  // family, but you minimally need 2 family members, and that is mandatory."
  ...[
    ['references', 'Reference 1: a family member', true],
    ['secondReference', 'Reference 2: a family member', true],
    ['thirdReference', 'Reference 3: a friend or family member', false],
    ['fourthReference', 'Reference 4: a friend or family member', false],
  ].map(([id, title, required]) => Object.freeze({
    id, title,
    note: required ? 'We call them. Somebody who does not live with you.' : 'We would like four. A friend, or more family.',
    fields: [
      F('name', 'Name', 'text', { required }),
      F('phone', 'Phone', 'tel', { required }),
      F('relationship', required ? 'How are they related to you?' : 'How do you know them, and since when?', 'text', { required }),
      F('address', 'City and state they live in', 'text'),
    ],
  })),
  Object.freeze({
    id: 'vehicles', title: 'Vehicles',
    fields: [
      F('makeModel', 'Make & model', 'text', { repeat: 2 }),
      F('year', 'Year', 'text', { repeat: 2 }),
      F('license', 'License no. & state', 'text', { repeat: 2 }),
      F('other', 'Other vehicles', 'text'),
    ],
  }),
  Object.freeze({
    id: 'other', title: 'Other information',
    fields: [
      F('heardAbout', 'How did you hear about this property?', 'text'),
      F('anythingElse', 'Anything else that would help us evaluate this application', 'longtext'),
    ],
  }),
  // HIS SCREENING LIST (2026-12-23): late rent, evictions, damage, noise. Evictions
  // are already asked under Background and are not asked twice.
  Object.freeze({
    id: 'rentalHistory', title: 'Rental history',
    note: 'Everyone is asked the same questions. A "yes" is a conversation, not an automatic no. Your landlords are asked too, so tell us first.',
    fields: [
      F('late', 'Have you paid rent late in the last five years?', 'choice', { options: YES_NO_NA, required: true }),
      F('lateDetail', 'If yes: how many times, and what happened', 'longtext'),
      F('damage', 'Has a landlord ever charged you for damage, or kept a deposit because of it?', 'choice', { options: YES_NO_NA, required: true }),
      F('damageDetail', 'If yes: where the damage was, and what happened', 'longtext'),
      F('noise', 'Has anyone ever complained about noise or a disturbance at your home?', 'choice', { options: YES_NO_NA, required: true }),
      F('noiseDetail', 'If yes: where the noise was, and what happened', 'longtext'),
    ],
  }),
  Object.freeze({
    id: 'background', title: 'Background',
    note: 'A "yes" is not an automatic decline — it is a conversation.',
    fields: [
      F('bankruptcy', 'Have you ever filed for bankruptcy?', 'yesno', { required: true }),
      F('refusedRent', 'Have you ever willfully refused to pay rent when due?', 'yesno', { required: true }),
      F('evicted', 'Have you ever been evicted, or left a tenancy owing money?', 'yesno', { required: true }),
      F('evictedDetail', 'If yes — property name, city, state, and landlord name', 'longtext'),
      F('convicted', 'Have you ever been convicted of a crime?', 'yesno', { required: true }),
      F('convictedDetail', 'If yes — type of offense, county, and state', 'longtext'),
    ],
  }),
]);

/**
 * The applicant's rights under the Fair Credit Reporting Act, as the source form
 * states them. Substantively standard and protective of the applicant, so kept.
 */
export const FCRA_RIGHTS = Object.freeze([
  'You have a right to request disclosure of the nature and scope of the investigation.',
  'You must be told if information in your file has been used against you.',
  'You have a right to know what is in your file, and this disclosure may be free.',
  'You have the right to ask for a credit score (there may be a fee for this service).',
  'You have the right to dispute incomplete or inaccurate information. Consumer reporting agencies must correct inaccurate, incomplete, or unverifiable information.',
]);

/**
 * The one block that must NOT ship as-is. Named, with why, so it cannot be
 * quietly rendered by a later change (the test asserts no surface renders it).
 */
export const LEGAL_REVIEW_REQUIRED = Object.freeze({
  id: 'consumer-report-authorization',
  why: 'The source form authorizes On-Site.com as the screening vendor and cites California Civil Code §1786.22. Poe Properties operates in Illinois, and nothing in this repo shows On-Site.com is the provider in use. The authorization must be rewritten to the REAL provider and the governing state, by a licensed professional, before an applicant signs it.',
  reReview: '2026-09-16',
  blocks: ['screening-decision', 'credit-pull', 'background-check'],
});

/** Fields that are asked but never stored in this app. */
export const OUT_OF_BAND = Object.freeze(
  APPLICATION_SECTIONS.flatMap((s) => s.fields.filter((f) => f.collect === 'out-of-band').map((f) => `${s.id}.${f.id}`))
);

/** Every field id, section-qualified — the shape a stored application uses. */
export function applicationFieldIds(sections = APPLICATION_SECTIONS) {
  return sections.flatMap((s) => s.fields.map((f) => `${s.id}.${f.id}`));
}

/** "None", "n/a", "I own it", "with family": nobody to call, and no rent to name. */
export const NO_LANDLORD = /^\s*(none|no|nobody|n\/?a|not applicable|not renting|(?:i )?(?:own|do ?n[o'’]?t rent)|owner|self|(?:(?:i )?live )?(?:with )?(?:my )?(?:family|parents?)|shelter)\b/i;
const NONE = /^\s*(none|no|n\/?a|not applicable|never|unemployed|retired|not working)\b/i;
const word = (values, key) => String(values[key] || '');
/** Every home, newest first. */
export const HOMES = Object.freeze(['currentAddress', 'previousAddress', 'earlierAddress', 'earliestAddress']);
export const FIVE_YEARS = 60;

const months = (from, to) => {
  const a = Date.parse(from || '');
  const b = Date.parse(to || '');
  return Number.isFinite(a) && Number.isFinite(b) && b > a ? (b - a) / (30.4375 * 86400000) : 0;
};
/** How long one home was lived in, in months. Now, for the one they are in. */
export function monthsAt(values = {}, sec, today = new Date().toISOString()) {
  const out = word(values, `${sec}.dateOut`);
  return Math.round(months(word(values, `${sec}.dateIn`), sec === 'currentAddress' && (!out || out > today) ? today : out));
}
/** Months the homes down to and including `last` cover. */
export const monthsCovered = (values = {}, last = 'earliestAddress', today) => HOMES.slice(0, HOMES.indexOf(last) + 1).reduce((n, h) => n + monthsAt(values, h, today), 0);

const named = (values, sec) => Boolean(word(values, `${sec}.landlordName`).trim()) && !NO_LANDLORD.test(word(values, `${sec}.landlordName`));

/** An earlier home is asked for while the ones after it come to less than five years. */
export function homeAsked(values = {}, sec = '', today = undefined) {
  const at = HOMES.indexOf(sec);
  if (at <= 0) return true;
  if (HOMES.slice(at).some((h) => word(values, `${h}.street`).trim())) return true;
  if (at > 1 && !word(values, `${HOMES[at - 1]}.dateIn`)) return false;
  return monthsCovered(values, HOMES[at - 1], today) < FIVE_YEARS;
}

/** Needed because of another answer: with no landlord now, the last one they had. */
const alsoNeeded = (values, key) => {
  const [sec, id] = key.split('.');
  return sec === 'previousAddress' && ['street', 'city', 'landlordName', 'landlordPhone'].includes(id) && NO_LANDLORD.test(word(values, 'currentAddress.landlordName')) && !HOMES.slice(2).some((h) => named(values, h));
};

/** Required, unless another answer means there is nothing to say. */
export function notNeeded(values = {}, key = '') {
  const [sec, id] = key.split('.');
  if (['landlordPhone', 'monthlyRent', 'paidOnTime'].includes(id) && NO_LANDLORD.test(word(values, `${sec}.landlordName`)) && !alsoNeeded(values, key)) return true;
  const noJob = NONE.test(word(values, 'income.employer'));
  if (['income.monthlySalary', 'income.supervisorPhone', 'income.startDate'].includes(key)) return noJob;
  if (key === 'income.otherIncomeDescription' || key === 'income.otherIncomeMonthly') return !noJob;
  return false;
}
export const isNeeded = (f, values, key) => (f.required && !notNeeded(values, key)) || alsoNeeded(values, key);

/** Each missing answer by the words on the page, with its section, in page order. */
export function missingInWords(missing = [], sections = APPLICATION_SECTIONS) {
  return missing.map((key) => {
    const [sid, fid] = key.split('.');
    const section = sections.find((x) => x.id === sid);
    const field = section?.fields.find((f) => f.id === fid);
    // A date with only its month typed is empty to the page and looks full to a
    // person, so a date always says what a whole one is.
    const hint = field?.type !== 'date' ? '' : fid === 'birthDate' ? 'month, day and year; a date that has not happened yet does not count' : 'month, day and year';
    return { key, label: field?.label || fid, section: section?.title || '', hint };
  });
}

/**
 * Validate a filled application. Returns { ok, missing, refused }.
 * `refused` names any out-of-band field a caller tried to store — the app
 * refuses to hold an SSN even if something upstream sends one.
 */
export function validateApplication(values = {}, sections = APPLICATION_SECTIONS) {
  const missing = [];
  const refused = [];
  // His own test on 2026-12-23 was taken with a birth date in 2080.
  const today = new Date().toISOString().slice(0, 10);
  for (const s of sections) {
    for (const f of s.fields) {
      const key = `${s.id}.${f.id}`;
      const v = values[key];
      const filled = v !== undefined && v !== null && String(v).trim() !== '';
      if (f.collect === 'out-of-band' && filled) refused.push(key);
      if (f.collect === 'app' && (!filled || (alsoNeeded(values, key) && f.id === 'landlordName' && !named(values, s.id))) && isNeeded(f, values, key)) missing.push(key);
      if (f.id === 'birthDate' && filled && String(values[key]) > today) missing.push(key);
    }
  }
  return { ok: missing.length === 0 && refused.length === 0, missing, refused };
}

/**
 * The fair-housing guardrail, as a machine check rather than a paragraph
 * (DR-0101 §7). A decision recorded against a protected-class factor is refused
 * outright; every decision must name a documented, consistent criterion.
 */
export const PROTECTED_CLASS_TERMS = Object.freeze([
  'race', 'color', 'religion', 'religious', 'sex', 'gender', 'familial status',
  'national origin', 'nationality', 'disability', 'disabled', 'handicap',
  'children', 'pregnan', 'ethnic', 'accent', 'church', 'muslim', 'christian',
  // Illinois adds these to the federal list (Illinois Human Rights Act; IDHR's
  // housing list, read 2026-12-23, DR-2283). A voucher is income like any other.
  'ancestry', 'sexual orientation', 'marital', 'married', 'military', 'veteran', 'order of protection',
  'immigra', 'citizenship', 'undocumented', 'arrest', 'source of income', 'section 8', 'voucher', 'housing assistance',
]);

export function screenDecisionReason(reason = '') {
  const text = String(reason || '').toLowerCase();
  const hit = PROTECTED_CLASS_TERMS.find((t) => text.includes(t));
  if (hit) {
    return { ok: false, refused: true, term: hit,
      message: `A decision cannot be recorded on "${hit}" — fair housing law forbids it. Record the documented criterion the decision actually rests on (income, references, payment history, or the background answers).` };
  }
  if (text.trim().length < 10) {
    return { ok: false, refused: false, message: 'Name the criterion this decision rests on — every applicant gets the same criteria, and the reason is part of the record.' };
  }
  return { ok: true, refused: false, message: '' };
}
