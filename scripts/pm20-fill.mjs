// =============================================================================
// pm20-fill - build Project Management lesson 20 and splice it into the course
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time.
// The prose below holds only a reference in double brackets, [[Luke 7:8]], and
// this script replaces it with the corpus text followed by the reference. No
// verse on the page was typed from memory. The reference list on the module's
// anchor is DERIVED from the placeholders in the reader places (DR-0734).
// Same mechanism as scripts/pm19-fill.mjs.
//
// WHERE THE WORD CAME FROM. Gmail thread `1a17ed7b8e867d36`. On 2026-10-27 at
// 19:30 UTC (2:30 PM Central) Darrell forwarded that day's IT Brew newsletter
// (Morning Brew) with one word above it: Lessons. The issue's lead item asks
// how IT professionals thrive when they become middle managers; the other two
// are when to cut losses on a failing AI project, and AI meeting legacy
// systems. Thirty-five days stood between his word and this build.
//
// WHY PROJECT MANAGEMENT, AND WHY THIS SEAM (INTAKE-AND-FIT; DR-0610). Who
// leads whose work, and when a project is stopped, is an organization question;
// DR-1485 placed an IT Brew column on leading people here for the same reason.
// The siblings, measured:
//   pm2  - who should work: Jethro's counsel, Moses cannot do it alone;
//   pm12 - capability shown in fruit, not titles;
//   pm18 - the worker's fear, and what the leader owes him.
// None teaches the CHANGE OF JOB itself - the engineer who becomes a manager
// is not promoted inside the same work, he is called into different work
// (Luke 5:10, Psalms 78:70-72) and set in the middle (Luke 7:8) - nor the
// king who stops a war before it starts (Luke 14:31-32), nor new wine and old
// bottles (Luke 5:36-39). The gate pins that no sibling stands on Luke 7:8,
// Luke 5:10, Luke 14:32 or Luke 5:37.
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). The forward is a TEASER: each
// of the three items gives its opening paragraphs and a link. The full
// articles at itbrew.com were refused by this session's network (the proxy
// answered no connection), and so were the study, the survey and the quote the
// patch notes cite. Tiered:
//   REPORTED (named people, told to IT Brew): an engineering director that the
//     move is a different job and that managers fail who treat it like
//     engineering; a global CIO's two red flags (engineers fixing bad data,
//     results that hallucinate); an IT services CEO on legacy systems two to
//     50 years old and siloed.
//   REPORTED BY THE REGISTER ABOUT A SURVEY: 28% of an IT budget goes to
//     upgrades, migrations and licensing changes. Not opened.
//   REPORTED QUOTE: a Gartner analyst, via CIO Dive, that vendors want AI
//     agents used everywhere to sell more. Not opened.
//   re-review: 2026-12-15 for every road that was shut.
//
// THE HOUSE'S OWN WITNESS, measured rather than invented: the same-origin
// route app/functions/n8n/[[path]].js still fronts the older webhooks while
// new pipelines are born in plain Python, a phased move recorded in CLAUDE.md
// (new wine, new bottles, both preserved); and the 2026-06-06 runaway recorded
// in docs/00-foundations/_root/LESSONS-LEARNED.md (P10) is why every timer-run
// automation here now carries a budget - a ceiling at which the run stops
// itself (the loss cut before it compounds).
//
// Recorded as DR-1737.
// =============================================================================
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');
const COURSE = join(ROOT, 'app', 'src', 'lib', 'project-management-course.js');

const WEEK = 20;
const ID = 'pm20-a-man-set-under-authority';
const PREV = 'pm19-let-these-also-first-be-proved';
const TITLE = 'A man set under authority - the engineer who becomes a manager, the tower you stop building, and new wine in old bottles';

// -----------------------------------------------------------------------------
// The corpus
// -----------------------------------------------------------------------------
const books = new Set(
  readdirSync(KJV)
    .filter((f) => f.endsWith('.json') && f !== 'index.json')
    .map((f) => f.slice(0, -5))
);
const cache = new Map();

function bookFile(name) {
  const k = String(name).replace(/\s+/g, '');
  if (books.has(k)) return k;
  if (books.has(`${k}s`)) return `${k}s`;
  return null;
}

function verseText(ref) {
  const m = /^(.+?)\s+(\d+):(\d+)$/.exec(String(ref).trim());
  if (!m) throw new Error(`pm20: reference is not Book C:V -> "${ref}"`);
  const f = bookFile(m[1]);
  if (!f) throw new Error(`pm20: no such book -> "${ref}"`);
  if (!cache.has(f)) cache.set(f, JSON.parse(readFileSync(join(KJV, `${f}.json`), 'utf8')));
  const chap = cache.get(f).chapters[Number(m[2]) - 1];
  const text = chap && chap[Number(m[3]) - 1];
  if (!text) throw new Error(`pm20: reference does not resolve in the corpus -> "${ref}"`);
  return text;
}

const readerRefs = [];
const seenReader = new Set();

function fill(text, isReaderPlace = false) {
  return String(text).replace(/\[\[([^\]]+)\]\]/g, (_, ref) => {
    const r = ref.trim();
    const t = verseText(r);
    if (isReaderPlace && !seenReader.has(r)) {
      seenReader.add(r);
      readerRefs.push(r);
    }
    return `"${t}" (${r})`;
  });
}

function fillDeep(value) {
  if (typeof value === 'string') return fill(value);
  if (Array.isArray(value)) return value.map(fillDeep);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = fillDeep(v);
    return out;
  }
  return value;
}

// -----------------------------------------------------------------------------

// -----------------------------------------------------------------------------
// The sentences EVERY reader place must carry, so a reader who reads only ONE
// band still gets the shut roads, their date, and all three directions (DR-0795).
// -----------------------------------------------------------------------------
const BLOCKED_ADULT =
  'WHAT WE COULD NOT CHECK AT THE SOURCE. The forward is a newsletter, and each of its three items gives only its opening paragraphs and a link. We did not read the full articles: the IT Brew site would not open from our network, and neither did the study, the survey or the analyst quote its notes point to. So every claim below is taught as what it is, a person or a publication reporting to IT Brew, and we say who. A road we could not walk is never written up as a thing we checked. re-review: 2026-12-15.';

const BLOCKED_SENIOR =
  'WHAT WE COULD NOT CHECK AT THE SOURCE. What came in the email was the start of three short articles, each with a link to the rest. The rest would not open from our network, and neither would the study and the survey mentioned at the bottom. So when this hour tells you what somebody said, it tells you who said it and where it was reported, and it does not pretend we read the whole piece. re-review: 2026-12-15.';

const BLOCKED_TEEN =
  'WHAT WE COULD NOT CHECK. The email had only the start of each story and a link. The links would not open for us. So we tell you who said each thing, and we do not act like we read the whole story. re-review: 2026-12-15.';

const BLOCKED_YOUTH =
  'WHAT WE COULD NOT CHECK. The email gave us the start of three stories. The rest was behind links, and the links would not open for us. So we say who said each thing. We do not say we read it all. re-review: 2026-12-15.';

const BLOCKED_CHILD =
  'WHAT WE DID NOT GET TO READ. The email had only the start of each story. We tried to read the rest. It would not open. So we do not say we know what the rest says. That would not be true. re-review: 2026-12-15.';

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  "And measure the growth the Word's way, by the fruit, [[Galatians 5:22]] by the occasions, [[Deuteronomy 6:7]] and by the days. [[Hebrews 3:13]]";

const CLOSE =
  'The One we serve under is the Lamb, [[John 1:29]] the Eternal Son of Yahweh, [[John 3:16]] whose throne the Father calls for ever, [[Hebrews 1:8]] by whom all things consist. [[Colossians 1:17]]';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit down with one of your children today and ask them one open question - what is one job you are good at, and what would change if you had to help other people do it instead - and listen all the way to the end before you add a word; have them retell it in their own words, then teach them one verse back, Luke 7:8. Children, ask your mother, your father or a grandparent about the first time they were put in charge of other people, what was hard about it, and what they wish someone had told them; hear the whole account before you answer, then retell their story back to them in your own words. Then ask a friend this: what is one thing you are still holding on to that you should let go of, and what old thing should you keep. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one question today: if you were the boss of the chores, how would you help everyone do theirs? Listen to the whole answer first. Then have them say it back in their own words, and teach them one verse, Luke 5:10. Children, ask your mom, your dad or a grandma about a time they were put in charge. Was it hard? Who helped them? Listen to all of it. Then say their story back in your own words. Then ask a friend this: what is one thing you should stop doing, and one old thing you should keep? Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - when you lead a group project, do you do it all yourself or do you help the others do their part - and let them finish before you answer; have them retell the answer in their own words, then teach them one verse, Nehemiah 4:19. Children, ask your mom, your dad or a grandparent about a time they had to stop something that was not working, and how they knew; hear all of it before you reply, then retell it in their own words. Then ask a friend this: what could we each stop doing this week so we have room for what matters. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if you were made captain, what would you have to stop doing that you are good at - and listen all the way through instead of answering it for them; have them retell their own answer in their own words, then teach them one verse, Luke 14:32. Children, ask your mom, your dad or a grandparent who taught them to lead, what the hardest part of the change was, and whether they ever had to quit a plan to save the rest; hear the whole of it before you reply, then retell their answer in their own words. Then ask a friend this: what is one old thing in your life that still works and one new thing that does not fit it yet. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, sit with your grandchildren and ask them who they would want for a boss, and why, and hear the whole answer before you offer a word of advice; then have them retell it in their own words and teach them one verse, Luke 5:39. Ask your own mother or father, where they are still living, who first put them over other people and what they learned from it. And tell a friend about one project you were right to stop and one old way you were right to keep, ask them for theirs, and pray one for another. ${RHYTHM} ${GROWTH}`,
};

// -----------------------------------------------------------------------------
// The module
// -----------------------------------------------------------------------------
const MODULE = {
  id: ID,
  title: TITLE,

  bigIdea:
    'WHO TAUGHT THIS: NOBODY. No teacher, no recording, no Bible study. Gmail thread 1a17ed7b8e867d36 - the IT Brew newsletter of 2026-10-27, from Morning Brew. Darrell forwarded it on 2026-10-27 at 19:30 UTC (2:30 PM Central) with one word above it, Lessons. Thirty-five days stood between his word and this build. Its lead item says that stepping from engineer into middle management is a different job, and that the new manager who keeps treating it like engineering fails. Its other two items ask when to cut your losses on a failing AI project, and why AI keeps running into old systems. The Word had all three first. Peter was a fisherman, and Jesus told him that from now on he would catch men: the same words, a different job. A centurion said he was a man set under authority, having soldiers under him: the middle, named exactly, and Jesus marvelled at his faith. A king who cannot win a war sends an ambassage while the other army is still far off. And no man puts new wine into old bottles. The forward is a teaser, the full articles would not open, and every claim is taught as reported. re-review: 2026-12-15.',

  anchor: {
    ref: '',
    theme:
      "A DIFFERENT JOB, NOT A BIGGER ONE.\n\nThe newsletter's lead item fits in one sentence: becoming a manager is a different job, and the people who fail at it are the ones who keep doing the old one. The Word drew that line at a lake shore. Peter had toiled all night with his nets, and Jesus told him, from henceforth thou shalt catch men. The words still came from fishing. The work was new. David was taken from the sheepfolds to feed a nation, and the skill of his hands came with him, but now it guided people.\n\nThe middle has a name in Scripture too: a man set under authority, having under me soldiers. A centurion took orders and gave them, cared for a servant who was dear to him, built a synagogue for the people he lived among, and knew exactly where he stood. Jesus marvelled at his faith.\n\nThe same issue asks two harder questions, and the Word answers both. When a project is failing, the wise king sends the ambassage while the other army is still a great way off. And when the new thing must meet the old, new wine goes into new bottles, and both are preserved - the old is not thrown out, because the old is better at what it was made for.",
  },

  inApp:
    'No new screens this week. What changes is one page you write by hand, and it takes about an hour. FIRST, THE OLD JOB. If you lead anyone - a crew, a ministry team, a household, an office - write down the three things you did best before you led them. Beside each one, write who does it now. If the answer is still you, that is the place you are still doing the old job (Luke 5:10). SECOND, THE MIDDLE. Write who you answer to and who answers to you (Luke 7:8). Under each person who answers to you, write one thing they need from you this week that only you can give: a clear goal, a decision, a door opened, a word of thanks. THIRD, THE TOWER. Name one project you are carrying that is not delivering what it promised. Write the two signs Luke 14:31 would have you count: is the time going to repair instead of progress, and are the results you get untrustworthy? If both are true, write the conditions of peace - what you would stop, what you would keep, and who must hear it first. FOURTH, THE OLD BOTTLES. Name one old system you depend on - a ledger, a process, a family routine, a piece of software. Write what it does well that the new thing must not break (Luke 5:39), and what new thing you keep trying to pour into it.',

  benefits: [
    'You get the line the newsletter draws, drawn first at a lake: from henceforth thou shalt catch men (Luke 5:10). Leading people is not a promotion inside the old work. It is a call to different work, and the old skill comes along to serve it (Psalms 78:72).',
    'You get the middle, named exactly: a man set under authority, having under me soldiers (Luke 7:8). The centurion took orders and gave them, cared for a servant dear to him (Luke 7:2), built for the people he served (Luke 7:5), and Jesus marvelled at his faith (Luke 7:9).',
    "You get the manager's real work in one verse: the work is great and large, and we are separated upon the wall (Nehemiah 4:19). The one who leads does not lay every stone; he makes sure the trumpet is heard where the work is (Nehemiah 4:20).",
    'You get the posture that keeps a manager from becoming a little lord: not as being lords over the heritage, but being ensamples to the flock (1 Peter 5:3), and the example of the Master who washed feet (John 13:14-15).',
    'You get the Word on cutting losses: the king who counts, and while the other is yet a great way off sends an ambassage (Luke 14:31-32). Stopping a failing project early is wisdom, not unfaithfulness, and Ecclesiastes 3:6 names the time to lose.',
    'You get the cost of not listening, on the record: ye should have hearkened unto me, and not have loosed from Crete (Acts 27:21). Paul named the signs before the voyage (Acts 27:10), and the centurion believed the owner instead (Acts 27:11).',
    'You get the parable for every new tool laid on an old system: no man putteth new wine into old bottles (Luke 5:37), but new wine must be put into new bottles, and both are preserved (Luke 5:38) - and the honest admission that the old is better at what it was made for (Luke 5:39).',
    'You get what the industry calls these shapes, in their right place - second, as their words: span of control, cascading objectives, player-coach, sunk cost, kill criteria, stage gate, technical debt, integration layer and the strangler pattern. Each is a good name for something Luke 5, Luke 7 and Luke 14 already said.',
    'You get a lesson that tells you plainly what it could not check. The forward is a teaser, the full articles would not open, every claim is taught as reported by the person who said it, and the date we try the shut roads again is written where you can hold us to it.',
  ],

  stories: [
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Nehemiah 4:19',
      title: 'The Best Welder on the Crew',
      body: "A small company that built steel stairs and railings had one welder everyone wanted on their job. His beads were clean, he never wasted rod, and when a weld failed inspection somewhere else, the owner sent him to fix it. When the shop foreman retired, the owner gave the welder the job. It seemed obvious. He was the best.\n\nOn his first Monday as foreman, the welder saw a young man laying a sloppy bead on a handrail. He took the torch out of the young man's hands and did it himself. It looked perfect. On Tuesday he did it twice more. By Friday he was welding nine hours a day and the crew was standing around waiting for him.\n\nNobody had scheduled the steel delivery for the next job. Nobody had told the customer the stairs would be late. Two of the crew had questions about the drawings and could not find him, because he was under a hood with the torch going. The young man who had been laying sloppy beads still laid them, because nobody had shown him why they were sloppy. He had only been shown that someone else would fix them.\n\nIn the second month a railing went out with a measurement wrong on the drawing. The welds were perfect. The railing did not fit. The owner called the foreman into the office and asked him who had checked the drawings. He had not. He had been welding.\n\nThe owner did not fire him. He said one sentence the foreman never forgot: I did not hire a better welder. I hired someone to make the whole crew weld. The foreman went home that night and could not sleep, because he knew the owner was right and he did not know how to do the other job.",
    },
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Luke 14:32',
      title: 'The Smart Inventory Program',
      body: "A church food pantry was given a grant to try a new computer program that promised to predict what food they would need each week. The volunteers were excited. The old way was a clipboard and a woman named in the parish as the one who always knew.\n\nThe program came with a lot of training. For six weeks, three volunteers spent their Saturday mornings fixing the data, because the old donation records had been typed a dozen different ways. Canned beans were in the list under four names. The program read them as four different foods. When it finally made a prediction, it said they needed forty jars of baby food in a week when no family with a baby had come in for months.\n\nThe pantry's coordinator sat down with the woman with the clipboard and asked her honestly how it was going. She laughed and said the program needed more fixing than the shelves did. The coordinator counted. Six weeks, three volunteers, and the best answer it had given was wrong.\n\nSo she did the thing nobody wanted to do. She wrote to the grant office before the next payment, thanked them, and said they would stop the trial and return what was left. She kept the one good thing the trial had produced: the cleaned-up list of donations, which the woman with the clipboard now used every week.\n\nTwo years later the pantry tried again with a simpler tool that read the clean list. It worked. The coordinator liked to say that the first program taught them nothing about prediction and everything about their own records, and that stopping early was the cheapest lesson they ever paid for.",
    },
  ],

  lesson: `A MAN SET UNDER AUTHORITY - THE ENGINEER WHO BECOMES A MANAGER, THE TOWER YOU STOP BUILDING, AND NEW WINE IN OLD BOTTLES.

WHO TAUGHT THIS: NOBODY. There was no Bible study, no recording and no speaker. On 2026-10-27 at 19:30 UTC, 2:30 in the afternoon Central time, Darrell forwarded that day's IT Brew newsletter with one word above it: Lessons.

Here is what its three items say, in our words. The first says that anyone who stays in technology long enough will likely reach middle management, where the work is breaking company goals into tasks for people and teams and then tracking whether they are met, instead of solving problems with your own hands. An engineering director told IT Brew that nearly every engineering manager was an engineer first, that managing is a different job most people are not equipped for, and that he has watched many new managers fail by treating it like engineering. The second asks how to recover when a long-awaited AI project fails. A chief information officer told IT Brew the red flags are engineers who keep losing time fixing bad data, and results that come back inaccurate, and that those two blow out the time and the cost. The third says money keeps pouring into AI and keeps running into old systems: an IT services chief told IT Brew that legacy applications run from two to 50 years old, siloed and disconnected, and that this limits what AI can do.

${BLOCKED_ADULT}

This course's second lesson taught Jethro's counsel to Moses: you cannot carry it alone. This hour starts on the other side of that counsel, with the person who has just been chosen to carry part of it and does not yet know that the job has changed.

MOVEMENT ONE: A DIFFERENT JOB, NOT A BIGGER ONE.

Peter was a good fisherman. When Jesus told him to put out into deep water, he answered as an expert: [[Luke 5:4]] [[Luke 5:5]] Then the nets broke with fish, and Jesus told him what was next: [[Luke 5:10]]

Read it slowly. Catch is still a fishing word. The vocabulary came along. The work did not. And Peter's answer is the part every new manager skips: [[Luke 5:11]] They brought the boats to land. The old work was not despised; it was finished.

David's call says the same thing the other way round. [[Psalms 78:70]] [[Psalms 78:71]] From ewes to a nation. And the old skill was not wasted: [[Psalms 78:72]] Integrity of heart, skill of hands, now spent on guiding people instead of sheep.

That is the director's warning in the Word's own terms. The skill that made you the obvious choice comes with you, but it serves a new work now. The faithful are moved from a few things to many, [[Matthew 25:21]] and many things are never just more of the few.

What the industry calls it, second, as their words: the individual contributor becoming a people manager, and the player-coach who tries to do both. The order is older.

MOVEMENT TWO: SET UNDER AUTHORITY, HAVING UNDER ME.

The newsletter says middle managers break goals into daily tasks and then track them. Scripture has a middle manager, and he described his own job better than any org chart: [[Luke 7:8]]

Under authority. Over soldiers. Go, come, do this: the goal broken into tasks, given to people by name.

Look at what else Luke records about him. He cared for the people under him as people: [[Luke 7:2]] Dear unto him, not a resource. The people around him spoke for him: [[Luke 7:5]] He built for the people he served. And he understood authority well enough to recognize it in Jesus, so that Jesus said: [[Luke 7:9]] A middle manager is commended in the Gospels for his faith, and his faith was shaped by understanding the middle.

What the industry calls it: span of control, cascading objectives, the chain of command.

MOVEMENT THREE: THE WALL IS GREAT AND WE ARE SEPARATED.

The director said the new managers who fail keep treating it like engineering. Nehemiah was a cupbearer before he was a governor, and he shows what the different job is. He did not start by laying stone. He told the people what Yahweh had done and what the king had said: [[Nehemiah 2:18]] They strengthened their hands. The leader's first work was the people's hands, not his own.

Then he named the problem every manager meets: [[Nehemiah 4:19]] The work is spread out and the workers cannot see each other. So he gave them a signal and a promise: [[Nehemiah 4:20]] A manager who is under a welding hood all day cannot sound the trumpet, and cannot hear it either.

And the posture: [[1 Peter 5:2]] [[1 Peter 5:3]] Ensamples, not lords. Jesus, who had every right to be served, set the example with a towel: [[John 13:14]] [[John 13:15]]

MOVEMENT FOUR: THE KING WHO SENDS THE AMBASSAGE.

The second item asks what to do when a project fails. Jesus told a parable about counting before you start, and then a second one about counting after the trouble has begun: [[Luke 14:31]] [[Luke 14:32]] While the other is yet a great way off.

The prophet named the symptom of a project that is not blessed: [[Haggai 1:9]] Looked for much, and it came to little. The chief information officer's two red flags are this verse in modern clothes: time poured into fixing what goes in, and results that cannot be trusted coming out.

Paul saw the red flags on a ship and said so before it sailed: [[Acts 27:10]] He was overruled: [[Acts 27:11]] And later, in the storm: [[Acts 27:21]] Harm and loss. When they finally lightened the ship, they threw out the very cargo the voyage was for: [[Acts 27:38]] Every life was saved, and the wheat was not.

There is a season for it, and Scripture names it: [[Ecclesiastes 3:6]] A time to lose. Stopping a failing project is not the same as giving up on doing good. [[Galatians 6:9]] Faithfulness belongs to the calling, not to one plan for it. [[Proverbs 16:9]]

What the industry calls it, second: the sunk cost fallacy, kill criteria, a stage gate, a post-mortem. Every one is a name for Luke 14:32.

MOVEMENT FIVE: NEW WINE IN OLD BOTTLES.

The third item says AI keeps running into old systems. Jesus told the parable for it: [[Luke 5:36]] [[Luke 5:37]] [[Luke 5:38]] The new and the old are both preserved, but only when the new is given a container fit for it.

And then He said the thing almost no one quotes: [[Luke 5:39]] Jesus did not call the old drinker a fool. Old systems are old because they worked. The repairer of the breach is a builder of what is old: [[Isaiah 58:12]]

The Register reports a survey of IT decision-makers in the U.S. and the U.K. finding that 28% of an IT budget goes to upgrades, migrations and licensing changes; that is a publication reporting a survey, and we did not open it. And a Gartner analyst was quoted saying vendors want AI agents used everywhere so you buy more. The Word's answer to every pitch is the same: [[Proverbs 14:15]]

What the industry calls it: technical debt, the integration layer, the strangler pattern that grows a new system around an old one piece by piece until the old can retire. That is new bottles for new wine.

WHAT THIS HOUSE HOLDS - MEASURED, NOT CLAIMED.

This house runs an old system too. The app still reaches its home server through a route named for an older workflow tool, its catch-all route file under app/functions/n8n, which still fronts the older webhooks, while every new pipeline is born in plain Python on its own route. The move is phased, not poured all at once: new wine in new bottles, with the old still serving until it can retire. And after 2026-06-06, when timer-driven automation here ran away and had to be stopped by hand (recorded in docs/00-foundations/_root/LESSONS-LEARNED.md), every such automation carries a budget: a ceiling at which the run stops itself. That is the ambassage sent early, built into the machine.

THIS WEEK, THREE THINGS.

One, find the old job. If you lead anyone, name the work you did best before you led them, and who does it now. If it is still you, hand it on and teach it.

Two, count the tower. Name one project that is not delivering. If the time is going to repair and the results cannot be trusted, write the conditions of peace and send them early.

Three, honor the old bottles. Name one old system you depend on and what it does well, before you pour anything new into it.

WHAT NOBODY MAY TAKE FROM THIS HOUR. Not that engineers cannot manage; Peter the fisherman led the church, and David the shepherd led a nation. Not that stopping a project is unfaithfulness; the king who sends the ambassage is the wise one. And not that old is bad; Jesus Himself said the old is better at what it was made for. ${CLOSE}

${TALK.lesson}`,

  levels: {
    child: `A MAN SET UNDER AUTHORITY - THE ENGINEER WHO BECOMES A MANAGER, THE TOWER YOU STOP BUILDING, AND NEW WINE IN OLD BOTTLES.

Nobody taught this one. No class. No teacher. Darrell got a letter in his email. It was about people who work with computers. He sent it on with one word. The word was Lessons.

The letter told three stories. Here they are.

Story one. Some people are very good at fixing computers. Then one day they get a new job. Now they are the boss. They have to help other people do the work. A man who has seen this said it is a very different job. He said some new bosses keep fixing things by themselves. And then they do not do well at the new job.

Story two. Sometimes a big plan does not work. People keep fixing and fixing it. It still gives wrong answers. When should you stop?

Story three. Some new computer tools do not fit with old ones. The old ones are still there. They still do their work.

${BLOCKED_CHILD}

So we will look at the Word. The Word talked about all three a long time ago.

PETER GETS A NEW JOB.

Peter caught fish. He was good at it. One night he caught no fish at all. Jesus told him to try again. [[Luke 5:5]] The net filled up with fish. Then Jesus said this: [[Luke 5:10]]

Catch men? That means bring people to Jesus. It was a brand new job. It still used a fishing word. But it was not fishing. So Peter left his boat. [[Luke 5:11]]

A new boss is a little like that. It is a new job. You do not just do the old job more.

DAVID GETS A NEW JOB.

David took care of sheep. Then Yahweh gave him a new job. [[Psalms 78:70]] He would take care of a whole country. And he used what he learned. [[Psalms 78:72]] He was kind to the sheep. Now he was kind to the people.

THE SOLDIER IN THE MIDDLE.

There was a soldier boss called a centurion. He had a boss over him. He had soldiers under him. He said so: [[Luke 7:8]]

He was in the middle. He loved the people under him. One of his helpers was sick. [[Luke 7:2]] So he asked Jesus for help. Jesus was glad to see how much he trusted. [[Luke 7:9]]

A good boss in the middle does two things. He listens to the one over him. He helps the ones under him.

THE BIG WALL.

Nehemiah was the boss of building a big wall. The workers were far apart. [[Nehemiah 4:19]] They could not see each other. So he gave them a sign. When they heard a horn, they came to help. [[Nehemiah 4:20]]

He did not build the whole wall by himself. He helped everyone build.

Jesus was the best boss of all. And He washed His helpers' feet. [[John 13:14]] A good boss serves.

WHEN TO STOP.

Jesus told a story about a king. The king had a small army. A big army was coming. What should he do? [[Luke 14:31]] He could stop before the fight. He could ask for peace. [[Luke 14:32]]

That was smart. Stopping early can be wise. The Bible says there is a time to keep and a time to let go. [[Ecclesiastes 3:6]]

Paul was on a ship once. He said the trip was not safe. [[Acts 27:10]] They did not listen. A big storm came. [[Acts 27:21]] It is good to listen when someone sees a problem.

NEW AND OLD.

Jesus told a story about old bags made of skin. People kept juice in them. Old bags get stiff. [[Luke 5:37]] New juice needs new bags. [[Luke 5:38]] Then both are kept safe.

And Jesus said one more thing. [[Luke 5:39]] Old things are not bad. Some old things are very good. We take care of them.

THIS WEEK, THREE THINGS.

One, if you are in charge of a game or a chore, help the others do it. Do not just do it all yourself.

Two, if a plan is not working, say so. Ask a grown-up if it is time to stop.

Three, find one old thing in your home that still works well. Say thank you for it.

Our app has an old part too. It still works. The people who make the app did not throw it away. They make new parts the new way. The old part keeps working until it is time to rest. That is new bags for new juice.

Here is who we follow. ${CLOSE}

${TALK.child}`,

    youth: `A MAN SET UNDER AUTHORITY - THE ENGINEER WHO BECOMES A MANAGER, THE TOWER YOU STOP BUILDING, AND NEW WINE IN OLD BOTTLES.

Nobody taught this lesson. There was no class and no speaker. Darrell forwarded a newsletter about computer work, with the word Lessons above it. That word is why this lesson exists.

The newsletter had three short stories. The first was about people who are great at fixing computers and then get made the boss. A man who leads engineers said that being a manager is a totally different job. He has seen new managers fail because they kept acting like they were still the fixer. The second story asked what to do when a big computer project is not working. A leader said two warning signs show up: people spend all their time fixing bad information, and the answers that come out are wrong. The third story said new computer tools keep bumping into old systems that do not connect well.

${BLOCKED_YOUTH}

All three stories are about change. The Word has a lot to say about that.

A NEW JOB, NOT A BIGGER ONE.

Peter knew fishing. When Jesus told him where to drop the nets, Peter said they had worked all night for nothing. [[Luke 5:5]] He did it anyway, and the nets filled. Then Jesus gave him a new calling: [[Luke 5:10]]

Notice the word catch. Peter's old skill gave him the words. But the work was new. So he left the boats behind. [[Luke 5:11]]

David is the same. He watched sheep, and Yahweh took him from there. [[Psalms 78:70]] He became king over a nation. He still used what he had learned with the sheep. [[Psalms 78:72]]

When you become the leader, you get a new job. You are not just the best player anymore. You help the whole team play.

THE ONE IN THE MIDDLE.

A middle manager has a boss above and a team below. The Bible has one. He was a Roman officer, and he explained it like this: [[Luke 7:8]]

He gave clear jobs: go, come, do this. He also cared about the people under him. When his servant was sick, he did not shrug. [[Luke 7:2]] Jesus was amazed at his faith. [[Luke 7:9]]

THE WALL AND THE HORN.

Nehemiah led the people in rebuilding the city wall. He did not try to stack every stone himself. He saw the real problem. [[Nehemiah 4:19]] Everyone was spread out. So he set up a signal. [[Nehemiah 4:20]] When the horn sounded, people ran to help.

That is what a leader does. He keeps the team connected. And he serves them. Jesus, the Leader of all, washed feet. [[John 13:14]] Then He said to follow His example. [[John 13:15]]

KNOWING WHEN TO STOP.

Jesus told about a king facing an army twice his size. [[Luke 14:31]] A wise king does not wait for a disaster. [[Luke 14:32]] He makes peace while the danger is still far off.

The prophet Haggai described a plan that keeps failing. [[Haggai 1:9]] You expect a lot and get a little. That is a sign to stop and think.

Paul once warned sailors that their trip was dangerous. [[Acts 27:10]] They ignored him. Later, in a storm, he reminded them. [[Acts 27:21]]

Stopping a plan that is not working is not quitting. There is a right time for it. [[Ecclesiastes 3:6]] And we never stop doing good. [[Galatians 6:9]]

NEW AND OLD.

Jesus told a short story about wine and wineskins. [[Luke 5:37]] Old skins are stiff and they split. So new wine goes into new skins. [[Luke 5:38]] That way, nothing is lost.

Then He said something surprising. [[Luke 5:39]] Old things often work well. A wise builder takes care of them.

Here is a real example. The app you are reading this in has an old part too. It is a path the app uses to talk to its home computer, and it was built with an older tool. The people who build this app did not rip it out in one day. They build every new part the new way, and they let the old part keep working until it can be retired. New wine, new skins, and nothing spilled. And after a time when some of its automatic jobs ran wild and had to be stopped by hand, every job like that now has a limit built in. When it hits the limit, it stops itself. That is the king making peace early, built right into the machine.

WHAT GROWN-UPS CALL THESE THINGS.

People at work have their own names for these ideas. A new boss who still tries to do all the old work is called a player-coach. Stopping a project that is not working is sometimes called pulling the plug, and the money already spent that tempts you to keep going is called a sunk cost. Building new parts around an old system, one piece at a time, has a name too. The names are new. The wisdom is from the Word, and it came first.

THIS WEEK, THREE THINGS.

One, if you lead anything, a club, a team or a chore, help others do their part instead of doing it all.

Two, if something you are working on keeps going wrong, talk to someone you trust about whether to stop.

Three, name one old thing that works and thank whoever keeps it going.

And remember who leads us all. ${CLOSE}

${TALK.youth}`,

    teen: `A MAN SET UNDER AUTHORITY - THE ENGINEER WHO BECOMES A MANAGER, THE TOWER YOU STOP BUILDING, AND NEW WINE IN OLD BOTTLES.

No one taught this lesson in a class. Darrell forwarded a tech newsletter with one word on it, Lessons, and this page is what came of it.

The newsletter ran three stories. One: if you work in tech long enough, you may get promoted into middle management. A director of engineers said most managers in his field started as engineers, and the switch is hard because it is a different job. He said he has seen many people take the role and keep treating it like engineering, and fail. Two: AI projects sometimes flop after a lot of time and money. A tech executive said the warning signs are engineers stuck fixing bad data and results that are just wrong. Three: companies keep trying to add AI to systems that are years or decades old, and the pieces do not fit together.

${BLOCKED_TEEN}

Here is what the Word says about each one.

THE JOB CHANGES.

Peter was a pro fisherman. He told Jesus straight up that they had fished all night and caught nothing. [[Luke 5:5]] Then the catch nearly sank the boat. And Jesus changed his job. [[Luke 5:10]]

Same verb, new work. Peter got it. He did not try to run a fishing business on the side. [[Luke 5:11]]

David was a shepherd who became a king. [[Psalms 78:71]] He did not leave his skills behind. [[Psalms 78:72]] But he aimed them at people now.

Getting made captain works like that. Your talent got you there. Your new job is to make the others better.

STUCK IN THE MIDDLE.

The newsletter says middle managers take big goals and turn them into tasks for teams. A Roman officer in the Gospels did exactly that, and said so: [[Luke 7:8]]

He knew he was under someone and over someone. He also cared about the people below him. [[Luke 7:2]] The locals said he built their synagogue. [[Luke 7:5]] And Jesus said He had not found faith like his in all of Israel. [[Luke 7:9]]

THE REAL WORK OF A LEADER.

Nehemiah was the king's cupbearer before he led a building project. His first move was not grabbing a trowel. He talked to the people and gave them hope. [[Nehemiah 2:18]] Then he faced the real problem. [[Nehemiah 4:19]] Everyone was spread out along the wall. So he gave them a signal. [[Nehemiah 4:20]]

Peter later wrote about how to lead. [[1 Peter 5:3]] Be an example, not a boss who lords it over people. Jesus showed what that looks like. [[John 13:14]]

WHEN TO PULL THE PLUG.

Jesus asked what a king does when he is outnumbered two to one. [[Luke 14:31]] The smart move is to settle early. [[Luke 14:32]]

Haggai describes a project that keeps underdelivering. [[Haggai 1:9]] That is a red flag.

On a ship heading into danger, Paul spoke up. [[Acts 27:10]] The officer in charge trusted the ship's owner instead. [[Acts 27:11]] Then came the storm. [[Acts 27:21]]

Quitting a bad plan is not quitting on your purpose. [[Ecclesiastes 3:6]] Keep doing good. [[Galatians 6:9]] Yahweh guides the steps. [[Proverbs 16:9]]

OLD AND NEW.

Jesus said new wine breaks old wineskins. [[Luke 5:37]] So you put new wine in new skins. [[Luke 5:38]] That keeps both safe.

He added a line most people skip. [[Luke 5:39]] Old stuff often works. Do not trash it just because something new showed up. And the Word honors people who rebuild what is old. [[Isaiah 58:12]]

The app you are using right now is a real example. One of its old routes to its home server was built with an older automation tool, and it still works. The builders did not tear it out. Every new pipeline gets built the new way on its own path, and the old one keeps running until it can retire. New wine, new skins. And after a day when some of its timed jobs ran out of control and had to be shut down by hand, every job like that now carries a budget, a limit where it stops itself. That is the ambassage sent early, coded into the machine.

People in tech have names for all of this. A new manager who keeps doing the old work is a player-coach. A goal handed down and broken into team tasks is a cascading objective. Money already spent that makes you afraid to stop is a sunk cost, and the rule you set ahead of time for when to stop is a kill criterion. Wrapping an old system in new parts one piece at a time is the strangler pattern. Good names. The Word got there first.

The same goes for sales pitches. A Gartner analyst was quoted saying sellers want you to use their AI everywhere so you buy more. The Word says to check before you believe. [[Proverbs 14:15]]

THIS WEEK, THREE THINGS.

One, if you lead something, ask what you need to stop doing so others can step up.

Two, look at one project that keeps going wrong and decide, with help, whether to stop.

Three, pick one old thing that works and protect it.

And keep your eyes on the true Leader. ${CLOSE}

${TALK.teen}`,

    senior: `A MAN SET UNDER AUTHORITY - THE ENGINEER WHO BECOMES A MANAGER, THE TOWER YOU STOP BUILDING, AND NEW WINE IN OLD BOTTLES.

No one taught this hour. There was no class or sermon behind it. Darrell forwarded a technology newsletter with a single word on top, Lessons, and that word is the whole reason this page exists.

The newsletter carried three short items, and each will sound familiar to anyone who has spent a working life around people. The first said that if you stay in technology long enough, you will probably be moved into middle management, where your days are spent seeing that goals are met rather than fixing things yourself. A director of engineering told the newsletter that nearly every manager in his field used to be an engineer, that managing is a completely different job, and that he has watched many people fail because they kept treating it like their old one. The second item asked how to recover when a much-anticipated AI project falls flat, and a company's chief of technology said the warning signs are engineers who keep losing days to bad data, and results that come back wrong. The third said that companies keep trying to graft AI onto systems that may be anywhere from a few years to a half-century old.

${BLOCKED_SENIOR}

Those of us who have been promoted, who have kept projects alive too long, or who have watched someone try to bolt a new thing onto an old one, already know the shape of these stories. The Word knew it first.

WHEN THE WORK CHANGES UNDER YOU.

Simon Peter was a fisherman who knew his lake. When Jesus told him where to cast, he answered like a seasoned professional. [[Luke 5:5]] Then came the catch, and then the call. [[Luke 5:10]]

He still used the word catch. The trade gave him his language, but not his work. And Luke says what he did with the old trade. [[Luke 5:11]] He did not despise it. He finished with it.

David's story runs the same way. [[Psalms 78:70]] [[Psalms 78:71]] And the psalm is careful to say what came with him. [[Psalms 78:72]] Integrity of heart and skill of hand, put to work on people instead of sheep.

Many of us learned this the hard way. The best salesman made sales manager, the best nurse made charge nurse, the best teacher made principal. The good ones learned that the job had changed. The faithful are given more, [[Matthew 25:21]] but more is never just the same thing multiplied.

THE MAN IN THE MIDDLE.

The Gospels give us a middle manager by name of rank. A centurion sent word to Jesus, and in explaining his request he described his own job. [[Luke 7:8]]

Under authority and over soldiers, giving plain instructions and seeing them carried out. Luke adds that the servant who was sick was dear to him, [[Luke 7:2]] and that the town elders vouched for him because he had built them a place of worship. [[Luke 7:5]] Jesus marveled at his faith. [[Luke 7:9]] A man who understood the middle understood authority, and so he understood Jesus.

THE WORK OF HOLDING PEOPLE TOGETHER.

Nehemiah went from pouring the king's wine to governing a ruined city. He began by encouraging the people. [[Nehemiah 2:18]] Then he named the difficulty that every supervisor meets. [[Nehemiah 4:19]] His answer was a signal everyone could hear. [[Nehemiah 4:20]]

Peter, who had once been the fisherman, later wrote to elders about how to lead. [[1 Peter 5:2]] [[1 Peter 5:3]] And he had watched the Master Himself take a towel. [[John 13:14]] [[John 13:15]]

KNOWING WHEN TO STOP.

Jesus spoke of a king who is outnumbered and counts the cost. [[Luke 14:31]] He does not wait for the battle. [[Luke 14:32]]

Haggai told the returning exiles why their efforts kept coming to nothing. [[Haggai 1:9]] Effort without fruit is itself a message.

Paul warned the crew of a grain ship. [[Acts 27:10]] The centurion in charge believed the ship's master and owner instead. [[Acts 27:11]] After the storm had beaten them for days, Paul spoke again. [[Acts 27:21]] In the end they threw the very wheat overboard. [[Acts 27:38]]

Ending a failing effort is not the same as giving up on faithfulness. Scripture names the season for it, [[Ecclesiastes 3:6]] while calling us never to tire of doing good. [[Galatians 6:9]]

THE OLD AND THE NEW.

Jesus gave a parable about wine and wineskins. [[Luke 5:36]] [[Luke 5:37]] [[Luke 5:38]] And He finished with a line that honors anyone who prefers the old way. [[Luke 5:39]]

The old system has usually earned its place. The Word calls those who restore old foundations repairers. [[Isaiah 58:12]] The newsletter notes that one survey, as reported by The Register, found 28% of technology budgets going to upgrades, migrations and licensing. And a Gartner analyst was quoted warning that vendors want their AI used everywhere to sell more of it. Proverbs is the right posture. [[Proverbs 14:15]] People in the trade call the gradual approach technical debt repayment or the strangler pattern; registered words for an old wisdom.

THIS WEEK, THREE THINGS.

One, if you lead anyone, or once did, name the work you had to let go of and who you taught to do it.

Two, think of one effort in your church or family that keeps underdelivering, and talk honestly with someone about whether its season is over.

Three, name one old way that still serves well, and thank the people who keep it going.

All of it is held by the One we serve. ${CLOSE}

${TALK.senior}`,
  },

  facilitator: {
    howToRun:
      'Run this alone, or with the people you lead, in about an hour. OPEN WITH THE ADMISSION: the newsletter gave only the start of each item, the full articles would not open, and every claim is taught as reported by the person who said it. THEN read Luke 5:10 aloud and ask one question before any teaching: was Peter promoted, or was he given a different job? Teach the five movements in order, Word first and the industry terms second. Spend the most time on the centurion (Luke 7:8) and on the king who sends the ambassage (Luke 14:32), because those are the two a working leader needs this week. Close with the three things, the close of the lesson and the talk-together line.',
    talkingPoints: [
      'Say first what was not opened. The forward is a teaser; the full articles, the study and the survey would not open. Each claim is told as what a named kind of person said to IT Brew, nothing more.',
      'Luke 5:10: from henceforth thou shalt catch men. The word came from the old trade; the work was new. Leading people is a different job, not more of the old one.',
      'Psalms 78:70-72: David was taken from the sheepfolds and guided a nation by the skilfulness of his hands. The old skill serves the new work; it does not replace it.',
      'Luke 7:8: a man set under authority, having under me soldiers. The centurion is the middle manager of the Gospels, and Jesus marvelled at his faith (Luke 7:9).',
      'Nehemiah 4:19-20: the work is great and large, and we are separated. The manager keeps the trumpet; 1 Peter 5:3 and John 13:14 set the posture, an example and not a lord.',
      'Luke 14:31-32: the king sends the ambassage while the other is yet a great way off. Acts 27 shows the cost of not listening. Ecclesiastes 3:6 names a time to lose; Galatians 6:9 keeps us from confusing a plan with the calling.',
      'Luke 5:36-39: new wine in new bottles, both preserved, and the old is better at what it was made for. Isaiah 58:12 honors the one who repairs old foundations.',
      'Parents, sit with your children this week and ask what they would stop doing if they were put in charge, and listen all the way to the end before you teach.',
    ],
    discussionPrompts: [
      'Think of the last time you were put over other people. What did you keep doing from the old job that you should have handed on, and who could you have taught?',
      'Name one project in your church, work or home that keeps asking for repair and keeps giving little back (Haggai 1:9). What would the conditions of peace be?',
      'Children, ask your mom, your dad or a grandparent about the first time they were made the boss of anything. Then tell a friend one thing this hour showed you, ask them what old thing they would keep, and pray one for another.',
    ],
  },

  quiz: {
    questions: [
      {
        q: 'What was the forwarded email, and how much of it was read?',
        options: [
          'A sermon on leadership, read in full',
          'The IT Brew newsletter of 2026-10-27, forwarded with one word, Lessons - only the opening of each item was in the email, and the full articles would not open, so every claim is taught as reported. re-review: 2026-12-15',
          'A government jobs report',
          'A book chapter on management',
        ],
        answer: 1,
        explain:
          'Gmail thread 1a17ed7b8e867d36, forwarded 2026-10-27 at 19:30 UTC. Each of its three items ends in a link to the rest, and the links would not open from our network.',
      },
      {
        q: 'What did Jesus tell Peter in Luke 5:10?',
        options: [
          'To catch more fish',
          'To sell his boats',
          'From henceforth thou shalt catch men - the word came from fishing, and the work was new',
          'To stay a fisherman',
        ],
        answer: 2,
        explain:
          'The vocabulary came along; the job did not. Peter brought the boats to land and followed (Luke 5:11). Becoming a leader is a different job, not more of the old one.',
      },
      {
        q: 'How did the centurion describe his own job in Luke 7:8?',
        options: [
          'As a man with no one over him',
          'As a man set under authority, having soldiers under him, who says go and come and do this',
          'As a man who does all the work himself',
          'He did not describe it',
        ],
        answer: 1,
        explain: 'He was in the middle and knew it. He also cared for a servant who was dear to him (Luke 7:2), and Jesus marvelled at his faith (Luke 7:9).',
      },
      {
        q: 'What did Psalms 78:72 say David brought into his new work as king?',
        options: [
          'Nothing from the sheepfolds',
          'Only his sling',
          'The integrity of his heart and the skilfulness of his hands, now guiding people',
          'His father’s flocks',
        ],
        answer: 2,
        explain: 'The old skill was not wasted; it was put to the new work. The job changed from ewes to a nation (Psalms 78:70-71).',
      },
      {
        q: 'What problem did Nehemiah name in Nehemiah 4:19, and what was his answer?',
        options: [
          'Not enough stone; he bought more',
          'The work was great and large and the workers were separated on the wall; he gave them the trumpet as a signal to gather (Nehemiah 4:20)',
          'The workers were lazy; he fired them',
          'He built the wall alone',
        ],
        answer: 1,
        explain: 'The manager does not lay every stone. He keeps the people connected and strengthened (Nehemiah 2:18).',
      },
      {
        q: 'In Luke 14:31-32, what does the outnumbered king do?',
        options: [
          'Fights anyway',
          'Waits to see what happens',
          'While the other is yet a great way off, he sends an ambassage and desires conditions of peace',
          'Raises taxes',
        ],
        answer: 2,
        explain:
          'Counting does not stop when the project starts. Stopping a failing effort early, before the battle proves what the count already showed, is wisdom.',
      },
      {
        q: 'Which verse describes a project that looked for much and came to little?',
        options: ['Haggai 1:9', 'Genesis 1:1', 'John 3:16', 'Psalms 23:1'],
        answer: 0,
        explain:
          'Ye looked for much, and lo, it came to little. The two red flags in the newsletter - time poured into fixing bad data, and results that cannot be trusted - are this verse in modern clothes.',
      },
      {
        q: 'What happened when Paul warned the crew in Acts 27?',
        options: [
          'They listened and stayed in port',
          'The centurion believed the master and owner of the ship instead (Acts 27:11), and later Paul said they should have hearkened and gained no harm and loss (Acts 27:21)',
          'Paul was put off the ship',
          'Nothing happened',
        ],
        answer: 1,
        explain:
          'Paul named the danger before the voyage (Acts 27:10). In the end they lightened the ship and threw out the wheat (Acts 27:38) - and every life was saved.',
      },
      {
        q: 'What does Luke 5:39 add to the parable of new wine and old bottles?',
        options: [
          'That old things are always bad',
          'That no man having drunk old wine straightway desireth new, for he saith, The old is better - old systems often earned their place',
          'That wine should not be drunk',
          'Nothing',
        ],
        answer: 1,
        explain:
          'New wine goes into new bottles and both are preserved (Luke 5:38). The old is not thrown out; it is honored for what it does well, and Isaiah 58:12 calls the one who repairs it a repairer of the breach.',
      },
      {
        q: 'Measured from this house, how does it handle its own old system and its own losses?',
        options: [
          'It has no old systems',
          'The catch-all route file under app/functions/n8n still fronts the older webhooks while new pipelines are born in plain Python, a phased move; and since 2026-06-06 every timer-run automation carries a budget that stops the run itself',
          'It replaced everything at once',
          'It never stops a project',
        ],
        answer: 1,
        explain:
          'New wine in new bottles, with the old still serving until it can retire; and the runaway recorded in LESSONS-LEARNED.md is why a ceiling now ends a run before the loss compounds.',
      },
    ],
  },
};

// -----------------------------------------------------------------------------
// Fill, derive the anchor, splice
// -----------------------------------------------------------------------------
const READER_PLACES = ['lesson', 'child', 'youth', 'teen', 'senior'];

const filled = fillDeep({ ...MODULE, lesson: '', levels: {} });
filled.lesson = fill(MODULE.lesson, true);
filled.levels = {};
for (const b of ['child', 'youth', 'teen', 'senior']) filled.levels[b] = fill(MODULE.levels[b], true);
filled.anchor.ref = readerRefs.join('; ');

if (!readerRefs.length) throw new Error('pm20: no references were found in the reader places');
for (const r of readerRefs) verseText(r);

// Every reader place carries the close and the dated shut-road note (DR-0795 / DR-0076 §8).
for (const place of READER_PLACES) {
  const text = place === 'lesson' ? filled.lesson : filled.levels[place];
  if (!/TALK ABOUT IT TOGETHER/.test(text)) throw new Error(`pm20: ${place} has no TALK ABOUT IT TOGETHER`);
  if (!/re-review: 2026-12-15/.test(text)) throw new Error(`pm20: ${place} has no dated shut-road note`);
}

if (process.argv.includes('--dry-run')) {
  process.stdout.write(JSON.stringify(filled));
  process.exit(0);
}

const src = readFileSync(COURSE, 'utf8');
if (src.includes(ID)) throw new Error('pm20: the id is already in the course; refusing to rebuild');
// Week numbers are contiguous: pm20 lands only on a tree that already holds pm19.
if (!src.includes(PREV)) throw new Error(`pm20: ${PREV} is not in the course yet; pm20 follows it and will not land first`);

const OPEN = 'export const PROJECT_MANAGEMENT_MODULES = [';
const open = src.indexOf(OPEN);
if (open < 0) throw new Error('pm20: the modules array was not found');
const end = src.indexOf('\n];', open);
if (end < 0) throw new Error('pm20: the modules array is not closed');

const block = JSON.stringify(filled, null, 2)
  .split('\n')
  .map((l) => `  ${l}`)
  .join('\n');

// The array may or may not already carry a trailing comma; a second one would
// open a hole in the array and the course would serve `undefined` as a lesson.
const tailHasComma = /\}\s*,\s*$/.test(src.slice(0, end));
const next = tailHasComma ? `${src.slice(0, end)}\n${block},${src.slice(end)}` : `${src.slice(0, end)},\n${block}${src.slice(end)}`;

const weeks = (text) => [...new Set([...text.matchAll(/["']pm(\d+)-/g)].map((m) => Number(m[1])))].sort((a, b) => a - b);
const before = weeks(src);
if (before.includes(WEEK)) throw new Error(`pm20: week ${WEEK} is already taken`);
const after = weeks(next);
if (after[after.length - 1] !== WEEK) throw new Error(`pm20: week ${WEEK} is not the top of the course after splicing`);
if (next.split(`"${ID}"`).length - 1 !== 1) throw new Error('pm20: the new id did not land exactly once');

// meta.weeks is a getter over PROJECT_MANAGEMENT_MODULES.length (DR-0677), so the
// header tracks the splice on its own; a literal here would be a second source of truth.
if (!/get weeks\(\) \{ return PROJECT_MANAGEMENT_MODULES\.length; \}/.test(next)) {
  throw new Error('pm20: meta.weeks is no longer derived from the module count; refusing to splice');
}

writeFileSync(COURSE, next);

console.log(`pm20: spliced ${ID}`);
console.log(`pm20: modules ${before.length} -> ${before.length + 1}; top week ${WEEK}; meta.weeks derived, now ${before.length + 1}`);
console.log(`pm20: ${readerRefs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
