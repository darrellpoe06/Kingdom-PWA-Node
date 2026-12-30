// =============================================================================
// pm23-fill - build Project Management lesson 23 and splice it into the course
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time.
// The prose below holds only a reference in double brackets, [[Proverbs 31:16]],
// and this script replaces it with the corpus text followed by the reference.
// No verse on the page was typed from memory. The reference list on the
// module's anchor is DERIVED from the placeholders in the reader places
// (DR-0734). Same mechanism as scripts/pm22-fill.mjs.
//
// WHERE THE WORD CAME FROM. A lesson row Darrell sent through the app's
// Research page lesson door, row ddb412e8-a086-4170-9247-37f68268d9b0: a
// narrated list video of small machines a person can buy and run as a local
// business, with prices, customers, monthly sums and common mistakes.
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). verse_retrieval.py ran on the
// material before any verse was chosen. The lesson teaches the verses the intake
// named and retrieval returned (Proverbs 31:16, 31:17, 31:18, 31:24; Proverbs
// 14:23; 1 Thessalonians 4:11, 4:12; Luke 14:28, 14:29, 14:30), with the Word's
// own usage around them (Proverbs 12:11; 24:27; 11:1; 20:14; Ephesians 4:28;
// Romans 13:1, 13:7; Titus 3:1; Proverbs 22:3; 3:29; Deuteronomy 22:8, read as
// His law to Israel in its setting, DR-2084; Proverbs 14:15).
//
// WHY PROJECT MANAGEMENT (INTAKE-AND-FIT): a household or small business plan.
// Siblings, named and not re-taught: pm1 (count the cost of a project) and pm16
// (divers weights in the bag). NEW HERE: the small trade itself, one machine at
// a time, counted first, checked first, sold with a just weight.
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). Every price, cost and monthly
// sum is the narrator's estimate, and the narrator says so. What each named
// public rule requires is the narrator's account, to be checked where the
// reader lives; it is never stated as legal advice. Churches appear only as
// customers. The stored text stops partway, so most of the hundred machines
// promised are not in it.
//
// Recorded as DR-2200.
// =============================================================================
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');
const COURSE = join(ROOT, 'app', 'src', 'lib', 'project-management-course.js');

const WEEK = 23;
const ID = 'pm23-in-all-labour-there-is-profit';
const PREV = 'pm22-draw-it-out-the-question-under-the-question';
const TITLE = 'In all labour there is profit - one machine, one skill, a few customers, and the rule checked before the first sale';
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
  if (!m) throw new Error(`pm23: reference is not Book C:V -> "${ref}"`);
  const f = bookFile(m[1]);
  if (!f) throw new Error(`pm23: no such book -> "${ref}"`);
  if (!cache.has(f)) cache.set(f, JSON.parse(readFileSync(join(KJV, `${f}.json`), 'utf8')));
  const chap = cache.get(f).chapters[Number(m[2]) - 1];
  const text = chap && chap[Number(m[3]) - 1];
  if (!text) throw new Error(`pm23: reference does not resolve in the corpus -> "${ref}"`);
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
// band still gets all three directions and the close (DR-0795).
// -----------------------------------------------------------------------------
const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  "And measure the growth the Word's way, by the fruit, [[Galatians 5:22]] by the occasions, [[Deuteronomy 6:7]] and by the days. [[Hebrews 3:13]]";

const CLOSE =
  'The One we serve is the Lamb, [[John 1:29]] the Eternal Son of Yahweh, [[John 3:16]] whose throne the Father calls for ever, [[Hebrews 1:8]] by whom all things consist. [[Colossians 1:17]]';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit down with one of your children today and ask them one open question - if you could make or fix one thing for our neighbors and be paid fairly for it, what would it be - and listen all the way to the end before you add a word; have them retell it in their own words, then teach them one verse back, Proverbs 14:23. Children, ask your mother, your father or a grandparent about the first time they were paid for work they did with their own hands, and what they learned about pricing it; hear the whole account before you answer, then retell their story back to them in your own words. Then ask a friend this: what is one small trade in our town that nobody is doing well, and what would it take to do it honestly. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one question today: what is one thing you could make or fix for a neighbor? Listen to the whole answer first. Then have them say it back in their own words, and teach them one verse, Proverbs 14:23. Children, ask your mom, your dad or a grandma about their first paid job. What did they make or fix? Listen to all of it. Then say their story back in your own words. Then ask a friend this: what could we make together and sell fairly at a table? Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - what skill could you learn with one tool that people around here would pay for - and let them finish before you answer; have them retell the answer in their own words, then teach them one verse, Proverbs 31:16. Children, ask your mom, your dad or a grandparent how they figured out what to charge for their work; hear all of it before you reply, then retell it in their own words. Then ask a friend this: what rule would we need to look up before we sold anything we made. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if you bought one machine to start a small business, how would you count the whole cost, not just the price tag - and listen all the way through instead of answering it for them; have them retell their own answer in their own words, then teach them one verse, Luke 14:28. Children, ask your mom, your dad or a grandparent about a time they turned down money because the job was not right; hear the whole of it before you reply, then retell their answer in their own words. Then ask a friend this: which of these trades could we each research honestly this month. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, sit with your grandchildren and tell them about the first thing you made or fixed with your own hands for pay, and what you learned about doing it honestly; then hear the whole of their answer about what they would like to make, have them retell it in their own words, and teach them one verse, Proverbs 31:24. Ask your own mother or father, where they are still living, what trade their parents kept. And tell a friend about one small business you admired for its honesty, ask them for theirs, and pray one for another. ${RHYTHM} ${GROWTH}`,
};

// -----------------------------------------------------------------------------
// The module
// -----------------------------------------------------------------------------
const MODULE = {
  id: ID,
  title: TITLE,
  sources: [
    {
      publisher: 'Darrell, through the lesson door of this app',
      title: 'A lesson row: a narrated list video of small machines a person can buy and run as a local business',
      read: '2026-12-22',
      note: 'Every price, cost, sale price and monthly sum is the narrator’s rough estimate, and the narrator says so; nothing here is guaranteed income. What each named public rule requires (cottage food, juice safety, refrigerant certification, child product safety, calling before you dig, accessible parking) is the narrator’s account and must be checked against current law where you live; it is never legal advice. The stored text joins several list segments and stops partway through, so most of the hundred machines promised are not in it. Churches appear only as customers.',
    },
  ],

  bigIdea:
    'WHERE THIS CAME FROM: Darrell sent a video through the lesson door of this app. A narrator walks through small machines a person can buy and run as a local business - a freeze dryer for candy, a line striper for parking lots, a stump grinder, a tape digitizer, a juicer, a sneaker cleaner, an embroidery machine, a hard drive crusher, a diesel filter cleaner and many more - with rough prices, who pays, and the mistake to avoid for each. The narrator says plainly that the prices are estimates, nothing is guaranteed, and a machine is only a tool; the work is still yours. The Word has a woman who did exactly this: she considered a field and bought it, planted with the fruit of her hands, and perceived that her merchandise was good. It says in all labour there is profit. And it says count the cost first, and check the rule before the first sale.',

  anchor: {
    ref: '',
    theme:
      "ONE MACHINE, ONE SKILL, A FEW CUSTOMERS, AND THE RULE CHECKED FIRST.\n\nThe virtuous woman of Proverbs 31 is a small business: she weighs a field before she buys it, plants with what her hands earned, makes goods and sells them, and checks her own merchandise. In all labour there is profit; talk alone tends to penury. Paul tells believers to work with their own hands so they lack nothing. Jesus tells every builder to sit down first and count. The narrator's list of mistakes is the Word's just weight in a modern trade: tell the customer when the part is cracked and do not take the money, never put another man's brand on your goods, keep people safe around the machine, and check the rule before the first sale.",
  },

  inApp:
    'No new screens this week. What changes is one page you write by hand, and it takes about an hour. FIRST, THE FIELD. Write down one trade from the list, or your own, that fits your hands and your town (Proverbs 31:16). SECOND, THE WHOLE COST. Under it write the machine, the supplies, the space, the insurance, the license and your hours, not just the price tag (Luke 14:28). THIRD, THE RULE. Write the one public rule you must look up before the first sale, and where you will check it (Romans 13:1). FOURTH, THE HONEST LINE. Write the one thing you will tell every customer even when it costs you the job (Proverbs 11:1).',

  benefits: [
    'You get the Word’s picture of a small business: she considereth a field, and buyeth it; with the fruit of her hands she planteth (Proverbs 31:16).',
    'You get the measure of the work: in all labour there is profit, but the talk of the lips tendeth only to penury (Proverbs 14:23).',
    'You get the quiet way: study to be quiet, and to do your own business, and to work with your own hands (1 Thessalonians 4:11).',
    'You get the count before the purchase: which of you, intending to build a tower, sitteth not down first, and counteth the cost (Luke 14:28).',
    'You get the just weight in every sale, which is the narrator’s best line: if the core is cracked, tell the customer, and do not take the money (Proverbs 11:1).',
    'You get the rule checked first, as the Word asks of every citizen: let every soul be subject unto the higher powers (Romans 13:1).',
    'You get care for the people around the machine: the prudent man foreseeth the evil, and hideth himself (Proverbs 22:3).',
    'You get what the industry calls it, second, as their words: a microbusiness, a side hustle, startup costs, unit economics, licensing and compliance. Each is a good name for something the Word already showed.',
  ],

  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Proverbs 31:16',
      title: 'The Pallet Wood Table',
      body: "This is an openly made-up story. A retired school custodian in a small town noticed that the hardware store threw out a dozen wooden pallets every week. He asked if he could take them. He bought a pallet dismantler and spent a winter in his garage learning to pull the boards without splitting them, sanding them, and building small tables. He looked up what the county required to sell at the farmers market, filled out the form, and bought a little insurance. His first table sold for less than it was worth. His second sold for more. By summer he had a waiting list, and he hired a neighbor's teenage son to help him sand. When the boy asked how he knew what to charge, the old man said he had counted every board, every screw and every hour, and he would rather sell fewer tables honestly than many with a lie in them. He had a verse painted on the garage door: [[Proverbs 31:16]]",
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Proverbs 11:1',
      title: 'The Filter That Could Not Be Cleaned',
      body: "This is an openly made-up story. A young man in Mexico City bought a machine to clean the filters on delivery trucks, and the business grew fast. One afternoon a driver brought in a filter that was cracked through the middle. Cleaning it would take an hour and earn him a good fee, and the driver would not know the difference until the filter failed on the road, far from the shop. His father, who had run a small repair stall for thirty years, was watching. He did not say a word. The young man showed the driver the crack, told him it could not be saved, and charged him nothing. The driver brought his whole company's fleet to the shop the next month. That night his father wrote a verse on a card and taped it to the machine: [[Proverbs 11:1]]",
    },
  ],

  lesson: `IN ALL LABOUR THERE IS PROFIT - ONE MACHINE, ONE SKILL, A FEW CUSTOMERS, AND THE RULE CHECKED BEFORE THE FIRST SALE.

WHERE THIS CAME FROM. Darrell sent this through the lesson door of this app: a narrated list of small machines a person can buy and run as a local business, each with a rough price, its customers and a common mistake. The narrator says the prices are estimates, nothing is guaranteed, and a machine is only a tool; the work is still yours. Every number is the narrator's, and every rule it names must be checked where you live.

The list runs from food machines to service machines to craft machines to bigger shop machines. This course's earlier lessons taught counting the cost of a whole project and the divers weights in the bag; this hour takes the small trade itself, one machine at a time.

MOVEMENT ONE: SHE CONSIDERETH A FIELD.

The Word's picture of a capable household includes a small business. Read it slowly: [[Proverbs 31:16]] She weighed the field before she bought it. She planted with money her own hands had earned, not with borrowed money. [[Proverbs 31:17]] She was strong for the work. [[Proverbs 31:18]] She checked her own goods and kept at it late. [[Proverbs 31:24]] She made things and sold them to merchants.

That is the narrator's promise at its best: one skill, one tool, a few customers, and goods you have checked yourself.

MOVEMENT TWO: IN ALL LABOUR THERE IS PROFIT.

Solomon set the measure: [[Proverbs 14:23]] Talking about a business is not a business. And he names the field that feeds the one who works it: [[Proverbs 12:11]] Paul gave the same counsel to a young church: [[1 Thessalonians 4:11]] [[1 Thessalonians 4:12]] The narrator says it plainly too: a machine is only a tool, and the work is still yours.

MOVEMENT THREE: COUNT THE WHOLE COST.

Every machine on the list has a price, and the price is not the cost. Jesus told every builder to sit down first: [[Luke 14:28]] [[Luke 14:29]] [[Luke 14:30]] The whole cost is the machine, the supplies, the space, the insurance, the license, the time to learn, and your hours. The narrator's line on rug tufting is the same counsel: price your labor, not just your yarn. Solomon adds the order: [[Proverbs 24:27]]

MOVEMENT FOUR: THE JUST WEIGHT IN EVERY SALE.

Most of the narrator's mistakes are honesty. If the filter is cracked, tell the customer and do not take the money. Never print another's characters or brands. Track every irreplaceable family tape. The Word has one line for all of it: [[Proverbs 11:1]] And it names the old trick of the buyer and the seller alike: [[Proverbs 20:14]] Putting another's brand on your goods is taking what is his: [[Ephesians 4:28]]

MOVEMENT FIVE: THE RULE CHECKED BEFORE THE FIRST SALE.

The narrator names public rules for food sold from a home kitchen, juice, refrigerant, products for children, digging, and accessible parking. What each requires is the narrator's account, and this lesson does not tell you the law. It tells you to look it up where you live before you sell, because the Word asks every citizen to: [[Romans 13:1]] [[Romans 13:7]] [[Titus 3:1]]

MOVEMENT SIX: THE PEOPLE AROUND THE MACHINE.

The narrator warns of fire, falls, harmful fumes and unsafe toys. The Word asks the same care for the neighbor: [[Proverbs 22:3]] [[Proverbs 3:29]] Yahweh told His people Israel to build a wall around a flat roof so no one would fall from it: [[Deuteronomy 22:8]] That was His law to Israel in its setting, and its care for the one who might be hurt is the Word's care in every age.

WEIGHED BY THE WORD. The narrator is near His Ways in saying plainly that the numbers are estimates and the work is yours (Proverbs 14:23), in naming honesty as the mistake to avoid (Proverbs 11:1), in respecting what belongs to others, and in telling buyers to check the rules and keep people safe (Romans 13:1; Proverbs 22:3). The narrator is partly far in a hook that promises one machine could replace a paycheck, for the Word teaches steady labor and counting first (Luke 14:28). Every sum is the narrator's. No one is weighed with contempt.

Every number is the narrator's estimate, and every rule must be checked; the Word's counsel on any list like this is the same: [[Proverbs 14:15]]

THIS WEEK, THREE THINGS.

One, consider the field. Choose one trade that fits your hands and your town, and write why.

Two, count the whole cost. Write every cost, not just the price tag, and your hours.

Three, check the rule. Find the one public rule that applies before your first sale, and read it where it is published.

WHAT NOBODY MAY TAKE FROM THIS HOUR. Not a promise of income, not legal advice, and not that a paycheck is beneath anyone. The point is honest work with your own hands, counted first, checked first, and sold with a just weight. ${CLOSE}

${TALK.lesson}`,

  levels: {
    child: `IN ALL LABOUR THERE IS PROFIT - ONE MACHINE, ONE SKILL, A FEW CUSTOMERS, AND THE RULE CHECKED BEFORE THE FIRST SALE.

This lesson came from a video Darrell sent. It shows small machines people can buy to start a little business at home. The prices in the video are guesses. Nothing is promised. A machine is only a tool. The work is still yours.

WHAT THE VIDEO SHOWED. There were machines that make candy, juice and donuts. There were machines that paint lines in parking lots and grind up old tree stumps. There were machines that clean sneakers and save old family videos. Each one came with a warning about a mistake to avoid.

A WOMAN IN THE BIBLE WITH A BUSINESS. The Bible tells about a woman who worked hard. [[Proverbs 31:16]] She looked carefully before she bought a field. She planted with money she had earned. She made things and sold them. [[Proverbs 31:24]]

WORK, NOT JUST TALK. The Bible says [[Proverbs 14:23]] Talking about a business does not make money. Doing the work does.

COUNT FIRST. Jesus said a builder sits down first and counts the cost. [[Luke 14:28]] Before you buy a machine, count everything it will need.

BE HONEST. The man in the video said: if something is broken and cannot be fixed, tell the customer, and do not take their money. The Bible says [[Proverbs 11:1]]

DO NOT TAKE WHAT IS NOT YOURS. Do not put a famous company's name or a cartoon you do not own on what you sell. That belongs to someone else.

KEEP PEOPLE SAFE. Some machines can burn or hurt people. Grown-ups must be careful and follow the safety rules.

CHECK THE RULES. Some things need a permit before you sell them. The Bible says to obey our leaders. [[Romans 13:1]]

LITTLE BY LITTLE. Nobody starts big. A girl might start with one lemonade stand. A boy might start by washing one car. If you do a good job, people come back. The Bible says [[Proverbs 12:24]]

ASK BEFORE YOU SELL. Before you sell anything you make, ask a grown-up to help you find the rules. That keeps everyone safe.

WEIGHED BY THE WORD. The man was right to say the work is still yours and to be honest. He was not right to say one machine can replace a whole paycheck. Nobody knows that.

Work with your hands, count first, and be honest. ${CLOSE}

${TALK.child}`,
    youth: `IN ALL LABOUR THERE IS PROFIT - ONE MACHINE, ONE SKILL, A FEW CUSTOMERS, AND THE RULE CHECKED BEFORE THE FIRST SALE.

Darrell sent a video through the app listing small machines you can buy and run as a business from a garage or a market table. The narrator says the prices are rough guesses, nothing is guaranteed, and a machine is only a tool; the work is still yours.

THE LIST. Food machines like a candy freeze dryer and a juicer. Service machines like a parking-lot line striper, a stump grinder and a dryer vent cleaner. Craft machines like embroidery, rug tufting and puzzle presses. Bigger ones like powder coating, a hard drive crusher and a diesel filter cleaner. Each one ends with a common mistake.

SHE CONSIDERETH A FIELD. The Bible's picture of a strong household includes a small business. [[Proverbs 31:16]] She checked the field before buying, and paid with money she earned. [[Proverbs 31:18]] She knew her goods were good because she checked them.

THE WORK IS YOURS. [[Proverbs 14:23]] Planning a business on social media isn't running one. Paul told believers to work with their own hands. [[1 Thessalonians 4:11]]

COUNT THE WHOLE COST. [[Luke 14:28]] The price of a machine isn't the cost. Supplies, space, insurance, permits and your hours all count. The video says it well: price your labor, not just your materials.

HONEST EVERY TIME. The narrator's best line: if the part is cracked, tell the customer and don't take the money. [[Proverbs 11:1]] And don't print brands or characters you don't own; that's taking what isn't yours.

CHECK THE RULE FIRST. Food from a home kitchen, juice, refrigerant and toys all have rules. What they say is the narrator's account, so look them up where you live. [[Romans 13:1]]

KEEP PEOPLE SAFE. Fire, falls, harmful fumes and battery fires all came up. [[Proverbs 22:3]] A wise person sees danger coming and plans for it.

START SMALL, GROW STEADY. You don't need the most expensive machine. Pick one skill you can learn well. Do a few jobs for people you know. Ask them to tell their friends if you did good work. Save part of what you earn to buy better tools later. That's how most real small businesses grow. [[Proverbs 10:4]] Lazy hands stay poor; working hands build something that lasts.

RESPECT OTHER PEOPLE'S WORK. The video warns again and again not to use brands, logos or cartoon characters you don't own. Someone else made those, and using them is taking. [[Exodus 20:15]] Make your own designs instead, and be proud of them.

WEIGHED BY THE WORD. The narrator is near in being honest about the numbers, naming honesty as the big mistake, and saying check the rules. Partly far in the hook that one machine could replace a paycheck. No contempt.

Work with your hands, count it all, and sell it honestly. ${CLOSE}

${TALK.youth}`,
    teen: `IN ALL LABOUR THERE IS PROFIT - ONE MACHINE, ONE SKILL, A FEW CUSTOMERS, AND THE RULE CHECKED BEFORE THE FIRST SALE.

Darrell sent a video that lists small machines you can buy to start a local business. Each one comes with a rough price, the people who pay, a monthly sum and a common mistake. The narrator is honest up front: the prices are guesses, nothing is guaranteed, and a machine is only a tool, so the work is still yours. The video also stops partway, so most of the hundred machines it promised never show up.

THE LIST. There are food machines, like a freeze dryer, a juicer and a sushi robot. There are service machines, like a line striper, a stump grinder and a dryer vent brush. There are craft machines, like embroidery and fused glass. And there are bigger machines, like powder coating and a diesel filter cleaner.

THE FIELD. Proverbs 31 shows a strong woman who runs a small business. [[Proverbs 31:16]] She looks carefully before she buys, and she pays with money her own hands have earned. [[Proverbs 31:24]] She makes goods and sells them.

THE WORK. [[Proverbs 14:23]] Talking about a business is not running one, and the narrator agrees that the tool does nothing alone. Paul tells believers to work with their own hands so that they lack nothing.

THE WHOLE COST. [[Luke 14:28]] The price tag is only one line, so add supplies, space, insurance, permits, the time it takes to learn, and your own hours. The video says it well: price your labor, not just your materials. Prepare the field first, then build.

THE JUST WEIGHT. [[Proverbs 11:1]] Most of the mistakes in the video are really about honesty: tell the customer when a filter is cracked, keep careful track of every family tape, and never sell a brand you do not own. Paul says to work so that you can give, not take.

THE RULE. The video names rules for home kitchens, juice, coolant, toys, digging and parking. What each rule says is the narrator's account. So look it up where you live before you sell. [[Romans 13:1]]

THE NEIGHBOR. Fire, falls, fumes and battery fires all come up. [[Proverbs 22:3]] Care for anyone who could get hurt. That was the point of the wall on Israel's roofs.

START SMALL. You do not need the biggest machine on the list. Pick one skill, serve a few people well, and let them tell their friends, because steady work grows while a rushed start often fails.

WEIGHED BY THE WORD. The narrator is near in being honest about the numbers, in naming honesty as the big mistake, and in saying to check the rules and keep people safe. The hook that one machine could replace a paycheck is partly far. No contempt.

Look at the field, count the whole cost, check the rule, and sell with a just weight. ${CLOSE}

${TALK.teen}`,
    senior: `IN ALL LABOUR THERE IS PROFIT - ONE MACHINE, ONE SKILL, A FEW CUSTOMERS, AND THE RULE CHECKED BEFORE THE FIRST SALE.

Darrell sent a narrated video listing small machines that a person might buy and run as a local business from a garage, a kitchen or a market table, each with a rough price, its customers, a monthly sum and a mistake to avoid; and the narrator says at the outset that every price is an estimate, that nothing is guaranteed, and that a machine is only a tool, for the work is still one's own.

THE LIST. Many of us remember the small trades of our own towns: the man who sharpened blades, the woman who sewed for half the neighborhood. The list is their modern cousin: candy and juice and donuts, parking-lot lines and stump grinding, family tapes made digital, embroidery and engraving, powder coating, and the cleaning of diesel filters.

SHE CONSIDERETH A FIELD. [[Proverbs 31:16]]; she perceiveth that her merchandise is good, and she maketh fine linen, and selleth it. Many of us knew women like that, who ran a business from a kitchen table and kept a household with it.

THE WORK. [[Proverbs 14:23]]; study to be quiet, and to do your own business, and to work with your own hands.

THE WHOLE COST. [[Luke 14:28]]; the price of the machine is the least of it, and many of us learned that the hard way, when supplies and repairs and our own unpaid hours came due.

THE JUST WEIGHT. [[Proverbs 11:1]]; and the narrator's best counsel is the oldest, that when the part is cracked one tells the customer and does not take the money.

THE RULE. The narrator names public rules for home kitchens, juice, refrigerant, children's goods, digging and parking; what each requires must be checked where one lives, for [[Romans 13:1]].

THE NEIGHBOR. [[Proverbs 22:3]]; and the old law of the wall around the roof still teaches care for whoever might be hurt.

START SMALL. Many of us began with a single tool and a handful of neighbors who trusted us, and we grew only as fast as our honesty and our skill allowed; the young who are shown a hundred machines at once will do well to learn that patience from us.

WHAT BELONGS TO ANOTHER. The narrator warns again and again against printing brands and characters one does not own, and the Word has always called that taking: [[Exodus 20:15]] Many of us watched honest tradesmen lose work to cheaper imitations and keep their good name anyway, and their grandchildren still speak of them with pride. [[Proverbs 12:24]]

WEIGHED BY THE WORD. The narrator is near in honesty about the numbers, in naming honesty as the great mistake, and in counseling care for rules and neighbors; partly far in the promise that one machine might replace a paycheck. No contempt.

FOR OUR GRANDCHILDREN. They will be shown a hundred ways to earn. We can teach them to consider the field, count the whole cost, and sell with a just weight.

Honest work with one's own hands, counted first and checked first. ${CLOSE}

${TALK.senior}`,
  },

  facilitator: {
    howToRun:
      "Run this alone, or with the people you lead, in about an hour. Say at the start that every number in the video is the narrator's estimate, nothing is guaranteed, and every rule it names must be checked where you live. THEN read Proverbs 31:16-18 and 24 aloud and ask one question before any teaching: what small trade in our town is nobody doing well? Movement one, she considereth a field (Proverbs 31:16-24). Movement two, in all labour there is profit (Proverbs 14:23; 12:11; 1 Thessalonians 4:11-12). Movement three, count the whole cost (Luke 14:28-30; Proverbs 24:27). Movement four, the just weight in every sale (Proverbs 11:1; 20:14; Ephesians 4:28). Movement five, the rule checked first (Romans 13:1, 13:7; Titus 3:1). Movement six, the people around the machine (Proverbs 22:3; 3:29; Deuteronomy 22:8, read in its setting). Close with the three things for this week.",
    talkingPoints: [
      "Every number in the video is the narrator's estimate; nothing is guaranteed; a machine is only a tool, and the work is still yours.",
      'Proverbs 31:16-24: the capable woman weighs a field before buying, plants with what she earned, and checks her own goods.',
      'Proverbs 14:23 and 1 Thessalonians 4:11-12: in all labour there is profit; work with your own hands.',
      'Luke 14:28-30: count the whole cost, not just the price tag; price your labor too.',
      "Proverbs 11:1: the narrator's best line is the just weight - tell the customer when the part is cracked, and do not take the money.",
      'Romans 13:1 and Titus 3:1: check the public rule where you live before the first sale; this lesson is not legal advice.',
      'Proverbs 22:3 and Deuteronomy 22:8, in its setting: care for whoever might be hurt around the machine.',
      'Parents, sit with your children this week and ask what they could make or fix for a neighbor, and listen all the way to the end before you teach.',
    ],
    discussionPrompts: [
      'Which trade on the list, or one of your own, fits your hands and your town, and why (Proverbs 31:16)?',
      'What costs besides the price tag would you have to count before buying a machine (Luke 14:28)?',
      'Children, ask your mom, your dad or a grandparent about their first paid work with their hands. Then tell a friend one thing this hour showed you, ask them what they would make, and pray one for another.',
    ],
  },

  quiz: {
    questions: [
      {
        q: 'Where did this lesson come from, and how are its numbers told?',
        options: [
          'A government report with checked figures',
          'A narrated video Darrell sent through the app, whose prices and sums are the narrator’s own estimates, with nothing guaranteed',
          'A bank’s official guide',
          'A law textbook',
        ],
        answer: 1,
        explain:
          'The narrator says at the start that the prices are rough estimates and nothing is guaranteed income; every rule named must be checked where you live.',
      },
      {
        q: 'What did the woman of Proverbs 31:16 do before she bought a field?',
        options: ['Borrowed all she could', 'She considered it', 'Asked a stranger', 'Nothing'],
        answer: 1,
        explain: '[[Proverbs 31:16]] She weighed it first and planted with what her own hands earned.',
      },
      {
        q: 'What does Proverbs 14:23 say is in all labour?',
        options: ['Profit', 'Only pain', 'Nothing', 'Luck'],
        answer: 0,
        explain: '[[Proverbs 14:23]] Talk alone tends to want; the work is still yours.',
      },
      {
        q: 'What does 1 Thessalonians 4:11 tell believers to work with?',
        options: ['Other people’s money', 'Their own hands', 'Borrowed tools only', 'Nothing'],
        answer: 1,
        explain: '[[1 Thessalonians 4:11]] Quiet, steady work with your own hands.',
      },
      {
        q: 'What does a builder do first in Luke 14:28?',
        options: ['Buys the machine', 'Sitteth down first, and counteth the cost', 'Starts selling', 'Asks for a loan'],
        answer: 1,
        explain: '[[Luke 14:28]] The price is not the whole cost.',
      },
      {
        q: 'What is Yahweh’s delight, according to Proverbs 11:1?',
        options: ['A just weight', 'A large profit', 'A fast sale', 'A clever trick'],
        answer: 0,
        explain: '[[Proverbs 11:1]] Tell the customer when the part is cracked, and do not take the money.',
      },
      {
        q: 'What does Ephesians 4:28 tell the one who stole to do instead?',
        options: ['Labour, working with his hands', 'Steal less', 'Hide it', 'Nothing'],
        answer: 0,
        explain: '[[Ephesians 4:28]] Never sell another’s brand or character as your own.',
      },
      {
        q: 'Why check the public rule before the first sale?',
        options: ['It never matters', 'Let every soul be subject unto the higher powers', 'Only to save money', 'Because a video said so'],
        answer: 1,
        explain: '[[Romans 13:1]] What each rule requires is the narrator’s account; look it up where you live.',
      },
      {
        q: 'What does the prudent man do, in Proverbs 22:3?',
        options: ['Foreseeth the evil, and hideth himself', 'Ignores the danger', 'Hurries on', 'Blames others'],
        answer: 0,
        explain: '[[Proverbs 22:3]] Keep people safe around the machine.',
      },
      {
        q: 'What did Yahweh tell Israel to build around a new house’s roof, in Deuteronomy 22:8?',
        options: ['A battlement', 'A garden', 'A sign', 'Nothing'],
        answer: 0,
        explain: '[[Deuteronomy 22:8]] His law to Israel in its setting; its care for whoever might be hurt is the Word’s care in every age.',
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

if (!readerRefs.length) throw new Error('pm23: no references were found in the reader places');
for (const r of readerRefs) verseText(r);

// Every reader place carries the close and the dated shut-road note (DR-0795 / DR-0076 §8).
for (const place of READER_PLACES) {
  const text = place === 'lesson' ? filled.lesson : filled.levels[place];
  if (!/TALK ABOUT IT TOGETHER/.test(text)) throw new Error(`pm23: ${place} has no TALK ABOUT IT TOGETHER`);
}

if (process.argv.includes('--dry-run')) {
  process.stdout.write(JSON.stringify(filled));
  process.exit(0);
}

const src = readFileSync(COURSE, 'utf8');
if (src.includes(ID)) throw new Error('pm23: the id is already in the course; refusing to rebuild');
// Week numbers are contiguous: pm23 lands only on a tree that already holds pm22.
if (!src.includes(PREV)) throw new Error(`pm23: ${PREV} is not in the course yet; pm23 follows it and will not land first`);

const OPEN = 'export const PROJECT_MANAGEMENT_MODULES = [';
const open = src.indexOf(OPEN);
if (open < 0) throw new Error('pm23: the modules array was not found');
const end = src.indexOf('\n];', open);
if (end < 0) throw new Error('pm23: the modules array is not closed');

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
if (before.includes(WEEK)) throw new Error(`pm23: week ${WEEK} is already taken`);
const after = weeks(next);
if (after[after.length - 1] !== WEEK) throw new Error(`pm23: week ${WEEK} is not the top of the course after splicing`);
if (next.split(`"${ID}"`).length - 1 !== 1) throw new Error('pm23: the new id did not land exactly once');

// meta.weeks is a getter over PROJECT_MANAGEMENT_MODULES.length (DR-0677), so the
// header tracks the splice on its own; a literal here would be a second source of truth.
if (!/get weeks\(\) \{ return PROJECT_MANAGEMENT_MODULES\.length; \}/.test(next)) {
  throw new Error('pm23: meta.weeks is no longer derived from the module count; refusing to splice');
}

writeFileSync(COURSE, next);

console.log(`pm23: spliced ${ID}`);
console.log(`pm23: modules ${before.length} -> ${before.length + 1}; top week ${WEEK}; meta.weeks derived, now ${before.length + 1}`);
console.log(`pm23: ${readerRefs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
