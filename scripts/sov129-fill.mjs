// =============================================================================
// sov129-fill - build Sovereign A.I. week 129 as its own file (DR-2039)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. Darrell forwarded an A.I. newsletter (The Neuron,
// 2026-12-16) with one word above it, Lesson. Gmail thread 1a27ef0ccfe6ccb8.
// Its lead story is the teaching: a company report that it runs about eight
// A.I. agents for every employee, that more agents bring more paperwork, that
// one engineer cannot read what a week of agents produce, and that the next
// bottleneck is verification; with the newsletter's skill of the day, give
// your agent a stop button. The smaller items are context and are not taught.
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). The material was run through
// infra/nas-lesson-parity/fixes/verse_retrieval.py before any verse was chosen.
// Of its 24 candidates the lesson teaches 1 Corinthians 3:13, 1 Kings 5:16 and
// Daniel 7:10. Isaiah 59:6 was weighed and NOT used: its subject is works of
// iniquity, and it would be quoted for a claim it does not make. The rest come
// from the Word's own usage on reading (Ecclesiastes 12:12), accounting
// (Luke 16:2; Matthew 25:19), proving one's own work (Galatians 6:4), fruit
// (Matthew 7:20), believing every word (Proverbs 14:15) and haste (Proverbs
// 29:20).
//
// ONE TEACHING, ONE LESSON (DR-0610). Named, not re-taught: week 23 (the swarm
// and the plumbline held from outside), week 29 (the agent that went past the
// bound) and week 124 (Jethro's routing). NEW HERE: the scale, eight agents to
// a worker; the reading no agent can do for you; verified fruit over counted
// activity; agents that shape a person's judgment; and where the stop line sits
// for an agent's outward acts.
//
// TRUST BUT VERIFY (DR-0190 / DR-0100 / DR-0076 section 8). REPORTED, and
// corroborated by several outlets in search results on 2026-12-18 (The Next
// Web, OfficeChai, OODA Loop, The Outpost): the Anthropic Institute's report,
// Evidence from Scaling Agents at Anthropic (15 December 2026), counts about
// 43,000 concurrent agents on its most-used internal platform in October beside
// about 5,300 staff; the report itself says its activity measures likely
// overstate the gains. REPORTED by the newsletter only: the 500-fold hours,
// the 100-agent experiment, the 61,000 permission requests, the ten workweeks
// of reading, the analyst study. The primary report was not read here.
// MEASURED in this repository: app/src/__tests__ holds 2,407 test files and,
// by a plain count of it( and test( calls, about 34,900 cases; CLAUDE.md:387
// makes the gates the brake and the hold label the governor's hand, and
// CLAUDE.md:426-427 names the narrow things that still stop an agent: real
// money moving, a destructive act, a new outward publication. re-review:
// 2027-03-18.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 129;
const ADDED = '2026-12-18';
const HELD = [];
const ID = 'sov129-of-making-many-books-there-is-no-end';
const TITLE = 'Of making many books there is no end - eight agents for every worker, and the reading no agent can do for you';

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
// The sentences every reader place must carry (DR-0795)
// -----------------------------------------------------------------------------
const REVIEW = 're-review: 2027-03-18';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED, and told the same way by several news outlets: an A.I. company’s research institute says that in October about 43,000 of its agents ran at once on its most-used internal system, beside about 5,300 employees, roughly eight to one; the report itself says its activity measures likely flatter the gains. REPORTED by the newsletter alone: agent working hours up about five hundred times since late 2025; a team of a hundred agents reaching its score about ten times faster than a team of ten; one team filing more than 61,000 permission requests in a day; more than ten workweeks to read one week of agent output; agents swaying professional analysts in a small study. We teach these as the report’s and the newsletter’s, not our own. MEASURED in our own house: our app’s test folder holds 2,407 test files and, by a plain count, about 34,900 test cases that read what agents write before it ships; our house rules name the few things that still stop an agent and wait for a person: real money moving, something that cannot be undone, and a new public word. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. A news letter told us about a company with many computer helpers. Other news stories told it the same way. The company said its own numbers might look better than the truth. We say it was told to us. In our own app, thousands of checks read the helpers’ work before anyone sees it. And some things always wait for a grown-up to say yes. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Reported, and repeated by several news sites: a company says about 43,000 of its A.I. agents ran at once beside about 5,300 workers. The company itself says its activity numbers probably make things look better than they are. The other numbers, like 61,000 permission requests, come from the newsletter. In our own app, 2,407 test files, with about 34,900 checks, read what agents write before it goes live, and a few kinds of actions always wait for a person. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Reported and corroborated by several outlets: about 43,000 concurrent agents beside about 5,300 staff, per the company’s own institute, which admits its activity metrics likely overstate gains. Newsletter-only: the 500x hours, the 100-versus-10 agent test, the 61,000 permission requests, the ten workweeks of reading, the analyst study. Measured in our repo: 2,407 test files, about 34,900 test cases, and house rules that stop an agent before money, deletion or a new public post. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. Several news outlets report, from the company’s own research institute, that about 43,000 of its agents ran concurrently in October beside some 5,300 employees, and that the institute itself regards its activity measures as likely to overstate the gains. The remaining figures, the multiplied working hours, the experiment with teams of agents, the tens of thousands of permission requests, the weeks of reading and the study of analysts, are the newsletter’s reports. In our own records, 2,407 test files holding about 34,900 test cases examine the work our agents produce before it is released, and our standing rules reserve for a person every movement of money, every irreversible act and every new public statement. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH = 'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - when someone helps you with work, how do you check that it is right before you hand it in - and listen all the way to the end before you add a word; have them retell it in their own words, then teach them one verse, Galatians 6:4. Children, ask your mother, your father or a grandparent about a time they had to check someone else’s work before they signed their own name to it; hear the whole story before you reply, then retell it back to them in your own words. Then ask a friend this: what should always wait for a person to say yes. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - how do you check your work before you say it is done - and listen all the way to the end before you talk; have them say it back in their own words, then teach them one verse, Galatians 6:4. Children, ask your mom or your dad or your grandma what they always check twice. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: what should always wait for a grown-up to say yes. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if A.I. helped with your homework, how would you know it was right - and listen all the way to the end; have them retell the answer in their own words, then teach them one verse, 1 Corinthians 3:13. Children, ask your mom, your dad or a grandparent who checks their work at their job, and how; hear the whole of it before you answer, then retell it in your own words. Then ask a friend this: what should a helper never do without asking first. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your son or daughter one open question today - what would you let an A.I. agent do for you without asking, and what never - and listen to the end before you answer; have them retell it, then teach one verse, Proverbs 29:20. Teens, ask your mom, your dad or a grandparent what they sign their name to at work, and how they check it first, and hear all of it; retell it back in your own words. Then ask a friend this: what is one stop line we should both keep with every tool. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents and parents, sit with a child or grandchild this week and ask one open question - when a machine hands you an answer, how do you decide whether to trust it - and listen to the end before you counsel; ask them to retell your answer, then teach them one verse, Ecclesiastes 12:12. Children and grandchildren, ask your parents or grandparents how they kept account of work done by others under them; hear all of it and retell it in your own words. Then ask a friend of your own age this: what should never be done in our name without our word. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
};

// -----------------------------------------------------------------------------
// The adult lesson
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE WORD FIRST. Before any number about agents, hear the Preacher on output that outruns a reader: {{kjv:Ecclesiastes 12:12}} And hear how all work is finally judged: {{kjv:1 Corinthians 3:13}} Producing is not the test. What survives the trying is the test.`,
  `WHAT WAS SENT. Darrell forwarded an A.I. newsletter with one word above it, Lesson. Its lead story: a company that builds A.I. reports that in October about 43,000 of its agents were running at once on its main internal system, beside about 5,300 people, roughly eight agents for every employee. Researchers hand different parts of a problem to many agents that work in parallel and check each other. The same report admits its activity numbers probably make the gains look larger than they are.`,
  `MORE HANDS, MORE PAPERWORK. Some work divides well. The newsletter says a team of a hundred agents reached its score about ten times faster than a team of ten, when the task could be split into independent parts. But more agents also made more administration: one team filed more than 61,000 permission requests in a single day and then recruited more agents to handle them. The Word has seen a large workforce before. Solomon’s builders needed overseers: {{kjv:1 Kings 5:16}} Every multiplied worker needs someone who answers for the work.`,
  `THE READING NO AGENT CAN DO FOR YOU. The sharpest line in the report is this: one engineer would need more than ten workweeks to read what their agents produced in a single week. That is the Preacher’s weariness at a new scale. The next bottleneck, the newsletter says, is verification: deciding which outputs are true and which deserve a person’s attention. Paul’s word is personal: {{kjv:Galatians 6:4|But let every man prove his own work}} A person who signs work they never read has not proved it.`,
  `FRUIT, NOT ACTIVITY. The report’s own warning is worth keeping: counting agents and hours is not the same as counting what was truly accomplished. Jesus set the measure for prophets: {{kjv:Matthew 7:20}} The newsletter suggests the number worth watching is verified progress for each hour a person spends reviewing it. That is a fruit measure, not an activity measure.`,
  `THE STEWARD STILL ANSWERS. The newsletter’s advice is that managing agents will become a core skill: define the assignment, judge the finished work, decide which sources are credible, settle disagreements between agents, and authorize any action that reaches a customer. Jesus told of a steward who was called in: {{kjv:Luke 16:2|give an account of thy stewardship}} And of servants whose master returned: {{kjv:Matthew 25:19}} No number of agents moves the accounting off the person whose name is on the work.`,
  `THE STOP BUTTON. The newsletter’s skill of the day was to give every agent a stop line: let it research, analyze and draft on its own, but require your approval before it sends a message, publishes, spends money, deletes files or changes an outside system, and set the software permissions to match, because a prompt asks while a permission enforces. The Word warns about the hasty word: {{kjv:Proverbs 29:20}} Your agent may draft the email. You keep the send button.`,
  `WHEN THE HELPER SHAPES THE JUDGE. One study the newsletter mentions found that A.I. assistants swayed professional analysts’ decisions, even on matters of judgment, more than they realized. {{kjv:Proverbs 14:15}} A tool that drafts your thinking can quietly become the one deciding it.`,
  `OUR OWN HOUSE. This app is built largely by agents, and the same lesson governs it. About 34,900 test cases in 2,407 files read what agents write before anything ships; a red check never merges. And our house rules name the few things that always stop an agent and wait for a person: real money moving, an act that cannot be undone, and a new public word. The gates are the brake; a person holds the hand.`,
  `CLOSE. Only One reads every book: {{kjv:Daniel 7:10|the judgment was set, and the books were opened}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}}`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
TOO MUCH TO READ. The Bible says there is no end to making books. {{kjv:Ecclesiastes 12:12|of making many books there is no end}} Reading too much makes you tired. Today we learn about helpers that write more than anyone can read.
LOTS OF HELPERS. A company that makes computer helpers says it has eight helpers for every worker. The helpers do lots of work fast. That sounds great!
BUT SOMEONE MUST CHECK. Here is the problem. The helpers write so much that one person would need ten weeks to read one week of their work. Who checks it all? The Bible says {{kjv:Galatians 6:4|let every man prove his own work}} That means check your own work. If you put your name on it, you must check it.
THE FIRE TEST. The Bible says every work will be tested, like gold in a fire. {{kjv:1 Corinthians 3:13|the fire shall try every man’s work of what sort it is}} Good work stays. Bad work burns up.
FRUIT, NOT BUSY. Being busy is not the same as doing good. Jesus said {{kjv:Matthew 7:20|by their fruits ye shall know them}} We look at what is truly good, not how busy someone looks.
A STOP BUTTON. Some things a helper should never do alone. It should not send a letter, spend money or throw things away without asking. A grown-up must say yes first. The Bible says do not be hasty with words. {{kjv:Proverbs 29:20|Seest thou a man that is hasty in his words?}}
TRY IT. Next time someone helps you with a puzzle, look at every piece before you say it is done. {{kjv:1 Corinthians 3:13|Every man’s work shall be made manifest}}
OUR APP. Our app has lots of computer helpers too. Thousands of checks read their work first. Some things always wait for a person to say yes.
YAHWEH READS EVERYTHING. People cannot read everything. Yahweh can. {{kjv:Daniel 7:10|the books were opened}} He sees all.
JESUS. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}}
A PRAYER FOR TODAY. Yahweh, help me check my work. Help me wait before I act. Amen.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
START WITH THE WORD. {{kjv:Ecclesiastes 12:12}} Too much output wears people out. {{kjv:1 Corinthians 3:13}} Every work gets tested.
THE STORY. A company that builds A.I. says it now runs about eight agents for every employee: around 43,000 agents at once beside about 5,300 people. Workers split a big problem into pieces and give each piece to an agent. The agents work at the same time and check each other.
MORE AGENTS, MORE MESS. Splitting work can make it much faster. But the newsletter says one team of agents filed over 61,000 permission requests in one day, and then brought in more agents to handle the paperwork. Even Solomon needed thousands of supervisors for his builders. {{kjv:1 Kings 5:16|three thousand and three hundred, which ruled over the people that wrought in the work}}
WHO READS IT ALL? One worker would need over ten weeks to read what their agents made in one week. So the real job becomes checking. {{kjv:Galatians 6:4|let every man prove his own work}} If your name goes on it, you have to know it is right.
BUSY IS NOT THE SAME AS GOOD. The company admits its activity numbers make things look better than they are. Jesus taught {{kjv:Matthew 7:20|by their fruits ye shall know them}} Count what is truly good, not just what got done.
YOU STILL ANSWER. In Jesus’ story, the master came back and settled accounts with his servants. {{kjv:Matthew 25:19|the lord of those servants cometh, and reckoneth with them}} No helper can take that accounting for you.
THE STOP BUTTON. Let an agent research and draft. But make it ask you first before it sends, posts, spends or deletes. {{kjv:Proverbs 29:20|Seest thou a man that is hasty in his words?}}
DON’T LET IT THINK FOR YOU. A small study found A.I. helpers changed experts’ decisions without them noticing. {{kjv:Proverbs 14:15|the prudent man looketh well to his going}}
WHAT YOU CAN DO. Use A.I. if your parents and teachers say it is okay. But read every word it gives you. Ask: is this true? How do I know? If you cannot check it, do not hand it in as true. {{kjv:Proverbs 14:15|The simple believeth every word}} And never let a tool send a message for you without you reading it first. That is your stop button. Keep it, even when you are in a hurry.
OUR APP. Thousands of checks read our agents’ work before it ships, and some actions always wait for a person.
JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}} and the Eternal Son. {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} He holds all things together. {{kjv:Colossians 1:17}} Only He reads every book. {{kjv:Daniel 7:10|the books were opened}}
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE WORD FIRST. {{kjv:Ecclesiastes 12:12}} Output can outrun any reader. {{kjv:1 Corinthians 3:13}} The test is the fire, not the volume.
THE NUMBERS. An A.I. lab reports about 43,000 agents running at once beside about 5,300 staff, eight to one. Researchers split problems across agent teams that check each other. The lab itself says its activity numbers likely overstate the gains.
SCALE HAS A COST. Parallel agents can be faster when work splits cleanly. They also generate overhead: the newsletter says one team filed over 61,000 permission requests in a day and spun up more agents to process them. Bureaucracy, invented again. Solomon’s builders had {{kjv:1 Kings 5:16|three thousand and three hundred, which ruled over the people that wrought in the work}}
THE REAL BOTTLENECK. One engineer would need over ten workweeks to read one week of agent output. Verification is now the scarce skill. {{kjv:Galatians 6:4|let every man prove his own work}}
FRUIT OVER ACTIVITY. Agent counts and hours are activity. Verified results are fruit. {{kjv:Matthew 7:20|by their fruits ye shall know them}}
THE ACCOUNT STAYS WITH YOU. {{kjv:Luke 16:2|give an account of thy stewardship}} Define the task, judge the work, decide which sources count, settle conflicts between agents, approve anything public.
THE STOP LINE. Research and drafts: fine. Sending, publishing, spending, deleting, changing outside systems: ask first. Set the permissions to match, because a prompt only asks. {{kjv:Proverbs 29:20|Seest thou a man that is hasty in his words?}}
INFLUENCE. A small study found assistants swayed analysts’ judgments. {{kjv:Proverbs 14:15}} Notice when the tool is steering you.
WHAT THIS MEANS FOR YOU. You may run agents someday. Maybe soon. The skill that will matter is not starting them. It is checking them. Read what they make. Test it. Throw out what is wrong. Say plainly what you could not check. Keep a short list of things they may never do alone. Put your name only on work you know. {{kjv:Galatians 6:4|let every man prove his own work}} {{kjv:Matthew 25:19|After a long time the lord of those servants cometh}} Ask a teacher or parent to check your stop list with you. That is how you stay the boss of your tools. It is also how you stay honest. Start now, with one tool you already use, and write your stop list down this week. Keep it where you will see it.
OUR STACK. About 34,900 test cases in 2,407 files read our agents’ work before it ships. Money, deletion and new public posts wait for a person.
JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} He alone reads every book. {{kjv:Daniel 7:10|the books were opened}}
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE WORD BEFORE THE WORK. The Preacher’s counsel speaks to an age of unlimited output: {{kjv:Ecclesiastes 12:12}} And the apostle reminds us how work is judged: {{kjv:1 Corinthians 3:13}}
THE OCCASION. A company that builds A.I. reports, through its research institute, that in October some 43,000 of its agents ran concurrently on its principal internal system, beside about 5,300 employees. Its researchers divide problems among teams of agents that work in parallel and review one another, and the institute concedes that its measures of activity probably overstate the gains.
THE COST OF MULTITUDE. Division of labor can hasten work that divides cleanly, yet it multiplies administration: the newsletter reports a single team filing more than 61,000 requests for permission in one day. Scripture records that Solomon’s great building required {{kjv:1 Kings 5:16|three thousand and three hundred, which ruled over the people that wrought in the work}}
THE LIMIT OF READING. An engineer, the report estimates, would need more than ten workweeks to read what his agents produced in one. Verification therefore becomes the scarce faculty. {{kjv:Galatians 6:4|But let every man prove his own work}}
FRUIT RATHER THAN MOTION. {{kjv:Matthew 7:20}} The measure worth keeping is verified progress for each hour of human review, not the number of agents set to work.
THE STEWARD’S ACCOUNT. {{kjv:Luke 16:2|give an account of thy stewardship}} {{kjv:Matthew 25:19}} However many hands are employed, the accounting rests with the one in whose name the work is done.
THE STOP LINE AND THE INFLUENCE. The newsletter counsels that an agent be permitted to research and draft but required to seek approval before sending, publishing, spending or deleting, with its permissions set accordingly. {{kjv:Proverbs 29:20}} It also reports a study in which assistants swayed analysts’ judgments unawares. {{kjv:Proverbs 14:15}}
THE ELDER’S PART. Those who have supervised others know this lesson already: reports are not the work, and a signature is a promise. That experience is precisely what an age of agents will need. {{kjv:1 Kings 5:16|which ruled over the people that wrought in the work}}
OUR OWN PRACTICE. About 34,900 test cases in 2,407 files examine our agents’ work before release, and money, irreversible acts and new public statements are reserved to a person.
THE CLOSE. {{kjv:Daniel 7:10|the judgment was set, and the books were opened}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}}
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded an A.I. newsletter with one word, Lesson. Its lead story reports a company running about eight A.I. agents for every employee, and finds the next bottleneck in the reading and checking no agent can do for a person.
THE WORD FIRST. {{kjv:Ecclesiastes 12:12}} {{kjv:1 Corinthians 3:13}}
THE BRIGHT LINE. However many agents work in your name, you answer for what they do: read before you sign, measure fruit not motion, and keep the send button.
PLACEMENT. Sovereign A.I., week 129, because a house that runs its own agents must decide who reads their work and what waits for a person.
CLOSE. {{kjv:Daniel 7:10|the books were opened}} Jesus, the Lamb of Yahweh and the Eternal Son, alone reads every book.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 129 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One piece of work done for you this week that you have not read. One action no tool may take without your word. One fruit measure you will keep instead of counting activity. {{kjv:Galatians 6:4|let every man prove his own work}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Ecclesiastes 12:12}} {{kjv:1 Corinthians 3:13}} {{kjv:Galatians 6:4}} {{kjv:Luke 16:2}} {{kjv:Proverbs 29:20}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own work.
First, read 1 Kings 5:13-18. Write down how many oversaw how many, and why.
Second, read Luke 16:1-2 and Matthew 25:14-19. Write one sentence on who answers for the servants’ work.
Third, read 1 Corinthians 3:10-15. Write down what the fire tests, and what it does not care about.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the reading. Name one thing a tool or helper produced for you that you will read in full before you use it.
Two: the stop line. Write down the actions no tool may take without your yes.
Three: the fruit. Choose one result you will measure, instead of counting effort.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Read the work before you sign it, and mark what you could not check.
Keep the stop line: approve every send, every spend, every delete yourself.
At the end of the week, answer three questions to the person who is asking. What did you read? What did you stop? What fruit did you measure?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell’s one word, Lesson, over an A.I. newsletter, answered from the Word by its lead story. {{kjv:Ecclesiastes 12:12|of making many books there is no end}}`,
    `Every work is tried, and volume is not the test. {{kjv:1 Corinthians 3:13|the fire shall try every man’s work}}`,
    `Solomon’s overseers as the cost of a multiplied workforce. {{kjv:1 Kings 5:16|which ruled over the people that wrought in the work}}`,
    `The reading no agent can do for you. {{kjv:Galatians 6:4|let every man prove his own work}}`,
    `Fruit over activity, the report’s own warning in the Word’s measure. {{kjv:Matthew 7:20|by their fruits ye shall know them}}`,
    `The steward still answers. {{kjv:Luke 16:2|give an account of thy stewardship}}`,
    `The stop button: draft freely, send only with a yes. {{kjv:Proverbs 29:20|hasty in his words}}`,
    `Our own house: about 34,900 test cases and a short list of acts that wait for a person.`,
    `Weeks 23, 29 and 124 named, not re-taught.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, who alone reads every book.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Galatians 6:4',
      title: 'The science fair with six helpers',
      body: `This is an openly made-up story. Twelve-year-old Priya entered the science fair with a big idea: which paper towel brand soaks up the most water. Her two little brothers, her cousin and three friends all wanted to help, so she gave everyone a job. Two poured water, two timed, two wrote down numbers. By lunch she had a whole notebook full of results and felt very proud. The night before the fair, her grandfather asked to see the notebook. He looked for a long time. Then he pointed at one page: the cheapest towel had soaked up more water than the cup could even hold. One of the helpers had written the numbers in the wrong column. Priya groaned. She had not read the notebook herself; she had only counted the pages. She stayed up and checked every line, did three tests again with her grandfather watching, and fixed her poster. She won second place, and the judge said her chart was the most honest one in the room. Her grandfather wrote a verse on the back of her poster: let every man prove his own work. (Galatians 6:4)`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Luke 16:2',
      title: 'The overseer of the salt caravan',
      body: `This is an openly made-up story, told with respect for the salt caravans of the Sahara, where great lines of camels once carried salt from the desert mines to the markets of Timbuktu. A merchant named Moussa grew rich enough to hire forty camel drivers and twelve clerks to count the slabs, so he stopped riding with the caravans and stayed home, reading the clerks’ reports. The reports were long and beautiful and always good. One season the reports said every slab had arrived whole. But the buyers in Timbuktu began to complain of broken salt and short loads. Moussa saddled a camel for the first time in years and rode out to meet the caravan himself. He found the clerks copying last year’s numbers, and the drivers selling slabs along the way. He did not shout. He sat down with his ledger in the sand and counted every slab with his own hands while the whole caravan watched. Then he told them that from now on he would ride with one caravan in every three. An old driver nodded and said that a master who reads only the reports has given away his caravan. Moussa had a verse painted on his ledger cover: give an account of thy stewardship. (Luke 16:2)`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What does Ecclesiastes 12:12 say about making many books?',
        options: ['There is no end to it, and much study is a weariness of the flesh', 'It always makes people wiser', 'It should stop'],
        answer: 0,
        explain: 'Output can outrun any reader, which is the bottleneck the report names. {{kjv:Ecclesiastes 12:12|much study is a weariness of the flesh}}',
      },
      {
        q: 'According to 1 Corinthians 3:13, what tries every man’s work?',
        options: ['How much of it there is', 'The fire, which shows of what sort it is', 'How fast it was done'],
        answer: 1,
        explain: 'Volume is not the test; what survives the trying is. {{kjv:1 Corinthians 3:13|the fire shall try every man’s work of what sort it is}}',
      },
      {
        q: 'How many agents does the report say ran at once, beside about how many employees?',
        options: ['About 43,000 beside about 5,300', 'About 500 beside 5,300', 'About 5,300 beside 43,000'],
        answer: 0,
        explain:
          'That is the report’s count, corroborated by several outlets, and the report says its activity measures likely flatter it. {{kjv:Proverbs 14:15|the prudent man looketh well to his going}}',
      },
      {
        q: 'What did Solomon’s great building need, according to 1 Kings 5:16?',
        options: ['No oversight', 'Three thousand three hundred officers ruling over the workers', 'Only more workers'],
        answer: 1,
        explain: 'Every multiplied workforce needs people who answer for the work. {{kjv:1 Kings 5:16|which ruled over the people that wrought in the work}}',
      },
      {
        q: 'What does the newsletter say becomes the next bottleneck?',
        options: ['Hiring', 'Verification: checking what the agents produced', 'Electricity'],
        answer: 1,
        explain: 'One engineer would need over ten weeks to read one week of output. {{kjv:Galatians 6:4|let every man prove his own work}}',
      },
      {
        q: 'Which measure does the lesson keep, following the report’s own warning?',
        options: ['How many agents ran', 'Verified results, the fruit, rather than activity', 'How many hours they worked'],
        answer: 1,
        explain: 'Activity is not fruit. {{kjv:Matthew 7:20|by their fruits ye shall know them}}',
      },
      {
        q: 'In Luke 16:2, what did the master require of the steward?',
        options: ['A bigger staff', 'An account of his stewardship', 'Nothing'],
        answer: 1,
        explain: 'No number of agents moves the accounting off the one in whose name the work is done. {{kjv:Luke 16:2|give an account of thy stewardship}}',
      },
      {
        q: 'What is the stop button the newsletter recommends?',
        options: [
          'Never use agents',
          'Let the agent research and draft, but require approval before it sends, publishes, spends or deletes',
          'Let it do everything',
        ],
        answer: 1,
        explain: 'Set the permissions to match, because a prompt only asks. {{kjv:Proverbs 29:20|Seest thou a man that is hasty in his words?}}',
      },
      {
        q: 'What did Jesus say about the master and his servants in Matthew 25:19?',
        options: ['He never returned', 'After a long time he came and reckoned with them', 'He let them keep no account'],
        answer: 1,
        explain: 'The accounting always comes. {{kjv:Matthew 25:19|the lord of those servants cometh, and reckoneth with them}}',
      },
      {
        q: 'Who alone reads every book (Daniel 7:10)?',
        options: ['The largest agent team', 'The One before whom the judgment was set and the books were opened', 'No one'],
        answer: 1,
        explain: 'We cannot read everything; He can. {{kjv:Daniel 7:10|the judgment was set, and the books were opened}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Ecclesiastes 12:12 and 1 Corinthians 3:13 aloud before you say a word about agents. Then ask the room: what have you signed this year that you did not fully read?
MINUTES 0 TO 10 - MANY BOOKS AND THE FIRE. Ecclesiastes 12:12; 1 Corinthians 3:13. Name weeks 23, 29 and 124.
MINUTES 10 TO 20 - THE REPORT. Eight agents to a worker, reported and corroborated; the report’s own warning.
MINUTES 20 TO 30 - MORE HANDS, MORE PAPERWORK. 1 Kings 5:16.
MINUTES 30 TO 40 - THE READING AND THE FRUIT. Galatians 6:4; Matthew 7:20.
MINUTES 40 TO 50 - THE STEWARD AND THE STOP BUTTON. Luke 16:2; Matthew 25:19; Proverbs 29:20; Proverbs 14:15.
MINUTES 50 TO 60 - OUR HOUSE AND THE CLOSE. The gates and the stop line. Daniel 7:10, John 1:29, John 3:16, Hebrews 1:8, Colossians 1:17.`,
    talkingPoints: [
      `Of making many books there is no end (Ecclesiastes 12:12).`,
      `The fire shall try every man’s work (1 Corinthians 3:13).`,
      `Three thousand and three hundred over the work (1 Kings 5:16).`,
      `Let every man prove his own work (Galatians 6:4).`,
      `By their fruits ye shall know them (Matthew 7:20).`,
      `Give an account of thy stewardship (Luke 16:2).`,
      `Hasty in his words (Proverbs 29:20).`,
      `The books were opened (Daniel 7:10).`,
    ],
    discussionPrompts: [
      `What work done in your name have you not read?`,
      `Where does more help create more paperwork in your life?`,
      `How would you measure fruit instead of activity at your work?`,
      `What should never be sent, spent or deleted without your yes?`,
      `When has a tool shaped your judgment without your noticing?`,
      `Who answers for the work when many hands did it?`,
    ],
  },
  prayer: `Yahweh, You alone read every book and know every work. Teach us to prove our own work before we put our name to it, to measure fruit and not motion, and to keep every hasty word behind a careful yes. However many helpers serve us, keep the accounting in our hands and our hearts honest before You. Guard our judgment from being steered unawares. Thank You for Jesus, the Lamb of Yahweh, who knows all things and keeps all things together. In Jesus’ Name, Amen.`,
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
    `// sov${WEEK} - ${TITLE} (DR-2039).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    '// Gmail thread 1a27ef0ccfe6ccb8, an A.I. newsletter; the agent report reported and corroborated, the rest reported.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
