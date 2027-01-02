// =============================================================================
// sov148-fill - build Sovereign A.I. week 148 as its own file (DR-2676)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. Darrell sent a short video through the app's Research
// lesson door; app lesson row 7180df5f-aaf5-4aa1-bdf4-a0b81c6bb51c. A speaker (no
// pronouns stated: they/them) says a coding agent pays to reread the same files
// every session, and describes a free tool that keeps a map of the code base; the
// makers' test figures and the speaker's own saving are reported. The closing
// offer to send a prompt for a comment is left out.
//
// PLACEMENT. Technology work, so Sovereign A.I., week 148, its own file (DR-1830).
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). The material was run through
// infra/nas-lesson-parity/fixes/verse_retrieval.py before any verse was chosen. Of
// its candidates the lesson teaches Isaiah 30:8 and Deuteronomy 4:9, beside the
// intake's (Proverbs 24:3-4; Habakkuk 2:2; Ecclesiastes 10:10; Proverbs 27:23; Luke
// 14:28; Proverbs 14:15; Isaiah 28:10; Deuteronomy 6:6, 6:9; Proverbs 21:20; 1
// Thessalonians 5:21). The rest come from the Word's own usage: Matthew 13:52;
// Luke 16:10; Proverbs 10:14; Matthew 6:33; John 1:29.
//
// CARE (DR-0076, DR-0100). Every figure is the makers' or the speaker's report, not
// proven here; the one sum is our own example and is shown. No tool, team or
// company is named in a reader place. This app was itself built with help from a
// coding agent and keeps its own written map; every band says so.
//
// ONE TEACHING, ONE LESSON (DR-0610). Named, not re-taught: weeks 147, 124, 134
// and 137. NEW HERE: keep what the helper learns in a written map, and weigh a
// promised saving on your own bill.
//
// re-review: 2027-04-02.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 148;
const ADDED = '2027-01-02';
const HELD = [];
const ID = 'sov148-through-wisdom-is-an-house-builded';
const TITLE = 'Through wisdom is an house builded - a map of the code written down once, so the helper does not pay to learn it again';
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

const REVIEW = 're-review: 2027-04-02';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED, not proven: the 162 projects, the 60 percent and the 30 percent are the tool makers' own figures as the speaker repeats them, and the speaker's own 30 percent saving is their report; we have not tested any of it. No tool, team or company is named here. The sum in this lesson is our own example, and it is shown. The video ended with an offer to send a setup prompt to anyone who comments a word; that offer is left out. This app was itself built with help from a coding agent, and it keeps its own written map, so we have tried to keep an even scale. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. The numbers in the video come from the people who made the tool, and we have not checked them. The adding is ours, and we showed it. This app was built with help from a computer helper too, so we tried to be fair. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. The test numbers are the tool makers' own, repeated by the speaker, and the speaker's savings are their report; it is not checked here, and no tool is named. The example sum is ours. This app was built with help from a coding agent, so we tried to keep an even scale. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. The 162 projects and the 60 and 30 percent figures are the makers' numbers, and the speaker's own saving is their report; we have not tested them, and no tool or company is named. The sum is our example. This app was built with help from a coding agent and keeps its own map, so it aims for an even scale. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The makers' figures and the speaker's own saving are reported, not proven, and no tool, team or company is named. The example sum is ours and shown. The closing offer to send a setup prompt for a comment is left out. This app was built with help from a coding agent and keeps its own written map, and it has tried to keep an even scale. ${REVIEW}.`,
};

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, ask your children what they write down so they do not have to learn it twice, and read Proverbs 24:3-4 together. Ask your parents or grandparents how they kept the family's important papers where anyone could find them. Read Habakkuk 2:2 with a friend and talk about writing a plan so plainly that someone else could run with it.`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your children where they keep their most important things, and read Proverbs 24:3 together. Ask your parents how they remember where everything is. Read Habakkuk 2:2 with a friend and talk about writing things down.`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your kids what notes would help them most if they had to start over, and read Proverbs 24:3-4 together. Ask your parents how they keep track of things at work. Read Proverbs 14:15 with a friend and talk about checking a claim before you believe it.`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your children what they would put on a map of their own school work, and read Proverbs 24:3-4 together. Ask your parents or grandparents how they passed what they knew to the next person in a job. Read Ecclesiastes 10:10 with a friend and talk about sharpening a tool before pushing harder.`,
  senior: `TALK ABOUT IT TOGETHER. Parents and grandparents, ask your children and grandchildren what they wish someone had written down for them, and read Proverbs 24:3-4 together. Ask your parents, if they are living, or an older friend how they kept the household's records. Read Habakkuk 2:2 with a friend and talk about writing down what you know for those who come after.`,
};

const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE ISSUE. A coding helper forgets everything when a session ends, so it pays to read the same files again every time. A tool that keeps a map promises to save that cost. How does a builder keep what it learns, and weigh the promise?`,
  `WHAT DOES KING JESUS SAY? Jesus said the one who builds counts first: {{kjv:Luke 14:28}} He said a trained steward keeps a storehouse of what he knows: {{kjv:Matthew 13:52}} And He said faithfulness in small things shows faithfulness in great: {{kjv:Luke 16:10}}`,
  `WHAT WAS REPORTED. A speaker in a short video says you are paying your coding agent, an AI program that reads and writes code for you, to read the same files over and over. Every new session, one sitting of work from start to finish, starts from zero: the agent searches the code base, all the files that make up a program, checks dozens of files, and forgets it all when the session ends. The speaker describes a free tool that builds an index, a map that tells where everything is, like the index in the back of a book, of the whole code base once, and updates the map each time the code changes, so the agent finds things faster and with fewer tokens, the small pieces of text an AI reads and is billed by. The speaker says the tool's makers tested it on 162 projects and found it 60 percent faster and 30 percent cheaper on average, and adds that those are the makers' numbers. The speaker says their own team saw a 30 percent saving on every prompt, the instruction typed to the agent.`,
  `THE NUMBERS, WEIGHED. A claim of savings is a claim to test. As our own example: if a month of sessions cost 50 dollars, 30 percent less would be 35 dollars, a saving of 15 dollars a month, or 180 dollars a year. Only your own bill can show it. {{kjv:Proverbs 14:15}} {{kjv:1 Thessalonians 5:21}}`,
  `A HOUSE BUILT BY WISDOM. The Word describes a house the way the speaker describes a map: {{kjv:Proverbs 24:3}} {{kjv:Proverbs 24:4}} Knowledge thrown away each day has to be bought again. {{kjv:Proverbs 18:15}} {{kjv:Proverbs 21:20}} {{kjv:Proverbs 10:14}}`,
  `WRITE IT DOWN. Yahweh told His prophet to write so that the reader could run: {{kjv:Habakkuk 2:2}} He told Isaiah to write for the time to come: {{kjv:Isaiah 30:8}} And Moses told Israel to keep His words before their eyes, in their homes and on their gates: {{kjv:Deuteronomy 6:6}} {{kjv:Deuteronomy 6:9}} A map of a code base is a humble cousin of that wisdom. This very app keeps such a map, a short file of binding rules and a router that every working session reads before it begins.`,
  `LINE UPON LINE. {{kjv:Isaiah 28:10}} A map is kept current a little at a time; a stale one becomes a false guide.`,
  `WHET THE EDGE. {{kjv:Ecclesiastes 10:10}} Searching harder every session is more strength; a map is the sharpened edge.`,
  `FOUR QUESTIONS BEFORE YOU ADD ANY SUCH TOOL. What does it read? Where is the map kept, on your own machine or someone else's? Who can see it? What does it cost to keep current, in time, computer and care? {{kjv:Proverbs 27:23}} Counting these is part of counting the cost.`,
  `NAMED, NOT RE-TAUGHT. Taught already: the monthly bill for AI tools (week 147), small matters to the small model (week 124), write the vision and make it plain (week 134), and if the iron be blunt (week 137). New here: keep what the helper learns in a written map, so you do not pay to learn it again, and weigh the promised saving on your own bill.`,
  `WHY HE ALLOWS IT. Why does Yahweh allow our tools, and our minds, to forget so easily? Forgetting humbles us and sends us back to what is written. He told Israel {{kjv:Deuteronomy 4:9|lest thou forget the things which thine eyes have seen}} and He gave them a Book so they would not have to rely on memory alone.`,
  `WEIGHED BY THE WORD. The speaker is near His Ways in saying plainly that the 60 and 30 percent are the makers' numbers, not their own (Proverbs 14:15), and in valuing knowledge kept in order (Proverbs 24:3-4). The closing call to comment a word for a setup prompt is marketing; it is weighed honestly and without contempt by Proverbs 14:15, and a reader may simply test the tool on their own work.`,
  `THE CLOSE. {{kjv:Matthew 6:33}} Jesus, the Lamb of Yahweh, {{kjv:John 1:29}} is the treasure every storehouse points to.`,
];

const CHILD = `${TITLE}.
THE ISSUE. Some computer helpers forget everything each time they stop. Then they have to learn it all again. A map can help them remember. How do we keep what we learn?
WHAT DOES KING JESUS SAY? Jesus told about a builder who sits down first {{kjv:Luke 14:28|and counteth the cost}} That means he plans before he builds. Jesus also said a wise helper keeps a treasure of things he knows, {{kjv:Matthew 13:52|things new and old}}
WHAT HAPPENED. A person made a video about a computer helper that writes computer code. The helper forgets everything when it stops working. So every time, it has to look through all the files again. That takes time and costs money. The person said a free tool can make a map of all the files. Then the helper can find things fast.
BUILD WITH WISDOM. The Bible says {{kjv:Proverbs 24:3|Through wisdom is an house builded}} Wisdom means knowing the best way. It also says {{kjv:Proverbs 24:4|by knowledge shall the chambers be filled}} Chambers are rooms. Knowledge is what you know. When you keep what you learn, your mind is like a house full of good things.
WRITE IT DOWN. Yahweh told a prophet {{kjv:Habakkuk 2:2|Write the vision, and make it plain}} Plain means easy to read. When we write things down, we do not forget them. You can keep a notebook of things you learn, like how to tie a knot or the steps of a game. Then you will not have to ask again. The Bible says {{kjv:Proverbs 10:14|Wise men lay up knowledge}} Lay up means save.
SHARPEN FIRST. The Bible says if an axe is dull, you have to push harder, {{kjv:Ecclesiastes 10:10|but wisdom is profitable to direct}} Profitable means helpful. A sharp tool, or a good map, saves hard work.
CHECK IT. The people who made the tool said it saves money. The Bible says {{kjv:Proverbs 14:15|the prudent man looketh well to his going}} Prudent means careful. We check before we believe.
SOME ADDING. If the helper cost 50 dollars a month and saved 15, that is 180 dollars a year. But we must check if it really saves that much.
WHY DOES YAHWEH LET US FORGET THINGS? Forgetting helps us remember that we need Him. He gave us the Bible, written down, so we do not have to remember everything alone.
WEIGHED BY THE WORD. The person in the video told the truth about where the numbers came from (Proverbs 14:15). That is close to the Bible. Asking people to comment to get something is a way of selling, so we stay careful.
JESUS. Jesus, the Lamb of Yahweh {{kjv:John 1:29}}, is the best treasure of all.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
THE ISSUE. AI coding helpers forget everything when a session ends, so they pay to read the same files again. A tool that keeps a map says it can fix that. How do you keep what you learn, and check a claim?
WHAT DOES KING JESUS SAY? Jesus asked who would build without first sitting down {{kjv:Luke 14:28|and counteth the cost, whether he have sufficient to finish it}} He said a trained steward {{kjv:Matthew 13:52|bringeth forth out of his treasure things new and old}} And {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}}
WHAT THE VIDEO SAYS. A speaker says a coding agent, an AI that writes code for you, starts every session, one work sitting from start to finish, from zero. It searches the code base, meaning all of a program's files, then forgets it all. A free tool can build an index, a map of where everything is, and keep it updated. Then the agent uses fewer tokens, the small chunks of text an AI is billed by. The tool's makers say it was 60 percent faster and 30 percent cheaper across 162 projects, and the speaker says those are the makers' numbers. The speaker's team saw 30 percent savings on each prompt, the instruction you give the AI.
TEST THE CLAIM. {{kjv:Proverbs 14:15|The simple believeth every word: but the prudent man looketh well to his going}} Our example: if sessions cost 50 dollars a month, 30 percent off saves 15 a month, 180 a year. Your own bill decides. {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}}
A HOUSE OF KNOWLEDGE. {{kjv:Proverbs 24:3|Through wisdom is an house builded; and by understanding it is established}} {{kjv:Proverbs 24:4|by knowledge shall the chambers be filled}} Knowledge you keep is a room you never have to rebuild. Think of a study guide you write once and use for every test that year, instead of relearning the chapter each time. {{kjv:Isaiah 28:10|line upon line, line upon line}}
WRITE IT PLAIN. {{kjv:Habakkuk 2:2|Write the vision, and make it plain upon tables, that he may run that readeth it}} A good map lets the next worker run. This app keeps one too: a short file of rules and a guide that every work session reads first.
SHARPEN, DON'T PUSH. {{kjv:Ecclesiastes 10:10|If the iron be blunt, and he do not whet the edge, then must he put to more strength: but wisdom is profitable to direct}} Whet means sharpen. Making the helper search harder every session is like chopping with a dull axe; a map is like sharpening it once. A map also has to be kept current, or it sends you to the wrong place.
ASK FIRST. What does the tool read? Where is the map kept? Who can see it? What does it cost to keep current? {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}}
OTHER WEEKS. Weeks 147, 124, 134 and 137 covered AI bills, small models, writing the vision, and sharpening the tool.
WHY HE ALLOWS IT. Why does Yahweh let our tools and minds forget? Forgetting keeps us humble and sends us back to what is written. He told Israel {{kjv:Deuteronomy 4:9|lest thou forget the things which thine eyes have seen}}
WEIGHED BY THE WORD. The speaker is near His Ways in saying whose numbers they are (Proverbs 14:15) and in valuing knowledge kept in order (Proverbs 24:3-4). Asking people to comment for a prompt is marketing, so we weigh it carefully and without contempt.
JESUS. Jesus, the Lamb of Yahweh {{kjv:John 1:29}}, is the treasure that lasts.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE ISSUE. Coding agents forget everything between sessions and pay to reread the same files. A map of the code promises to cut that cost. How does a builder keep what it learns, and weigh a savings claim?
WHAT DOES KING JESUS SAY? Jesus asked who builds a tower without first sitting down {{kjv:Luke 14:28|and counteth the cost, whether he have sufficient to finish it}} He praised the scribe who, like a householder, {{kjv:Matthew 13:52|bringeth forth out of his treasure things new and old}} And {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}}
WHAT WAS REPORTED. A speaker says a coding agent, an AI that writes and edits code, starts each session, one working sitting, from zero: it searches the code base, the full set of a program's files, reads dozens of them, and forgets it all at the end. A free tool builds an index, a map of where things live, once, and updates it with every change, so the agent spends fewer tokens, the text pieces an AI is billed for. The makers report 162 projects tested, 60 percent faster and 30 percent cheaper on average; the speaker flags those as the makers' numbers. The speaker's team reports 30 percent saved per prompt, the instruction given to the agent.
THE SUM, AND THE TEST. Our example: 50 dollars a month of sessions at 30 percent less is 35, saving 15 a month and 180 a year. Only your own bill proves it. {{kjv:Proverbs 14:15|the prudent man looketh well to his going}} {{kjv:1 Thessalonians 5:21|Prove all things}}
A HOUSE BUILT BY WISDOM. {{kjv:Proverbs 24:3|Through wisdom is an house builded}} {{kjv:Proverbs 24:4|And by knowledge shall the chambers be filled with all precious and pleasant riches}} {{kjv:Proverbs 21:20|There is treasure to be desired and oil in the dwelling of the wise}}
WRITE IT, KEEP IT CURRENT. {{kjv:Habakkuk 2:2|Write the vision, and make it plain}} {{kjv:Isaiah 28:10|line upon line, line upon line; here a little, and there a little}} A stale map misleads, so a good map is fixed a little at a time as the work changes. {{kjv:Proverbs 10:14|Wise men lay up knowledge}} This app keeps its own map: a rules file and a router that every session reads first.
WHET THE EDGE. {{kjv:Ecclesiastes 10:10|but wisdom is profitable to direct}} Searching harder every session is more strength; a map is a sharper edge. The same goes for your own study: notes you keep current beat cramming the same pages again.
FOUR QUESTIONS. What does it read? Where is the map stored, on your own machine or someone else's? Who can see it? What does upkeep cost in time and care? A map of private work should stay where only you can reach it. {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}}
EARLIER WEEKS. Weeks 147, 124, 134 and 137 cover the monthly AI bill, small models, writing the vision and sharpening the tool.
WHY HE ALLOWS IT. Why does Yahweh allow forgetting, in tools and in us? It humbles us and sends us back to what is written (Deuteronomy 4:9), and He gave a Book so memory need not carry it all.
WEIGHED BY THE WORD. The speaker is near His Ways in saying whose numbers they are (Proverbs 14:15) and in valuing ordered knowledge (Proverbs 24:3-4). The comment-for-a-prompt close is marketing, weighed honestly without contempt.
JESUS. Jesus, the Lamb of Yahweh, {{kjv:John 1:29}} is the treasure every storehouse points to.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE ISSUE. AI helpers that write code forget everything when a session ends, so they pay to read the same files again. A tool that keeps a map promises to spare that cost. How do we keep what we learn, and weigh the promise?
WHAT DOES KING JESUS SAY? Jesus asked {{kjv:Luke 14:28}} He praised the scribe instructed in the kingdom, who {{kjv:Matthew 13:52|bringeth forth out of his treasure things new and old}} And He said {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}}
WHAT THE VIDEO DESCRIBES. A speaker says that a coding agent, an AI program that reads and writes code for you, begins every session, one sitting of work from start to finish, knowing nothing. It searches the code base, all the files that make up a program, reads dozens of them, and forgets it all when the sitting ends, much as a new clerk would if every morning the office files were scattered again. A free tool builds an index, a map of where everything is, like the index at the back of a book, once, and keeps it current as the code changes, so the agent finds its way with fewer tokens, the small pieces of text an AI reads and is billed by. The makers report tests on 162 projects, 60 percent faster and 30 percent cheaper on average, and the speaker says plainly those are the makers' numbers. The speaker's own team reports 30 percent saved on every prompt, the instruction typed to the agent.
THE SUM, AND THE TEST. As our example: 50 dollars a month of sessions at 30 percent less is 35 dollars, a saving of 15 a month and 180 a year. Only your own bill can prove it. {{kjv:Proverbs 14:15}} {{kjv:1 Thessalonians 5:21}}
A HOUSE BUILT BY WISDOM. {{kjv:Proverbs 24:3}} {{kjv:Proverbs 24:4}} Many of us kept a household ledger or a filing cabinet for fifty years, and we know the worth of knowing where things are. {{kjv:Proverbs 10:14|Wise men lay up knowledge}} {{kjv:Proverbs 21:20|There is treasure to be desired and oil in the dwelling of the wise}}
WRITE IT DOWN. {{kjv:Habakkuk 2:2}} {{kjv:Isaiah 30:8|write it before them in a table, and note it in a book, that it may be for the time to come}} {{kjv:Deuteronomy 6:9}} This app keeps such a map for its own work: a short file of binding rules and a router that every session reads before it begins.
KEPT CURRENT. {{kjv:Isaiah 28:10}} A map left unchanged while the house is rebuilt leads people into walls.
WHET THE EDGE. {{kjv:Ecclesiastes 10:10}} Searching harder every day is more strength; a kept map is a sharper edge.
FOUR QUESTIONS BEFORE ANY SUCH TOOL. What does it read? Where is the map kept, at home or elsewhere? Who can see it? What does keeping it current cost? {{kjv:Proverbs 27:23}}
EARLIER WEEKS. Weeks 147, 124, 134 and 137 taught the monthly bill for AI tools, small matters to the small model, writing the vision plainly, and sharpening the iron.
WHY HE ALLOWS IT. Why does Yahweh allow our tools, and our own minds as we age, to forget? Forgetting humbles us and sends us to what is written. {{kjv:Deuteronomy 4:9}} He gave His people a Book so that memory would never have to carry it all.
WEIGHED BY THE WORD. The speaker is near His Ways in saying whose figures they are (Proverbs 14:15) and in prizing knowledge kept in order (Proverbs 24:3-4). The closing call to comment a word for a setup prompt is marketing, weighed honestly and without contempt; a reader can simply test the tool on their own work. The makers are weighed only by what the speaker reports: they published figures, which invites a test.
THE CLOSE. {{kjv:Matthew 6:33}} Jesus, the Lamb of Yahweh, {{kjv:John 1:29}} is the treasure every storehouse points to.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent a short video about coding helpers that forget every session and a free tool that keeps a map of the code, through the app's lesson door.
THE WORD FIRST. {{kjv:Proverbs 24:3}} {{kjv:Habakkuk 2:2}}
THE BRIGHT LINE. Write down what your helper learns, once, where the next session reads it first; keep the map current; and test any promised saving on your own bill before you believe it.
PLACEMENT. Sovereign A.I., week 148, because a household that builds with AI keeps its knowledge in its own house.
CLOSE. Jesus, the Lamb of Yahweh, the treasure every storehouse points to.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 148 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines by hand. One thing you keep learning over and over, in your work or your home. Where you will write it down so you learn it once. One claim of savings you will test before you believe it.`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Proverbs 24:3}} {{kjv:Proverbs 24:4}} {{kjv:Habakkuk 2:2}} {{kjv:Ecclesiastes 10:10}} {{kjv:Proverbs 14:15}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on what you keep and what you pay.
First, read Proverbs 24:3-4. Write down what you or your helper keep relearning.
Second, read Habakkuk 2:2 and Isaiah 28:10. Write down where a plain map of it would live, and who would keep it current.
Third, read Proverbs 14:15. Write down one promised saving you have heard, and how you would test it.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the map. Name the one thing you will write down first.
Two: the keeper. Name when the map will be brought up to date.
Three: the test. Name the bill or the clock that will show whether a tool really saves what it promises.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Write the map.
Keep it current once.
Run the one test.
At the end of the week, answer three questions to the person who is asking. What did you write down? What did keeping it current cost? What did the test show?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `A video sent through the lesson door, answered from the Word. {{kjv:Proverbs 24:3|Through wisdom is an house builded}}`,
    `Chambers filled by knowledge. {{kjv:Proverbs 24:4|by knowledge shall the chambers be filled}}`,
    `Write it plain. {{kjv:Habakkuk 2:2|Write the vision, and make it plain}}`,
    `Wisdom directs the tool. {{kjv:Ecclesiastes 10:10|wisdom is profitable to direct}}`,
    `Test before you trust. {{kjv:Proverbs 14:15|the prudent man looketh well to his going}}`,
    `Line upon line. {{kjv:Isaiah 28:10|line upon line}}`,
    `Count the cost. {{kjv:Luke 14:28|counteth the cost}}`,
    `Things new and old. {{kjv:Matthew 13:52|things new and old}}`,
    `Weeks 147, 124, 134 and 137 named, not re-taught.`,
    `Jesus confessed as the Lamb of Yahweh, the treasure every storehouse points to.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The new clerk and the notebook',
      body: `This is an openly made-up story. A hardware store hired a new clerk every summer, and every summer the owner spent the first two weeks answering the same questions: where the hinges were, how to mix paint, which customers paid on account. One year his daughter handed him a notebook and said to write the answers down once. He grumbled, but he did it, aisle by aisle, and taped a map of the store inside the cover. The next summer the new clerk read the notebook on the first morning and was helping customers by lunch. The owner still added a page whenever the shelves moved, because a wrong map was worse than none. Here is the point. What you write down once, and keep current, you never have to pay to learn again, so put what you know where the next worker will read it first. This week, write down one thing you keep explaining over and over. {{kjv:Proverbs 24:4}}`,
      verse: 'Proverbs 24:4',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The well-keeper who promised sweeter water',
      body: `This is an openly made-up story, told the way an elder in a village of Kenya might tell it. A man came to the village with a new kind of bucket and said it drew twice the water with half the work. He said men in three other villages had proved it, and he would give the first bucket free to anyone who stood up at the meeting and asked for it. Many stood. The old well-keeper did not stand. He asked to borrow a bucket for seven days, and he drew water with it every morning and counted the trips on a stick. At the end he said it saved some work, though not half, and that it was a good bucket for a strong well and a poor one for a shallow well. The village bought the buckets the wells could use, and the old man's stick hung by the well for years. Here is the point. A promise proved somewhere else is not yet proved at your own well, so test a claimed saving on your own work before you believe it, and buy only what truly serves. This week, test one promise before you pay for it. {{kjv:Proverbs 14:15}}`,
      verse: 'Proverbs 14:15',
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What builds a house, according to Proverbs 24:3?',
        options: ['Wisdom', 'Hurry', 'Luck'],
        answer: 0,
        explain: 'A house of knowledge is built with wisdom. {{kjv:Proverbs 24:3}}',
      },
      {
        q: 'What fills the chambers, in Proverbs 24:4?',
        options: ['Knowledge', 'Noise', 'Borrowed things'],
        answer: 0,
        explain: 'Knowledge kept fills the rooms with riches. {{kjv:Proverbs 24:4}}',
      },
      {
        q: 'What did Yahweh tell Habakkuk to do with the vision?',
        options: ['Write it and make it plain', 'Keep it secret', 'Forget it'],
        answer: 0,
        explain: 'Write it so the reader can run. {{kjv:Habakkuk 2:2}}',
      },
      {
        q: 'What is profitable to direct, in Ecclesiastes 10:10?',
        options: ['Wisdom', 'More strength', 'A blunt iron'],
        answer: 0,
        explain: 'Sharpen the edge instead of pushing harder. {{kjv:Ecclesiastes 10:10}}',
      },
      {
        q: 'What does the prudent man do, according to Proverbs 14:15?',
        options: ['Looketh well to his going', 'Believeth every word', 'Never decides'],
        answer: 0,
        explain: 'Test a claim before you trust it. {{kjv:Proverbs 14:15}}',
      },
      {
        q: 'How is understanding built, according to Isaiah 28:10?',
        options: ['Line upon line, here a little and there a little', 'All at once', 'By forgetting'],
        answer: 0,
        explain: 'A map is kept current a little at a time. {{kjv:Isaiah 28:10}}',
      },
      {
        q: 'What does the trained householder bring out of his treasure, in Matthew 13:52?',
        options: ['Things new and old', 'Nothing', 'Only new things'],
        answer: 0,
        explain: 'Keep what you have learned and add to it. {{kjv:Matthew 13:52}}',
      },
      {
        q: 'If sessions cost 50 dollars a month and a tool saves 30 percent, how much is saved in a year?',
        options: ['180 dollars', '15 dollars', '30 dollars'],
        answer: 0,
        explain: 'Fifteen dollars a month is 180 a year, if your own bill proves it. {{kjv:Luke 16:10}}',
      },
      {
        q: 'What did Jesus ask the builder to do first, in Luke 14:28?',
        options: ['Sit down and count the cost', 'Start building fast', 'Borrow the money'],
        answer: 0,
        explain: 'Count before you build. {{kjv:Luke 14:28}}',
      },
      {
        q: 'What should we seek first, according to Matthew 6:33?',
        options: ['His kingdom and His righteousness', 'The newest tool', 'More savings'],
        answer: 0,
        explain: 'Everything else follows. {{kjv:Matthew 6:33}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Proverbs 24:3-4 aloud before you say a word about computers. Then ask the room: what do you keep having to learn again?
MINUTES 0 TO 10 - THE ISSUE AND WHAT KING JESUS SAYS. Luke 14:28; Matthew 13:52; Luke 16:10. Name weeks 147, 124, 134 and 137.
MINUTES 10 TO 20 - WHAT WAS REPORTED. Keep every figure as the makers' or the speaker's report; name no tool, team or company. Define coding agent, session, code base, index, token and prompt.
MINUTES 20 TO 30 - THE SUM AND THE TEST. Work the 50-dollar example aloud. Proverbs 14:15; 1 Thessalonians 5:21.
MINUTES 30 TO 40 - A HOUSE BUILT BY WISDOM, WRITTEN DOWN. Proverbs 24:3-4; Habakkuk 2:2; Isaiah 30:8; Deuteronomy 6:6-9; Isaiah 28:10.
MINUTES 40 TO 50 - WHET THE EDGE, AND FOUR QUESTIONS. Ecclesiastes 10:10; Proverbs 27:23.
MINUTES 50 TO 60 - WHY HE ALLOWS IT, WEIGHED, AND THE CLOSE. Deuteronomy 4:9; Matthew 6:33; John 1:29.`,
    talkingPoints: [
      `A house is built by wisdom and filled by knowledge (Proverbs 24:3-4).`,
      `Write it plain so the reader can run (Habakkuk 2:2).`,
      `Keep it current, line upon line (Isaiah 28:10).`,
      `Sharpen the edge before you push harder (Ecclesiastes 10:10).`,
      `Test a claimed saving on your own bill (Proverbs 14:15).`,
      `Seek first the kingdom (Matthew 6:33).`,
    ],
    discussionPrompts: [
      `What do you or your helpers keep learning over and over?`,
      `Where would a plain written map of it live, and who would keep it current?`,
      `How would you test a promised saving before paying for it?`,
      `What should never go into a map that others can see?`,
    ],
  },
  prayer: `Yahweh, every good thing we know is Your gift. Teach us to build our house with wisdom and fill its rooms with knowledge we keep, to write plainly for those who come after, and to test every promise before we trust it. Keep us humble when we forget, and send us back to Your Word. In Jesus’ Name, Amen.`,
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
    `// sov${WEEK} - ${TITLE} (DR-2676).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    '// App lesson row 7180df5f-aaf5-4aa1-bdf4-a0b81c6bb51c, a short video on coding helpers that reread the same files every session and a free tool that keeps a map of the code; every figure reported, no tool, team or company named.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
