// =============================================================================
// sov124-fill - build Sovereign A.I. week 124 as its own file (DR-1867)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:Isaiah 40:8}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded an A.I. newsletter (The Neuron,
// sent 2026-12-13) with one word above it, Lessons. Gmail thread
// 1a274a0e4ffef8ea. It is a digest of many items; the ONE teaching it carries is
// its lead story, a gateway company's year-end report on which models companies
// use and what they spend. Left out on purpose: the sponsored share offer
// (never promoted), a sponsored webinar, the encryption-breaking ban (week 121,
// building from another forward), the image tool (an earlier forward), and the
// skill of the day on checking a headline's claim, which this platform's own
// verification doctrine already is; it is used here as the method, not taught
// as its own lesson.
//
// THE NUMBER. Main tops at week 113; weeks 114 to 123 were reserved and in
// flight on the build day (reserve/sov114 .. reserve/sov123). This build claimed
// reserve/sov124 with an empty lease; HELD names 114..123 so the strict order
// gates stay red until they land, and discharge themselves when they do.
//
// ONE TEACHING, ONE LESSON (DR-0610). Already taught and NAMED, not re-taught:
// week 17 (the judge and the just weight) and week 35 (the new players: open
// weights are ACCESS, a just weight is TRUTH, DR-0791); the house's own records
// on an open-weights model as a sovereign fallback (DR-0105) and on knowing where
// a model's weights came from (DR-0237). NEW HERE: models wither fast (the
// churn), so trust is not put in any one of them; Jethro's counsel as the shape
// of a routed house (small matters to the small model, the hard cause brought
// up); the big model teaching the small one; and the thing that outlasts every
// model, the written policy, the hard cases already decided and the tests that
// try the next model.
//
// WORD FIRST (DR-0127 / DR-0282). Isaiah 40:8 and Joshua 1:2 with 1:8 frame the
// hour before a word about any model.
//
// TRUST BUT VERIFY (DR-0190 / DR-0100 / DR-0076 section 8). The newsletter is a
// LEAD. Every figure in it is the newsletter REPORTING a vendor's own report,
// and the companies' own engineering claims. The primary hosts were tried on
// 2026-12-14 (vercel.com, airbnb.tech, careersatdoordash.com, zapier.com) and
// each was refused by this sandbox's network (proxy 403), so no figure was read
// independently. Every figure is taught as REPORTED, never on our authority.
// OUR ARITHMETIC on the reported figures: 62% of tokens for 31% of spend puts an
// open-weight token at about 0.28 of the average cost of the others
// ((0.31/0.62) / (0.69/0.38) = 0.275); a share falling from 69% to 40% while
// spending grew eightfold implies the market grew about fourteen times
// (8 x 0.69 / 0.40 = 13.8). MEASURED in this repository (file:line):
// app/src/lib/llm-providers.js:1-14 registers local and vendor brains in one
// place, and :26-28 has the deterministic gates dispose of what any model
// proposes; app/src/lib/llm-router.js:63-78 routes private work to our own
// machine only and otherwise ranks the candidates by cost, local first;
// scripts/lib/kjv.mjs is how every verse in a lesson is filled from the corpus
// on disk, never written by a model. STILL OPEN: we found no standing set of our
// own hard cases kept to try a candidate model against before it is trusted,
// and the open-weights evaluation record is still proposed. No worker or
// router is changed by this lesson. re-review: 2027-01-25.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 124;
const ADDED = '2026-12-14';
const HELD = [114, 115, 116, 117, 118, 119, 120, 121, 122, 123];
const ID = 'sov124-the-grass-withereth-the-book-remains';
const TITLE = 'The grass withereth, the book remains - small matters to the small model, the hard cases kept for the next one';

// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov124: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov124: reference does not resolve in the corpus -> "${r}"`);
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
const REVIEW = 're-review: 2027-01-25';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED, and only reported: every figure in this week is the newsletter's account of a cloud company's own year-end report about the traffic on its A.I. gateway, and of what three other companies say about their own systems. We tried to open the report and the companies' own pages, and each was closed to our tools, so none of it was read independently. Taught as theirs: open-weight models went from 7% to 62% of the gateway's tokens in under a year, for about 31% of estimated spending; 421 new models arrived; about three in four older models lost at least half their share of spending within a month of a successor; only five models held one percent of weekly spending for half a year; 64% of the oldest teams had switched to a different lab; agents made 4.2 times the model calls of chat apps per hour. OUR OWN ARITHMETIC, on those reported figures: 62% of the tokens for 31% of the money puts an open-weight token at about 0.28 of the average cost of the others; and a leader whose share fell from 69% to 40% while spending on it grew eightfold means the whole market grew about fourteen times. MEASURED in our own files: one register of our own and hired models; a router that sends private work only to our own machine and otherwise tries the cheapest able one first; gates that judge what any model proposes; and verses filled from the Bible on our own disk, never written by a model. STILL OPEN: we found no standing set of our own hard cases kept to try a new model against before it is trusted. No worker or router was changed by this lesson. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. Some things were only told to us. A letter told us about a company's report. It said cheaper helpers now do most of the work. It said most new helpers are replaced in about a month. We tried to read the report ourselves. We could not open it. So we say it was told to us. Some things we looked up in our own house. Our app keeps private work on our own computer. It tries the cheapest good helper first. Our Bible verses come from our own Bible file, not from a helper. Some things are still open. We do not yet keep a list of our hardest cases to test a new helper. We did not change any helper today. We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Only reported, not checked by us: every number in this lesson comes from a newsletter telling us about a company's year-end report. It says open-weight models went from 7% to 62% of the work in under a year, for about 31% of the money, and that most older models lost half their share within a month of a newer one. We tried to open the report and the companies' pages, and they were blocked to our tools. Our own math on those numbers: if 62% of the work cost 31% of the money, the open models cost about a quarter as much for each piece of work. Measured in our own files: our router keeps private work on our own machine, tries the cheapest able model first, and our verses come from the Bible on our own disk. Still open: we keep no standing list of hard cases to test a new model. We changed no worker today. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Reported by the newsletter only: a gateway company's year-end report says open-weight models went from 7% to 62% of its tokens for about 31% of spend, 421 new models launched, three in four older models lost half their spend share within a month of a successor, 64% of its oldest teams switched labs, and agents made 4.2 times the calls of chat apps per hour. The report and the companies' engineering pages were blocked by our sandbox's network, so nothing was read at the source. Our arithmetic on the reported figures: an open-weight token cost about 0.28 of the others on average, and a leader falling from 69% to 40% share while its spend grew eightfold means the market grew about fourteen times. Measured in our repo: one provider register, a cost-ranked router with private work local-only, gates that dispose of every model's output, and verses filled from the corpus on disk. Still open: no standing evaluation set of our own hard cases. No worker changed. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. Every figure in this lesson is presented as the newsletter's own account of a cloud company's year-end report, and of what three other companies say of their own systems. We attempted to read the report and the companies' own pages, and each could not be reached from our tools, so nothing was confirmed at its source. As reported: open-weight models rose from 7% to 62% of the gateway's tokens within a year, for roughly 31% of estimated spending; 421 new models were introduced; about three in four older models lost at least half their share of spending within a month of a successor; and 64% of the longest-standing teams had moved to a different laboratory. Our own arithmetic upon those figures: an open-weight token cost on average about 0.28 of the others; and a leader whose share fell from 69% to 40% while spending on it grew eightfold implies a market some fourteen times larger. In our own records we find a single register of our own and hired models, a router that confines private work to our own machine and otherwise tries the least costly able model first, gates that judge whatever any model proposes, and Scripture drawn from the Bible on our own disk rather than composed by a model. One matter remains open: we keep no standing set of our own hard cases against which to try a new model before it is trusted. No worker was altered by this lesson. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - what is one thing our family has learned the hard way that we should write down so it is never lost - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, Isaiah 40:8. Children, ask your mother, your father or a grandparent about a tool or a job they used for years that is gone now, and what they kept from it; hear the whole of it before you reply, then retell their story back to them in your own words. Then ask a friend this: which of our matters are small, and which ones must we always bring higher. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - what is a lesson you learned that you never want to forget - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, Isaiah 40:8. Children, ask your mom or your dad or your grandma or your grandpa about a toy or a tool they had long ago that is gone now. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: what is a small problem we can fix, and what is a big one we should take to a grown-up. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - when you are stuck on something hard, how do you know when to ask for help - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, Exodus 18:22. Children, ask your mom, your dad or a grandparent about a phone, a car or a computer they loved that is gone now, and what they still use from what they learned on it; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: what have we learned the hard way that we should write down. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if every app you use were swapped for a new one tomorrow, what would you still have - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, Joshua 1:8. Children, ask your mom, your dad or a grandparent about a time a boss, a pastor or a teacher left, and what kept the work going after they were gone; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: which of our choices are small matters, and which ones are too hard to make alone. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - what do you think our family should write down before it is forgotten - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Isaiah 40:8. Children, ask your parents or your grandparents about the tools of their working years that are gone now, and what they learned that outlasted every one of them; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: what in our lives is grass, and what is the Word. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `WHO SENT THIS. Darrell forwarded an A.I. newsletter into this app with one word above it: Lessons. It carried many items. We take the one teaching it genuinely carries, its lead story, a cloud company's year-end report on which A.I. models companies use, how fast they change, and what they spend. The paid offers in it are left aside. Its other stories are taught elsewhere or not at all. Its tip about checking a headline's claim at its source is simply how this course already works, and we used it on this very report.`,
  `THE WORD FIRST. Before a word about anything we build, hear how Yahweh weighs everything that is new and quick. {{kjv:Isaiah 40:8}} The grass is not wicked. It is green, it is useful, it feeds the flock. But it does not last, and the Word does. Then watch the Word explain itself in a single handing over. {{kjv:Joshua 1:2}} The greatest leader Israel had was gone. What did Yahweh give Joshua to carry across? Not a new leader to trust. A book. {{kjv:Joshua 1:8}} The leader changed; the book did not. Whatever was written stayed, and the next servant was measured by it. And the Psalm sets the limit on every helper made of dust. {{kjv:Psalms 146:3}} {{kjv:Psalms 146:4}} Those verses carry this whole week.`,
  `WHAT IS ALREADY TAUGHT. Week seventeen taught the judge and the just weight. Week thirty-five taught that open weights are a matter of access, while a just weight is a matter of truth: being able to download a model does not make it honest. Our own records already chose an open-weights model as a fallback for the day a hired one is taken away, and already require knowing where a model's weights came from. We name those and do not teach them again. This week takes what is new in the report: how fast the models wither, how a wise house routes its work among them, and what outlasts every one of them.`,
  `THE GRASS, IN NUMBERS. The newsletter reports what the gateway company counted. In one year the share of its traffic handled by open-weight models, the kind anyone can download and run, went from seven percent to sixty-two percent, for about a third of the money. 421 new models arrived in that year. When a successor came, about three in four older models lost at least half their share of spending within a month. Only five models held even one percent of weekly spending for half a year or more. The newsletter's own line is that in A.I., six months counts as staying power. Of the oldest teams still active, nearly two in three had moved to a different lab from the one they started with. Every one of those figures is reported, not checked by us. But the shape is the one Isaiah already drew. A model is grass. It is green this season. Do not build the house on the grass, and do not put your trust in the prince of the month.`,
  `JETHRO'S COUNSEL. If no model lasts, how does a house use them wisely? The Word already answered, at the foot of the mountain. Moses sat from morning to evening judging every matter himself, and his father-in-law told him the truth. {{kjv:Exodus 18:18}} Then he gave the shape of a well-run house. Choose faithful helpers. {{kjv:Exodus 18:21}} Send the small matters to them, and keep the great ones for the one most able. {{kjv:Exodus 18:22}} Moses later repeated the rule to the judges themselves: the small and the great both get a true hearing, and the cause too hard for you comes up. {{kjv:Deuteronomy 1:17}} That is exactly what the report says the wise companies do with A.I. They send the repeat jobs, the many small matters, to smaller and cheaper models, and save the most powerful ones for the tricky cases. The newsletter names three. A food-delivery company had a large model label examples of which ads fit a search, then trained a small model to make that call while you shop. A workflow company uses faster models to sort support tickets and sends the urgent ones on. A home-rental company says it trained a small open-weight model to spot breaks in its pricing and payment rules, and that on that one narrow job it matched the leading models at about one percent of the cost. Those are the companies' own claims, reported. Notice what Jethro asked of the helpers before he asked anything else: able, men of truth, hating covetousness. Cheap is not the test. Faithful on that job is the test. A small model earns the small matters by being proved on them.`,
  `TEACH THEM THE ORDINANCES. One verse in Jethro's counsel holds the secret of the whole report. Before any helper judged a single case, Moses was to write the way down and teach it. {{kjv:Exodus 18:20}} That is how the food-delivery company made its small model able: the large one taught it with examples first. And it is the report's own last point. When you switch models, and you will, what is worth keeping? For a refund helper, the newsletter says, it is the policy, the messy cases your team has already handled, and the examples you use to test whether it made the right call. The company's bet is that this knowledge compounds. Every hard case written down gives the next model more to work with, and gives you another way to test whether it can do the job. The Word put it more plainly long ago. {{kjv:Proverbs 24:3}} {{kjv:Proverbs 24:4}} Wisdom builds the house. Understanding establishes it. Knowledge fills the rooms. The model is the hired hand who passes through; the written way, the decided cases and the tests are the riches in the chambers. Moses is dead; the book crosses the Jordan.`,
  `AN HONEST PRICE. The newsletter also reports a payments company's counsel: when a cheaper model can do some of the steps, a buyer can ask the usual provider to match the price, and move those calls if it will not. Comparing prices is fair. Bluffing is not. {{kjv:Leviticus 25:14}} Ask for a match only on a price you truly have, as week thirty-five's just weight already taught.`,
  `SOME MATTERS ARE NEVER SMALL. Jethro sent the small matters down. He never sent the law down. Some work in our house is never routed to whatever is cheapest this month. The Word is the first: no model writes a verse in this app. Every verse in every lesson is filled from the Bible on our own disk, and checked against it word for word. The second is what is private: a family's own matters are never handed to a hired model at all.`,
  `OUR OWN HOUSE. So we held our own house up to the report. One register lists our own models and the hired ones in one place, so a model can be added or taken away without rebuilding the house. The router that hands out the work sends anything marked private only to our own machine, and otherwise tries the cheapest able model first, ours before the hired ones. And no model's word is final: whatever any model proposes, the same tests and gates judge it, so the next model is held to the very standard the last one was. The verses come from the disk. That is Jethro's shape already. One place it does not yet reach: we found no standing set of our own hardest cases kept to try a new model against before it is trusted, and our record on testing an open-weights model is still only proposed. That is the very thing the report says outlasts every model, and it is not yet written down as one set. Nothing is changed in a lesson. It is its own decision, and we will look again.`,
  `THE BRIGHT LINE. Every model we use will wither, and most within the year. One does not. {{kjv:Hebrews 1:11}} Routing work wisely is good stewardship of what is in our hands. It is never a reason to trust the grass, and never a reason to let any model, however cheap or however strong, stand in the place of the Word.`,
  `CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} Models change every month. He does not. {{kjv:Hebrews 13:8}}`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.

THE WORD FIRST. This lesson is about what lasts and what does not last. Grass grows fast. Then it dries up. Flowers are pretty. Then they fall. But Yahweh's Word stays. Listen. {{kjv:Isaiah 40:8}} Now hear a story. Moses led Yahweh's people for a long time. Then Moses died. Yahweh told Joshua this. {{kjv:Joshua 1:2}} Moses was gone. But Yahweh gave Joshua a book to keep. {{kjv:Joshua 1:8}} The leader changed. The book stayed the same. And here is one more. People are like grass too. {{kjv:Psalms 146:3}} {{kjv:Psalms 146:4}} So we trust Yahweh most of all.

WE LEARNED SOME OF THIS BEFORE. We learned about a fair judge in week seventeen. We learned about honest scales in week thirty-five. Today we learn new things.

GRASS THAT DRIES UP. Darrell sent us a letter about computer helpers. These helpers can read and write. A company counted how people used them for one year. The letter says new helpers came out all the time. Most old helpers were not used much a month later. Lots of people changed helpers. So these helpers are like grass. They are good. They help. But they do not last long. We should not trust a helper like we trust Yahweh.

A WISE DAD'S ADVICE. Moses had a big problem. Every person brought every problem to him. He was there from morning to night. His wife's dad, Jethro, saw it. He told Moses the truth. {{kjv:Exodus 18:18}} Then he said to pick good helpers. {{kjv:Exodus 18:21}} Give the small problems to them. Bring the big ones to Moses. {{kjv:Exodus 18:22}} Later Moses said it again. {{kjv:Deuteronomy 1:17}} Hard things go up to the one who can do them best.

SMALL HELPERS FOR SMALL JOBS. Companies do this with computer helpers too. A big helper is strong, but it costs a lot. A small helper costs less. So they give the small, easy jobs to the small helper. They save the big helper for the hard jobs. One company says its small helper did one job as well as the big ones. It cost much less. But a helper must be good at its job. Cheap is not enough. Jethro wanted helpers who told the truth.

WRITE IT DOWN. Jethro said one more thing. Moses had to teach the rules first. {{kjv:Exodus 18:20}} Then the helpers knew what to do. Companies do this too. The big helper teaches the small one with examples. And when a helper is gone, what do you keep? You keep the rules. You keep the hard problems you already solved. You keep the tests that show if a new helper is good. The Bible says this about a house. {{kjv:Proverbs 24:3}} {{kjv:Proverbs 24:4}} The good things you learn fill the house. The helper goes. The book stays.

BE FAIR. Some people try to get a lower price. That is okay. But do not trick anyone. {{kjv:Leviticus 25:14}}

SOME JOBS ARE NEVER SMALL. Jethro gave the small jobs away. He did not give away Yahweh's law. In our app, no helper writes a Bible verse. Every verse comes from our own Bible file. And private family things stay on our own computer.

YOUR TURN. This is not only about computers. It is about you too. Some of your problems are small. You can fix them. Some are too big. Take those to your mom or dad. And write down what you learn, so you do not forget it. Then the next kid can learn it too.

OUR HOUSE. We looked at our own app. It has one list of all its helpers. Private work stays on our own computer. It tries the cheapest good helper first. Tests check what every helper does. But one thing is not done yet. We do not keep one list of our hardest problems to test a new helper. We did not change anything today.

THE MOST IMPORTANT PART. Every helper we use will dry up like grass. But Yahweh stays the same. Listen. {{kjv:Hebrews 1:11}} He is here forever.

JESUS. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} He holds all things together. {{kjv:Colossians 1:17}} Helpers change. Jesus never changes. {{kjv:Hebrews 13:8}}

${FACTS.child}

${TALK.child}`;

const YOUTH = `${TITLE}.

THE WORD FIRST. This week is about what lasts and what does not. Start with Isaiah. Grass grows quickly and dries up just as quickly, but Yahweh's Word does not. {{kjv:Isaiah 40:8}} Then look at what happened when Moses died. Yahweh spoke to Joshua. {{kjv:Joshua 1:2}} The great leader was gone, and Yahweh did not hand Joshua a new hero to trust. He handed him a book. {{kjv:Joshua 1:8}} The leader changed, but the book stayed, and Joshua was measured by it. The Psalms say the same about every helper made of dust. {{kjv:Psalms 146:3}} {{kjv:Psalms 146:4}} Keep those pictures in mind.

WHAT WE ALREADY COVERED. In week seventeen we learned about the fair judge and the just weight. In week thirty-five we learned that being able to download a model does not make it honest. We will not repeat those.

THE GRASS, IN NUMBERS. Darrell forwarded a newsletter about A.I. models, the programs that read and write for us. Its main story is a company's report on its own traffic for one year. The newsletter says open-weight models, the kind anyone can download, went from 7% of the work to 62%, for about a third of the money. Hundreds of new models came out. Most older models lost half their use within a month of a newer one. Only five models stayed popular for half a year. Most of the oldest teams had switched to a different company. These are reported numbers, not ones we checked. But the picture is Isaiah's. A model is grass. It is useful this season, and then it is replaced. So do not put your trust in it.

JETHRO'S ADVICE. Moses tried to judge every problem himself, from morning to night. His father-in-law Jethro told him the truth. {{kjv:Exodus 18:18}} Then he gave a plan. Choose honest helpers. {{kjv:Exodus 18:21}} Let them handle the small cases, and bring the great ones up. {{kjv:Exodus 18:22}} Moses later told the judges the same thing: hear small and great alike, and bring the hard case up. {{kjv:Deuteronomy 1:17}} That is what wise companies do with A.I. now. They send the many small, repeated jobs to smaller, cheaper models, and save the strongest models for the hard cases. One delivery company had a big model label examples, then trained a small model to do that job fast. One company sorts support tickets with a faster model and sends the urgent ones on. One rental company says its small model matched the best models on one narrow job for about one percent of the cost. Those are their claims. But remember what Jethro wanted first: helpers who were able and told the truth. Cheap is not the test. Being proven on the job is.

WRITE THE WAY DOWN. Before any helper judged a case, Moses had to teach the rules. {{kjv:Exodus 18:20}} The big model teaching the small one is the same idea. And here is the report's main point. When you switch models, what do you keep? The rules, the hard cases you already solved, and the tests that show whether the new model gets it right. Every hard case you write down makes the next model better and gives you one more test. The Bible says it like this. {{kjv:Proverbs 24:3}} {{kjv:Proverbs 24:4}} The model passes through. What you learned and wrote down stays in the house. That is why a team that writes things down gets stronger every time it switches, and a team that does not starts over every time.

BE FAIR ABOUT PRICE. The newsletter says a cheaper model lets a buyer ask for a better price. Asking is fair. Lying about a price you do not have is not. {{kjv:Leviticus 25:14}}

SOME JOBS ARE NEVER SMALL. Jethro handed down the small cases, never the law. In our app, no model writes a Bible verse; each one comes from the Bible on our own disk. And private family matters are never sent to a hired model.

YOUR OWN LIFE. These ideas are not only for computers. Which of your problems are small enough to handle yourself, and which should you bring to someone wiser? What have you learned the hard way that you should write down? And what are you trusting that will be gone in a month?

OUR HOUSE AND OUR HELPERS. We checked our own app against the report. It keeps one list of our own models and the hired ones. Private work goes only to our own machine. Other work tries the cheapest able model first. Tests judge whatever any model writes. One thing is missing: we keep no standing list of our hardest cases to test a new model before we trust it. We did not change that in this lesson.

THE BRIGHT LINE. Every model will wear out. Yahweh does not. {{kjv:Hebrews 1:11}} Using models wisely is good. Trusting them in His place is not.

JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}} and the Eternal Son. {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} He holds all things together. {{kjv:Colossians 1:17}} Models change. He does not. {{kjv:Hebrews 13:8}}

${FACTS.youth}

${TALK.youth}`;

const TEEN = `${TITLE}.

THE WORD FIRST. Before any of our own tools, start with the oldest note on what lasts. {{kjv:Isaiah 40:8}} Grass is not bad. It is just not permanent. Then watch the Word explain the Word at a handover. {{kjv:Joshua 1:2}} The leader is gone. What does Joshua get? Not a new idol. A book. {{kjv:Joshua 1:8}} The leader changed; the source of truth did not. And the Psalm caps your trust in anything made of dust. {{kjv:Psalms 146:3}} {{kjv:Psalms 146:4}} Hold onto all three.

ALREADY COVERED. Week seventeen: the judge and the just weight. Week thirty-five: open weights mean access, and access is not honesty. Our records already pick an open-weights model as a fallback and require weights provenance. Not taught again here.

THE CHURN. Darrell forwarded an A.I. newsletter. Its lead story is a gateway company's year-end report on model traffic. As reported: open-weight models went from 7% to 62% of its tokens in under a year, for about 31% of the spend. 421 new models shipped. When a successor landed, three in four older models lost half their spend share within a month. Only five models held 1% of weekly spend for six months. Of the oldest teams, 64% had switched labs. Agents made 4.2 times the calls of chat apps per hour. None of this was checked at the source; we tried and were blocked. But the shape is Isaiah 40:8. Models are grass. Plan for the swap.

JETHRO'S ROUTER. Moses was a single point of failure, judging every case from morning to night. Jethro called it. {{kjv:Exodus 18:18}} His fix: pick trustworthy helpers. {{kjv:Exodus 18:21}} Route the small cases down and escalate the big ones. {{kjv:Exodus 18:22}} Moses later wrote the escalation rule for the judges. {{kjv:Deuteronomy 1:17}} That is hybrid routing. Cheap, fast models take the high-volume repeat jobs; the strongest models get the hard cases. The newsletter's examples: a delivery app used a big model to label which ads fit a search, then trained a small model to make that call live. A workflow company triages tickets with a faster model. A rental company says a small open-weight model matched leading models at about 1% of the cost on one narrow rules check. All reported. But note Jethro's spec for the helpers: able, truthful, not greedy. Cheap is not the spec. Proven on the task is.

TEACH BEFORE YOU DELEGATE. Jethro's other step comes first. {{kjv:Exodus 18:20}} Write the rules down and teach them. A big model labeling examples for a small one is that exact move. Then the report's real point: when you switch models, keep the policy, the messy cases already handled, and the tests that grade the next model. That context compounds. Every hard case you document becomes training data and a test. {{kjv:Proverbs 24:3}} {{kjv:Proverbs 24:4}} Wisdom builds, Understanding establishes, Knowledge fills the rooms. The model is temporary. The docs, cases and tests are the asset. Switch models next month and you lose nothing that matters, because the next one reads the same docs and faces the same tests.

A FAIR PRICE. The newsletter reports that cheaper models give buyers leverage to ask for a match. Fine. Bluffing is not. {{kjv:Leviticus 25:14}}

NEVER ROUTED DOWN. Jethro routed cases, not the law. Our app never lets a model write a verse. Every verse is filled from the corpus on disk and checked word for word. Private data never goes to a hired model.

WHY THIS IS ABOUT YOU. Your apps change every year. Your teachers change. Your friends move. What do you keep? Know which problems are yours to handle and which to bring up. Write down what you learned the hard way. And do not trust anything that will be replaced next month the way you trust Yahweh. Try it with your own notes. If your phone broke tonight, would your school notes, your plans and the things you learned be gone with it? Or are they written somewhere that outlasts the phone? The phone is grass. What you wrote down, and what you learned from the Word, is the part that crosses the Jordan with you. Build on that part.

OUR STACK AND OUR WORKERS. We audited ourselves against the report. One provider register lists local and vendor models. The router sends private specs to local models only and ranks the rest by cost, local first. The gates, not the model, decide what ships, so a new model meets the same bar. Verses come from disk. The gap: no standing evaluation set of our own hardest cases to try a candidate model on. Not changed in a lesson.

THE BRIGHT LINE. Every model will be deprecated. {{kjv:Hebrews 1:11}} He remains. Routing is stewardship. It is never trust in the grass.

JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} Versions end. He does not. {{kjv:Hebrews 13:8}}

${FACTS.teen}

${TALK.teen}`;

const SENIOR = `${TITLE}.

THE WORD FIRST. Before anything is said about the instruments of our day, consider how Yahweh weighs whatever is new and quickly grown. {{kjv:Isaiah 40:8}} The grass is no evil thing; it feeds the flock in its season. It simply does not endure, and the Word does. Scripture then interprets itself in a single act of succession. {{kjv:Joshua 1:2}} The greatest servant Israel had known was gone, and Yahweh did not give Joshua another man in whom to trust. He gave him a book. {{kjv:Joshua 1:8}} The leader passed; the written word remained, and the successor was measured by it. The Psalmist sets the limit upon every helper fashioned from dust. {{kjv:Psalms 146:3}} {{kjv:Psalms 146:4}} These three passages govern the hour.

WHAT HAS ALREADY BEEN TAUGHT. Two earlier weeks of this course are named here rather than repeated: week seventeen, the judge and the just weight; and week thirty-five, which taught that open weights are a matter of access, whereas a just weight is a matter of truth. Our own records have already chosen an open-weights model as a fallback, and already require that the origin of a model's weights be known.

THE GRASS, AS REPORTED. Darrell forwarded a newsletter concerning artificial intelligence, with the single word Lessons. Its principal story describes a cloud company's year-end account of the traffic passing through its A.I. gateway. As the newsletter reports it, models whose weights anyone may download rose within a year from seven percent of that traffic to sixty-two percent, for about a third of the estimated spending. Some four hundred and twenty new models appeared. When a successor arrived, about three in four older models lost at least half their share of spending within a month, and only five models held even one percent of weekly spending for half a year. Nearly two in three of the longest-standing teams had moved to a different laboratory. These figures are reported, not confirmed by us. Yet their shape is the one Isaiah drew: a model is grass, green in its season and soon replaced. It is not to be trusted as one trusts what endures.

JETHRO'S COUNSEL. How, then, is a household to employ such short-lived helpers wisely? The answer was given at the foot of Sinai. Moses sat from morning until evening judging every matter himself, and his father-in-law spoke plainly to him. {{kjv:Exodus 18:18}} He counseled that faithful helpers be chosen. {{kjv:Exodus 18:21}} The lesser matters were to be decided by them, and the great matters brought to the one most able. {{kjv:Exodus 18:22}} Moses afterward charged the judges with the same rule, that the small and the great be heard alike, and the hard cause be brought up. {{kjv:Deuteronomy 1:17}} The report describes companies doing precisely this. The many small and repeated tasks are sent to smaller and less costly models, and the most capable models are reserved for the difficult cases. The newsletter offers three examples: a delivery company that used a large model to label which advertisements suited a search, and then trained a small model to make that judgment as customers shop; a workflow company that sorts incoming requests with faster models and forwards the urgent ones; and a lodging company that reports a small open-weight model equal to the leading models, on one narrow task of checking its pricing rules, at about one percent of the cost. These are the companies' own claims. Observe, however, what Jethro required of the helpers before anything else: that they be able, truthful and free of covetousness. Cheapness was never his test. Faithfulness in the assigned matter was.

TEACHING THE WAY BEFORE DELEGATING IT. One verse in that counsel holds the key to the whole report, for before any helper judged a case, Moses was to set the way down and teach it. {{kjv:Exodus 18:20}} The large model that labels examples for the small one is doing exactly this. The report's final point follows. When a household changes models, as it surely will, what is worth keeping? The newsletter answers: the policy, the difficult cases already decided, and the examples by which one tests whether the next model judges rightly. Such knowledge accumulates; every hard case recorded gives the next model more to learn from and gives its keeper another means of testing it. The Proverbs said as much long ago. {{kjv:Proverbs 24:3}} {{kjv:Proverbs 24:4}} The model is a hired hand who passes through. The written way, the decided cases and the tests are the riches laid up in the chambers.

AN HONEST PRICE. The newsletter also reports the counsel of a payments company, that a cheaper model gives a buyer grounds to ask the usual provider for a better price. To compare honestly is fair; to bluff is not. {{kjv:Leviticus 25:14}}

MATTERS NEVER SENT DOWN. Jethro sent down the lesser cases; he never sent down the law. In our application no model composes a verse of Scripture: every verse is drawn from the Bible on our own disk and compared to it word for word. Nor is any private family matter ever given to a hired model.

OUR OWN HOUSE. We have examined our own household against the report. A single register lists our own models and the hired ones together, so that one may be added or withdrawn without rebuilding the house. The router that assigns the work confines anything private to our own machine, and otherwise tries the least costly able model first, our own before the hired. Whatever any model proposes is judged by the same tests and gates, so that each successor is held to the standard of its predecessor. One matter is not yet in hand: we keep no standing set of our own hardest cases against which to try a new model before it is trusted, and our record on testing an open-weights model remains only proposed. Neither is altered by this lesson; it requires its own decision.

THE BRIGHT LINE. Every model we employ will wear out, most of them within the year. {{kjv:Hebrews 1:11}} There is One who remains. Wise routing is faithful stewardship of what is in our hands; it is never a reason to trust the grass, nor to let any model stand where only the Word may stand.

THE CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} The models change with every season; He remains. {{kjv:Hebrews 13:8}}

${FACTS.senior}

${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded an A.I. newsletter with one word, Lessons. Its lead story is a cloud company's year-end report on which models companies use, how fast they are replaced, and how wise companies route their work among them.
THE WORD FIRST. {{kjv:Isaiah 40:8}} When Moses died, Yahweh gave Joshua a book, not a new hero: {{kjv:Joshua 1:8}}
THE TEACHING. Models are grass: most lose half their use within a month of a successor (reported). Route the work as Jethro did: small matters to the small helper, the hard cause brought up (Exodus 18:22). Teach the way before delegating it (Exodus 18:20). Keep what outlasts every model: the written policy, the hard cases already decided, and the tests (Proverbs 24:4).
THE BRIGHT LINE. No model writes a verse, and none stands in the place of the Word (Hebrews 1:11).
THE TIERS. REPORTED: every figure, from the newsletter's account of the company's own report; the source was closed to our tools. OUR ARITHMETIC: an open-weight token at about 0.28 of the others' average cost, on those figures. MEASURED in our files: one register of models, a router that keeps private work local and tries the cheapest able model first, gates that judge every model, verses from our own disk. STILL OPEN: no standing set of our own hard cases to try a new model on. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 124, because a house that runs its own workers must decide which work goes where, and what it keeps when the models change.
CLOSE. {{kjv:Hebrews 13:8}} Jesus, the Lamb of Yahweh and the Eternal Son, does not change.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 124 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One thing you trust that will be gone in a year. One small matter you will handle, and one hard one you will bring higher. One hard lesson you will write down so it is never lost. {{kjv:Isaiah 40:8}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Isaiah 40:8}} {{kjv:Joshua 1:8}} {{kjv:Exodus 18:22}} {{kjv:Deuteronomy 1:17}} {{kjv:Proverbs 24:4}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own house.
First, read Isaiah 40:6-8 and Psalms 146:3-6. Write one sentence on what withers, and what stands.
Second, read Exodus 18:13-26 and Deuteronomy 1:9-18. Write down what went to the helpers, what came up to Moses, and what Moses had to teach first.
Third, read Joshua 1:1-9. Write one sentence on what Yahweh handed Joshua when Moses was gone.
And one reading on how this course weighs things. Every figure about the models is reported, from a newsletter's account of a company's own report, which we could not open. The cost comparison is our own arithmetic on those figures. What our own house does was read from its own files.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the grass. Name one tool, app or helper you lean on that may be gone within a year, and what you would do the day it is.
Two: the routing. Write down two small matters you will handle yourself this week, and one hard one you will bring to someone wiser.
Three: the book. Choose one hard lesson your family or your work learned the hard way, and write it down plain, with the case and how you would test that the next person gets it right.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Handle the two small matters without waiting, and bring the hard one up instead of carrying it alone.
Write the hard lesson down where the next person can find it, and read it to one other person.
At the end of the week, answer three questions to the person who is asking. What did you trust that is grass? What did you bring higher? What did you write down?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lessons, over an A.I. newsletter, answered from the Word by its one genuine teaching: the report on which models last and how wise houses route their work.`,
    `The hour opens at Isaiah 40:8 and the handover of Joshua 1:2 and 1:8, before any word about models.`,
    `Psalms 146:3-4 as the limit on trusting any helper made of dust, or of silicon.`,
    `The churn, taught as reported: most older models lose half their use within a month of a successor.`,
    `Jethro's counsel in Exodus 18:18-22 and Deuteronomy 1:17 as the shape of hybrid routing: small matters down, the hard cause up.`,
    `Exodus 18:21 as the test for a helper: able and truthful on the job, not merely cheap.`,
    `Exodus 18:20 for the big model teaching the small one: teach the way before you delegate it.`,
    `Proverbs 24:3-4 for what outlasts every model: the written policy, the decided cases and the tests.`,
    `Leviticus 25:14 for an honest price: compare fairly, never bluff.`,
    `What is never routed down: no model writes a verse, and private matters stay on our own machine.`,
    `Our own arithmetic on the reported figures, kept apart from the figures themselves.`,
    `Weeks 17 and 35 named and not re-taught.`,
    `Our own house held up to the report: what already holds, and the one standing gap, with nothing changed in a lesson.`,
    `Hebrews 1:11 as the bright line: every model wears out, and He remains.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, the same yesterday, today and for ever (Hebrews 13:8).`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Exodus 18:22',
      title: 'The front desk and the back office',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A small-town clinic had one nurse who answered every call herself, refills, directions, parking, chest pains, all of it, and by noon she was hoarse and behind. Her retired father sat in the waiting room one Tuesday and watched. That evening he wrote a single page: these questions the front desk answers, with the answers written out; these the desk passes to the nurse; and these three words, chest, breathing, bleeding, go to the nurse at once, no matter what. The new hire at the desk read the page twice and took the calls. The nurse handled half as many, and every one of them mattered. Two years later the hire moved away and another took her place. Nothing broke. The page was still taped beside the phone, with eleven new lines added in other hands, each one a call someone had learned the hard way.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Joshua 1:8',
      title: 'The recipe box',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A church kitchen ran for thirty years on one cook who never wrote anything down. She knew how much to make for a funeral and how much for a revival, which deacon could not eat salt, and how to stretch a pot when twice the people came. When she went home to be with the Lord, the next three Sundays were chaos. Then her granddaughter found a shoebox under the pantry shelf. It was not empty after all. On index cards, in pencil, were forty recipes, a list of who could not eat what, and a card that said only: when they double, add rice, not meat. The next cook was not as good as the first. But she had the box, and by the second month the meals were right again. The cook changed. The box stayed.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What does Isaiah 40:8 say lasts?',
        options: ['The grass', 'The flower', 'The Word, which stands for ever'],
        answer: 2,
        explain: 'The grass withereth and the flower fadeth, but the Word stands for ever. A model is grass: useful in its season, soon replaced.',
      },
      {
        q: 'When Moses died, what did Yahweh give Joshua to carry (Joshua 1:8)?',
        options: ['A new leader to trust', 'The book of the law', 'A larger army'],
        answer: 1,
        explain: 'The leader changed; the book did not. The next servant was measured by what was written.',
      },
      {
        q: 'As the newsletter reports it, what happened to most older models when a successor arrived?',
        options: [
          'They kept their share for years',
          'About three in four lost at least half their share of spending within a month',
          'They all shut down the same day',
        ],
        answer: 1,
        explain: 'That figure is reported from a company’s own report, which we could not open ourselves. Its shape is Isaiah’s: grass.',
      },
      {
        q: 'What was Jethro’s counsel to Moses in Exodus 18:22?',
        options: ['Judge every matter yourself', 'Every great matter to Moses, every small matter to the helpers', 'Stop judging altogether'],
        answer: 1,
        explain: 'That is the shape of hybrid routing: the many small, repeated jobs to smaller models; the hard cases to the most able.',
      },
      {
        q: 'What did Jethro ask of the helpers first (Exodus 18:21)?',
        options: ['That they be the cheapest', 'That they be able, truthful and not covetous', 'That they be the newest'],
        answer: 1,
        explain: 'Cheap is not the test. A small model earns the small matters by being proved faithful on them.',
      },
      {
        q: 'What did Moses have to do before any helper judged a case (Exodus 18:20)?',
        options: ['Teach them the ordinances and the way', 'Pay them in advance', 'Hide the law from them'],
        answer: 0,
        explain: 'Teach before you delegate, as the delivery company’s large model labeled examples for its small one.',
      },
      {
        q: 'According to the report, what is worth keeping when you switch models?',
        options: ['Nothing; start over', 'The policy, the hard cases already handled, and the tests', 'Only the old model’s name'],
        answer: 1,
        explain: 'Wisdom builds the house, and by Knowledge the chambers are filled (Proverbs 24:3-4). The model passes; the written way stays.',
      },
      {
        q: 'What does Leviticus 25:14 teach about asking for a better price?',
        options: ['Any trick is fine in business', 'Compare honestly and do not oppress one another', 'Never ask for a better price'],
        answer: 1,
        explain: 'Asking a provider to match a price you truly have is fair. Bluffing is not.',
      },
      {
        q: 'Which work is never routed to whatever model is cheapest in this app?',
        options: ['Sorting a list', 'The Word, and private family matters', 'Spelling checks'],
        answer: 1,
        explain: 'Every verse is filled from the Bible on our own disk, never written by a model, and private work stays on our own machine.',
      },
      {
        q: 'What is the bright line of this week?',
        options: [
          'The strongest model can stand in the place of the Word',
          'Every model wears out; He remains, and no model stands where the Word stands',
          'Never use any model at all',
        ],
        answer: 1,
        explain: 'Hebrews 1:11. Routing wisely is stewardship, never trust in the grass. Jesus does not change (Hebrews 13:8).',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Isaiah 40:8 and Joshua 1:8 aloud before you say one word about any model. Then ask the room: what did you once depend on that is gone now, and what did you keep?
MINUTES 0 TO 10 - THE GRASS AND THE BOOK. Isaiah 40:8; Joshua 1:2 and 1:8; Psalms 146:3-4. Name weeks 17 and 35 and do not re-teach them.
MINUTES 10 TO 20 - THE CHURN. The reported figures, said as reported. The report could not be opened by our tools; say so. Our arithmetic kept apart.
MINUTES 20 TO 35 - JETHRO'S COUNSEL. Exodus 18:18, 21 and 22; Deuteronomy 1:17. Small matters down, the hard cause up. The three company examples as their own claims. Ask the room: what makes a helper fit for the small matters?
MINUTES 35 TO 45 - TEACH, THEN KEEP. Exodus 18:20. Proverbs 24:3-4. The policy, the decided cases and the tests outlast the model. Leviticus 25:14 for an honest price.
MINUTES 45 TO 55 - NEVER ROUTED DOWN, AND OUR HOUSE. No model writes a verse; private work stays home. What already holds in our own house, and the one gap.
MINUTES 55 TO 60 - THE BRIGHT LINE. Hebrews 1:11. Close with John 1:29, John 3:16, Hebrews 1:8, Colossians 1:17 and Hebrews 13:8.
WHAT NOT TO DO. Do not teach any figure as checked by us; every one is reported. Do not promote any company or offer in the newsletter. Do not promise that any change to our workers was made; none was. Do not re-teach the just weight. Do not put a link on the board.`,
    talkingPoints: [
      `The grass withereth, the flower fadeth (Isaiah 40:8).`,
      `Moses my servant is dead (Joshua 1:2).`,
      `This book of the law shall not depart out of thy mouth (Joshua 1:8).`,
      `Put not your trust in princes (Psalms 146:3).`,
      `This thing is too heavy for thee (Exodus 18:18).`,
      `Able men, men of truth, hating covetousness (Exodus 18:21).`,
      `Every great matter they shall bring unto thee, but every small matter they shall judge (Exodus 18:22).`,
      `The cause that is too hard for you, bring it unto me (Deuteronomy 1:17).`,
      `Thou shalt teach them ordinances and laws (Exodus 18:20).`,
      `By knowledge shall the chambers be filled (Proverbs 24:4).`,
      `Ye shall not oppress one another (Leviticus 25:14).`,
      `They shall perish; but thou remainest (Hebrews 1:11).`,
      `The same yesterday, and to day, and for ever (Hebrews 13:8).`,
    ],
    discussionPrompts: [
      `What do you depend on today that may be gone within a year?`,
      `Which matters in your home or work are small, and which must always come higher?`,
      `What makes a helper fit to be trusted with the small matters?`,
      `What has your family learned the hard way that is not yet written down?`,
      `How would you test whether the next person, or the next tool, gets it right?`,
      `What must never be handed to whatever is cheapest?`,
    ],
  },
  prayer: `Yahweh, You remain when everything we make withers like grass. Keep us from trusting what passes in the place of Your Word. Give us Jethro's wisdom to hand the small matters to faithful helpers and to bring the hard ones higher, to teach the way before we ask anyone to walk in it, and to write down what You have taught us so it is not lost when our tools are gone. Make us honest in every price and faithful with every private thing entrusted to us. Thank You for Jesus, the Lamb of Yahweh, who does not change. In Jesus’ Name, Amen.`,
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
// Refuse to write a lesson that fails its own measures
// -----------------------------------------------------------------------------
const { fourBandFaults, fk, words, overlapOf, FOUR_BANDS } = await import('../app/src/__tests__/fixtures/four-band-ladder.js');
const adultWords = words(filled.lesson);
console.log(`sov124: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov124: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov124: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov124: no four-band faults');
  console.log(`sov124: ${filled.anchor.ref.split(';').length} anchor references`);
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov124: refusing to write a lesson that fails the four-band ladder');
}

const refs = filled.anchor.ref
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);
for (const r of refs) verseText(r);

const out = writeSovLessonFile({
  module: filled,
  added: ADDED,
  held: HELD,
  header: [
    `// sov${WEEK} - ${TITLE} (DR-1867).`,
    '// GENERATED by scripts/sov124-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.',
    '// Gmail thread 1a274a0e4ffef8ea, an A.I. newsletter; every figure in it is reported, its primary hosts refused 2026-12-14.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov124: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov124: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
