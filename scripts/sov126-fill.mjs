// =============================================================================
// sov126-fill - build Sovereign A.I. week 126 as its own file (DR-1917)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. An app lesson row sent through the Research page
// lesson door, 082adc70-d145-4e67-a8c9-89f0af6fe639: machine captions of a
// public video by a PCI DSS career coach (YouTube Fh7n1mwXHLM) on the
// company-sponsored PCI Internal Security Assessor credential and the
// transferable skills that lead to it. His paid community pitch was stripped
// before it reached us and is never promoted here.
//
// THE NUMBER. Main tops at week 124; week 125 rides this branch before it.
// This build claimed reserve/sov126 with an empty lease on 2026-12-15.
//
// ONE TEACHING, ONE LESSON (DR-0610). No lesson in app/src/lib or record in
// docs/decisions teaches PCI DSS or GRC auditing. Week 127, from the same
// creator, is the hands-on firewall audit; this week is the road to the work
// and the gifts a person already carries. Each names the other; neither
// re-teaches the other.
//
// TRUST BUT VERIFY (DR-0190 / DR-0100 / DR-0076 section 8). DOCUMENTED through
// search results of the council's own pages on 2026-12-15
// (pcisecuritystandards.org): the council was formed by the five card brands;
// the ISA credential is held only by employees of a sponsor company that
// applies and pays for them; a fundamentals course comes first; ISAs requalify
// every twelve months; an ISA cannot perform a QSA's assessment. REPORTED, the
// coach's own: the posting and its pay range, his fourteen years without a
// layoff, the training price, and the people he says made the move. OUR
// INFERENCE from the council's model: the sponsor pays for the credential, so
// the road runs through being hired first. MEASURED in this repository:
// app/src/lib/poetech-plus.js:8-10 says the app moves no money and holds no key;
// the card processor holds the card, so no card number touches our app.
// re-review: 2027-03-15.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 126;
const ADDED = '2026-12-15';
const HELD = [];
const ID = 'sov126-a-mans-gift-maketh-room-for-him';
const TITLE = 'A man’s gift maketh room for him - the card-security assessor, and the gifts you already carry';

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
const REVIEW = 're-review: 2027-03-15';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. DOCUMENTED, read through search results of the council’s own pages: the PCI Security Standards Council was formed by the five card brands; its Internal Security Assessor credential is held only by employees of a sponsor company, which applies for them and pays the training; a fundamentals course comes first; an assessor requalifies every twelve months; and an internal assessor may not perform the outside assessor’s audit. REPORTED, and only the coach’s own: the job posting and its pay of about ninety-seven to one hundred twenty-five thousand dollars, his fourteen years without a layoff, the training price, and the people he says made the move. OUR INFERENCE from the council’s model: because the sponsor pays for the credential, the road runs through being hired first. MEASURED in our own house: our checkout holds no key and moves no money; the card processor holds the card, so no card number touches our app. The coach’s paid community is not promoted here. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. Some things we checked. A group made by the card companies sets the rules. A worker can only earn this badge if a company signs them up. Some things a man told us. He told us how much money the job pays. That is his number, not ours. So we say he told us. Our own app never keeps anyone’s card number. A safe company keeps it. We will look again later. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Checked on the council’s own pages: the card brands formed the council, and the internal assessor credential is only for employees of a company that signs them up and pays. Reported by the coach only, not checked: the pay range, his story, and the success stories. Our own app never stores a card number; the payment company does. We do not promote the coach’s paid group. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Documented on the council’s pages: five card brands formed it; the internal assessor credential requires a sponsor employer that applies and pays; a fundamentals course first; requalify every year; no outside audits. Reported, the coach’s alone: the posting and pay, his layoff record, the training price, the success stories. Our inference: get hired first. Measured in our repo: our checkout holds no key and moves no money, so no card number touches the app. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. From the council’s own pages, read through search results, we can state that the PCI Security Standards Council was formed by the five card brands; that its Internal Security Assessor credential is granted only to employees of a sponsoring company, which applies and pays on their behalf; that a fundamentals course precedes it; that the credential is renewed each year; and that an internal assessor may not conduct the outside assessor’s audit. The salary figures, the coach’s account of his own career and the success stories are his, and are reported, not confirmed. From the council’s model we infer that the road runs through employment first. In our own records, the checkout holds no key and moves no money; the card processor keeps every card, so no card number passes through this application. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - what is one thing people say you are good at that is not on any report card - and listen all the way to the end before you add a word; have them retell it in their own words, then teach them one verse, Proverbs 18:16. Children, ask your mother, your father or a grandparent what skill from their first job they still use today; hear the whole story before you reply, then retell it back to them in your own words. Then ask a friend this: what gift do you see in me that I might not see. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - what are you good at helping people with - and listen all the way to the end before you talk; have them say it back in their own words, then teach them one verse, Proverbs 18:16. Children, ask your mom or your dad or your grandma about the first job they ever had. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: what is something you are good at. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - what do you do that makes hard things clear for other people - and listen all the way to the end; have them retell the answer in their own words, then teach them one verse, Proverbs 22:29. Children, ask your mom, your dad or a grandparent how they learned the work they do, and hear the whole of it before you answer; then retell it in your own words. Then ask a friend this: what gift do you see in me. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your son or daughter one open question today - what job would use the things you are already good at - and listen to the end before you advise; have them retell it, then teach one verse, Proverbs 18:16. Teens, ask your mom, your dad or a grandparent how they got their first real job, and hear all of it; retell it back in your own words. Then ask a friend this: what skill could we practice together this month. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents and parents, sit with a child or grandchild this week and ask one open question - which of your gifts do you want to put to work - and listen to the end before you counsel; ask them to retell your answer, then teach them one verse, Proverbs 22:29. Children and grandchildren, ask your parents or grandparents what work they were trained for on the job, and what they carried from one trade to the next; hear all of it and retell it in your own words. Then ask a friend of your own age this: whom can we help find the room their gift will make. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
};

// -----------------------------------------------------------------------------
// The adult lesson
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE WORD FIRST. Before any word about jobs or salaries, hear how Yahweh opens doors: {{kjv:Proverbs 18:16}} The gift comes first, and the room follows. And hear what diligence does: {{kjv:Proverbs 22:29}} Skill and faithfulness carry a person into rooms they did not expect to enter.`,
  `WHAT WAS SENT. A career coach who works in card-payment security made a short video about one credential. Large companies that take credit cards must protect the card data under a standard called PCI DSS. Some of them hire people and then pay for those people to become Internal Security Assessors, who check the company against the standard from the inside. He says the credential took him from the help desk into security, and that the work holds up through layoffs because a company that fails the standard can lose the right to take cards, which is its revenue. He shows a real posting that asks a new hire to earn the credential within six months.`,
  `THE ROAD RUNS THROUGH THE HOUSE. The council’s own pages confirm the shape of it: no one earns this credential alone; a sponsor company applies for its employee and pays. That is the Joseph pattern. Joseph was not handed a title from outside. He served well inside a house first: {{kjv:Genesis 39:4}} Later Pharaoh saw the same gift: {{kjv:Genesis 41:39}} Promotion from within is still how a lot of trust is built. Do the work in front of you well, and let the house see it.`,
  `GIFTS THAT TRANSFER. The coach names tracks that need no coding: the auditor who reads policies and evidence against requirements, the risk analyst who maps where card data flows and explains it to leaders, the project manager who runs the audit calendar, and the help-desk worker who already solves problems and gives advice. He tells of a warehouse worker, a school teacher and a cashier who made the move; those are his stories, and we pass them on as his. The principle under them is the Word’s own: {{kjv:Romans 12:6|Having then gifts differing according to the grace that is given to us}} {{kjv:1 Corinthians 12:4}} A teacher already explains. A cashier already balances. A help-desk worker already calms a frightened person and fixes the problem. Those gifts carry.`,
  `THE TRANSLATOR IN THE ROOM. The coach calls this role the bridge between the engineers and the leaders. Scripture has that job too. When Ezra read the law to the people, the Levites stood with him: {{kjv:Nehemiah 8:8}} They gave the sense. An assessor reads a dense standard and gives the sense to people who must act on it. That is a teaching gift, not a coding gift.`,
  `WHY THE WORK MATTERS. Card security is about trust between strangers. When you hand a card to a store, you trust them with your name and your money. Yahweh cares about honest dealing in trade: {{kjv:Proverbs 11:1}} And He calls a steward to know what is in his care: {{kjv:Proverbs 27:23}} A person who checks that a company keeps its promises is guarding the neighbor.`,
  `PRACTICE BEFORE THE TITLE. The coach’s three steps are to learn the twelve requirements in their six themes, to gain hands-on experience on your own (check that a screen locks after fifteen idle minutes, take a picture of the proof, and log it), and to learn to speak like an assessor. Next week, week 127, walks through that hands-on audit on a real firewall. {{kjv:Proverbs 24:27}} Prepare the work first.`,
  `A WORD ABOUT THE PROMISES. Any video that opens with a salary should be weighed: {{kjv:Proverbs 14:15}} The pay is real in some postings and not in others, and the coach sells a paid program we do not promote. {{kjv:Proverbs 28:20}} {{kjv:James 4:15}} Count the cost before you build: {{kjv:Luke 14:28}}`,
  `OUR OWN HOUSE. This app takes payments for one plan. It was built so that our side holds no key and moves no money: the card processor keeps the card, and no card number touches our servers. That choice keeps the hardest part of the standard where it belongs, with people whose whole work is guarding it.`,
  `CLOSE. {{kjv:Matthew 25:21}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} Every gift you carry came from Him.`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
GIFTS FROM YAHWEH. Yahweh gives every person gifts. Some people are good at helping. Some are good at explaining. Some are good at fixing things. The Bible says {{kjv:Proverbs 18:16|A man’s gift maketh room for him}} That means your gift can open a door for you.
CARDS AND SECRETS. Grown-ups pay at stores with cards. A card has secret numbers on it. Stores must keep those numbers safe. Some people have a job checking that stores keep them safe. They are like safety helpers.
A MAN WHO TOLD US. A man made a video about this job. He said he once worked at a help desk. He helped people fix their computers. Then he learned the safety rules. Now he checks big companies. He said companies pay to train their own workers for this job.
JOSEPH. Joseph worked in a big house. He did his work very well. So the boss put him in charge. {{kjv:Genesis 39:4|he made him overseer over his house}} Joseph did not start at the top. He started by doing good work.
EXPLAINING IS A GIFT. Long ago, people read Yahweh’s law out loud. Helpers explained it so people could understand. {{kjv:Nehemiah 8:8|gave the sense, and caused them to understand the reading}} The safety helpers do that too. They explain hard rules in easy words.
BE CAREFUL. Some videos promise lots of money. Do not believe everything right away. {{kjv:Proverbs 14:15|the prudent man looketh well to his going}} That means think first.
DO GOOD WORK. Working hard opens doors. {{kjv:Proverbs 22:29|Seest thou a man diligent in his business? he shall stand before kings}} Do your chores well. Do your school work well. Yahweh sees.
OUR APP. Our app never keeps anyone’s card number. A safe company keeps it. That keeps people safe.
YOUR GIFT TODAY. What are you good at? Maybe you are kind to new kids. Maybe you are good at sharing. Maybe you explain games well. Those are gifts. Use one today.
JESUS. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} Every good gift comes from Him.
A PRAYER FOR TODAY. Yahweh, thank You for my gifts. Help me use them well. Amen.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
START WITH THE WORD. {{kjv:Proverbs 18:16}} Your gifts open doors. {{kjv:Proverbs 22:29}} Doing good work carries you further than you think.
THE JOB. When you pay with a card, the store has to protect your card number. A set of rules called PCI DSS says how. Big companies hire people to check that they follow the rules. A career coach made a video about one badge, the Internal Security Assessor. You cannot buy it on your own. A company has to hire you, sign you up and pay for it. That is on the rules group’s own website.
WHY IT LASTS. The coach says this work survives layoffs, because a company that breaks the rules can lose the right to take cards, and then it cannot make money. That is his claim, and it makes sense, but test it before you build a life on it.
JOSEPH STARTED INSIDE. Joseph served in a house so well that {{kjv:Genesis 39:4|he made him overseer over his house}} Later Pharaoh said {{kjv:Genesis 41:39|there is none so discreet and wise as thou art}} Trust is earned inside first.
YOUR GIFTS COUNT. The coach says you do not need to code. Teachers explain. Cashiers balance. Help-desk workers solve problems and calm people down. {{kjv:Romans 12:6|Having then gifts differing according to the grace that is given to us}} Those gifts move from one job to another.
GIVING THE SENSE. When Ezra read the law, helpers {{kjv:Nehemiah 8:8|gave the sense, and caused them to understand the reading}} A good assessor does that with a hard rule book.
PRACTICE FIRST. The coach says practice on your own: check that a computer locks itself after fifteen minutes, take a screenshot, and write it down. Next week’s lesson, week 127, walks through a real check.
BE WISE ABOUT HYPE. {{kjv:Proverbs 14:15|The simple believeth every word: but the prudent man looketh well to his going}} A video that opens with a big salary is selling something. Weigh it.
WHY IT MATTERS. When your family pays at a store, they trust the store with their card. Yahweh cares about honest dealing: {{kjv:Proverbs 11:1|A false balance is abomination to the LORD: but a just weight is his delight}} People who check the rules protect families they will never meet. That is a way to love your neighbor.
START WHERE YOU ARE. You do not need this job yet. You need the habits under it. Be the person who reads the directions. Be the one who explains the game to the new kid. Be honest when you count. Those habits are the gift that makes room.
OUR APP. Our app never stores a card number. The payment company holds it.
JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}} and the Eternal Son. {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} He holds all things together. {{kjv:Colossians 1:17}} Every gift is from Him.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE WORD FIRST. {{kjv:Proverbs 18:16}} Gift first, then the room. {{kjv:Proverbs 22:29}} Diligence gets you into rooms you never planned on.
THE ROLE. PCI DSS is the security standard for anyone who takes card payments. A company that fails it can face fines or lose the right to process cards. Inside big merchants, an Internal Security Assessor checks the company against the standard. The council’s own pages say the credential goes only to employees of a sponsor company that applies and pays. So you cannot earn it solo. You get hired, then trained.
THE PITCH, WEIGHED. A coach’s video says one posting pays ninety-seven to one hundred twenty-five thousand dollars and that the work survives layoffs. Those are his claims. He also sells a paid program, which we do not promote. {{kjv:Proverbs 14:15}} {{kjv:Proverbs 28:20|he that maketh haste to be rich shall not be innocent}}
THE JOSEPH ROUTE. Joseph earned trust inside a house: {{kjv:Genesis 39:4|he made him overseer over his house}} Pharaoh later said {{kjv:Genesis 41:39|there is none so discreet and wise as thou art}} Sponsor-first credentials work the same way. Be excellent where you are.
TRANSFERABLE GIFTS. The tracks he lists need no code: auditor, risk analyst, project manager, help desk moving up. A teacher explains, a cashier reconciles, a help-desk tech troubleshoots under pressure. {{kjv:Romans 12:6|Having then gifts differing according to the grace that is given to us}} {{kjv:1 Corinthians 12:4}}
GIVE THE SENSE. The assessor translates between engineers and leaders. In Nehemiah, the Levites {{kjv:Nehemiah 8:8|gave the sense, and caused them to understand the reading}} That is the job.
WHY IT MATTERS. Card data is trust between strangers. {{kjv:Proverbs 11:1}} Checking that a company keeps its word protects your neighbor.
BUILD PROOF. His three steps: learn the twelve requirements in six themes, get hands-on reps on your own gear with screenshots as evidence, and learn to talk like an assessor. Week 127 is the hands-on walkthrough. Before you spend money on any course, sit down and count the cost, like the builder of a tower: {{kjv:Luke 14:28|counteth the cost}} Ask what the job really asks for, who pays for the training, and how long it takes.
START NOW. You are not going to be an assessor at sixteen. But you can build the habits now. Read the instructions before you start. Explain hard things to younger kids. Keep honest counts at your job. Keep a log of what you fixed and how. Those are the same skills, just smaller. {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}}
OUR STACK. Our checkout holds no key and moves no money. The processor holds every card. That was a choice. It keeps the riskiest data with people whose whole job is guarding it.
JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} Every gift is His.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE WORD BEFORE THE WORK. {{kjv:Proverbs 18:16}} Yahweh’s pattern is that the gift precedes the opportunity. {{kjv:Proverbs 22:29}} Faithful skill has a way of bringing a person before those they never expected to serve.
THE OCCASION. A coach who works in card-payment security published a short video about the Internal Security Assessor credential. Every business that accepts payment cards is bound by a standard, PCI DSS, set by a council the card brands formed, and a business that fails it may be fined or lose the ability to accept cards. Large merchants therefore employ people to assess their own compliance from within. The council’s pages confirm that this credential is granted only to employees of a sponsoring company, which applies and pays on their behalf. The way in, accordingly, is through employment first.
THE PATTERN OF JOSEPH. Joseph did not receive his authority from outside. He served faithfully, and his master saw it, and {{kjv:Genesis 39:4|he made him overseer over his house, and all that he had he put into his hand}} Years later Pharaoh judged that {{kjv:Genesis 41:39|there is none so discreet and wise as thou art}} Trust is still commonly built within a household before it is recognized by title.
GIFTS THAT CARRY FROM ONE CALLING TO ANOTHER. The coach describes several roles requiring no programming: the auditor who compares policy and evidence against requirements, the analyst who traces where card data flows and explains it to leadership, the manager who keeps the yearly assessment on schedule, and the help-desk worker whose counsel rises to the executive level. He tells of a teacher, a cashier and a warehouse worker who made such moves; these are his accounts. The principle is Scripture’s: {{kjv:Romans 12:6|Having then gifts differing according to the grace that is given to us}} Many in middle and later life carry exactly these gifts of explanation, care and accuracy.
THE OFFICE OF GIVING THE SENSE. In Ezra’s day the Levites {{kjv:Nehemiah 8:8|read in the book in the law of God distinctly, and gave the sense, and caused them to understand the reading}} An assessor who renders a dense standard intelligible to those who must act upon it performs a similar service.
A CAUTION. Claims of salary deserve weighing, and the coach also sells a paid program which we do not commend. {{kjv:Proverbs 14:15}} {{kjv:Proverbs 28:20}} Count the cost before building: {{kjv:Luke 14:28}} Next week, week 127, examines the practical work of an assessment.
OUR OWN PRACTICE. This application accepts payment for one plan, yet holds no key and moves no money; the card processor retains every card.
THE CLOSE. {{kjv:Matthew 25:21}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}}
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent a lesson row through the Research page door: a career coach’s video on the company-sponsored card-security assessor credential, and the everyday gifts that lead to it.
THE WORD FIRST. {{kjv:Proverbs 18:16}} {{kjv:Proverbs 22:29}}
THE BRIGHT LINE. Gifts and diligence open doors; hype does not. Weigh every promise of pay, and serve faithfully where you are.
PLACEMENT. Sovereign A.I., week 126, because the people who guard a house’s data are part of running its own systems; week 127 is the hands-on audit.
CLOSE. {{kjv:Matthew 25:21}} Jesus, the Lamb of Yahweh and the Eternal Son, gave every gift.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 126 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One gift you use at work that is not in your job title. One standard or rule book you could learn to explain to others. One claim about pay you heard this year, and how you would check it. {{kjv:Proverbs 18:16}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Proverbs 18:16}} {{kjv:Proverbs 22:29}} {{kjv:Genesis 39:4}} {{kjv:Nehemiah 8:8}} {{kjv:Proverbs 14:15}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own work.
First, read Genesis 39:1-6 and 41:37-41. Write down what Joseph did before anyone gave him a title.
Second, read Nehemiah 8:1-8. Write one sentence on what it means to give the sense.
Third, read Romans 12:3-8. List three gifts you carry that are not in your job title.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the gift. Name the gift people already come to you for.
Two: the standard. Choose one public standard or rule book in your field and plan to read one section.
Three: the proof. Choose one small hands-on check you can do on your own device and record.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Read the section and explain it to someone in plain words.
Do the hands-on check, take a picture of the proof, and write down what you found.
At the end of the week, answer three questions to the person who is asking. What gift did you use? What did you explain? What proof did you keep?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `A lesson row sent through the Research page door, answered from the Word: a career road into card-security assessment, taught by its principle, not its hype.`,
    `The hour opens at Proverbs 18:16 and 22:29, before any word about jobs or pay: {{kjv:Proverbs 22:29|he shall stand before kings}}`,
    `The sponsor-first credential, confirmed on the council’s own pages, read through Joseph (Genesis 39:4; 41:39).`,
    `Romans 12:6 and 1 Corinthians 12:4 for gifts that carry from one calling to another.`,
    `Nehemiah 8:8 for the translator’s work: {{kjv:Nehemiah 8:8|caused them to understand the reading}}`,
    `Proverbs 11:1 and 27:23 for why guarding card data guards the neighbor.`,
    `Proverbs 14:15, 28:20 and Luke 14:28 for weighing the salary promises; the paid program is not promoted.`,
    `Our own house: our checkout holds no key and moves no money. {{kjv:Proverbs 11:1|a just weight is his delight}}`,
    `Week 127 named as the hands-on audit; neither week re-teaches the other.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, the giver of every gift.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Nehemiah 8:8',
      title: 'The lunch lady who read the manual',
      body: `This is an openly made-up story. Ms. Dorothy ran the school cafeteria for nineteen years. When the district bought a new point-of-sale system, the kind where students tap a card for lunch, nobody could figure out the manual. The tech man from downtown explained it in words nobody understood. Ms. Dorothy took the manual home. She read it twice, with a highlighter and a cup of tea. The next morning she made a one-page sheet with big letters: tap here, if it beeps twice do this, never write a card number down, lock the screen when you step away. The other lunch ladies loved it. So did the principal. The district heard about the sheet and asked her to train the other eleven schools. Then they asked her to help check that every school followed the rules. She laughed and said she was just a lunch lady. The principal said no, Dorothy, you are the one who gives the sense. She did not know that was in the Bible until her pastor showed her: they gave the sense, and caused them to understand the reading. (Nehemiah 8:8)`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Genesis 39:4',
      title: 'The bookkeeper of the trading house',
      body: `This is an openly made-up story, told with respect for the trading houses of the old Silk Road, where caravans crossed from China to Persia and a merchant’s seal was his whole reputation. In the city of Samarkand a young man named Daniyar was hired as a porter at a great trading house. He carried bales. But he noticed things. He noticed when the counts did not match the seals, and he told the steward quietly, never to shame anyone. The steward began to give him the tally sheets to check. After three years the master of the house made him keeper of the seals, the one who checked every bale against its record before it left the gate, because the house’s name traveled with every bale. Some envied him and said he had climbed by flattery. But the old steward said: he climbed by counting true when nobody was watching. Daniyar never forgot that he had begun by carrying bales. He kept a verse on the wall of the counting room: he made him overseer over his house, and all that he had he put into his hand. (Genesis 39:4)`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What does Proverbs 18:16 say a man’s gift does?',
        options: ['Makes him rich at once', 'Maketh room for him, and bringeth him before great men', 'Keeps him hidden'],
        answer: 1,
        explain:
          'The gift comes first and the room follows. Yahweh opens doors through the gifts He gives. {{kjv:Proverbs 18:16|bringeth him before great men}}',
      },
      {
        q: 'According to the council’s own pages, how does a person earn the Internal Security Assessor credential?',
        options: ['Alone, by paying for a test', 'As an employee of a sponsor company that applies and pays', 'By watching videos'],
        answer: 1,
        explain: 'That is documented on the council’s pages. The road runs through being hired first. {{kjv:Proverbs 24:27|Prepare thy work without}}',
      },
      {
        q: 'How did Joseph come to be overseer of Potiphar’s house (Genesis 39:4)?',
        options: ['He bought the office', 'He found grace and served well, and was put in charge', 'He was born to it'],
        answer: 1,
        explain:
          'Trust was built inside the house first, the same pattern a sponsor-first credential follows. {{kjv:Genesis 41:39|there is none so discreet and wise as thou art}}',
      },
      {
        q: 'What did the Levites do in Nehemiah 8:8?',
        options: ['Hid the law', 'Read it distinctly, gave the sense, and caused the people to understand', 'Changed the law'],
        answer: 1,
        explain: 'An assessor who explains a hard standard to the people who must act on it does the same work. {{kjv:Nehemiah 8:8|gave the sense}}',
      },
      {
        q: 'Which of these does the coach say can transfer into this work without coding?',
        options: ['Only a computer science degree', 'Explaining, balancing, troubleshooting and calming people', 'Nothing transfers'],
        answer: 1,
        explain:
          'Romans 12:6 names gifts differing according to grace. A teacher, a cashier and a help-desk worker carry real gifts. {{kjv:1 Corinthians 12:4|Now there are diversities of gifts, but the same Spirit}}',
      },
      {
        q: 'Why does guarding card data matter to a believer?',
        options: ['It does not', 'It is honest dealing that guards the neighbor (Proverbs 11:1; 27:23)', 'Only because of fines'],
        answer: 1,
        explain:
          'A just weight is Yahweh’s delight, and a steward knows the state of what is in his care. {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}}',
      },
      {
        q: 'What does Proverbs 14:15 teach about a video that opens with a big salary?',
        options: ['Believe it all', 'The prudent man looketh well to his going', 'Ignore all careers'],
        answer: 1,
        explain:
          'The pay figures are the coach’s own claims, and he sells a paid program we do not promote. Weigh them. {{kjv:Proverbs 28:20|A faithful man shall abound with blessings}}',
      },
      {
        q: 'What hands-on check does the coach suggest practicing on your own?',
        options: ['Hacking a store', 'Checking a screen locks after fifteen idle minutes, and keeping a picture as proof', 'Buying a certificate'],
        answer: 1,
        explain:
          'Practice and evidence come before the title. Week 127 walks through a real check. {{kjv:Ecclesiastes 9:10|Whatsoever thy hand findeth to do, do it with thy might}}',
      },
      {
        q: 'How does this app handle card numbers?',
        options: ['It stores them', 'Its checkout holds no key and moves no money; the card processor holds the card', 'It emails them'],
        answer: 1,
        explain: 'That keeps the hardest part of the standard with people whose whole work is guarding it. {{kjv:Proverbs 11:1|a just weight is his delight}}',
      },
      {
        q: 'What does the master say in Matthew 25:21 to the faithful servant?',
        options: ['You are done', 'Thou hast been faithful over a few things, I will make thee ruler over many things', 'Go away'],
        answer: 1,
        explain:
          'Faithfulness in the small work comes first. Jesus, the Lamb of Yahweh, gave every gift we use. {{kjv:James 4:15|If the Lord will, we shall live, and do this, or that}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Proverbs 18:16 and 22:29 aloud before you say a word about jobs. Then ask the room: what gift do people come to you for?
MINUTES 0 TO 10 - THE GIFT AND THE ROOM. Proverbs 18:16; 22:29.
MINUTES 10 TO 20 - THE OCCASION. The coach’s video, the standard and the sponsor-first credential, documented and reported kept apart.
MINUTES 20 TO 30 - JOSEPH INSIDE THE HOUSE. Genesis 39:4; 41:39.
MINUTES 30 TO 40 - GIFTS THAT CARRY, AND GIVING THE SENSE. Romans 12:6; 1 Corinthians 12:4; Nehemiah 8:8.
MINUTES 40 TO 50 - WHY IT MATTERS, AND WEIGHING THE HYPE. Proverbs 11:1; 27:23; 14:15; 28:20; Luke 14:28. Name week 127.
MINUTES 50 TO 60 - OUR HOUSE AND THE CLOSE. The checkout holds no card. Close with Matthew 25:21, John 1:29, John 3:16, Hebrews 1:8 and Colossians 1:17.`,
    talkingPoints: [
      `A man’s gift maketh room for him (Proverbs 18:16).`,
      `A man diligent in his business shall stand before kings (Proverbs 22:29).`,
      `He made him overseer over his house (Genesis 39:4).`,
      `Gifts differing according to the grace given (Romans 12:6).`,
      `They gave the sense (Nehemiah 8:8).`,
      `A false balance is abomination (Proverbs 11:1).`,
      `The prudent man looketh well to his going (Proverbs 14:15).`,
      `Faithful over a few things (Matthew 25:21).`,
    ],
    discussionPrompts: [
      `What gift do people come to you for that is not in your title?`,
      `Where could you serve faithfully inside a house before any title comes?`,
      `What hard rule book could you learn to explain plainly?`,
      `How do you weigh a video that promises a salary?`,
      `Why is guarding a stranger’s card number an act of love?`,
      `What small hands-on proof could you build this month?`,
    ],
  },
  prayer: `Yahweh, every gift we carry came from You. Make room for the gifts You have given us, and make us diligent in the work in front of us, as Joseph was in a house not his own. Give us the patience to learn hard things and the grace to give the sense of them to others. Keep us prudent when we hear promises of gain, and faithful in honest dealing with every stranger’s trust. Thank You for Jesus, the Lamb of Yahweh, who gave us every gift. In Jesus’ Name, Amen.`,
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
    `// sov${WEEK} - ${TITLE} (DR-1917).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    '// App lesson row 082adc70-d145-4e67-a8c9-89f0af6fe639, a career coach video; the council model documented, his claims reported.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
