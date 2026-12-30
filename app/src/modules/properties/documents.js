// =============================================================================
// properties/documents — the paperwork, PREPOPULATED from what the app knows
// =============================================================================
// Darrell, 2026-08-27: "Did we create a prepopulated version of all documents we
// need so they can be the initial starting point for those documents based on
// what is required? Built into the app..."
//
// Honest answer before this file existed: no. The application's FIELDS were
// ported from his form and the co-living checklist was built, but the documents
// a landlord actually hands people — the lease, the house rules, the notices,
// the contractor agreement, the decision letters — did not exist anywhere.
//
// THE PATTERN IS THE HOUSE'S OWN (lib/client-build-agreement.js): a document is
// DERIVED from records, never a typed-out file that drifts from them. Give it a
// door, a tenancy, a room, a worker — it fills itself. Change the rent on the
// tenancy and the lease draft follows; there is no second copy of the number.
//
// ── WHAT THIS IS NOT ────────────────────────────────────────────────────────
// Not legal advice, and not ready to sign. Every document carries COUNSEL_LINE
// until an attorney signs the template off (then a DR flips it), exactly as the
// client build agreement does. Three of them are REGULATED in ways that bite,
// and each says which law and why:
//   · the report notice is owed when a paid consumer report touched the
//     decision — wrong or missing, that is a statutory violation. The letter to
//     everyone else says another applicant was selected, and never why;
//   · every screening document rides the Fair Housing consistency rule
//     (DR-0101 §7) — same criteria, every applicant, reason on the record;
//   · the per-room lease is a DIFFERENT legal regime per parcel (DR-029) and is
//     gated behind the co-living compliance checklist, not merely warned about.
//
// A blank a record cannot fill is left as a NAMED blank — `[…]` with the field
// listed in `blanks` — never a plausible-looking invention (DR-0076).
// =============================================================================
import { ROOM_DEFAULTS, outstandingItems } from './coliving.js';
import { FCRA_RIGHTS } from './intake.js';
import { NOT_SELECTED } from './application-status.js';
import { sayDate } from './document-defaults.js';
import { legalValue } from './jurisdictions.js';

import { renderLease, leaseInForce, TEMPLATE_STATUS } from './lease-template.js';
import {
  PET_LEASE_TERM, PET_POLICY, PET_REQUIREMENTS, ASSISTANCE_ANIMAL_NOTICE, PET_POLICY_VERSION, petCharges,
} from './pet-policy.js';

/**
 * The house's standing lease terms. Only the ones with a genuinely safe default
 * are filled; everything that is a DECISION — the late fee, whether renter's
 * insurance is required — is left blank on purpose, so
 * the draft asks rather than assumes. A lease that quietly invents a late fee
 * is worse than one with a blank in it.
 *
 * PETS WAS ONE OF THOSE BLANKS UNTIL 2026-12-20. The landlord then made the
 * decision (pet-policy.js), so the term is filled from it. It is filled because
 * he decided, never because a default was safe to assume.
 */
export const LEASE_TERMS = Object.freeze({
  landlord: 'Poe Properties LLC',
  rentDueDay: 'first',
  guestDays: '14',
  entryNotice: 'at least 24 hours',
  lateFee: null,
  // Darrell, 2026-12-24: "Tenants normally pay for their own utilities!!!!"
  tenantUtilities: 'all of them: electricity, gas, water, sewer, trash and internet',
  landlordUtilities: 'none',
  pets: PET_LEASE_TERM,
  rentersInsurance: null,
});

/** What is different when one co-renter leases one room. */
export const ROOM_TERMS = Object.freeze({
  occupants: 'nobody else',
  tenantUtilities: 'none',
  landlordUtilities: 'all of them: electricity, gas, water, sewer, trash and internet',
});
const ROOM_CLAUSES = Object.freeze([
  '',
  '18. One home, several leases',
  '',
  'Tenant leases one room. Each co-renter has a separate lease and owes only the rent on it.',
  `Shared: ${ROOM_DEFAULTS.shared}. The house rules are attached.`,
  'Room access is by smart lock, issued at move-in and revoked at move-out; the lock keeps an access log at the door.',
  'There is no camera, microphone or sensor inside any room \u2014 not now and not later.',
]);

export const COUNSEL_LINE =
  'DRAFT — a starting point built from Poe Properties’ own records and recorded practice. Route to counsel for legal-sufficiency review before it is given to anyone to sign. Not legal advice.';

const money = (n) => (Number.isFinite(Number(n)) && Number(n) > 0 ? `$${Number(n).toFixed(2)}` : null);
const dateOf = (d) => (d ? sayDate(String(d).slice(0, 10)) : null);

/** A field the record could not fill. Named, so the gap is visible not guessed. */
const BLANK = (label) => `[${label}]`;

/**
 * Fill a line from a record, or leave a NAMED blank and report it.
 * Returns [text, blankLabelOrNull] so the caller accumulates real gaps.
 */
function fill(value, label) {
  return value ? [String(value), null] : [BLANK(label), label];
}

/**
 * The document set. `requires` names the records a document needs; `regulated`
 * names the law that governs it and why, in plain words.
 */
export const DOCUMENT_SET = Object.freeze([
  Object.freeze({ id: 'lease-whole-unit', title: 'Residential lease — whole unit', requires: ['door', 'tenancy'], regulated: null,
    why: 'The agreement for a conventional whole-unit tenancy.' }),
  Object.freeze({ id: 'lease-by-room', title: 'Room lease — co-living', requires: ['door', 'tenancy'], regulated: 'Renting rooms separately can need a license, and its rules differ by city and by parcel (DR-029).',
    why: 'The agreement for one room in a rent-by-the-room house.' }),
  Object.freeze({ id: 'house-rules', title: 'House rules — shared spaces', requires: ['door'], regulated: null,
    why: 'The rules everyone keeps when the living room, kitchen or bathrooms are shared.' }),
  Object.freeze({ id: 'pet-addendum', title: 'Pet approval addendum', requires: ['door', 'tenancy'], regulated: 'An assistance animal is not a pet under Illinois law (310 ILCS 120), and no pet deposit, pet rent or pet limit may be applied to one. Whether a pet deposit is limited, or counted with the security deposit, is set by state and local law.',
    why: 'The written approval the pet policy requires before an animal comes to the property.' }),
  Object.freeze({ id: 'move-in-condition', title: 'Move-in condition report', requires: ['door', 'tenancy'], regulated: null,
    why: 'What the unit looked like on day one — the record a deposit dispute turns on.' }),
  Object.freeze({ id: 'move-out-deposit', title: 'Move-out and deposit accounting', requires: ['door', 'tenancy'], regulated: 'Deposit return deadlines and itemization rules are set by state law and are strict. Counsel sets the deadline this template prints.',
    why: 'What was withheld, why, and what is returned.' }),
  Object.freeze({ id: 'notice-entry', title: 'Notice of entry', requires: ['door', 'tenancy'], regulated: 'Advance-notice periods for entry are set by state law.',
    why: 'Told in advance, on the record.' }),
  Object.freeze({ id: 'rent-plan', title: 'Rent plan: getting through it together', requires: ['tenancy'], regulated: 'Taking part of the rent after a past-due notice can change what that notice does. Counsel checks how a plan and a notice work together.',
    why: 'For a good tenant who told us early: what is owed, what is paid when, and what they are doing about it.' }),
  Object.freeze({ id: 'notice-late-rent', title: 'Notice — rent past due', requires: ['tenancy'], regulated: 'Cure periods and the wording that must precede any further step are set by state law.',
    why: 'A plain, dated notice — never a threat.' }),
  Object.freeze({ id: 'application-approved', title: 'Application approved', requires: ['application'], regulated: null,
    why: 'The offer, with what happens next.' }),
  Object.freeze({ id: 'application-declined', title: 'Application not selected', requires: ['application'], regulated: null,
    why: 'Another applicant was selected. No reason is printed, ever.' }),
  Object.freeze({ id: 'report-notice', title: 'Report notice (not used: we do not buy reports)', requires: ['application'], regulated: 'When a credit or background report from a company was any part of a no, the FCRA REQUIRES a notice naming the agency, that the agency did not make the decision, and the applicant’s right to a free copy and to dispute. Missing or wrong is a statutory violation. It does not ask for the landlord’s reason.',
    why: 'We do not run credit checks, so this stays unused. It is here only if we ever pay a company for a report and it counts.' }),
  Object.freeze({ id: 'contractor-1099', title: 'Independent contractor agreement (1099)', requires: ['worker'], regulated: 'Worker classification is legally consequential — a contractor who is treated as an employee is one regardless of what the paper says. Counsel reviews the classification, not just the wording.',
    why: 'The scope, the pay, and the independence that makes it a 1099.' }),
  Object.freeze({ id: 'work-order', title: 'Work order', requires: ['door', 'request'], regulated: null,
    why: 'What is wrong, where, how urgent, and who was sent.' }),
]);

export const DOCUMENT_IDS = Object.freeze(DOCUMENT_SET.map((d) => d.id));

const CONDITION_ROOMS = ['Living room', 'Kitchen', 'Bathroom', 'Bedrooms', 'Floors and walls', 'Appliances', 'Outside and yard'];
/**
 * The day they moved in or out, only when somebody has said it (DR-2320). It was
 * filled with today, and read "Moved out: December 24, 2026" about a man who lives
 * there. A lease's last day is not a move-out either.
 */
function movedOn(id, { tenancy = {}, details = {} }) {
  if (id === 'move-in-condition') return tenancy.lease_start || details?.movedIn || null;
  return tenancy.status === 'ended' ? tenancy.lease_end || null : null;
}

/** The ones about a person or a job the landlord picks. */
export const PICKED = Object.freeze(['application-approved', 'application-declined', 'report-notice', 'contractor-1099', 'work-order']);

/**
 * Build one document from the records the app already holds.
 *
 * Returns { ok, id, title, lines, blanks, regulated, acknowledgment } — or
 * { ok:false, reason } when a gate refuses (the room lease behind the co-living
 * checklist) or the records needed are absent.
 */
export function buildDocument(id, records = {}) {
  const spec = DOCUMENT_SET.find((d) => d.id === id);
  if (!spec) return { ok: false, reason: 'unknown-document' };

  const { door = null, tenancy = null, room = null, worker = null, application = null, request = null, clearances = [] } = records;

  // One family for the whole home, or one co-renter for one room: the landlord
  // decides each time (Darrell, 2026-12-24). A room lease opens as a draft and
  // names what the city must be asked first; switching a home to by-the-room is
  // still held by the checklist (DR-029, coliving.js).
  const before = id === 'lease-by-room' ? outstandingItems(clearances).map((c) => `${c.label}: ${c.question}`) : [];

  for (const need of spec.requires) {
    const have = { door, tenancy, room, worker, application, request }[need];
    if (!have) return { ok: false, reason: `missing-${need}` };
  }

  const blanks = [];
  const line = (value, label) => {
    const [text, blank] = fill(value, label);
    if (blank) blanks.push(blank);
    return text;
  };
  // A legal value comes from the jurisdiction registry, which returns the
  // CITATION to check when nothing has been verified — never a number recalled
  // from memory. The place is the door's own state and city.
  const place = { state: door && door.state, city: door && door.city };
  const legal = (id) => {
    const v = legalValue(id, place);
    if (v.value) return v.value;
    // No statewide number exists; this is the house's own promise (DR-2276).
    if (id === 'entry-notice-hours' && v.citation) return LEASE_TERMS.entryNotice;
    blanks.push(v.citation ? `${id} (${v.citation})` : id);
    return v.blank;
  };

  const label = door ? [door.property_label || door.display_name, door.unit_label || door.unit].filter(Boolean).join(' · ') : null;
  // The whole address, when the home's own record has it (home-place.js).
  const property = (door && door.fullAddress) || label;
  const lines = [COUNSEL_LINE, ''];

  if (spec.regulated) lines.push(`REGULATED — ${spec.regulated}`, '');

  lines.push(`POE PROPERTIES — ${spec.title.toUpperCase()}`, '');
  // Every paper carries the day it was written; the past-due notice has its own line.
  if (records.today && id !== 'notice-late-rent') lines.push(`Date: ${dateOf(records.today)}`, '');

  switch (id) {
    case 'lease-by-room':
    case 'lease-whole-unit': {
      // THE ACTUAL CONTRACT (2026-08-28). This used to be ten lines — property,
      // tenant, term, rent, deposit — which is a cover sheet, not something
      // anybody can sign. Darrell: "I need usable documents... obviously... not
      // just fake data... preloaded with the default contract we will use unless
      // we update it." The body now comes from lease-template.js: the instance's
      // own saved lease if it has one, the preloaded default otherwise.
      //
      // Statutory periods are NOT written into that template. They arrive here
      // as legal() lookups that print a cited blank until a human verifies them
      // for this door's state and city — so a draft says "confirm against 765
      // ILCS 710" rather than a number recalled from nowhere.
      const inForce = leaseInForce(records.leaseTemplate);
      const byRoom = id === 'lease-by-room';
      const own = room || {};
      // A co-renter pays for a room with the utilities in it; a family pays its own.
      const values = { ...LEASE_TERMS, ...(byRoom ? ROOM_TERMS : {}), ...(records.leaseTerms || {}) };
      const rendered = renderLease(inForce.template, {
        value: (name) => {
          switch (name) {
            case 'property': return byRoom ? `${own.name || '[which room]'}, a private bedroom at ${property}, with shared use of the ${ROOM_DEFAULTS.shared}` : property;
            case 'tenant': return byRoom ? own.tenant : tenancy.tenant_name;
            case 'leaseStart': return dateOf(tenancy.lease_start);
            case 'leaseEnd': return dateOf(tenancy.lease_end);
            case 'rent': return money(byRoom ? own.monthly_rent || ROOM_DEFAULTS.monthlyRent : tenancy.monthly_rent);
            case 'deposit': return money(byRoom ? own.deposit : tenancy.deposit);
            default: return values[name] ?? null;
          }
        },
        legal: (id) => {
          const v = legalValue(id, place);
          if (!v.value && v.citation && id === 'entry-notice-hours') return { text: LEASE_TERMS.entryNotice, blank: null };
          return v.value
            ? { text: v.value, blank: null }
            : { text: v.blank, blank: v.citation ? `${id} (${v.citation})` : id };
        },
      });
      for (const b of rendered.blanks) blanks.push(b);
      lines.push(
        inForce.source === 'default'
          ? `Template: PoeTech default ${inForce.version} \u2014 ${TEMPLATE_STATUS.note}`
          : 'Template: this instance\u2019s own saved lease.',
        '',
        ...rendered.lines,
        ...(byRoom ? ROOM_CLAUSES : []),
      );
      if (byRoom && !own.name) blanks.push('which room');
      break;
    }
    case 'pet-addendum': {
      // THE WRITTEN APPROVAL (pet-policy.js, requirement 1). The animal's own
      // facts are blanks a person fills, because the app holds no pet record
      // yet; the charges are the policy's, worked out for one pet and for two
      // so nobody does the sum by hand.
      const one = petCharges(1);
      const two = petCharges(PET_POLICY.maxPets);
      lines.push(
        `Property: ${line(property, 'property address')}`,
        `Tenant: ${line(tenancy.tenant_name, 'tenant name')}`,
        `Pet policy: ${PET_POLICY_VERSION}`,
        '',
        'This addendum is part of the lease. It is the written approval the lease requires before an animal comes to the Premises, and it approves only the animal named here.',
        '',
        'Animal approved: [name, kind, breed, color, age and weight]',
        'Vaccination record seen on: [date]',
        'Renter’s insurance covering this pet: [insurer and policy number]',
        '',
        `Refundable pet deposit: $${one.deposit} for one approved pet, $${two.deposit} for ${two.count}.`,
        `Pet rent: $${one.monthly} per month for one approved pet, $${two.monthly} for ${two.count}, due with the rent.`,
        `No more than ${PET_POLICY.maxPets} approved pets at a time. Suggested weight limit for a dog: ${PET_POLICY.dogWeightLimitLbs} lbs.`,
        `Whether the law limits a pet deposit or counts it with the security deposit: ${legal('pet-deposit-rules')}`,
        '',
        'What the tenant agrees to:',
        ...PET_REQUIREMENTS.map((r) => `• ${r}`),
        '',
        ASSISTANCE_ANIMAL_NOTICE,
        '',
        'Landlord: Poe Properties LLC   Date: ______________',
        `Tenant: ${line(tenancy.tenant_name, 'tenant name')}   Date: ______________`,
      );
      blanks.push('the animal approved', 'vaccination record date', 'renter’s insurance covering the pet');
      break;
    }
    case 'house-rules':
      lines.push(
        `House: ${line(property, 'house address')}`,
        '',
        'Shared living room and bathrooms are everyone’s — leave them the way you would want to find them.',
        'Quiet hours, guests, parking and cleaning rotation: [agreed by the house and written here before anyone moves in]',
        'Anything broken in a shared space is reported in the app, so the whole house can see it is being handled.',
      );
      blanks.push('house-agreed rules');
      break;
    case 'move-in-condition':
    case 'move-out-deposit':
      lines.push(
        `Property: ${line(property, 'property address')}`,
        `Tenant: ${line(tenancy.tenant_name, 'tenant name')}`,
        `${id === 'move-in-condition' ? 'Moved in' : 'Moved out'}: ${line(dateOf(movedOn(id, records)), id === 'move-in-condition' ? 'day they moved in' : 'day they moved out')}`,
        '',
        'Room by room, with photographs taken the same day and filed on this home in the app.',
        ...CONDITION_ROOMS.map((r) => `${r}: [${r.toLowerCase()} condition]`),
        'Keys and remotes: [how many keys and remotes]',
        ...(id === 'move-out-deposit' ? ['',
          `Deposit held: ${line(money(tenancy.deposit), 'deposit')}`,
          `Deadline to return it: ${legal('deposit-return-days')}`,
          `Deadline for the itemized statement: ${legal('deposit-itemization-days')}`,
          `Interest owed: ${legal('deposit-interest')}`,
          'Itemized: [each deduction, what it was for, and what it cost]',
          'Returned: [amount returned] by [how it was returned] on [date returned]'] : []),
      );
      if (id === 'move-out-deposit') blanks.push('itemized deductions', 'amount returned');
      break;
    case 'notice-entry':
      lines.push(
        `Property: ${line(property, 'property address')}`,
        `Tenant: ${line(tenancy.tenant_name, 'tenant name')}`,
        `Advance notice: ${legal('entry-notice-hours')}, except in an emergency.`,
        'Day of entry: [date of entry]',
        'Time of entry: [time of entry]',
        'Reason: [repair, inspection, or showing]',
        'Who is coming: [who is coming]',
      );
      blanks.push('date of entry', 'time of entry', 'reason', 'who is coming');
      break;
    // Darrell, 2026-12-24: "we work with and have worked with tenants to help them weather the storm."
    case 'rent-plan':
      lines.push(
        `Tenant: ${line(tenancy.tenant_name, 'tenant name')}`,
        `Home: ${line(property, 'address')}`,
        `Monthly rent: ${line(money(tenancy.monthly_rent), 'monthly rent')}`,
        ...(tenancy.lease_start ? [`With us since: ${dateOf(tenancy.lease_start)}`] : []),
        '',
        'What happened: [what happened]',
        'What Tenant is doing about it: [what the tenant is doing about it]',
        '',
        `Rent behind today: ${line(money(records.pastDue), 'rent behind today')}`,
        'Tenant pays: [how much and on which days]',
        'All caught up by: [day it is all caught up]',
        '',
        'Life has hard times, and we understand that. We are carrying part of this so that Tenant can get back on their feet. We still pay for this home every month, so this plan has an end. What we need is communication, cooperation and real effort.',
        '',
        'Until then, Tenant tells us right away if anything changes, good or bad. We will look at it again together on [day we talk again].',
        'While Tenant keeps this plan, Landlord does not start a court case over the rent it covers.',
        'The rent is still owed. This plan does not lower it, and it does not change the rest of the lease.',
        'If the plan is not kept, Landlord may go back to the lease and the notice the law requires.',
        '',
        'Tenant: ______________________   Date: ____________',
        'Landlord: ______________________   Date: ____________',
        '',
        'Poe Properties LLC',
      );
      blanks.push('what happened', 'what the tenant is doing about it', 'how much and on which days', 'day it is all caught up', 'day we talk again');
      break;
    case 'notice-late-rent':
      lines.push(
        `Date: ${line(dateOf(records.today), 'date')}`,
        `Tenant: ${line(tenancy.tenant_name, 'tenant name')}`,
        `Home: ${line(property, 'address')}`,
        `Rent past due: ${line(money(records.pastDue ?? tenancy.monthly_rent), 'amount past due')}`,
        'For: [which month or months]',
        '',
        'Please pay the full amount within [5 days or 30 days] after you receive this notice.',
        'If the full amount is not paid by then, your lease may be ended and we may ask the court for possession of the home.',
        'ONLY FULL PAYMENT of the rent asked for here stops this notice. A part payment does not, unless we agree in writing to go on with the lease.',
        '',
        `What the law requires: ${legal('late-rent-cure-days')}.`,
        '',
        'This is a notice, not a threat. If something happened, tell us in the app. The conversation is on the record and we would rather work it out.',
        '',
        'Poe Properties LLC',
      );
      blanks.push('which month or months', '5 days or 30 days');
      break;
    case 'application-approved':
      lines.push(
        `Applicant: ${line(application.applicant_name, 'applicant name')}`,
        '',
        'Your application is approved. Next: the lease, the deposit, and a move-in date that works for you.',
        'Once you are on the lease, the app is where you report anything broken, message us, and see our updates on the work and when it is expected to be done.',
      );
      break;
    case 'application-declined':
      lines.push(
        `Applicant: ${line(application.applicant_name, 'applicant name')}`,
        '',
        `Thank you for applying. ${NOT_SELECTED}`,
        'You are welcome to apply for another home.',
        '',
        'Poe Properties LLC',
      );
      break;
    case 'report-notice':
      lines.push(
        `Applicant: ${line(application.applicant_name, 'applicant name')}`,
        '',
        'A report from a consumer reporting agency was part of our decision on your application. The law gives you these rights:',
        ...FCRA_RIGHTS.map((r) => `• ${r}`),
        '',
        'The consumer reporting agency did not make this decision and cannot tell you why it was made.',
        'Agency contacted: [name, address and phone of the agency actually used]',
        'If a credit score was used: [the score, its range, its date, and the main things that lowered it, from the report]',
      );
      blanks.push('consumer reporting agency details', 'the credit score, if one was used');
      break;
    case 'contractor-1099':
      lines.push(
        `Contractor: ${line(worker.name || worker.display_name, 'contractor name')}`,
        `Trade: ${line(worker.trade || worker.role, 'trade')}`,
        '',
        'Work is offered job by job; the contractor decides which jobs to accept, sets their own hours, and supplies their own tools.',
        'Pay is per job at the amount agreed before the work starts. Poe Properties does not withhold taxes; a 1099 is issued for the year.',
        'Jobs are documented in the app — fixed, or not fixed and why — and that record is the contractor’s protection as much as ours.',
      );
      break;
    case 'work-order':
      lines.push(
        `Property: ${line(property, 'property address')}`,
        `What is wrong: ${line(request.title, 'description')}`,
        `Priority: ${line(request.priority, 'priority')}`,
        `Reported: ${line(dateOf(request.created_at), 'date reported')}`,
        `Assigned to: ${line(request.assigned_to_label, 'worker')}`,
        '',
        'Close it in the app with Fixed, or Not fixed and the reason — that is what makes the timeline true later.',
      );
      break;
    default:
      break;
  }

  return {
    ok: true, needsAPick: PICKED.includes(id),
    id, title: spec.title,
    lines, blanks, before,
    regulated: spec.regulated,
    // Per-party acknowledgment, timestamped — "they were told", on the record
    // (DR-0101 §7). The document is not acknowledged until a person does it.
    acknowledgment: { required: true, by: null, at: null },
  };
}

/** Which documents THIS door can produce right now, and what each still needs. */
export function availableDocuments(records = {}) {
  return DOCUMENT_SET.map((spec) => {
    const built = buildDocument(spec.id, records);
    return {
      id: spec.id, title: spec.title, why: spec.why, regulated: spec.regulated,
      ready: built.ok,
      reason: built.ok ? '' : built.reason,
      blanks: built.ok ? built.blanks : [],
    };
  });
}

/** Record that a party read and acknowledged a document. Both facts required. */
export function acknowledge(doc, { by, at } = {}) {
  if (!doc || !doc.ok) return { ok: false, reason: 'no-document' };
  if (!String(by || '').trim()) return { ok: false, reason: 'no-one-named' };
  if (!at) return { ok: false, reason: 'no-date' };
  return { ok: true, document: { ...doc, acknowledgment: { required: true, by: String(by).trim(), at } } };
}
