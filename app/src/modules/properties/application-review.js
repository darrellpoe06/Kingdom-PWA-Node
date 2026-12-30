// =============================================================================
// application-review — how we evaluate an applicant, the same way every time
// (DR-2283)
// =============================================================================
// Darrell, 2026-12-23: "The process should be to call the landlord, call the
// references, and take notes about everything that they say. Ask questions,
// specific questions about the history and how they know each other in the
// timeline. Ask specific questions about how the customers' relationship skills
// are, what they did in the past and what they did not do in the past based on
// what they've reported on the documentation".
//
// Every question stands beside what the applicant wrote, so the person calling
// can hear whether the two agree. The questions are the same for everyone; only
// the answers they are checked against differ. That sameness is the fairness
// (DR-0101 §7), and it is why nobody is asked to make questions up on a call.
// Pure.
// =============================================================================
import { FIVE_YEARS, HOMES, monthsAt, monthsCovered } from './intake.js';

const text = (v) => (Array.isArray(v) ? v.filter(Boolean).join(', ') : String(v ?? '')).trim();
const NOBODY = /^\s*(none|no|nobody|n\/?a|self|owner)\b/i;

const day = (v) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(text(v));
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : text(v);
};
const dates = (a, sec) => {
  const i = day(a[`${sec}.dateIn`]);
  const o = day(a[`${sec}.dateOut`]);
  return i || o ? `${i || 'no move-in date given'} to ${o || 'now, or no date given'}` : '';
};
const place = (a, sec) =>
  ['street', 'city', 'state']
    .map((k) => text(a[`${sec}.${k}`]))
    .filter(Boolean)
    .join(', ');
const money = (v) => (text(v) ? `$${text(v).replace(/^\$/, '')} a month` : '');
const Q = (id, ask, reported = '') => ({ id, ask, reported });

const yes = (v) => text(v).toLowerCase() === 'yes';
const PAID_AS = { always: 'Always on time', once: 'Late once or twice', often: 'Late more than twice' };
const paidAs = (a, sec) =>
  [PAID_AS[text(a[`${sec}.paidOnTime`])], yes(a['rentalHistory.late']) && `Late in the last five years: ${text(a['rentalHistory.lateDetail']) || 'yes'}`]
    .filter(Boolean)
    .join('. ');
const told = (a, k, words) =>
  text(a[`rentalHistory.${k}`]) ? (yes(a[`rentalHistory.${k}`]) ? `Yes to ${words}. ${text(a[`rentalHistory.${k}Detail`])}`.trim() : `No to ${words}`) : '';
const landlordQuestions = (a, sec) => [
  Q('beds', 'How many bedrooms does it have, and who pays for the water and the lights? (A landlord knows.)'),
  Q('owns', 'Do you own that home, or do you manage it for the owner? Who is the owner?', place(a, sec)),
  Q('know', 'How do you know them? Are you family or friends as well as their landlord?'),
  Q('address', 'Which home did they rent from you?', place(a, sec)),
  Q('dates', 'When did they move in, and when did they leave? Are they still there?', dates(a, sec)),
  Q('rent', 'What was the rent each month?', money(a[`${sec}.monthlyRent`])),
  Q('paid', 'Did they pay on time? How many times were they late, and what did they do about it?', paidAs(a, sec)),
  Q('told', 'When something was broken, or they were going to be late, how did they let you know?'),
  Q(
    'treated',
    'How did they treat you, the neighbors, and anyone who came to do work? Were there ever complaints about noise?',
    told(a, 'noise', 'complaints about noise')
  ),
  Q('kept', 'How did they keep the home? Was anything left damaged or unpaid?', told(a, 'damage', 'being charged for damage')),
  Q(
    'evict',
    'Did you ever ask them to leave, or go to court with them?',
    yes(a['background.evicted']) ? 'Yes to an eviction, or leaving money owed' : text(a['background.evicted']) ? 'No eviction, and no money owed' : ''
  ),
  Q('did', 'What did they do well?'),
  Q('didnot', 'What did they agree to that they did not do?'),
  Q('leaving', 'Why are they leaving, and did they give you notice?', text(a[`${sec}.reasonForLeaving`])),
  Q('now', 'Do they owe you anything today? Is there a notice, or a court date?'),
  Q('again', 'Would you rent to them again? Why, or why not?'),
];

// THE TAX RECORD (Darrell, 2026-12-23: "Look and see who pays the taxes at the last
// location and make sure the landlord is the landlord"). Each county's own page.
// It is opened, not read by the app: neither county publishes a way for another
// program to ask, and the City of Champaign's parcel service wants a login.
const COUNTIES = [
  {
    name: 'Champaign County',
    url: 'https://champaignil.devnetwedge.com/',
    cities: /^(champaign|urbana|savoy|rantoul|mahomet|st\.? joseph|tolono|fisher|philo|sidney|homer|ogden|gifford|thomasboro|sadorus|ivesdale|pesotum)$/i,
  },
  {
    name: 'Vermilion County',
    url: 'https://vermilionil.devnetwedge.com/',
    cities:
      /^(danville|hoopeston|georgetown|tilton|westville|catlin|oakwood|rossville|ridge farm|belgium|fairmount|fithian|potomac|bismarck|sidell|indianola)$/i,
  },
];
export function taxRecordPlace(a = {}, sec = 'currentAddress') {
  const city = text(a[`${sec}.city`]);
  const known = COUNTIES.find((c) => c.cities.test(city));
  if (known) return { name: `${known.name} tax records`, url: known.url };
  const where = [city, text(a[`${sec}.state`]) || 'Illinois'].filter(Boolean).join(' ');
  return {
    name: `the county tax records for ${where}`,
    url: `https://www.google.com/search?q=${encodeURIComponent(`${where} county property tax search official site`)}`,
  };
}

const NOT_A_NAME = new Set([
  'llc',
  'inc',
  'co',
  'corp',
  'company',
  'ltd',
  'trust',
  'trustee',
  'the',
  'and',
  'properties',
  'property',
  'rentals',
  'rental',
  'management',
  'homes',
  'realty',
  'mr',
  'mrs',
  'ms',
  'jr',
  'sr',
]);
const nameWords = (v) =>
  text(v)
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !NOT_A_NAME.has(w));
/** 'same' when a name in one is in the other; 'differs' when none is; '' when either is missing. */
export function ownerMatches(landlord, owner) {
  const a = nameWords(landlord);
  const b = new Set(nameWords(owner));
  if (!a.length || !b.size) return '';
  const last = a[a.length - 1];
  return b.has(last) || a.filter((w) => b.has(w)).length >= 2 ? 'same' : 'differs';
}

const REFERENCES = ['references', 'secondReference', 'thirdReference', 'fourthReference'];
/** 33 -> "2 years 9 months" */
export const span = (n) =>
  [n >= 12 ? `${Math.floor(n / 12)} year${n >= 24 ? 's' : ''}` : '', n % 12 || !n ? `${n % 12} month${n % 12 === 1 ? '' : 's'}` : ''].filter(Boolean).join(' ');

/** Where the application itself leaves a question. Each is asked, never assumed. */
export function gapsIn(a = {}) {
  const out = [];
  const left = Date.parse(text(a['previousAddress.dateOut']));
  const came = Date.parse(text(a['currentAddress.dateIn']));
  if (Number.isFinite(left) && Number.isFinite(came) && came - left > 45 * 86400000) {
    out.push(
      Q(
        'gap',
        'Where did you live in between?',
        `Left the earlier home ${day(a['previousAddress.dateOut'])}, moved into this one ${day(a['currentAddress.dateIn'])}`
      )
    );
  }
  if (!text(a['currentAddress.landlordName'])) out.push(Q('no-landlord', 'Who do you rent from now, and what is their number?', 'No landlord written down'));
  else if (NOBODY.test(text(a['currentAddress.landlordName'])))
    out.push(Q('no-landlord', 'Who do you live with now, and who has rented to you before?', `Landlord: ${text(a['currentAddress.landlordName'])}`));
  const nums = [...HOMES.map((h) => `${h}.landlordPhone`), ...REFERENCES.map((k) => `${k}.phone`), 'applicant.cellPhone', 'income.supervisorPhone']
    .map((k) => text(a[k]).replace(/\D/g, '').slice(-10))
    .filter((n) => n.length === 10);
  if (new Set(nums).size < nums.length)
    out.push(
      Q('same-number', 'Two of the people you listed have the same phone number. Who answers it?', 'The same number is written for more than one person')
    );
  const covered = monthsCovered(a);
  if (text(a['currentAddress.dateIn']) && covered < FIVE_YEARS)
    out.push(
      Q('five-years', 'Who else have you rented from in the last five years, and what are their numbers?', `The homes written down cover ${span(covered)}`)
    );
  for (const [k, words] of [
    ['late', 'paying rent late'],
    ['damage', 'being charged for damage'],
    ['noise', 'complaints about noise'],
  ]) {
    if (yes(a[`rentalHistory.${k}`]))
      out.push(Q(`about-${k}`, `You told us about ${words}. What happened, and what has changed since?`, text(a[`rentalHistory.${k}Detail`]) || 'Yes'));
  }
  if (text(a['background.evicted']).toLowerCase() === 'yes')
    out.push(
      Q(
        'evicted',
        'You told us about leaving a home owing money, or an eviction. What happened, and what has changed since?',
        text(a['background.evictedDetail']) || 'Yes'
      )
    );
  return out;
}

/** Everyone to call about one application, in the order we call them. */
export function callsFor(app = {}) {
  const a = app.answers || {};
  const moveIn = text(a['unit.startDate']);
  const list = [
    {
      id: 'applicant',
      who: 'The applicant',
      name: text(app.applicant_name),
      phone: text(app.applicant_phone),
      why: 'Tell them we have it, and settle anything the application leaves open.',
      questions: [
        Q('when', 'When do you need to move?', moveIn ? new Date(`${moveIn.slice(0, 10)}T12:00:00`).toLocaleDateString('en-US', { dateStyle: 'medium' }) : ''),
        ...gapsIn(a),
        Q('know-landlord', 'How do you know your landlord and the people you listed, and since when?'),
        Q('expect', 'What will they tell us about you?'),
        Q('questions', 'What do you want to ask us about the home?'),
      ],
    },
  ];
  HOMES.forEach((sec, i) => {
    const name = text(a[`${sec}.landlordName`]);
    const phone = text(a[`${sec}.landlordPhone`]);
    if (!(name && !NOBODY.test(name)) && !phone) return;
    const stayed = monthsAt(a, sec);
    const which = ['the home they rent now', 'the home before that', 'the home before that one', 'the first home they listed'][i];
    if (text(a[`${sec}.street`])) {
      list.push({
        id: `owner-${i + 1}`,
        record: taxRecordPlace(a, sec),
        landlord: name,
        who: `Who owns ${which}`,
        name: '',
        phone: '',
        why: `Look up ${place(a, sec)} before you call, so you know the landlord is the landlord.`,
        questions: [Q('owner', 'Whose name is on the tax record?', name), Q('parcel', 'Parcel number'),
          Q('owner-phone', 'Find the owner\u2019s number yourself: a sign, a listing, a web page. What is it?', phone), Q('billed', 'Where is the tax bill mailed?')],
      });
    }
    list.push({
      id: `landlord-${i + 1}`,
      who: `The landlord of ${which}`,
      name,
      phone,
      why: `${stayed ? `They lived there ${span(stayed)}. ` : ''}${i ? 'They have nothing to gain now, so their word weighs the most.' : 'If they want this tenant gone, they may praise them to move them along. Weigh it against the landlord before.'}`,
      questions: landlordQuestions(a, sec),
    });
  });
  REFERENCES.forEach((sec, i) => {
    if (!text(a[`${sec}.name`]) && !text(a[`${sec}.phone`])) return;
    list.push({
      id: `reference-${i + 1}`,
      who: `Reference ${i + 1}`,
      name: text(a[`${sec}.name`]),
      phone: text(a[`${sec}.phone`]),
      why: 'How they are with people, from somebody who has known them.',
      questions: [
        Q('know', 'How do you know them? If you are family, how are you related?', text(a[`${sec}.relationship`])),
        Q('lives', 'Where do you live, and do they live with you?', text(a[`${sec}.address`])),
        Q('since', 'How long have you known them, and how often do you see them now?'),
        Q(
          'homes',
          'Where have they lived in the last five years, and who did they rent from?',
          HOMES.map((h) => [place(a, h), text(a[`${h}.landlordName`]) && `rented from ${text(a[`${h}.landlordName`])}`].filter(Boolean).join(', '))
            .filter(Boolean)
            .join('. ')
        ),
        Q('trouble', 'Tell me about a time they had a disagreement with somebody. What did they do?'),
        Q('kept-word', 'What is something they said they would do, and did?'),
        Q('broke-word', 'What is something they said they would do, and did not?'),
        Q('bills', 'From what you have seen, how are they about paying what they owe?'),
        Q('else', 'What else should we know before we rent to them?'),
      ],
    });
  });
  if (text(a['income.employer']) || text(a['income.supervisorPhone'])) {
    list.push({
      id: 'work',
      who: 'Their work',
      name: text(a['income.supervisorName']) || text(a['income.employer']),
      phone: text(a['income.supervisorPhone']),
      why: 'Only what the applicant wrote. Many employers answer in writing, with the applicant\u2019s signed permission.',
      questions: [
        Q('works', 'Do they work there now, and what do they do?', [text(a['income.occupation']), text(a['income.employer'])].filter(Boolean).join(', ')),
        Q('start', 'When did they start?', day(a['income.startDate'])),
        Q('pay', 'Is the pay they wrote down about right?', money(a['income.monthlySalary'])),
      ],
    });
  }
  return list;
}

export const OUTCOMES = Object.freeze([
  { id: 'spoke', label: 'Spoke with them' },
  { id: 'no-answer', label: 'No answer' },
  { id: 'left-message', label: 'Left a message' },
  { id: 'would-not-say', label: 'They would not answer' },
]);
export const AGREES = Object.freeze([
  { id: 'same', label: 'Matches what they wrote' },
  { id: 'differs', label: 'Does not match' },
  { id: 'unsure', label: 'Not sure' },
]);

/** Settled by one conversation, or by being told they will not answer. */
const settled = (c) => c.outcome === 'spoke' || c.outcome === 'would-not-say';

export function reviewStands(app, calls = []) {
  const list = callsFor(app).map((c) => {
    const made = calls.filter((x) => x.application_id === app.id && x.contact === c.id);
    return { ...c, made, done: made.some(settled) };
  });
  const differs = list.flatMap((c) =>
    c.made.flatMap((m) =>
      Object.entries(m.answers || {})
        .filter(([, v]) => v?.agrees === 'differs')
        .map(([q, v]) => ({
          contact: c.who,
          ask: c.questions.find((x) => x.id === q)?.ask || q,
          reported: c.questions.find((x) => x.id === q)?.reported || '',
          said: v.said || '',
        }))
    )
  );
  const left = list.filter((c) => !c.done);
  const a = app.answers || {};
  const covered = monthsCovered(a);
  const history = `Landlord history: ${span(covered)}${covered < FIVE_YEARS ? ' of the five years we want' : ', the five years we want'}. References: ${REFERENCES.filter((k) => text(a[`${k}.name`])).length} of 4.`;
  return {
    history,
    list,
    left,
    differs,
    line: left.length
      ? `${list.length - left.length} of ${list.length} checks done. Next: ${left[0].who.charAt(0).toLowerCase()}${left[0].who.slice(1)}.`
      : `All ${list.length} checks are done. Ready to decide.`,
  };
}

const ten = (v) => text(v).replace(/\D/g, '').slice(-10);
/**
 * A landlord's number that turns up somewhere a landlord's should not: as an
 * applicant's own number, a reference or an emergency contact, here or on any
 * other application we hold, or under another landlord's name. Darrell,
 * 2026-12-24: applicants "put down a fake, or a landlord that will help them
 * scam us". It is a question to ask, never a finding.
 */
export function landlordNumberSeen(app = {}, applications = []) {
  const a = app.answers || {};
  const out = [];
  const numbersIn = (v) => (text(v).match(/\+?1?[\s.(-]*\d{3}[\s.)-]*\d{3}[\s.-]*\d{4}/g) || []).map(ten);
  for (const sec of HOMES) {
    const n = ten(a[`${sec}.landlordPhone`]);
    if (n.length !== 10) continue;
    const who = text(a[`${sec}.landlordName`]) || 'The landlord';
    const say = (where) => out.push(`${who}'s number is also ${where}.`);
    if (ten(app.applicant_phone) === n) say('the applicant\u2019s own number');
    if (numbersIn(a['emergency.name']).concat(ten(a['emergency.phone'])).includes(n)) say('their emergency contact');
    if (REFERENCES.some((r) => numbersIn(a[`${r}.name`]).concat(ten(a[`${r}.phone`])).includes(n))) say('one of their references');
    for (const o of applications) {
      if (!o?.id || o.id === app.id || ten(o.applicant_phone) === ten(app.applicant_phone)) continue;
      const b = o.answers || {};
      const year = o.created_at ? ` in ${new Date(o.created_at).getFullYear()}` : '';
      if (ten(o.applicant_phone) === n) say(`the number ${o.applicant_name} applied with${year}`);
      const other = HOMES.find((h) => ten(b[`${h}.landlordPhone`]) === n);
      if (other && ownerMatches(who, text(b[`${other}.landlordName`])) === 'differs') say(`on ${o.applicant_name}'s application${year}, as a landlord named ${text(b[`${other}.landlordName`])}`);
    }
  }
  return [...new Set(out)];
}

/**
 * The rent against what they say comes in. Darrell, 2026-12-24: "we just verify
 * if you're telling us the truth about affordability" and "we want sustainable
 * income from tenants". It is arithmetic, never a verdict: no share is called
 * too high here, and whether the pay was confirmed is said beside it.
 */
export function affordability(app = {}, rent = 0, calls = []) {
  const a = app.answers || {};
  const amount = (v) => Number((/\d[\d,]*(\.\d+)?/.exec(text(v)) || ['0'])[0].replace(/,/g, '')) || 0;
  const income = [].concat(a['income.monthlySalary'] ?? [], a['income.otherIncomeMonthly'] ?? []).reduce((sum, v) => sum + amount(v), 0);
  const due = Number(rent) || 0;
  if (!income) return { income: 0, share: null, line: 'They did not write down what comes in each month. Ask, so we know they can keep this home.' };
  const share = due ? Math.round((due / income) * 100) : null;
  const work = calls.filter((c) => c.application_id === app.id && c.contact === 'work' && c.outcome === 'spoke');
  const agrees = work.map((c) => c.answers?.pay?.agrees).filter(Boolean).pop();
  const checked = agrees === 'same' ? 'Their work confirmed it.' : agrees === 'differs' ? 'Their work did not confirm it. Ask them.' : 'Not confirmed yet: look at their pay stubs or call their work.';
  const says = `They wrote $${income.toLocaleString('en-US')} coming in each month.`;
  return { income, share, line: `${says} ${share === null ? 'No rent is set on this home.' : `The rent is ${share}% of it.`} ${checked}` };
}

/** The whole way, for whoever opens Applications. */
export const THE_WAY = Object.freeze([
  'Call the applicant. Tell them we have it, and settle anything it leaves open.',
  'Look at how long they stayed in each home. We want landlords for the last five years, and we need at least one.',
  'Look up who pays the taxes on each home. The landlord they named should be the owner, or work for the owner. If not, ask.',
  'Expect some landlords to be made up, or to praise a tenant they want gone. Find the owner\u2019s number yourself and call that one, not only the number on the application.',
  'Call every landlord. Ask first, and do not read them what the application says. The landlord before the last one has nothing to gain, so weigh that one the most. Ask what went wrong, and what they did about it.',
  'Call their references: four if they gave four, and two must be family. Ask how they know each other, since when, and how they treat people.',
  'Check that they told us the truth about what they can afford: work, pay and other income against the rent. A housing voucher is income like any other.',
  'We do not run credit checks, and we do not bring it up. If they ask, say we check what they wrote down.',
  'Write down what each person says as they say it, and mark whether it matches the application.',
  'Read it all together. Ask the applicant about anything that does not match before deciding.',
  'Compare everyone who applied for the home, by the same measures, and choose the least risky: can they afford it, did they tell the truth, and how did they leave the last places.',
  'When somebody meets the standard, ask if they have the first month\u2019s rent and the deposit. If not yet, approve them onto the waiting list with the day. The home goes to the first approved person who brings both, the same for everyone.',
  'Tell the rest one thing: another applicant was selected. Never give a reason, in writing or on the phone. The reason stays in our own record.',
]);

/** What Illinois and federal fair housing law keep out of the decision, so out of the call. */
export const NEVER_ASK =
  'Race, color, ancestry or where they are from; religion; sex, sexual orientation or gender identity; pregnancy, children or whether they are married; disability; age; military service; an order of protection; immigration status; an arrest that did not end in a conviction; or whether they use a voucher as a reason against them.';
