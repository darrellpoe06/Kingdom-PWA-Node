// =============================================================================
// sov133-fill - build Sovereign A.I. week 133 as its own file (DR-2076)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. Darrell sent a video link through the app's
// Research lesson door; app lesson row 87d303ea-6b84-413e-b3be-d8be8b9d87bc.
// An A.I.-tools creator who goes by Jake argues that well-ordered files and
// folders, with a short map file at the top, serve better than agent swarms;
// any model pointed at the folder can help while the human stays in charge.
//
// PLACEMENT. Technology work, so Sovereign A.I. by the train's tech rule.
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). The material was run through
// infra/nas-lesson-parity/fixes/verse_retrieval.py before any verse was chosen.
// Of its 24 candidates the lesson teaches Ecclesiastes 1:9, Ezra 5:17 and
// Ezekiel 42:13. The rest come from the Word's own usage on the old paths and
// order (Jeremiah 6:16; 1 Corinthians 14:40; Ecclesiastes 1:10), the chambers
// of a wise house (Proverbs 24:3-4), the record found and rewritten (Ezra
// 6:1-2; Jeremiah 36:32), the pattern before the work (Exodus 25:9, 25:40;
// 1 Chronicles 28:19; Exodus 39:43), fewer hands (Judges 7:2; Ecclesiastes
// 4:6), the steward who knows his work (Proverbs 27:23, 14:15, 16:9), and
// things new and old (Matthew 13:52; Exodus 31:3; Proverbs 2:6). 1 Kings 6:7
// was weighed and NOT used: week 131 already teaches it.
//
// ONE TEACHING, ONE LESSON (DR-0610). Named, not re-taught: weeks 129 (eight
// agents for every worker) and 130 (the goal before the tool). NEW HERE: the
// folder and the short map as the durable structure, and our own repository's
// Layer 0 measured against it.
//
// TRUST BUT VERIFY (DR-0190 / DR-0100 / DR-0076 section 8). REPORTED, the
// speaker's: the cohort revenue, the price of context layers, the claim that a
// learner folder replaces most course platforms, the repository's star count.
// DOCUMENTED: Unix directories in the early 1970s; Engelbart's 1962 paper.
// LIKELY, named as likely: the speaker is Jake Van Clief, coauthor of the ICM
// paper (arXiv:2603.16021) that CLAUDE.md cites as its Layer 0. MEASURED, ours:
// CLAUDE.md is about 460 lines and routes to docs/CONTEXT.md. re-review: 2027-03-19.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 133;
const ADDED = '2026-12-19';
const HELD = [];
const ID = 'sov133-ask-for-the-old-paths';
const TITLE = 'Ask for the old paths - a few files and folders instead of a thousand agents, and the map a human can read';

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

// -----------------------------------------------------------------------------
// What is reported, what is measured, and the re-review date
// -----------------------------------------------------------------------------
// What is reported, what is measured, and the re-review date
// -----------------------------------------------------------------------------
const REVIEW = 're-review: 2027-03-19';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED, by the speaker alone: that one coaching cohort earned about three quarters of a million dollars in three months, that a context layer like his sells for thousands of dollars, that his folder of learners replaces most course platforms, and the star count of his folder-structure repository. These are his reports, and we teach them as his. DOCUMENTED: the Unix file system of the early 1970s grouped programs and files into directories, and Douglas Engelbart wrote his paper on augmenting human intellect in 1962 and is credited with the computer mouse. LIKELY, named as likely: the speaker, who goes by Jake and shows a repository called ICM, appears to be Jake Van Clief, coauthor of the 2026 paper on Interpretable Context Methodology; the video does not say so in full. MEASURED in our own house: this repository’s first file names that same methodology as its Layer 0 and keeps a separate routing file, and that first file is long, about 460 lines. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. A man named Jake made a video about computers. He said a few neat folders help more than lots of computer helpers. He said one class he ran made a lot of money, and we report that as his own story. Our own app keeps its first instructions in one file and a map in another. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Reported by the speaker: one of his coaching groups made a lot of money, folder setups like his sell for a lot, and his folder of students does most of what school software does. Those are his claims, and we teach them as his. Known history: computers have used folders, called directories, since the early 1970s. In our own app, the first file the A.I. reads points to a separate map file, the same idea he teaches. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. The speaker’s report: one cohort made about $753,000 in three months, context layers like his sell for thousands, and his learner folder replaces most course platforms. His claims, taught as his. Documented: Unix organized files into directories in the early 1970s, and Douglas Engelbart wrote about augmenting human intellect in 1962. Likely, not certain: the speaker is Jake Van Clief, coauthor of the paper our repo cites as its Layer 0. Measured here: our first file is about 460 lines, longer than his rule. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The speaker reports that a coaching cohort earned about three quarters of a million dollars in three months and that context layers like his command high fees; these are his reports, presented as his. The history he cites is documented: the Unix directory structure of the early 1970s, and Douglas Engelbart’s 1962 paper on augmenting human intellect. The speaker appears to be Jake Van Clief, coauthor of the methodology our own repository names as its first layer, though the video does not state it in full. Our first file is about 460 lines, longer than his counsel. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH = 'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - where do we keep the things that matter most in our home, and how would someone new find them - and listen all the way to the end before you add a word; have them retell it in their own words, then teach them one verse, 1 Corinthians 14:40. Children, ask your mother, your father or a grandparent how they kept their important papers before computers; hear the whole story before you reply, then retell it back to them in your own words. Then ask a friend this: what is one thing we could organize together this week. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - where should each toy go - and listen all the way to the end before you talk; have them say it back in their own words, then teach them one verse, 1 Corinthians 14:40. Children, ask your mom or your dad or your grandma how they keep their important papers safe. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: how can we keep our room neat together. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if a stranger opened your school folder, could they find your homework - and listen all the way to the end; have them retell the answer in their own words, then teach them one verse, Proverbs 24:4. Children, ask your mom, your dad or a grandparent how they kept records before phones; hear the whole of it before you answer, then retell it in your own words. Then ask a friend this: what is one thing in our lives that needs a better system. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your son or daughter one open question today - if your phone died tomorrow, what would you lose, and where else is it kept - and listen to the end before you answer; have them retell it, then teach one verse, Jeremiah 6:16. Teens, ask your mom, your dad or a grandparent how they organized their work before computers, and what still works; hear all of it and retell it back in your own words. Then ask a friend this: what tool are we using that we don’t really need. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents and parents, sit with a child or grandchild this week and ask one open question - how would someone find our family’s important records if we were not here - and listen to the end before you counsel; ask them to retell your answer, then teach them one verse, Ezra 6:1. Children and grandchildren, ask your parents or grandparents how they kept the family’s papers in order; hear all of it and retell it in your own words. Then ask a friend of your own age this: what old way of keeping things still works best. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
};

// -----------------------------------------------------------------------------
// The adult lesson
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE WORD FIRST. Yahweh told Israel where to look when the way seemed new: {{kjv:Jeremiah 6:16}} And Paul gave a rule for any gathering of people or work: {{kjv:1 Corinthians 14:40}}`,
  `WHAT WAS SENT. An A.I.-tools creator who goes by Jake argues that the durable way to work with A.I. is not a swarm of agents but well-organized files and folders. He shows a brand folder for a friend’s company: logos, pictures and templates sorted into labeled folders, with a short top file pointing to a map. Any model pointed at that folder, he says, becomes a helper for that brand. He says the model should find its way through the instructions rather than having instructions pushed at it, compares this to the directories of 1970s computers, and runs a coaching program for over a hundred learners from one folder. He says he can swap among many A.I. tools, but not among folder structures, and that a person can read the same folder and know where everything is. His money figures are his. Weeks 129 and 130 are named, not re-taught: the eight agents for every worker, and the goal before the tool.`,
  `NOTHING NEW UNDER THE SUN. His comparison to old computers has a deeper root: {{kjv:Ecclesiastes 1:9}} {{kjv:Ecclesiastes 1:10}} Organizing knowledge into named places is very old wisdom.`,
  `ROOMS FOR EVERY PURPOSE. The temple Ezekiel saw had chambers set apart for their own uses: {{kjv:Ezekiel 42:13}} Solomon described a wise house the same way: {{kjv:Proverbs 24:3}} {{kjv:Proverbs 24:4}}`,
  `THE RECORD THAT COULD BE FOUND. When the rebuilding of the temple was challenged, the elders asked for a search: {{kjv:Ezra 5:17}} And it worked: {{kjv:Ezra 6:1}} {{kjv:Ezra 6:2}} A record kept in a known place settled the matter. When a king burned Jeremiah’s scroll, it was written again: {{kjv:Jeremiah 36:32}}`,
  `THE PATTERN BEFORE THE WORK. He says to decide the structure of your work before you do it. The tabernacle was built that way: {{kjv:Exodus 25:9}} {{kjv:Exodus 25:40}} David handed Solomon the temple plan in writing: {{kjv:1 Chronicles 28:19}} And at the end, the work was checked against it: {{kjv:Exodus 39:43}}`,
  `FEWER, NOT MORE. He says more agents do not mean better results. The Word knows that numbers can hide the real source of strength: {{kjv:Judges 7:2}} {{kjv:Ecclesiastes 4:6}}`,
  `THE HUMAN STAYS IN CHARGE. He says he stays in control, and that a person who can read the folder asks better questions. The Word puts the human in charge of knowing his own work: {{kjv:Proverbs 27:23}} {{kjv:Proverbs 14:15}} {{kjv:Proverbs 16:9}}`,
  `NEW AND OLD TOGETHER. Jesus described a good teacher as one who {{kjv:Matthew 13:52|bringeth forth out of his treasure things new and old}} New A.I. tools and old folder habits work together. And all skill is a gift: {{kjv:Exodus 31:3}} {{kjv:Proverbs 2:6}}`,
  `OUR OWN HOUSE. This repository’s first file names the same methodology as its Layer 0 and points to a separate routing file, so the A.I. reads the right context at the right time. That first file is long, about 460 lines; the speaker would say it should be much shorter. It already moved its index out to the router for that reason, and slimming it further is honest work for another day.`,
  `CLOSE. However well we order our work, the Author of all order is Yahweh. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}}`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
A NEAT ROOM. Think about your room. When each toy has its own bin, you can find it fast. When toys are all mixed up, it is hard to find anything.
COMPUTERS NEED BINS TOO. A man named Jake makes videos about computers. He says computers work best when their files are kept in neat folders, like toy bins with labels.
A MAP. Jake puts one short note at the top. It tells the computer where each folder is. It is like a map of your room.
THE BIBLE LIKES ORDER. The Bible says {{kjv:1 Corinthians 14:40|Let all things be done decently and in order}} That means do things neatly and carefully.
OLD WAYS. Jake says this idea is old. People used folders on computers a long time ago. The Bible says {{kjv:Jeremiah 6:16|ask for the old paths, where is the good way}} Sometimes the old way is the good way.
A HOUSE WITH ROOMS. The Bible says a wise house has rooms full of good things. {{kjv:Proverbs 24:4|by knowledge shall the chambers be filled with all precious and pleasant riches}} Chambers means rooms.
A LOST PAPER FOUND. Long ago, a king looked for an old paper. His helpers searched where the papers were kept. {{kjv:Ezra 6:1|search was made in the house of the rolls}} They found it! Keeping things in the right place helps.
A PLAN FIRST. Moses built a special tent for Yahweh. He followed a plan. {{kjv:Exodus 25:40|look that thou make them after their pattern}}
NOT TOO MANY. Jake says you don’t need lots and lots of computer helpers. One good one is enough.
PEOPLE IN CHARGE. Jake says people should stay in charge, not computers. The Bible says to know what you have. {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}}
JESUS. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}}
A PRAYER FOR TODAY. Yahweh, thank You for making everything in order. Help me keep my things neat. Help me learn well. Amen.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
START WITH THE WORD. The Bible says {{kjv:1 Corinthians 14:40|Let all things be done decently and in order}} It also says {{kjv:Jeremiah 6:16|ask for the old paths, where is the good way, and walk therein}}
THE VIDEO. A man named Jake makes videos about A.I. He says you don’t need lots of A.I. helpers working together. Instead, keep your work in neat, labeled folders, with one short file that tells the A.I. where everything is. Then any A.I. can help.
NOTHING NEW. Jake says computers have used folders for over fifty years. The Bible says {{kjv:Ecclesiastes 1:9|there is no new thing under the sun}}
ROOMS FOR EVERYTHING. A wise house has rooms for everything. {{kjv:Proverbs 24:4|by knowledge shall the chambers be filled with all precious and pleasant riches}}
FINDING THE RECORD. When the Jews were rebuilding the temple, some leaders said they had no permission. The king ordered a search. {{kjv:Ezra 6:1|search was made in the house of the rolls}} They found the old order, and the work went on. Keeping records in the right place matters. If your important things are scattered everywhere, nobody can help you find them when it counts, not even your parents or your teachers.
A PLAN FIRST. Jake says to plan the structure of your work before you start. When Moses built the tabernacle, Yahweh told him {{kjv:Exodus 25:40|look that thou make them after their pattern}}
MORE ISN’T ALWAYS BETTER. Jake says more A.I. helpers don’t always mean better work. Gideon’s army was too big, so Yahweh made it smaller to show who really won.
STAY IN CHARGE. Jake says he stays in control of what the A.I. does. The Bible says {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}} Know your own work.
NEW AND OLD. Jesus said a good teacher brings out {{kjv:Matthew 13:52|things new and old}}
OUR APP. Our app has a first file that the A.I. reads, and it points to a map file. That’s the same idea Jake teaches.
JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}} and the Eternal Son. {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} He holds all things together. {{kjv:Colossians 1:17}}
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE WORD FIRST. {{kjv:Jeremiah 6:16|ask for the old paths, where is the good way, and walk therein}} {{kjv:1 Corinthians 14:40|Let all things be done decently and in order}}
THE ARGUMENT. Jake, an A.I.-tools creator, says agent swarms are mostly someone else’s software solving someone else’s problem. His alternative: organize your work into clear folders, put a short map file at the top, and point any model at it. The model navigates your instructions instead of you pushing prompts at it.
OLD IDEA, NEW TOOL. He says it’s the same idea as 1970s computer directories, except the instructions are now plain language. {{kjv:Ecclesiastes 1:9|there is no new thing under the sun}}
CHAMBERS. {{kjv:Proverbs 24:4|by knowledge shall the chambers be filled with all precious and pleasant riches}} Ezekiel’s temple had separate rooms set apart for separate uses. Good structure is old wisdom.
THE ARCHIVE SAVES THE PROJECT. When enemies challenged the temple rebuild, the king had {{kjv:Ezra 6:1|search was made in the house of the rolls}} and the original decree turned up. And when a king burned Jeremiah’s scroll, it was rewritten from scratch. Keep your work where it can be found, and in more than one place. A single copy on a single phone is one dropped phone away from gone, and the cloud company can lock you out too.
PATTERN FIRST. {{kjv:Exodus 25:40|look that thou make them after their pattern}} He says to decide the structure before the work, which is how the tabernacle was built.
FEWER AGENTS. Gideon’s army was cut down so nobody could brag about numbers. More agents don’t equal better outcomes, he says, especially for design and strategy.
YOU STAY THE OPERATOR. {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}} If you can read your own folder, you can ask better questions and catch bad answers.
NEW AND OLD. {{kjv:Matthew 13:52|bringeth forth out of his treasure things new and old}}
OUR REPO. Our first file names the same method as its Layer 0 and routes to a separate map. It’s also long, which Jake would flag.
JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}}
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE WORD BEFORE THE WORK. {{kjv:Jeremiah 6:16|ask for the old paths, where is the good way, and walk therein}} The apostle’s rule for every gathering applies to every workshop: {{kjv:1 Corinthians 14:40|Let all things be done decently and in order}}
THE ARGUMENT. An A.I.-tools creator argues that the lasting way to work with artificial intelligence is not an elaborate system of cooperating programs but well-ordered files and folders, with a brief guide at the top that tells any assistant where everything is kept. He likens it to the directories of the computers of the 1970s and says the assistant should find its own way through the instructions.
THE OLD PATH. Those of us who kept ledgers, card files and filing cabinets will recognize the principle. {{kjv:Ecclesiastes 1:9|there is no new thing under the sun}}
THE CHAMBERS OF A WISE HOUSE. {{kjv:Proverbs 24:4|by knowledge shall the chambers be filled with all precious and pleasant riches}} Ezekiel’s temple had chambers set apart, each for its own use.
THE ARCHIVE. When the rebuilding of the temple was challenged, Darius commanded, and {{kjv:Ezra 6:1|search was made in the house of the rolls}}, where the original decree of Cyrus was found. When Jehoiakim burned Jeremiah’s scroll, the words were written again on another roll. A record kept in a known place, and in more than one, outlasts its enemies.
THE PATTERN. {{kjv:Exodus 25:40|look that thou make them after their pattern}} David gave Solomon the plan of the temple in writing, and Moses inspected the finished tabernacle against what had been commanded.
FEWER HANDS. Gideon’s army was reduced so that Israel would not boast of its numbers; the creator likewise doubts that more automated helpers mean better work.
THE STEWARD’S KNOWLEDGE. {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}} A person who understands the arrangement of his own work can judge what any assistant tells him.
THINGS NEW AND OLD. Our Savior described the instructed scribe as one who {{kjv:Matthew 13:52|bringeth forth out of his treasure things new and old}}
OUR OWN PRACTICE. Our repository’s first file names the same methodology and points to a separate router, though it remains longer than the creator would advise.
THE CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}}
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent an A.I. video through the app’s lesson door: a creator argues that clear files and folders, with a short map file at the top, serve better than a swarm of agents, and that any model pointed at the folder can help while the human stays in charge.
THE WORD FIRST. {{kjv:Jeremiah 6:16|ask for the old paths, where is the good way}} {{kjv:1 Corinthians 14:40|Let all things be done decently and in order}}
THE BRIGHT LINE. Set the pattern before the work; keep every record where it can be found; prefer one good helper to a crowd; and keep the human able to read and judge the whole.
PLACEMENT. Sovereign A.I., week 133, because a house that owns its tools must own the order of its own work.
CLOSE. Jesus, the Lamb of Yahweh and the Eternal Son, is the Author of all order.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 133 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One place in your work or home that has no clear order. One short map you could write for it. One record you keep in only one place. {{kjv:1 Corinthians 14:40|Let all things be done decently and in order}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Jeremiah 6:16}} {{kjv:1 Corinthians 14:40}} {{kjv:Ezra 6:1}} {{kjv:Exodus 25:40}} {{kjv:Proverbs 27:23}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own work.
First, read Ezra 5:6 through 6:12. Write down how a lost record saved a whole project.
Second, read Exodus 25:1-9 and 39:32-43. Write one sentence on the pattern before the work and the check after it.
Third, read Jeremiah 36. Write down what happened to the words after the scroll was burned.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the map. Name one folder, drawer or account that needs a short guide at the top.
Two: the copy. Name one record you keep in only one place, and where a second copy will go.
Three: the helper. Name the one tool you will keep, and one you will stop using.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Write the short map for the place you named.
Make the second copy of the record you named.
At the end of the week, answer three questions to the person who is asking. What did you organize? What did you copy? What did you stop using?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `An A.I. video sent through the lesson door, answered from the Word. {{kjv:Jeremiah 6:16|ask for the old paths}}`,
    `Order in every work. {{kjv:1 Corinthians 14:40|Let all things be done decently and in order}}`,
    `No new thing under the sun. {{kjv:Ecclesiastes 1:9|there is no new thing under the sun}}`,
    `The chambers of a wise house. {{kjv:Proverbs 24:4|by knowledge shall the chambers be filled}}`,
    `The record found in the house of the rolls. {{kjv:Ezra 6:1|search was made in the house of the rolls}}`,
    `The pattern before the work. {{kjv:Exodus 25:40|look that thou make them after their pattern}}`,
    `The steward who knows his own work. {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}}`,
    `Things new and old. {{kjv:Matthew 13:52|things new and old}}`,
    `Weeks 129 and 130 named, not re-taught.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, by whom all things consist.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'Grandma’s recipe box',
      body: `This is an openly made-up story. When the family church asked twelve-year-old Imani to help run the bake sale, she found three phones full of messages, two spreadsheets and a stack of sticky notes. Nobody knew who was bringing what. Her grandmother laughed and brought out her old recipe box, with a tab for every kind of dish and a card on top listing who had borrowed what. Imani made a shared folder the same way: one sub-folder for each kind of baked good, one for volunteers, one for money, and a short note at the top that explained where everything was. When her cousin wanted to use an A.I. helper to send reminders, the helper read the note and found everything at once. The bake sale raised twice as much as the year before. At the next meeting, the pastor asked Imani how she did it. She held up the recipe box. On the inside of its lid, her grandmother had written a verse: let all things be done decently and in order. (1 Corinthians 14:40)`,
      verse: '1 Corinthians 14:40',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The clerk of the lost deeds',
      body: `This is an openly made-up story, told with respect for the land clerks of rural Haiti, where families have often had to prove their land with old papers. After a flood destroyed the town hall, families in a mountain village were told their land claims could not be proven. A man from the city arrived with a new computer system and promised to fix everything, if the families paid him. An old clerk named Monsieur Toussaint said nothing at first. For forty years he had copied every deed by hand into notebooks and kept a second set in a church on higher ground. He walked up the mountain with two young men, opened the church cabinet, and brought down the notebooks, each one labeled by family and year, with a page at the front listing where every family could be found. The judge accepted them. The man with the new system left. The young men asked Monsieur Toussaint why he had bothered with two copies all those years. He showed them the verse he had written at the front of the first notebook: search was made in the house of the rolls. (Ezra 6:1)`,
      verse: 'Ezra 6:1',
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What does Jeremiah 6:16 tell us to ask for?',
        options: ['The newest tools', 'The old paths, where is the good way', 'Nothing'],
        answer: 1,
        explain: 'Old wisdom often works best. {{kjv:Jeremiah 6:16|ask for the old paths}}',
      },
      {
        q: 'How should all things be done, according to 1 Corinthians 14:40?',
        options: ['Quickly', 'Decently and in order', 'By many hands'],
        answer: 1,
        explain: 'Order serves every work. {{kjv:1 Corinthians 14:40}}',
      },
      {
        q: 'What does Ecclesiastes 1:9 say about new things?',
        options: ['Everything is new', 'There is no new thing under the sun', 'Nothing matters'],
        answer: 1,
        explain: 'Folders are an old idea in a new tool. {{kjv:Ecclesiastes 1:9}}',
      },
      {
        q: 'How are the chambers filled, according to Proverbs 24:4?',
        options: ['By knowledge', 'By chance', 'By force'],
        answer: 0,
        explain: 'A wise house has ordered rooms. {{kjv:Proverbs 24:4}}',
      },
      {
        q: 'Where was the search made in Ezra 6:1?',
        options: ['In the house of the rolls', 'In the market', 'In the field'],
        answer: 0,
        explain: 'A record kept in a known place settled the matter. {{kjv:Ezra 6:1}}',
      },
      {
        q: 'What did Jeremiah do after the king burned his scroll?',
        options: ['Gave up', 'Took another roll and had the words written again', 'Hid'],
        answer: 1,
        explain: 'Keep the record in more than one place. {{kjv:Jeremiah 36:32}}',
      },
      {
        q: 'How was Moses told to make the tabernacle things, in Exodus 25:40?',
        options: ['However he liked', 'After their pattern, which was shewed thee in the mount', 'Quickly'],
        answer: 1,
        explain: 'The pattern before the work. {{kjv:Exodus 25:40}}',
      },
      {
        q: 'Why did Yahweh reduce Gideon’s army, in Judges 7:2?',
        options: ['There was no food', 'Lest Israel vaunt themselves', 'The enemy was small'],
        answer: 1,
        explain: 'More is not always better. {{kjv:Judges 7:2}}',
      },
      {
        q: 'What does Proverbs 27:23 tell the steward to do?',
        options: ['Know the state of thy flocks', 'Hire more shepherds', 'Ignore the herds'],
        answer: 0,
        explain: 'Keep the human able to judge the work. {{kjv:Proverbs 27:23}}',
      },
      {
        q: 'What does the instructed scribe bring out, in Matthew 13:52?',
        options: ['Only new things', 'Things new and old', 'Only old things'],
        answer: 1,
        explain: 'New tools and old habits together. {{kjv:Matthew 13:52}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Jeremiah 6:16 and 1 Corinthians 14:40 aloud before you say a word about A.I. Then ask the room: where does your work live, and could someone else find it?
MINUTES 0 TO 10 - THE OLD PATHS AND ORDER. Jeremiah 6:16; 1 Corinthians 14:40. Name weeks 129 and 130.
MINUTES 10 TO 20 - THE ARGUMENT. Folders and a short map instead of a swarm of agents, as the speaker sees it.
MINUTES 20 TO 30 - NOTHING NEW, AND THE CHAMBERS. Ecclesiastes 1:9-10; Ezekiel 42:13; Proverbs 24:3-4.
MINUTES 30 TO 40 - THE RECORD AND THE PATTERN. Ezra 5:17; 6:1-2; Jeremiah 36:32; Exodus 25:9, 25:40; 1 Chronicles 28:19; Exodus 39:43.
MINUTES 40 TO 50 - FEWER HANDS, THE HUMAN IN CHARGE. Judges 7:2; Ecclesiastes 4:6; Proverbs 27:23; 14:15; 16:9.
MINUTES 50 TO 60 - NEW AND OLD, AND THE CLOSE. Matthew 13:52; Exodus 31:3; Proverbs 2:6; John 1:29, John 3:16, Hebrews 1:8, Colossians 1:17.`,
    talkingPoints: [
      `Ask for the old paths (Jeremiah 6:16).`,
      `Decently and in order (1 Corinthians 14:40).`,
      `No new thing under the sun (Ecclesiastes 1:9).`,
      `Search was made in the house of the rolls (Ezra 6:1).`,
      `After their pattern (Exodus 25:40).`,
      `Too many for me (Judges 7:2).`,
      `Know the state of thy flocks (Proverbs 27:23).`,
      `Things new and old (Matthew 13:52).`,
    ],
    discussionPrompts: [
      `Where in your work is there no clear order?`,
      `What record do you keep in only one place?`,
      `Which tool could you stop using without losing anything?`,
      `Could a new person find their way through your work?`,
      `How do you stay able to judge what a helper, human or machine, tells you?`,
    ],
  },
  prayer: `Yahweh, You framed the worlds in order and gave every star its place. Teach us to order our work as wise builders, to keep our records where they can be found, to prefer one faithful helper to a crowd, and to stay able to judge what we are told. Give us wisdom, understanding and knowledge in all manner of workmanship. Thank You for Jesus, the Lamb of Yahweh, by whom all things consist. In Jesus’ Name, Amen.`,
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
    `// sov${WEEK} - ${TITLE} (DR-2076).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    "// App lesson row 87d303ea-6b84-413e-b3be-d8be8b9d87bc, an A.I. creator on folders over agents; the speaker's claims reported.",
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
