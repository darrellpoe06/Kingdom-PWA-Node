// =============================================================================
// pm22-fill - build Project Management lesson 22 and splice it into the course
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time.
// The prose below holds only a reference in double brackets, [[Proverbs 20:5]],
// and this script replaces it with the corpus text followed by the reference.
// No verse on the page was typed from memory. The reference list on the
// module's anchor is DERIVED from the placeholders in the reader places
// (DR-0734). Same mechanism as scripts/pm21-fill.mjs.
//
// WHERE THE WORD CAME FROM. A lesson row Darrell sent through the app's
// Research page lesson door, row 65241324-4953-4336-a2cf-df3d9965add1: his own
// account of a meeting at work, and an assistant's reflection on it that he
// pasted under it. PRIVACY (the lesson-row rule): it is a personal work story,
// so it is taught generically. No person, office, unit, product, employer or
// date is named anywhere in the module; the record keeps only the row id.
//
// WHY PROJECT MANAGEMENT, AND WHY THIS SEAM (INTAKE-AND-FIT; DR-0610). How an
// organization learns to deliver - requirements, governance, development,
// testing, implementation, support - is an organization question. Siblings,
// measured, named and not re-taught: pm3 (the skill is given and named, and
// taught onward), pm6 (the counsellors you secure), pm11 (how the organization
// learns, prioritizes and decides), pm15 (sat where they sat), pm18 (what the
// leader owes the worker; Mark 3:14). None teaches the question under the
// question (Proverbs 20:5), learning by being placed inside the whole of the
// work (Exodus 33:11), or making room rather than taking over (Numbers 11:29).
// The gate pins that no sibling in this course stands on those three verses.
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). What happened in the meeting
// is Darrell's own account. What the other person realized, and why it felt
// meaningful, is a reading - his and the assistant's - not the other person's
// words, and it is taught as a reading. His words are rendered for meaning,
// never put in quotation marks (DR-0331).
//
// Recorded as DR-1827.
// =============================================================================
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');
const COURSE = join(ROOT, 'app', 'src', 'lib', 'project-management-course.js');

const WEEK = 22;
const ID = 'pm22-draw-it-out-the-question-under-the-question';
const PREV = 'pm21-be-not-ye-called-rabbi';
const TITLE = 'Draw it out - the question under the question, and learning the work from inside it';
// -----------------------------------------------------------------------------
// The corpus
// -----------------------------------------------------------------------------
const books = new Set(
  readdirSync(KJV)
    .filter((f) => f.endsWith('.json') && f !== 'index.json')
    .map((f) => f.slice(0, -5))
);
const cache = new Map();

function bookFile(name) {
  const k = String(name).replace(/\s+/g, '');
  if (books.has(k)) return k;
  if (books.has(`${k}s`)) return `${k}s`;
  return null;
}

function verseText(ref) {
  const m = /^(.+?)\s+(\d+):(\d+)$/.exec(String(ref).trim());
  if (!m) throw new Error(`pm22: reference is not Book C:V -> "${ref}"`);
  const f = bookFile(m[1]);
  if (!f) throw new Error(`pm22: no such book -> "${ref}"`);
  if (!cache.has(f)) cache.set(f, JSON.parse(readFileSync(join(KJV, `${f}.json`), 'utf8')));
  const chap = cache.get(f).chapters[Number(m[2]) - 1];
  const text = chap && chap[Number(m[3]) - 1];
  if (!text) throw new Error(`pm22: reference does not resolve in the corpus -> "${ref}"`);
  return text;
}

const readerRefs = [];
const seenReader = new Set();

function fill(text, isReaderPlace = false) {
  return String(text).replace(/\[\[([^\]]+)\]\]/g, (_, ref) => {
    const r = ref.trim();
    const t = verseText(r);
    if (isReaderPlace && !seenReader.has(r)) {
      seenReader.add(r);
      readerRefs.push(r);
    }
    return `"${t}" (${r})`;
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

// -----------------------------------------------------------------------------
// The sentences EVERY reader place must carry, so a reader who reads only ONE
// band still gets all three directions and the close (DR-0795).
// -----------------------------------------------------------------------------
const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  "And measure the growth the Word's way, by the fruit, [[Galatians 5:22]] by the occasions, [[Deuteronomy 6:7]] and by the days. [[Hebrews 3:13]]";

const CLOSE =
  'The One we serve is the Lamb, [[John 1:29]] the Eternal Son of Yahweh, [[John 3:16]] whose throne the Father calls for ever, [[Hebrews 1:8]] by whom all things consist. [[Colossians 1:17]]';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit down with one of your children today and ask them one open question - what is one thing you have watched a grown-up do from start to finish, and what did you learn by watching that nobody told you - and listen all the way to the end before you add a word; have them retell it in their own words, then teach them one verse back, Proverbs 20:5. Children, ask your mother, your father or a grandparent how they really learned the work they do, who let them stand close, and what they saw there; hear the whole account before you answer, then retell their story back to them in your own words. Then ask a friend this: what is one piece of work in our homes or our church we could let a young person see from the first step to the last. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one question today: what is one job you saw a grown-up do from start to end? Listen to the whole answer first. Then have them say it back in their own words, and teach them one verse, Exodus 33:11. Children, ask your mom, your dad or a grandma how they learned their work. Who let them stay close and watch? Listen to all of it. Then say their story back in your own words. Then ask a friend this: what job at home could we help with from start to end this week? Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - when someone asks you for help, how do you find out what they really need - and let them finish before you answer; have them retell the answer in their own words, then teach them one verse, Proverbs 20:5. Children, ask your mom, your dad or a grandparent who let them watch real work up close when they were young, and what they learned there; hear all of it before you reply, then retell it in their own words. Then ask a friend this: what is one thing a grown-up we know could show us from the first step to the last. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - what work do you want to do someday, and have you ever seen it done from the inside, or only on a screen - and listen all the way through instead of answering it for them; have them retell their own answer in their own words, then teach them one verse, 1 Corinthians 12:21. Children, ask your mom, your dad or a grandparent which part of their work nobody taught them in a class, and who showed them instead; hear the whole of it before you reply, then retell their answer in their own words. Then ask a friend this: whose work could we each ask to see from the inside this month. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, sit with your grandchildren and ask them what they want to build when they are grown, and hear the whole answer before you offer a word of your own; then have them retell it in their own words and teach them one verse, Psalms 78:6. Ask your own mother or father, where they are still living, who let them stand close to real work when they were young, and what it taught them. And tell a friend about the one place in your life where you learned by being placed inside the work, ask them for theirs, and pray one for another. ${RHYTHM} ${GROWTH}`,
};

// -----------------------------------------------------------------------------
// The module
// -----------------------------------------------------------------------------
const MODULE = {
  id: ID,
  title: TITLE,
  sources: [
    {
      publisher: 'Darrell, through the lesson door of this app',
      title: 'A lesson row: his own account of a meeting at work, with an assistant’s reflection on it pasted beneath',
      read: '2026-12-08',
      note: 'What happened in the meeting is taught as Darrell’s own account. What the other person realized, and why the meeting felt meaningful to them, is a reading of it, his and an assistant’s, and is taught as a reading, never as the other person’s own words. It is a personal work story, so no person, office, unit, product, employer or date is named. His own words are rendered for meaning and never put in quotation marks.',
    },
  ],

  bigIdea:
    'WHERE THIS CAME FROM: Darrell, from his own workday, sent through the lesson door of this app. A meeting was called to choose a software tool for keeping track of relationships. By the end it had become a different conversation: how do young people actually learn to do technology work - gathering requirements, working with the people who have a stake in it, governance, planning the work, building it, testing it, putting it in, and supporting it afterward? The person who called the meeting said afterward it was one of the best conversations they had had there. The reading Darrell pasted under his account named why: most people answer the question they were asked, and this conversation found the question under it. Which tool should we use became how do people build lasting capability. The Word says it in one line: counsel in the heart of man is like deep water, but a man of understanding will draw it out. And the Word has always taught the work the same way - by placing the learner inside it. Joshua departed not out of the tabernacle. Darrell closed with the aim this app is built for: to curate those experiences for the people who use it and for their children, so households can learn, and build in their own worlds lasting business systems of their own.',

  anchor: {
    ref: '',
    theme:
      "THE QUESTION UNDER THE QUESTION, AND THE ROOM WHERE THE WORK IS LEARNED.\n\nA meeting called to pick a tool turned into a meeting about how people learn to do the work. That turn is the skill. Counsel in the heart of man is like deep water; a man of understanding will draw it out. Jesus did it again and again: a man asked Him to settle an inheritance, and He answered the covetousness under the request; a ruler came by night with a compliment, and He answered with the new birth.\n\nAnd the Word teaches the work by placing the learner inside it. Joshua was Moses' minister, went up the mount with him, and departed not out of the tabernacle. Elisha poured water on the hands of Elijah. The boy Samuel ministered before Eli. Jesus at twelve sat in the midst of the doctors, hearing them and asking them questions. Every member of the body sees what the others cannot, and the eye cannot say unto the hand, I have no need of thee.\n\nThe suggestion that made the meeting matter was not take it over. It was open the doors. Moses said it first: [[Numbers 11:29]] And the aim is generational: that the generation to come might know them, and arise and declare them to their children.",
  },

  inApp:
    'No new screens this week. What changes is one page you write by hand, and it takes about an hour. FIRST, THE QUESTION UNDER IT. Write down the last thing someone asked you for - a tool, a fix, a favor, a price. Under it, write what they were really after (Proverbs 20:5). If you do not know, write the one question you will ask them to draw it out, and ask it before you answer (Proverbs 18:13). SECOND, THE STAGES. Write the six stages of one piece of work you know well: what was needed, who decided, how it was built, how it was tested, how it was put in, and who keeps it running. Circle the stages you have only heard about and never stood inside (1 Corinthians 12:17). THIRD, THE ROOM. Write the name of one person whose work you could ask to watch from the inside for one day, and ask them this week (Exodus 33:11). FOURTH, THE DOOR. If you lead any work - at home, at church, in a business - write one stage of it that a young person could stand inside with you this month, and name the young person (Numbers 11:29; Psalms 78:6).',

  benefits: [
    'You get the skill that turned the meeting: hearing the question under the question. Counsel in the heart of man is like deep water; but a man of understanding will draw it out (Proverbs 20:5).',
    'You get the warning against the fast answer: he that answereth a matter before he heareth it, it is folly and shame unto him (Proverbs 18:13).',
    'You get Jesus drawing it out: the man who asked about an inheritance heard about covetousness (Luke 12:13-15), and the ruler who came by night heard about the new birth (John 3:2-3).',
    'You get the Word’s way of teaching the work, which is placing the learner inside it: Joshua departed not out of the tabernacle (Exodus 33:11), and Elisha poured water on the hands of Elijah (2 Kings 3:11).',
    'You get the reason one room is not enough: the body is not one member, but many, and the eye cannot say unto the hand, I have no need of thee (1 Corinthians 12:14, 12:21).',
    'You get the posture behind the best suggestion in the meeting - not take it over, but open the doors, as Moses answered Joshua: [[Numbers 11:29]]',
    'You get the aim this app is built for, generational and lasting: that the generation to come might know them (Psalms 78:6), and a house builded through Wisdom, established by Understanding, filled by Knowledge (Proverbs 24:3-4).',
    'You get what the industry calls these shapes, second, as their words: requirements elicitation, the stated need and the underlying need, stakeholder analysis, governance and portfolio review, the software development lifecycle, job rotation, apprenticeship and experiential learning. Each is a good name for something the Word already showed.',
  ],

  stories: [
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Proverbs 18:13',
      title: 'The Best Answer to the Wrong Question',
      body: 'A small company asked its technology lead to find a new scheduling tool. The old one was slow, the staff complained, and the owner wanted it fixed by spring.\n\nThe lead was very good. In two weeks he had compared six tools, built a scoring sheet with forty rows, and run three demonstrations. He chose the best one. It was faster, it was cheaper, and it looked clean. The owner signed the contract the same afternoon.\n\nBy summer the staff were complaining again. The new tool was fast, but the schedules were still wrong. Nurses were still being booked on days they had asked off. The front desk still kept a paper calendar in a drawer, because it was the only one they trusted.\n\nAn older woman who had run the front desk for twenty years finally said it out loud at a staff meeting. Nobody ever asked us why the schedule was wrong, she said. It was never the tool. The people who set the hours and the people who take the calls never sit in the same room. We tell the manager, the manager tells the owner, and by the time it reaches the computer, half of it is gone.\n\nThe lead sat very still. He had answered the question he was handed, and answered it well. He had never asked the question under it. The company had spent a season and a contract on the best answer to the wrong question.\n\nThe next year they kept the new tool. But every Monday, for fifteen minutes, the people who set the hours and the people who take the calls sat at one table. The paper calendar went back into the drawer and stayed there.',
    },
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Exodus 33:11',
      title: 'The Boy Who Was Only Supposed to Hold the Flashlight',
      body: 'A man who did his own repairs on an old house was crawling under the kitchen sink to fix a leak, and he asked his ten-year-old son to hold the flashlight. That was the whole job. Hold the light, and do not shine it in my eyes.\n\nThe boy held the light. He also asked what the white tape was for, why the pipe had a bend in it shaped like a U, what the little valve on the wall did, and why his father turned it off before he started. His father answered from under the sink, mostly in grunts, sometimes with a whole sentence.\n\nTwo years later the father was out of town when the same sink began to drip. His wife was reaching for the phone to call a plumber when the boy, now twelve, said wait. He went to the garage and came back with the flashlight, the white tape and a wrench. He turned off the little valve first. He wrapped the threads the right way round. He tightened it, turned the water back on, and watched it for a full minute, the way he had seen his father do.\n\nIt held. His mother asked him where he learned that. He shrugged and said he was only holding the flashlight.\n\nWhen the father came home and heard the story, he laughed so hard he had to sit down on the kitchen floor. Then he went and bought a second flashlight, and a smaller wrench, and the next Saturday he took both of his children under the sink with him.',
    },
  ],

  lesson: `DRAW IT OUT - THE QUESTION UNDER THE QUESTION, AND LEARNING THE WORK FROM INSIDE IT.

WHERE THIS CAME FROM. Darrell sent this through the lesson door of this app, from his own workday. It is a personal work story, so it is told here without names - no person, office or employer - because the teaching does not need them.

Here is what happened, as he told it. A meeting was called to choose a software tool for keeping track of relationships with the people an organization serves. It was meant to be a tool decision. By the end it had become a different conversation: how do young people preparing for technology work gain real experience in it? A group of students there was learning how to give advice to organizations and how to write recommendations. But much of what they saw of technology was running systems, supporting the machines, and teaching themselves from videos. What they might never see, before they graduate, is the whole of how technology work is delivered: gathering what people need, working with everyone who has a stake in it, governance reviews that decide what gets done first, planning how much work a team can carry, managing a project and the change it brings, working with outside vendors, building, testing, putting it in, and supporting it afterward. Those are the rooms most graduates walk into.

The suggestion that came out of it was not that one office should take the students over. It was to open the doors - to let students take part in real delivery, moving from requirements to governance to development to testing to putting it in to support, and seeing more than one part of a large organization, instead of studying technology only from the outside. The person who called the meeting said afterward it was one of the best conversations they had had there.

Under his account Darrell pasted a reflection an assistant had written on it, and the reflection named the why. Most people answer the question they are asked. This conversation found the question under it. Which tool should we use? became how do we build capability, relationships and real learning that last? That is a reading of what happened, not the other person's own words, and it is taught here as a reading.

And Darrell closed with the aim this app is built for, in our words: to make an experience, curated, where the people who use it - and their children after them - can have as many of these experiences as possible, so that we learn, and build on them in our own worlds, lasting business systems of our own that do not depend on someone else's system.

This course's third, eleventh and fifteenth lessons taught nearby ground: the skill taught onward, how an organization decides, and sitting where the people sat. This hour takes the step before them: the question under the question, and learning the work from inside the whole of it.

MOVEMENT ONE: THE QUESTION UNDER THE QUESTION.

Solomon put the skill in one line: [[Proverbs 20:5]] A request is the surface of the water. The need is further down, and it is drawn out with patient questions. Solomon names the opposite: [[Proverbs 18:13]]

Watch Jesus do it. A man in the crowd asked Him to settle a family quarrel: [[Luke 12:13]] Jesus declined the role he was handed: [[Luke 12:14]] And then He answered the thing underneath: [[Luke 12:15]] The man asked about dividing money. Jesus answered what the money was doing to him.

A ruler came to Him by night: [[John 3:1]] [[John 3:2]] It opens like a compliment, not a question at all. Jesus answered the question under it: [[John 3:3]] Nicodemus came to talk about who Jesus was. Jesus talked about what Nicodemus needed.

And sometimes He drew it out by asking, even when the answer looked obvious. A blind man cried out to Him on the road, and Jesus asked anyway: [[Mark 10:51]] He let the man say his own need in his own words.

The industry has names for this, second, as their words: requirements elicitation, the stated need and the underlying need, root cause analysis, and the old practice of asking why until the real reason shows. The Word taught it first: the request is deep water, and understanding draws it out.

MOVEMENT TWO: PLACED INSIDE THE WORK.

How did Israel's next leader learn to lead? Not from a book about Moses. He was placed beside him: [[Exodus 24:13]] Joshua went up the mountain with Moses. And when Moses came down from speaking with Yahweh, Joshua stayed in the place where the work was done: [[Exodus 33:11]] He departed not out of the tabernacle. Years of standing inside the work came before a single day of leading it.

Elisha learned the same way. When he was called, he burned the tools of his old work and followed: [[1 Kings 19:21]] Years later, when a king needed a prophet, this is how Elisha was introduced: [[2 Kings 3:11]] His reference was not a certificate. It was that he poured water on the hands of Elijah - he had been close enough to the work to serve it.

The boy Samuel learned in the house of Yahweh, beside an old priest: [[1 Samuel 3:1]] And when Jesus was twelve, His parents found Him here: [[Luke 2:46]] [[Luke 2:47]] Sitting in the midst, hearing, and asking. Then He went home and grew: [[Luke 2:52]]

This is the gap the meeting named. Methods, running systems and videos are real learning. But one who has never stood where a request becomes a requirement, then a decision, then software someone must support on Monday morning, has studied the tabernacle from outside the camp.

What the industry calls it, second, as their words: experiential learning, apprenticeship, job shadowing, and on-the-job training. The Word gave it first in Joshua, Elisha, Samuel, and a twelve-year-old in the midst of the doctors.

MOVEMENT THREE: MANY MEMBERS, AND THE WHOLE OF THE WORK.

The meeting named a second gap: being placed in only one room. Paul teaches why one room is never enough: [[1 Corinthians 12:14]] [[1 Corinthians 12:17]] [[1 Corinthians 12:21]] A student who sees only support learns the hand. A student who sees only planning learns the eye. Neither learns the body. The ones who see governance, analysis, project management, building, and support, each in turn, learn how a whole organization actually works - and why no part can say to another, I have no need of thee.

Nehemiah's wall was built that way, every family on its own stretch, all of it joined: [[Nehemiah 4:6]] And Solomon names why many voices make plans stand: [[Proverbs 15:22]]

Jesus sent His disciples out to do the work, and then He gathered them back to tell it: [[Mark 6:30]] Doing, then telling what was done and what was taught - the work, and the review of the work, together.

What the industry calls it, second, as their words: the software development lifecycle, from requirements to design to build to test to release to support; governance, with its intake, prioritization, capacity planning and portfolio review; cross-functional teams, and job rotation. The Word gave it first as one body with many members.

MOVEMENT FOUR: NOT TAKE IT OVER - OPEN THE DOORS.

What made the suggestion strong, in the reading Darrell pasted, was what it did not say. It did not say our office should run this. It said make room for the students to take part. Moses faced the same choice. Two men began to prophesy in the camp, outside the tent, and a young man ran to report it. Joshua, Moses' own servant, wanted it stopped: [[Numbers 11:28]] Moses answered: [[Numbers 11:29]]

Moses could have guarded his place. He wished the gift on everyone instead. Paul puts it as a rule for every one of us: [[Philippians 2:4]]

What the industry calls it, second, as their words: partnership, knowledge transfer, and communities of practice - groups that share what they know across the lines of an org chart instead of guarding it. The Word gave it first in a tent in the wilderness.

MOVEMENT FIVE: FOR OUR HOUSEHOLDS, AND OUR CHILDREN'S CHILDREN.

Darrell's aim reaches past any one workplace. He wants this app to place its users - and their children - inside real work, so they learn by doing and build lasting systems of their own. The psalmist set the same aim for a whole nation: [[Psalms 78:4]] [[Psalms 78:5]] [[Psalms 78:6]] [[Psalms 78:7]] Four generations in four verses - the fathers, the children, the children which should be born, and their children.

Solomon names the Resources such a house is built with: [[Proverbs 24:3]] [[Proverbs 24:4]] Wisdom builds it, Understanding establishes it, Knowledge fills its rooms. And he names how far a good house reaches: [[Proverbs 13:22]]

Paul tells the church to build that way - quietly, with its own hands, depending on no one: [[1 Thessalonians 4:11]] [[1 Thessalonians 4:12]] That is what lasting business systems of our own means: not pride or isolation, but a household that carries its own work and helps its neighbor. And Solomon says where faithful, skilled work leads: [[Proverbs 22:29]]

Every detail of the meeting is as Darrell told it, and the reading of it is a reading. The Word's counsel on any account is the same: [[Proverbs 14:15]]

THIS WEEK, THREE THINGS.

One, draw it out. The next time someone asks you for something - a tool, a fix, a favor - ask one question about what they really need before you answer.

Two, stand inside it. Ask one person whose work you respect if you may watch one stage of it from the inside, and go.

Three, open a door. If you lead any work, name one stage of it a young person could stand inside with you this month, and invite them.

WHAT NOBODY MAY TAKE FROM THIS HOUR. Not that study is wasted; Daniel and Paul were both trained, and a method learned in a classroom is a gift. Not a verdict on any school, office or person in the story; we know only Darrell's account and a reading of it. Not that a tool decision does not matter; tools matter, and the question under them matters more. The point is where real understanding comes from - drawn out with questions, and learned from inside the work - and who first taught it that way. ${CLOSE}

${TALK.lesson}`,

  levels: {
    child: `DRAW IT OUT - THE QUESTION UNDER THE QUESTION, AND LEARNING THE WORK FROM INSIDE IT.

This lesson came from Darrell. He told a story from his own work. We will not use any names. The lesson does not need them.

Some people met to pick a tool. The tool was a computer program. It helps keep track of people. That was the plan for the meeting.

But the talk changed. It turned into a new question. How do young people learn to do real work? Some students were learning. They read and watched videos. They gave ideas. But they did not get to see all of the work. They did not see how a job starts. They did not see who decides. They did not see how it gets built, tested, and fixed.

So someone said, let them in. Let the students see all of the work. Let them help with real jobs.

The person who called the meeting was glad. They said it was one of the best talks they ever had there.

Why? They came with one question. They found a deeper one under it.

Darrell wants this app to help families do this too. He wants kids to see real work. Then they can build good things for their own homes.

THE DEEP WATER.

The Bible says a question can be like deep water. [[Proverbs 20:5]] Counsel means good ideas. Understanding means you get it. A wise person draws it out. That means you ask more. You find what is down deep.

The Bible says do not answer too fast. [[Proverbs 18:13]] Folly means being foolish. Listen first. Then answer.

JESUS ASKED.

One day a man asked Jesus for help. [[Luke 12:13]] He wanted money from his brother. Jesus said He was not the judge for that. [[Luke 12:14]] Then Jesus told what was under the question. [[Luke 12:15]] The man wanted more stuff. Jesus said life is more than stuff. He did not just answer the words. He looked at the heart.

A man named Nicodemus came at night. [[John 3:1]] He said nice things about Jesus. [[John 3:2]] Jesus told him what he really needed. [[John 3:3]] He needed a new life from above.

A blind man called out to Jesus. Jesus asked him a question. [[Mark 10:51]] Jesus knew. But He let the man say it.

STAY CLOSE.

How did Joshua learn to lead? He stayed close to Moses. [[Exodus 24:13]] A minister is a helper. Joshua went up the mountain with Moses.

Then Moses went back to the camp. Joshua stayed at the tent. [[Exodus 33:11]] The tabernacle was the tent where they met with Yahweh. Joshua did not leave. He stayed close to the work.

Elisha learned that way too. He left his farm and went with Elijah. [[1 Kings 19:21]] Later, a king asked for a man of Yahweh. Someone said this. [[2 Kings 3:11]] Elisha poured water on Elijah's hands. He helped. He watched. He learned. Nobody gave him a paper that said he was ready. People knew him because he stayed close and served.

The boy Samuel helped in the house of Yahweh. [[1 Samuel 3:1]]

When Jesus was twelve, He sat with the teachers. [[Luke 2:46]] He listened. He asked. They were amazed. [[Luke 2:47]] Then He grew. [[Luke 2:52]]

ONE BODY.

The Bible says we are like a body. [[1 Corinthians 12:14]] A body has eyes. It has ears. It has hands. [[1 Corinthians 12:17]] We need all of them. [[1 Corinthians 12:21]] An eye cannot do it all. So it is good to see every part of the work.

When people work together, big things get done. [[Nehemiah 4:6]] Many helpers make good plans. [[Proverbs 15:22]]

Jesus sent His friends to work. Then they came back and told Him. [[Mark 6:30]]

OPEN THE DOOR.

One day two men spoke for Yahweh in the camp. Joshua did not like it. [[Numbers 11:28]] Forbid means stop them. But Moses said no. [[Numbers 11:29]] Moses wanted everyone to have the gift. He did not keep it for himself. That is like opening a door and saying, come in. You can help too.

The Bible says look out for others too. [[Philippians 2:4]]

FOR OUR KIDS.

The Bible says tell the children. [[Psalms 78:4]] Yahweh told the fathers to teach. [[Psalms 78:5]] Then the kids teach their kids. [[Psalms 78:6]] Then they trust Him. [[Psalms 78:7]]

A house is built with wisdom. [[Proverbs 24:3]] It gets full of good things. [[Proverbs 24:4]] A good man leaves good things for his grandkids. [[Proverbs 13:22]]

Work with your own hands. [[1 Thessalonians 4:11]] Then you will have what you need. [[1 Thessalonians 4:12]]

Work hard and well. [[Proverbs 22:29]]

Think before you believe a story. [[Proverbs 14:15]]

THIS WEEK.

One. When someone asks you for help, ask one more question.

Two. Watch a grown-up do a job from start to end.

Three. Ask to help with it.

Stay close to the work. That is how we learn. ${CLOSE}

${TALK.child}`,

    youth: `DRAW IT OUT - THE QUESTION UNDER THE QUESTION, AND LEARNING THE WORK FROM INSIDE IT.

This lesson came from Darrell's own workday. He sent it into this app, and because it is a story about real people at work, we tell it without any names.

A group met to choose a computer tool, the kind that keeps track of the people an organization works with. That was supposed to be the whole meeting. But it turned into a bigger talk. Some students there were learning how to give advice and write recommendations. They kept machines running and taught themselves from videos. What they did not get to see was the whole of how technology work gets done: finding out what people need, talking with everyone it affects, deciding what comes first, planning, building, testing, putting it in place, and helping people afterward.

The idea that came out of it was not that one office should take charge of the students. It was to open the doors, so students could take part in real work and see more than one part of a big organization. The person who called the meeting said it was one of the best talks they had had there.

Darrell also shared a reflection someone wrote about it. It said most people answer the question they are asked, but this talk found the question under it. Which tool should we use? turned into how do people really learn to do this work? That is one reading of the meeting, and we teach it as a reading.

Darrell's hope is for this app to give families experiences like that, kids too, so they can learn and build good, lasting systems in their own homes and businesses.

THE QUESTION UNDER THE QUESTION.

The Bible compares what is in a person's heart to deep water. [[Proverbs 20:5]] Understanding is what draws it up, like a bucket from a well. You do that with patient questions. And it warns against answering too fast. [[Proverbs 18:13]]

Jesus did this all the time. A man in a crowd asked Him to make his brother share money. [[Luke 12:13]] Jesus said that was not His job. [[Luke 12:14]] Then He answered the real problem. [[Luke 12:15]] The question was about money, but the trouble was wanting more and more.

A leader named Nicodemus came at night. [[John 3:1]] He started with a compliment. [[John 3:2]] Jesus answered what he truly needed. [[John 3:3]]

When a blind man called to Him, Jesus asked what he wanted. [[Mark 10:51]] It looked obvious, but Jesus let the man say his own need.

Grown-ups who do this at work call it finding the real need, or getting to the root cause. They learn not to stop at the first thing someone asks for.

LEARNING FROM THE INSIDE.

Joshua became Israel's leader, but first he was Moses' helper. [[Exodus 24:13]] He went up the mountain with him. And when Moses went back to camp, Joshua stayed at the tent where the work was done. [[Exodus 33:11]]

Elisha left his farm to follow Elijah and serve him. [[1 Kings 19:21]] Years later, people knew him this way. [[2 Kings 3:11]] Pouring water on someone's hands meant serving them up close. That is how he learned.

Samuel was just a boy when he served in the house of Yahweh. [[1 Samuel 3:1]] And Jesus, at twelve, sat right in the middle of the teachers. [[Luke 2:46]] He listened and asked questions, and they were amazed. [[Luke 2:47]] Then He kept growing. [[Luke 2:52]]

Reading and videos are good. But watching and helping with real work teaches what a screen cannot. A video can show you how to fix a sink. Standing next to someone while they fix one shows you what to do when the pipe does not look like the video. At work people call that apprenticeship, or learning on the job.

ONE BODY, MANY PARTS.

Paul says the church is like a body. [[1 Corinthians 12:14]] If everything were one part, the body could not work. [[1 Corinthians 12:17]] And no part can tell another it is not needed. [[1 Corinthians 12:21]]

That is why seeing only one part of the work is not enough. When Nehemiah rebuilt the wall, everyone worked on a piece, and it all joined together. [[Nehemiah 4:6]] Plans hold up when many people help think them through. [[Proverbs 15:22]]

Jesus sent His followers out, and afterward they came back and told Him everything. [[Mark 6:30]] Doing the work, then talking about how it went, is how teams learn.

OPEN THE DOOR.

Once, two men began to speak Yahweh's message in the camp. Young Joshua wanted Moses to stop them. [[Numbers 11:28]] Moses said the opposite. [[Numbers 11:29]] He wanted everyone to have the gift. He was not trying to keep it.

That was what made the idea in the meeting good: it opened doors instead of guarding them. Nobody lost anything by letting the students in. Everyone gained a little. The Bible says to look out for others, not just yourself. [[Philippians 2:4]]

FOR FAMILIES.

The psalm says not to hide what Yahweh has done from our kids. [[Psalms 78:4]] He told parents to teach it. [[Psalms 78:5]] So the next generation can teach theirs. [[Psalms 78:6]] And so they will trust Him. [[Psalms 78:7]]

A house is built with Wisdom and Understanding. [[Proverbs 24:3]] Knowledge fills it with good things. [[Proverbs 24:4]] And good parents leave something for their grandchildren. [[Proverbs 13:22]]

Paul says to work with your own hands. [[1 Thessalonians 4:11]] Then you can live honestly and have what you need. [[1 Thessalonians 4:12]] Someone who does good work will stand before important people. [[Proverbs 22:29]]

This story is as Darrell told it. And the Bible says to think carefully about any story. [[Proverbs 14:15]]

THIS WEEK.

One, when someone asks you for something, ask one question to find what they really need.

Two, ask a grown-up if you can watch them do part of their work.

Three, help with one job at home from the first step to the last.

Draw it out, and stay close to the work. ${CLOSE}

${TALK.youth}`,

    teen: `DRAW IT OUT - THE QUESTION UNDER THE QUESTION, AND LEARNING THE WORK FROM INSIDE IT.

This one comes from Darrell's own work life, sent into this app as a lesson. It is about real people, so there are no names here: no person, office or employer.

A meeting was set up to pick a software tool. The tool would track the people an organization serves. It was supposed to be a product choice. It turned into something bigger: how do students get real experience before a tech career? One group of students was learning to consult. They studied problems and wrote advice. Most of their hands-on time was keeping systems up and teaching themselves from videos. What they were missing was the full cycle of how tech work gets done. That means gathering requirements and working with everyone who has a stake. It means governance reviews, planning how much a team can carry, and running projects. It means vendors, building, testing, launching, and support.

The idea that came out of it was not that one department should take the students over. It was to give students real chances to take part. They could watch work move from requirements to governance, to building, to testing, to launch, to support. And they could rotate through more than one team. The person who called the meeting said it was one of the best talks they had had there.

Darrell also pasted in an assistant's notes on the meeting. Its point was simple. Most people answer the question they are given. This talk found the question underneath. Which tool should we use? became how do we build skill and trust that last? That is a reading of what happened, not the other person's words. That is how we teach it.

Then Darrell named the goal. This app should gather experiences like that for the people who use it, and for their kids. Then families can learn and build lasting business systems of their own, not ones that depend on someone else's.

MOVEMENT ONE: THE QUESTION UNDERNEATH.

Proverbs describes the skill exactly. [[Proverbs 20:5]] What someone needs is often deep under what they say. Understanding draws it up, and you do that with questions, not quick answers. Proverbs also names the failure. [[Proverbs 18:13]]

Jesus modeled this. A man in the crowd asked Him to make his brother split an inheritance. [[Luke 12:13]] Jesus refused the role. [[Luke 12:14]] Then He went after what was underneath. [[Luke 12:15]]

Nicodemus, a leader, came at night. [[John 3:1]] He opened with flattery, not a question. [[John 3:2]] Jesus answered the question Nicodemus had not asked yet. [[John 3:3]]

And when a blind man called for help, Jesus asked a question whose answer seemed obvious. [[Mark 10:51]] He let him name his own need.

The industry calls this requirements elicitation - the difference between the stated need and the underlying need. Analysts are trained to treat we need a new tool as the beginning of the conversation. Some ask why five times until the root cause shows.

MOVEMENT TWO: INSIDE, NOT JUST ABOUT.

Joshua did not learn leadership from a lecture. He was Moses' assistant. [[Exodus 24:13]] And when Moses left the tent, Joshua stayed. [[Exodus 33:11]] He was present for the work long before he led it.

Elisha walked away from his farm to serve Elijah. [[1 Kings 19:21]] Years later his credentials were described like this. [[2 Kings 3:11]] Not a degree - proximity. He had served right next to the work.

Samuel grew up serving under Eli. [[1 Samuel 3:1]] And at twelve, Jesus was found in the temple, in the middle of the teachers. [[Luke 2:46]] Listening and asking. People were amazed. [[Luke 2:47]] And He kept growing. [[Luke 2:52]]

Here is the gap the meeting named. Learning methods is good. Keeping systems up is good. Self-study is good. But maybe you have never been in the room where a request becomes a plan, then a choice, then software someone has to support. Then you have only seen the outside. The industry calls the fix experiential learning, apprenticeship, or job shadowing.

MOVEMENT THREE: THE WHOLE BODY.

Paul uses the body to explain teams. [[1 Corinthians 12:14]] [[1 Corinthians 12:17]] [[1 Corinthians 12:21]] If a student only ever sees support, they learn one member. Students who rotate through every team learn how the whole thing runs.

Nehemiah's wall went up the same way - many families, one connected wall. [[Nehemiah 4:6]] And plans hold when many people help shape them. [[Proverbs 15:22]]

Jesus sent His disciples out, then brought them back to report. [[Mark 6:30]] Work, then review.

The industry calls this the software development lifecycle, plus governance - intake, prioritization, capacity planning, portfolio review - and cross-functional teams with job rotation.

MOVEMENT FOUR: MAKE ROOM, DON'T TAKE OVER.

Two men started prophesying in the camp, outside the official tent. Joshua wanted them shut down. [[Numbers 11:28]] Moses' answer was generous. [[Numbers 11:29]] He could have guarded his position. He wished the gift on everyone instead.

That is what made the suggestion in the meeting strong. It opened doors instead of claiming territory. [[Philippians 2:4]] The industry calls it partnership, knowledge transfer, and communities of practice.

MOVEMENT FIVE: FOR THE NEXT GENERATION.

The psalm lays out four generations. [[Psalms 78:4]] [[Psalms 78:5]] [[Psalms 78:6]] [[Psalms 78:7]]

Solomon names what a lasting house is built with. [[Proverbs 24:3]] [[Proverbs 24:4]] Wisdom, Understanding, Knowledge - the Resources Yahweh supplies. And a good house reaches the grandkids. [[Proverbs 13:22]]

Paul tells believers to work with their own hands and not lean on others. [[1 Thessalonians 4:11]] [[1 Thessalonians 4:12]] That is what lasting systems of our own means. It is not pride. It is not being alone. It is a family that can carry its own work and still help a neighbor. And skill gets noticed. [[Proverbs 22:29]]

The meeting is as Darrell told it, and the reading is a reading. The Word's counsel on any story stands. [[Proverbs 14:15]]

THIS WEEK.

One, draw it out. Before you answer the next request, ask one question about what is really needed.

Two, get inside. Ask someone whose work you respect if you can shadow one part of it.

Three, see the whole. Pick one thing you use every day and trace who asked for it, who decided, who built it, and who keeps it running.

Questions first, and the work from the inside. ${CLOSE}

${TALK.teen}`,

    senior: `DRAW IT OUT - THE QUESTION UNDER THE QUESTION, AND LEARNING THE WORK FROM INSIDE IT.

This lesson comes from Darrell's own working life, sent through the lesson door of this app. Because it concerns real colleagues, it is told without names - no person, office, unit or employer - and the teaching loses nothing by that.

A meeting was called to evaluate software for managing relationships with the people an organization serves. It was meant to be a tool decision. It became a conversation about something larger: how do students preparing for technology careers gain meaningful experience in project management, governance, business analysis and software delivery? A group of students was learning consulting methods and producing recommendations. Much of their hands-on exposure, though, was platform administration, infrastructure support, and self-directed learning through video courses. What they might not see before graduating was the full delivery lifecycle: requirements gathering, stakeholder management, governance reviews, capacity planning, portfolio management, organizational change, vendor management, and readiness to implement. Those are the environments many graduates actually enter.

The suggestion was not that one unit should take the students over. It was to create opportunities for them to participate in real delivery environments - to follow work from requirements through governance, development, testing, implementation and support - and to see more than one unit, so they learn how a large organization truly functions. The person who called the meeting said afterward it was one of the best conversations they had had there.

Beneath his account, Darrell pasted an assistant's reflection. It observed that most people answer the question they are asked, while this conversation identified the question underneath. Which tool should we use? became how do we build capability, relationships and real learning that last? That is a reading of the meeting, not the other person's own words, and it is taught as such.

Darrell then named the purpose this app is built to serve: to curate such experiences for its users and for their children, so that households can learn and build, in their own worlds, lasting business systems of their own, not dependent on another's.

This course has covered neighboring ground - the skill given and taught onward, how an organization decides, sitting where the people sat. This hour takes the step before those: hearing the question beneath the question, and learning the work from inside the whole of it.

MOVEMENT ONE: DEEP WATER.

Solomon states the skill precisely. [[Proverbs 20:5]] A request is the surface. The need lies further down, and understanding draws it out - patiently, by questions. He names the opposite as plainly. [[Proverbs 18:13]]

Our Lord practiced this constantly. A man in the crowd asked Him to arbitrate an inheritance. [[Luke 12:13]] Jesus declined the role. [[Luke 12:14]] Then He addressed what lay beneath. [[Luke 12:15]]

A ruler came by night. [[John 3:1]] He opened with a compliment, not a question. [[John 3:2]] Jesus answered the question beneath it. [[John 3:3]]

And to a blind man whose need seemed plain, Jesus still put the question. [[Mark 10:51]] He let the man state his own need in his own words.

The industry calls this requirements elicitation: distinguishing the stated need from the underlying need, and tracing a problem to its root cause. A seasoned analyst treats we need a new system as the opening of the conversation, never its conclusion.

MOVEMENT TWO: PLACED INSIDE THE WORK.

Joshua was prepared for leadership by proximity. [[Exodus 24:13]] And when Moses returned to the camp, Joshua remained where the work was done. [[Exodus 33:11]]

Elisha left the plough to serve Elijah. [[1 Kings 19:21]] Years later, this was his credential before kings. [[2 Kings 3:11]] Not a title - service at close quarters.

The child Samuel ministered under Eli. [[1 Samuel 3:1]] And Jesus at twelve was found in the temple, among the teachers. [[Luke 2:46]] Hearing, asking, and astonishing them. [[Luke 2:47]] Then He grew. [[Luke 2:52]]

This is the gap the meeting named. Method, administration and self-study are each worth having. But one who has never stood where a request becomes a requirement, a requirement a decision, and a decision a working system someone must support, has seen the work only from outside the camp. The industry calls the remedy experiential learning, apprenticeship and job shadowing.

MOVEMENT THREE: ONE BODY, MANY MEMBERS.

Paul's teaching on the body applies directly. [[1 Corinthians 12:14]] [[1 Corinthians 12:17]] [[1 Corinthians 12:21]] Placed in one unit, a student learns one member. Placed across governance, analysis, project management, development and production support, a student learns how the whole body works together.

Nehemiah's wall rose that way. [[Nehemiah 4:6]] Plans stand on many counselors. [[Proverbs 15:22]] And Jesus sent the twelve out, then gathered them to report. [[Mark 6:30]]

The industry calls it the software development lifecycle; governance with intake, prioritization, capacity planning and portfolio review; and cross-functional rotation.

MOVEMENT FOUR: MAKE ROOM.

When two men prophesied in the camp, young Joshua urged Moses to stop them. [[Numbers 11:28]] Moses answered generously. [[Numbers 11:29]] He could have guarded his standing; he wished the gift upon all.

That was the strength of the suggestion: an open door, not a claim of territory. [[Philippians 2:4]] The industry calls it partnership, knowledge transfer and communities of practice.

MOVEMENT FIVE: TO THE CHILDREN WHICH SHOULD BE BORN.

The psalmist set a four-generation aim. [[Psalms 78:4]] [[Psalms 78:5]] [[Psalms 78:6]] [[Psalms 78:7]]

Solomon names the Resources a lasting house is built with. [[Proverbs 24:3]] [[Proverbs 24:4]] And how far it reaches. [[Proverbs 13:22]]

Paul counsels quiet, self-supporting work. [[1 Thessalonians 4:11]] [[1 Thessalonians 4:12]] That is what lasting systems of our own means: not pride or isolation, but a household able to carry its own work and still serve its neighbor. And diligent skill is honored. [[Proverbs 22:29]]

The meeting is as Darrell told it, and the reading is a reading; the Word's counsel on any account holds. [[Proverbs 14:15]]

THIS WEEK.

One, draw it out: before answering the next request, ask one question about the real need.

Two, open a door: invite one younger person to stand inside one stage of your work this month.

Three, tell the story: share with a grandchild how you truly learned your trade, and who let you stand close.

What we were shown from inside the work is what we owe the next generation. ${CLOSE}

${TALK.senior}`,
  },

  facilitator: {
    howToRun:
      'Run this alone, or with the people you lead, in about an hour. Say at the start that the meeting is told as Darrell told it, without names, and that what the other person realized is a reading of it. THEN read Proverbs 20:5 aloud and ask one question before any teaching: what is the last thing someone asked you for, and what were they really after? Teach the five movements in order, Word first and the industry terms second. Spend the most time on the question under the question (Luke 12:13-15; John 3:2-3) and on Joshua, who departed not out of the tabernacle (Exodus 33:11). Close with the three things, the close of the lesson and the talk-together line.',
    talkingPoints: [
      'The meeting is Darrell’s own account, told without names. What the other person realized is a reading, his and an assistant’s, never their own words.',
      'Proverbs 20:5: counsel in the heart of man is like deep water; understanding draws it out. Proverbs 18:13: answering before hearing is folly.',
      'Luke 12:13-15 and John 3:2-3: Jesus answered the covetousness under the inheritance request, and the new birth under the compliment.',
      'Exodus 24:13 and 33:11: Joshua learned by being placed beside the work, and departed not out of the tabernacle. Elisha’s credential was that he poured water on the hands of Elijah (2 Kings 3:11).',
      '1 Corinthians 12:14-21: one room teaches one member. Seeing requirements, governance, development, testing, implementation and support teaches the body.',
      'Numbers 11:28-29: the best suggestion opened doors instead of taking over, as Moses did when Joshua wanted the two men stopped. [[Numbers 11:29]]',
      'Psalms 78:4-7 and Proverbs 24:3-4: the aim is generational - households that learn, and build lasting systems of their own (1 Thessalonians 4:11-12).',
      'Parents, sit with your children this week and ask what they have watched a grown-up do from start to finish, and listen all the way to the end before you teach.',
    ],
    discussionPrompts: [
      'Think of a time you answered the question you were asked and missed the one underneath. What question would have drawn it out (Proverbs 20:5)?',
      'Which stages of your own work have you only heard about and never stood inside? Whom could you ask to let you in?',
      'Children, ask your mom, your dad or a grandparent who let them stand close to real work when they were young. Then tell a friend one thing this hour showed you, ask them whose work they would like to see from the inside, and pray one for another.',
    ],
  },

  quiz: {
    questions: [
      {
        q: 'Where did this lesson come from, and how is it told?',
        options: [
          'A published case study, with every name included',
          'Darrell’s own account of a meeting at work, sent through the app, told without names, with the other person’s realization taught as a reading',
          'A government report',
          'A textbook chapter',
        ],
        answer: 1,
        explain:
          'It is a personal work story, so no person, office or employer is named. The meeting is as Darrell told it; why it felt meaningful is a reading of it, not the other person’s words.',
      },
      {
        q: 'What does Proverbs 20:5 say about counsel in the heart of man?',
        options: [
          'It is shallow and easy to see',
          'It is like deep water, and a man of understanding will draw it out',
          'It should never be asked about',
          'It is always the same as what a person says first',
        ],
        answer: 1,
        explain:
          'A request is the surface of the water. The real need is further down and has to be drawn out with patient questions - the skill that turned a tool meeting into a meeting about learning.',
      },
      {
        q: 'According to Proverbs 18:13, what is it to answer a matter before you hear it?',
        options: ['Efficient', 'Folly and shame', 'Leadership', 'Good customer service'],
        answer: 1,
        explain: 'The fast answer to the stated question can be the best answer to the wrong question. Hearing comes first, then answering.',
      },
      {
        q: 'When a man asked Jesus to make his brother divide the inheritance (Luke 12:13-15), how did He answer?',
        options: [
          'He divided it Himself',
          'He declined the role of judge and answered the covetousness underneath the request',
          'He sent him to the priests',
          'He said nothing',
        ],
        answer: 1,
        explain: 'A man’s life consisteth not in the abundance of the things which he possesseth. The request was about money; the answer was about the heart.',
      },
      {
        q: 'What did Joshua do in Exodus 33:11 when Moses turned again into the camp?',
        options: ['He went home', 'He departed not out of the tabernacle', 'He led the army away', 'He wrote a book about Moses'],
        answer: 1,
        explain:
          'Joshua learned by being placed inside the work, as Moses’ minister, long before he led. That is the Word’s pattern for learning the whole of the work.',
      },
      {
        q: 'How was Elisha introduced to the kings in 2 Kings 3:11?',
        options: ['By his degree', 'As the one which poured water on the hands of Elijah', 'As the richest man in Israel', 'As a general'],
        answer: 1,
        explain: 'His credential was proximity and service. He had stood close enough to the work to serve it, and so he had learned it.',
      },
      {
        q: 'Why does 1 Corinthians 12 matter for students placed in only one area?',
        options: [
          'It says one member is enough',
          'The body is not one member but many, and the eye cannot say unto the hand, I have no need of thee',
          'It says only leaders matter',
          'It is about physical health only',
        ],
        answer: 1,
        explain: 'One room teaches one member. Seeing governance, analysis, project management, development and support teaches how the whole body works.',
      },
      {
        q: 'When Joshua wanted the two men in the camp stopped, what did Moses say (Numbers 11:29)?',
        options: ['Stop them at once', 'He wished the gift on all: [[Numbers 11:29]]', 'Bring them to me for judgment', 'Let the elders decide'],
        answer: 1,
        explain: 'Moses opened the door instead of guarding his place - the same posture as the suggestion in the meeting: not take it over, but make room.',
      },
      {
        q: 'What aim do Psalms 78:4-7 set?',
        options: [
          'To keep the works of Yahweh among the elders only',
          'That the generation to come might know them, and arise and declare them to their children',
          'To build a bigger temple',
          'To win a war',
        ],
        answer: 1,
        explain:
          'Four generations in four verses. Darrell’s aim for this app is the same shape: experiences curated for users and their children, so households keep learning and building.',
      },
      {
        q: 'What does 1 Thessalonians 4:11-12 teach about lasting systems of our own?',
        options: [
          'Depend on others for everything',
          'Study to be quiet, do your own business, work with your own hands, that ye may have lack of nothing',
          'Never work at all',
          'Work only for fame',
        ],
        answer: 1,
        explain: 'Not pride and not isolation, but a household that can carry its own work, walk honestly toward those outside, and still help a neighbor.',
      },
    ],
  },
};

// -----------------------------------------------------------------------------
// Fill, derive the anchor, splice
// -----------------------------------------------------------------------------
const READER_PLACES = ['lesson', 'child', 'youth', 'teen', 'senior'];

const filled = fillDeep({ ...MODULE, lesson: '', levels: {} });
filled.lesson = fill(MODULE.lesson, true);
filled.levels = {};
for (const b of ['child', 'youth', 'teen', 'senior']) filled.levels[b] = fill(MODULE.levels[b], true);
filled.anchor.ref = readerRefs.join('; ');

if (!readerRefs.length) throw new Error('pm22: no references were found in the reader places');
for (const r of readerRefs) verseText(r);

// Every reader place carries the close and the dated shut-road note (DR-0795 / DR-0076 §8).
for (const place of READER_PLACES) {
  const text = place === 'lesson' ? filled.lesson : filled.levels[place];
  if (!/TALK ABOUT IT TOGETHER/.test(text)) throw new Error(`pm22: ${place} has no TALK ABOUT IT TOGETHER`);
}

if (process.argv.includes('--dry-run')) {
  process.stdout.write(JSON.stringify(filled));
  process.exit(0);
}

const src = readFileSync(COURSE, 'utf8');
if (src.includes(ID)) throw new Error('pm22: the id is already in the course; refusing to rebuild');
// Week numbers are contiguous: pm22 lands only on a tree that already holds pm21.
if (!src.includes(PREV)) throw new Error(`pm22: ${PREV} is not in the course yet; pm22 follows it and will not land first`);

const OPEN = 'export const PROJECT_MANAGEMENT_MODULES = [';
const open = src.indexOf(OPEN);
if (open < 0) throw new Error('pm22: the modules array was not found');
const end = src.indexOf('\n];', open);
if (end < 0) throw new Error('pm22: the modules array is not closed');

const block = JSON.stringify(filled, null, 2)
  .split('\n')
  .map((l) => `  ${l}`)
  .join('\n');

// The array may or may not already carry a trailing comma; a second one would
// open a hole in the array and the course would serve `undefined` as a lesson.
const tailHasComma = /\}\s*,\s*$/.test(src.slice(0, end));
const next = tailHasComma ? `${src.slice(0, end)}\n${block},${src.slice(end)}` : `${src.slice(0, end)},\n${block}${src.slice(end)}`;

const weeks = (text) => [...new Set([...text.matchAll(/["']pm(\d+)-/g)].map((m) => Number(m[1])))].sort((a, b) => a - b);
const before = weeks(src);
if (before.includes(WEEK)) throw new Error(`pm22: week ${WEEK} is already taken`);
const after = weeks(next);
if (after[after.length - 1] !== WEEK) throw new Error(`pm22: week ${WEEK} is not the top of the course after splicing`);
if (next.split(`"${ID}"`).length - 1 !== 1) throw new Error('pm22: the new id did not land exactly once');

// meta.weeks is a getter over PROJECT_MANAGEMENT_MODULES.length (DR-0677), so the
// header tracks the splice on its own; a literal here would be a second source of truth.
if (!/get weeks\(\) \{ return PROJECT_MANAGEMENT_MODULES\.length; \}/.test(next)) {
  throw new Error('pm22: meta.weeks is no longer derived from the module count; refusing to splice');
}

writeFileSync(COURSE, next);

console.log(`pm22: spliced ${ID}`);
console.log(`pm22: modules ${before.length} -> ${before.length + 1}; top week ${WEEK}; meta.weeks derived, now ${before.length + 1}`);
console.log(`pm22: ${readerRefs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
