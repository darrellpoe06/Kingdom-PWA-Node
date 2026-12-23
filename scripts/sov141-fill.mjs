// =============================================================================
// sov141-fill - build Sovereign A.I. week 141 as its own file (DR-2201)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. Darrell sent a video through the app's Research
// lesson door; app lesson row dc6218e2-0cd9-4216-840a-86ef0dd248f8. A narrated
// explainer on six habits for getting better work from A.I. models (ambition, a
// rival judge, attack the premise, concrete checks, trust before autonomy,
// writing is thinking), credited to an engineer the narrator retells.
//
// PLACEMENT. Technology work, so Sovereign A.I., week 141, its own file (DR-1830).
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). The material and the intake note were
// run through infra/nas-lesson-parity/fixes/verse_retrieval.py before any verse
// was chosen. Of its candidates the lesson teaches Proverbs 18:17, Deuteronomy
// 25:15, Matthew 25:21, Habakkuk 2:2, Luke 17:10, Proverbs 18:13, Isaiah 30:8 and
// Luke 16:10. The rest come from the Word's own usage: let another praise thee
// (Proverbs 27:2; 16:2), two or three witnesses (2 Corinthians 13:1; 1
// Thessalonians 5:21), yea and nay (Matthew 5:37), the premise counted (Luke
// 14:28; Proverbs 14:15; Galatians 6:7; Matthew 7:17), haste refused (1 Timothy
// 5:22; Ecclesiastes 5:2), the king's own copy of the law (Deuteronomy 17:18,
// 17:19; Proverbs 3:3), ambition weighed (Ecclesiastes 9:10; Proverbs 16:3;
// Jeremiah 45:5), and why He allows costly mistakes (Proverbs 24:16; Hebrews
// 12:11; Proverbs 28:13).
//
// CARE (DR-2084, DR-0100). Everything said of the engineer and the other named
// people is retold through the narrator and unverified, as are all figures and
// the surgical-checklist history. No person is named in the lesson. The makers'
// sales pitch is omitted and not promoted; no model version is named.
//
// ONE TEACHING, ONE LESSON (DR-0610). Named, not re-taught: week 135 (an agent
// that drifted), week 136 (ideas tested) and week 139 (one memory, held where).
// NEW HERE: the person's own habits of asking and checking.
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

const WEEK = 141;
const ADDED = '2026-12-22';
const HELD = [];
const ID = 'sov141-let-another-man-praise-thee';
const TITLE = 'Let another man praise thee - a rival judge, a plain check, trust earned before it is handed over, and the thinking kept in your own hand';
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
  lesson: `WHERE WE STAND ON THE FACTS. RETOLD, by the narrator and taught as the narrator's: everything said of the engineer whose habits are described (thousands of changes in a month with almost no mistakes, a team that rewrote a product in weeks, many agents running at once); the share of her daily work spent on checking; what is credited to other named builders and an A.I. creator; that machine models favor work from their own family; the claims about what most people do; and the history of a surgical checklist, whose details are the narrator's. None of it is checked here. The makers' sales pitch at the end is left out. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. A video told about a worker and her habits with computer helpers. Those stories and numbers are what the video says. We have not checked them. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Everything the video says about the engineer and the other people it names is retold, and we haven't checked any of the numbers. The ad at the end is left out. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. The engineer's record, the figures, the remarks credited to other builders and the checklist history are the narrator's retelling, untested here; the closing sales pitch is omitted. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The account of the engineer, the figures, the sayings credited to others and the history of the surgical checklist all come retold through the narrator and have not been checked; the sales pitch that closes the video is set aside. ${REVIEW}.`,
};

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with your children tonight and ask them one open question: who checks your work, and do you like it when they do? Listen all the way to the end, then read Proverbs 27:2 together. Children, ask your mother or father about a time someone else caught a mistake they could not see. Then ask a friend to read Proverbs 18:17 with you this week, talk about it honestly, and pray for one another to welcome correction.`,
  child: `TALK ABOUT IT TOGETHER. Parents, read Matthew 5:37 with your children at bedtime and ask them what a plain yes or no looks like. Kids, ask your parents who checks their work at their job. Ask a friend to check one thing you made, and then pray with that friend.`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your kids one question tonight: when you use a computer helper for school, how do you check what it gives you? Listen first, then read Proverbs 18:17 together. Kids, ask your parents how they decide whom to trust with something important. Read Luke 16:10 with a friend this week, and pray for each other.`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your teenage children one honest question tonight: what thinking do you never want to hand to a machine? Listen to the end, then read Deuteronomy 17:18-19 together. Teens, ask your parents how they learned to judge their own work fairly. Read Proverbs 27:2 with a friend, and pray for each other.`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, sit with your grandchildren and tell them about the person who checked your work when you were young, and what you learned from their red pencil. Ask your own family what they write by hand, and listen to the end. Call a friend of many years, read Proverbs 27:2 together, and pray for one another.`,
};

const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE WORD FIRST. The Word does not let a worker grade himself: {{kjv:Proverbs 27:2}} {{kjv:Proverbs 16:2}} The first account always sounds right until it is tested: {{kjv:Proverbs 18:17}} {{kjv:Proverbs 18:13}} And a king of Israel was to write the law with his own hand: {{kjv:Deuteronomy 17:18}} {{kjv:Deuteronomy 17:19}}`,
  `WHAT WAS SENT. A narrated explainer sent in through the app on six habits for getting better work from A.I. models, credited to an engineer the narrator retells: ask for far better, not a polish; hand finished work to a rival model as a hostile judge, then decide yourself which criticisms hold; test the premise before drafting; use pass-or-fail checks instead of vague instructions; earn trust before handing over control, keeping a person on every step that cannot be undone; and write your own thinking, because outsourcing it loses your taste. Weeks 135, 136 and 139 taught nearby ground; this week teaches the person's own habits of asking and checking.`,
  `A RIVAL JUDGE. The narrator's sharpest point is the Word's oldest: a worker is not his own judge. Let another praise thee. The first to plead seems right until his neighbor searches him. Every word stands on more than one witness: {{kjv:2 Corinthians 13:1}} The narrator adds the right last step: you decide which criticisms hold. That is weighing, not handing over: {{kjv:1 Thessalonians 5:21}} The Word honors the one who welcomes the hard word: {{kjv:Proverbs 27:5}} {{kjv:Proverbs 27:6}} {{kjv:Proverbs 27:17}} {{kjv:Proverbs 12:1}} {{kjv:Proverbs 15:31}} {{kjv:Proverbs 19:20}} {{kjv:Proverbs 9:8}}`,
  `A PLAIN CHECK. Vague instructions slip; plain checks hold. Jesus asked for the same plainness in speech: {{kjv:Matthew 5:37}} The Word asks for an honest measure, the same every time: {{kjv:Deuteronomy 25:15}} A check that passes or fails is a just measure.`,
  `ATTACK THE PREMISE. Before you build, test the idea: {{kjv:Luke 14:28}} {{kjv:Proverbs 14:15}} The narrator says a tool multiplies whatever skill is at the keyboard, which is the Word's sowing and reaping in a new field: {{kjv:Galatians 6:7}} {{kjv:Matthew 7:17}}`,
  `TRUST EARNED BEFORE IT IS HANDED OVER. The narrator's fifth habit is the parable of the talents: {{kjv:Luke 16:10}} {{kjv:Luke 16:11}} {{kjv:Luke 16:12}} {{kjv:Matthew 25:21}} Hand nothing over in haste: {{kjv:1 Timothy 5:22}} And be slow where a word or a step cannot be taken back: {{kjv:Ecclesiastes 5:2}} Keep a person on every door that does not open twice.`,
  `WRITE IT YOURSELF. The king of Israel was to write his own copy of the law, read it all his days, and so learn to fear Yahweh. Writing by your own hand is how the Word gets into the heart: {{kjv:Proverbs 3:3}} And when Yahweh wanted a word kept, He said to write it plain: {{kjv:Habakkuk 2:2}} {{kjv:Isaiah 30:8}} {{kjv:Psalms 45:1}} {{kjv:Deuteronomy 6:9}} The narrator's warning, that outsourcing the thinking loses your taste, is the reason the king held the pen.`,
  `AMBITION, WEIGHED. Asking for far better is good when it serves: {{kjv:Ecclesiastes 9:10}} {{kjv:Colossians 3:23}} {{kjv:Proverbs 16:3}} The Word also checks the ambition that serves only self: {{kjv:Jeremiah 45:5}} And when the work is done, the servant still says he did his duty: {{kjv:Luke 17:10}}`,
  `WHY HE ALLOWS IT. Why does Yahweh let us make costly mistakes, a step that cannot be undone, a message sent to thousands? The fall is not the end: {{kjv:Proverbs 24:16}} The correction trains: {{kjv:Hebrews 12:11}} And the one who confesses finds mercy: {{kjv:Proverbs 28:13}}`,
  `WEIGHED BY THE WORD. The narrator and the engineer described are near His Ways in refusing to let a worker grade his own work, for {{kjv:Proverbs 27:2|Let another man praise thee, and not thine own mouth}}, in plain checks (Matthew 5:37), in trust earned before it is handed over (Luke 16:10), and in keeping the thinking and the pen (Deuteronomy 17:18). They are partly far where ambition is only for more output, for the Word asks whom the great things serve (Jeremiah 45:5). The makers' pitch at the end is left out. No one is weighed with contempt.`,
  `THE LAMB. Jesus, the Lamb of Yahweh, did only what He saw the Father do, and His word was yea and amen: {{kjv:John 1:29}}`,
];

const CHILD = `${TITLE}.
FIRST, THE BIBLE. The Bible says {{kjv:Proverbs 27:2|Let another man praise thee, and not thine own mouth}} That means we should not be the only ones who say our work is good. Someone else should check it too.
WHAT HAPPENED. A video told about a worker who uses computer helpers to do her job. She has six habits to make the helpers do good work. One habit is to ask a different helper to check the work, because a helper is too nice when it grades itself.
ASK A FRIEND TO CHECK. When you finish a drawing or homework, ask someone else to look at it. The Bible says {{kjv:Proverbs 18:17|He that is first in his own cause seemeth just}} The first story sounds right until someone else asks questions.
SAY IT PLAINLY. Jesus said {{kjv:Matthew 5:37|let your communication be, Yea, yea; Nay, nay}} A good check has a clear yes or no.
SMALL THINGS FIRST. Jesus said {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}} You get trusted with big jobs after you do small jobs well.
WRITE IT YOURSELF. Long ago, a king had to write Yahweh's law in a book with his own hand. The Bible says {{kjv:Deuteronomy 17:18|he shall write him a copy of this law in a book}} Writing helps us think and remember.
THINK FIRST. Before you start a big project, ask if your idea is a good one. Jesus said a builder counts first.
TRY IT TOGETHER FIRST. When you get a new toy or game, a grown-up shows you how first. Then you try it while they watch. Later you can do it alone. That is how trust grows.
BE KIND WHEN CHECKED. When someone finds a mistake in your work, say thank you. They are helping you. The Bible says {{kjv:Proverbs 12:1|Whoso loveth instruction loveth knowledge}} Then fix it and try again. Friends who tell us the truth are a gift from Yahweh.
WHY DOES YAHWEH LET US MAKE MISTAKES? Mistakes help us learn. Yahweh helps us get back up. When we say sorry, He is kind to us.
WEIGHED BY THE WORD. Letting others check our work is Yahweh's way. Doing big things just to show off is not.
JESUS. Jesus, the Lamb of Yahweh, always told the truth plainly. {{kjv:John 1:29}}
A PRAYER FOR TODAY. Yahweh, help me welcome friends who check my work, and help me think for myself. Amen.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
START WITH THE WORD. {{kjv:Proverbs 27:2|Let another man praise thee, and not thine own mouth}} You're not the best judge of your own work. Neither is the machine that made it.
THE VIDEO. A narrator explains six habits credited to an engineer who uses lots of A.I. agents. Ask big. Use a rival judge: have a different A.I. review the work, because one grading itself is too generous, and then you decide which criticisms are right. Attack the premise before you start. Use plain pass-or-fail checks instead of vague instructions. Earn trust before handing over control. And write your own thinking.
A RIVAL JUDGE. {{kjv:Proverbs 18:17|He that is first in his own cause seemeth just; but his neighbour cometh and searcheth him}} The first version always sounds right. Let someone else search it. Then weigh what they say yourself.
PLAIN CHECKS. {{kjv:Matthew 5:37|let your communication be, Yea, yea; Nay, nay}} A check like does it have a title passes or fails. A request like make it better doesn't.
TEST THE IDEA. Jesus said a builder {{kjv:Luke 14:28|sitteth not down first, and counteth the cost}} A tool multiplies whatever you bring, good habits or bad ones. You reap what you sow.
TRUST, EARNED. {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}} Do it by hand with the tool first. Keep a person in charge of anything you can't undo.
WRITE IT YOURSELF. The king had to write his own copy of the law: {{kjv:Deuteronomy 17:18|he shall write him a copy of this law in a book}} Writing is how you think. If a machine does your writing, you slowly lose the ability to tell good from bad.
AMBITION. Aim high and work with all your might. But the Bible also asks whom the big goal is for.
ONE-WAY DOORS. Some mistakes you can undo, like a typo. Some you can't, like a message sent to everyone. Before you let any tool act on its own, ask which kind of door it is. If it only opens once, a person checks it first, every time.
WHEN THE CHECK STINGS. It's hard to hear that your work has problems. But the person who points them out before your teacher, your coach or your boss does is doing you a favor. Say thanks, look at each point honestly, and fix what's actually wrong. {{kjv:Proverbs 27:6|Faithful are the wounds of a friend}} That's how good work gets made.
WHY HE ALLOWS IT. Why does Yahweh let us make mistakes that cost a lot? The just man falls and gets up again. Correction trains us. Confess it and find mercy.
WEIGHED BY THE WORD. The narrator is near in letting others check the work, plain checks, earned trust and writing your own thinking. Partly far where ambition is only about output. No contempt.
JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}}, whose word was always plain.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE STANDARD. {{kjv:Proverbs 27:2|Let another man praise thee, and not thine own mouth}} Proverbs 16:2 adds that every way seems clean in its owner's eyes. Self-grading is the oldest bias there is.
THE VIDEO. A narrator lays out six habits credited to an engineer who runs many A.I. agents: ask for work far better than a polish; send finished work to a rival model as a hostile judge and then decide which criticisms hold; attack the premise before drafting; replace nuance with pass-or-fail checks; earn trust before handing over autonomy, keeping a human on every irreversible step; and keep the thinking and the final writing yourself.
THE RIVAL JUDGE. {{kjv:Proverbs 18:17|He that is first in his own cause seemeth just; but his neighbour cometh and searcheth him}} Paul adds {{kjv:2 Corinthians 13:1|In the mouth of two or three witnesses shall every word be established}} The narrator's last step matters: you weigh the critique; you do not obey it blindly.
PLAIN CHECKS. {{kjv:Matthew 5:37|let your communication be, Yea, yea; Nay, nay}} Deuteronomy 25:15 asks for a just measure, the same every time. A binary check is a just measure.
THE PREMISE. Luke 14:28 says count before building, and Proverbs 14:15 says the prudent look well to their going. A tool multiplies the skill at the keyboard, which is Galatians 6:7 in a new field.
TRUST BEFORE AUTONOMY. {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}} First Timothy 5:22 warns against handing authority over in haste. Keep a person on every door that does not open twice.
YOUR OWN PEN. {{kjv:Deuteronomy 17:18|he shall write him a copy of this law in a book}} The king wrote his own copy so the Word would shape him. Habakkuk 2:2 says write the vision plain. Outsourcing the thinking dulls the judgment the other five habits depend on.
AMBITION, WEIGHED. Ecclesiastes 9:10 says work with all your might. Jeremiah 45:5 asks whether the great things are for yourself.
TWO KINDS OF DOORS. Some steps can be undone and some cannot. A draft can be rewritten. A message sent to every customer cannot be called back. The narrator's rule is to let the tool work alone only on reversible steps, and to keep a person on every one-way door.
WHEN THE CRITIQUE STINGS. Hard feedback feels like an attack, but it costs less than failing in public. Thank the reviewer, for {{kjv:Proverbs 27:6|Faithful are the wounds of a friend}} Sort each point into right, wrong or unclear. Fix what is right, and ask about what is unclear. That habit, more than any tool, is what makes work good.
WHY HE ALLOWS IT. Why does Yahweh let costly mistakes happen? Proverbs 24:16: the just man rises again. Hebrews 12:11: correction yields fruit. Proverbs 28:13: confession finds mercy.
WEIGHED BY THE WORD. The narrator is near in refusing self-grading, in plain checks, earned trust and keeping the pen. Partly far where ambition serves output alone. No contempt.
JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} whose yes was yes.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE WORD BEFORE THE WORK. {{kjv:Proverbs 27:2|Let another man praise thee, and not thine own mouth}}; all the ways of a man are clean in his own eyes, but the spirits are weighed by Another. Many of us remember the editor, the foreman or the teacher whose red pencil made us better.
WHAT WAS SENT. A narrated explainer describes six habits credited to an engineer who directs many A.I. agents: to ask boldly, to send finished work to a rival model as a hostile judge and then weigh the criticism oneself, to test the premise before drafting, to prefer plain checks to vague instruction, to earn trust before granting autonomy, keeping a person over every step that cannot be undone, and to keep one's own thinking and writing.
THE RIVAL JUDGE. {{kjv:Proverbs 18:17|He that is first in his own cause seemeth just; but his neighbour cometh and searcheth him}}; {{kjv:2 Corinthians 13:1|In the mouth of two or three witnesses shall every word be established}}; and {{kjv:Proverbs 27:6|Faithful are the wounds of a friend}}.
PLAIN CHECKS. {{kjv:Matthew 5:37|let your communication be, Yea, yea; Nay, nay}}; a perfect and just measure shalt thou have.
THE PREMISE. Sit down first and count the cost, for the prudent man looketh well to his going; and what a man soweth, that shall he also reap.
TRUST EARNED. {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}}; lay hands suddenly on no man; and be not rash with thy mouth.
THE PEN IN HIS OWN HAND. {{kjv:Deuteronomy 17:18|he shall write him a copy of this law in a book}}, and read therein all the days of his life. Many of us still keep letters and notebooks in our own hand, and know that the writing was the thinking.
AMBITION, WEIGHED. Whatsoever thy hand findeth to do, do it with thy might; and seekest thou great things for thyself? seek them not.
DOORS THAT OPEN ONCE. There are steps one may take back and steps one may not, and the wise worker, having learned this through years of small regrets, keeps his own hand upon every door that opens only once, however capable the help he has been given.
WHY HE ALLOWS IT. Many of us have made a mistake that could not be called back. A just man falleth seven times, and riseth up again; no chastening seemeth joyous for the present; and whoso confesseth shall have mercy.
WEIGHED BY THE WORD. The narrator is near in refusing self-grading, in plain checks, in trust earned and in keeping the pen; partly far where ambition serves output alone. No contempt.
FOR OUR GRANDCHILDREN. They will be offered machines that write for them, grade them and praise them, and those of us who were made better by a stern teacher's red ink can teach them to keep the pen in their own hand, to welcome correction gladly, and to let another praise them.
THE CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} whose word was yea and amen.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent an explainer through the app's lesson door: six habits for getting better work from A.I. models, credited to an engineer the narrator retells.
THE WORD FIRST. {{kjv:Proverbs 27:2|Let another man praise thee, and not thine own mouth}} {{kjv:Proverbs 18:17|his neighbour cometh and searcheth him}}
THE BRIGHT LINE. Let another judge the work, check it plainly, earn trust before handing over control, and keep the thinking in your own hand.
PLACEMENT. Sovereign A.I., week 141, because a house that uses machines must keep its own judgment.
CLOSE. Jesus, the Lamb of Yahweh, whose word was yea and amen.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 141 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines by hand. One piece of your work someone else will check this week. One plain yes-or-no check for it. One decision you will not hand to a machine. {{kjv:Deuteronomy 17:18|he shall write him a copy of this law in a book}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Proverbs 27:2}} {{kjv:Proverbs 18:17}} {{kjv:Matthew 5:37}} {{kjv:Luke 16:10}} {{kjv:Deuteronomy 17:18}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on the work in your hands.
First, read Proverbs 27:2 and 18:17. Write down who checks your work, and who should.
Second, read Matthew 5:37 and Deuteronomy 25:15. Write one plain check for something you make.
Third, read Deuteronomy 17:18-19. Write down what you will keep writing by your own hand.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the judge. Name the person or the second tool who will review one piece of your work.
Two: the check. Write one pass-or-fail check you will hold it to.
Three: the pen. Name one thing you will write yourself, start to finish.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Hand your work to the judge you named and weigh each criticism yourself.
Hold the work to your plain check.
At the end of the week, answer three questions to the person who is asking. Who judged your work? Did it pass your check? What did you write yourself?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `An explainer sent through the lesson door, answered from the Word. {{kjv:Proverbs 27:2|Let another man praise thee, and not thine own mouth}}`,
    `The neighbor who searches. {{kjv:Proverbs 18:17|his neighbour cometh and searcheth him}}`,
    `Clean in his own eyes. {{kjv:Proverbs 16:2|All the ways of a man are clean in his own eyes}}`,
    `A plain check. {{kjv:Matthew 5:37|let your communication be, Yea, yea; Nay, nay}}`,
    `A just measure. {{kjv:Deuteronomy 25:15|a perfect and just measure shalt thou have}}`,
    `Trust earned. {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}}`,
    `The pen in his own hand. {{kjv:Deuteronomy 17:18|he shall write him a copy of this law in a book}}`,
    `Write it plain. {{kjv:Habakkuk 2:2|Write the vision, and make it plain upon tables}}`,
    `Weeks 135, 136 and 139 named, not re-taught.`,
    `Jesus confessed as the Lamb of Yahweh, whose word was yea and amen.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The essay and the grandmother',
      body: `This is an openly made-up story. A high school junior wrote an essay for a scholarship and asked a chat helper to grade it. The helper said it was excellent. She was about to send it when her grandmother, a retired English teacher, asked to read it first. Her grandmother handed it back covered in pencil marks: a claim with no proof, a paragraph that said the same thing twice, and a closing line that did not answer the question at all. The girl was annoyed for an hour, then rewrote it by hand at the kitchen table. She won the scholarship. Her grandmother had written a verse at the top of the first page: {{kjv:Proverbs 27:2|Let another man praise thee, and not thine own mouth}}`,
      verse: 'Proverbs 27:2',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The message that could not be called back',
      body: `This is an openly made-up story. A small bakery in Lagos set up an automated helper to send its weekly specials to customers. It worked well for months, so the owner let it send on its own. One Friday it sent a half-price code meant for one loyal customer to every name on the list, and the bakery lost a month of profit honoring it. The owner did not blame the helper. She sat down and sorted every task into ones she could undo and ones she could not, and from then on she read every message before it went out. On her office wall she taped the verse her pastor had read that Sunday: {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}}`,
      verse: 'Luke 16:10',
    },
  ],
  quiz: {
    questions: [
      {
        q: 'Who should praise thee, according to Proverbs 27:2?',
        options: ['Another man, and not thine own mouth', 'Only yourself', 'No one'],
        answer: 0,
        explain: 'A worker is not his own judge. {{kjv:Proverbs 27:2}}',
      },
      {
        q: 'What happens to him that is first in his own cause, in Proverbs 18:17?',
        options: ['His neighbour cometh and searcheth him', 'He always wins', 'He is ignored'],
        answer: 0,
        explain: 'The first account is tested. {{kjv:Proverbs 18:17}}',
      },
      {
        q: 'How are the ways of a man in his own eyes, according to Proverbs 16:2?',
        options: ['Clean', 'Dirty', 'Unknown'],
        answer: 0,
        explain: 'Self-grading is generous. {{kjv:Proverbs 16:2}}',
      },
      {
        q: 'How did Jesus say our communication should be, in Matthew 5:37?',
        options: ['Yea, yea; Nay, nay', 'Long and vague', 'Silent'],
        answer: 0,
        explain: 'A plain check. {{kjv:Matthew 5:37}}',
      },
      {
        q: 'What kind of measure does Deuteronomy 25:15 require?',
        options: ['A perfect and just measure', 'Whatever is convenient', 'Two different measures'],
        answer: 0,
        explain: 'The same measure every time. {{kjv:Deuteronomy 25:15}}',
      },
      {
        q: 'What did Jesus say of him that is faithful in that which is least, in Luke 16:10?',
        options: ['He is faithful also in much', 'He should stay small', 'Nothing'],
        answer: 0,
        explain: 'Trust earned before it is handed over. {{kjv:Luke 16:10}}',
      },
      {
        q: 'What was the king to write, in Deuteronomy 17:18?',
        options: ['A copy of this law in a book', 'Nothing', 'Only his own name'],
        answer: 0,
        explain: 'The pen in his own hand. {{kjv:Deuteronomy 17:18}}',
      },
      {
        q: 'What does 1 Timothy 5:22 warn against?',
        options: ['Laying hands suddenly on any man', 'Praying', 'Reading'],
        answer: 0,
        explain: 'Hand nothing over in haste. {{kjv:1 Timothy 5:22}}',
      },
      {
        q: 'What does Habakkuk 2:2 say to do with the vision?',
        options: ['Write it, and make it plain', 'Hide it', 'Forget it'],
        answer: 0,
        explain: 'Writing keeps the word. {{kjv:Habakkuk 2:2}}',
      },
      {
        q: 'What does Proverbs 24:16 say the just man does when he falls?',
        options: ['Riseth up again', 'Stays down', 'Blames others'],
        answer: 0,
        explain: 'Why He allows costly mistakes. {{kjv:Proverbs 24:16}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Proverbs 27:2 and 18:17 aloud before you say a word about A.I. Then ask the room: who checks your work, and do you let them?
MINUTES 0 TO 10 - LET ANOTHER PRAISE THEE. Proverbs 27:2; 16:2; 18:17; 18:13. Name weeks 135, 136 and 139.
MINUTES 10 TO 20 - THE RIVAL JUDGE AND THE PLAIN CHECK. 2 Corinthians 13:1; 1 Thessalonians 5:21; Matthew 5:37; Deuteronomy 25:15.
MINUTES 20 TO 30 - THE PREMISE. Luke 14:28; Proverbs 14:15; Galatians 6:7; Matthew 7:17.
MINUTES 30 TO 40 - TRUST AND THE PEN. Luke 16:10; Matthew 25:21; 1 Timothy 5:22; Ecclesiastes 5:2; Deuteronomy 17:18-19; Proverbs 3:3; Habakkuk 2:2; Isaiah 30:8.
MINUTES 40 TO 50 - AMBITION AND WHY HE ALLOWS IT. Ecclesiastes 9:10; Proverbs 16:3; Jeremiah 45:5; Luke 17:10; Proverbs 24:16; Hebrews 12:11; Proverbs 28:13.
MINUTES 50 TO 60 - WEIGHED, AND THE CLOSE. John 1:29.`,
    talkingPoints: [
      `Let another praise thee (Proverbs 27:2).`,
      `The neighbor searches (Proverbs 18:17).`,
      `Yea, yea; nay, nay (Matthew 5:37).`,
      `Faithful in least (Luke 16:10).`,
      `The king's own copy (Deuteronomy 17:18).`,
      `Write it plain (Habakkuk 2:2).`,
    ],
    discussionPrompts: [
      `Why are we generous when we grade our own work?`,
      `What plain yes-or-no check could you hold one piece of your work to?`,
      `Which decisions should never be handed to a machine?`,
      `What do you still write by hand, and why does it matter?`,
    ],
  },
  prayer: `Yahweh, every way of ours seems clean in our own eyes, and You weigh the spirits. Give us humility to let another search our work, plainness to say yes and no, patience to earn trust before we hand it over, and faithfulness to keep the pen in our own hand. Thank You for Jesus, the Lamb of Yahweh, whose word was yea and amen. In Jesus’ Name, Amen.`,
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
    `// sov${WEEK} - ${TITLE} (DR-2201).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    '// App lesson row dc6218e2-0cd9-4216-840a-86ef0dd248f8, an explainer on habits for getting better work from A.I. models; every account retold, no person or product named.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
