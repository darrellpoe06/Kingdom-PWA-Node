// =============================================================================
// sov143-fill - build Sovereign A.I. week 143 as its own file (DR-2236)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. Darrell sent a video through the app's Research
// lesson door; app lesson row b2b400ac-3376-49f4-96b5-552e8d84c87b. One narrator
// counts down ten tool servers, the plug-ins that let an A.I. coding helper reach
// outside tools, and ends on rules: install few, and trust each only as far as
// its publisher, with the least access that does the job.
//
// PLACEMENT. Technology work, so Sovereign A.I., week 143, its own file (DR-1830).
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). The material and the intake note were
// run through infra/nas-lesson-parity/fixes/verse_retrieval.py before any verse
// was chosen. Of its candidates the lesson teaches Luke 14:28, Proverbs 22:29,
// Proverbs 24:27, Matthew 25:21 and Proverbs 12:24. The rest come from the Word's
// own usage: the unfinished tower (Luke 14:29, 14:30), all things lawful but not
// expedient (1 Corinthians 6:12), a handful with quietness (Ecclesiastes 4:6), the
// faithful who dwell in the house and the deceiver who does not (Psalms 101:6,
// 101:7; Nehemiah 7:2), the faithful steward (Luke 12:42; 1 Corinthians 4:2; Luke
// 16:10), know the state of thy flocks (Proverbs 27:23), the city without walls
// (Proverbs 25:28), wise as serpents (Matthew 10:16), the simple and the proved
// (Proverbs 14:15; 1 Thessalonians 5:21), why He allows a flood of tools
// (Ecclesiastes 1:9; Proverbs 16:9; Psalms 127:1), and the Lamb (John 1:29).
//
// CARE (DR-0076, DR-0100). Every star count, search figure and tool count is the
// creator's and unverified; which tools are official is the creator's account.
// No tool, company, publisher or A.I. model is named in a reader place.
//
// ONE TEACHING, ONE LESSON (DR-0610). Named, not re-taught: week 108 (a
// compromised tool server steering the others) and week 19 (the servant under
// authority who keeps the guardrails). NEW HERE: choosing which tools to connect
// at all, counting their cost, and granting each the least access it needs.
//
// re-review: 2027-03-23.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 143;
const ADDED = '2026-12-23';
const HELD = [];
const ID = 'sov143-sitteth-not-down-first-and-counteth-the-cost';
const TITLE =
  'Sitteth not down first, and counteth the cost - ten tool servers for an A.I. helper, what each one can reach, and the least access that does the job';
// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov${WEEK}: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov${WEEK}: reference does not resolve in the corpus -> "${r}"`);
  return t;
}

const TOKEN = /\{\{kjv:([^}|]+?)(?:\|([^}]+))?\}\}/g;
const readerRefs = [];
const seenReader = new Set();

function fill(text, isReaderPlace = false) {
  return String(text).replace(TOKEN, (_, ref, part) => {
    const r = ref.trim();
    const t = verseText(r);
    let q = t;
    if (part) {
      if (!t.includes(part)) throw new Error(`sov${WEEK}: "${part}" is not in ${r}`);
      q = part;
    }
    if (isReaderPlace && !seenReader.has(r)) {
      seenReader.add(r);
      readerRefs.push(r);
    }
    return `"${q}" (${r})`;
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

const REVIEW = 're-review: 2027-03-23';


const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED, by the video's narrator and taught as his: that there are tens of thousands of these tool servers; the star counts and monthly search figures he gives for each; that one browser server carries more than thirty tools; which servers are official and which are community projects. None of those figures was checked against the publishers. What is plain, and taught here as plain, is how the plug works: every connected server adds its tool descriptions to what the helper reads, so more servers cost more. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. A man made a video about computer helper add-ons. His numbers are his. We have not checked them. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. The video's star counts, search numbers and tool counts are the narrator's, not checked. That each add-on costs the helper extra reading is how these tools work. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Every star count, search figure and claim about which tools are official is the narrator's report, untested here. That every connected server adds its descriptions to every request is how the plug works. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The narrator's star counts, search figures and tool counts are reported and unchecked, as is his account of which servers are official; that each connected server adds its own descriptions to every request is simply how these tools are built. ${REVIEW}.`,
};

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with your children and ask them one open question: if a helper could reach everything in our house, what should it never be allowed to touch? Listen all the way to the end, then read Luke 14:28 together. Ask your own parents or grandparents how they decided whom to trust with a key to the house. Read Psalms 101:6 with a friend, and pray together for wisdom with the tools in your homes.`,
  child: `TALK ABOUT IT TOGETHER. Parents, read Luke 14:28 with your children at bedtime and ask them what it means to count the cost. Kids, ask your parents who has a key to your house and why. Read Psalms 101:6 with a friend, and pray together.`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your kids one question tonight: which apps on your phone can see your photos, and do they need to? Listen first, then read Luke 14:28 together. Kids, ask your parents how they decide which apps to trust. Read 1 Corinthians 6:12 with a friend and talk about it.`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your teenage children one honest question tonight: what have you connected to your accounts, and what can it reach? Listen to the end, then read Luke 14:28 together. Teens, ask your parents how they decide what access to give a new tool at work. Read Psalms 101:6 with a friend and talk about whom you trust.`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, tell your grandchildren how you decided who got a key to your house or your accounts, and read Luke 14:28 with them. Ask your own family what they have connected to their phones, and listen to the end. Read Psalms 101:6 with a friend and pray together for wisdom with new tools.`,
};

const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE WORD FIRST. Jesus asked a builder's question before any tower went up: {{kjv:Luke 14:28}} He said what happens when the cost is not counted: {{kjv:Luke 14:29}} {{kjv:Luke 14:30}} And Solomon put the field before the house: {{kjv:Proverbs 24:27}}`,
  `WHAT WAS SENT. A video, sent in through the app, counts down ten tool servers for an A.I. coding helper. The narrator calls a tool server a plug: one side goes into the helper, the other into a tool, and the helper can then reach that tool. He says there are tens of thousands of them, and most are not worth your time. His ten run from a database server to, at number one, a server that drives a real browser to test a website on its own.`,
  `NOT EVERY TOOL IS EXPEDIENT. The narrator's first rule is plain: do not install all of them. Every server adds its tool descriptions to what the helper reads on each request, so more servers mean slower and more expensive work. Start with three. Paul said the same of every lawful thing: {{kjv:1 Corinthians 6:12}} And the Preacher: {{kjv:Ecclesiastes 4:6}}`,
  `ONLY AS TRUSTWORTHY AS ITS PUBLISHER. His second rule is the deeper one: a server is only as trustworthy as whoever published it. Prefer the official version, check the publisher, and give it the least access that gets the job done. David kept the same rule for his house: {{kjv:Psalms 101:6}} {{kjv:Psalms 101:7}} Nehemiah chose the man he trusted with the city for this reason: {{kjv:Nehemiah 7:2|for he was a faithful man, and feared God above many}}`,
  `THE LEAST ACCESS. Twice the narrator warns about reach. A database server acts with your own developer permissions, so he says to scope it to one project and run it read-only until you have a reason not to. A code host's server should get a narrowly scoped token. The Word gives more trust to the one who has proved faithful with less: {{kjv:Matthew 25:21}} And: {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}} A steward is measured by faithfulness: {{kjv:1 Corinthians 4:2}} Begin small; widen only on proof.`,
  `KNOW THE STATE OF THY FLOCKS. A household that connects tools should know what each one can reach, the way a shepherd knows his sheep: {{kjv:Proverbs 27:23}} A house with no limits is a house with no walls: {{kjv:Proverbs 25:28}} Jesus sent His own out with a double instruction: {{kjv:Matthew 10:16}}`,
  `PROVE IT BEFORE YOU TRUST IT. The narrator's best tool, he says, tests a site itself and fixes a bug before you look. That is useful, and it is also exactly why every change it makes should be checked: {{kjv:Proverbs 14:15}} {{kjv:1 Thessalonians 5:21}}`,
  `A SOVEREIGN HOUSEHOLD. Run what you can on machines you own. Connect only what you need. Grant each tool the least access that does the job, and take it back when the job is done. That is diligence: {{kjv:Proverbs 22:29}} {{kjv:Proverbs 12:24}}`,
  `WHY HE ALLOWS IT. Why does Yahweh let tools multiply faster than anyone can weigh them, with real risk inside some of them? The Word does not call it new: {{kjv:Ecclesiastes 1:9}} Men plan their tools; He directs the steps: {{kjv:Proverbs 16:9}} And no house stands on its tools alone: {{kjv:Psalms 127:1}} The flood is a call to wisdom, not to fear.`,
  `WEIGHED BY THE WORD. The narrator is near His Ways in his two rules, install few and grant the least access that does the job, and in warning to scope permissions and tokens (Luke 14:28; Psalms 101:6; Matthew 25:21). That is excellent counsel. He is partly near in ranking tools mostly by popularity, stars and searches; the Word weighs a servant by faithfulness, not fame (1 Corinthians 4:2). Weeks 108 and 19 already taught the compromised tool server and the servant under authority; this week is about choosing and counting the cost before you connect.`,
  `THE CLOSE. Jesus, the Lamb of Yahweh, {{kjv:John 1:29}} counted the whole cost of His own building and finished it.`,
];

const CHILD = `${TITLE}.
FIRST, THE BIBLE. Jesus said {{kjv:Luke 14:28|For which of you, intending to build a tower, sitteth not down first, and counteth the cost}} That means think before you start.
WHAT HAPPENED. A man made a video about add-ons for computer helpers. An add-on is like a plug. It lets the helper reach other things, like a calendar or a website.
NOT TOO MANY. The man said do not add them all. Too many make the helper slow. The Bible says {{kjv:1 Corinthians 6:12|all things are not expedient}} That means not everything is good to use.
A LITTLE IS BETTER. The Bible says {{kjv:Ecclesiastes 4:6|Better is an handful with quietness}} A few good things are better than too many.
TRUST CAREFULLY. The man said only trust an add-on if you trust who made it. King David said {{kjv:Psalms 101:6|Mine eyes shall be upon the faithful of the land}} He picked faithful helpers.
NO LIARS IN THE HOUSE. David also said {{kjv:Psalms 101:7|He that worketh deceit shall not dwell within my house}} Deceit means tricking people.
ONLY WHAT IT NEEDS. Give each helper only what it needs. A babysitter gets the house key, not the bank card. Jesus said the servant who was {{kjv:Matthew 25:21|faithful over a few things}} was given more later.
KNOW YOUR SHEEP. A good shepherd knows his sheep. Small jobs done well matter: {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}} The Bible says {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}} Grown-ups should know what each helper can reach.
CHECK IT. The Bible says {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}} Prove means test.
WORK HARD. The Bible says {{kjv:Proverbs 22:29|Seest thou a man diligent in his business? he shall stand before kings}}
ASK FIRST. Before your family adds a new app or helper, ask a grown-up. Ask what it can see and what it can change. A good helper does only its job.
TAKE KEYS BACK. When a babysitter is done, the key comes back. When you stop using an app, take its key back too. That keeps your home safe.
YOU CAN SAY NO. If an app asks for more than it needs, you can say no. Being careful is wise, not rude.
WHY DOES YAHWEH LET SO MANY NEW THINGS COME? Yahweh is still in charge. New tools come and go. He wants us to be wise and not scared.
WEIGHED BY THE WORD. The man was right to say use only a few. He was right to say trust carefully. But a tool is not good just because many people like it.
JESUS. Jesus, the Lamb of Yahweh, finished everything He started. {{kjv:John 1:29}}
A PRAYER FOR TODAY. Yahweh, help my family be wise with every tool. Amen.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
START WITH THE WORD. {{kjv:Luke 14:28|For which of you, intending to build a tower, sitteth not down first, and counteth the cost}} Count the cost before you build anything, including your setup.
THE VIDEO. A narrator ranked ten tool servers, add-ons that let an A.I. coding helper reach outside tools: a database, a notes app, a 3D program, a browser and more. He calls each one a plug.
DON'T INSTALL THEM ALL. His first rule: start with three. Each server adds its descriptions to every request, so more servers mean slower and more expensive. {{kjv:1 Corinthians 6:12|All things are lawful unto me, but all things are not expedient}} Expedient means helpful.
TRUST THE MAKER. His second rule: a server is only as trustworthy as whoever published it. David said {{kjv:Psalms 101:6|Mine eyes shall be upon the faithful of the land}} and {{kjv:Psalms 101:7|He that worketh deceit shall not dwell within my house}}
LEAST ACCESS. Run a database server read-only on one project. Give a code server a narrow token. Jesus said the servant {{kjv:Matthew 25:21|faithful over a few things}} was later trusted with more. Trust grows with proof.
KNOW WHAT YOU CONNECTED. {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}} Know what each app and add-on can reach. {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}}
TEST IT. The top tool fixes bugs before you even look. Great, but check its work. {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}}
BE DILIGENT. {{kjv:Proverbs 22:29|Seest thou a man diligent in his business? he shall stand before kings}}
YOUR OWN PHONE. The same rules work for apps. Does the flashlight app need your contacts? Then it doesn't get them.
TAKE IT BACK. When you stop using an app or add-on, remove it. Old connections are like old keys left under the mat. You forget about them, but someone else might not.
POPULAR ISN'T PROOF. Lots of stars or downloads don't make something safe. The Word weighs a helper by faithfulness, not by how many people cheer for it.
ASK WHO MADE IT. Look up who published a tool before you trust it. An official version from a known maker is safer than a copy from someone you can't check.
WHY HE ALLOWS IT. Why does Yahweh let so many tools flood in, some risky? The Bible says {{kjv:Ecclesiastes 1:9|there is no new thing under the sun}} He still directs our steps. It's a call to wisdom.
WEIGHED BY THE WORD. The narrator is near His Ways in saying install few and give the least access. He's partly near in ranking tools by popularity, because the Word weighs by faithfulness, not fame.
JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}}, who finished what He began.
YOUR PART. Before you connect anything, ask what it can reach, who made it, and whether you really need it. Three questions, every time.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE STANDARD. {{kjv:Luke 14:28|For which of you, intending to build a tower, sitteth not down first, and counteth the cost}} The builder who skips the count leaves a half-built tower for everyone to mock.
THE VIDEO. A narrator counts down ten tool servers that plug an A.I. coding helper into outside tools: a database, a notes workspace, 3D modeling, pixel art, code search, browser developer tools, documentation, a design tool, a code host, and a browser driver that tests sites itself.
FEW, NOT ALL. Rule one: don't install them all. Each server's descriptions ride along on every request, so more servers mean slower and costlier work. {{kjv:1 Corinthians 6:12|All things are lawful unto me, but all things are not expedient}} {{kjv:Ecclesiastes 4:6|Better is an handful with quietness}}
THE PUBLISHER. Rule two: a server is only as trustworthy as whoever published it. {{kjv:Psalms 101:6|Mine eyes shall be upon the faithful of the land}} {{kjv:Psalms 101:7|He that worketh deceit shall not dwell within my house}}
LEAST ACCESS. Scope a database server to one project, read-only. Give a code host's server a narrow token. {{kjv:Matthew 25:21|faithful over a few things}} comes before ruler over many. {{kjv:1 Corinthians 4:2|it is required in stewards, that a man be found faithful}}
KNOW THE FLOCK. {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}} A house with no limits is {{kjv:Proverbs 25:28|like a city that is broken down, and without walls}} {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}}
PROVE IT. A tool that fixes bugs on its own still needs checking. {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}}
DILIGENCE. {{kjv:Proverbs 22:29|Seest thou a man diligent in his business? he shall stand before kings}}
YOUR ACCOUNTS. Look at what you've linked to your school or social accounts. Revoke what you don't use.
TAKE IT BACK. Access you granted and forgot is still access. Every few months, go through the apps and add-ons linked to your accounts and remove the ones you no longer use.
POPULAR IS NOT PROOF. The narrator ranked by stars and searches. Those measure attention, not faithfulness. A tool with a million fans can still reach farther than it should.
CHECK THE MAKER. Look up who published a tool before you connect it, and prefer the official version from a maker you can identify over a copy from someone you cannot.
WHY HE ALLOWS IT. Why does Yahweh let tools flood in faster than anyone can weigh them? {{kjv:Ecclesiastes 1:9|there is no new thing under the sun}} Men plan; He directs. It calls for wisdom, not fear.
WEIGHED BY THE WORD. The narrator is near His Ways in install-few and least-access. He's partly near in ranking by stars and searches, since the Word weighs a servant by faithfulness, not fame.
JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} who counted the full cost and finished it.
YOUR PART. Count the cost before every connection, and recount it every few months.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE WORD BEFORE THE TOOLS. {{kjv:Luke 14:28|For which of you, intending to build a tower, sitteth not down first, and counteth the cost}}; the builder who will not count leaves a foundation for others to mock.
WHAT WAS SENT. A narrator ranks ten tool servers, the plugs that let an A.I. coding helper reach outside tools, from a database and a notes workspace to a browser driver that tests websites on its own.
FEW, NOT ALL. His first rule is to install few, because every server's descriptions are read on every request. {{kjv:1 Corinthians 6:12|All things are lawful unto me, but all things are not expedient}}; {{kjv:Ecclesiastes 4:6|Better is an handful with quietness}}
THE PUBLISHER. His second rule is that a server is only as trustworthy as its publisher, as Nehemiah trusted a man {{kjv:Nehemiah 7:2|for he was a faithful man, and feared God above many}} {{kjv:Psalms 101:6|Mine eyes shall be upon the faithful of the land}}; {{kjv:Psalms 101:7|He that worketh deceit shall not dwell within my house}}
THE LEAST ACCESS. Scope each server narrowly and run it read-only until trust is earned; {{kjv:Matthew 25:21|faithful over a few things}} comes before rule over many, and {{kjv:1 Corinthians 4:2|it is required in stewards, that a man be found faithful}}
KNOW THE FLOCK. {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}}; a house with no limits is {{kjv:Proverbs 25:28|like a city that is broken down, and without walls}}; many of us kept a ring of keys and knew exactly which door each one opened.
PROVE IT. Even the tool that fixes its own bugs must be checked: {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}}
DILIGENCE. {{kjv:Proverbs 22:29|Seest thou a man diligent in his business? he shall stand before kings}}
FOR OUR GRANDCHILDREN. They will connect tools we never imagined; we can teach them to ask what each one can reach before they say yes, and to take back what they no longer need.
TAKING KEYS BACK. A wise householder collects keys when a job is done; a connected account deserves the same care, and old permissions left in place are like keys never returned.
POPULARITY AND FAITHFULNESS. The narrator ranked tools by stars and searches, but many of us learned long ago that a crowd's applause is no measure of a man's faithfulness, and the same is true of a tool.
KNOWING THE MAKER. Before you trust a tool, ask who made it and whether they can be found; an official version from a known maker is safer than a copy from a stranger.
WHY HE ALLOWS IT. Many of us have watched inventions arrive faster than wisdom about them; yet {{kjv:Ecclesiastes 1:9|there is no new thing under the sun}}, and the steps of every planner are directed by Him.
WEIGHED BY THE WORD. The narrator is near in his rules of few tools and least access, and partly near where popularity stands in for faithfulness.
THE CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} who counted the cost and finished His work.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent a countdown of ten tool servers for an A.I. coding helper through the app's lesson door.
THE WORD FIRST. {{kjv:Luke 14:28|For which of you, intending to build a tower, sitteth not down first, and counteth the cost}} {{kjv:Psalms 101:6|Mine eyes shall be upon the faithful of the land}}
THE BRIGHT LINE. Connect few, trust each tool only as far as its publisher, and grant the least access that does the job.
PLACEMENT. Sovereign A.I., week 143, because a house that connects tools must count their cost first.
CLOSE. Jesus, the Lamb of Yahweh, who finished what He began.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 143 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines by hand. One tool or app you have connected that you will take back. One you will narrow to the least access it needs. One question you will ask before you connect anything new. {{kjv:Luke 14:28|sitteth not down first, and counteth the cost}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Luke 14:28}} {{kjv:1 Corinthians 6:12}} {{kjv:Psalms 101:6}} {{kjv:Matthew 25:21}} {{kjv:Proverbs 27:23}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on the tools in your house.
First, read Luke 14:28-30. Write down one tool you connected without counting its cost.
Second, read Psalms 101:6-7 and Nehemiah 7:2. Write down how you will check who made a tool before you trust it.
Third, read Matthew 25:21 and Luke 16:10. Write one tool you will narrow to the least access it needs.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the count. Name the tools and apps connected to your main accounts.
Two: the cut. Name one you will remove.
Three: the narrowing. Name one you will limit to only what it needs.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Count the connections.
Remove the one you named, and narrow the other.
At the end of the week, answer three questions to the person who is asking. What did you count? What did you remove? What did you narrow?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `A video sent through the lesson door, answered from the Word. {{kjv:Luke 14:28|sitteth not down first, and counteth the cost}}`,
    `Not every lawful tool is expedient. {{kjv:1 Corinthians 6:12|all things are not expedient}}`,
    `A handful with quietness. {{kjv:Ecclesiastes 4:6|Better is an handful with quietness}}`,
    `The faithful in the house. {{kjv:Psalms 101:6|Mine eyes shall be upon the faithful of the land}}`,
    `Trust that grows with proof. {{kjv:Matthew 25:21|faithful over a few things}}`,
    `Know what each tool can reach. {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}}`,
    `Prove it before you trust it. {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}}`,
    `The diligent workman. {{kjv:Proverbs 22:29|Seest thou a man diligent in his business?}}`,
    `Weeks 108 and 19 named, not re-taught.`,
    `Jesus confessed as the Lamb of Yahweh, who finished what He began.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The house with too many keys',
      body: `This is an openly made-up story. A family moved into a new home and, to make life easy, gave a key to the dog walker, the cleaner, the neighbor, two cousins, a repairman and a friend from church. A year later the father counted eleven keys out in the world and could not remember who had half of them. One afternoon a vase went missing, and no one could say who had been inside. The family changed the locks that weekend. This time they gave out two keys, to the two people who needed them, and wrote down who held each one. The grandmother, watching, quoted a verse she said her own mother kept by the door: {{kjv:Psalms 101:6|Mine eyes shall be upon the faithful of the land}} The father laughed and said it would have saved him a vase.`,
      verse: 'Psalms 101:6',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The steward of the granary',
      body: `This is an openly made-up story. In a farming village in the hills, the elders needed someone to keep the keys of the common granary through a hard winter. A smooth-talking young man offered at once and promised to manage everything. An older widow who had kept her own small storehouse faithfully for years said nothing. The elders gave her one key first, to the smallest room, and watched. All winter not a measure went missing. In spring they gave her the keys to every room. When the young man complained, the eldest read him the words of the Master: {{kjv:Matthew 25:21}} The widow kept the granary for twenty years, and no family in the village went hungry.`,
      verse: 'Matthew 25:21',
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What does the builder do first, in Luke 14:28?',
        options: ['Sitteth down and counteth the cost', 'Starts digging', 'Asks for a loan'],
        answer: 0,
        explain: 'Count the cost before you connect. {{kjv:Luke 14:28}}',
      },
      {
        q: 'What happens to the builder who cannot finish, in Luke 14:29-30?',
        options: ['All that behold it begin to mock him', 'He is praised', 'Nothing'],
        answer: 0,
        explain: 'An unfinished tower is a warning. {{kjv:Luke 14:30}}',
      },
      {
        q: 'What did Paul say about all lawful things in 1 Corinthians 6:12?',
        options: ['All things are not expedient', 'All must be used', 'None are lawful'],
        answer: 0,
        explain: 'Install few. {{kjv:1 Corinthians 6:12}}',
      },
      {
        q: 'What does Ecclesiastes 4:6 call better?',
        options: ['An handful with quietness', 'Both hands full with travail', 'Nothing at all'],
        answer: 0,
        explain: 'A few good tools, quietly. {{kjv:Ecclesiastes 4:6}}',
      },
      {
        q: 'On whom were David’s eyes, in Psalms 101:6?',
        options: ['The faithful of the land', 'The famous', 'The rich'],
        answer: 0,
        explain: 'Trust a tool only as far as its maker. {{kjv:Psalms 101:6}}',
      },
      {
        q: 'Who shall not dwell in David’s house, in Psalms 101:7?',
        options: ['He that worketh deceit', 'The poor', 'Strangers'],
        answer: 0,
        explain: 'No deceiver gets a key. {{kjv:Psalms 101:7}}',
      },
      {
        q: 'What did the faithful servant receive in Matthew 25:21?',
        options: ['Rule over many things', 'Nothing more', 'A rebuke'],
        answer: 0,
        explain: 'Least access first; more on proof. {{kjv:Matthew 25:21}}',
      },
      {
        q: 'What does Proverbs 27:23 ask of a shepherd?',
        options: ['To know the state of his flocks', 'To count only the best sheep', 'To trust the flock to run itself'],
        answer: 0,
        explain: 'Know what each tool can reach. {{kjv:Proverbs 27:23}}',
      },
      {
        q: 'What does 1 Thessalonians 5:21 say to do?',
        options: ['Prove all things; hold fast that which is good', 'Believe all things', 'Ignore new things'],
        answer: 0,
        explain: 'Check what a tool does. {{kjv:1 Thessalonians 5:21}}',
      },
      {
        q: 'Why does Yahweh let tools multiply so fast?',
        options: ['There is no new thing under the sun, and He directs our steps', 'He has lost control', 'He wants us afraid'],
        answer: 0,
        explain: 'A call to wisdom, not fear. {{kjv:Ecclesiastes 1:9}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Luke 14:28-30 aloud before you say a word about tools. Then ask the room: what have you connected without counting the cost?
MINUTES 0 TO 10 - COUNT THE COST. Luke 14:28-30; Proverbs 24:27. Name weeks 108 and 19.
MINUTES 10 TO 20 - FEW, NOT ALL. 1 Corinthians 6:12; Ecclesiastes 4:6.
MINUTES 20 TO 30 - THE PUBLISHER. Psalms 101:6-7; Nehemiah 7:2.
MINUTES 30 TO 40 - THE LEAST ACCESS. Matthew 25:21; Luke 16:10; 1 Corinthians 4:2; Proverbs 27:23; Proverbs 25:28.
MINUTES 40 TO 50 - PROVE IT, AND WHY HE ALLOWS IT. Proverbs 14:15; 1 Thessalonians 5:21; Ecclesiastes 1:9; Proverbs 16:9; Psalms 127:1.
MINUTES 50 TO 60 - WEIGHED, AND THE CLOSE. Proverbs 22:29; 12:24; John 1:29.`,
    talkingPoints: [
      `Count the cost (Luke 14:28).`,
      `Not every lawful tool is expedient (1 Corinthians 6:12).`,
      `The faithful in the house (Psalms 101:6).`,
      `Faithful over a few (Matthew 25:21).`,
      `Know the flock (Proverbs 27:23).`,
      `The Lamb who finished (John 1:29).`,
    ],
    discussionPrompts: [
      `What have you connected to your accounts that you no longer use?`,
      `How do you decide whether to trust the maker of a tool?`,
      `What is the least access a helper in your house needs?`,
      `How can we pray for wisdom with the tools in our homes this week?`,
    ],
  },
  prayer: `Yahweh, You direct our steps while we plan our ways. Give us the wisdom to count the cost before we connect, to trust only the faithful, and to grant every tool no more than it needs. Keep our homes and our hearts, and make us faithful stewards of what You have given. In Jesus’ Name, Amen.`,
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
console.log(`sov${WEEK}: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov${WEEK}: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov${WEEK}: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : `sov${WEEK}: no four-band faults`);
  console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} anchor references`);
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error(`sov${WEEK}: refusing to write a lesson that fails the four-band ladder`);
}

const out = writeSovLessonFile({
  module: filled,
  added: ADDED,
  held: HELD,
  header: [
    `// sov${WEEK} - ${TITLE} (DR-2236).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    '// App lesson row b2b400ac-3376-49f4-96b5-552e8d84c87b, a countdown of ten tool servers for an A.I. coding helper; every figure reported, no tool, company, publisher or model named.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
