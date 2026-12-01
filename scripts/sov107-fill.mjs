// =============================================================================
// sov107-fill - build Sovereign A.I. week 107 and splice it into the catalog
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:Ecclesiastes 5:5}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded a system design newsletter post
// (Level Up Coding, dated 2026-11-10) into the lesson lane with ONE WORD above
// it: Lessons. Gmail thread `1a1c626ac65d010a`. Built 2026-12-01. The sponsor
// block and the subscribe footer were removed before it reached the lane. Two
// tables in the post were drawn as pictures (after "A useful SLO specifies
// more than the percentage" and after "For a 99.9% SLO over 30 days"); the
// pictures are not in the forward, so the lesson says so and does not invent
// their rows. The burn-rate arithmetic the lesson gives is worked from the
// post's own definition of burn rate, and is labelled as ours.
//
// ONE TEACHING, ONE LESSON (DR-0610). lesson-already-built.mjs --thread found
// nothing; --subject "SLO", "error budget" and "service level" found only term
// matches; no file in app/src, app/functions, .github, scripts or infra names
// an SLO, an SLA, an error budget or a burn rate. Week 104 (open as #2994)
// teaches keeping a small failure from spreading and named service level
// indicators only in passing, leaving this topic to its own week; this week
// teaches the measure, the target and the promise, and points to it once.
//
// WORD FIRST (DR-0127 / DR-0282). Ecclesiastes 5:5 (better not to vow than to
// vow and not pay) and Matthew 5:41 (the second mile) frame the hour before a
// word about any number.
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). The forward is ONE
// newsletter post: trusted for the shape of the teaching, verified before
// anything is stated as ours. REPORTED, the newsletter's own framing: the
// three definitions as it words them, its five kinds of indicator, its three
// measuring points, its checkout and contract examples, and its advice on
// alerting and on how many objectives to keep. ESTABLISHED, stated plainly and
// re-worked here: the percentages and budgets (9,994,000 / 10,000,000 =
// 99.94%; 0.1% of 10,000,000 = 10,000; 0.1% of 3,000,000 = 3,000; 30 days =
// 43,200 minutes, 0.1% of it = 43.2 minutes; 0.001% of 2,592,000 seconds =
// 25.92 seconds); that an average can hide a slow tail; that a target of 100%
// leaves no room for change. MEASURED in our own house: the outside-in
// witness .github/workflows/site-health.yml (browser-shaped requests against
// the live domain, line 12; requested every ten minutes, line 63; its own
// comment records a measured cadence of about 67 minutes, range 38 to 154,
// across 28 scheduled runs on 2026-08-14, lines 51-56; one retry so a single
// dropped connection is not an outage, line 380), and app/src/lib/site-health.js
// (each run up or down, line 42; today's checks and failures counted by
// probeStats, lines 53-61; the OpsBoard line, OpsBoard.jsx:199). FOUND, NOT
// CHANGED: the house measures but has set no objective, no error budget and no
// burn rate, and has promised no agreement. Choosing that number is a promise
// to the people who rely on the app, made by its keeper on purpose. re-review:
// 2027-01-15.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');
const CATALOG = join(ROOT, 'app', 'src', 'lib', 'sovereign-ai-class.js');

const WEEK = 107;
const ID = 'sov107-better-not-to-vow-than-to-vow-and-not-pay';
const TITLE = 'Better not to vow than to vow and not pay - SLI, SLO and SLA: what happened, what is good enough, and what was promised';

// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov107: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov107: reference does not resolve in the corpus -> "${r}"`);
  return t;
}

const TOKEN = /\{\{kjv:([^}|]+?)\}\}/g;
const readerRefs = [];
const seenReader = new Set();

function fill(text, isReaderPlace = false) {
  return String(text).replace(TOKEN, (_, ref) => {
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
// The sentences every reader place must carry, so a reader who reads ONE band
// still gets the tiers, the house finding and the date (DR-0795).
// -----------------------------------------------------------------------------
const REVIEW = 're-review: 2027-01-15';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED by one forwarded newsletter post, and taught as its view: the definitions, the five kinds of indicator, the three places to measure, the examples, and its alert advice. Trust it, and verify it: the two tables it drew as pictures did not come through, so their rows are not guessed, and the burn figures are our own arithmetic. ESTABLISHED, re-worked by hand: every percentage and budget above; that an average can hide a slow tail. MEASURED in our own code: an outside witness that checks the live site as a browser would, marks each check up or down, and shows today's count; asked to run every ten minutes, its own record shows about hourly; one retry before a failure counts. FOUND, NOT CHANGED: the house has set no objective, no error budget and no burn rate, and has promised no agreement, so how reliable the app is against a target is NOT YET MEASURED. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. One letter about computers taught this. We did not test all of it. So we say it was told to us. Two charts in the letter were pictures. They did not come to us. So we do not guess what they said. Some things are sure. The math in this lesson is right. We did it again by hand. We looked at our own app too. A helper checks our app from the outside. It writes down each check as good or bad. But we have not picked a goal yet. So how good the app is next to a goal is not yet measured. We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Told to us by one newsletter, and not tested by us: its three definitions, its five kinds of indicator, and its examples. Two of its tables were pictures that did not come through, so we do not guess what they said, and the burn numbers here are our own math. Sure: the math in this lesson, worked again by hand, and the fact that an average can hide the slow few. Measured in our own app: an outside checker visits the live site, marks each visit up or down, and shows today's count. It is asked to run every ten minutes, but its own record shows about once an hour. Not yet measured: how reliable the app is against a goal, because no goal has been set. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Reported by one newsletter: the three definitions, five indicator types, three measuring points, the checkout and contract examples, the alert advice. Two of its tables were images that did not come through; we do not invent them, and the burn figures are our own math. Established: every percentage and budget here, re-worked by hand; averages hide tails; a 100 percent target blocks change. Measured in our code: an outside-in checker of the live site, each run marked up or down, today's count shown on the ops board; asked for every 10 minutes, measured at about once an hour; one retry before a failure counts. Not yet measured: reliability against a target, because none is set. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The three definitions, the five kinds of indicator, the three places of measurement, the examples and the advice on alerting are reported by a single newsletter post and repeated as it states them; the two tables it drew as pictures did not arrive with the forward, and nothing is supplied in their place, while the burn-rate figures given here are our own arithmetic from the post's definition. The percentages and budgets have been worked again by hand and are established, as is the danger of an average and the cost of a perfect target. What this lesson says of the house is traced to its own code: an outside witness that checks the live site as a browser would, records each check as up or down, and shows the day's count; it is asked to run every ten minutes and its own record shows roughly hourly; it tries once more before it counts a failure. How reliable the app is against a target is not yet measured, because no target has been set. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, ask one of your children today what promise our family should keep even when it costs us, and listen to the end before you add a word; have them retell it, then teach them Ecclesiastes 5:5. Children, ask a parent or grandparent about a time they did more than they had promised, and why; hear all of it, then retell it in your own words. Then ask a friend this: what do we measure that nobody actually cares about. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - what makes a promise a good promise - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, Matthew 5:41. Children, ask your mom or your dad or your grandma or your grandpa about a time they kept a promise that was hard to keep. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: how do we know if we did a good job. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if you could only count one thing about how your week went, what would you count - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, Proverbs 20:10. Children, ask your mom, your dad or a grandparent about a time a promise had fine print they did not expect; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: what goal do we set that never changes what we do. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - where do you hold yourself to a higher bar than anyone asked of you, and why - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, Matthew 5:41. Children, ask your mom, your dad or a grandparent about a time a quiet habit turned into something others counted on; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: how fast are we spending what we have set aside. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - what is the difference between what you hope to do and what you have promised to do - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Ecclesiastes 5:5. Children, ask your parents or your grandparents about a time someone kept a promise to their own hurt, and what it taught them; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: which of our numbers would change what we do tomorrow. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson. The Word opens it, and no word about a number stands above
// that frame.
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a system design newsletter with ONE WORD typed above it: Lessons. It was about three short names people mix up, and the three questions they answer.`,
  `THE WORD FIRST, A VOW AND A SECOND MILE. Before a word about any number, hear what the Word says about promises. The Preacher is plain: {{kjv:Ecclesiastes 5:4}} And then the line this lesson is named for: {{kjv:Ecclesiastes 5:5}} A promise is a debt you choose to owe.
And Jesus, on the mountain, gave the other half: {{kjv:Matthew 5:41}} There is the mile that is owed, and the mile beyond it that is chosen. Be careful what you promise, then plan to go further than the promise. That is the shape of what follows.`,
  `THREE NUMBERS THAT CAN ALL BE TRUE. The newsletter opens with a scene: the dashboard says healthy, the engineers say the target was missed, the contract says the service is within its guarantee. All three can be true, because they measure different things.
The service level indicator, the SLI, is what actually happened. The service level objective, the SLO, is the level of performance the team agrees is good enough. The service level agreement, the SLA, is what has been formally promised to a customer, and what happens if that promise is missed. In an incident these can be three different numbers, and each one can be right.`,
  `START WITH WHAT HAPPENED. Take a checkout service. Over the last twenty-eight days it handled ten million valid requests, and 9,994,000 of them completed. Divide, and you get 99.94 percent. That is an indicator: good events over all the eligible events.
The division is easy; deciding what counts as good and eligible is the hard part. Processor load and queue depth help the people running the system, but a customer does not care that the processor reached eighty-two percent. They care whether checkout worked, was fast enough, and was right. So the newsletter names five kinds of indicator: availability, latency, freshness, correctness and durability.
The Word has a word for a measure that changes with the hand that holds it: {{kjv:Proverbs 20:10}} Two teams can both claim 99.9 percent while counting different things. An honest indicator is one measure, written down, that everyone uses.`,
  `WHERE YOU MEASURE MATTERS. Server logs are easy to collect, but never see the requests that failed before they arrived. Probes that act like a browser see more of the path, but only from the places you probe. Measuring inside the page is closest to what users feel, but means changing the app. Same indicator, three places, three answers. Most arguments about whether a service was up come down to where somebody stood when they measured.
The Word saw this in a courtroom: {{kjv:Proverbs 18:17}} The server's own logs speak first, in their own cause. The user's experience is the neighbor who comes and searches them.
Averages hide trouble too. If most requests finish in fifty milliseconds but five in a hundred take a full second, the average looks healthy while five people wait. Percentiles show it: the fiftieth is the typical request, the ninety-ninth the slow tail. The shepherd did not average his flock: {{kjv:Luke 15:4}}`,
  `HOW GOOD IS GOOD ENOUGH. The indicator says 99.94 percent happened. Is that acceptable? The indicator cannot say. You need a target. The objective might read: at least 99.9 percent of valid checkout requests must complete over a rolling twenty-eight days. Now the number has context. 99.94 is above the line.
But even 99.9 is vague without its rules. The newsletter listed what a useful objective spells out in a table drawn as a picture, and the picture did not come through in the forward, so we will not guess at its rows. The questions in the words around it are clear enough. Has a request failed if it never reached the application? Are client errors counted? Is the window a calendar month or a rolling one? Write the answers down before the incident, not during it.
And the target sits below one hundred percent on purpose. Perfect leaves no room for change, because every release carries risk and every step closer to perfect costs more. The phones and networks around your service fail too. The goal is enough reliability for the work, counted before building: {{kjv:Luke 14:28}}`,
  `THE GAP BECOMES A BUDGET. A target of 99.9 percent allows one tenth of one percent of requests to fail in the window. That allowance is the error budget. For ten million requests, it is ten thousand failures. Our checkout had six thousand failures, so it has spent sixty percent of its budget and has four thousand left.
Now the team has a measured amount of risk it has agreed to carry. Plenty left, keep shipping. Most of it spent, slow releases and turn to reliability. It scales: three million requests at 99.9 percent is a budget of three thousand, and one incident that fails fifteen hundred spends half.
Joseph ran Egypt this way. He laid up grain in the good years for a famine of known length, and spent it by plan: {{kjv:Genesis 41:36}}`,
  `HOW FAST IT IS GOING. A budget tells you how much failure you can afford. Burn rate tells you how fast you are spending it. A burn rate of one spends the budget at exactly the pace that uses all of it by the end of the window. A burn rate of ten spends it ten times faster.
The newsletter's table for a 99.9 percent target over thirty days was a picture too, so here is our own arithmetic, not its rows. Thirty days is 43,200 minutes, and one tenth of a percent of that is about forty-three minutes of full outage. At a burn rate of one, the budget lasts the thirty days. At two, fifteen days. At ten, three days. A total outage burns at one thousand, and spends the whole month's budget in about forty-three minutes.
A service can be inside its target and racing toward breaking it; react only when the thirty-day number drops, and you are too late. A fast burn may be worth waking someone for; a slow one, a ticket in working hours. Joseph did not only count the barns. He counted the years.`,
  `A NUMBER THAT CHANGES NOTHING. An objective earns its place only when the team has agreed in advance what happens when the budget runs out: pause risky releases and move people onto reliability. Without that, it is one more number people look at and walk away from. James saw that man: {{kjv:James 1:22}} The real question an objective answers is practical. Do we keep shipping, or do we stop and steady the service?`,
  `A PROMISE WITH CONDITIONS. Now sell the same checkout to online stores. The contract reads: monthly availability will stay above 99.9 percent, and if it falls below, eligible customers may receive service credits. That is an agreement. A real one spells out the covered service, the measurement, what counts as down, the exclusions, what the customer must do to claim, and the remedy. Two providers can advertise the same number and mean very different deals.
The quickest way to tell an objective from an agreement is one question: what happens if the target is missed? An objective drives the team's own decisions. An agreement carries a consequence someone else can collect. The honest provider pays it, even when it hurts: {{kjv:Psalms 15:4}}`,
  `KEEP THE GAP DELIBERATE. Objectives and agreements do different jobs, so their numbers do not have to match. Promise customers 99.9 percent, and hold the team to 99.95. If the month comes in at 99.93, the team's own target is missed, but the promise to customers is kept. That gap is useful. It gives the team time to answer falling reliability before it becomes a broken promise. Its size depends on impact, design, measurement doubt and the cost of a miss. What matters is that it is chosen. The promise is the first mile. The target the team holds itself to is the second.
The reverse is a warning: run far better than you say for long enough, and what you always do becomes a promise nobody wrote down. A promise can be made by habit as surely as by words.`,
  `WHERE IT STARTS TO BREAK. The newsletter is honest about the limits.
Dependencies cap what you can promise. If a critical system underneath fails often enough, no on-call speed will meet the target; that is an architecture problem. {{kjv:Proverbs 25:19}}
Very tight targets leave no time to react. At 99.999 percent a month, a full outage spends the whole budget in about twenty-six seconds, which may be faster than monitoring can even notice. No faster alert fixes that. Reliability at that level has to be built in: redundancy, automatic failover, safer releases. {{kjv:Ecclesiastes 4:12}}
Low traffic can make a burn rate lie: one failure in ten requests is ten percent. The math is right, and waking someone over it is still wrong; small services need a minimum count first. The Word set that rule for judges long ago: {{kjv:Deuteronomy 19:15}}
And too many objectives blur the ones that matter. {{kjv:Matthew 23:23}} The test is simple: does missing this one change an engineering decision? If not, it may not need to exist.`,
  `OUR OWN HOUSE, MEASURED, NOT PAINTED. This house has a witness that looks at the app from outside. It visits the live site as a browser would and asks whether the page answers, arrives whole, and is the newest build. Each run is recorded as up or down, and the operations board shows today's checks and failures. That is an indicator in its shape: good checks over all checks. And where it stands was chosen on purpose, outside, after a day when every deploy reported success while the site itself was down.
Two honest notes from its own record. It is asked to run every ten minutes, but its own comment records about once an hour, between thirty-eight minutes and two and a half hours, because its host slows scheduled jobs. And it tries once more before it counts a failure, so a single dropped connection is not called an outage: the two-witness rule in a few lines of code.
FOUND, NOT CHANGED. The house measures, but it has not set an objective. No file names a target, an error budget or a burn rate, and nothing has been promised in an agreement. Choosing that number is making a promise to the families who rely on this app, so it is made by the app's keeper, on purpose, not picked by a program for itself.`,
  `WHAT IS NEW HERE. One teaching, one lesson. Week one hundred four of this course teaches keeping a small failure from spreading. This week is measuring what happened, saying what is good enough, and promising only what you will keep.`,
  `THE BRIGHT LINE. Every target in this lesson sits below one hundred percent on purpose, because everything we build fails sometimes. Yahweh does not: {{kjv:Lamentations 3:22}} {{kjv:Lamentations 3:23}} His promises carry no exclusions and no error budget: {{kjv:2 Corinthians 1:20}}`,
  `IT IS HIS HAND. Every agreement needs someone who stands behind it. The Word names Him: {{kjv:Hebrews 7:22}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne is for ever, {{kjv:Hebrews 1:8}} and the One in whom all things hold together: {{kjv:Colossians 1:17}}`,
  `FOUR THINGS FOR THE HOUSE. One: measure what users feel, where they feel it, with one measure everyone uses. Two: set a target below one hundred percent, and write down the rules around it. Three: treat the gap as a budget, and watch how fast you are spending it. Four: promise less than you aim for, and keep what you promise.`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
WHO SENT THIS. Darrell sent us a letter about computers. He wrote one word on top. The word was Lessons. The letter was about three short names. Each name asks one question. What really happened? What is good enough? What did we promise?
THE WORD FIRST. Long ago a wise king wrote about promises. He said to keep them fast. {{kjv:Ecclesiastes 5:4}} Then he said this. {{kjv:Ecclesiastes 5:5}} So it is better to say no than to break your word. A promise is a big thing.
Jesus said something too. In His day a soldier could make you carry his bag for one mile. Jesus said to go two. {{kjv:Matthew 5:41}} One mile is what you owe. The next mile is what you give. Keep both of these in your heart. Be careful what you promise. Then do more than you promised.
THREE NAMES. Think of a lemonade stand. You sold lemonade all week. Here are three questions about it. First, what really happened? Maybe one hundred kids came, and ninety-nine got a cup. That is the first name. Grown-ups call it an SLI. It is like a score you keep. Second, what is good enough? Maybe you and your mom say, we want almost every kid to get a cup. That is the second name, an SLO. It is a goal you set. Third, what did you promise? Maybe you told your friends, you will get a cup or your money back. That is the third name, an SLA. It is a promise to others.
COUNT FAIR. When you keep score, count fair. The Bible says two kinds of weights are wrong. {{kjv:Proverbs 20:10}} If you count one way on Monday and a new way on Tuesday, your score fibs. Pick one way to count. Use it every day.
WHO TELLS IT. Where you stand to count also matters. If you only ask the stand, it may say all is well. But a kid who left with no cup knows more. {{kjv:Proverbs 18:17}} Ask the kids, not just the stand.
THE ONE. Say ninety-nine kids got their lemonade fast. One kid waited a very long time. Is that all fine? Jesus told about a man with one hundred sheep. {{kjv:Luke 15:4}} He went to find the one. Do not let the big group hide the one who waited.
NOT ONE HUNDRED. Why not make the goal one hundred out of one hundred? Because things go wrong. A cup spills. The ice runs out. If your goal is perfect, you can never try a new thing. Count the cost first. {{kjv:Luke 14:28}}
A LITTLE ROOM. If your goal is ninety-nine cups for every hundred kids, then one cup can go wrong. That one is your room to make a mistake. Grown-ups call it a budget for errors. Joseph saved food for hard years. {{kjv:Genesis 41:36}} He knew how much he had. He knew how long it had to last.
HOW FAST. Think of a jar of cookies for the whole week. If you eat half on Monday, there is trouble ahead. The jar is not empty yet. But it is going fast. If you spill five cups on Monday, you used up a lot of room fast. Watch how fast your room goes. Joseph counted the years, not just the food.
A GOAL THAT DOES SOMETHING. A goal should change what you do. If cups keep spilling, slow down and fix the table. Do not just look and walk away. {{kjv:James 1:22}}
A PROMISE. A promise to friends is bigger than a goal. If you break it, you owe them. A good person keeps a promise even when it hurts. {{kjv:Psalms 15:4}}
THE SECOND MILE. Here is a smart trick. Promise your friends ninety-nine. Then aim for even more yourself. If you miss your own goal a little, you still keep your promise. That is the second mile.
WHEN IT IS HARD. If your lemons come from a store that is often closed, you cannot promise much. {{kjv:Proverbs 25:19}} Two or three helpers are better than one. {{kjv:Ecclesiastes 4:12}} If only ten kids come and one cup spills, do not panic. One bad cup is one witness. {{kjv:Deuteronomy 19:15}} And do not count too many little things. Count what matters most. {{kjv:Matthew 23:23}}
OUR OWN APP. Our app has a helper that checks it from the outside. It visits the app, like you would. It writes down each visit as good or bad. A page shows how many checks were good today. If one visit fails, it tries once more before it says the app is down. But we have not picked a goal yet. We have not made a promise with a number yet. Picking one is a big choice. Our leader will make it on purpose.
WHAT IS NEW. Another lesson taught how to keep one small problem from spreading. This one teaches how to keep score, set a goal, and keep a promise.
YAHWEH KEEPS HIS WORD. Our goals are less than perfect. Yahweh is perfect. His love never runs out. {{kjv:Lamentations 3:22}} {{kjv:Lamentations 3:23}} He always does what He says. {{kjv:2 Corinthians 1:20}}
JESUS STANDS BEHIND IT. Jesus stands behind Yahweh's promise to us. {{kjv:Hebrews 7:22}} Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} {{kjv:John 3:16}} His throne lasts forever. {{kjv:Hebrews 1:8}} He holds everything together. {{kjv:Colossians 1:17}}
FOUR THINGS TO DO. Count fair. Set a goal that is not perfect. Watch your room for mistakes. Promise less than you aim for, and keep it.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter about how computer systems are measured, with one word on top: Lessons. It was about three names that sound almost the same and mean three different things. One is what happened. One is the goal. One is the promise.
THE WORD FIRST. Before any number, read what the Word says about promises. The Preacher wrote: {{kjv:Ecclesiastes 5:4}} And then: {{kjv:Ecclesiastes 5:5}} Saying no is better than breaking your word. And Jesus taught the second mile: {{kjv:Matthew 5:41}} There is the mile you owe and the mile you choose to add. Promise carefully, then go past your promise. Keep that picture in mind.
THE THREE NAMES. Picture a school bus. The SLI, the indicator, is what really happened: the bus was on time 196 days out of 200. The SLO, the objective, is the goal the drivers set: on time at least 97 days in every 100. The SLA, the agreement, is what the district promised parents, written down, with what happens if it fails. All three can say different things on the same day, and all three can be true.
A CHECKOUT EXAMPLE. The newsletter used a store checkout. In twenty-eight days it handled ten million real requests, and 9,994,000 worked. That is 99.94 percent. Good events divided by all the events that count. The hard part is deciding what counts. A busy processor is not an indicator. Shoppers do not care about that. They care that checkout worked, was fast, and was right. So good indicators measure things like how many requests worked, how many were fast enough, and whether the data was fresh, correct and safely kept.
ONE MEASURE. Two teams can both say 99.9 percent and mean different things. The Word calls that out: {{kjv:Proverbs 20:10}} Pick one way to count and keep it.
WHERE YOU STAND. Server logs miss the requests that never reached the server. A probe that acts like a browser sees more, but only from a few places. Code inside the page sees the most, but takes work to build. Same question, three different answers. {{kjv:Proverbs 18:17}} The server tells its side first; the user is the one who checks it.
THE SLOW FEW. Here is a trap that fools a lot of smart people. If most pages load in fifty milliseconds but five in a hundred take a full second, the average still looks fine. That is why teams look at the ninety-ninth percentile, the slow end. Jesus told of a shepherd who went after one sheep out of a hundred: {{kjv:Luke 15:4}}
GOOD ENOUGH, NOT PERFECT. The goal might be 99.9 percent over a rolling twenty-eight days. The newsletter listed what a goal should spell out in a table that was a picture, and it did not come through, so we do not guess it. But the questions are clear. Does a request that never arrived count? Are user mistakes counted? Is it a calendar month or a rolling window? And the goal stays under 100 percent on purpose. Perfect leaves no room to change anything, and every step closer costs more. {{kjv:Luke 14:28}}
THE BUDGET. The 0.1 percent left over is the error budget. For ten million requests, that is ten thousand failures you can afford. The checkout had six thousand, so it used sixty percent. Plenty left means keep shipping. Almost gone means slow down and fix things. Joseph saved grain for a famine of known length: {{kjv:Genesis 41:36}}
HOW FAST. Burn rate is how fast the budget goes. A rate of one uses it up right at the end of the month. A rate of ten uses it ten times faster. Our own math, since the newsletter's table was a picture: a 99.9 percent goal over thirty days allows about forty-three minutes of full outage. At ten, the budget lasts three days. A full outage empties it in about forty-three minutes. Fast burn, wake someone up. Slow burn, a ticket for the morning.
A GOAL MUST DO SOMETHING. Agree ahead of time what happens when the budget runs out, like pausing risky changes and fixing what broke. Otherwise the goal is just a number people glance at and forget. {{kjv:James 1:22}}
TRY IT. Think about your phone battery. At lunch it says sixty percent, so you feel fine. But if it dropped forty percent in one hour, it will be dead soon. The number looks okay. The speed is the problem. That is why teams watch the burn rate, not only what is left.
THE PROMISE. An agreement is a promise with fine print: what is covered, how it is measured, what counts as down, what is left out (the exclusions), how to claim, and what you get. The quick test is this. What happens if it is missed? A goal changes the team's plans. An agreement owes someone something. {{kjv:Psalms 15:4}}
THE GAP. Promise 99.9 percent and aim for 99.95. If you hit 99.93, you missed your goal but kept your promise. That gap buys time. It is the second mile, chosen on purpose. But watch out: if you always do far better than you promised, people start counting on it, and habit becomes a promise.
WHEN IT BREAKS. A service leaning on a shaky part cannot promise much: {{kjv:Proverbs 25:19}} At 99.999 percent a month, a full outage uses the whole budget in about twenty-six seconds, so reliability must be built in with backups: {{kjv:Ecclesiastes 4:12}} With very little traffic, one failure looks huge, so wait for more than one: {{kjv:Deuteronomy 19:15}} And too many goals hide the important ones: {{kjv:Matthew 23:23}}
OUR OWN APP. Our app has an outside checker. It visits the live site like a browser, checks that the page and its code arrived, and marks each visit up or down. The ops board shows today's count. It tries once more before calling a failure. But no goal and no promise with a number has been set yet. That choice belongs to the one who keeps this app.
WHAT IS NEW. Week one hundred four teaches stopping a small failure from spreading. This week teaches measuring, goals and promises.
THE BRIGHT LINE. Our goals stay under perfect because our systems fail. Yahweh does not: {{kjv:Lamentations 3:22}} {{kjv:Lamentations 3:23}} {{kjv:2 Corinthians 1:20}}
IT IS HIS HAND. Jesus is the one who guarantees the better covenant: {{kjv:Hebrews 7:22}} He is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne lasts forever, {{kjv:Hebrews 1:8}} the One who holds it all together. {{kjv:Colossians 1:17}}
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
WHO SENT THIS. A system design newsletter, forwarded by Darrell with one word: Lessons. Its subject is three acronyms that get used as if they were the same, and why they are not.
THE WORD FIRST. The Word speaks before the numbers. {{kjv:Ecclesiastes 5:4}} Then the line the lesson is named for: {{kjv:Ecclesiastes 5:5}} And Jesus on the second mile: {{kjv:Matthew 5:41}} One mile is required. The second is chosen. Promise with care, then go beyond it. Everything else here hangs on that.
THE THREE. SLI is the indicator, the measured result. SLO is the objective, the line the team calls acceptable. SLA is the agreement, the written promise to a customer, plus the consequence for breaking it. During one incident, the dashboard, the team and the contract can show three different numbers and each be correct.
A CASE YOU ALREADY KNOW. Think about a streaming app you use. What happened is how many of your shows started without buffering this month. The goal is what the company's engineers aim for. The promise is what the paid plan actually says you are owed, which is usually far less than what the app normally does. Three numbers, three audiences.
THE INDICATOR. The newsletter's example: a checkout service, ten million valid requests in twenty-eight days, 9,994,000 completed, 99.94 percent. Good events over eligible events. The math is simple; defining good and eligible is not. Processor load and queue depth help operators, but users do not feel them. Indicators should track availability, latency, freshness, correctness and durability, the things a user actually notices. And use one definition: {{kjv:Proverbs 20:10}}
THE VANTAGE POINT. Where you stand changes what you see. Server logs never see requests that died before arriving. Browser-style probes see more of the path but only sample a few locations. In-page instrumentation sees the most but needs code changes and a reliable pipeline. Pick wrong and you get a different answer. {{kjv:Proverbs 18:17}} Averages lie too: if five percent of requests take twenty times longer, the mean hides them, so teams watch p50 for the typical case and p99 for the tail. {{kjv:Luke 15:4}}
THE OBJECTIVE. Say 99.9 percent of valid checkouts succeed over a rolling twenty-eight days. Now 99.94 has meaning. The newsletter's table on what an objective must specify was an image that did not come through, but the questions are in the text: do unreached requests count, are client errors in, calendar or rolling window. Targets stay under 100 percent deliberately, because every deploy carries risk, cost rises steeply near perfect, and the networks around you fail anyway. {{kjv:Luke 14:28}}
THE BUDGET. The slack is the error budget: 0.1 percent of ten million is ten thousand allowed failures. Six thousand spent means sixty percent used. Budget left, ship normally; budget gone, slow down and stabilize. Three million requests gives three thousand; one fifteen-hundred-failure incident burns half. {{kjv:Genesis 41:36}}
THE BURN RATE. A burn rate of one exhausts the budget exactly at the window's end; ten does it ten times faster. The newsletter's thirty-day table was also an image, so these are our numbers from its definition: thirty days is 43,200 minutes, so 99.9 percent allows about 43 minutes of total outage. Rate two lasts fifteen days, rate ten three days, and a full outage, rate one thousand, about 43 minutes. You can be inside your objective and still be heading for a breach, so alert on burn: page fast burns, ticket slow ones.
WHY IT MATTERS. Decide in advance what happens when the budget is gone. Maybe you freeze risky releases. Maybe you move people onto fixes. Write it down before you need it. Otherwise the objective is decoration on a screen. {{kjv:James 1:22}}
A QUICK DRILL. Try this with a friend. Your phone battery is your budget for the day. It is noon and you are at sixty percent. Is that fine? Not if you burned forty percent in the last hour. The level says you are okay. The rate says you will be dead by two. That is the whole idea of a burn rate.
THE AGREEMENT. Now the promise. A contract might promise monthly uptime above 99.9 percent. If it drops, the customer gets credits. A real agreement defines the covered service, the measurement method, what counts as downtime, exclusions, what the customer must do to claim, and the remedy. Same percentage, very different deals. Test: what happens on a miss? Objective, internal decisions. Agreement, an external consequence. {{kjv:Psalms 15:4}}
THE DELIBERATE GAP. Promise 99.9, target 99.95. Land at 99.93 and you missed the objective but kept the agreement, with time to recover before a breach. The size of the gap depends on impact, design, measurement uncertainty and the cost of a miss; the point is that it is intentional. That is the second mile. Flip side: overdeliver long enough and users treat your habit as a promise.
FAILURE MODES. Dependencies cap you: {{kjv:Proverbs 25:19}} At 99.999 percent monthly, a full outage spends the budget in about 26 seconds, so the answer is redundancy, failover and safer deploys, not faster paging: {{kjv:Ecclesiastes 4:12}} Low traffic makes rates noisy, one failure in ten requests is ten percent, so require a minimum count: {{kjv:Deuteronomy 19:15}} And too many objectives dilute focus: {{kjv:Matthew 23:23}} Keep only the ones that change a decision.
OUR OWN HOUSE. Our app has an outside-in witness. It requests the live site like a browser, checks the page, its bundle and the build version, logs each run as up or down, and puts today's count on the ops board. One retry happens before a failure counts. It is scheduled every ten minutes, but its own notes measured about once an hour, since the host throttles scheduled jobs. What the house does not have is an objective, an error budget, a burn rate, or a numeric promise. Setting one is a deliberate decision for the app's keeper.
SO WHAT FOR YOU. You do this already. You have a grade you got. You have a grade you aim for. And you have what you told your parents you would get. Keep the last one lower than the second. Then a bad week does not break your word.
WHAT IS NEW. Week one hundred four covers containing failures. This week covers measuring them, budgeting for them and promising around them.
THE BRIGHT LINE. Every target here is below 100 percent because what we build breaks. Yahweh does not: {{kjv:Lamentations 3:22}} {{kjv:Lamentations 3:23}} {{kjv:2 Corinthians 1:20}}
IT IS HIS HAND. Jesus stands behind the better covenant as its guarantee: {{kjv:Hebrews 7:22}} He is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands forever, {{kjv:Hebrews 1:8}} and the One in whom all things consist. {{kjv:Colossians 1:17}}
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter on the design of computer systems, with a single word written above it: Lessons. Its subject was three terms that are often used as though they were interchangeable, and the three distinct questions they answer.
THE WORD FIRST. The Scriptures speak to promises long before they speak to any measurement. The Preacher counselled: {{kjv:Ecclesiastes 5:4}} And he went on to the sentence that names this lesson: {{kjv:Ecclesiastes 5:5}} The Lord Jesus added the other half in the Sermon on the Mount: {{kjv:Matthew 5:41}} There is the mile that is required and the mile that is freely given. A careful promise, and then a performance that goes beyond it; that is the frame for everything that follows.
THREE QUESTIONS. The indicator answers what actually happened. The objective answers what level of performance the team considers acceptable. The agreement answers what has been formally promised to a customer, together with the remedy if that promise is broken. In the course of a single incident, these may be three different figures, each of them correct.
MEASURING WHAT HAPPENED. The newsletter's illustration is a service that completes purchases. Across twenty-eight days it received ten million valid requests, of which 9,994,000 succeeded: 99.94 percent. The sum is simple: good events divided by eligible events. The hard part is agreeing what is good and what is eligible. Much of what a system reports, such as processor load or the length of a queue, is useful to its operators and of no direct concern to the customer, who cares whether the purchase went through, quickly and correctly. The author therefore commends indicators of availability, latency, freshness, correctness and durability. The Word has long required a single honest standard: {{kjv:Proverbs 20:10}}
THE POINT OF OBSERVATION. A measurement taken from the server's own records cannot see requests that never arrived. Probes that behave like a browser see more of the journey, but only from selected places. A measurement within the page comes closest to the customer's experience, but requires changes to the application. The same question may receive three answers. {{kjv:Proverbs 18:17}} Averages, moreover, conceal; where most requests take fifty milliseconds and five in a hundred take a full second, the mean remains reassuring while a portion of customers wait. Percentiles, the fiftieth and the ninety-ninth, bring the tail into view, much as the shepherd in the parable reckoned with the one rather than the hundred: {{kjv:Luke 15:4}}
WHAT IS ACCEPTABLE. An objective gives the figure its meaning: for example, that 99.9 percent of valid purchases succeed over a rolling twenty-eight days. The newsletter set out the particulars such an objective ought to state in a table rendered as a picture, which did not arrive with the forward, and its contents are not supplied here. The surrounding text nevertheless names the questions: whether a request that never reached the application counts as a failure, whether errors caused by the customer are included, and whether the period is a calendar month or a rolling window. The target is set below one hundred percent deliberately, since perfection permits no change, each increment toward it costs more, and the networks surrounding any service are themselves imperfect. {{kjv:Luke 14:28}}
THE ALLOWANCE. The difference between the objective and perfection is the error budget: one tenth of one percent of ten million requests is ten thousand failures. Six thousand failures would consume sixty percent of it. A team with ample budget continues its ordinary pace of change; a team that has nearly exhausted it turns its attention to reliability. Joseph's stewardship in Egypt followed the same discipline, laying up a known store against a known length of famine: {{kjv:Genesis 41:36}}
THE RATE OF SPENDING. The burn rate expresses how quickly the budget is being consumed: a rate of one exhausts it precisely at the end of the period, a rate of ten in a tenth of the time. The newsletter's table for a thirty-day period was likewise a picture, so the following is our own arithmetic from its definition. Thirty days contain 43,200 minutes, and one tenth of one percent is about forty-three minutes of complete outage. At a rate of two the budget lasts fifteen days, at ten it lasts three, and a total outage, a rate of one thousand, exhausts it in roughly forty-three minutes. A service may therefore be within its objective and yet approaching a breach; a rapid burn may warrant summoning someone at once, a slow one only an inquiry in working hours.
A FIGURE THAT DIRECTS ACTION. An objective has value only where the team has agreed beforehand what follows when the budget is spent, such as suspending risky changes and turning effort to stability. Otherwise it is merely observed and forgotten. {{kjv:James 1:22}}
THE FORMAL PROMISE. An agreement with business customers might guarantee monthly availability above 99.9 percent, with credits if that is not achieved. A proper agreement defines the service covered, the method of measurement, what constitutes downtime, the exclusions, the customer's obligations in making a claim, and the remedy. The same percentage may conceal very different terms. The decisive question is what follows a miss: an objective governs internal decisions, while an agreement carries a consequence another party may claim. The righteous man keeps such a promise at his own cost: {{kjv:Psalms 15:4}}
THE INTENTIONAL MARGIN. A firm might promise 99.9 percent while holding its engineers to 99.95. Should the month close at 99.93, the internal objective is missed but the promise to customers is kept, and the margin has bought time to respond. Its proper size depends on the business consequences, the design of the system, the uncertainty of measurement and the cost of failing the agreement; what matters is that it is chosen. It is the second mile, kept on purpose. The newsletter adds a caution: performance consistently far above what is stated becomes, in practice, an unwritten promise on which others rely.
THE LIMITS. A service depending on unreliable systems cannot promise more than they allow: {{kjv:Proverbs 25:19}} At 99.999 percent monthly, a complete outage exhausts the budget in about twenty-six seconds, faster than monitoring may detect, so reliability at that level must come from redundancy and automatic recovery: {{kjv:Ecclesiastes 4:12}} With very little traffic a single failure produces an alarming rate, so a minimum count is required before anyone is called: {{kjv:Deuteronomy 19:15}} And an excess of objectives obscures the important ones: {{kjv:Matthew 23:23}}
THIS HOUSEHOLD'S OWN APP. The app has an outside witness that requests the live site as a browser would, confirms that the page and its program arrived intact and that the newest build is being served, and records each check as up or down, with the day's tally shown on the operations board. It makes one further attempt before recording a failure. It is scheduled every ten minutes, though its own notes record that in practice it ran about hourly. No objective, error budget, burn rate or numerical promise has yet been set; that is a deliberate decision reserved to the keeper of the app.
WHAT IS NEW. Week one hundred four of this course concerns preventing a small failure from spreading. This week concerns measuring reliability, defining what is sufficient, and promising only what will be kept.
THE BRIGHT LINE. Every target in this lesson lies below one hundred percent because every human work fails at times. Yahweh does not: {{kjv:Lamentations 3:22}} {{kjv:Lamentations 3:23}} {{kjv:2 Corinthians 1:20}}
IT IS HIS HAND. The Word names the One who guarantees the better covenant: {{kjv:Hebrews 7:22}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son whom the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne endures for ever, {{kjv:Hebrews 1:8}} and the One in whom all things consist. {{kjv:Colossians 1:17}}
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}. The Preacher said it first: {{kjv:Ecclesiastes 5:5}} And Jesus taught the second mile: {{kjv:Matthew 5:41}} A service level indicator is what actually happened; a service level objective is what the team calls good enough; a service level agreement is what was formally promised, and what is owed if it is missed. Keep the promise below the target on purpose, treat the gap as a budget, watch how fast it burns, and keep what you promise.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 107 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One thing you measure that nobody actually feels. One goal you set that has never changed what you do. One promise you made that you should either keep or stop making. {{kjv:Ecclesiastes 5:5}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Ecclesiastes 5:5}} {{kjv:Matthew 5:41}} {{kjv:Proverbs 20:10}} {{kjv:Proverbs 18:17}} {{kjv:Genesis 41:36}} {{kjv:Psalms 15:4}} {{kjv:Deuteronomy 19:15}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own work.
First, read Ecclesiastes 5:1-7. Mark what the Preacher says about the mouth, the vow and the payment. Write one sentence on a promise you made too quickly.
Second, read Matthew 5:38-42. Write down the difference between the first mile and the second, and who chooses each.
Third, read Genesis 41:33-36. Write down what Joseph measured, how long it had to last, and what he did before the famine began.
And one verification reading, because this course works this way. The three definitions, the five kinds of indicator and the alert advice are the newsletter's, reported. The percentages and budgets are established, worked again by hand. Our outside witness is measured from our code. How reliable the app is against a target is not yet measured, because no target has been set.`,
    plan: `PLAN. Decide four steps before the week starts, and decide who hears them.
One: the indicator. Name one thing in your work or home you will count this week, counted the same way every day, from where the people it serves actually stand.
Two: the objective. Write down what good enough looks like for it, below perfect, with the rules for what counts.
Three: the budget. Decide how many misses you can afford this week, and what you will stop doing if they are spent early.
Four: the promise. Name one promise you will make to someone else, smaller than your own target, and the remedy if you miss it.
Then name the person who will ask you about all four on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Count the one thing you planned, the same way each day, and keep the record.
Teach the verse at a meal: better is it that thou shouldest not vow, than that thou shouldest vow and not pay. Ask a child what makes a promise a good one.
At the end of the week, answer three questions to the person who is asking. What did the count show? How fast did you spend your budget? Did you keep the promise, and did you go the second mile?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lessons, over a system design newsletter, answered from the Word.`,
    `The hour opened on vows and the second mile, Ecclesiastes 5:5 and Matthew 5:41, before any word about a number.`,
    `The indicator, the objective and the agreement told apart: what happened, what is good enough, what was promised.`,
    `Good events over eligible events, and why processor load is not an indicator users feel.`,
    `One honest measure, not two (Proverbs 20:10).`,
    `Where you measure changes the answer: server logs, browser probes and in-page measurement (Proverbs 18:17).`,
    `Averages hide the slow tail; percentiles show it (Luke 15:4).`,
    `Targets below one hundred percent on purpose (Luke 14:28).`,
    `The error budget and the burn rate, with the arithmetic worked by hand (Genesis 41:36).`,
    `An objective only matters if it changes a decision (James 1:22).`,
    `An agreement is a promise with conditions and a remedy (Psalms 15:4).`,
    `A deliberate gap between the target and the promise: the second mile, chosen.`,
    `Where it breaks down: dependencies, very tight targets, low traffic and too many objectives (Proverbs 25:19; Ecclesiastes 4:12; Deuteronomy 19:15; Matthew 23:23).`,
    `Our own outside witness measured: up or down per check, one retry, and no target yet set.`,
    `Jesus confessed as the One who guarantees a better covenant, the Lamb of Yahweh and the Eternal Son (Hebrews 7:22).`,
    `The reported, the established, the measured and the still open told apart in every reader place, with a dated re-review.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Matthew 5:41',
      title: 'The bakery that promised Saturday',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A small bakery took orders for birthday cakes. For years the owner told every customer the same thing: your cake will be ready by Saturday noon. Most weeks every cake was ready by Friday night, and customers came to expect that.
Then one Friday the oven failed. Three cakes were not done until Saturday morning. Two customers were upset, though both cakes were ready well before noon. The owner had never broken her promise. Her habit had made a second promise nobody wrote down.
She sat down with her daughter, who kept the shop's books, and they did three things. They started keeping a simple record: how many cakes were ready by Friday night, and how many by Saturday noon. They set a goal for themselves: nineteen in every twenty by Friday night. And they kept the promise to customers where it had always been, Saturday noon, with a free dozen cookies if they ever missed it.
The next time the oven failed, the record showed they had missed their own goal that month, and they slowed down on new cake designs until the oven was fixed. But every cake was ready by Saturday noon. The daughter said later that the promise was the first mile, and the Friday goal was the second, and the gap between them was what let them breathe.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Ecclesiastes 5:5',
      title: 'The number on the wall',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A company that ran a booking system for clinics put a big screen on the office wall. It showed one number: uptime, 99.99 percent, all month, every month. The sales team put that number in their pitch, and a new contract promised 99.99 percent to a large clinic group, with refunds if it was missed.
Then a clinic called. Patients had been unable to book for most of a morning. The engineers looked at the screen. 99.99 percent. They looked closer. The number came from the servers' own records, and the servers had been fine. A provider between the clinics and the servers had been failing, and those requests never arrived, so they were never counted. The average across all the clinics also hid that one region had been far slower than the rest for weeks.
The contract had promised a number the company had never truly measured. Refunds went out, and the company paid them without argument. Then the engineers moved their measuring to where patients stood, counted the slow requests as well as the failed ones, set a target below what they had been claiming, and the next contract promised less than the target. The founder said later that the screen had never lied about the servers. It had just been answering a question no patient had asked.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What does Ecclesiastes 5:5 say is better?',
        options: ['To vow often', 'Not to vow, than to vow and not pay', 'To vow only in writing'],
        answer: 1,
        explain: 'A promise is a debt you choose to owe. The Word says it is better not to make one than to make it and not keep it.',
      },
      {
        q: 'Which of the three names describes what actually happened?',
        options: ['The service level indicator', 'The service level objective', 'The service level agreement'],
        answer: 0,
        explain:
          'The indicator is the measurement: good events over eligible events, such as 9,994,000 successes out of 10,000,000 valid requests, 99.94 percent.',
      },
      {
        q: 'Why is processor load usually not a good indicator?',
        options: [
          'It is too hard to measure',
          'Users do not feel it directly; they feel whether the service worked, was fast and was right',
          'It is always one hundred percent',
        ],
        answer: 1,
        explain: 'Operational signals help the people running a system, but an indicator should measure the quality of service the user actually experiences.',
      },
      {
        q: 'Why can the same indicator give different answers?',
        options: [
          'Because computers are random',
          'Because it can be measured in different places, such as server logs, browser probes or inside the page',
          'Because indicators change every day',
        ],
        answer: 1,
        explain:
          'Server logs miss requests that never arrived; probes see more of the path but only sample; in-page measurement is closest to the user. He that is first in his own cause seemeth just (Proverbs 18:17).',
      },
      {
        q: 'Why do teams look at the ninety-ninth percentile and not only the average?',
        options: ['It is easier to compute', 'An average can hide a slow tail that a few users suffer', 'Averages are always wrong'],
        answer: 1,
        explain: 'If five requests in a hundred take twenty times longer, the average still looks healthy. The shepherd went after the one (Luke 15:4).',
      },
      {
        q: 'Why is an objective set below one hundred percent on purpose?',
        options: [
          'Because engineers are lazy',
          'Because a perfect target leaves no room for change, costs more and more, and the world around the service fails anyway',
          'Because customers prefer failures',
        ],
        answer: 1,
        explain: 'Every release carries risk. The goal is enough reliability for the work, counted before building (Luke 14:28).',
      },
      {
        q: 'With a 99.9 percent objective over ten million requests, what is the error budget?',
        options: ['1,000 failed requests', '10,000 failed requests', '100,000 failed requests'],
        answer: 1,
        explain: 'One tenth of one percent of ten million is ten thousand. A checkout with six thousand failures has spent sixty percent of it.',
      },
      {
        q: 'What does a burn rate of ten mean?',
        options: [
          'Ten failures have happened',
          'The budget is being spent ten times faster than the pace that would use it all by the end of the window',
          'The service is ten percent down',
        ],
        answer: 1,
        explain:
          'On a 99.9 percent target over thirty days, a burn rate of ten empties the budget in three days. Joseph counted the years, not only the barns (Genesis 41:36).',
      },
      {
        q: 'What is the quickest way to tell an objective from an agreement?',
        options: ['Ask who wrote it', 'Ask what happens if the target is missed', 'Ask how many decimal places it has'],
        answer: 1,
        explain:
          'An objective drives the team’s own decisions. An agreement carries a consequence a customer can claim, such as service credits, and the honest provider pays it (Psalms 15:4).',
      },
      {
        q: 'Why promise customers 99.9 percent while the team aims for 99.95?',
        options: [
          'To trick customers',
          'So that falling reliability misses the team’s own target first, leaving time to respond before the promise is broken',
          'Because the two numbers must always match',
        ],
        answer: 1,
        explain: 'At 99.93 percent the team’s target is missed but the promise is kept. The promise is the first mile, the target the second (Matthew 5:41).',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Ecclesiastes 5:4-5 and Matthew 5:41 aloud before you say one word about any number. Then ask the room: what is the difference between what you did, what you hoped to do, and what you promised to do?
Ten minutes: the three names, with the checkout numbers on a board. Ten minutes: where you measure and what an average hides. Ten minutes: the budget and the burn rate, worked by hand together. Ten minutes: the agreement, and the deliberate gap. Ten minutes: where it breaks down, and our own outside witness. Close with Lamentations 3:22-23 and Hebrews 7:22, and the bright line: our targets are below perfect, and Yahweh's faithfulness is not.`,
    talkingPoints: [
      `Better is it that thou shouldest not vow, than that thou shouldest vow and not pay (Ecclesiastes 5:5).`,
      `Go with him twain (Matthew 5:41).`,
      `What happened, what is good enough, what was promised.`,
      `Good events over eligible events.`,
      `One measure, not two (Proverbs 20:10).`,
      `Where you stand changes the answer (Proverbs 18:17).`,
      `The average hides the one (Luke 15:4).`,
      `Below one hundred percent on purpose (Luke 14:28).`,
      `The budget and how fast it burns (Genesis 41:36).`,
      `A number that changes nothing (James 1:22).`,
      `A promise with a remedy (Psalms 15:4).`,
      `Our outside witness counts up and down, and no target is set yet.`,
      `His compassions fail not (Lamentations 3:22); Jesus, who guarantees the better covenant (Hebrews 7:22).`,
    ],
    discussionPrompts: [
      `What do you measure that nobody actually feels?`,
      `Where do you stand when you decide whether something went well?`,
      `What goal have you set that has never changed what you do?`,
      `What promise have you made that you should either keep or stop making?`,
      `Where has a habit of yours quietly become a promise to someone else?`,
      `How does Hebrews 7:22 change what it means to have Someone stand behind a promise?`,
    ],
  },
  lesson: [...LESSON, FACTS.lesson, TALK.lesson].join('\n\n'),
  levels: { child: CHILD, youth: YOUTH, teen: TEEN, senior: SENIOR },
};
const filled = fillDeep({ ...MODULE, anchor: { ...MODULE.anchor, ref: '' } });
readerRefs.length = 0;
seenReader.clear();
filled.bigIdea = fill(MODULE.bigIdea, true);
filled.inApp = fill(MODULE.inApp, true);
filled.lesson = fill(MODULE.lesson, true);
filled.levels = {
  child: fill(CHILD, true),
  youth: fill(YOUTH, true),
  teen: fill(TEEN, true),
  senior: fill(SENIOR, true),
};
filled.anchor.theme = fill(MODULE.anchor.theme);
filled.anchor.ref = readerRefs.join('; ');
// -----------------------------------------------------------------------------
// Refuse to splice a lesson that fails its own measures
// -----------------------------------------------------------------------------
const { fourBandFaults, fk, words, overlapOf, FOUR_BANDS } = await import('../app/src/__tests__/fixtures/four-band-ladder.js');
const adultWords = words(filled.lesson);
console.log(`sov107: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov107: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov107: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov107: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov107: refusing to splice a lesson that fails the four-band ladder');
}

// -----------------------------------------------------------------------------
// Splice
// -----------------------------------------------------------------------------
const OPEN = 'export const SOVEREIGN_AI_MODULES = [';
let src2 = readFileSync(CATALOG, 'utf8');
let end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
if (end2 < 0) throw new Error('sov107: could not find the end of SOVEREIGN_AI_MODULES');

if (src2.includes(ID)) {
  if (!process.argv.includes('--rebuild')) throw new Error(`sov107: ${ID} is already in the catalog; pass --rebuild to replace it`);
  const from = src2.indexOf(`  {\n    "id": "${ID}"`);
  if (from < 0) throw new Error('sov107: the id is in the file but not as a module literal; refusing to rebuild');
  const withComma = src2.indexOf('\n  },', from);
  const atArrayEnd = src2.indexOf('\n  }\n];', from);
  const ends = [
    withComma >= 0 && withComma < end2 ? { at: withComma, len: '\n  },'.length, back: 0 } : null,
    atArrayEnd >= 0 && atArrayEnd < end2 ? { at: atArrayEnd, len: '\n  }'.length, back: ','.length } : null,
  ]
    .filter(Boolean)
    .sort((a, b) => a.at - b.at);
  if (!ends.length) throw new Error('sov107: could not find the end of the existing block; refusing to rebuild');
  const { at: closeAt, len, back } = ends[0];
  const excised = src2.slice(from, closeAt + len);
  if (excised.split('"id":').length - 1 !== 1) {
    throw new Error(`sov107: the block to excise holds ${excised.split('"id":').length - 1} ids, expected 1; refusing to rebuild`);
  }
  src2 = src2.slice(0, from - back) + src2.slice(closeAt + len);
  end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
  if (end2 < 0) throw new Error('sov107: the array is not closed after excising; refusing to rebuild');
  if (src2.includes(ID)) throw new Error('sov107: the id survived the excision; refusing to rebuild');
}

const block = JSON.stringify(filled, null, 2)
  .split('\n')
  .map((l) => `  ${l}`)
  .join('\n');
const tailHasComma = /\}\s*,\s*$/.test(src2.slice(0, end2));
const next = tailHasComma ? `${src2.slice(0, end2)}\n${block},${src2.slice(end2)}` : `${src2.slice(0, end2)},\n${block}${src2.slice(end2)}`;

const weeks = (text) => [...new Set([...text.matchAll(/sov(\d+)-/g)].map((m) => Number(m[1])))].sort((a, b) => a - b);
const before = weeks(src2);
const after = weeks(next);
if (after.length !== before.length + 1) throw new Error(`sov107: week count went ${before.length} -> ${after.length}, expected exactly one more`);
if (before.includes(WEEK)) throw new Error(`sov107: week ${WEEK} is already taken`);
if (after[after.length - 1] !== WEEK) throw new Error(`sov107: week ${WEEK} is not the top of the course after splicing`);
const occurrences = next.split(`"${ID}"`).length - 1;
if (occurrences !== 1) throw new Error(`sov107: the new id appears ${occurrences} times, expected exactly once`);

writeFileSync(CATALOG, next);

const refs = filled.anchor.ref
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);
for (const r of refs) verseText(r);
console.log(`sov107: spliced ${ID}`);
console.log(`sov107: modules ${before.length} -> ${after.length}; top week ${after[after.length - 1]}`);
console.log(`sov107: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
