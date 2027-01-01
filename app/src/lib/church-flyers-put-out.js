// =============================================================================
// church-flyers-put-out — every flyer the church office sent out, by the day it was made for (DR-2667)
// =============================================================================
// Darrell 2027-01-01: "Put those flyers out... if there's multiple flyers, make it a multiple flyer day. You can see all of the ones
// that we put out that day... so that we can see what we've done and we can use it as inspiration. But at the same time, it pushes us
// out to the future."
//
// These went out as the picture in the church's emails and are not on its website. A flyer that is already on the calendar with its event
// (the website's, or one the office added) is not written here twice. New ones come in by the calendar itself, not by this list.
//   sunday  the flyer for that Sunday's 11:00 service; `title` says who or what
//   days    one flyer made for several days
//   lent    it only gives its picture to the event on the calendar; taken off there, it is gone here too
// =============================================================================
const S = (day, title, file = day) => ({ day, title, file, sunday: true });
const BISHOP = 'Senior Bishop Lloyd E. Gwin';
const MCCRAY = 'Pastor Ken McCray, guest speaker';
const fun = (day, what, note) => ({
  day,
  title: `Friday Family Fun Night: ${what}`,
  file: 'friday-family-fun-nights',
  clock: '18:00',
  clockTo: '20:00',
  note,
});

export const PUT_OUT = Object.freeze([
  S('2026-03-22', BISHOP),
  {
    day: '2026-03-28',
    title: 'The Love Clinic',
    file: '2026-03-28-love-clinic',
    clock: '09:00',
    clockTo: '11:30',
    note: 'Enter at Door G on Fourth Street. Free temporary prescription refills. Please bring the medication bottle. No pain medication.',
  },
  S('2026-03-29', BISHOP),
  S('2026-04-05', 'Resurrection Sunday'),
  S('2026-04-12', BISHOP),
  S('2026-04-19', MCCRAY),
  S('2026-04-26', BISHOP),
  { day: '2026-05-15', title: 'Family Chess Night', file: '2026-05-15-chess-night', clock: '18:00', clockTo: '19:30', note: 'Fun for all ages.' },
  S('2026-05-17', BISHOP),
  {
    day: '2026-05-30',
    title: 'The Love Clinic',
    file: '2026-05-30-love-clinic',
    clock: '09:00',
    clockTo: '11:30',
    note: 'Enter at Door G on Fourth Street. Free temporary prescription refills. Please bring the medication bottle. No pain medication.',
  },
  { day: '2026-05-30', title: 'Men’s Fellowship', file: '2026-05-30-mens-fellowship', clock: '12:00', note: 'Enter at Door G. All men are welcome.' },
  S('2026-05-31', 'Christian Cunningham, recording artist, leads worship'),
  { day: '2026-05-31', title: 'Communion Sunday', file: '2026-05-31-communion', clock: '12:00' },
  S('2026-06-07', BISHOP),
  S('2026-06-28', MCCRAY),
  S('2026-07-05', BISHOP, '2026-04-12'),
  { day: '2026-07-14', title: 'Wear White Tuesday Night', file: '2026-07-14-wear-white', clock: '19:00', note: 'The 77th National Assembly.' },
  S('2026-08-16', BISHOP, '2026-06-07'),
  {
    day: '2026-08-22',
    title: 'The Love Clinic',
    file: '2026-05-30-love-clinic',
    clock: '09:00',
    clockTo: '11:30',
    note: 'Enter at Door G on Fourth Street. Free temporary prescription refills. Please bring the medication bottle. No pain medication.',
  },
  S('2026-08-23', BISHOP, '2026-05-17'),
  S('2026-08-30', MCCRAY),
  S('2026-09-06', BISHOP, 'sundays-at-eleven'),
  S('2026-09-13', BISHOP, 'worship-service'),
  {
    day: '2026-09-20',
    title: 'The Love Corner Experience: We Need You',
    file: '2026-09-20-we-need-you',
    note: 'Every ministry a person can serve in. If you have a talent or a heart to serve, there is a place for you.',
  },
  S('2026-09-27', 'Paint the Church Orange, in honor of the University of Illinois homecoming'),
  {
    day: '2026-09-27',
    title: 'Paint the Church Orange',
    file: '2026-09-27-paint-the-church-orange',
    clock: '11:00',
    note: 'Wear something orange.',
  },
  S('2026-10-04', MCCRAY),
  S('2026-10-11', BISHOP),
  S('2026-10-18', MCCRAY),
  fun('2026-10-23', 'Game Night', 'Play. Laugh. Connect.'),
  {
    day: '2026-10-24',
    title: 'The Love Clinic, the last one of the year',
    file: '2026-10-24-love-clinic',
    note: 'A mental health workshop at 10:00 AM. Enter at Door G on Fourth Street. Free temporary prescription refills. Please bring the medication bottle. No pain medication.',
  },
  { day: '2026-10-24', title: 'Men’s Fellowship', file: '2026-10-24-mens-fellowship', clock: '12:00', off: true },
  S('2026-10-25', BISHOP, 'worship-service'),
  S('2026-11-01', '80th Church Anniversary and Community Day'),
  S('2026-11-08', BISHOP, 'sundays-at-eleven'),
  S('2026-11-15', 'Battle Cry Sunday, in honor of Veterans Day'),
  {
    day: '2026-11-17',
    title: 'A Walk for Education',
    file: '2026-11-17-walk-for-education',
    clock: '18:00',
    clockTo: '20:00',
    note: 'The National Society of Black Engineers at the University of Illinois: science, engineering and college.',
  },
  fun('2026-11-20', 'Movie Night', 'Big screen. Big fun. Bring the family!'),
  S('2026-11-22', 'Evangelist JaDawn Bryant, guest speaker, and Phil Bryant, guest artist'),
  {
    day: '2026-11-22',
    title: 'Meet and Greet for high school teens',
    file: '2026-11-22-meet-and-greet',
    clock: '12:30',
    clockTo: '13:30',
    note: 'Hosted by TLC Brothers Bonding.',
  },
  S('2026-11-29', 'Senior Assistant Pastor James Harden, morning message'),
  fun('2026-12-04', 'Pizza Making Night', 'Create. Cook. Enjoy together!'),
  S('2026-12-06', BISHOP, 'sunday-worship-service'),
  S('2026-12-20', 'Church Sweater Sunday, Pastor Ken McCray, guest speaker'),
  S('2026-12-27', BISHOP, 'sundays-at-eleven'),
  // What is coming is an event on the calendar, where the office can move it or take it off (0505). This gives it its flyer.
  ...['2027-01-22', '2027-02-19', '2027-03-05', '2027-04-23', '2027-05-14'].map((day) => ({ ...fun(day, ''), title: 'Friday Family Fun Night', lent: true })),
]);
