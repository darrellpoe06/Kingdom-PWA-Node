// Words to start from, and the names filled in, for a message to one tenant, a few or all
// (DR-2395). {name} and {home} are filled in for each one by the database (0404).
//
// The late ones say what our record shows and ask, because the record can be the thing that
// is missing. A fee is only the one their own lease states, so its amount is left to write.
export const BLANK = '____';
export const STARTERS = Object.freeze([
  {
    key: 'late',
    label: 'Rent is late',
    why: 'late',
    words:
      'Hi {name}, we do not show this month’s rent for {home} yet. If you already paid, thank you, and please tell us how and when so we can record it. If not, tell us when you expect to pay and we will work with you.',
  },
  {
    key: 'late-fee',
    label: 'Late fee',
    why: 'late',
    words: `Hi {name}, this month’s rent for {home} is late, so the late fee in your lease applies: $${BLANK}. If you already paid on time, tell us how and when and we will correct our record. If something is going on, tell us here.`,
  },
  {
    key: 'rest',
    label: 'The rest of the rent',
    why: 'owes-rest',
    words: `Hi {name}, thank you for what you paid on {home}. We still show $${BLANK} left. When can you pay the rest?`,
  },
  {
    key: 'form',
    label: 'Their form',
    why: 'no-form',
    words: 'Hi {name}, we still need your information for {home}: phone, emergency contact, vehicle and who lives with you. It takes a few minutes in the app.',
  },
  {
    key: 'visit',
    label: 'We need to come in',
    why: null,
    words: `Hi {name}, we need to come into {home} on ${BLANK}, between ${BLANK}, to ${BLANK}. If that time does not work, tell us here.`,
  },
]);

/** The quick picks, from why each home is on the list. Only the ones with somebody in them show. */
export const QUICK = Object.freeze([
  ['late', 'Rent not showing'],
  ['owes-rest', 'Still owe the rest'],
  ['no-form', 'No form yet'],
  ['lease-ending', 'Lease ending'],
  ['not-signed-in', 'Not signed in'],
  ['no-ring', 'Phone will not ring'],
]);
export const quickPicks = (whys = [], homes = []) => {
  const here = new Set(homes.map((h) => h.id));
  return QUICK.map(([key, label]) => ({ key, label, ids: [...new Set(whys.filter((w) => w.why === key && here.has(w.tenancy_id)).map((w) => w.tenancy_id))] }));
};

/** What to say beside a home about reaching them: a ring, or a text. '' until the database has answered (DR-2402). */
export const howTheyHear = (home, whys = []) => {
  if (home.signedIn === false) return 'has not signed in';
  const w = whys.find((x) => x.tenancy_id === home.id && (x.why === 'rings' || x.why === 'no-ring'))?.why;
  return w === 'rings' ? 'phone will ring' : w === 'no-ring' ? 'phone will not ring' : '';
};
export const needsAText = (home, whys) => /not/.test(howTheyHear(home, whys));

/** The same filling in the database does, for a text and for the look before sending. */
export const fillIn = (body, home = {}) =>
  String(body || '')
    .replaceAll(
      '{name}',
      String(home.who || '')
        .trim()
        .split(/\s+/)[0] || 'there'
    )
    .replaceAll('{home}', home.home || 'your home');
export const hasBlank = (body) => String(body || '').includes(BLANK);
