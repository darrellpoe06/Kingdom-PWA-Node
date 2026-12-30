// =============================================================================
// sov146-fill - build Sovereign A.I. week 146 as its own file (DR-2554)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. Darrell sent a video through the app's Research lesson
// door; app lesson row 3f089b09-65ef-4c97-a56a-648b71c625ed. A speaker on the
// channel Founding Engineer (no name or pronouns stated: they/them) describes two
// experimental programming languages built to help prove code correct: one from
// the team behind a coding tool, one an AI company released as a research preview.
// The machine captions hear the names several ways; neither is named in a reader
// place.
//
// PLACEMENT. Technology work, so Sovereign A.I., week 146, its own file (DR-1830).
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). The material was run through
// infra/nas-lesson-parity/fixes/verse_retrieval.py before any verse was chosen. Of
// its candidates the lesson teaches Luke 6:48, Deuteronomy 25:13, Leviticus 19:35,
// Proverbs 20:10 and 1 Corinthians 3:11, beside the intake's (1 Thessalonians 5:21;
// Matthew 7:24-27; Proverbs 11:1, 20:10; Deuteronomy 19:15; Proverbs 14:15; Luke
// 16:10). The rest come from the Word's own usage: Matthew 5:37; Proverbs 18:17;
// Acts 17:11; Ecclesiastes 7:27, 5:5; Numbers 30:2; Psalms 15:4; Deuteronomy 29:29;
// Proverbs 21:2, 16:2, 25:2; John 1:29.
//
// CARE (DR-0076, DR-0100). Every feature, name and claim about both projects is the
// speaker's report, not proven here. The page arithmetic (535 rows at 25 a page) is
// our own and shown. One project comes from the company whose AI helped make this
// lesson; that is said plainly in every band, and the scale is kept even. No
// project, company, language or coding tool is named in a reader place.
//
// ONE TEACHING, ONE LESSON (DR-0610). Named, not re-taught: weeks 77, 9, 36, 141, 37
// and 143. NEW HERE: a test checks the cases you chose, a property checks a rule over
// every case, a proof holds only under what was stated.
//
// re-review: 2027-03-30.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 146;
const ADDED = '2026-12-30';
const HELD = [];
const ID = 'sov146-at-the-mouth-of-two-witnesses';
const TITLE = 'At the mouth of two witnesses - a test, a rule over every case, and a proof that holds only under what was stated';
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

const REVIEW = 're-review: 2027-03-30';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED, not proven: every feature, name and claim about the two projects, from the speaker in machine captions that hear the names several ways; no project, company or coding tool is named here. The page arithmetic is our own and is shown. One of the two projects comes from an AI company, and this lesson was made with help from that company's AI, so we have kept an even scale. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. The facts about the two new languages come from a video, and we have not checked them. The page math is ours, and we showed it. One of the languages comes from a company, and this lesson was made with help from that company's computer helper, so we tried hard to be fair. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Everything about the two projects comes from the video and is not checked here; the captions even hear the names different ways, so we name neither. The page math is ours. This lesson was made with help from that same company's AI, so we tried to keep an even scale. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Every feature and claim about both projects is the speaker's report, not proven by us, and no project or company is named. The page arithmetic is ours. This lesson was built with help from that company's AI, the company behind one of the projects, so it aims for an even scale. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The features and claims of both projects are the speaker's report in machine captions, not proven, and neither project nor company is named. The page arithmetic is our own. This lesson was built with help from that company's AI, the company behind one of the projects, and it has tried to keep an even scale. ${REVIEW}.`,
};

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, ask your children how they check their own homework before they call it done, and read 1 Thessalonians 5:21 together. Ask your parents or grandparents how a good craftsman they knew made sure the work was right. Read Matthew 7:24 with a friend and talk about what your own work is built on.`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your children how they know an answer is right, and read 1 Thessalonians 5:21 together. Ask your parents how they check their work. Read Matthew 7:24 with a friend and talk about building on a rock.`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your kids how they test a math answer, and read 1 Thessalonians 5:21 together. Ask your parents how they make sure a job is done right. Read Proverbs 11:1 with a friend and talk about a fair measure.`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your children what it would mean to prove a rule instead of trying a few examples, and read 1 Thessalonians 5:21 together. Ask your parents or grandparents how they checked work that mattered. Read Deuteronomy 19:15 with a friend and talk about two witnesses.`,
  senior: `TALK ABOUT IT TOGETHER. Parents and grandparents, ask your children and grandchildren how they know a machine's answer is right, and read 1 Thessalonians 5:21 together. Ask your parents, if they are living, or an older friend how a master craftsman checked the work. Read Matthew 7:24 with a friend and talk about the rock under your own work.`,
};

const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE ISSUE. Machines now write much of our code, and code that runs is not always code that is right. How does a builder know a program does what was promised, and how much is a proof really worth?`,
  `WHAT DOES KING JESUS SAY? Jesus ended His sermon with two builders: {{kjv:Matthew 7:24}} {{kjv:Matthew 7:26|a foolish man, which built his house upon the sand}} He taught that the small things show the large: {{kjv:Luke 16:10}} And He asked for plain promises: {{kjv:Matthew 5:37|let your communication be, Yea, yea; Nay, nay}}`,
  `WHAT WAS REPORTED. On the channel Founding Engineer, a speaker who gives no name or pronouns describes two experimental programming languages built to help prove code correct: one from the team behind a coding tool, one an AI company released as a research preview. A compiler, the program that turns written code into instructions a computer runs, catches some mistakes first; a test checks the cases we choose; formal verification, a formal proof, tries to establish a stated property under stated assumptions. One well-known language, given the number 10 and the text 10, returns the text 1020. Instead of a garbage collector, the part of a system that frees memory a program no longer uses, one new language checks who owns each piece of memory before it runs. Functions declare the services they need so tests can supply safe stand-ins. Property-based testing, which checks a rule over many generated cases, finds the missed case and shrinks it. Model checking walks every state of a small model, such as an airlock whose two doors must never open together. A precondition, what must hold before a function runs, and a postcondition, what it promises after, become things a checker must prove. Both projects, the speaker warns, are early research and not for production use.`,
  `THE ARITHMETIC, TESTED. The speaker's page example holds. 535 rows at 25 rows a page: 535 divided by 25 is 21.4. Whole-number division gives 21, but 21 pages hold only 525 rows, so 10 rows are lost. Twenty-two pages hold 550 rows, enough for all 535. The rule the test checks, pages times page size is at least the number of rows, is true, and 21 pages break it.`,
  `THREE KINDS OF KNOWING. A compiler, a test, a property and a proof are different witnesses, and none replaces the others. The Word settles matters the same way: {{kjv:Deuteronomy 19:15|at the mouth of two witnesses, or at the mouth of three witnesses, shall the matter be established}} The first answer can look right until another looks closer: {{kjv:Proverbs 18:17}} {{kjv:Proverbs 14:15}} The Bereans heard even an apostle and still checked: {{kjv:Acts 17:11|searched the scriptures daily, whether those things were so}} {{kjv:1 Thessalonians 5:21}}`,
  `A JUST WEIGHT FOR EVERY INPUT. A program that treats 10 as a number in one place and as text in another is a measure that changes with what is put in. Yahweh asked for one measure: {{kjv:Proverbs 11:1}} {{kjv:Proverbs 20:10}} {{kjv:Deuteronomy 25:13}} {{kjv:Leviticus 19:35}} A property, checked over every generated case, is a way of asking whether the weight is just for all of them, not only the few we thought of: {{kjv:Ecclesiastes 7:27|counting one by one, to find out the account}}`,
  `A PROMISE BEFORE AND AFTER. A precondition and a postcondition are a promise written down: given this, I will do that. The Word takes promises seriously: {{kjv:Numbers 30:2|he shall not break his word, he shall do according to all that proceedeth out of his mouth}} {{kjv:Ecclesiastes 5:5}} {{kjv:Psalms 15:4|He that sweareth to his own hurt, and changeth not}} So promise only what you can keep, and prove what you promise.`,
  `ONLY AS GOOD AS WHAT WAS STATED. The speaker says the key phrase is under assumptions: a proof is only as good as what was specified, the checker that was trusted, and the world matching what was assumed. The Word draws the same line between what is revealed and what is not: {{kjv:Deuteronomy 29:29}} Our own work always looks right to us: {{kjv:Proverbs 21:2}} {{kjv:Proverbs 16:2}} So ask, of every proof, what exactly was proved.`,
  `NAMED, NOT RE-TAUGHT. Taught already: proving the words we hear (week 77), why verification matters when machines write (week 9), what a proof assistant settles (week 36), a rival judge and a plain check (week 141), a just weight that answers the same every time (week 37), and counting the cost before building (week 143). New here: a test checks the cases you chose, a property checks a rule over every case, and a proof holds only under what was stated.`,
  `WHY HE ALLOWS IT. Why does Yahweh allow faults that no one sees until they break? He made searching part of our calling: {{kjv:Proverbs 25:2}} The hidden fault is not hidden from Him: {{kjv:Proverbs 16:2|the LORD weigheth the spirits}} And He builds patience into His people, who must dig before they build: {{kjv:Luke 6:48|digged deep, and laid the foundation on a rock}}`,
  `WEIGHED BY THE WORD. The speaker is near His Ways in refusing to oversell: saying what is not proved, warning against production use, and asking what exactly has been proved (Ecclesiastes 5:5; Proverbs 14:15). The speaker's call for more than code that looks plausible is near the house on the rock (Matthew 7:24). The two projects are weighed only by what the speaker reports their makers released: both labeled their work experimental and named their gaps, which is near honest dealing (Proverbs 11:1). Whether either proves what it claims is not shown here.`,
  `THE CLOSE. Every foundation we test rests on One already laid: {{kjv:1 Corinthians 3:11}} Jesus, the Lamb of Yahweh, {{kjv:John 1:29}} is the rock His sayings build on.`,
];

const CHILD = `${TITLE}.
THE ISSUE. Computers now help write the programs we use. But a program that runs can still be wrong. How can people make sure it does what it should?
WHAT DOES KING JESUS SAY? Jesus told of {{kjv:Matthew 7:24|a wise man, which built his house upon a rock}} The rock kept the house safe in the storm. He also said {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}} That means being careful with small things matters.
WHAT HAPPENED. A person made a video about two new computer languages. A computer language is a way of writing instructions for a computer. These new languages try to help people prove a program is right, not just write it fast.
CHECKING IN DIFFERENT WAYS. A compiler is a program that turns written code into steps the computer can follow, and it catches some mistakes first. A test tries a few examples. A property test tries a rule on many, many examples. A proof tries to show the rule is always true, if the starting facts are true.
A PAGE PUZZLE. Say you have 535 rows to show, 25 on each page. If you only make 21 pages, they hold 525 rows. That leaves 10 rows out! You need 22 pages. A property test can find that mistake. It tries lots of numbers, not just one or two, so it finds the one that breaks.
A FAIR MEASURE. One computer language adds the number 10 and the text 10 and gets 1020 instead of 20. That is like a measuring cup that changes size. The Bible says {{kjv:Proverbs 11:1|a just weight is his delight}} Just means fair and true. Yahweh likes measures that are always the same.
TWO WITNESSES. The Bible says a matter is settled {{kjv:Deuteronomy 19:15|at the mouth of two witnesses}} A witness is someone who tells what is true. A test and a proof are like two witnesses.
CHECK BEFORE YOU TRUST. {{kjv:Proverbs 14:15|The simple believeth every word: but the prudent man looketh well to his going}} Prudent means careful and wise. {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}} Prove means test.
KEEP YOUR PROMISE. Some programs write down a promise: if this is true first, then I will do that. Jesus said let your yes be yes. Only promise what you can keep.
ONLY WHAT WAS SAID. A proof only proves what people wrote down to check. So we always ask, what did we really prove?
WHY DOES YAHWEH LET MISTAKES HIDE? Yahweh lets us search and learn. He sees every hidden mistake. He wants us to be patient and careful.
WEIGHED BY THE WORD. The person in the video was honest. They said these new languages are not ready yet. They told what was not proven. That is close to the Bible (Proverbs 14:15).
JESUS. Jesus, the Lamb of Yahweh {{kjv:John 1:29}}, is the rock we build on.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
THE ISSUE. AI now writes lots of code, and code that runs is not always right. How can builders know a program really does what it promises?
WHAT DOES KING JESUS SAY? Jesus said the one who hears and does His words is like {{kjv:Matthew 7:24|a wise man, which built his house upon a rock}} The other is {{kjv:Matthew 7:26|a foolish man, which built his house upon the sand}} He also said {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}} Small details, like one missing page, show whether the whole job was done with care.
WHAT WAS REPORTED. A speaker on a channel called Founding Engineer talks about two new programming languages. They are meant to help prove code is correct. One comes from the team behind a coding tool. An AI company released the other as a test version. The speaker explains three kinds of checks. A compiler turns code into instructions the computer runs and catches some mistakes first. A test checks the examples you pick. Formal verification, a formal proof, tries to show a rule is true under stated starting facts.
NEW IDEAS. Some languages use a garbage collector, a part of the system that cleans up memory the program no longer uses. One new language checks who owns each piece of memory instead. Many can read it, or one can write it, like a library book. A function can list what it needs, like files. Then a test can give it a safe pretend version. Property-based testing checks a rule on many made-up examples. It shrinks a failure to the smallest one. A precondition is what must be true before a function runs; a postcondition is what it promises after.
THE PAGE BUG. 535 rows at 25 per page: 21 pages hold only 525, so 10 rows go missing. You need 22 pages, which hold 550. The rule, pages times page size must be at least the rows, catches the mistake.
A FAIR MEASURE. One well-known language turns the number 10 plus the text 10 into 1020, not 20. That is a measure that changes with what you put in. {{kjv:Proverbs 11:1|A false balance is abomination to the LORD: but a just weight is his delight}} {{kjv:Proverbs 20:10|Divers weights, and divers measures, both of them are alike abomination to the LORD}}
WITNESSES. Tests and proofs are like witnesses. {{kjv:Deuteronomy 19:15|at the mouth of two witnesses, or at the mouth of three witnesses, shall the matter be established}} {{kjv:Proverbs 14:15|The simple believeth every word: but the prudent man looketh well to his going}} {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}}
PROMISES. A postcondition is a promise. {{kjv:Ecclesiastes 5:5|Better is it that thou shouldest not vow, than that thou shouldest vow and not pay}}
WHAT WAS PROVED? The speaker says a proof only covers what was specified. Our work always looks right to us: {{kjv:Proverbs 21:2|Every way of a man is right in his own eyes}} So always ask what exactly was proved.
OTHER WEEKS. Weeks 77, 9, 36, 141, 37 and 143 already covered proving words, why checking matters, proof tools, plain checks, fair measures and counting the cost.
WHY HE ALLOWS IT. Why does Yahweh let hidden mistakes stay hidden until they break? He made searching part of our calling, and He sees every fault. He teaches us to dig deep before we build.
WEIGHED BY THE WORD. The speaker is near His Ways: honest about what is not proved, warning that neither project is ready for real use, and asking what was really proved (Proverbs 14:15). The projects are weighed only by what the speaker reports: both are labeled experimental, which is honest (Proverbs 11:1).
JESUS. Jesus, the Lamb of Yahweh {{kjv:John 1:29}}, is the foundation.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE ISSUE. Machines now write much of our code, and code that compiles is not always correct. How does a builder know a program keeps its promise, and what is a proof worth?
WHAT DOES KING JESUS SAY? Jesus likened the hearer who does His sayings {{kjv:Matthew 7:24|unto a wise man, which built his house upon a rock}} He said {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}} And {{kjv:Matthew 5:37|let your communication be, Yea, yea; Nay, nay}}
WHAT WAS REPORTED. A speaker on the channel Founding Engineer covers two new experimental languages that aim to help prove code is right: one comes from the team behind a coding tool, and an AI company put out the other as a research preview. The speaker names three kinds of checks. A compiler turns code into steps a machine runs, and it catches some errors first; a test tries the inputs you pick; formal verification is a proof that tries to show a rule holds, if the stated starting facts hold.
THE TOOLS. Many languages use a garbage collector, a part of the system that frees memory no one uses now, but one new language checks who owns each piece of memory before it runs: many can read, or one can write. Functions list the services they need, so a test can swap in a safe copy. Property-based testing checks one rule on many made-up inputs, and when it fails, it shrinks the case to the smallest one. Model checking walks every state of a small model, like an airlock whose two doors must never both be open. A precondition says what must be true before a function runs. A postcondition says what it promises after.
THE MATH. Take 535 rows at 25 a page, which is 21.4 pages; cut it to 21, and you hold only 525 rows, so ten rows are lost. Twenty-two pages hold 550, and the rule that pages times page size must reach the row count catches the bug.
A JUST WEIGHT FOR EVERY INPUT. One language turns the number 10 plus the text 10 into 1020. That is a scale that shifts with what you put on it. {{kjv:Proverbs 11:1|a just weight is his delight}} {{kjv:Deuteronomy 25:13|Thou shalt not have in thy bag divers weights, a great and a small}} A rule checks every case: {{kjv:Ecclesiastes 7:27|counting one by one, to find out the account}}
WITNESSES. {{kjv:Deuteronomy 19:15|at the mouth of two witnesses, or at the mouth of three witnesses, shall the matter be established}} {{kjv:Proverbs 18:17|He that is first in his own cause seemeth just; but his neighbour cometh and searcheth him}} {{kjv:Proverbs 14:15|the prudent man looketh well to his going}} {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}}
PROMISES. {{kjv:Numbers 30:2|he shall not break his word}} {{kjv:Ecclesiastes 5:5}} Only state what you can prove, and then prove what you state.
UNDER ASSUMPTIONS. A proof holds only for what was stated. {{kjv:Deuteronomy 29:29|The secret things belong unto the LORD our God: but those things which are revealed belong unto us}} {{kjv:Proverbs 16:2|All the ways of a man are clean in his own eyes}} So ask what was proved.
EARLIER WEEKS. Weeks 77, 9, 36, 141, 37 and 143 cover proving words, checks, proof tools, a plain test, a just weight and the cost.
WHY HE ALLOWS IT. Why does Yahweh let faults hide until they fail? Searching is part of our calling (Proverbs 25:2), He sees each fault, and the wise builder digs deep before building (Luke 6:48).
WEIGHED BY THE WORD. The speaker is near His Ways: they do not oversell, they name what is not proved, and they warn that neither tool is ready for real use (Ecclesiastes 5:5; Proverbs 14:15). The makers are weighed by what the speaker says; both called their work early and named its gaps, which is near fair dealing (Proverbs 11:1).
JESUS. Jesus, the Lamb of Yahweh, {{kjv:John 1:29}} is the base already laid.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE ISSUE. Much of today's software is now written by machines, and a program that runs may still be wrong. How can anyone be sure a program keeps its word, and what is a proof worth?
WHAT DOES KING JESUS SAY? Jesus closed His sermon with the two builders: {{kjv:Matthew 7:24}} {{kjv:Matthew 7:26|a foolish man, which built his house upon the sand}} And He said {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}}
WHAT THE VIDEO DESCRIBES. A speaker on the channel Founding Engineer, who gives no name, describes two new programming languages, still experiments, meant to help people prove their programs right. One comes from the makers of a coding tool; the other an AI company released as a research preview. Think of three ways an inspector checks a house. A compiler, the program that turns written code into the steps a computer follows, is like the inspector who checks that the walls are where the plan says. A test is like trying a few doors and windows. Formal verification, a formal proof, is like a structural engineer's calculation: it shows the house stands, provided the soil and the loads are what was assumed.
WHAT THE NEW TOOLS TRY. Older languages often rely on a garbage collector, a part of the system that sweeps up memory a program has finished with. One new language instead keeps a ledger of who owns each piece of memory, the way a library lets many people read a book but only one person correct it. A function says up front what it needs, the files or the clock, so a test can hand it a harmless practice version. Property-based testing, which tries one rule against a great many made-up cases, hunts down the case a person forgot and boils it down to the simplest example. Model checking tries every possible step of a small system, like making sure an airlock can never have both doors open at once. A precondition is what must be true before a piece of the program starts; a postcondition is what it promises when it finishes. Both projects, the speaker warns, are early research, one no longer maintained, and neither is ready for real use.
A COUNT WORTH CHECKING. Suppose 535 names must fit on pages of 25. Twenty-one pages carry only 525 names, so 10 people would be left off the list. It takes 22 pages, room for 550. A rule that every name must have a page catches the mistake that a quick division makes.
MORE THAN ONE WITNESS. These checks are different witnesses, and the Word wants more than one: {{kjv:Deuteronomy 19:15|at the mouth of two witnesses, or at the mouth of three witnesses, shall the matter be established}} {{kjv:Proverbs 18:17}} {{kjv:Proverbs 14:15|The simple believeth every word: but the prudent man looketh well to his going}} {{kjv:Acts 17:11|searched the scriptures daily, whether those things were so}} {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}}
ONE HONEST SCALE. One familiar language will join the number 10 and the text 10 into 1020, like a grocer's scale that reads differently depending on what is laid on it. {{kjv:Proverbs 11:1}} {{kjv:Proverbs 20:10}} {{kjv:Leviticus 19:35|Ye shall do no unrighteousness in judgment, in meteyard, in weight, or in measure}}
A WORD KEPT. A precondition and postcondition are a written promise, and the Word asks that promises be kept: {{kjv:Numbers 30:2|he shall not break his word, he shall do according to all that proceedeth out of his mouth}} {{kjv:Ecclesiastes 5:5}} {{kjv:Psalms 15:4|He that sweareth to his own hurt, and changeth not}}
WHAT WAS ASSUMED. The engineer's calculation is only as good as the soil report. A proof likewise holds only under what was written down, the checker trusted, and a world that matches. {{kjv:Deuteronomy 29:29}} {{kjv:Proverbs 21:2}} Ask, every time, what exactly was proved.
EARLIER WEEKS. Weeks 77, 9, 36, 141, 37 and 143 taught proving the words we hear, why checking matters, what a proof assistant settles, a plain check, a just weight and counting the cost.
WHY HE ALLOWS IT. Why does Yahweh let faults lie hidden until the day they break? {{kjv:Proverbs 25:2}} Nothing is hidden from Him, and the wise builder {{kjv:Luke 6:48|digged deep, and laid the foundation on a rock}}
WEIGHED BY THE WORD. The speaker is near His Ways in refusing to oversell, in saying what is not proved, in warning against real use, and in asking what exactly was proved (Ecclesiastes 5:5; Proverbs 14:15). The two projects are weighed only by what the speaker reports: both are labeled experiments with their gaps named, which is near honest dealing (Proverbs 11:1); whether either proves what it claims is not shown here.
THE CLOSE. {{kjv:1 Corinthians 3:11}} Jesus, the Lamb of Yahweh, {{kjv:John 1:29}} is that foundation.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent a video about two experimental programming languages built to help prove code correct, through the app's lesson door.
THE WORD FIRST. {{kjv:1 Thessalonians 5:21}} {{kjv:Matthew 7:24}}
THE BRIGHT LINE. A test checks the cases you chose; a property checks a rule over every case; a proof holds only under what was stated. Ask what exactly was proved.
PLACEMENT. Sovereign A.I., week 146, because a household that lets machines write its tools must know how those tools are checked.
CLOSE. Jesus, the Lamb of Yahweh, the foundation already laid.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 146 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines by hand. One piece of your own work you will check by a rule, not only by a few examples. One promise you make at work that you will write down plainly. One machine answer you will check against a second witness before you trust it.`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:1 Thessalonians 5:21}} {{kjv:Matthew 7:24}} {{kjv:Proverbs 11:1}} {{kjv:Deuteronomy 19:15}} {{kjv:Proverbs 14:15}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on the work in your hands.
First, read Matthew 7:24-27. Write down one thing you rely on that a machine made.
Second, read Deuteronomy 19:15 and Proverbs 18:17. Write down how you would check it a second way.
Third, read Ecclesiastes 5:5. Write down one promise you make in your work.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the rule. Name one rule your work must always keep.
Two: the witnesses. Name two ways you will check it.
Three: the promise. Write down exactly what you promise, and nothing more.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Check the rule.
Use both witnesses.
Keep the promise as written.
At the end of the week, answer three questions to the person who is asking. What did the checks find? What did you change? What did you learn about what you had really proved?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `A video sent through the lesson door, answered from the Word. {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}}`,
    `The house on the rock. {{kjv:Matthew 7:24|a wise man, which built his house upon a rock}}`,
    `One measure for every case. {{kjv:Proverbs 11:1|a just weight is his delight}}`,
    `More than one witness. {{kjv:Deuteronomy 19:15|at the mouth of two witnesses}}`,
    `Check before you trust. {{kjv:Proverbs 14:15|the prudent man looketh well to his going}}`,
    `Faithful in the least. {{kjv:Luke 16:10|faithful in that which is least}}`,
    `Promise only what you will keep. {{kjv:Ecclesiastes 5:5|Better is it that thou shouldest not vow}}`,
    `Ask what was really proved. {{kjv:Deuteronomy 29:29|those things which are revealed belong unto us}}`,
    `Weeks 77, 9, 36, 141, 37 and 143 named, not re-taught.`,
    `Jesus confessed as the Lamb of Yahweh, the foundation already laid.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The baker who tested one loaf',
      body: `This is an openly made-up story. A young baker built a new oven and baked one loaf in it. The loaf was perfect, so he told the whole town the oven worked. On the first busy morning he filled every shelf, and the loaves at the back came out raw, because the heat never reached them. His old teacher had always tested an oven with a full load, front and back, top and bottom, and wrote down exactly what she had tested. The next week the young baker did the same: he tested every shelf and wrote on the oven door which shelves he had checked and at what heat. Here is the point. One good example does not prove a rule, so test the rule across every case you can reach, and say plainly what you tested and what you did not. This week, check one piece of your own work against more than one example. {{kjv:1 Thessalonians 5:21}}`,
      verse: '1 Thessalonians 5:21',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The surveyor who wrote down his assumptions',
      body: `This is an openly made-up story, told the way an elder in a mountain town of Nepal might tell it. Two surveyors measured the ground for a new bridge. The first came back with a number and said the bridge would hold. The second came back with the same number and a list: I measured in the dry season; I assumed the river stays below this stone; I did not test the far bank. The village chose the first surveyor because his answer was simpler. In the monsoon the river rose above the stone, and the far bank gave way. When they rebuilt, they followed the second surveyor, tested the far bank, and built for the high water. Here is the point. Every proof rests on what was assumed, so write your assumptions down and ask others to check them, because a promise that hides its conditions can fail the people who trusted it. This week, write down one assumption under a decision you made. {{kjv:Proverbs 18:17}}`,
      verse: 'Proverbs 18:17',
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What does 1 Thessalonians 5:21 tell us to do?',
        options: ['Prove all things; hold fast that which is good', 'Trust every program', 'Never check anything'],
        answer: 0,
        explain: 'Test before you trust. {{kjv:1 Thessalonians 5:21}}',
      },
      {
        q: 'Where did the wise man build, in Matthew 7:24?',
        options: ['Upon a rock', 'Upon the sand', 'In the air'],
        answer: 0,
        explain: 'Build on what holds. {{kjv:Matthew 7:24}}',
      },
      {
        q: 'What is Yahweh’s delight, in Proverbs 11:1?',
        options: ['A just weight', 'A false balance', 'A quick answer'],
        answer: 0,
        explain: 'One fair measure for every case. {{kjv:Proverbs 11:1}}',
      },
      {
        q: 'How is a matter established, in Deuteronomy 19:15?',
        options: ['At the mouth of two or three witnesses', 'By one voice', 'By guessing'],
        answer: 0,
        explain: 'More than one kind of check. {{kjv:Deuteronomy 19:15}}',
      },
      {
        q: 'What does the prudent man do, in Proverbs 14:15?',
        options: ['Looketh well to his going', 'Believeth every word', 'Hurries'],
        answer: 0,
        explain: 'Check before you rely on it. {{kjv:Proverbs 14:15}}',
      },
      {
        q: 'How many pages of 25 rows hold 535 rows?',
        options: ['21', '22', '20'],
        answer: 1,
        explain: 'Twenty-one pages hold 525, so 22 are needed; small things matter. {{kjv:Luke 16:10}}',
      },
      {
        q: 'What does Proverbs 18:17 say about the first in his cause?',
        options: ['He seemeth just, until his neighbour searcheth him', 'He is always right', 'He should never be questioned'],
        answer: 0,
        explain: 'A second look finds what the first missed. {{kjv:Proverbs 18:17}}',
      },
      {
        q: 'What does Ecclesiastes 5:5 say is better?',
        options: ['Not to vow, than to vow and not pay', 'To vow often', 'To forget vows'],
        answer: 0,
        explain: 'Promise only what you can keep. {{kjv:Ecclesiastes 5:5}}',
      },
      {
        q: 'To whom do the revealed things belong, in Deuteronomy 29:29?',
        options: ['Unto us and to our children', 'To no one', 'Only to kings'],
        answer: 0,
        explain: 'Work with what was stated; ask what was really proved. {{kjv:Deuteronomy 29:29}}',
      },
      {
        q: 'What foundation is laid, in 1 Corinthians 3:11?',
        options: ['Jesus Christ', 'Our own cleverness', 'A machine'],
        answer: 0,
        explain: 'Every other foundation rests on Him. {{kjv:1 Corinthians 3:11}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Matthew 7:24-27 aloud before you say a word about code. Then ask the room: what do you rely on that a machine made?
MINUTES 0 TO 10 - THE ISSUE AND WHAT KING JESUS SAYS. Matthew 7:24-26; Luke 16:10; Matthew 5:37. Name weeks 77, 9, 36, 141, 37 and 143.
MINUTES 10 TO 20 - WHAT WAS REPORTED. Keep every feature as the speaker's report; name no project, company or tool. Define compiler, test, property, proof, garbage collector, precondition and postcondition.
MINUTES 20 TO 30 - THE ARITHMETIC AND THE WITNESSES. Work 535 rows at 25 a page aloud. Deuteronomy 19:15; Proverbs 18:17; Acts 17:11.
MINUTES 30 TO 40 - A JUST WEIGHT AND A KEPT PROMISE. Proverbs 11:1; 20:10; Numbers 30:2; Ecclesiastes 5:5.
MINUTES 40 TO 50 - ONLY WHAT WAS STATED. Deuteronomy 29:29; Proverbs 21:2. Ask what exactly was proved.
MINUTES 50 TO 60 - WHY HE ALLOWS IT, WEIGHED, AND THE CLOSE. Proverbs 25:2; Luke 6:48; 1 Corinthians 3:11; John 1:29.`,
    talkingPoints: [
      `Build on the rock (Matthew 7:24).`,
      `A test, a property and a proof are different witnesses (Deuteronomy 19:15).`,
      `One measure for every input (Proverbs 11:1).`,
      `Promise only what you can keep (Ecclesiastes 5:5).`,
      `A proof holds only under what was stated (Deuteronomy 29:29).`,
      `The foundation already laid (1 Corinthians 3:11).`,
    ],
    discussionPrompts: [
      `What do you rely on every day that you have never checked a second way?`,
      `What is the difference between trying a few examples and checking a rule?`,
      `What promise in your work should be written down more plainly?`,
      `How would you ask what a proof really proved?`,
    ],
  },
  prayer: `Yahweh, You see every hidden fault and every honest effort. Teach us to build on the rock of Your Word, to check our work by more than one witness, and to promise only what we will keep. Make us careful in small things and honest about what we do not know. In Jesus’ Name, Amen.`,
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
    `// sov${WEEK} - ${TITLE} (DR-2554).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    '// App lesson row 3f089b09-65ef-4c97-a56a-648b71c625ed, a video on two experimental languages built to help prove code correct; every feature reported, no project, company or tool named.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
