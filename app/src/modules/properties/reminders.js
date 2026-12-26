// What the app watches for and says by itself (DR-2310). Darrell, 2026-12-24:
// "automatically trigger things if we don't show any money that came in, or if we
// don't show that anybody put any information in". The words start here and are
// the family's to change; {name}, {home} and {about} are filled in for each home.
//
// A reminder about money never says "you did not pay". It says what we show, and
// asks, because the record can be the thing that is missing.
export const REMINDERS = Object.freeze([
  {
    kind: 'rent-soon',
    to: 'tenants',
    label: 'Rent is coming up',
    when: (n) => `${n} days before the 1st`,
    days: 3,
    words:
      'Hi {name}, a friendly reminder that {about} rent for {home} is due on the 1st. If anything is going to make it late, tell us early and we will work on it with you.',
  },
  {
    kind: 'rent-not-seen',
    to: 'tenants',
    label: 'We do not show rent yet',
    when: (n) => `${n} days after the 1st, when no payment is recorded for the month`,
    days: 4,
    words:
      'Hi {name}, we do not show {about} rent for {home} yet. If you already paid, thank you, and please tell us how and when so we can record it. If you have not, tell us what is going on and when you expect to pay. We can work with you when we know.',
  },
  {
    kind: 'rent-rest',
    to: 'tenants',
    label: 'The rest of the rent is due',
    when: (n) => `${n} days before the day they promised`,
    days: 1,
    words: 'Hi {name}, a reminder about the rest of the rent for {home}: {about}, by the day you gave us. If that day has changed, tell us here.',
  },
  {
    kind: 'form-waiting',
    to: 'tenants',
    label: 'Their form is not filled out',
    when: (n) => `${n} days after they start, once they have signed in`,
    days: 3,
    words:
      'Hi {name}, we still need your information for {home}: phone, emergency contact, vehicle and who lives with you. It takes a few minutes in the app, and it helps us reach you when it matters.',
  },
  {
    kind: 'lease-ending',
    to: 'tenants',
    label: 'The lease is ending',
    when: (n) => `${n} days before it ends`,
    days: 60,
    words: 'Hi {name}, your lease for {home} ends {about}. Would you like to stay? Tell us here and we will get the next one ready.',
  },
  {
    kind: 'tenant-waiting',
    to: 'us',
    label: 'A tenant is waiting on an answer',
    when: (n) => `${n} days with no reply from us`,
    days: 2,
    words: '{home} is waiting on an answer from us. The last message was: {about}',
  },
  {
    kind: 'job-quiet',
    to: 'us',
    label: 'A job has gone quiet',
    when: (n) => `${n} days with nothing new on it`,
    days: 5,
    words: 'Nothing new on a job at {home}: {about}. It is with {name}.',
  },
]);

/** The rules as saved, over the ones we start with. */
export const withSaved = (rows = []) =>
  REMINDERS.map((r) => {
    const s = rows.find((x) => x.kind === r.kind);
    return { ...r, on: Boolean(s?.is_on), days: s?.days ?? r.days, words: s?.words || r.words, leaveOut: s?.leave_out || [] };
  });
