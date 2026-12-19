// =============================================================================
// sov132-fill - build Sovereign A.I. week 132 as its own file (DR-2057)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. Darrell sent a video link through the app's
// Research lesson door; app lesson row 6c13c22e-29f7-4bd8-b94e-e86293f5b153.
// A security career coach answers whether A.I. will replace cybersecurity
// jobs: five roles he expects to shrink, five he expects to grow, and a ladder
// from hands-on generalist to the one who speaks the business's language.
//
// PLACEMENT. Technology work and the careers in it, so Sovereign A.I. by the
// train's tech rule.
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). The material was run through
// infra/nas-lesson-parity/fixes/verse_retrieval.py before any verse was chosen.
// Of its candidates the lesson teaches 1 Corinthians 12:21, Hebrews 5:14,
// Judges 18:7 and Psalms 127:1. The rest come from the Word's own usage on the
// watch (Nehemiah 4:9; Ezekiel 33:6-7; Matthew 24:43; Proverbs 27:12, 21:31),
// broad learning (Daniel 1:4, 1:20; Ecclesiastes 11:6, 10:10), the fitting
// word (Proverbs 25:11; Isaiah 50:4; Proverbs 24:3-4), the straight path
// (Proverbs 4:25-26; Habakkuk 2:2) and wisdom asked (James 1:5; Proverbs 18:15).
// Hebrews 5:12 was weighed and NOT used: it rebukes slow learners, which the
// material does not warrant.
//
// ONE TEACHING, ONE LESSON (DR-0610). Named, not re-taught: weeks 126 (the
// security assessor), 127 (the audit) and 128 (the career built on
// experience). NEW HERE: which security work A.I. shrinks and grows, prayer
// with the watch, and breadth with plain speech.
//
// TRUST BUT VERIFY (DR-0190 / DR-0100 / DR-0076 section 8). REPORTED, the
// speaker's: the firm whose roles he helped cut and create, the conference
// warning about zero-days and the flaw found by A.I. afterwards, and every
// forecast of shrinking and growing roles. The sponsor segment is not carried.
// MEASURED, ours: data isolation is a gate (DR-0060). re-review: 2027-03-19.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 132;
const ADDED = '2026-12-19';
const HELD = [];
const ID = 'sov132-if-the-watchman-see-the-sword-come';
const TITLE = 'If the watchman see the sword come - which security jobs A.I. shrinks, which it grows, and the watch a machine cannot keep';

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
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED, by the speaker alone: that he helped a financial firm cut some security roles and create others; that a security leader at an A.I. company told a conference to expect more zero-day flaws, and that one large flaw was soon found by A.I.; that vulnerability research, testing, script-writing, single-product support, code review and button-pushing engineering will need fewer people; and that governance, identity and access, A.I. security, broad generalists and defenders who can respond to attacks will need more. These are his forecasts and reports, and we teach them as his. MEASURED in our own house: our rules make data isolation a deterministic gate, and keep the database’s row-level security as the real gate on who may see what, so access is checked by the system, not assumed. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. A man in a video talked about jobs that keep computers safe. He said some jobs will need fewer people because of A.I., and some will need more. That is what he thinks will happen, so we report it as his. In our own app, the computer checks who is allowed to see each thing, every time. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Reported by the speaker: he helped a company cut some security jobs and add others. He says A.I. now finds many software flaws, so some jobs need fewer people, while jobs in rules and risk, access control, A.I. security, broad skills and defense need more. These are his predictions, and we teach them as his. In our own app, a built-in check decides who may see each piece of data, every time, instead of trusting that it is fine. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. The speaker’s report: he helped a financial firm cut some security roles and add others; he says an A.I. company’s security chief warned of more zero-days and that A.I. then found a big one; he predicts fewer jobs in vulnerability research, scripting, single-product support, AppSec and button-pushing, and more in GRC, identity, A.I. security, generalist work and defense. His forecasts, taught as his. Our own house: data isolation is a gate, and row-level security decides who sees what. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The speaker reports that he helped a financial firm reduce some security roles while creating others, relates a warning he heard at a conference about more undiscovered flaws, and forecasts that specialized technical roles will shrink while governance, access control, A.I. security, broad generalist skill and incident defense will grow. These are his reports and forecasts, and we present them as his. In our own practice, data isolation is enforced by a deterministic gate, and the database itself decides, row by row, who may see what. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH = 'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - who keeps our family safe, and how - and listen all the way to the end before you add a word; have them retell it in their own words, then teach them one verse, Nehemiah 4:9. Children, ask your mother, your father or a grandparent about a time their job changed and they had to learn something new; hear the whole story before you reply, then retell it back to them in your own words. Then ask a friend this: what is one skill we could learn this year that a machine cannot replace. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - who keeps you safe - and listen all the way to the end before you talk; have them say it back in their own words, then teach them one verse, Nehemiah 4:9. Children, ask your mom or your dad or your grandma about a time they had to learn a new job. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: how can we help keep each other safe. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - what would you like to be good at that a computer cannot do for you - and listen all the way to the end; have them retell the answer in their own words, then teach them one verse, Ecclesiastes 11:6. Children, ask your mom, your dad or a grandparent how their work changed when computers came; hear the whole of it before you answer, then retell it in your own words. Then ask a friend this: who is the watchman in our house. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your son or daughter one open question today - if A.I. takes over the easy parts of a job, what part is left for a person - and listen to the end before you answer; have them retell it, then teach one verse, Proverbs 4:26. Teens, ask your mom, your dad or a grandparent which part of their work they think a machine could never do, and why; hear all of it and retell it back in your own words. Then ask a friend this: what is our plan, not just our next random thing. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents and parents, sit with a child or grandchild this week and ask one open question - what work do you want to grow into, and who will teach you - and listen to the end before you counsel; ask them to retell your answer, then teach them one verse, Proverbs 24:3. Children and grandchildren, ask your parents or grandparents how they kept their place when their trade changed; hear all of it and retell it in your own words. Then ask a friend of your own age this: who stood watch for us, and for whom do we stand watch now. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
};

// -----------------------------------------------------------------------------
// The adult lesson
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE WORD FIRST. When enemies plotted against the wall, Nehemiah did two things at once: {{kjv:Nehemiah 4:9}} And the psalm sets the watchman’s limit: {{kjv:Psalms 127:1}}`,
  `WHAT WAS SENT. A security career coach answers whether A.I. will replace cybersecurity jobs in 2027 with an honest yes and no. He says he recently helped a financial firm cut some security roles and add others. He lists five roles he expects to shrink: hunting software flaws and testing systems, writing automation scripts, supporting one product, reviewing code for flaws, and engineering that is mostly pushing buttons. He lists five he expects to grow: governance, risk and compliance; identity and access; A.I. and agent security; the broad generalist; and defenders who can detect, analyze and respond. He ends with a ladder: a hands-on generalist, then a generalist who uses A.I., then one who also speaks the language of the business. Weeks 126, 127 and 128 are named, not re-taught: the security assessor, the audit that searches out a matter, and the career built on experience.`,
  `THE WATCHMAN’S CHARGE. Defense is the role he expects to grow, and the Word has long honored it: {{kjv:Ezekiel 33:6}} {{kjv:Ezekiel 33:7}} Jesus used the same picture: {{kjv:Matthew 24:43}} A careless city shows the opposite: {{kjv:Judges 18:7}}`,
  `WHO MAY ENTER. He says identity and access is the job nobody wants and everybody needs, and that A.I. itself must now be watched for what it can reach. The Word models guarded gates and appointed watchers; Nehemiah set them by name and hour. The principle is old: {{kjv:Proverbs 27:12}} {{kjv:Proverbs 21:31}}`,
  `THE GENERALIST AND THE BODY. He says the most-wanted person will be a hands-on generalist, not a narrow specialist. The Word describes such learners in Babylon: {{kjv:Daniel 1:4}} {{kjv:Daniel 1:20}} And it describes a body that needs every part: {{kjv:1 Corinthians 12:21}} The generalist does not replace the specialist; he knows enough of every part to see how they hold together.`,
  `SOW MORE THAN ONE FIELD. No one knows which skill will prosper. The Preacher’s counsel fits a changing trade: {{kjv:Ecclesiastes 11:6}} {{kjv:Ecclesiastes 10:10}}`,
  `SPEAK TO THE BUSINESS. His top rung is the person who can turn technical findings into words a board understands. The Word values that gift: {{kjv:Proverbs 25:11}} {{kjv:Isaiah 50:4}} And it builds a house the same way: {{kjv:Proverbs 24:3}} {{kjv:Proverbs 24:4}}`,
  `NOT RANDOM, BUT PURPOSED. He warns that most people fail by doing random things after a video. The Word calls for a straight path: {{kjv:Proverbs 4:25}} {{kjv:Proverbs 4:26}} {{kjv:Habakkuk 2:2}} And maturity comes by practice: {{kjv:Hebrews 5:14}}`,
  `ASK FOR WISDOM. Careers turn faster than any plan. {{kjv:James 1:5}} {{kjv:Proverbs 18:15}}`,
  `OUR OWN HOUSE. This app keeps the watchman’s rule in code: data isolation is a gate that fails the build, and the database itself checks, row by row, who may see what. Access is checked by the system, not assumed.`,
  `CLOSE. However good the watch, safety is His. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}}`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
A WATCH DAY AND NIGHT. Long ago, Nehemiah built a city wall. Enemies wanted to stop him. So the people prayed. And they {{kjv:Nehemiah 4:9|set a watch against them day and night}} They prayed and they watched.
YAHWEH KEEPS THE CITY. The Bible says that watchmen need Yahweh too. {{kjv:Psalms 127:1|except the LORD keep the city, the watchman waketh but in vain}}
COMPUTER WATCHMEN. Today some people keep computers safe. They are like watchmen. They watch for bad people trying to break in.
NEW HELPERS. A man in a video says computer helpers called A.I. can now do some of these jobs. So some jobs need fewer people. But other jobs need more people.
THE WATCHMAN’S JOB. In the Bible, a watchman blew a trumpet when danger came. That warned everyone. {{kjv:Ezekiel 33:7|I have set thee a watchman}}
DON’T BE CARELESS. The Bible tells about a town that did not watch at all. They felt safe and did not guard anything. {{kjv:Judges 18:7|they dwelt careless}} Then trouble came. Watching matters.
LEARN MANY THINGS. Daniel and his friends learned many things. They were very wise. {{kjv:Daniel 1:20|he found them ten times better}} You can learn many things too.
EVERY PART MATTERS. The Bible says a body needs every part. {{kjv:1 Corinthians 12:21|the eye cannot say unto the hand, I have no need of thee}} Every helper matters.
ASK FOR WISDOM. If you do not know what to do, ask Yahweh. {{kjv:James 1:5|If any of you lack wisdom, let him ask of God}}
OUR APP. Our app has a guard too. It checks who is allowed to see each thing, every time.
JESUS. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}}
A PRAYER FOR TODAY. Yahweh, keep my family safe. Help me learn well. Help me pray and watch. Amen.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
START WITH THE WORD. When enemies threatened, Nehemiah’s people prayed and {{kjv:Nehemiah 4:9|set a watch against them day and night}} The psalm adds {{kjv:Psalms 127:1|except the LORD keep the city, the watchman waketh but in vain}}
THE QUESTION. A career coach asks: will A.I. replace cybersecurity jobs? He says yes and no. Some jobs, like finding software flaws, writing simple scripts and basic support, will need fewer people. Other jobs will need more.
JOBS THAT WILL GROW. He names jobs in rules and risk, in deciding who gets access to what, in keeping A.I. itself safe, in broad security skills, and in defending against attacks.
THE WATCHMAN. Defense is like the watchman’s job in the Bible. {{kjv:Ezekiel 33:6|if the watchman see the sword come, and blow not the trumpet}} the people are in danger. A town that stopped watching got destroyed: {{kjv:Judges 18:7|they dwelt careless}}
BE BROAD, NOT NARROW. He says the most wanted person knows many areas well. Daniel and his friends were {{kjv:Daniel 1:4|skilful in all wisdom, and cunning in knowledge}} A body needs all its parts: {{kjv:1 Corinthians 12:21|the eye cannot say unto the hand, I have no need of thee}}
TRY MORE THAN ONE THING. {{kjv:Ecclesiastes 11:6|In the morning sow thy seed, and in the evening withhold not thine hand}} You don’t know which skill will matter most.
LEARN TO EXPLAIN. The best experts can explain hard things simply. {{kjv:Proverbs 25:11|A word fitly spoken is like apples of gold in pictures of silver}}
HAVE A PLAN. He warns that people fail by doing random things. {{kjv:Proverbs 4:26|Ponder the path of thy feet}}
BLOW THE TRUMPET AT HOME. If you see something wrong online, like a strange message or a stranger asking for a password, tell a parent right away. That is the watchman’s trumpet. Watching out for your family is a way to love them.
ASK YAHWEH. {{kjv:James 1:5|If any of you lack wisdom, let him ask of God}}
OUR APP. Our app checks who may see each piece of data, every time.
JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}} and the Eternal Son. {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} He holds all things together. {{kjv:Colossians 1:17}}
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE WORD FIRST. Nehemiah’s crew prayed and {{kjv:Nehemiah 4:9|set a watch against them day and night}} Prayer and the watch, both. {{kjv:Psalms 127:1|except the LORD keep the city, the watchman waketh but in vain}}
THE HONEST ANSWER. A security career coach says A.I. will replace some cybersecurity jobs. He says he just helped a firm cut some roles and add others.
SHRINKING, HE SAYS. Vulnerability research and pentesting, script-only automation, single-product support, application security as a sole specialty, and button-pushing engineering.
GROWING, HE SAYS. GRC, identity and access, A.I. and agent security, the hands-on generalist, and defenders who can detect, analyze and respond.
THE WATCHMAN STILL MATTERS. {{kjv:Ezekiel 33:6|if the watchman see the sword come, and blow not the trumpet}} the blood is on his hands. Laish shows the alternative: {{kjv:Judges 18:7|they dwelt careless}}
GENERALIST, NOT GADGET. Daniel’s crew were {{kjv:Daniel 1:4|skilful in all wisdom, and cunning in knowledge, and understanding science}} The body needs every part: {{kjv:1 Corinthians 12:21|the eye cannot say unto the hand, I have no need of thee}}
SPREAD YOUR SEED. {{kjv:Ecclesiastes 11:6|In the morning sow thy seed, and in the evening withhold not thine hand}}
TRANSLATE. The top rung, he says, is explaining tech to the business. {{kjv:Proverbs 25:11|A word fitly spoken is like apples of gold in pictures of silver}}
NO RANDOM MOVES. He says most people fail by doing random stuff after a video. {{kjv:Proverbs 4:26|Ponder the path of thy feet, and let all thy ways be established}} Skill grows by practice: {{kjv:Hebrews 5:14|by reason of use have their senses exercised}}
WHO GETS IN. Identity and access, he says, is the job nobody wants and everybody needs: deciding who may open which door, and now what an A.I. agent may reach. Nehemiah set his watch by name and by hour. Start with your own accounts: strong passwords, two-step sign-in, and no shared logins.
ASK. {{kjv:James 1:5|If any of you lack wisdom, let him ask of God}}
OUR STACK. Data isolation is a gate; row-level security decides who sees what.
JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}}
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE WORD BEFORE THE WORK. When the builders of the wall were threatened, the record says {{kjv:Nehemiah 4:9|we made our prayer unto our God, and set a watch against them day and night}} The psalm sets the limit of every watch: {{kjv:Psalms 127:1}}
THE OCCASION. A security career coach forecasts that artificial intelligence will reduce some cybersecurity roles, such as flaw research, scripting, single-product support, code review and routine configuration, while increasing demand for governance and compliance, access control, the security of A.I. itself, broadly skilled generalists, and defenders who can respond to attack.
THE WATCHMAN’S DUTY. Ezekiel’s charge still instructs: {{kjv:Ezekiel 33:6|if the watchman see the sword come, and blow not the trumpet}} The people of Laish show the cost of neglect: {{kjv:Judges 18:7|they dwelt careless, after the manner of the Zidonians, quiet and secure}}
BREADTH OF LEARNING. The coach values the generalist, as Babylon valued youths {{kjv:Daniel 1:4|skilful in all wisdom, and cunning in knowledge, and understanding science}} and the apostle reminds us {{kjv:1 Corinthians 12:21|the eye cannot say unto the hand, I have no need of thee}}
DIVERSITY OF SOWING. The Preacher counsels {{kjv:Ecclesiastes 11:6|In the morning sow thy seed, and in the evening withhold not thine hand}} for no one knows which skill will prosper.
THE GIFT OF EXPLANATION. The coach’s highest rung is the one who can explain technical matters to those who govern. {{kjv:Proverbs 25:11|A word fitly spoken is like apples of gold in pictures of silver}}
A STRAIGHT PATH. He warns against scattered effort. {{kjv:Proverbs 4:26|Ponder the path of thy feet, and let all thy ways be established}}
THE ELDER’S PART. Many of us watched our own trades change under machines, and learned that a willing learner with broad skill and good speech outlasts the change. That experience is worth passing on. {{kjv:James 1:5|If any of you lack wisdom, let him ask of God}}
OUR OWN PRACTICE. Data isolation in our app is enforced by a gate, and the database decides, row by row, who may see what.
THE CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}}
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent a career video through the app’s lesson door: a security coach forecasts which cybersecurity jobs A.I. will shrink and which it will grow, and climbs a ladder from generalist to the one who can speak to the business.
THE WORD FIRST. {{kjv:Nehemiah 4:9|set a watch against them day and night}} {{kjv:Psalms 127:1|except the LORD keep the city, the watchman waketh but in vain}}
THE BRIGHT LINE. Pray and keep the watch; learn broadly and practice; speak plainly to those you serve; walk a straight path, not a random one; and trust the keeping of the city to Him.
PLACEMENT. Sovereign A.I., week 132, because a house that runs its own systems must keep its own watch.
CLOSE. Jesus, the Lamb of Yahweh and the Eternal Son, holds all things together.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 132 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One skill a machine could take from your work. One skill it cannot. One step on your path this month, not a random one. {{kjv:Proverbs 4:26|Ponder the path of thy feet}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Nehemiah 4:9}} {{kjv:Psalms 127:1}} {{kjv:Ezekiel 33:6}} {{kjv:Ecclesiastes 11:6}} {{kjv:Proverbs 4:26}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own work.
First, read Nehemiah 4:7-23. Write down how the builders both worked and watched.
Second, read Ezekiel 33:1-7. Write one sentence on what the watchman owes the people.
Third, read Daniel 1:3-20. Write down what made Daniel and his friends ten times better.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the watch. Name one place in your home or work that needs a better guard.
Two: the skill. Name one skill you will practice that a machine cannot take.
Three: the path. Name one step, not a random one, that moves you toward the work you want.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Pray and keep the watch you named.
Practice the skill for a set time each day.
At the end of the week, answer three questions to the person who is asking. What did you guard? What did you practice? What step did you take?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `A career video sent through the lesson door, answered from the Word. {{kjv:Nehemiah 4:9|set a watch against them day and night}}`,
    `The limit of every watch. {{kjv:Psalms 127:1|the watchman waketh but in vain}}`,
    `The watchman’s charge. {{kjv:Ezekiel 33:6|if the watchman see the sword come}}`,
    `The careless city. {{kjv:Judges 18:7|they dwelt careless}}`,
    `Broad learning. {{kjv:Daniel 1:4|skilful in all wisdom, and cunning in knowledge}}`,
    `Every part of the body. {{kjv:1 Corinthians 12:21|I have no need of thee}}`,
    `Sow in the morning and the evening. {{kjv:Ecclesiastes 11:6|withhold not thine hand}}`,
    `A word fitly spoken. {{kjv:Proverbs 25:11|apples of gold in pictures of silver}}`,
    `Weeks 126, 127 and 128 named, not re-taught.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, by whom all things consist.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Ecclesiastes 11:6',
      title: 'The bike shop that learned electric',
      body: `This is an openly made-up story. Mr. Alvarez had fixed bicycles in the same small shop for thirty years. When electric bikes started rolling through the door, he grumbled that they were computers on wheels, and he sent them to the big store across town. His granddaughter Lucia, who was fourteen, asked him one afternoon why he turned so many customers away. He said he was a bike man, not a computer man. Lucia found a free class on electric motors at the library and asked him to go with her. He went, mostly to keep her company. By the end of the class he was the one asking the most questions. That summer they learned batteries, motors and wiring together, and Lucia made a sign for the window: We fix all bikes. The shop was busier that fall than it had been in ten years. Mr. Alvarez still trued wheels by hand, the way he always had; he just knew more now. He taped a verse beside the cash register: in the morning sow thy seed, and in the evening withhold not thine hand. (Ecclesiastes 11:6)`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Ezekiel 33:6',
      title: 'The night guard of the grain store',
      body: `This is an openly made-up story, told with respect for the grain cooperatives of rural Kenya, where a village’s harvest is kept in one shared store. An old night guard named Kiprono had watched the cooperative’s grain store for twenty years. When the cooperative bought cameras and an alarm, the younger members said he was no longer needed. Kiprono did not argue. He asked only to stay one more month and teach someone how the cameras worked. During that month he noticed what the cameras could not: that the back wall was weakening where the rains ran, that two of the alarm wires had been chewed by rats, and that a stranger kept asking at the market when the guard changed. He told the committee each thing plainly, in words they understood. The wall was fixed, the wires replaced, and the stranger was watched. At the end of the month the committee asked Kiprono to stay, not to sit by the door, but to teach the young guards to see. He agreed. Over the store’s door he painted a verse from the prophet: if the watchman see the sword come, and blow not the trumpet. (Ezekiel 33:6)`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What did Nehemiah’s people do when enemies plotted against the wall?',
        options: ['Gave up', 'Made their prayer and set a watch day and night', 'Only prayed'],
        answer: 1,
        explain: 'Prayer and the watch, both. {{kjv:Nehemiah 4:9|set a watch against them day and night}}',
      },
      {
        q: 'What does Psalms 127:1 say about the watchman?',
        options: ['He never needs help', 'Except the city is kept by Him, the watchman waketh in vain', 'He is the only safety'],
        answer: 1,
        explain: 'Every watch depends on His keeping. {{kjv:Psalms 127:1|the watchman waketh but in vain}}',
      },
      {
        q: 'What does the speaker say about cybersecurity jobs and A.I.?',
        options: ['None will change', 'Some will need fewer people and others will need more', 'All will disappear'],
        answer: 1,
        explain: 'That is his forecast, taught as his. {{kjv:Proverbs 27:12|A prudent man foreseeth the evil}}',
      },
      {
        q: 'What happens if the watchman sees the sword and does not blow the trumpet?',
        options: ['Nothing', 'The blood is required at his hand', 'He is rewarded'],
        answer: 1,
        explain: 'The watchman’s charge is to warn. {{kjv:Ezekiel 33:6}}',
      },
      {
        q: 'How did the people of Laish live, according to Judges 18:7?',
        options: ['Careless, quiet and secure, with no magistrate', 'On constant watch', 'Behind high walls'],
        answer: 0,
        explain: 'Careless security invites trouble. {{kjv:Judges 18:7|they dwelt careless}}',
      },
      {
        q: 'How does Daniel 1:4 describe Daniel and his friends?',
        options: ['Skilful in all wisdom, cunning in knowledge, understanding science', 'Untrained', 'Skilled in one thing only'],
        answer: 0,
        explain: 'Broad learning is the generalist’s strength. {{kjv:Daniel 1:4|skilful in all wisdom, and cunning in knowledge}}',
      },
      {
        q: 'What does 1 Corinthians 12:21 say the eye cannot say to the hand?',
        options: ['I am better than thee', 'I have no need of thee', 'Follow me'],
        answer: 1,
        explain: 'Every part of the body is needed. {{kjv:1 Corinthians 12:21}}',
      },
      {
        q: 'What does Ecclesiastes 11:6 counsel?',
        options: ['Sow only once', 'Sow in the morning and withhold not thine hand in the evening', 'Never sow'],
        answer: 1,
        explain: 'No one knows which skill will prosper. {{kjv:Ecclesiastes 11:6}}',
      },
      {
        q: 'What is a word fitly spoken like, according to Proverbs 25:11?',
        options: ['Apples of gold in pictures of silver', 'A loud trumpet', 'A locked door'],
        answer: 0,
        explain: 'Explaining plainly is a gift. {{kjv:Proverbs 25:11}}',
      },
      {
        q: 'What does Proverbs 4:26 tell us to ponder?',
        options: ['Other people’s paths', 'The path of thy feet', 'Nothing'],
        answer: 1,
        explain: 'A straight path, not random moves. {{kjv:Proverbs 4:26|Ponder the path of thy feet, and let all thy ways be established}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Nehemiah 4:9 and Psalms 127:1 aloud before you say a word about security jobs. Then ask the room: who is the watchman in your house?
MINUTES 0 TO 10 - PRAY AND WATCH. Nehemiah 4:9; Psalms 127:1. Name weeks 126, 127 and 128.
MINUTES 10 TO 20 - THE FORECAST. Five roles shrinking, five growing, as the speaker sees it.
MINUTES 20 TO 30 - THE WATCHMAN AND THE CARELESS CITY. Ezekiel 33:6-7; Matthew 24:43; Judges 18:7; Proverbs 27:12; Proverbs 21:31.
MINUTES 30 TO 40 - THE GENERALIST AND THE BODY. Daniel 1:4, 1:20; 1 Corinthians 12:21; Ecclesiastes 11:6; Ecclesiastes 10:10.
MINUTES 40 TO 50 - SPEAK AND WALK STRAIGHT. Proverbs 25:11; Isaiah 50:4; Proverbs 24:3-4; Proverbs 4:25-26; Habakkuk 2:2; Hebrews 5:14.
MINUTES 50 TO 60 - WISDOM AND THE CLOSE. James 1:5; Proverbs 18:15; John 1:29, John 3:16, Hebrews 1:8, Colossians 1:17.`,
    talkingPoints: [
      `Set a watch against them day and night (Nehemiah 4:9).`,
      `The watchman waketh but in vain (Psalms 127:1).`,
      `If the watchman see the sword come (Ezekiel 33:6).`,
      `They dwelt careless (Judges 18:7).`,
      `Skilful in all wisdom (Daniel 1:4).`,
      `In the morning sow thy seed (Ecclesiastes 11:6).`,
      `A word fitly spoken (Proverbs 25:11).`,
      `Ponder the path of thy feet (Proverbs 4:26).`,
    ],
    discussionPrompts: [
      `Where in your life are you living careless, like Laish?`,
      `Which part of your work could a machine take, and which could it not?`,
      `Who taught you to explain hard things simply?`,
      `What is your path, not just your next random step?`,
      `How do prayer and watching belong together?`,
    ],
  },
  prayer: `Yahweh, You keep the city, and without You the watchman wakes in vain. Teach us to pray and keep the watch, to learn broadly and practice faithfully, to speak plainly to those we serve, and to walk a straight path instead of a scattered one. When our trades change, give us wisdom liberally, as You promised. Thank You for Jesus, the Lamb of Yahweh, by whom all things consist. In Jesus’ Name, Amen.`,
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
    `// sov${WEEK} - ${TITLE} (DR-2057).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    "// App lesson row 6c13c22e-29f7-4bd8-b94e-e86293f5b153, a security career forecast; the speaker's claims reported.",
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
