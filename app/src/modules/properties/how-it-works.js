// How every kind of work in Poe Properties goes: where to do it, what happens next, who is told, and why it works that way (DR-2701).
// Darrell, 2027-01-02: "a map of the system and how it works and why it works the way it works, so everybody knows where to go to get
// whatever type of work done." Each line names a tab by its id, so the name on the page is always the tab's own. `rings` names the bell
// each kind of news uses: how-it-works.test.js fails when a tab or a bell has no line here, so a new one cannot ship unexplained.
const row = (tab, want, next, why, rings = []) => Object.freeze({ tab, want, next, why, rings });

const OFFICE = [
  row('overview', 'See what needs me today', 'Every home is on one page, with what needs you first.', 'One look tells you where to start.'),
  row(
    'doors',
    'Find a home, change it, or list it for rent',
    'Pick the home. Every other tab then shows that home.',
    'One home, one record: change it once and it is right everywhere.'
  ),
  row(
    'thread',
    'Write to a tenant, or answer one',
    'It goes to the tenant of that home and nobody else who rents from us. When they write, the owners and that home’s managers are told. It stays at the top of every page until somebody answers. Messages with tenants who moved out are kept under their names.',
    'One place for every word, so nobody has to ask what was said.',
    ['message', 'reminders', 'home-ask']
  ),
  row(
    'history',
    'Read everything that happened at a home, or write down what happened',
    'Your note joins every message, job and payment at this home, newest first, and each says whose time it was. A tenant never reads our notes.',
    'The next person knows what happened without calling you.'
  ),
  row(
    'gallery',
    'Add or find a home’s pictures',
    'A picture marked Listing can be seen by the public. Every other kind stays with us.',
    'People rent what they can see, and a dated picture settles a question later.'
  ),
  row(
    'applications',
    'Read who applied, and say yes or no',
    'The owners and managers are told when one comes in. The person who applied sees where it stands on their own page.',
    'Everybody is looked at the same way, and nobody is left wondering.',
    ['application', 'tenant-form', 'application-moved', 'application-message', 'home-question']
  ),
  row(
    'timeline',
    'See every tenant a home has had',
    'The same things as History, put under each person who lived there, and what happened between them.',
    'A home’s story does not start over with each tenant.'
  ),
  row('calendar', 'See what is coming at every home', 'Work, stays, moves and leases ending, by day.', 'Nothing with a date is a surprise.'),
  row(
    'rent',
    'Write down a payment, or confirm one',
    'A tenant says they paid; you confirm it came. Then it counts.',
    'Two people agree on every payment, so the record can be trusted.'
  ),
  row('board', 'See what is broken at a home', 'Each work order stays here until it is fixed.', 'Nothing is forgotten because a text was missed.'),
  row(
    'dispatch',
    'Send a worker',
    'The job is theirs as soon as you choose them, and they are told. You are told when they answer.',
    'One person holds each job, and everybody can see who.',
    ['work']
  ),
  row('rooms', 'List the rooms in a home', 'Each room holds its own pictures and work.', 'A worker knows which room before they get there.'),
  row('files', 'Keep a paper for a home', 'It stays with the home.', 'You find it where you would look for it.'),
  row(
    'systems',
    'Write down the furnace, the roof, the water heater',
    'Its age and every repair stay with it.',
    'You see what will need money before it breaks.'
  ),
  row('energy', 'See what a home’s meter recorded', 'It is read from the power company’s own file.', 'A number from the meter, not a guess.'),
  row('stays', 'Say yes or no to a short stay', 'The nights are held, and the guest gets the answer.', 'Two people are never given the same night.'),
  row('readiness', 'Get a home ready for guests', 'It lists what is left to do and what it costs.', 'You know when it is ready, and why not yet.'),
  row(
    'people',
    'Bring somebody in, or take away their access',
    'A tenant, a manager or a worker sees only what you give them. Taking it away ends it at once.',
    'Each person gets what they need and no more.'
  ),
  row(
    'cameras',
    'Share a camera, or stop sharing it',
    'Only the people you choose see it, for as long as you say.',
    'A camera at a home is private to that home.'
  ),
  row(
    'documents',
    'Make a lease, a notice or a letter',
    'It fills in from the home’s own record, and can be sent to sign.',
    'The same facts are never typed twice.'
  ),
  row('wall', 'Approve a picture a tenant shared', 'Nothing is public until you say yes.', 'It is their life, and your name on the wall.'),
  row('development', 'Plan a build from the ground up', 'The budget, the steps and what it is worth, together.', 'You see the whole cost before you start.'),
  row('plan', 'See what this app does not do yet', 'Each thing has its reason.', 'You are never told something works when it does not.'),
  row('jobs', 'See the jobs given to me', 'Give the day you expect to be done; the office is told.', 'Everybody plans around the same day.', ['work']),
  row('document', 'Say a job is fixed, or why not', 'It goes on the home’s record with your picture.', 'Your work is on the record with your name.'),
];
const WORKER = [
  row(
    'jobs',
    'See the jobs given to me',
    'You are told when one is yours. Give the day you expect to be done; the office is told.',
    'Everybody plans around the same day.',
    ['work']
  ),
  row('document', 'Say a job is fixed, or why not', 'It goes on the home’s record with your picture.', 'Your work is on the record with your name.'),
  row('calendar', 'See my jobs by day', 'The day we asked for, and the day you gave.', 'You see a full week before you say yes.'),
  row('doors', 'Find the home I am sent to', 'The homes you have work at, with their pictures.', 'You know the place before you get there.'),
  row('gallery', 'Add before and after pictures', 'Choose the room and say what it shows.', 'A picture shows the work was done.'),
  row('history', 'See what this home has needed before', 'What was done, and when.', 'You do not find out twice.'),
  row('thread', 'Tell the office something', 'It goes to the office, never to the tenant.', 'The office finds out what is true and tells the tenant.', [
    'message',
  ]),
  row('cameras', 'Ask for a camera at the home', 'The owners decide, and for how long.', 'A camera at a home is private to that home.'),
];
const TENANT = [
  row(
    'thread',
    'Write to Poe Properties',
    'The owners and the managers of your home are told. No other tenant can read it.',
    'One place for every word, so nothing is lost.',
    ['message']
  ),
  row('work', 'Say something is broken', 'We see it, send somebody, and you can watch it move.', 'You never have to wonder if we know.'),
  row('rent', 'Say I paid, or see what I paid', 'You say it, we confirm it came, and both are on the record.', 'You always have proof.'),
  row('door', 'See my home, my dates, and who to reach', 'You can change how we reach you.', 'We can only help if we can find you.'),
  row('papers', 'Read or sign my lease and papers', 'What needs your name is at the top.', 'Your papers are yours to keep.'),
  row(
    'history',
    'See everything that happened since I moved in',
    'Messages, work and payments in order. Nothing from before you.',
    'We both read the same record.'
  ),
  row('notices', 'Read a notice from Poe Properties', 'It stays here, with its date.', 'You can always find it again.'),
  row('pictures', 'See the pictures of my home', 'The ones shared with your home.', 'You know what it looked like.'),
  row('cameras', 'See a camera shared with my home', 'Only what is shared with your home.', 'A camera at a home is private to that home.'),
  row('wall', 'Share a picture of life here', 'Nobody else sees it until we both say yes.', 'It is your life, so you choose.'),
];
const FACES = Object.freeze({ tenant: TENANT, household: TENANT, field_worker: WORKER });
export const linesFor = (role) => FACES[role] || OFFICE;
export const everyLine = () => [...new Set([...OFFICE, ...WORKER, ...TENANT])];

/** The lines this person can use: only for tabs they hold, by the tab's own name. */
export function howItWorks(role, tabs = [], find = '') {
  const at = new Map(tabs.filter((t) => !t.locked).map((t) => [t.id, t.label]));
  const words = String(find).toLowerCase().split(/\s+/).filter(Boolean);
  return linesFor(role)
    .filter((l) => at.has(l.tab))
    .map((l) => ({ ...l, label: at.get(l.tab) }))
    .filter((l) => words.every((w) => `${l.want} ${l.next} ${l.label}`.toLowerCase().includes(w)));
}

/** A home from empty to rented and back: each step and the tab it happens on. */
export const THE_ROAD = Object.freeze([
  ['The home is listed', 'doors'],
  ['Somebody applies', 'applications'],
  ['We say yes, and they sign', 'documents'],
  ['They come into the app', 'people'],
  ['They pay', 'rent'],
  ['They write, and we answer', 'thread'],
  ['Something breaks', 'board'],
  ['A worker fixes it', 'dispatch'],
  ['All of it is kept', 'history'],
]);

/** What a tenant sees of us, and what they never do. Read live as a tenant on 2027-01-02: her own home's rows, and nobody else's. */
export const TENANT_SEES = Object.freeze([
  'Their own home, lease dates and rent',
  'The messages between them and us, from the day the home became theirs',
  'Their own work orders, payments, papers and notices',
  'The listing pictures of their home, and any camera you shared with it',
  'The contact information they gave us',
]);
export const TENANT_NEVER_SEES = Object.freeze([
  'Any other tenant, their messages, or what they pay',
  'Our notes about the home or about them, and Team talk',
  'Who applied, and why anybody was told no',
  'What happened at the home before them',
  'Our money, our other homes’ records, or whose phone rings',
]);
