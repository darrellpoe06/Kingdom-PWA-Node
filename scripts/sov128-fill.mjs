// =============================================================================
// sov128-fill - build Sovereign A.I. week 128 as its own file (DR-1938)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. An app lesson row sent through the Research page
// lesson door, 48296902-b17a-40e1-b317-06fc8e73f099: machine captions of a
// public video by a tech career coach (YouTube hIsoR84UWo4) warning that the
// advertised cybersecurity road is a trap for most career changers and making
// the case for data analytics built on the work a person already knows. His
// paid coaching and pinned-comment pitches were stripped before they reached us
// and are never promoted here.
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). The material was run through
// infra/nas-lesson-parity/fixes/verse_retrieval.py before any verse was chosen.
// Of its 24 candidates the lesson teaches Romans 5:4, Genesis 30:27, 1 Kings
// 7:14, Exodus 35:35 and Proverbs 16:16; Joseph's harvest record (Genesis
// 41:35-36) and the haste proverbs (Proverbs 21:5; 23:4) were added from the
// Word's own usage on counting and diligence.
//
// ONE TEACHING, ONE LESSON (DR-0610). No lesson teaches a career change into
// data analytics. Week 126 (DR-1917) taught the card-security assessor road
// that runs through being hired first; this week weighs that road and takes
// the other: build on the domain you already know. Named, not re-taught.
//
// TRUST BUT VERIFY (DR-0190 / DR-0100 / DR-0076 section 8). DOCUMENTED through
// search results of the federal labor bureau and ISC2 pages on 2026-12-16: a
// median of $124,910 for information security analysts in May 2024; CISSP needs
// five years of cumulative FULL-TIME experience in two domains (one waivable,
// unpaid internships count), which corrects the speaker's word paid. REPORTED,
// the speaker's own: $129,000, the 34 percent survey, the $58,000-$81,000 entry
// range, the thirty-day and doubled-pay stories. MEASURED in this repository:
// app/src/lib/ai-usage-ledger.json held 566 tasks on the build day, 499.5 hours
// measured (wallClockHours) beside 5,743.6 hours estimated without A.I.
// (estimateWithoutAiHours). re-review: 2027-03-16.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 128;
const ADDED = '2026-12-16';
const HELD = [];
const ID = 'sov128-and-experience-hope';
const TITLE = 'And experience, hope - the career change that builds on the work you already know';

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
const REVIEW = 're-review: 2027-03-16';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. DOCUMENTED: the federal labor bureau gives the median pay of information security analysts as $124,910 in May 2024, which is the pay of people already in the work; and the CISSP certification asks for five years of cumulative full-time experience in at least two of its domains, where one year may be waived for a degree or another credential and unpaid internships may count. So the speaker’s point stands, with one correction: the five years must be full-time, not necessarily paid. REPORTED, the speaker’s own: the $129,000 figure, the survey that 34 percent of hiring managers want that advanced certification from beginners, the $58,000 to $81,000 range for a first analyst job, and the people he says doubled their pay or were hired in thirty days. His paid coaching is not promoted here. MEASURED in our own house: our A.I. usage ledger held 566 tasks on the day this week was built, with 499.5 hours measured at the work and 5,743.6 hours estimated for the same work without A.I. One column is a clock; the other is a guess. An honest analyst says so before dividing them. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. Some things we checked. A government office says how much some computer safety workers earn. A group that gives a hard test says you need five years of work first. Some things a man told us. He told us about people who got new jobs fast. Those are his own stories. Our own app keeps a list of its work. One number on the list is counted by a clock. The other is a guess. A good helper tells which is which. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Checked: the government says security analysts earned a middle pay of $124,910 in 2024, and that is for people already doing the job. The group that gives the CISSP test asks for five years of full-time work first. The speaker said paid; the rule says full-time. His other numbers, the survey and the fast-hire stories, are his own. In our app, a ledger lists 566 jobs done with A.I. help: 499.5 hours counted by the clock, and 5,743.6 hours guessed for doing them without A.I. One is measured. One is an estimate. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Documented: the federal median for information security analysts was $124,910 in May 2024; CISSP requires five years of cumulative full-time experience in two domains, with one year waivable and unpaid internships allowed. Correction: he said paid; the rule says full-time. Reported, the speaker’s own: $129,000, the 34 percent survey, the $58,000 to $81,000 entry range, the thirty-day hires. Measured in our repo: the A.I. usage ledger, 566 tasks, 499.5 hours measured, 5,743.6 hours estimated without A.I. Measured beside estimated. Say which is which. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The federal labor bureau reports a median annual wage of $124,910 for information security analysts in May 2024, a figure that describes those already employed in the work; and the CISSP certification requires five years of cumulative full-time experience in at least two of its domains, one of which may be waived, with unpaid internships accepted. The speaker described those years as paid; the published rule says full-time. The remaining figures, the survey of hiring managers, the entry-level range and the accounts of rapid hiring, are his own. In our own records, the A.I. usage ledger listed 566 tasks on the day this week was built, recording 499.5 hours measured and 5,743.6 hours estimated for the same work without A.I.; the first is measured and the second is an estimate, and any comparison must say so. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - what is one problem you have noticed and figured out by looking closely - and listen all the way to the end before you add a word; have them retell it in their own words, then teach them one verse, Romans 5:4. Children, ask your mother, your father or a grandparent what their work taught them that no school did; hear the whole story before you reply, then retell it back to them in your own words. Then ask a friend this: what do we already know that someone would pay us to help them understand. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - what is something you noticed and figured out - and listen all the way to the end before you talk; have them say it back in their own words, then teach them one verse, Romans 5:4. Children, ask your mom or your dad or your grandma what they learned at their job. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: what are we good at noticing. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - what do you notice that other people miss - and listen all the way to the end; have them retell the answer in their own words, then teach them one verse, Genesis 41:35. Children, ask your mom, your dad or a grandparent what they know from their work that a newcomer would not, and hear the whole of it before you answer; then retell it in your own words. Then ask a friend this: what problem around us could we study with real numbers. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your son or daughter one open question today - would you rather chase the highest salary or the first job you can actually get, and why - and listen to the end before you answer; have them retell it, then teach one verse, Proverbs 16:16. Teens, ask your mom, your dad or a grandparent what their field taught them that a beginner would miss, and hear all of it; retell it back in your own words. Then ask a friend this: what ten job postings should we read together this week. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents and parents, sit with a child or grandchild this week and ask one open question - what problem in our family or our work have you noticed that numbers could explain - and listen to the end before you counsel; ask them to retell your answer, then teach them one verse, Genesis 30:27. Children and grandchildren, ask your parents or grandparents what their years in one trade taught them that carried into the next; hear all of it and retell it in your own words. Then ask a friend of your own age this: whose experience have we seen thrown away that could have been carried forward. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
};

// -----------------------------------------------------------------------------
// The adult lesson
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE WORD FIRST. Before any word about salaries, hear what Yahweh says years of work produce: {{kjv:Romans 5:4}} Experience is not wasted time; it is a step toward hope. And hear the order of what is worth having: {{kjv:Proverbs 16:16}} The chase for the biggest number is not where wisdom starts.`,
  `WHAT WAS SENT. A career coach who helps people change into technology made a video warning against one popular road. Everyone online says cybersecurity is the smart move: a talent shortage, six-figure pay, one certification that changes everything. He says that for most people changing careers it is a trap. He worked in a warehouse and delivered pizzas before he moved into tech, so he knows what those salary numbers look like from a hard week. Week 126 of this course taught the card-security assessor road that runs through being hired first; this week is the other side of the same question.`,
  `THE NUMBER IS SOMEONE ELSE’S. His first point is the sharpest. The big salary you find online is the pay of people already working in the field, not the offer to a beginner. The federal figure confirms the shape of it: the middle pay of information security analysts in 2024 was about $125,000, for people already doing the work. The shortage is real too, but it is a shortage of experienced people. He says many hiring managers ask beginners for an advanced certification that requires five years of work experience. A six-month course teaches the vocabulary; it does not give the years.`,
  `COUNT BEFORE YOU BUILD. The Word warns against the haste of the quick number: {{kjv:Proverbs 21:5}} {{kjv:Proverbs 23:4}} Ask honestly how long the road is before you spend thousands on it.`,
  `YOU HAVE ALREADY DONE THE WORK. His alternative is data analytics, and his reason is better than the money. Almost everyone who has worked has done analysis without the title. A teacher sees half the class miss the same question, looks at the answers, finds the confusion and changes the lesson. A restaurant manager sees food costs rising and studies the inventory, the waste and the sales. That is using information to understand a problem and make a better decision. Joseph did this work for a nation. In the years of plenty he gathered and counted, and he set the grain aside for the years ahead: {{kjv:Genesis 41:35}} {{kjv:Genesis 41:36}} That is analysis in the service of people.`,
  `YOUR FIELD IS YOUR ADVANTAGE. Imagine two people applying to be an analyst at a clinic. Both can build a chart. One has also spent years in health care and knows why patients miss appointments and how claims get stuck. He says that second person has far more to talk about. The Word honors skill carried from one work into another. Hiram came to build Solomon’s temple already {{kjv:1 Kings 7:14|filled with wisdom, and understanding, and cunning to work all works in brass}} The craftsmen of the tabernacle were {{kjv:Exodus 35:35|filled with wisdom of heart, to work all manner of work}} Even Laban, no friend of Jacob, admitted what years beside him had shown: {{kjv:Genesis 30:27|I have learned by experience that the LORD hath blessed me for thy sake}}`,
  `FOUR STEPS, IN ORDER. First, choose an industry before you choose a course, ideally one you already know, and read ten real job postings there, watching for the business problems they want solved. Second, learn what those postings keep asking for, and not everything on the internet; he names a spreadsheet, a database language, one visualization tool and the skill of explaining what the numbers mean. Third, build a project on a real problem, like why a clinic’s appointments run late, not a pile of random charts. Fourth, tie the project to your past work, and if you need experience, help a nonprofit or a small business with a real report. {{kjv:Proverbs 24:27}}`,
  `NOT PRETENDING. He closes with a line worth keeping: you do not need to pretend to be someone you are not; show the work you can actually do. You are changing careers, not erasing what you already know. {{kjv:Romans 12:6|Having then gifts differing according to the grace that is given to us}} The years were not lost.`,
  `OUR OWN HOUSE. This app keeps its own data, and it shows the analyst’s first duty. Our A.I. usage ledger lists every task an agent did, with the hours the work actually took beside the hours someone guessed it would have taken without A.I. Divide them and the ratio looks impressive. But one column is a clock and the other is an estimate, and an honest analyst says that before the number goes on a slide.`,
  `CLOSE. {{kjv:Proverbs 24:4}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} Every year He gave you counts.`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
WHAT YOU LEARN STAYS. When you work hard at something, you learn. The Bible says {{kjv:Romans 5:4|And patience, experience; and experience, hope}} Experience means what you learned by doing. It gives you hope.
A MAN WITH A VIDEO. A man helps grown-ups find new jobs. Lots of people want to work in computer safety. It pays a lot of money. But he says the big money is for people who already did that job for years. New people do not get that much at first.
SMART IS BETTER THAN RICH. The Bible says wisdom is better than gold. {{kjv:Proverbs 16:16|How much better is it to get wisdom than gold!}} Being wise matters more than being rich.
A BETTER IDEA. The man says try a job called data analyst. That means looking at numbers to solve a problem. You might already do that! If you count your toys and find one missing, you used data. If you see your plant is dying and you move it to the sun, you used data.
JOSEPH COUNTED. Long ago, Joseph saved food in good years. He counted the grain. He knew hard years were coming. {{kjv:Genesis 41:35|lay up corn under the hand of Pharaoh}} Because he counted, people had food later.
KEEP WHAT YOU KNOW. Grown-ups who change jobs do not lose what they learned. A teacher still knows kids. A nurse still knows sick people. A builder named Hiram came to help build the temple, and he was {{kjv:1 Kings 7:14|filled with wisdom, and understanding}} from his old work. The Bible says Laban learned something by watching Jacob work. {{kjv:Genesis 30:27|I have learned by experience}}
DON’T PRETEND. Be yourself. Show what you can really do.
TRY IT AT HOME. The Bible says {{kjv:Proverbs 24:4|by knowledge shall the chambers be filled}} Pick one thing to count this week. Count how many times the dog barks at the mail. Count how many apples are left each day. Write the numbers down. At the end of the week, look for a pattern. You just did what a data helper does!
OUR APP. Our app keeps a list of its work. Some numbers are counted. Some are guesses. We say which is which. That is honest.
JESUS. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} He made every good gift.
A PRAYER FOR TODAY. Yahweh, thank You for what I learn each day. Help me use it well. Amen.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
START WITH THE WORD. {{kjv:Romans 5:4}} What you learn by doing grows into hope. {{kjv:Proverbs 16:16}} Wisdom is worth more than the biggest paycheck.
THE VIDEO. A career coach says lots of people want to switch into cybersecurity because the pay looks huge. He thinks that is a trap for most beginners. He used to work in a warehouse and deliver pizzas, so he knows why the money looks good.
WHOSE MONEY IS IT? The big salary online is what experienced people earn. The government’s number for security analysts was about $125,000 in 2024, and that is for people already doing the job. Beginners do not start there. Week 126 talked about another road into security; this week asks a different question.
NOT SO FAST. {{kjv:Proverbs 21:5|The thoughts of the diligent tend only to plenteousness; but of every one that is hasty only to want}} Quick money promises usually skip the hard part.
YOU ALREADY ANALYZE. He suggests data analytics instead. Analysis means using information to solve a problem. A teacher who sees half the class miss one question and changes the lesson is doing it. So is a manager who figures out why food costs went up.
JOSEPH THE ANALYST. In good years Joseph gathered grain and kept count, so there would be food in bad years. The plan was to {{kjv:Genesis 41:35|lay up corn under the hand of Pharaoh}} {{kjv:Genesis 41:36|that food shall be for store to the land against the seven years of famine}}
YOUR PAST WORK COUNTS. Someone who worked at a clinic and can also make charts knows more than someone who can only make charts. Hiram the builder came {{kjv:1 Kings 7:14|filled with wisdom, and understanding}} from his trade. Even Laban said {{kjv:Genesis 30:27|I have learned by experience}}
HIS FOUR STEPS. Pick a field you know. Read ten real job ads. Learn what they keep asking for. Build one project on a real problem, maybe for a church or a small business. Ask them first, do the work, then ask if you can show it to employers.
BE YOURSELF. Do not pretend. Show the work you can really do.
TRY IT NOW. You can practice this at your age. Pick a question you care about. How much time do you spend on your phone each day? Which chores take the longest? Write the numbers down for a week. Look for a pattern. Then tell someone what it means in one sentence. {{kjv:Proverbs 24:27|Prepare thy work without}} Say what you counted and what you only guessed. That last part matters most. Numbers only help when someone can explain them.
OUR APP. Our app keeps a list of every job A.I. helped with. One column is clock time. The other is a guess. We say which is which.
JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}} and the Eternal Son. {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} He holds all things together. {{kjv:Colossians 1:17}}
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE WORD FIRST. {{kjv:Romans 5:4}} Experience is not lost time. It turns into hope. {{kjv:Proverbs 16:16}} Wisdom beats gold.
THE PITCH, FLIPPED. Every feed says cybersecurity is the move: shortage, six figures, one cert. A career coach who went from warehouse work and pizza delivery into tech says that for most career changers it is a trap. Week 126 covered the sponsor-first assessor road into security. This is the other side.
WHOSE SALARY? The big number is what experienced people make. The federal median for security analysts in 2024 was $124,910, for people already in the job. The shortage is real, but it is a shortage of experienced people. The CISSP asks for five years of full-time work. A six-month course gives you vocabulary, not years.
DON’T RUSH IT. {{kjv:Proverbs 21:5|of every one that is hasty only to want}} {{kjv:Proverbs 23:4|Labour not to be rich}}
YOU ALREADY DO ANALYSIS. His alternative is data analytics. A teacher who spots a pattern of wrong answers and reteaches is analyzing. A manager tracing rising food costs is analyzing. Joseph did it for Egypt: {{kjv:Genesis 41:35|lay up corn under the hand of Pharaoh}}
DOMAIN IS THE EDGE. Two candidates can both build dashboards. One also knows how clinics actually run. That one wins the interview. Hiram arrived {{kjv:1 Kings 7:14|filled with wisdom, and understanding, and cunning to work all works in brass}} Laban admitted {{kjv:Genesis 30:27|I have learned by experience}}
THE FOUR STEPS. Pick an industry first. Read ten real postings for the problems they name. Learn only what keeps showing up: spreadsheets, a database language, one chart tool, explaining results. Build a project on a real problem and connect it to your past work. {{kjv:Proverbs 24:27|Prepare thy work without}}
NO PRETENDING. Show what you can really do. {{kjv:Romans 12:6|Having then gifts differing}}
WHAT THIS MEANS AT SIXTEEN. You are not changing careers yet, but you are choosing a first one, and the same logic holds. Do not pick a path only because of the biggest number on a salary site. Notice what you already understand from the inside: a sport, a job, a church ministry, a family business. Then practice with real data from that world. Track your team’s stats for a season and explain why you lost close games. Help a small business or your church count something that matters. That project says more than a certificate ever will, and it is honest, because it is your own work on a problem you really understand. Write it up plainly and keep it. {{kjv:Romans 5:4|experience, hope}}
OUR DATA. We run our own numbers too, and we try to be honest about them. Our A.I. usage ledger puts clock hours next to estimated hours. The ratio looks huge. One column is measured and one is a guess, so we say so.
JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}}
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE WORD BEFORE THE WORK. {{kjv:Romans 5:4}} The years we have spent in labor are not loss; the apostle counts experience among the steps that lead to hope. {{kjv:Proverbs 16:16}} The best-paid title is not the first measure of a wise choice.
THE OCCASION. A coach who guides people into technology careers published a caution against one much-advertised road. The claims are familiar: a shortage of workers, six-figure salaries, a single certification that opens the door. Having himself moved from warehouse work and pizza delivery into technology, he argues that for most people changing careers in mid-life this road is a trap. Week 126 described the card-security assessor road, which runs through employment first; this week considers the alternative.
WHOSE SALARY IS ADVERTISED. The figures found online describe those already established in the field. The federal labor bureau gives a median of $124,910 for information security analysts in 2024, a wage of the experienced. The shortage is a shortage of seasoned practitioners, and an advanced credential such as the CISSP requires five years of full-time experience. A short course supplies the vocabulary of the field, not its years.
PATIENCE OVER HASTE. {{kjv:Proverbs 21:5}} {{kjv:Proverbs 23:4|Labour not to be rich: cease from thine own wisdom}}
WHAT A LIFE OF WORK HAS ALREADY TAUGHT. His counsel is data analytics, on the ground that nearly everyone who has worked has analyzed without the title: the teacher who notices a pattern of errors and reteaches, the manager who traces rising costs through inventory and waste. Joseph performed such work for a nation, gathering and recording the harvest of the plentiful years, to {{kjv:Genesis 41:35|lay up corn under the hand of Pharaoh}} {{kjv:Genesis 41:36|that food shall be for store to the land against the seven years of famine}}
EXPERIENCE AS AN ADVANTAGE. Of two candidates for an analyst’s post at a clinic, the one who has spent years in health care brings questions the other cannot. Scripture honors such carried skill. Hiram came to Solomon {{kjv:1 Kings 7:14|filled with wisdom, and understanding, and cunning to work all works in brass}} and even Laban confessed, {{kjv:Genesis 30:27|I have learned by experience that the LORD hath blessed me for thy sake}}
THE COUNSEL IN ORDER. Choose an industry first, preferably one already known; read ten genuine postings for the problems they describe; learn what those postings consistently require; build one project on a real difficulty, perhaps for a congregation or a small business; and present it as the continuation of a career rather than its abandonment. {{kjv:Proverbs 24:27}}
OUR OWN RECORDS. Our A.I. usage ledger places measured hours beside estimated hours. The comparison is striking, and therefore it must be presented honestly: one column is measured, the other estimated.
THE CLOSE. {{kjv:Proverbs 24:4}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}}
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent a lesson row through the Research page door: a career coach’s warning that the advertised cybersecurity road is a trap for most people changing careers, and his case for data analytics built on the work you already know.
THE WORD FIRST. {{kjv:Romans 5:4}} {{kjv:Proverbs 16:16}}
THE BRIGHT LINE. Do not chase someone else’s salary; build on the experience Yahweh already gave you, and never pretend to be someone you are not.
PLACEMENT. Sovereign A.I., week 128, because a house that runs its own data needs people who can read it honestly; week 126 is the security road this week weighs against.
CLOSE. {{kjv:Proverbs 24:4}} Jesus, the Lamb of Yahweh and the Eternal Son, wastes none of your years.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 128 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One problem you have already analyzed at work without the title. One industry you know from the inside. One real organization you could help with a simple report. {{kjv:Romans 5:4}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Romans 5:4}} {{kjv:Proverbs 16:16}} {{kjv:Genesis 41:35}} {{kjv:1 Kings 7:14}} {{kjv:Genesis 30:27}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own work.
First, read Genesis 41:33-49. Write down what Joseph counted, what he kept, and whom it served.
Second, read 1 Kings 7:13-14 and Exodus 35:30-35. Write one sentence on skill carried into new work.
Third, read Proverbs 21:5 and 23:4-5. Write down the difference between diligence and haste.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the field. Name the industry you already know from the inside.
Two: the postings. Find ten real job postings in it, and list the problems they want solved.
Three: the project. Choose one real problem, ideally for a nonprofit, a church or a small business, and plan a simple report.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Read the ten postings and mark the skills that repeat.
Gather the real numbers for your one problem, and write what they show in plain words, saying which numbers are measured and which are guesses.
At the end of the week, answer three questions to the person who is asking. What did the postings ask for? What did your numbers show? What experience did you carry forward?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `A lesson row sent through the Research page door, answered from the Word: a career change built on experience, not on someone else’s salary. {{kjv:Romans 5:4|experience, hope}}`,
    `The hour opens at Romans 5:4 and Proverbs 16:16, before any word about pay. {{kjv:Proverbs 16:16|How much better is it to get wisdom than gold!}}`,
    `The advertised salary read as the pay of the experienced, confirmed by the federal figure. {{kjv:Proverbs 21:5|every one that is hasty only to want}}`,
    `Joseph as the analyst of the harvest (Genesis 41:35-36). {{kjv:Genesis 41:35|lay up corn under the hand of Pharaoh}}`,
    `Skill carried from one work into another: Hiram, the tabernacle craftsmen, and Laban’s confession. {{kjv:Exodus 35:35|filled with wisdom of heart}}`,
    `Four steps in order: the industry, ten postings, one real project, the past work carried forward. {{kjv:Proverbs 24:27|Prepare thy work without}}`,
    `Our own ledger as a lesson in honest analysis: measured beside estimated, said plainly.`,
    `The CISSP rule corrected from the source: five years full-time, not necessarily paid.`,
    `Week 126 named as the other road; neither week re-teaches the other.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, who wastes none of our years.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Genesis 41:35',
      title: 'The lunch line spreadsheet',
      body: `This is an openly made-up story. Mrs. Okafor ran the cafeteria at Jefferson Middle School for fourteen years, and she noticed something nobody else did: on Tuesdays they threw away almost forty trays of food. She did not know a single computer language. She had a notebook. For six weeks she wrote down how many trays they made, how many students came, and what the weather was. The pattern jumped off the page. Tuesday was the day the eighth grade had its field trip once a month, and on rainy Tuesdays half the school ate the pizza from the bake sale instead. She showed the principal the notebook. They changed the Tuesday menu. The waste dropped by two thirds. When the district office heard about it, they asked her to look at the other schools too, and a young analyst taught her to put her notebook into a spreadsheet. She learned it in a month. The young analyst said she had done the hard part already: she knew what to look for. She laughed and said Joseph counted grain, so she could count trays, and she wrote his verse inside the notebook cover: gather all the food of those good years. (Genesis 41:35)`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Genesis 30:27',
      title: 'The weaver’s ledger',
      body: `This is an openly made-up story, told with respect for the hand weavers of Oaxaca in Mexico, whose families have read wool, dye and market for generations. In one village an old weaver named Don Ernesto lost his eyesight slowly and could no longer work the loom. His granddaughter Lucía had gone to the city to study computers and came home thinking her schooling had nothing to do with rugs. But the cooperative was failing: rugs sat unsold while buyers asked for colors the weavers did not make. Lucía sat with her grandfather every evening. He could not see the rugs, but he remembered every sale for forty years, which colors sold in which month, which buyers came back. She wrote it all down and put it into numbers. The pattern was plain: the old natural dyes sold to tourists in winter, the bright ones to the city shops in spring. The cooperative changed what it wove and when. Within a year the shelves were moving. Lucía said the numbers were hers, but the knowing was his. At the next harvest feast the cooperative read the words Laban spoke of Jacob: {{kjv:Genesis 30:27|I have learned by experience that the LORD hath blessed me for thy sake}}`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What does Romans 5:4 say experience produces?',
        options: ['Regret', 'Hope', 'Nothing useful'],
        answer: 1,
        explain: 'Years of work are not wasted; they are a step toward hope. {{kjv:Romans 5:4|and experience, hope}}',
      },
      {
        q: 'Whose pay is the big cybersecurity salary you see online, according to the speaker and the federal figure?',
        options: ['A beginner’s first offer', 'People already working in the field', 'A guess with no source'],
        answer: 1,
        explain: 'The federal median of $124,910 is for people already in the job. {{kjv:Proverbs 21:5|every one that is hasty only to want}}',
      },
      {
        q: 'What does the CISSP actually require, by its own published rule?',
        options: ['Six months of study', 'Five years of cumulative full-time experience in two domains', 'Nothing at all'],
        answer: 1,
        explain: 'The speaker said paid; the rule says full-time, and unpaid internships may count. {{kjv:Proverbs 23:4|Labour not to be rich}}',
      },
      {
        q: 'What did Joseph do in the years of plenty (Genesis 41:35-36)?',
        options: ['Spent everything', 'Gathered and stored food against the years of famine', 'Left Egypt'],
        answer: 1,
        explain: 'Counting and keeping for the hard years is analysis in the service of people. {{kjv:Genesis 41:36|that food shall be for store to the land}}',
      },
      {
        q: 'Which of these is already a form of data analysis, as the speaker describes it?',
        options: ['A teacher who sees a pattern of wrong answers and reteaches', 'Buying a certificate', 'Guessing the future'],
        answer: 0,
        explain:
          'Using information to understand a problem and make a better decision is the work. {{kjv:Proverbs 24:4|by knowledge shall the chambers be filled}}',
      },
      {
        q: 'What did Hiram bring to the building of the temple (1 Kings 7:14)?',
        options: ['Nothing; he started over', 'Wisdom, understanding and skill from his trade in brass', 'Only money'],
        answer: 1,
        explain: 'Skill carried from one work into the next is honored in the Word. {{kjv:1 Kings 7:14|filled with wisdom, and understanding}}',
      },
      {
        q: 'What did Laban admit about Jacob (Genesis 30:27)?',
        options: ['That Jacob was lazy', 'That he had learned by experience he was blessed because of Jacob', 'That he would pay him more'],
        answer: 1,
        explain: 'Even an unfriendly employer saw what years of faithful work had produced. {{kjv:Genesis 30:27|I have learned by experience}}',
      },
      {
        q: 'What is the speaker’s first step for a career changer?',
        options: ['Take every course online', 'Choose an industry before choosing a course, and read ten real postings', 'Quit your job first'],
        answer: 1,
        explain: 'Know where you are going before you build. {{kjv:Proverbs 24:27|Prepare thy work without}}',
      },
      {
        q: 'What does an honest analyst say about our own ledger’s two hour columns?',
        options: ['They are both exact', 'One is measured by the clock and one is an estimate', 'Neither matters'],
        answer: 1,
        explain: 'A ratio built on a guess must say so before it goes on a slide. {{kjv:Proverbs 16:16|to get understanding rather to be chosen than silver}}',
      },
      {
        q: 'What is the bright line of this week?',
        options: ['Chase the biggest salary', 'Build on the experience you already have, and never pretend to be someone you are not', 'Never change careers'],
        answer: 1,
        explain:
          'You are changing careers, not erasing what you know. {{kjv:Romans 12:6|Having then gifts differing according to the grace that is given to us}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Romans 5:4 and Proverbs 16:16 aloud before you say a word about salaries. Then ask the room: what have you figured out at work that no one taught you?
MINUTES 0 TO 10 - EXPERIENCE AND HOPE. Romans 5:4; Proverbs 16:16. Name week 126.
MINUTES 10 TO 20 - WHOSE NUMBER IS IT. The federal median, the CISSP rule and its correction; Proverbs 21:5; 23:4.
MINUTES 20 TO 35 - YOU ALREADY ANALYZE. The teacher, the manager, and Joseph (Genesis 41:35-36).
MINUTES 35 TO 45 - CARRIED SKILL. Hiram (1 Kings 7:14), the craftsmen (Exodus 35:35), Laban (Genesis 30:27).
MINUTES 45 TO 55 - THE FOUR STEPS, AND OUR LEDGER. Proverbs 24:27; measured beside estimated.
MINUTES 55 TO 60 - THE CLOSE. Proverbs 24:4, John 1:29, John 3:16, Hebrews 1:8 and Colossians 1:17.`,
    talkingPoints: [
      `Patience, experience; and experience, hope (Romans 5:4).`,
      `Better to get wisdom than gold (Proverbs 16:16).`,
      `Every one that is hasty only to want (Proverbs 21:5).`,
      `Lay up corn under the hand of Pharaoh (Genesis 41:35).`,
      `Filled with wisdom, and understanding (1 Kings 7:14).`,
      `I have learned by experience (Genesis 30:27).`,
      `Prepare thy work without (Proverbs 24:27).`,
    ],
    discussionPrompts: [
      `What problem have you already analyzed without the title?`,
      `Whose salary is the one you see advertised?`,
      `What do you know about your field that a newcomer would miss?`,
      `Which ten job postings will you read this week?`,
      `Why must a measured number and a guess never be mixed silently?`,
      `What real organization could you help with a simple report?`,
    ],
  },
  prayer: `Yahweh, none of our years are wasted in Your hands. Thank You for the experience You have given us, and turn it into hope. Keep us from chasing another person’s salary in haste, and give us the patience to build on what You have already taught us, as Joseph counted the harvest and Hiram carried his skill into Your house. Make us honest with every number, saying what is measured and what is guessed, and never let us pretend to be someone we are not. Thank You for Jesus, the Lamb of Yahweh, who wastes nothing. In Jesus’ Name, Amen.`,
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
    `// sov${WEEK} - ${TITLE} (DR-1938).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    '// App lesson row 48296902-b17a-40e1-b317-06fc8e73f099, a career coach video; the salary and CISSP rule documented, his stories reported.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
