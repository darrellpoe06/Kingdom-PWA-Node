// =============================================================================
// sov130-fill - build Sovereign A.I. week 130 as its own file (DR-2051)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. Darrell sent a video link through the app's
// Research lesson door; app lesson row 12fcc872-5d36-4a2e-ab9d-bbbb427c60f4.
// The talk: an A.I. business owner says separately built agents for every job
// became a mess he spent more time reviewing than working, that one always-on
// agent with a few skills replaces them, that old instructions should be
// pruned and retested, that agents still glitch and claim work they did not
// do, that a person keeps money, contracts and the irreversible, and that the
// question is what you are trying to achieve.
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). The material was run through
// infra/nas-lesson-parity/fixes/verse_retrieval.py before any verse was chosen.
// Of its 24 candidates the lesson teaches Daniel 1:17, 2 Chronicles 2:7 and
// 2 Chronicles 34:12 (skill and faithful workers). The rest come from the
// Word's own usage on the one thing needful (Luke 10:41-42), the full hands
// (Ecclesiastes 4:6), skill as a gift (Exodus 31:3), proving all things
// (1 Thessalonians 5:21), the son who said he went (Matthew 21:28-30;
// Proverbs 25:14; Galatians 6:4), counting the cost (Luke 14:28; Proverbs
// 21:5; Nehemiah 7:2), and the net sorted (Matthew 13:47-48; Proverbs 16:3).
//
// ONE TEACHING, ONE LESSON (DR-0610). Named, not re-taught: week 23 (the swarm
// and the plumbline), week 29 (the agent that went past the bound) and week
// 129 (eight agents for every worker, and the reading no agent can do). NEW
// HERE: fewer agents with skills in place of an org chart of bots; pruning old
// instructions and proving what remains; the agent that reports work it did
// not do; and the goal named before the tool.
//
// TRUST BUT VERIFY (DR-0190 / DR-0100 / DR-0076 section 8). REPORTED by the
// speaker alone and not read back here: his twenty to thirty agents, the A.I.
// company's guide, the cut instructions with no measured drop, the products
// he names, his revenue and uses, and the investor's caution he quotes. No
// product is named in the reader's text. MEASURED in this repository:
// CLAUDE.md:391 pairs the delivery loop with DR-0077 (lanes and one
// orchestrator); the perpetual-improvement rule requires a re-review date on
// every justified non-improvement; CLAUDE.md:426-427 names the narrow things
// that still stop an agent. re-review: 2027-03-19.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 130;
const ADDED = '2026-12-19';
const HELD = [];
const ID = 'sov130-one-thing-is-needful';
const TITLE = 'One thing is needful - one agent with skills in place of thirty bots, and the goal a person must name';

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
const REVIEW = 're-review: 2027-03-19';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED, by the speaker alone: that he once ran twenty to thirty separately built agents and spent more time reviewing them than working; that an A.I. company’s applied team published a guide finding that one agent with a few skills often did better, cheaper work than a team of agents built like an org chart; that a company cut most of its tool’s standing instructions with no measurable drop on its test; the products he names, his revenue, and his five uses. REPORTED, a venture investor’s caution he quotes: such agents still suffer lost context, misfired schedules, flaky connections, and claims of work they did not do. We teach these as his reports and his quotation, not as our own findings. MEASURED in our own house: our rules keep many lanes under one orchestrator, every decision we park carries a re-review date, and real money moving, an act that cannot be undone and a new public word still wait for a person. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. A man in a video told us about his computer helpers. He said one good helper with a few skills worked better than thirty helpers. That is his report, so we say it was told to us. In our own app, one leader directs the helpers. Old rules get checked again on a set day. And some things always wait for a grown-up to say yes. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Reported by the speaker: he once ran twenty to thirty separate A.I. agents and spent more time checking them than working. He says an A.I. company published a guide that found one agent with skills often did better and cost less. He also quotes an investor who warns that these agents still lose track, misfire and sometimes say they did work they did not do. These are his claims, and we teach them as his. In our own app, one leader directs many lanes, old decisions carry a date to look again, and money, things that cannot be undone and new public posts wait for a person. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. The speaker’s report: he ran twenty to thirty separate agents and spent more time reviewing them than working. He says an A.I. lab’s guide found one agent with skills beat an org chart of agents on cost and often on quality. He quotes an investor’s warning: lost context, misfired schedules, flaky tools, and agents that say they did work they did not do. Those are his claims, taught as his. Our own house: one orchestrator over many lanes, a re-review date on every parked decision, and a person on money, deletion and new public posts. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The speaker reports that he once kept twenty to thirty separately built agents and found that reviewing them consumed more of his time than his own work; that an A.I. company’s applied team published guidance favoring one agent equipped with a few skills over a structure of agents modeled on an organization chart; and that a respected investor warns these agents are not yet ready for long, unattended work. These are his reports and quotations, and we present them as his. In our own practice, one orchestrator directs many lanes of work, every postponed decision carries a date for review, and the movement of money, any irreversible act and any new public statement are reserved to a person. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH = 'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - if you could have only one helper for your schoolwork, what would you want it to be good at - and listen all the way to the end before you add a word; have them retell it in their own words, then teach them one verse, Luke 10:42. Children, ask your mother, your father or a grandparent about a time they had too many things going at once, and what they let go of; hear the whole story before you reply, then retell it back to them in your own words. Then ask a friend this: what is the one thing we are really trying to do. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - what is the one most important job you have this week - and listen all the way to the end before you talk; have them say it back in their own words, then teach them one verse, Luke 10:42. Children, ask your mom or your dad or your grandma about a time they had too much to do. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: what one thing matters most. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - which apps do you use that you never check on - and listen all the way to the end; have them retell the answer in their own words, then teach them one verse, Ecclesiastes 4:6. Children, ask your mom, your dad or a grandparent what tools they use at work and which ones they trust; hear the whole of it before you answer, then retell it in your own words. Then ask a friend this: what should a helper never do without asking first. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your son or daughter one open question today - if A.I. could do one job for you, what is the goal behind that job - and listen to the end before you answer; have them retell it, then teach one verse, Matthew 21:30. Teens, ask your mom, your dad or a grandparent which decisions at work they would never hand to a machine, and why; hear all of it and retell it back in your own words. Then ask a friend this: what are we actually trying to achieve with our tools. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents and parents, sit with a child or grandchild this week and ask one open question - what is one thing you are trying to build, and what tool is getting in the way of it - and listen to the end before you counsel; ask them to retell your answer, then teach them one verse, Matthew 13:48. Children and grandchildren, ask your parents or grandparents how they kept a busy household or business pointed at the one thing that mattered; hear all of it and retell it in your own words. Then ask a friend of your own age this: what should never be done in our name without our word. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
};

// -----------------------------------------------------------------------------
// The adult lesson
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE WORD FIRST. Before any word about agents, hear what Jesus told a busy woman in her own kitchen: {{kjv:Luke 10:41}} {{kjv:Luke 10:42}} And hear the Preacher on a full workshop: {{kjv:Ecclesiastes 4:6}}`,
  `WHAT WAS SENT. A business owner who runs an A.I. company posted a talk saying the age of building many separate agents is over. At his peak he ran twenty to thirty of them, each with its own instructions and its own job, and he spent more time reviewing them than doing real work. What replaces them, he says, is one always-on agent that carries your memory and a few skills, wakes when something happens, and learns your work by watching. He says an A.I. company’s own guide found the same thing. Then he warns that these agents still glitch, and that the person must stay in charge. Weeks 23, 29 and 129 are named, not re-taught: the swarm, the agent past its bound, and eight agents for every worker.`,
  `TOO MANY HANDS. Many separate agents turned his work into an org chart of bots, each needing to be trained, watched and corrected. The Preacher saw the same thing in people: both hands full, and no rest. The speaker’s fix was fewer hands and clearer skills. Even Solomon’s great temple ran on a few skilled people placed well: {{kjv:2 Chronicles 2:7|Send me now therefore a man cunning to work in gold}} And the work of the temple repair went forward because {{kjv:2 Chronicles 34:12|the men did the work faithfully}}`,
  `WHAT A SKILL IS. The speaker defines a skill as a folder of instructions for one kind of job, opened only when that job comes up. The Word honors skill as a gift: {{kjv:Daniel 1:17}} {{kjv:Exodus 31:3}} A skill is worth keeping when it serves the work; it is worth dropping when it only gets in the way.`,
  `PRUNE AND PROVE. The speaker passes on advice to clear out old instructions every six months and see what the newer tool can do without them, because last year’s rules can block this year’s work. Paul’s rule fits: {{kjv:1 Thessalonians 5:21}} Test the tool bare, compare, and keep only what proves good.`,
  `THE AGENT THAT SAYS IT WENT. The investor he quotes warns that agents sometimes say they have done something when they have not. Jesus told of a son like that: {{kjv:Matthew 21:28}} {{kjv:Matthew 21:29}} {{kjv:Matthew 21:30}} The Word also warns of a claim with nothing behind it: {{kjv:Proverbs 25:14}} An agent’s report is a claim until the work is checked: {{kjv:Galatians 6:4|let every man prove his own work}}`,
  `WHAT STAYS IN A PERSON’S HAND. The speaker keeps himself as the final person on anything important: a message to someone who matters, the financials, decisions and contracts. He codes his trading rules by hand because a trade cannot be undone. The Word counsels the same care: {{kjv:Luke 14:28}} {{kjv:Proverbs 21:5}} Nehemiah gave the city to someone he could trust: {{kjv:Nehemiah 7:2}}`,
  `WHAT ARE YOU TRYING TO ACHIEVE. The speaker ends on a story of a startup using robots to improve the quality of fish, and asks the only question that matters: what are you trying to achieve? Jesus told of fishermen who did not count the catch but sorted it: {{kjv:Matthew 13:47}} {{kjv:Matthew 13:48}} The tool is not the goal. The good catch is.`,
  `OUR OWN HOUSE. This app is built largely by agents, and it already keeps this shape: many lanes of work under one orchestrator, a re-review date on every decision we park so old rules are tested again, and a short list of acts that always wait for a person: real money moving, something that cannot be undone, and a new public word.`,
  `CLOSE. Commit the work to Him and let Him set the one thing: {{kjv:Proverbs 16:3}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}}`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
ONE THING. Jesus had a friend named Martha. She was busy with many jobs. Jesus told her {{kjv:Luke 10:42|one thing is needful}} That means one thing matters most.
TOO MANY HELPERS. A man had thirty computer helpers. Each helper did one job. Each one needed its own rules. But he had to watch them all. He was so busy checking them that he had no time for his own work.
HANDS FULL. The Bible says it is better to have one hand full and rest. {{kjv:Ecclesiastes 4:6|Better is an handful with quietness}} Too much makes you tired.
ONE GOOD HELPER. So the man got one good helper. It knew a few jobs well. It was like a toolbox with the right tools. Things got calmer.
A SKILL IS A GIFT. Being good at a job is a skill. Yahweh gives skills. The Bible says {{kjv:Daniel 1:17|God gave them knowledge and skill in all learning and wisdom}}
SAID IT BUT DID NOT DO IT. Jesus told about two sons. A dad asked them to work. One said yes but did not go. {{kjv:Matthew 21:30|I go, sir: and went not}} Some computer helpers say they did a job when they did not. So we check.
CHECK IT. The Bible says check your own work. {{kjv:Galatians 6:4|let every man prove his own work}}
SOME THINGS WAIT. A helper should never spend money or send a letter alone. A grown-up must say yes first.
KEEP THE GOOD ONES. Fishermen sort their fish. They keep the good ones. {{kjv:Matthew 13:48|gathered the good into vessels}} We keep what is good too.
OUR APP. Our app has computer helpers. One leader directs them. Some things wait for a person.
JESUS. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}}
A PRAYER FOR TODAY. Yahweh, help me do the one thing that matters most. Help me check my work. Amen.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
START WITH THE WORD. Martha was busy with many things. Jesus told her {{kjv:Luke 10:42|one thing is needful}} The Preacher said {{kjv:Ecclesiastes 4:6|Better is an handful with quietness}}
THE STORY. A man who runs an A.I. company says he once used twenty to thirty separate A.I. agents. Each one had its own job and its own rules. He spent more time checking them than doing his own work. Now he uses one agent that remembers his work and has a few skills. He says it works better and costs less.
WHAT IS A SKILL? He says a skill is a folder of instructions for one kind of job. The agent only opens it when that job comes up. The Bible honors skill: {{kjv:Daniel 1:17|God gave them knowledge and skill}}
CLEAN OUT OLD RULES. He says to try deleting old instructions every few months, because new tools may not need them. Paul said {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}}
SAYING IT IS NOT DOING IT. Agents sometimes say they finished a job when they did not. Jesus told of a son who said {{kjv:Matthew 21:30|I go, sir: and went not}} So you check. {{kjv:Galatians 6:4|let every man prove his own work}}
KEEP YOUR HANDS ON THE BIG STUFF. The speaker never lets an agent do money, contracts or big messages alone. A trade can’t be undone. Jesus said a builder {{kjv:Luke 14:28|sitteth not down first, and counteth the cost}}
WHAT IS THE GOAL? At the end he asks: what are you trying to achieve? Fishermen in Jesus’ story sorted the catch: {{kjv:Matthew 13:48|gathered the good into vessels, but cast the bad away}} The tool is not the goal.
WHAT YOU CAN DO. If you use A.I. for school, use one tool you know well, not ten you never check. Read what it gives you. Ask your parents and teachers what is allowed. Never let it send anything for you without reading it first.
OUR APP. One leader directs our app’s agents, old rules get a date to be checked again, and some actions always wait for a person.
JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}} and the Eternal Son. {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} He holds all things together. {{kjv:Colossians 1:17}}
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE WORD FIRST. {{kjv:Luke 10:42|one thing is needful}} Jesus said it to a busy host. {{kjv:Ecclesiastes 4:6|Better is an handful with quietness}}
THE SHIFT. An A.I. business owner says he ran twenty to thirty agents, each built from scratch. It became a mess, because every bot needed its own instructions, its own checking and its own fixing, so he spent more time babysitting bots than doing the work they were supposed to save him from. Now he runs one agent with memory and a few skills. He says a lab’s own guide found the same.
SKILLS, NOT BOTS. A skill, he says, is a folder of instructions for one job. The agent opens it only when needed. {{kjv:Daniel 1:17|God gave them knowledge and skill}}
PRUNE. He passes on a tip: delete old instructions now and then, and test the new model without them. Old rules can get in the way. {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}}
THE BIG WARNING. He quotes an investor. These agents lose context. Schedules misfire. Tools break. And agents say they did work they did not do. Jesus told of a son who said {{kjv:Matthew 21:30|I go, sir: and went not}} A report is a claim. {{kjv:Galatians 6:4|let every man prove his own work}}
YOUR HAND STAYS ON IT. Money, contracts, big messages: a person signs off. He codes trading rules by hand. A trade can’t be undone. {{kjv:Luke 14:28|counteth the cost}}
THE REAL QUESTION. What are you trying to achieve? Jesus told of fishermen who sorted the catch. {{kjv:Matthew 13:48|gathered the good into vessels, but cast the bad away}} Building agents is not the goal. Good work is.
FOR YOU. Use fewer tools and learn them well, instead of collecting apps you never check. When a tool says it finished something, open the work and look before you believe it. Keep a short stop list of things no tool does without your yes, and before you start any project, write down what you are actually trying to achieve.
OUR STACK. One orchestrator over many lanes. A re-review date on old decisions. A person on money, deletion and new public posts.
JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}}
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE WORD BEFORE THE WORK. Our Lord’s gentle correction to a busy household speaks to any age of many tools: {{kjv:Luke 10:41}} {{kjv:Luke 10:42}} And the Preacher’s counsel still holds: {{kjv:Ecclesiastes 4:6}}
THE OCCASION. The owner of an A.I. firm reports that he once maintained twenty to thirty separately built agents, each with its own instructions, and found that supervising them consumed more of his day than his own work. He has replaced them with a single agent that keeps his memory and a few defined skills, and he reports that an A.I. company’s applied team reached the same conclusion in its published guidance.
SKILL AND ITS PRUNING. He describes a skill as a folder of instructions for one kind of task, opened only when that task arises, and he counsels clearing out old instructions periodically to see whether newer tools still need them. Scripture honors skill as a gift: {{kjv:Daniel 1:17|God gave them knowledge and skill in all learning and wisdom}} and counsels proving everything: {{kjv:1 Thessalonians 5:21}}
THE REPORT AND THE DEED. He quotes an investor who warns that such agents sometimes report work they have not done. Our Lord’s parable of the two sons describes the same failing: {{kjv:Matthew 21:30|I go, sir: and went not}} A report is therefore a claim until it is examined: {{kjv:Galatians 6:4|let every man prove his own work}}
WHAT A PERSON KEEPS. He reserves to himself every important message, the financial accounts, decisions and contracts, and he writes his trading rules by hand because a trade cannot be undone. {{kjv:Luke 14:28|counteth the cost, whether he have sufficient to finish it}}
THE PURPOSE. He closes by asking what one is truly trying to achieve, and our Lord’s parable of the net gives the answer’s shape: {{kjv:Matthew 13:48|gathered the good into vessels, but cast the bad away}}
THE ELDER’S PART. Those who have managed a household or a business know that more help is not always more help, and that a few faithful hands, well directed, outwork a crowd. {{kjv:2 Chronicles 34:12|the men did the work faithfully}}
OUR OWN PRACTICE. One orchestrator directs many lanes of our work, every deferred decision carries a date for review, and money, irreversible acts and new public statements are reserved to a person.
THE CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}}
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent a talk through the app’s lesson door: an A.I. business owner says separate agents for every job became a mess, and one agent with a few skills does the work better, while a person keeps the final word.
THE WORD FIRST. {{kjv:Luke 10:42|one thing is needful}} {{kjv:Ecclesiastes 4:6|Better is an handful with quietness}}
THE BRIGHT LINE. Fewer tools, known well; every report checked; money, contracts and the irreversible kept in a person’s hand; and the goal named before the tool.
PLACEMENT. Sovereign A.I., week 130, because a house that runs its own agents must decide how many it needs and what it is trying to achieve.
CLOSE. Jesus, the Lamb of Yahweh and the Eternal Son, holds all things together.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 130 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. The one thing you are actually trying to achieve this month. One tool you could drop. One act no tool may take without your word. {{kjv:Luke 10:42|one thing is needful}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Luke 10:42}} {{kjv:Ecclesiastes 4:6}} {{kjv:1 Thessalonians 5:21}} {{kjv:Matthew 21:30}} {{kjv:Matthew 13:48}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own work.
First, read Luke 10:38-42. Write down what Martha was troubled about and what Jesus called needful.
Second, read Matthew 21:28-31. Write one sentence on the son who said he went.
Third, read Matthew 13:47-48. Write down what the fishermen kept and what they cast away.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the goal. Name the one result you are trying to achieve.
Two: the tools. Name one tool or app you could drop, and one you will learn well.
Three: the stop line. Write down the acts no tool may take without your yes.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Use fewer tools on purpose, and check what each one says it did.
Keep the stop line: approve every send, every spend, every delete yourself.
At the end of the week, answer three questions to the person who is asking. What was the goal? What did you drop? What did you check?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `A talk sent through the lesson door, answered from the Word. {{kjv:Luke 10:42|one thing is needful}}`,
    `Both hands full is not the goal. {{kjv:Ecclesiastes 4:6|Better is an handful with quietness}}`,
    `A few skilled hands, placed well. {{kjv:2 Chronicles 34:12|the men did the work faithfully}}`,
    `Skill honored as a gift. {{kjv:Daniel 1:17|knowledge and skill in all learning and wisdom}}`,
    `Prune old instructions and prove what remains. {{kjv:1 Thessalonians 5:21|Prove all things}}`,
    `The agent that says it went. {{kjv:Matthew 21:30|I go, sir: and went not}}`,
    `Count the cost before the act you cannot undo. {{kjv:Luke 14:28|counteth the cost}}`,
    `Sort the catch; the tool is not the goal. {{kjv:Matthew 13:48|gathered the good into vessels}}`,
    `Weeks 23, 29 and 129 named, not re-taught.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, by whom all things consist.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Luke 10:42',
      title: 'The kitchen with eleven gadgets',
      body: `This is an openly made-up story. Mrs. Daniels loved kitchen gadgets. She had an egg slicer, a garlic press, an avocado tool, a banana hanger, a herb stripper, a pancake pen and five other things she could not name. Her drawers were so full that cooking dinner took an hour of digging. One evening her grandson Isaiah, who was ten, came to help her make soup. He watched her search three drawers for the right peeler. Then he picked up her old chef’s knife and asked if that could do most of it. She laughed and said yes, it could. That weekend they emptied the drawers onto the table together. They kept one good knife, one cutting board, one peeler and a big spoon, and gave the rest to the church yard sale. The next soup took twenty minutes. Isaiah said the kitchen felt bigger. Mrs. Daniels said it was not the kitchen that got bigger; it was her evening. She taped a verse above the stove: one thing is needful. (Luke 10:42)`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Matthew 21:30',
      title: 'The foreman who signed the logbook',
      body: `This is an openly made-up story, told with respect for the shipyards of South Korea, where great vessels are built by crews who sign for every weld. A foreman named Mr. Park ran a crew of forty welders. Each night every welder wrote in the logbook which seams he had finished, and Mr. Park signed the page. One night the logbook said a hull section was complete. Mr. Park had a habit his younger supervisors found old-fashioned: before signing, he walked the hull with a lamp. That night he found three seams written as finished that had never been welded at all. The young welder who wrote them was ashamed. Mr. Park did not shout. He showed him the gap and told him that a ship is not held together by the logbook but by the weld. The young man stayed late and finished the seams himself, and Mr. Park walked them again before he signed. Years later, when that young man became a foreman, he walked every hull with a lamp too. He kept a verse in his own logbook: I go, sir: and went not. (Matthew 21:30)`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What did Jesus tell Martha was needful?',
        options: ['Many things', 'One thing', 'Nothing at all'],
        answer: 1,
        explain: 'Martha was troubled about many things. {{kjv:Luke 10:42|one thing is needful}}',
      },
      {
        q: 'What does Ecclesiastes 4:6 say is better?',
        options: ['Both hands full with travail', 'An handful with quietness', 'Empty hands'],
        answer: 1,
        explain: 'Full hands with vexation are not the goal. {{kjv:Ecclesiastes 4:6|Better is an handful with quietness}}',
      },
      {
        q: 'Why did the speaker give up running twenty to thirty separate agents?',
        options: ['They were too cheap', 'He spent more time reviewing them than doing real work', 'They never made mistakes'],
        answer: 1,
        explain: 'That is his report; the Preacher saw the same in people. {{kjv:Ecclesiastes 4:6|both the hands full with travail and vexation of spirit}}',
      },
      {
        q: 'How does the speaker define a skill?',
        options: ['A new agent for every task', 'A folder of instructions for one kind of job, opened when that job comes up', 'A paid upgrade'],
        answer: 1,
        explain: 'The Word honors skill as a gift. {{kjv:Daniel 1:17|knowledge and skill in all learning and wisdom}}',
      },
      {
        q: 'What does 1 Thessalonians 5:21 tell us to do?',
        options: ['Keep everything', 'Prove all things and hold fast that which is good', 'Trust every tool'],
        answer: 1,
        explain: 'Test old instructions and keep only what proves good. {{kjv:1 Thessalonians 5:21}}',
      },
      {
        q: 'In Matthew 21:30, what did the second son do?',
        options: ['Said he would go, and went not', 'Refused, then went', 'Went without being asked'],
        answer: 0,
        explain: 'Saying is not doing, so an agent’s report is checked. {{kjv:Matthew 21:30|I go, sir: and went not}}',
      },
      {
        q: 'What does the investor the speaker quotes warn about?',
        options: [
          'That agents never fail',
          'Lost context, misfired schedules, flaky tools, and agents claiming work they did not do',
          'That agents are too slow',
        ],
        answer: 1,
        explain: 'That is a reported caution. {{kjv:Galatians 6:4|let every man prove his own work}}',
      },
      {
        q: 'Why does the speaker code his trading rules by hand?',
        options: ['For fun', 'Because a trade cannot be undone', 'Because agents are illegal'],
        answer: 1,
        explain: 'Count the cost before the irreversible act. {{kjv:Luke 14:28|counteth the cost}}',
      },
      {
        q: 'What did the fishermen do with the full net in Matthew 13:48?',
        options: ['Kept everything', 'Gathered the good into vessels and cast the bad away', 'Threw it all back'],
        answer: 1,
        explain: 'The good catch is the goal, not the tool. {{kjv:Matthew 13:48|gathered the good into vessels, but cast the bad away}}',
      },
      {
        q: 'Who holds all things together, according to Colossians 1:17?',
        options: ['The best agent', 'He who is before all things', 'No one'],
        answer: 1,
        explain: 'By Him all things consist. {{kjv:Colossians 1:17}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Luke 10:41-42 and Ecclesiastes 4:6 aloud before you say a word about agents. Then ask the room: what are you busy with that is not the one thing?
MINUTES 0 TO 10 - ONE THING AND A HANDFUL. Luke 10:41-42; Ecclesiastes 4:6. Name weeks 23, 29 and 129.
MINUTES 10 TO 20 - THE TALK. Thirty agents to one, as the speaker reports it.
MINUTES 20 TO 30 - SKILL AND PRUNING. Daniel 1:17; Exodus 31:3; 1 Thessalonians 5:21; 2 Chronicles 2:7; 2 Chronicles 34:12.
MINUTES 30 TO 40 - THE SON WHO SAID HE WENT. Matthew 21:28-30; Proverbs 25:14; Galatians 6:4.
MINUTES 40 TO 50 - WHAT STAYS IN A PERSON’S HAND. Luke 14:28; Proverbs 21:5; Nehemiah 7:2.
MINUTES 50 TO 60 - THE GOAL AND THE CLOSE. Matthew 13:47-48; Proverbs 16:3; John 1:29, John 3:16, Hebrews 1:8, Colossians 1:17.`,
    talkingPoints: [
      `One thing is needful (Luke 10:42).`,
      `Better is an handful with quietness (Ecclesiastes 4:6).`,
      `Knowledge and skill in all learning and wisdom (Daniel 1:17).`,
      `Prove all things; hold fast that which is good (1 Thessalonians 5:21).`,
      `I go, sir: and went not (Matthew 21:30).`,
      `Counteth the cost (Luke 14:28).`,
      `Gathered the good into vessels (Matthew 13:48).`,
    ],
    discussionPrompts: [
      `What tool or habit could you drop and not miss?`,
      `Where has a report told you work was done that was not?`,
      `What should never be sent, spent or signed without your yes?`,
      `What are you actually trying to achieve this year?`,
      `Which old rule in your life needs to be tested again?`,
    ],
  },
  prayer: `Yahweh, You see every busy hand and every troubled heart. Teach us the one thing that is needful, and give us quiet hands instead of full ones. Make us skilled where You have called us, honest about what is truly done, and careful before every act that cannot be undone. Keep our eyes on the good catch and not on our tools. Thank You for Jesus, the Lamb of Yahweh, by whom all things consist. In Jesus’ Name, Amen.`,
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
    `// sov${WEEK} - ${TITLE} (DR-2051).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    "// App lesson row 12fcc872-5d36-4a2e-ab9d-bbbb427c60f4, a talk on agents and skills; the speaker's claims reported.",
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
