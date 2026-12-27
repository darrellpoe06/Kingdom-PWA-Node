// =============================================================================
// institute-core — the lessons a certificate is earned on, chosen and in order (DR-2432)
// =============================================================================
// Darrell 2026-12-27: the Institute should decide which courses, and how many, a person must pass; a chosen core for
// depth, Understanding and Wisdom according to the Word, the rest being what it is; mapped and measured in a way that
// makes sense to someone who wants a certificate from the Church of the Living God.
//
// Before this, a course counted as passed when ONE of its lessons' tests was passed, and nothing said which lessons
// mattered. Here every required lesson is named. Each was chosen on its subject, its verses and its opening, and carries a
// test. Six foundation courses of four lessons are taken by everyone; the certificate a person picks adds three more.
//
// PROPOSED UNTIL THE BISHOP SAYS YES (DR-1628: what a certificate requires is his and the office's decision). The
// surface says so. Approval is a row the office writes (institute_cores, migration 0409); only then does the server
// require these lessons, and a student is held to the list that stood on the day they applied.
export const CORE_VERSION = '2026-12-27';

/** Everyone, whichever certificate: six courses, in order. */
export const FOUNDATION = Object.freeze([
  {
    key: 'the-word',
    title: 'The Word, Our Foundation',
    blurb: 'Why the Word stands under everything, how to read it, how we received it, and how to carry it.',
    lessons: [
      'll669-upon-these-two-hang-all-a-people-once-enslaved-the-word-as', // Upon These Two Hang All: a People Once Enslaved, the Word as
      'll395-how-to-study-the-word-pray-look-understand-go', // How to Study the Word: Pray, Look, Understand, Go — Every Pa
      'll584-unto-them-were-committed-the-oracles-who-chose-the-sixty-six', // Unto Them Were Committed the Oracles: Who Chose the Sixty-Si
      'mit15-hide-the-word-in-your-heart', // Hide the Word in Your Heart — Memory as Devotion (the Beatit
    ],
  },
  {
    key: 'who-he-is',
    title: 'Who He Is',
    blurb: 'The Son before time, in the flesh, on the cross, and risen.',
    lessons: [
      'whohe2-before-time-and-the-beginning', // Before Time and the Beginning
      'whohe6-he-comes-in-the-flesh', // He Comes in the Flesh
      'whohe8-the-cross', // The Cross
      'whohe9-he-is-risen-and-he-goes-up', // He Is Risen, and He Goes Up
    ],
  },
  {
    key: 'saved-by-the-lamb',
    title: 'Saved by the Lamb',
    blurb: 'The rescue planned from Genesis, and how a person passes from death to life.',
    lessons: [
      'll132-the-whole-salvation-plan-inside-genesis-alone-and-the-godhead-at-war-with-the-enemies-from-the-first-pages', // The Whole Salvation Plan From Genesis Alone — and the Father
      'ea-gh-quickened', // Dead in Sin → Quickened (the Blood restarts the system)
      'ea-gh-hear-believe-no-condemnation', // Hear and Believe → No Condemnation (the Judge published the
      'ea-gh-confess-believe', // Confess + Believe → Saved
    ],
  },
  {
    key: 'the-holy-spirit-and-prayer',
    title: 'The Holy Spirit and Prayer',
    blurb: 'Who He is, how He leads a sound mind, how we pray, and the fruit He grows.',
    lessons: [
      'll56-the-person-of-the-holy-spirit-seek-the-deliverer-not-deliverance', // The Person of the Holy Spirit — Seek the Deliverer, Not Deli
      'll217-the-holy-spirit-brings-a-sound-mind-not-confusion-his-clarity-the-eyes-of-the-heart-and-the-word-as-the-only-source', // The Holy Spirit Brings a Sound Mind, Not Confusion — His Cla
      'll579-praying-always-with-all-prayer-in-the-spirit-what-the-word', // Praying Always with All Prayer in the Spirit: What the Word
      'ea-gh-fruit-no-law', // The Fruit of the Spirit (against such there is no law)
    ],
  },
  {
    key: 'love-him-love-your-neighbor',
    title: 'Love Him, Love Your Neighbor',
    blurb: 'The two commandments that hold all the rest, put into deeds.',
    lessons: [
      'll661-this-is-life-eternal-getting-to-know-yahweh-who-made-you-in', // This Is Life Eternal: Getting to Know Yahweh, Who Made You i
      'll157-what-is-love-in-depth-and-in-range-action-based-word-first', // What Is Love — In Depth and In Range, Action-Based, Word Fir
      'll352-weve-got-to-help-somebody', // We’ve Got to Help Somebody — Bishop Gwin on the Good Samarit
      'll383-not-in-word-neither-in-tongue-thirty-years-of-talk-on-race', // Not in Word, Neither in Tongue — Thirty Years of Talk on Rac
    ],
  },
  {
    key: 'walk-it-out',
    title: 'Walk It Out',
    blurb: 'A renewed mind, doing and not only hearing, work kept inside the Word, and the day we answer to Him.',
    lessons: [
      'mit4-the-renewed-mind', // The Renewed Mind — Defense by Design
      'mit16-doers-not-hearers-only', // Doers, Not Hearers Only — Procedural Learning, Sleep, and th
      'll668-much-more-than-this-business-kept-inside-the-word-and-rather', // Much More Than This: Business Kept Inside the Word, and Rath
      'll264-the-judgment-seat-and-the-reward-salvation-settled-service-measured', // The Judgment Seat and the Reward — Salvation Settled, Servic
    ],
  },
]);

/** What each certificate adds: three courses, in order. */
export const PROGRAM_CORE = Object.freeze({
  'biblical-studies': [
    {
      key: 'the-line-of-the-word',
      title: 'The Line of the Word',
      blurb: 'Him in Moses, the kings, the Psalms and the prophets.',
      lessons: [
        'whohe1-all-of-them-the-rule-the-line-and-the-edge', // All of Them: the Rule, the Line, and the Edge
        'whohe3-the-fathers-and-moses', // The Fathers and Moses
        'whohe4-the-kings-and-the-psalms', // The Kings and the Psalms
        'whohe5-the-prophets', // The Prophets
      ],
    },
    {
      key: 'gospel-to-revelation',
      title: 'From the Gospel to Revelation',
      blurb: 'His ministry, His witnesses, the letters, and the Revelation.',
      lessons: [
        'whohe7-his-ministry-every-scene', // His Ministry: Every Scene
        'whohe10-his-witnesses-in-acts', // His Witnesses in Acts
        'whohe11-the-letters-who-he-is-to-the-churches', // The Letters: Who He Is to the Churches
        'whohe12-the-revelation-of-jesus-christ', // The Revelation of Jesus Christ
      ],
    },
    {
      key: 'reading-it-whole',
      title: 'Reading It Whole',
      blurb: 'The patterns of the Torah, how Luke did his research, the Godhead speaking, and the peoples in the picture.',
      lessons: [
        'll133-how-to-see-the-whole-torah-at-once-the-twelve-patterns-and-the-two-questions-that-opened-them', // How to See the Whole Torah at Once — the Patterns of the Fat
        'll86-luke-research-meets-inspiration-son-of-man-for-all', // The Gospel of Luke — Research Meets Inspiration; the Son of
        'll233-yahweh-speaking-with-yahweh-every-place-the-word-lets-us-overhear-the-father-the-son-and-the-holy-spirit', // Yahweh Speaking With Yahweh — Every Place the Word Lets Us O
        'll385-the-africans-who-were-always-in-the-picture', // The Africans Who Were Always in the Picture
      ],
    },
  ],
  'ministry-leadership': [
    {
      key: 'the-offices',
      title: 'The Offices',
      blurb: 'How to study an office, then deacon, elder and bishop.',
      lessons: [
        'co1-names-and-numbers', // How to study an office — names, numbers, and the whole couns
        'co2-deacon', // Deacon — the servant with sleeves rolled up
        'co3-elder', // Elder — maturity that shepherds
        'co4-bishop-overseer', // Bishop / Overseer — the same shepherding office, seen from i
      ],
    },
    {
      key: 'shepherds-and-the-body',
      title: 'Shepherds and the Body',
      blurb: 'The pastor, the gifts that equip the saints, our house now, and the church He builds.',
      lessons: [
        'co5-pastor-shepherd', // Pastor / Shepherd — the feeding heart of the office
        'co6-fivefold-and-body', // Apostles, prophets, evangelists — the gifts that equip the s
        'co7-our-house-now', // Putting the functions to work — our world, our house, now
        'll627-upon-this-rock-i-will-build-my-church-a-word-called', // Upon This Rock I Will Build My Church: a Word Called a Witch
      ],
    },
    {
      key: 'serve-give-account-hand-it-on',
      title: 'Serve, Give Account, Hand It On',
      blurb: 'Accountable shepherds, judgment that begins with us, learning before leading, and passing it on.',
      lessons: [
        'll61-the-audit-fruit-not-photographs-accountable-shepherds', // The Audit — Fruit, Not Photographs: Accountable Shepherds an
        'll543-judgment-begins-at-his-house-when-the-world-mocks-the-church', // Judgment Begins at His House: When the World Mocks the Churc
        'succ2-read-before-you-rule', // Read before you rule — learn on the real books
        'succ5-double-portion-hand-it-forward', // Ask for the double portion — then hand it forward again
      ],
    },
  ],
  'christian-education': [
    {
      key: 'the-teacher-first',
      title: 'The Teacher First',
      blurb: 'Seek it, do it, then teach it.',
      lessons: [
        'll38-become-the-message-tactics-to-essence', // Become the Message — Teaching Truth from Tactics to Essence
        'll156-teach-yourself-anything-qualitative-and-quantitative-analysis-loving-yahweh-while-you-do-it', // Teach Yourself Anything — Qualitative and Quantitative Analy
        'mit2-the-young-he-called', // The Young He Called
        'll307-love-walks-with-you-on-the-training-ground', // Love Walks With You on the Training Ground — Learning Good a
      ],
    },
    {
      key: 'guard-and-raise',
      title: 'Guard and Raise the Children',
      blurb: 'Children as a heritage, their safety, His love at every age, and training up a child.',
      lessons: [
        'll313-children-are-a-heritage-when-the-school-closes-the-house', // Children Are a Heritage — When the School Closes, the House
        'll100-guard-the-little-ones-children-the-millstone-and-mastery-over-the-tools', // Guard the Little Ones — Children as a Trust, the Millstone W
        'll109-how-we-know-yahwehs-love-taste-see-hear-touch-experienced-at-every-age', // How We Know Yahweh's Love — Experienced, Not Only Believed:
        'ea-gh-train-child', // Train Up a Child (the 6am inheritance)
      ],
    },
    {
      key: 'with-the-littlest',
      title: 'With the Littlest Learners',
      blurb: 'Four lessons to take, and then to teach to a little one.',
      lessons: [
        'lil1-a-is-for-adam-who-named-the-animals', // A Is for Adam — Letters A, B and C from the Word
        'lil5-first-words-from-the-word', // First Words from the Word — Light, Good, Love, Made
        'lil7-adam-and-eve-made-loved-and-the-first-promise', // Adam and Eve — Made, Loved, and the First Promise
        'lil9-abraham-the-promise-the-stars-and-the-lamb-yahweh-provided', // Abraham — The Promise, the Stars, and the Lamb Yahweh Provid
      ],
    },
  ],
});

/** The whole path for one certificate, foundation first. */
export const corePath = (programKey) => [...FOUNDATION, ...(PROGRAM_CORE[programKey] || [])];

/** Every required lesson for one certificate, in order. */
export const coreLessonIds = (programKey) => corePath(programKey).flatMap((s) => s.lessons);

/**
 * Where a person stands on one path, from the lessons whose test they passed.
 * { stages: [{ key, title, blurb, lessons: [{ id, passed }], passed, total, done }], passed, total, next }
 */
export function coreProgress(programKey, passedIds = new Set()) {
  const has = passedIds instanceof Set ? passedIds : new Set(passedIds || []);
  const stages = corePath(programKey).map((s) => {
    const lessons = s.lessons.map((id) => ({ id, passed: has.has(id) }));
    const passed = lessons.filter((l) => l.passed).length;
    return { ...s, lessons, passed, total: lessons.length, done: passed === lessons.length };
  });
  const all = stages.flatMap((s) => s.lessons);
  return { stages, passed: all.filter((l) => l.passed).length, total: all.length, next: (all.find((l) => !l.passed) || {}).id || null };
}

/** The lessons whose test this reader has passed: their own record, and what this device just saw. */
export function passedLessonIds(records = [], quizState = {}) {
  const out = new Set();
  for (const r of records || []) if (r && r.lessonId && r.quizPassed === true) out.add(r.lessonId);
  for (const [id, q] of Object.entries(quizState || {})) if (q && q.passed === true) out.add(id);
  return out;
}

/** Is the approved list the one shown here? 'proposed' | 'approved' | 'changed' */
export function coreStanding(programKey, row) {
  if (!row || !Array.isArray(row.lesson_ids) || row.lesson_ids.length === 0) return 'proposed';
  const now = coreLessonIds(programKey);
  return row.lesson_ids.length === now.length && row.lesson_ids.every((id, i) => id === now[i]) ? 'approved' : 'changed';
}

/** Why the Word is the foundation, in four plain steps, each on its verse (L669, from Darrell's own teaching). */
export const WHY_THE_WORD = Object.freeze([
  {
    title: 'He laid it, not us',
    body: 'Every school is built on something. This one is built on Jesus, the Lamb of Yahweh, and He was here before we were.',
    quote: 'For other foundation can no man lay than that is laid, which is Jesus Christ.',
    ref: '1 Corinthians 3:11',
  },
  {
    title: 'The Word is a whole course of study',
    body: 'It shows what is true, where we are wrong, how to get right, and how to stay right. No college and no degree stands above it here.',
    quote: 'All scripture is given by inspiration of God, and is profitable for doctrine, for reproof, for correction, for instruction in righteousness',
    ref: '2 Timothy 3:16',
  },
  {
    title: 'Everything hangs on two commandments',
    body: 'Love Yahweh with all your heart, soul and mind, and your neighbor as yourself. Every course is held up to those two.',
    quote: 'On these two commandments hang all the law and the prophets.',
    ref: 'Matthew 22:40',
  },
  {
    title: 'We know the heart of a stranger',
    body: 'Ours is an African American church that came out of the community of the enslaved. That gives us eyes for the neighbor others walk past, and this training is meant to use them.',
    quote: 'for ye know the heart of a stranger, seeing ye were strangers in the land of Egypt',
    ref: 'Exodus 23:9',
  },
]);

/** How a course here is made from the Word, in the order it is done. */
export const HOW_A_COURSE_IS_MADE = Object.freeze([
  { title: 'Ask the real question', body: 'The one people are living with.' },
  { title: 'Hear King Jesus first', body: 'What He said about it, in His own words, before anyone else speaks.' },
  { title: 'Read the passage whole', body: 'As it is written, with what comes before and after it.' },
  {
    title: 'Weigh everything else by it',
    body: 'History, science and news are checked at their sources and brought in to be weighed. They never sit in the judge’s seat.',
  },
  { title: 'Do it this week', body: 'Every lesson gives you something to do, because hearing is only half.' },
  { title: 'Be tested on it', body: 'A short test shows you what took root. Take it again as often as you need.' },
  { title: 'Check us', body: 'The Bereans searched the Scriptures daily to see whether it was so. If we have something wrong, bring the verse.' },
]);

/** What ministry training is for. */
export const WHY_MINISTRY = Object.freeze({
  body: 'To lead here is to serve. You come to know Him, you learn to handle His Word rightly, you practice on real people with someone beside you, and then you hand it to the next person.',
  quote: 'the same commit thou to faithful men, who shall be able to teach others also',
  ref: '2 Timothy 2:2',
});
