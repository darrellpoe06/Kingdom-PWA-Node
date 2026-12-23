// =============================================================================
// sov140-fill - build Sovereign A.I. week 140 as its own file (DR-2198)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. Darrell sent a video through the app's Research
// lesson door; app lesson row 6336586b-24f9-49b4-91d8-45a4e11813f9. A one-speaker
// career explainer on becoming a systems programmer: learn the machine underneath
// before arguing about languages, then choose a domain, build something real that
// others depend on, and get the job.
//
// PLACEMENT. Technology work, so Sovereign A.I., week 140, its own file (DR-1830).
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). The material and the intake note were
// run through infra/nas-lesson-parity/fixes/verse_retrieval.py before any verse
// was chosen. Of its candidates the lesson teaches Luke 6:48, Proverbs 24:27, 2
// Timothy 2:15, 1 Corinthians 3:10, 3:11, 3:12, Luke 14:28, Matthew 7:25, 7:26,
// Matthew 25:21 and Ecclesiastes 9:10. The rest come from the Word's own usage:
// the wise and foolish builders (Matthew 7:24), the house built by Wisdom (Proverbs
// 24:3, 24:4), the craftsmen filled with Wisdom, Understanding and Knowledge
// (Exodus 31:3; 1 Kings 7:14), the fire that tries every work (1 Corinthians 3:13),
// iron sharpening iron (Proverbs 27:17), loving instruction (Proverbs 12:1), and
// why He allows what we build to be shaken (Psalms 127:1; Hebrews 12:27).
//
// CARE (DR-2084, DR-0100). Every salary, spending figure, percentage, date and
// security-report count is the speaker's report. The account of a kernel
// maintainer’s remark is the speaker’s. The speaker’s work history is self-reported. No company,
// lab, product or model version is named.
//
// ONE TEACHING, ONE LESSON (DR-0610). Named, not re-taught: week 137 (If the iron
// be blunt, the Rust question measured) and L555 (Diligent in His Business). NEW
// HERE: the layer underneath, learned first.
//
// re-review: 2027-03-22.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 140;
const ADDED = '2026-12-22';
const HELD = [];
const ID = 'sov140-he-digged-deep-and-laid-the-foundation-on-a-rock';
const TITLE = 'He digged deep, and laid the foundation on a rock - the layer underneath, learned before the language, a domain, and one real thing built';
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

const REVIEW = 're-review: 2027-03-22';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED, by the speaker alone and taught as the speaker’s: that systems programmers are among the highest paid engineers, with a salary range he gives; the spending figures he gives for large cloud companies this year and next; that an A.I. model found serious flaws in every major operating system and browser; that security reports to one widely used kernel rose from a few a week to many a day; what he says its maintainer called its private security list; the share of memory-safety bugs on one phone platform; and the extra pay the speaker says one language earns. The speaker’s work history is self-reported. None of it is checked here. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. A person made a video about a kind of computer job. The pay and the numbers are what that person says. We have not checked them. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Every salary, spending number and security count in the video is the speaker's report, and we haven't checked it. The speaker's own job history is what they say about themselves. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. The salaries, the spending forecasts, the security-report counts and the remark credited to a kernel maintainer are the speaker's report, untested here; the speaker's résumé is self-reported. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The figures for pay, spending and security reports, and the remark credited to a kernel's maintainer, belong to the speaker and have not been checked; so does the speaker's account of a career. ${REVIEW}.`,
};

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with your children tonight and ask them one open question: what is something you use every day that you do not understand underneath? Listen all the way to the end, then read Luke 6:47-49 together. Children, ask your mother or father what they had to learn first before they were good at their work. Then ask a friend to read Proverbs 24:27 with you this week, talk about it honestly, and pray for one another's work.`,
  child: `TALK ABOUT IT TOGETHER. Parents, read Luke 6:48 with your children at bedtime and ask them why a house needs a strong bottom. Kids, ask your parents what the hardest part of learning their job was. Show a friend one thing you know how to fix, and then pray with that friend.`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your kids one question tonight: what's one thing you'd like to understand all the way down, not just use? Listen first, then read Proverbs 24:27 together. Kids, ask your parents what they wish they had learned first. Read 2 Timothy 2:15 with a friend this week, and pray for each other.`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your teenage children one honest question tonight: what would you build if you understood the machine underneath? Listen to the end, then read 1 Corinthians 3:10-13 together. Teens, ask your parents how they learned the foundations of their trade. Read Luke 6:47-49 with a friend, and pray for each other.`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, sit with your grandchildren and tell them about the first skill you had to master before anyone trusted you with real work. Ask your own family what they are learning now, and listen to the end. Call a friend of many years who taught you a trade, and pray together for the young people learning theirs.`,
};

const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE WORD FIRST. Jesus told of two builders, and the difference was underneath: {{kjv:Matthew 7:24}} {{kjv:Matthew 7:25}} {{kjv:Luke 6:48}} {{kjv:Matthew 7:26}} {{kjv:Luke 6:49}} The order is old wisdom: {{kjv:Proverbs 24:27}} And the worker is to be one who need not be ashamed: {{kjv:2 Timothy 2:15}}`,
  `WHAT WAS SENT. A one-speaker career video sent in through the app. The speaker, who says they are a senior software engineer, explains systems programming: the layer underneath what users click, the operating system, the database engine, the network stack, the compiler and the engines that run A.I. models, where memory, caches, threads and delay decide whether a service handles a thousand requests a second or a hundred thousand. Their main warning is that most beginners start by arguing about languages instead of learning what their code does on the machine. Their roadmap has four phases: learn the machine through C (memory, pointers, the stack and heap, operating systems, concurrency, input and output), choose one domain and let real job postings set the curriculum, build one real thing other people depend on, and then get the job, inside your company or next to it. They say much daily code is now written with A.I. tools, and that this is a bigger risk where one bad line can take down a whole service. Week 137 answered whether this house should use Rust, and L555 taught diligence in business; this week does not repeat them.`,
  `DIG DEEP FIRST. The speaker's whole case is Jesus' picture: the house that stood had a foundation dug down to rock. The Word honors workers who were filled first and built after: {{kjv:Exodus 31:3}} {{kjv:1 Kings 7:14}} The house is built by Wisdom, established by Understanding, and filled by Knowledge: {{kjv:Proverbs 24:3}} {{kjv:Proverbs 24:4}} {{kjv:Proverbs 4:7}} {{kjv:Proverbs 2:6}} Arguing about the brand of hammer before you understand the wood is building on sand.`,
  `PREPARE, THEN BUILD. Proverbs 24:27 gives the speaker's order: field work before the house. Count the cost before you start: {{kjv:Luke 14:28}} {{kjv:Luke 14:29}} {{kjv:Luke 14:30}} Paul called himself a wise masterbuilder and warned that every builder must take heed: {{kjv:1 Corinthians 3:10}} {{kjv:1 Corinthians 3:11}} {{kjv:1 Corinthians 3:12}} The speaker's advice to choose one domain and go deep, not stay a generalist forever, is the same care.`,
  `ONE REAL THING, TRIED BY FIRE. The speaker says one excellent project beats five shallow ones, and the test is whether others depend on it. The Word says every work is tested: {{kjv:1 Corinthians 3:13}} {{kjv:1 Corinthians 3:14}} {{kjv:1 Corinthians 3:15}} Open review sharpens the builder: {{kjv:Proverbs 27:17}} {{kjv:Proverbs 12:1}} And the reward comes to the one faithful in the small first: {{kjv:Matthew 25:21}} {{kjv:Ecclesiastes 9:10}}`,
  `TOOLS THAT WRITE FOR YOU. If much code is written by A.I. tools, the builder who knows the layer underneath is the one who can tell when a line is wrong. That is 2 Timothy 2:15 in a new trade: a workman rightly dividing, able to check what is handed to him: {{kjv:1 Thessalonians 5:21}} {{kjv:Proverbs 14:15}}`,
  `WHY HE ALLOWS IT. Why does Yahweh let what we build break, a bug that takes down a service, a flaw found years later? Our building is vain unless He builds: {{kjv:Psalms 127:1}} He lets what can be shaken be shaken, so what cannot be shaken remains: {{kjv:Hebrews 12:27}} The builder who falls rises again: {{kjv:Proverbs 24:16}} And Wisdom is given to those who ask: {{kjv:James 1:5}} And the fire that tries the work shows what was built on rock: {{kjv:1 Corinthians 3:13|the fire shall try every man’s work of what sort it is}}`,
  `WEIGHED BY THE WORD. The speaker is near His Ways in putting the foundation first, for {{kjv:Luke 6:48|digged deep, and laid the foundation on a rock}}, in ordering the work before the house (Proverbs 24:27), in valuing depth over breadth, and in warning about trusting code no one understands. The speaker is partly far where the pay leads the pitch, for the Word sets the work as unto Him first (Ecclesiastes 9:10). The figures are theirs. No one is weighed with contempt.`,
  `THE LAMB. Jesus, the Lamb of Yahweh, is the foundation no one else can lay: {{kjv:Isaiah 28:16}} {{kjv:John 1:29}}`,
];

const CHILD = `${TITLE}.
FIRST, THE BIBLE. Jesus told a story about a man who built a house. He {{kjv:Luke 6:48|digged deep, and laid the foundation on a rock}} When the flood came, the house stood strong.
WHAT HAPPENED. A person made a video about a computer job. Some people make the apps you tap on. Other people make the hidden parts underneath that make everything work. This person said you should learn how the hidden parts work first, before you argue about which computer words to use.
LEARN THE BOTTOM FIRST. If you want to build a tall tower of blocks, you start at the bottom. If the bottom is wobbly, the whole thing falls. Learning is like that too.
GET READY, THEN BUILD. The Bible says {{kjv:Proverbs 24:27|Prepare thy work without}} That means get everything ready first, and then build your house.
DO GOOD WORK. The Bible says to be {{kjv:2 Timothy 2:15|a workman that needeth not to be ashamed}} That means do your work so well you are happy to show it.
ONE GOOD THING. The person said to make one really good thing that people use, not five sloppy things. One good drawing is better than five scribbles.
FRIENDS HELP US. The Bible says {{kjv:Proverbs 27:17|Iron sharpeneth iron}} Friends who check our work help us get better.
WISDOM BUILDS. The Bible says {{kjv:Proverbs 24:3|Through wisdom is an house builded}} Yahweh gives Wisdom to people who ask.
PRACTICE IS DIGGING. Learning to read, to add, or to play piano takes lots of practice before it is fun. That practice is digging deep. {{kjv:Ecclesiastes 9:10|Whatsoever thy hand findeth to do, do it with thy might}}
COUNT FIRST. Jesus said a builder {{kjv:Luke 14:28|sitteth not down first, and counteth the cost}} Before you start a big project, make a plan with a grown-up.
WHY DOES YAHWEH LET THINGS WE BUILD BREAK? Sometimes our work breaks so we can see what was weak and fix it. The Bible says a test like fire shows what our work is made of. Yahweh helps us build again, stronger.
WEIGHED BY THE WORD. Learning the bottom part first is Yahweh's way. Only caring about money is not.
JESUS. Jesus, the Lamb of Yahweh, is the Rock we build our lives on. {{kjv:John 1:29}}
A PRAYER FOR TODAY. Yahweh, help me learn patiently and build things that last. Amen.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
START WITH THE WORD. Jesus said the wise builder {{kjv:Luke 6:48|digged deep, and laid the foundation on a rock}}, and his house stood when the flood hit. The foolish one built on sand. Same storm, different foundation.
THE VIDEO. A senior software engineer explains systems programming, the hidden layer under apps: operating systems, databases, networks and the engines that run A.I. Their big warning is that beginners pick a language and argue about it, but a year later still can't explain what their code does on the machine. Their plan: learn the machine first through C, pick one area, build one real thing people actually use, then get the job.
DIG DEEP. Learning how memory and the computer really work is digging to rock. It's slower at first, but everything after stands on it. The Bible says {{kjv:Proverbs 24:3|Through wisdom is an house builded}}, and that Yahweh filled builders with Wisdom and Understanding before they built.
PREPARE FIRST. {{kjv:Proverbs 24:27|Prepare thy work without, and make it fit for thyself in the field}} Get the groundwork done, then build. Jesus also said the builder {{kjv:Luke 14:28|sitteth not down first, and counteth the cost}}
BE APPROVED. {{kjv:2 Timothy 2:15|a workman that needeth not to be ashamed}} That means knowing your work well enough to stand behind it.
ONE REAL THING. The speaker says one excellent project beats five shallow ones. The Bible says {{kjv:1 Corinthians 3:13|the fire shall try every man’s work}} Build something real, and let others review it, because {{kjv:Proverbs 27:17|Iron sharpeneth iron}}
CHECK THE TOOLS. If A.I. writes a lot of code now, the person who understands the layer underneath is the one who can spot the line that would break everything.
FAITHFUL IN SMALL THINGS. Nobody starts on the big project. You start by fixing a small bug, writing a tiny program, or helping on an open project where others review your work. Jesus said {{kjv:Matthew 25:21|thou hast been faithful over a few things, I will make thee ruler over many things}} The small, boring basics are where trust is built. Whatever you're learning right now, give it your full effort, because {{kjv:Ecclesiastes 9:10|Whatsoever thy hand findeth to do, do it with thy might}}
WHY HE ALLOWS IT. Why does Yahweh let the things we build break? Unless He builds the house, we labor in vain. He lets what can be shaken be shaken so the solid stuff remains. Failure shows where the foundation was weak.
WEIGHED BY THE WORD. The speaker is near in putting foundations first and depth over breadth. Partly far where pay leads the pitch. No contempt.
WHAT YOU CAN DO. Pick one thing you use every day and learn how it works underneath. Ask questions until it makes sense. Take apart an old gadget, read how your phone stores a photo, or ask a grown-up who fixes things to show you what's inside.
JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}}, the Rock every life should be built on.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE STANDARD. Jesus' wise builder {{kjv:Luke 6:48|digged deep, and laid the foundation on a rock}}, and the flood beat on the house without moving it. The foolish builder skipped the digging. The storm was the same; the foundation decided the outcome.
THE VIDEO. A senior software engineer lays out systems programming, the layer beneath what users click: operating systems, database engines, network stacks, compilers and the engines that run A.I. The work lives in what frameworks hide, such as memory layout, caches, threads and delay. The speaker's core warning is that beginners argue about languages and skip the machine. The roadmap runs from learning the machine through C, to choosing one domain driven by real job postings, to building one real thing with real users, to getting hired.
DIG TO ROCK. Exodus 31:3 says Yahweh filled Bezaleel with Wisdom, Understanding and Knowledge for all manner of workmanship before he built anything. {{kjv:Proverbs 24:3|Through wisdom is an house builded}}, and by Understanding it is established. Learning memory, pointers and concurrency is digging before building.
THE ORDER. {{kjv:Proverbs 24:27|Prepare thy work without, and make it fit for thyself in the field}}; afterwards build. Jesus adds that a wise builder {{kjv:Luke 14:28|sitteth not down first, and counteth the cost}} First Corinthians 3:10 says take heed how you build.
APPROVED WORK. {{kjv:2 Timothy 2:15|a workman that needeth not to be ashamed}} means knowing the craft well enough that your work holds under load.
DEPTH. One excellent project beats five shallow ones, and First Corinthians 3:13 says {{kjv:1 Corinthians 3:13|the fire shall try every man’s work}} Open review helps, because {{kjv:Proverbs 27:17|Iron sharpeneth iron}}, and Proverbs 12:1 says whoever loves instruction loves Knowledge.
WHEN A.I. WRITES THE CODE. The speaker grants that tools write much of the code now, and warns that one bad line in systems code can take down a whole service. Knowing the layer underneath is how a builder checks what the tool produced. A tool can draft the line. Only a builder who knows the machine can say whether the line is safe to ship.
FAITHFUL OVER A FEW. Start where you are. The speaker says to look inside your own company first, or in a role next to it. Join an open project. Let experienced reviewers correct you. That is the parable of the talents in a modern trade: {{kjv:Matthew 25:21|thou hast been faithful over a few things, I will make thee ruler over many things}} The basics are not glamorous. They are where trust is earned. So {{kjv:Ecclesiastes 9:10|Whatsoever thy hand findeth to do, do it with thy might}}
WHY HE ALLOWS IT. Why does Yahweh let what we build fail? Psalm 127:1 says except He builds, the labor is vain. Hebrews 12:27 says He shakes what can be shaken so the unshakable remains. The fire shows what was built on rock.
WEIGHED BY THE WORD. The speaker is near in putting the foundation first, ordering the work, and valuing depth. Partly far where salary leads. No contempt.
JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the only foundation that cannot be moved.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE WORD BEFORE THE WORK. The wise man {{kjv:Luke 6:48|digged deep, and laid the foundation on a rock}}, and when the flood arose and the stream beat vehemently upon that house, it could not shake it. Many of us learned a trade from the ground up and know what the digging cost.
WHAT WAS SENT. A senior software engineer explains systems programming, the hidden layer beneath the screens people touch: operating systems, database engines, network stacks and the engines that now run A.I. models. The speaker warns that beginners argue over languages and never learn what their code does on the machine, and lays out a path: learn the machine first, choose one field, build one thing that others depend on, and only then seek the job.
DIG TO ROCK. Yahweh filled Bezaleel with Wisdom, Understanding and Knowledge in all manner of workmanship, and Hiram was filled with Wisdom and Understanding to work all works in brass, before a single vessel was cast. {{kjv:Proverbs 24:3|Through wisdom is an house builded}}.
THE ORDER. {{kjv:Proverbs 24:27|Prepare thy work without, and make it fit for thyself in the field}}; and afterwards build. {{kjv:Luke 14:28|sitteth not down first, and counteth the cost}}, and take heed how thou buildest.
APPROVED. {{kjv:2 Timothy 2:15|a workman that needeth not to be ashamed}}. Many of us remember a master who would not let us touch the real job until the basics were second nature.
ONE THING DONE WELL. The speaker prefers one excellent project to five shallow ones, and the Word says {{kjv:1 Corinthians 3:13|the fire shall try every man’s work}}. {{kjv:Proverbs 27:17|Iron sharpeneth iron}}, and he that loveth instruction loveth Knowledge.
THE NEW TOOLS. The speaker grants that machines now write much code, and warns that one wrong line can bring down a whole service; the builder who knows what lies beneath is the one who can tell.
FAITHFUL OVER A FEW. The speaker counsels beginning where one already stands, inside one's own company or in the work that lies next to it, and submitting one's efforts to the correction of those who know more, which is the way of every honest apprenticeship and the way the Master Himself commended when He said {{kjv:Matthew 25:21|thou hast been faithful over a few things, I will make thee ruler over many things}}.
WHY HE ALLOWS IT. Many of us have watched something we built give way. except Yahweh builds the house, they labor in vain who build it; He shakes what can be shaken, that what cannot be shaken may remain; and the fire tells what was laid on rock.
WEIGHED BY THE WORD. The speaker is near in setting the foundation first, ordering the work and prizing depth; partly far where wages lead. No contempt.
FOR OUR GRANDCHILDREN. They will be offered shortcuts at every turn, and those of us who have lived long enough to watch quick work fall and patient work stand can teach them, by our own stories, that the digging is never wasted.
THE CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Rock on which the wise man builds.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent a career video through the app's lesson door: learn the machine underneath before arguing about languages, then a domain, a real project and the job.
THE WORD FIRST. {{kjv:Luke 6:48|digged deep, and laid the foundation on a rock}} {{kjv:Proverbs 24:27|Prepare thy work without}}
THE BRIGHT LINE. Learn the layer underneath first; build one real thing well; let others test it.
PLACEMENT. Sovereign A.I., week 140, because a house that builds its own tools must understand what lies beneath them.
CLOSE. Jesus, the Lamb of Yahweh, is the foundation no one else can lay.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 140 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One thing you use daily but do not understand underneath. One step to learn it this week. One person who will check your work. {{kjv:2 Timothy 2:15|a workman that needeth not to be ashamed}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Luke 6:48}} {{kjv:Proverbs 24:27}} {{kjv:2 Timothy 2:15}} {{kjv:Proverbs 24:3}} {{kjv:Proverbs 27:17}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on the work in your hands.
First, read Luke 6:47-49. Write down what the wise builder did that the foolish one skipped.
Second, read Proverbs 24:3-4 and 24:27. Write one sentence on the order of the work.
Third, read 1 Corinthians 3:10-13. Write down how your work will be tested.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the foundation. Name one layer underneath your work you do not yet understand.
Two: the field. Name one area you will go deep in.
Three: the real thing. Name one small thing you will build that someone else will use.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Spend time each day on the layer you named.
Show your small build to someone who will review it honestly.
At the end of the week, answer three questions to the person who is asking. What did you learn underneath? Where did you go deep? Who checked your work?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `A career video sent through the lesson door, answered from the Word. {{kjv:Luke 6:48|digged deep, and laid the foundation on a rock}}`,
    `The order of the work. {{kjv:Proverbs 24:27|Prepare thy work without}}`,
    `A workman unashamed. {{kjv:2 Timothy 2:15|a workman that needeth not to be ashamed}}`,
    `Built by Wisdom. {{kjv:Proverbs 24:3|Through wisdom is an house builded}}`,
    `Filled before building. {{kjv:Exodus 31:3|in wisdom, and in understanding, and in knowledge}}`,
    `Take heed how you build. {{kjv:1 Corinthians 3:10|let every man take heed how he buildeth thereupon}}`,
    `Tried by fire. {{kjv:1 Corinthians 3:13|the fire shall try every man’s work}}`,
    `Sharpened by others. {{kjv:Proverbs 27:17|Iron sharpeneth iron}}`,
    `Week 137 and L555 named, not re-taught.`,
    `Jesus confessed as the Lamb of Yahweh, the foundation no one else can lay.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The apprentice and the broken clock',
      body: `This is an openly made-up story. A teenager who loved video games wanted to make one, and every week he asked his uncle, a watch repairman, which programming language was best. His uncle never answered. Instead he gave him an old wind-up clock and a set of tiny screwdrivers and told him to take it apart, put it back together, and tell him why it ran. It took the boy three weekends and two lost springs. When the clock ticked again, the uncle smiled and said that now he could ask about languages, because now he knew there is always something turning underneath. The boy kept the clock on his desk all through college, and taped a verse inside its back: {{kjv:Luke 6:48|digged deep, and laid the foundation on a rock}}`,
      verse: 'Luke 6:48',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The bridge that was not checked',
      body: `This is an openly made-up story. In a river town in Kenya, a young engineer was asked to design a footbridge for schoolchildren. He copied the plans from another bridge he found online and changed the length to fit, without working out the loads himself. An older engineer reviewing the plans asked him why the beams were that size. He could not say. She sent him back to the beginning and sat with him every evening for a month until he could explain every number. The bridge they built has carried children through twenty rainy seasons. On the plaque at one end, the town carved the verse she had given him: {{kjv:Proverbs 24:27|Prepare thy work without, and make it fit for thyself in the field; and afterwards build thine house}}`,
      verse: 'Proverbs 24:27',
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What did the wise builder do in Luke 6:48?',
        options: ['Digged deep, and laid the foundation on a rock', 'Built quickly on sand', 'Bought a finished house'],
        answer: 0,
        explain: 'The foundation decided the outcome. {{kjv:Luke 6:48}}',
      },
      {
        q: 'What does Proverbs 24:27 say to do before you build your house?',
        options: ['Prepare thy work without', 'Hire a crowd', 'Nothing'],
        answer: 0,
        explain: 'The order of the work. {{kjv:Proverbs 24:27}}',
      },
      {
        q: 'What kind of workman does 2 Timothy 2:15 describe?',
        options: ['One that needeth not to be ashamed', 'One who hurries', 'One who hides his work'],
        answer: 0,
        explain: 'Approved work. {{kjv:2 Timothy 2:15}}',
      },
      {
        q: 'How is a house builded, according to Proverbs 24:3?',
        options: ['Through wisdom', 'Through luck', 'Through debt'],
        answer: 0,
        explain: 'Wisdom builds. {{kjv:Proverbs 24:3}}',
      },
      {
        q: 'With what did Yahweh fill Bezaleel in Exodus 31:3?',
        options: ['Wisdom, understanding and knowledge', 'Gold only', 'Fear'],
        answer: 0,
        explain: 'Filled before building. {{kjv:Exodus 31:3}}',
      },
      {
        q: 'What does 1 Corinthians 3:13 say will try every man’s work?',
        options: ['The fire', 'The crowd', 'Time alone'],
        answer: 0,
        explain: 'Every work is tested. {{kjv:1 Corinthians 3:13}}',
      },
      {
        q: 'What sharpeneth iron, in Proverbs 27:17?',
        options: ['Iron', 'Wood', 'Water'],
        answer: 0,
        explain: 'Review makes the builder better. {{kjv:Proverbs 27:17}}',
      },
      {
        q: 'What does Luke 14:28 say a builder does first?',
        options: ['Counteth the cost', 'Starts digging blindly', 'Asks a stranger'],
        answer: 0,
        explain: 'Count, then build. {{kjv:Luke 14:28}}',
      },
      {
        q: 'What does Psalms 127:1 say of building without Him?',
        options: ['They labor in vain who build it', 'It lasts forever', 'It is always fine'],
        answer: 0,
        explain: 'Why He allows what we build to break. {{kjv:Psalms 127:1}}',
      },
      {
        q: 'What does Hebrews 12:27 say remains after the shaking?',
        options: ['Those things which cannot be shaken', 'Nothing', 'Only the shaken things'],
        answer: 0,
        explain: 'The unshakable remains. {{kjv:Hebrews 12:27}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Luke 6:47-49 and Proverbs 24:27 aloud before you say a word about computers. Then ask the room: what is one thing you use every day that you could not explain underneath?
MINUTES 0 TO 10 - THE TWO BUILDERS. Matthew 7:24-26; Luke 6:48. Name week 137 and L555.
MINUTES 10 TO 20 - DIG TO ROCK. Exodus 31:3; 1 Kings 7:14; Proverbs 24:3-4.
MINUTES 20 TO 30 - THE ORDER. Proverbs 24:27; Luke 14:28; 1 Corinthians 3:10-12.
MINUTES 30 TO 40 - ONE REAL THING. 1 Corinthians 3:13; Proverbs 27:17; 12:1; Matthew 25:21; Ecclesiastes 9:10; 2 Timothy 2:15.
MINUTES 40 TO 50 - WHY HE ALLOWS IT. Psalms 127:1; Hebrews 12:27.
MINUTES 50 TO 60 - WEIGHED, AND THE CLOSE. John 1:29.`,
    talkingPoints: [
      `Dig deep to rock (Luke 6:48).`,
      `Prepare, then build (Proverbs 24:27).`,
      `A workman unashamed (2 Timothy 2:15).`,
      `Built by Wisdom (Proverbs 24:3).`,
      `Iron sharpeneth iron (Proverbs 27:17).`,
      `Tried by fire (1 Corinthians 3:13).`,
    ],
    discussionPrompts: [
      `What layer underneath your work have you never learned?`,
      `Why do people argue about tools before they understand the material?`,
      `What one real thing could you build that someone else would depend on?`,
      `Who checks your work, and do you welcome it?`,
    ],
  },
  prayer: `Yahweh, You filled the builders of Your house with Wisdom, Understanding and Knowledge before they built. Give us patience to dig deep, humility to learn the layer underneath, and faithfulness to build one thing well. Let others sharpen us, and let the fire find our work built on rock. Thank You for Jesus, the Lamb of Yahweh, the foundation no one else can lay. In Jesus’ Name, Amen.`,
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
    `// sov${WEEK} - ${TITLE} (DR-2198).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    '// App lesson row 6336586b-24f9-49b4-91d8-45a4e11813f9, a career explainer on systems programming; the speaker’s figures reported, no company or product named.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
