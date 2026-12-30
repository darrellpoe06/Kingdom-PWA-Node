// =============================================================================
// sov142-fill - build Sovereign A.I. week 142 as its own file (DR-2217)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. Darrell sent a video through the app's Research
// lesson door; app lesson row 9754efa4-3a57-4dbb-abb2-bb2557132972. One episode
// of a national network's daily political program: a chip company's chief, a
// cabinet secretary's coming testimony, a prisoner swap, and at length federal
// A.I. regulation with two representatives, a senator and a reporter panel.
//
// PLACEMENT. Technology work, so Sovereign A.I., week 142, its own file (DR-1830).
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). The material and the intake note were
// run through infra/nas-lesson-parity/fixes/verse_retrieval.py before any verse
// was chosen. Of its candidates the lesson teaches Proverbs 11:14, Exodus 18:21,
// Proverbs 29:2, Proverbs 22:3, Proverbs 18:17, Proverbs 15:22, Proverbs 24:6,
// Exodus 18:22, Deuteronomy 1:13, Proverbs 27:12 and Proverbs 18:13. The rest come
// from the Word's own usage: the king who takes gifts (Proverbs 29:4), counting
// the cost and haste refused (Luke 14:28; Proverbs 21:5, 19:2), lean not on thine
// own understanding (Proverbs 3:5, 3:7; Deuteronomy 29:29), the simple and the
// false report (Proverbs 14:15; Exodus 23:1; 1 Thessalonians 5:21), rulers under
// the Ruler (Romans 13:1; Daniel 2:21; Psalms 2:10; 1 Timothy 2:1, 2:2), trust
// not in chariots (Psalms 20:7), why He allows the race (Proverbs 21:1; Isaiah
// 40:23; Genesis 11:6, 11:7; Psalms 46:10), and the Counsellor (Isaiah 9:6).
//
// CARE (DR-0076, DR-0100). The reported private conduct of the chip chief rests
// on unnamed sources and is disputed: it is left out of the lesson. Whether
// anyone misled Congress is open, not a finding. The senator's words on a former
// secretary and a border killing are his judgments and are not carried. Every
// poll, sum and security claim is unverified. No company, network, person or
// A.I. model is named in a reader place.
//
// ONE TEACHING, ONE LESSON (DR-0610). Named, not re-taught: week 135 (agents
// that drifted), week 138 (no smith found, who may hold the tools) and the World
// Issues class's claim on A.I. regulation. NEW HERE: rulers, counsel and
// guardrails, and how a household reads the news of them.
//
// re-review: 2027-03-23.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 142;
const ADDED = '2026-12-23';
const HELD = [];
const ID = 'sov142-in-the-multitude-of-counsellors-there-is-safety';
const TITLE =
  'In the multitude of counsellors there is safety - who sets the guardrails on the machine, the rulers it needs, and how a household reads the news of it';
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

const REVIEW = 're-review: 2027-03-23';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED, by the program and its guests, and taught as theirs: that lawmakers of both parties hope to pass a federal A.I. bill in the coming year; that one A.I. model was able to break the security of banks, hospitals and water systems; that a power line takes twenty years to build; every poll, sum and count. OPEN, not findings: whether any official misled Congress, and a cabinet secretary's conflict-of-interest questions. LEFT OUT: the reported private conduct of a chip company's chief, which rests on unnamed sources and is disputed; the senator's judgments on named people. No person, company, network or model is named here. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. A news show told about leaders and computer helpers. The numbers and stories are what the show says. We have not checked them. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. The show's claims, polls and numbers are reported, not checked. Whether anyone misled Congress is an open question, not a fact. Gossip about one boss is left out. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Every poll, sum and security claim is the program's report, untested here; whether anyone misled Congress is open; the reported private conduct of one executive rests on unnamed sources and is left out. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The program's figures, polls and claims about what one machine could break are reported and unchecked; whether any official misled Congress remains an open question; and the reported private conduct of one executive, resting on unnamed sources and disputed, is set aside. ${REVIEW}.`,
};

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with your children after the news tonight and ask them one open question: who should decide the rules for computer helpers, and why? Listen all the way to the end, then read Proverbs 11:14 together. Children, ask your mother or father how they decide whether a news story is true. Then ask a friend to read Proverbs 18:17 with you this week, talk about it, and pray for the leaders of your land.`,
  child: `TALK ABOUT IT TOGETHER. Parents, read Proverbs 11:14 with your children at bedtime and ask them who gives your family good advice. Kids, ask your parents how they know when a story is true. Read Proverbs 22:3 with a friend, and then pray with that friend for your leaders.`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your kids one question tonight: what rule would you put on a computer helper first? Listen first, then read Exodus 18:21 together. Kids, ask your parents how they check a news story before they share it. Read Proverbs 18:17 with a friend this week, and pray for your leaders.`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your teenage children one honest question tonight: who do you trust to set the rules for machines you use every day? Listen to the end, then read Proverbs 29:2 together. Teens, ask your parents how they tell a report from a rumor. Read Proverbs 22:3 with a friend, and pray for those in authority.`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, sit with your grandchildren and tell them about a leader you trusted and why. Ask your own family how they sort the news before they repeat it, and listen to the end. Call a friend of many years, read 1 Timothy 2:1-2 together, and pray for those in authority.`,
};

const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE WORD FIRST. The Word puts safety in many counsellors, not in one voice: {{kjv:Proverbs 11:14}} {{kjv:Proverbs 15:22}} {{kjv:Proverbs 24:6}} {{kjv:Proverbs 20:18}} And when Moses could not carry the people alone, his father-in-law told him what kind of men to set over them: {{kjv:Exodus 18:21}} {{kjv:Exodus 18:22}}`,
  `WHAT WAS SENT. One episode of a national network's daily political program, sent in through the app. Much of it was on federal A.I. regulation, with two representatives of different parties, a senator and a panel of reporters. Weeks 135 and 138 taught nearby ground, and the World Issues class weighs a claim about A.I. regulation; they are named here, not re-taught. This week is about rulers, counsel and guardrails.`,
  `WHO SETS THE GUARDRAILS. The representatives describe a caucus of both parties working on a bill. The Word asks first what kind of people should write it: {{kjv:Deuteronomy 1:13}} It says what the land feels when they are right: {{kjv:Proverbs 29:2}} And it warns what a gift does to a ruler: {{kjv:Proverbs 29:4}} A guardrail written by those who profit from the road is not much of a guardrail.`,
  `THE BRAKE BEFORE THE SPEED. One representative says that if you drive fast down the lane of new invention, the airbags, seat belts and brakes must be in place first; another wants a leader able to shut a model down when it turns dangerous. The Word said it long ago: {{kjv:Proverbs 22:3}} {{kjv:Proverbs 27:12}} {{kjv:Luke 14:28}} {{kjv:Proverbs 21:5}} {{kjv:Proverbs 19:2}} The same representative admits that technology always moves faster than Congress. That is the reason to build the brake first, not the reason to skip it.`,
  `WHAT WE DO NOT UNDERSTAND. The host quotes an A.I. maker who says there are parts of these systems no one understands, and he asks how much confidence anyone can have in human control of what humans do not understand. The Word draws the line between what is given to us and what is not: {{kjv:Deuteronomy 29:29}} It warns against trusting our own cleverness: {{kjv:Proverbs 3:5}} {{kjv:Proverbs 3:7}} A house that does not understand a tool keeps a hand on the switch.`,
  `READING THE NEWS. The program leans on jokes and film clips to carry heavy stories, and it reports charges against named people that are still open. A household reads that kind of news the Word's way: {{kjv:Proverbs 18:17}} {{kjv:Proverbs 18:13}} {{kjv:Proverbs 14:15}} {{kjv:1 Thessalonians 5:21}} And it does not pass a charge along that has not been proven: {{kjv:Exodus 23:1}} {{kjv:Proverbs 12:22}}`,
  `RULERS UNDER THE RULER. Every senator, secretary and chief answers to One above them: {{kjv:Romans 13:1}} {{kjv:Daniel 2:21}} {{kjv:Psalms 2:10}} Their authority is lent: {{kjv:Proverbs 8:15}} So the believer prays for them by name, whatever party they belong to: {{kjv:1 Timothy 2:1}} {{kjv:1 Timothy 2:2}}`,
  `WHY HE ALLOWS IT. Why does Yahweh let a powerful tool race ahead of the rulers who should guard it? The Word does not say the race is out of His hand. The ruler's heart is in it: {{kjv:Proverbs 21:1}} He can bring the mighty to nothing: {{kjv:Isaiah 40:23}} When men once built to make a name for themselves, He saw it and came down: {{kjv:Genesis 11:6}} {{kjv:Genesis 11:7}} And He tells His people to be still and know Him: {{kjv:Psalms 46:10}}`,
  `WEIGHED BY THE WORD. The representatives are near His Ways in seeking counsel across parties, for {{kjv:Proverbs 11:14|in the multitude of counsellors there is safety}}, and in putting the brake before the speed (Proverbs 22:3) and a person in control. They are partly far where safety is argued only as winning a race against another nation, for {{kjv:Psalms 20:7|Some trust in chariots, and some in horses}}. The senator is near in calling for real guardrails; his judgments on named people are his, not carried here (Exodus 23:1). The host is near in asking how humans can control what they do not understand. No one is weighed with contempt.`,
  `THE LAMB. The Son who was given carries a government no machine can shake, and one of His names is Counsellor: {{kjv:Isaiah 9:6}} Jesus is the Lamb of Yahweh: {{kjv:John 1:29}}`,
];

const CHILD = `${TITLE}.
FIRST, THE BIBLE. The Bible says {{kjv:Proverbs 11:14|in the multitude of counsellors there is safety}} That means it is safer when many wise people give advice, not just one.
WHAT HAPPENED. A news show talked about computer helpers that can think fast. Leaders in our country want to make rules for them. People from both sides are working together.
GOOD LEADERS. Long ago, Moses needed helpers to lead. He was told to pick {{kjv:Exodus 18:21|able men, such as fear God, men of truth, hating covetousness}} That means good leaders love Yahweh, tell the truth, and are not greedy.
HAPPY PEOPLE. The Bible says {{kjv:Proverbs 29:2|When the righteous are in authority, the people rejoice}} Good leaders make a land glad.
BRAKES FIRST. A bike needs brakes before you ride fast down a hill. One leader said computer helpers need brakes too. The Bible says {{kjv:Proverbs 22:3|A prudent man foreseeth the evil, and hideth himself}} A wise person sees trouble coming and gets ready.
SOME THINGS WE DON'T KNOW. Even the people who make these helpers don't understand everything inside them. So grown-ups keep a hand on the off switch.
CHECK THE STORY. The Bible says {{kjv:Proverbs 18:17|He that is first in his own cause seemeth just}} The first story sounds right until someone asks questions. So we don't believe every story right away.
DON'T SPREAD IT. The Bible says {{kjv:Exodus 23:1|Thou shalt not raise a false report}} If you are not sure, don't tell it.
PRAY FOR LEADERS. The Bible tells us to pray {{kjv:1 Timothy 2:2|For kings, and for all that are in authority}} You can pray for them tonight.
A HAND ON THE SWITCH. At home, grown-ups decide when the TV or tablet is on. That keeps everyone safe. Good rules for computer helpers work the same way.
LEADERS NEED PRAYER. Being a leader is hard. Leaders need wisdom from Yahweh. When you pray for them, you help.
WHY DOES YAHWEH LET BIG THINGS MOVE SO FAST? Yahweh is still in charge. He holds the hearts of leaders in His hand. He says {{kjv:Psalms 46:10|Be still, and know that I am God}}
WEIGHED BY THE WORD. The leaders were right to ask many people for advice. They were right to want brakes. It is wrong to only care about winning.
JESUS. Jesus, the Lamb of Yahweh, is called Counsellor. He gives the best advice of all. {{kjv:John 1:29}}
A PRAYER FOR TODAY. Yahweh, give our leaders wisdom, and help me listen to good advice. Amen.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
START WITH THE WORD. {{kjv:Proverbs 11:14|in the multitude of counsellors there is safety}} One voice can be wrong. Many wise voices are safer.
THE SHOW. A political news program spent a long stretch on whether Congress should pass rules for A.I. Two lawmakers from different parties described working together on a bill. A senator called for real guardrails. The show also covered other stories, but this lesson stays on the rules for the machines.
WHO WRITES THE RULES. Moses was told to choose {{kjv:Exodus 18:21|able men, such as fear God, men of truth, hating covetousness}} That's a good test for anyone writing rules for powerful tools: do they fear Yahweh, tell the truth, and refuse to be bought?
WHEN IT'S RIGHT. {{kjv:Proverbs 29:2|When the righteous are in authority, the people rejoice}} Proverbs adds that {{kjv:Proverbs 29:4|he that receiveth gifts overthroweth it}}
BRAKES BEFORE SPEED. One lawmaker said if you're going to drive fast, you need airbags, seat belts and brakes first. {{kjv:Proverbs 22:3|A prudent man foreseeth the evil, and hideth himself}} Jesus said a builder counts the cost before starting.
WHAT NOBODY UNDERSTANDS. The host quoted an A.I. maker who said parts of these systems aren't understood even by their makers. Proverbs says {{kjv:Proverbs 3:5|lean not unto thine own understanding}} If nobody fully understands it, keep a hand on the off switch.
READING THE NEWS. {{kjv:Proverbs 18:17|He that is first in his own cause seemeth just}} The first version of a story always sounds right. Wait for the other side. Exodus 23:1 says don't spread a false report.
PRAY FOR THEM. First Timothy 2 says pray for kings and everyone in authority, no matter their party.
THE OFF SWITCH. One lawmaker wants a leader to be able to shut down a model that turns dangerous. That's like a parent who can unplug the game console. It isn't fear; it's wisdom.
NOT ONLY A RACE. The show talked a lot about beating another nation. Winning isn't the only goal. A tool built only to win can hurt people at home too.
YOUR HOUSE TOO. Your family can set its own guardrails: nothing bought without a yes, phones away at dinner, and anyone can turn it off.
WHY HE ALLOWS IT. Why does Yahweh let technology race ahead of the people who should guard it? The king's heart is {{kjv:Proverbs 21:1|in the hand of the LORD, as the rivers of water}} At Babel, people built to make a name for themselves, and He came down. He's not surprised, and He's not behind.
WEIGHED BY THE WORD. The lawmakers are near in seeking advice across parties and wanting brakes first. They're partly far when safety is only about beating another nation; Psalm 20:7 says some trust in chariots. The senator is near in calling for guardrails. No contempt.
JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}}, and Isaiah calls Him Counsellor.
YOUR PART. Before you share a news clip, ask: is this proven, or just reported?
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE STANDARD. {{kjv:Proverbs 11:14|in the multitude of counsellors there is safety}} Proverbs 15:22 adds that purposes fail without counsel. Safety is shared wisdom, not one confident voice.
THE PROGRAM. A daily political show covered a chip company's chief, a cabinet secretary's testimony, a prisoner swap, and at length A.I. regulation: two representatives from different parties, a senator and a reporter panel. This week stays on rulers, counsel and guardrails.
WHO WRITES THE RULES. Jethro's test: {{kjv:Exodus 18:21|able men, such as fear God, men of truth, hating covetousness}} Deuteronomy 1:13 asks for wise, understanding men known among the people. A rule written by those who profit from the road is a weak guardrail.
WHEN THE RIGHTEOUS RULE. {{kjv:Proverbs 29:2|When the righteous are in authority, the people rejoice}} Proverbs 29:4 warns that the ruler who takes gifts overthrows the land.
BRAKES BEFORE SPEED. A representative said fast innovation needs airbags, seat belts and brakes in place first; another wants a way to shut down a dangerous model. {{kjv:Proverbs 22:3|A prudent man foreseeth the evil, and hideth himself}} Luke 14:28 says count the cost first, and Proverbs 19:2 warns that haste stumbles.
WHAT NO ONE UNDERSTANDS. The host asked how humans can control systems they don't understand. Deuteronomy 29:29 separates the secret things from the revealed. Proverbs 3:7: be not wise in thine own eyes. Unknown inside means a human keeps the switch.
READING THE NEWS. {{kjv:Proverbs 18:17|He that is first in his own cause seemeth just}} {{kjv:Proverbs 14:15|The simple believeth every word}} Exodus 23:1 forbids raising a false report. Open questions stay open.
RULERS UNDER A RULER. Every authority answers to Yahweh, for {{kjv:Daniel 2:21|he removeth kings, and setteth up kings}} First Timothy 2:1-2: pray for them all.
THE OFF SWITCH. One lawmaker wants a way to shut a dangerous model down. Every safe machine has a stop button. Software should too.
NOT ONLY A RACE. Much of the talk was about staying ahead of another nation. That matters, but it can't be the only goal.
HOUSE RULES. Your family can set guardrails too. No purchases without a parent. Devices off at the table. Anyone can hit stop.
WHY HE ALLOWS IT. Why does Yahweh let the tool outrun the rulers? Proverbs 21:1 puts the king's heart in His hand; Isaiah 40:23 says He brings princes to nothing; at Babel He saw what men built and came down (Genesis 11:6-7). Psalm 46:10: be still.
WEIGHED BY THE WORD. The representatives are near in bipartisan counsel and brakes before speed, partly far when safety is framed only as winning a race, for {{kjv:Psalms 20:7|Some trust in chariots, and some in horses}}. The senator is near in calling for guardrails; his judgments of named people aren't carried. No contempt.
JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} and the government is on His shoulder; His name is Counsellor.
YOUR PART. You'll use these tools daily. Ask who set their limits, and keep your own judgment in the loop.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE WORD BEFORE THE NEWS. {{kjv:Proverbs 11:14|in the multitude of counsellors there is safety}}; without counsel purposes are disappointed, and by wise counsel thou shalt make thy war. Many of us have seen great decisions made well by many voices, and badly by one.
WHAT WAS SENT. One episode of a daily political program, covering a chip company's chief, a cabinet secretary's testimony, a prisoner exchange, and at length the question of federal rules for A.I., with representatives of both parties, a senator and a reporters' panel.
WHO WRITES THE RULES. Moses was told to provide {{kjv:Exodus 18:21|able men, such as fear God, men of truth, hating covetousness}}, wise men and understanding, known among the tribes; and a gift in the ruler's hand overthroweth the land.
WHEN THE RIGHTEOUS RULE. {{kjv:Proverbs 29:2|When the righteous are in authority, the people rejoice}}; many of us have lived under both kinds of rule and know the difference in our bones.
BRAKES BEFORE SPEED. A representative said the airbags, seat belts and brakes must be in place before one drives fast; and {{kjv:Proverbs 22:3|A prudent man foreseeth the evil, and hideth himself}}, while {{kjv:Proverbs 19:2|he that hasteth with his feet sinneth}}.
WHAT NO ONE UNDERSTANDS. The host asked how men can govern what men do not understand; {{kjv:Deuteronomy 29:29|The secret things belong unto the LORD our God}}, and we are told to lean not unto our own understanding.
READING THE NEWS. {{kjv:Proverbs 18:17|He that is first in his own cause seemeth just}}; the simple believeth every word, and thou shalt not raise a false report.
RULERS UNDER THE RULER. He removeth kings and setteth up kings, and we are to make supplications, prayers and intercessions for all that are in authority.
THE STOP BUTTON. Many of us worked beside machines that had a red stop button within reach of every hand; the lawmakers who want the same for these new machines are asking for nothing new.
WHY HE ALLOWS IT. Many of us have watched inventions outrun the laws meant to govern them, and wondered; yet the king's heart is in the hand of Yahweh, He is the One {{kjv:Isaiah 40:23|That bringeth the princes to nothing}}, He came down to see the tower men built, and He bids us be still and know Him.
WEIGHED BY THE WORD. The representatives are near in seeking counsel across parties and in putting the brake before the speed, and partly far where safety is argued only as winning a race, for some trust in chariots; the senator is near in calling for guardrails, and his judgments of named people are his own. No contempt.
FOR OUR GRANDCHILDREN. They will live with machines we can hardly picture; we can teach them to ask who set the limits, to weigh the news before they repeat it, and to pray for those who rule.
THE CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} upon whose shoulder the government rests, and whose name is Counsellor.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent one episode of a daily political program through the app's lesson door, on whether and how Congress should set rules for A.I.
THE WORD FIRST. {{kjv:Proverbs 11:14|in the multitude of counsellors there is safety}} {{kjv:Exodus 18:21|able men, such as fear God, men of truth, hating covetousness}}
THE BRIGHT LINE. Guardrails are written by many wise counsellors who fear Yahweh and cannot be bought, the brake comes before the speed, and a household weighs the news before it repeats it.
PLACEMENT. Sovereign A.I., week 142, because a house that uses machines must know who sets their limits.
CLOSE. Jesus, the Lamb of Yahweh, whose name is Counsellor.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 142 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines by hand. One leader you will pray for by name this week. One rule you would want on any machine in your house. One news story you will not repeat until it is proven. {{kjv:Proverbs 22:3|A prudent man foreseeth the evil, and hideth himself}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Proverbs 11:14}} {{kjv:Exodus 18:21}} {{kjv:Proverbs 29:2}} {{kjv:Proverbs 22:3}} {{kjv:Proverbs 18:17}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on the news in your house.
First, read Proverbs 11:14 and Exodus 18:21. Write down what makes a counsellor worth hearing.
Second, read Proverbs 22:3 and Luke 14:28. Write one brake your house keeps on a machine it uses.
Third, read Proverbs 18:17 and Exodus 23:1. Write down how you will check a story before you share it.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the prayer. Name one leader of each party you will pray for.
Two: the brake. Name one setting, limit or rule you will put on a tool in your home.
Three: the check. Name the second source you will look at before you repeat a story.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Pray for the leaders you named.
Set the brake you planned.
At the end of the week, answer three questions to the person who is asking. Whom did you pray for? What brake did you set? What story did you check before you shared it?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `A news program sent through the lesson door, answered from the Word. {{kjv:Proverbs 11:14|in the multitude of counsellors there is safety}}`,
    `The rulers worth having. {{kjv:Exodus 18:21|able men, such as fear God, men of truth, hating covetousness}}`,
    `The land that rejoices. {{kjv:Proverbs 29:2|When the righteous are in authority, the people rejoice}}`,
    `The brake before the speed. {{kjv:Proverbs 22:3|A prudent man foreseeth the evil, and hideth himself}}`,
    `The news weighed. {{kjv:Proverbs 18:17|He that is first in his own cause seemeth just}}`,
    `No false report. {{kjv:Exodus 23:1|Thou shalt not raise a false report}}`,
    `Prayer for all in authority. {{kjv:1 Timothy 2:1|supplications, prayers, intercessions, and giving of thanks, be made for all men}}`,
    `The Counsellor. {{kjv:Isaiah 9:6|his name shall be called Wonderful, Counsellor}}`,
    `Weeks 135 and 138 and the World Issues class named, not re-taught.`,
    `Jesus confessed as the Lamb of Yahweh, whose name is Counsellor.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The family rule for the tablet',
      body: `This is an openly made-up story. A family got a new tablet with a voice helper that could order groceries, play music and answer questions. The youngest asked it to buy forty boxes of cereal, and it nearly did. That night the family sat at the kitchen table and wrote three rules on an index card: nothing gets bought without a grown-up saying yes, the helper is off at dinner, and anyone can turn it off at any time. The oldest daughter said it was like brakes on a bike. Their father said it was older than that, and he read them a verse before they taped the card to the fridge: {{kjv:Proverbs 22:3}}`,
      verse: 'Proverbs 22:3',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The village council and the new well pump',
      body: `This is an openly made-up story. In a village in Ghana, a company offered to install a new electric pump on the village well for free. The chief wanted to sign that day. An old woman on the council asked who would control the pump, who could shut it off, and what would happen if the company left. No one knew. The council sent three people to a nearby town that had taken the same offer. They came back with a warning: the pump had been switched off from far away when a bill went unpaid. The council took another month, wrote its own terms, and kept a hand pump beside the new one. The old woman quoted a proverb her mother had taught her from the Bible: {{kjv:Proverbs 11:14}}`,
      verse: 'Proverbs 11:14',
    },
  ],
  quiz: {
    questions: [
      {
        q: 'Where is there safety, according to Proverbs 11:14?',
        options: ['In the multitude of counsellors', 'In one strong voice', 'In speed'],
        answer: 0,
        explain: 'Many wise voices are safer than one. {{kjv:Proverbs 11:14}}',
      },
      {
        q: 'What kind of men did Jethro tell Moses to choose, in Exodus 18:21?',
        options: ['Able men who fear Yahweh, men of truth, hating covetousness', 'The richest men', 'The loudest men'],
        answer: 0,
        explain: 'The test for any ruler. {{kjv:Exodus 18:21}}',
      },
      {
        q: 'When do the people rejoice, according to Proverbs 29:2?',
        options: ['When the righteous are in authority', 'When taxes are high', 'Never'],
        answer: 0,
        explain: 'Righteous rule makes a glad land. {{kjv:Proverbs 29:2}}',
      },
      {
        q: 'What does the prudent man do, in Proverbs 22:3?',
        options: ['Foreseeth the evil, and hideth himself', 'Rushes ahead', 'Ignores it'],
        answer: 0,
        explain: 'The brake before the speed. {{kjv:Proverbs 22:3}}',
      },
      {
        q: 'What happens to him that is first in his own cause, in Proverbs 18:17?',
        options: ['His neighbour cometh and searcheth him', 'He always wins', 'He is ignored'],
        answer: 0,
        explain: 'The first report is tested. {{kjv:Proverbs 18:17}}',
      },
      {
        q: 'What does Exodus 23:1 forbid?',
        options: ['Raising a false report', 'Reading the news', 'Asking questions'],
        answer: 0,
        explain: 'Do not pass on what is not proven. {{kjv:Exodus 23:1}}',
      },
      {
        q: 'What does a ruler who receives gifts do, according to Proverbs 29:4?',
        options: ['Overthroweth the land', 'Establishes it', 'Nothing'],
        answer: 0,
        explain: 'A bought guardrail fails. {{kjv:Proverbs 29:4}}',
      },
      {
        q: 'Whose hand holds the king’s heart, according to Proverbs 21:1?',
        options: ['Yahweh’s', 'The king’s own', 'No one’s'],
        answer: 0,
        explain: 'Why He allows the race, and is not behind it. {{kjv:Proverbs 21:1}}',
      },
      {
        q: 'For whom does 1 Timothy 2:2 say to pray?',
        options: ['For kings, and for all that are in authority', 'Only for our side', 'For no one'],
        answer: 0,
        explain: 'Every ruler, every party. {{kjv:1 Timothy 2:2}}',
      },
      {
        q: 'What is one of the names of the Son in Isaiah 9:6?',
        options: ['Counsellor', 'Machine', 'Stranger'],
        answer: 0,
        explain: 'The best counsel of all. {{kjv:Isaiah 9:6}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Proverbs 11:14 and Exodus 18:21 aloud before you say a word about A.I. Then ask the room: who should set the rules for machines, and how would we know they were good?
MINUTES 0 TO 10 - MANY COUNSELLORS. Proverbs 11:14; 15:22; 24:6; Exodus 18:21-22. Name weeks 135 and 138.
MINUTES 10 TO 20 - WHO WRITES THE RULES. Deuteronomy 1:13; Proverbs 29:2; 29:4.
MINUTES 20 TO 30 - THE BRAKE BEFORE THE SPEED. Proverbs 22:3; 27:12; Luke 14:28; Proverbs 21:5; 19:2; Deuteronomy 29:29; Proverbs 3:5, 3:7.
MINUTES 30 TO 40 - READING THE NEWS. Proverbs 18:17; 18:13; 14:15; Exodus 23:1; 1 Thessalonians 5:21.
MINUTES 40 TO 50 - RULERS AND WHY HE ALLOWS IT. Romans 13:1; Daniel 2:21; Psalm 2:10; 1 Timothy 2:1-2; Proverbs 21:1; Isaiah 40:23; Genesis 11:6-7; Psalm 46:10.
MINUTES 50 TO 60 - WEIGHED, AND THE CLOSE. Psalm 20:7; Isaiah 9:6; John 1:29.`,
    talkingPoints: [
      `Many counsellors (Proverbs 11:14).`,
      `Able men who fear Yahweh (Exodus 18:21).`,
      `The righteous in authority (Proverbs 29:2).`,
      `The brake before the speed (Proverbs 22:3).`,
      `The neighbor searches (Proverbs 18:17).`,
      `The Counsellor (Isaiah 9:6).`,
    ],
    discussionPrompts: [
      `What makes a counsellor worth hearing on a question like A.I.?`,
      `What brake does your house keep on the machines it uses?`,
      `How do you tell a report from a finding before you repeat it?`,
      `How can we pray for leaders of every party this week?`,
    ],
  },
  prayer: `Yahweh, the hearts of rulers are in Your hand, and You set up and remove them. Give our leaders the fear of You, the love of truth and hatred of covetousness; give them many wise counsellors, and the prudence to set the brake before the speed. Teach our house to weigh every report before we repeat it, and to pray for all in authority. Thank You for Jesus, the Lamb of Yahweh, whose name is Counsellor. In Jesus’ Name, Amen.`,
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
    `// sov${WEEK} - ${TITLE} (DR-2217).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    '// App lesson row 9754efa4-3a57-4dbb-abb2-bb2557132972, one episode of a daily political program on federal A.I. regulation; every claim reported, no person, company, network or model named.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
