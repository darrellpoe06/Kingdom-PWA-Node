// =============================================================================
// sov125-fill - build Sovereign A.I. week 125 as its own file (DR-1911)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token, {{kjv:Ref}} for the
// whole verse or {{kjv:Ref|span}} for a span that must be inside it, and this
// script replaces it with the corpus text followed by the reference. No verse on
// the page was typed from memory. anchor.ref is DERIVED from the tokens that
// occur in the reader places (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded a higher-education news digest
// (sent 2026-12-15) with one word above it, Lessons. Gmail thread
// 1a27b1da65d946a5. Its lead story (a software engineer's account, in a national
// newspaper, of an A.I. agent that completed an online associate degree for him)
// and its closing guest essay (a professor on why a good lecture still matters)
// are the teaching. The other briefs are context only and are not taught.
//
// THE NUMBER. Main tops at week 124. This build claimed reserve/sov125 with an
// empty lease on 2026-12-15. Weeks 126 and 127 ride the same branch, after it.
//
// ONE TEACHING, ONE LESSON (DR-0610). Searched app/src/lib and docs/decisions:
// no lesson teaches an agent doing a student's coursework. Week 17 (the just
// weight) and the cheat-shop lesson in the Sovereign A.I. class are named, not
// re-taught. NEW HERE: a credential that certifies learning nobody did; the
// prompt that told the agent to sound mediocre so it would pass as human; and
// why a person teaching a person cannot be replaced by a faster channel.
//
// WORD FIRST (DR-0127 / DR-0282). 2 Timothy 2:15 and Proverbs 23:23 frame the
// hour before a word about any agent.
//
// TRUST BUT VERIFY (DR-0190 / DR-0100 / DR-0076 section 8). The digest is a
// LEAD. Two web searches on 2026-12-15 for the engineer, the school and the
// agent found no second report of the degree, the school's statement or its
// council review, so EVERY detail of the lead story is taught as REPORTED by the
// digest, never on our authority. The digest's own words are quoted nowhere in
// double quotes; the agent's prompt and the essay are rendered for meaning. The
// other briefs (cyberattacks, dropouts, mergers, certificates) are not taught.
// MEASURED in this repository: app/src/lib/ai-usage-ledger.json carries a line
// for each lesson the agents built, and every commit carries its trailer, so the
// house is open about where A.I. did the work; scripts/lib/kjv.mjs fills every
// verse from the corpus on disk. re-review: 2027-03-15.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 125;
const ADDED = '2026-12-15';
const HELD = [];
const ID = 'sov125-a-workman-that-needeth-not-to-be-ashamed';
const TITLE = 'A workman that needeth not to be ashamed - the degree an agent earned, and the learning nobody did';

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
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED, and only reported: a news digest for college leaders says a software engineer wrote in a national newspaper that he built an A.I. agent which finished twenty-two courses of an online associate degree for him, wrote his papers, fed him answers to repeat on required video calls, and earned him a diploma in September; that he told it to write like a below-average student with meandering sentences so its work would not look polished; and that the school's president said the work broke its integrity rules and would be reviewed. We searched for a second report of the degree, the school's statement and the review, and found none, so none of it is taught on our authority. The closing essay, by a professor, is taught as her view. MEASURED in our own house: every lesson an agent builds for this app gets a line in our A.I. usage ledger, every commit names the agent that helped, and every verse is filled from the Bible on our own disk, never written by a model. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. A news letter told us this story. We looked for it in other places. We did not find it. So we say it was told to us. We do not say it is sure. In our own app we tell the truth about helpers. We write down when a computer helper did work. And every Bible verse comes from our own Bible file. We will look again later. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Only reported: a news digest says an engineer wrote that an A.I. agent did his whole two-year degree, papers and video-call answers too, and that the school is reviewing it. We searched for another report and found none yet, so we teach it as a report, not as a fact we checked. In our own app, we write down every lesson an agent helped build, and our verses come from our own Bible file, not from a model. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Reported by the digest only: twenty-two courses, papers written by the agent, answers fed into video calls, a diploma in September, a prompt to sound mediocre, and a school review. We searched and found no second source, so all of it stays reported. Measured in our repo: an A.I. usage ledger line for each agent-built lesson, a named agent on each commit, and verses filled from the Bible on disk. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. Every detail of the story is presented as the digest's own report of a newspaper essay: an agent completing twenty-two courses of an online associate degree, writing the papers and supplying answers for the required video calls, a diploma granted in September, the instruction that the agent write as a below-average student so as to pass unnoticed, and the president's statement that the matter would be reviewed. We searched for an independent account and found none, so nothing is asserted on our own authority. In our own records, every lesson built with an agent carries a line in the A.I. usage ledger, each commit names the agent that assisted, and Scripture is drawn from the Bible on our own disk rather than composed by a model. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - what is one thing you can do now that nobody could do for you, because you practiced it - and listen all the way to the end before you add a word; have them retell it in their own words, then teach them one verse, 2 Timothy 2:15. Children, ask your mother, your father or a grandparent who taught them the most important thing they know, and how; hear the whole story before you reply, then retell it back to them in your own words. Then ask a friend this: where are we tempted to let a tool do the learning we were meant to do. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - what is something you can do now because you practiced - and listen all the way to the end before you talk; have them say it back in their own words, then teach them one verse, 2 Timothy 2:15. Children, ask your mom or your dad or your grandma about who taught them to read or ride a bike. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: what is one hard thing we can practice together this week. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - when is it fine to get help, and when does help take away what you were meant to learn - and listen all the way to the end; have them retell the answer in their own words, then teach them one verse, Proverbs 23:23. Children, ask your mom, your dad or a grandparent about a teacher who changed how they saw something, and hear the whole of it before you answer; then retell it in your own words. Then ask a friend this: what would we lose if a machine did our homework. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your son or daughter one open question today - where does using A.I. help you learn, and where does it learn for you - and listen to the end before you teach; have them retell it, then teach one verse, 2 Timothy 2:15. Teens, ask your mom, your dad or a grandparent what they learned only by doing it badly first, and hear all of it; retell it back in your own words. Then ask a friend this: what would we put on a paper that says we did the work ourselves. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents and parents, sit with a child or grandchild this week and ask one open question - what do you want to be able to do in ten years that no one can do for you - and listen to the end before you counsel; ask them to retell your answer, then teach them one verse, 2 Timothy 2:2. Children and grandchildren, ask your parents or grandparents who taught them face to face, and what that teacher carried that no book could; hear all of it and retell it in your own words. Then ask a friend of your own age this: what have we learned that must be handed down person to person. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
};

// -----------------------------------------------------------------------------
// The adult lesson
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE WORD FIRST. Before any word about an agent, hear what Yahweh asks of a learner: {{kjv:2 Timothy 2:15}} The approval that counts is His, and the workman is not ashamed because the work is truly his. And hear what learning costs: {{kjv:Proverbs 23:23}} Truth is bought, and it is not for resale. {{kjv:Proverbs 4:7}} Understanding is gotten, not issued.`,
  `WHAT WAS SENT. Darrell forwarded a news digest for college leaders with one word above it, Lessons. Its lead story, as the digest reports it: a software engineer says he built an A.I. agent that finished an online associate degree for him without his studying. It wrote his papers. When the school required video calls with professors, it fed him answers to say. A diploma came in September. He told the agent to write like a below-average student, with wandering sentences, so its work would not look too polished. The school's president, the digest says, called it a breach of the integrity rules and sent it for review. The engineer argues that schools must adapt.`,
  `THE PAPER AND THE PERSON. A diploma is a sentence written about a person: this one learned these things. If the person did not learn them, the paper is a false witness, even if every assignment was graded fairly. The Word names what that is: {{kjv:Proverbs 12:22}} The paper looks like bread. {{kjv:Proverbs 20:17}} The gravel comes later, on the job, in the hospital, in the courtroom, wherever someone trusts the paper and meets the person.`,
  `DISGUISED ON PURPOSE. The most telling part of the report is the instruction to sound mediocre. That is not a shortcut; it is a disguise. The agent was told to hide that it was an agent. The Word saw this long ago: {{kjv:Proverbs 26:24|He that hateth dissembleth with his lips, and layeth up deceit within him}} To dissemble is to wear a face that is not yours. When Ananias kept back part of the price and pretended he had given all, Peter told him whom he had really lied to: {{kjv:Acts 5:4|thou hast not lied unto men, but unto God}} A disguised agent does not fool Yahweh, and in time it does not fool men: {{kjv:Proverbs 10:9}} {{kjv:Luke 12:2}}`,
  `WHAT IS GOTTEN BY LABOR STAYS. {{kjv:Proverbs 13:11}} Knowledge gotten by vanity leaks away; what is gathered by labor grows. The writer of Hebrews says the strong are those {{kjv:Hebrews 5:14|who by reason of use have their senses exercised to discern both good and evil}} Use is the teacher. An agent that does the use for you leaves your senses unexercised. And {{kjv:James 1:22|be ye doers of the word, and not hearers only, deceiving your own selves}} The first one deceived by a borrowed degree is its holder.`,
  `WHY A PERSON STILL TEACHES. The digest closed with a professor's essay. In her view a lecture was never only information, which is cheaper now than ever. At its best a teacher wins you to an idea, finds the picture that opens it, and testifies to how she came to see it, and only a person can testify to another person; a chatbot has no wants or beliefs to show. The Word agrees about testimony. John wrote of what {{kjv:1 John 1:1|we have heard, which we have seen with our eyes, which we have looked upon, and our hands have handled}} Paul asked {{kjv:Romans 10:14|how shall they hear without a preacher?}} and told Timothy to hand on what he heard {{kjv:2 Timothy 2:2|among many witnesses, the same commit thou to faithful men, who shall be able to teach others also}} {{kjv:Proverbs 27:17}} A tool can carry information. Only a person sharpens a person.`,
  `OUR OWN HOUSE. This app is built with agents, so the question is ours too. The line is the one the digest's quote of the day pointed at: be open about what you do and why. {{kjv:2 Corinthians 8:21}} Here, every lesson an agent builds gets a line in our A.I. usage ledger, every commit names the agent that helped, and no model writes a verse; each one is filled from the Bible on our own disk. Using a tool openly is stewardship. Using it to pass as someone you are not is dissembling.`,
  `WHAT TO DO. Use the tools to learn, never to stand in for the learning. Say plainly where you had help. {{kjv:Ephesians 4:25}} Do the hard part yourself, because {{kjv:Luke 16:10}} {{kjv:Colossians 3:23}} {{kjv:Galatians 6:7}}`,
  `CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} He is the truth no one can fake: {{kjv:John 14:6}}`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
A STORY TOLD TO US. A man made a computer helper. The helper did his school work for two years. It wrote his papers. It told him what to say to his teachers. Then the school gave him a paper that said he learned it all. But he did not learn it. The helper did.
WHAT YAHWEH WANTS. Yahweh wants us to learn for real. The Bible says {{kjv:2 Timothy 2:15|Study to shew thyself approved unto God}} That means do the work so Yahweh is glad. It also says {{kjv:Proverbs 23:23|Buy the truth, and sell it not}} Learning costs something. It costs time and practice.
A PAPER THAT LIES. A paper that says you learned something you did not learn is a lie. Yahweh does not like lies. The Bible says {{kjv:Proverbs 12:22|they that deal truly are his delight}} He loves it when we are true.
WEARING A MASK. The man told the helper to write badly on purpose. Why? So no one would guess a computer did it. That is like a mask. The Bible says a man can say nice words and hide a trick inside. {{kjv:Proverbs 26:24|layeth up deceit within him}} Masks fall off in the end. {{kjv:Luke 12:2|there is nothing covered, that shall not be revealed}}
PRACTICE MAKES YOU STRONG. When you practice reading, you get better at reading. When a helper does it, the helper gets the practice, not you. The Bible says strong people got strong {{kjv:Hebrews 5:14|by reason of use}} That means by doing it again and again.
PEOPLE TEACH PEOPLE. A teacher in the story said a real teacher is a gift. A person can tell you why something matters to them. A computer cannot. Paul told Timothy to teach other people who would teach more people. {{kjv:2 Timothy 2:2|faithful men, who shall be able to teach others also}}
OUR APP. Our app uses computer helpers too. But we tell the truth about it. We write it down. And every Bible verse comes from our own Bible file.
JESUS. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} He is the truth. {{kjv:John 14:6|I am the way, the truth, and the life}} We can be true too.
A PRAYER FOR TODAY. Yahweh, help me learn for real. Help me tell the truth about help I get. Thank You for my teachers. Amen.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
THE STORY. A news digest says an engineer built an A.I. agent that did his whole online two-year degree. It wrote the papers. When teachers called him on video, it gave him answers to repeat. He got a diploma. He even told it to write like a below-average student, so nobody would guess. The school says it broke the rules.
START WITH THE WORD. {{kjv:2 Timothy 2:15}} The goal is to be approved by Yahweh, not just to get a paper. {{kjv:Proverbs 23:23}} Truth is something you pay for with time and effort, and once you have it, you keep it.
WHY IT IS A LIE. A diploma says one thing: this person learned this. If an agent learned it, the paper is false. {{kjv:Proverbs 12:22}} It may feel sweet at first. {{kjv:Proverbs 20:17}} The gravel comes when someone trusts the paper and needs the skill.
THE DISGUISE. Telling the agent to sound mediocre was a disguise. The Word calls that dissembling: a face that hides what is inside. {{kjv:Proverbs 26:24}} Ananias pretended to give everything when he gave part, and Peter said {{kjv:Acts 5:4|thou hast not lied unto men, but unto God}} Disguises do not last. {{kjv:Proverbs 10:9}}
PRACTICE IS THE POINT. Hebrews says the mature are those {{kjv:Hebrews 5:14|who by reason of use have their senses exercised}} Your brain grows by use. If the agent does the use, your brain does not grow. {{kjv:Proverbs 13:11}}
WHY TEACHERS STILL MATTER. A professor in the same digest wrote that a good lecture is more than facts. A teacher shows you why an idea matters to her, and only a person can do that. John wrote about what {{kjv:1 John 1:1|our hands have handled}} Real teaching passes from person to person, as Paul told Timothy: {{kjv:2 Timothy 2:2|commit thou to faithful men, who shall be able to teach others also}} {{kjv:Proverbs 27:17}}
HOW WE DO IT HERE. This app is built with A.I. help, and we say so. Every lesson an agent builds is written down in a ledger, and every Bible verse comes from our own Bible file. Use tools to learn, and say where you had help. {{kjv:Ephesians 4:25|speak every man truth with his neighbour}}
WHAT YOU CAN DO. Use A.I. to explain a hard idea, then close it and try the problem yourself. Ask it to quiz you, not to answer for you. When it helped, say so on your work.
JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}} and the Eternal Son. {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} He holds all things together, {{kjv:Colossians 1:17}} and He is the truth nobody can fake. {{kjv:John 14:6}}
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE CASE. A digest for college leaders reports that an engineer used an A.I. agent to finish twenty-two courses of an online associate degree. It wrote the papers. It fed him answers on video calls. He got the diploma. His prompt told it to write like a weak student with wandering sentences. The school's president called it an integrity breach under review. The engineer says colleges have to adapt.
THE WORD FIRST. {{kjv:2 Timothy 2:15}} The standard is approval from Yahweh, not a credential. {{kjv:Proverbs 23:23}} You buy truth with time. You do not sell it, and you cannot rent it.
A DIPLOMA IS A CLAIM. A degree claims that a person learned. If the person did not, the claim is false. {{kjv:Proverbs 12:22}} Short term, it tastes good. {{kjv:Proverbs 20:17}} Long term, someone trusts the paper and meets a person who cannot do the work.
THE PROMPT WAS THE TELL. Asking for mediocre writing so it would pass as human is not efficiency. It is disguise. {{kjv:Proverbs 26:24}} Peter's word to Ananias still stands: {{kjv:Acts 5:4|thou hast not lied unto men, but unto God}} Disguise gets found. {{kjv:Proverbs 10:9}} {{kjv:Luke 12:2}}
USE BUILDS YOU. {{kjv:Hebrews 5:14}} Skill comes by reps. Outsource the reps and you skip the growth. {{kjv:Proverbs 13:11}} And {{kjv:James 1:22|be ye doers of the word, and not hearers only, deceiving your own selves}} The first person fooled is the one holding the paper.
PEOPLE STILL TEACH. A professor in the digest argued that facts are cheap now, but a teacher who shows why an idea matters to her is not. A bot has no beliefs to show you. Scripture runs on witnesses: {{kjv:1 John 1:1|which we have seen with our eyes}} and {{kjv:2 Timothy 2:2|commit thou to faithful men, who shall be able to teach others also}} {{kjv:Proverbs 27:17}}
WHERE THE LINE SITS. A tutor that explains a concept and then makes you work the problem is help, because the reps stay yours. A tool that writes the essay, answers the professor through your mouth and hides that it did so is substitution, because the reps, the voice and the credit all moved to the machine. Ask one question before you use any tool on schoolwork: when this is over, will I be able to do this without it? If the honest answer is no, the tool did the learning.
OUR STACK. This app uses agents openly. Each agent-built lesson gets a ledger line, each commit names its agent, and every verse is filled from the Bible on disk. {{kjv:2 Corinthians 8:21}} Open use is stewardship. Hidden use to pass as yourself is not.
JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} He is the truth. {{kjv:John 14:6}}
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE REPORT. A news digest prepared for the leaders of colleges led with an engineer's newspaper account of an experiment: he says he built an A.I. agent that completed twenty-two courses of an online associate degree on his behalf, composing the papers and supplying the answers he repeated in the required video conversations with his professors, until a diploma was granted in September. The digest adds that he instructed the agent to write as an unremarkable student, with meandering sentences, so that its work would not be noticed, and that the school's president regarded the matter as a breach of its integrity rules and referred it for review.
THE WORD BEFORE THE NEWS. {{kjv:2 Timothy 2:15}} The approval that matters is the Father's, and the workman is unashamed because the work is genuinely his own. {{kjv:Proverbs 23:23}} Truth is purchased at the cost of labor and time, and it is not something to be traded away.
A DIPLOMA BEARS WITNESS. A degree is a testimony that a person has learned. Where no learning occurred, the testimony is false, however fairly each paper was graded. {{kjv:Proverbs 12:22}} Such a credential is sweet for a season. {{kjv:Proverbs 20:17}} The gravel comes when an employer, a patient or a client relies upon the paper and meets the person.
A DELIBERATE DISGUISE. The instruction to write poorly on purpose reveals the heart of the matter: the work was shaped to conceal its true author. Solomon describes the man who {{kjv:Proverbs 26:24|dissembleth with his lips, and layeth up deceit within him}} and Peter said to Ananias, who pretended to a gift he had not made, {{kjv:Acts 5:4|thou hast not lied unto men, but unto God}} What is hidden in this way does not remain hidden. {{kjv:Proverbs 10:9}}
WHAT LABOR BUILDS. {{kjv:Proverbs 13:11}} The writer to the Hebrews describes the mature as those {{kjv:Hebrews 5:14|who by reason of use have their senses exercised to discern both good and evil}} Discernment is the fruit of exercise, and an agent that performs the exercise leaves the faculty undeveloped. {{kjv:James 1:22}}
THE TEACHER WHO TESTIFIES. The digest closed with a professor's reflection that information alone was never the purpose of a lecture; a good teacher wins the hearer to an idea and bears witness to how she came to hold it, which a machine without convictions cannot do. The apostles taught in the same manner, speaking of what {{kjv:1 John 1:1|we have heard, which we have seen with our eyes, which we have looked upon, and our hands have handled}} and Paul charged Timothy to entrust what he had heard {{kjv:2 Timothy 2:2|to faithful men, who shall be able to teach others also}} {{kjv:Proverbs 27:17}}
OUR OWN PRACTICE. This application is itself built with the help of agents, and we hold ourselves to openness about it. {{kjv:2 Corinthians 8:21}} Each lesson an agent builds is entered in our A.I. usage ledger, each commit names the agent that assisted, and every verse is drawn from the Bible on our own disk. Openness about a tool is stewardship; concealment in order to pass as one's own work is dissembling.
THE CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} He is the truth that cannot be counterfeited. {{kjv:John 14:6}}
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a news digest for college leaders with one word, Lessons. Its lead story reports an A.I. agent that earned a man an online degree while he did not study, and its closing essay argues that a person teaching a person still matters.
THE WORD FIRST. {{kjv:2 Timothy 2:15}} {{kjv:Proverbs 23:23}}
THE BRIGHT LINE. A tool may help you learn; it may never stand in for the learning, and it is never used to pass as you.
PLACEMENT. Sovereign A.I., week 125, because a house that runs its own agents must decide where they help and where they would only pretend.
CLOSE. {{kjv:John 14:6}} Jesus, the Lamb of Yahweh and the Eternal Son, is the truth no one can fake.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 125 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One thing you can do only because you practiced it. One place you will say plainly where you had help. One person who taught you face to face, and what they carried that no book could. {{kjv:2 Timothy 2:15}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:2 Timothy 2:15}} {{kjv:Proverbs 23:23}} {{kjv:Proverbs 26:24}} {{kjv:Hebrews 5:14}} {{kjv:2 Timothy 2:2}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own learning.
First, read 2 Timothy 2:1-15. Write down what Paul asks of a workman, and whose approval he is working for.
Second, read Acts 5:1-11. Write one sentence on what Ananias pretended, and to whom he really lied.
Third, read Hebrews 5:12-14 and 1 John 1:1-3. Write down how the mature grow, and how the apostles taught.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the practice. Name one skill you want to own, and the reps you will do yourself this week.
Two: the honesty. Name one place you use a tool, and how you will say so plainly.
Three: the teacher. Name one person who will teach you face to face, or one person you will teach.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Do the reps yourself, and let any tool explain, never perform, the work.
Say where you had help, on the paper or out loud.
At the end of the week, answer three questions to the person who is asking. What can you do now that you could not? Where did you say you had help? Who taught you, or whom did you teach?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lessons, over a college-news digest, answered from the Word by its lead story and its closing essay.`,
    `The hour opens at 2 Timothy 2:15 and Proverbs 23:23, before any word about an agent.`,
    `A diploma read as a witness: true only if the person learned (Proverbs 12:22; 20:17).`,
    `The prompt to sound mediocre named for what it is, a disguise (Proverbs 26:24; Acts 5:4).`,
    `Hebrews 5:14 for why use is the teacher, and an agent that does the use leaves you unexercised.`,
    `The professor's essay held up to the Word's own way of teaching by witnesses (1 John 1:1; 2 Timothy 2:2).`,
    `Our own house: open about agents, a ledger line for each, every verse from the Bible on disk.`,
    `The story taught as reported, because no second source was found.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, the truth no one can fake (John 14:6).`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Hebrews 5:14',
      title: 'The piano and the player piano',
      body: `This is an openly made-up story. Maya wanted to play the spring recital, and her uncle had an old player piano in his garage, the kind that plays itself from a paper roll. She had a clever idea. She would sit at the player piano, move her hands above the keys, and let the roll do the work. At the first practice she tried it for her brother. It sounded wonderful. Then the roll jammed halfway through, and the keys stopped, and her hands were still moving in the air. Her brother laughed so hard he fell off the couch, and then Maya laughed too. That night she asked her grandmother to teach her the real piece, one hand at a time. It was slow. Her fingers tripped on the same two bars for a week. By the recital she played it with three small mistakes, and every note was hers. Afterward her uncle asked if she wanted the player piano. She said no thank you; she would rather keep the fingers. Her grandmother wrote a verse on the inside of the music book: by reason of use. (Hebrews 5:14)`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Proverbs 20:17',
      title: 'The bridge and the stamp',
      body: `This is an openly made-up story. In a river town an apprentice named Elias wanted the master builder's stamp, the mark that said a man could design a bridge. The exams were long and the calculations were hard, so he paid a clever clerk to do his papers and to stand behind a curtain whispering answers during the oral test. The stamp came. The town was proud of him. Years later a flood came, and the town asked Elias to check the old footbridge where the children crossed to school. He looked at the beams and did not know what he was looking at. He signed it as sound, because he did not know how to say he did not know. A week later a wiser old carpenter noticed a crack and closed the bridge. No one was hurt. That night Elias went to the carpenter and told him the whole truth. The carpenter did not shame him. He said, then begin now, and he taught him, beam by beam, for two winters. Elias gave back the stamp and earned it again. He kept a verse on his drafting table: Bread of deceit is sweet to a man; but afterwards his mouth shall be filled with gravel. (Proverbs 20:17)`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What does 2 Timothy 2:15 ask of a workman?',
        options: ['To look busy', 'To study so as to be approved by Yahweh, not ashamed', 'To get the paper by any means'],
        answer: 1,
        explain: 'The approval that counts is Yahweh’s, and the workman is unashamed because the work is truly his.',
      },
      {
        q: 'What does Proverbs 23:23 say about truth?',
        options: ['Rent it when needed', 'Buy the truth, and sell it not', 'Truth is free and costs nothing'],
        answer: 1,
        explain: 'Learning costs time and labor, and once gotten it is kept, not traded. An agent cannot buy it for you.',
      },
      {
        q: 'As the digest reports it, what did the agent do?',
        options: ['Helped the man study', 'Completed the courses, wrote the papers and fed him answers for video calls', 'Tutored other students'],
        answer: 1,
        explain: 'That is the digest’s report of the man’s own account. We found no second source, so it is taught as reported.',
      },
      {
        q: 'Why was the instruction to write like a below-average student so telling?',
        options: ['It saved money', 'It was a disguise, so no one would guess an agent did the work', 'It made the papers better'],
        answer: 1,
        explain: 'Proverbs 26:24 calls that dissembling: wearing a face that is not yours.',
      },
      {
        q: 'Whom did Peter say Ananias had really lied to (Acts 5:4)?',
        options: ['Only the apostles', 'Not to men, but to Yahweh', 'No one'],
        answer: 1,
        explain: 'A disguise may fool a school for a season. It never fools Yahweh.',
      },
      {
        q: 'What does Proverbs 20:17 say about bread of deceit?',
        options: ['It is sweet at first, but afterwards the mouth is filled with gravel', 'It stays sweet forever', 'It is always bitter'],
        answer: 0,
        explain: 'The gravel comes when someone trusts the paper and meets a person who cannot do the work.',
      },
      {
        q: 'According to Hebrews 5:14, how do the mature grow?',
        options: ['By reading summaries', 'By reason of use, their senses exercised', 'By owning the best tools'],
        answer: 1,
        explain: 'Use is the teacher. An agent that does the use leaves your own senses unexercised.',
      },
      {
        q: 'What did the professor’s essay argue?',
        options: [
          'Lectures should end because chatbots are faster',
          'A good teacher does more than give information; a person testifies to a person',
          'Students should never use tools',
        ],
        answer: 1,
        explain: 'Taught as her view. The Word teaches the same way, by witnesses (1 John 1:1; 2 Timothy 2:2).',
      },
      {
        q: 'How does this app handle its own use of agents?',
        options: [
          'It hides it',
          'It records each agent-built lesson in a ledger and fills every verse from the Bible on disk',
          'It lets a model write the verses',
        ],
        answer: 1,
        explain: 'Open use is stewardship (2 Corinthians 8:21). Using a tool to pass as yourself is dissembling.',
      },
      {
        q: 'What is the bright line of this week?',
        options: ['Never use any tool', 'A tool may help you learn; it never stands in for the learning or passes as you', 'Use any tool any way you like'],
        answer: 1,
        explain: 'Jesus is the truth no one can fake (John 14:6). We learn for real, and we say where we had help.',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read 2 Timothy 2:15 and Proverbs 23:23 aloud before you say one word about any agent. Then ask the room: what can you do today only because you practiced it?
MINUTES 0 TO 10 - THE WORKMAN. 2 Timothy 2:15; Proverbs 23:23; Proverbs 4:7.
MINUTES 10 TO 20 - THE REPORT. The digest's story, said as reported. Say plainly that no second source was found.
MINUTES 20 TO 30 - THE PAPER AND THE DISGUISE. Proverbs 12:22 and 20:17; Proverbs 26:24; Acts 5:4. Ask the room: who gets hurt when a paper lies?
MINUTES 30 TO 40 - USE IS THE TEACHER. Hebrews 5:14; Proverbs 13:11; James 1:22.
MINUTES 40 TO 50 - A PERSON TEACHES A PERSON. The professor's essay as her view; 1 John 1:1; Romans 10:14; 2 Timothy 2:2; Proverbs 27:17.
MINUTES 50 TO 60 - OUR HOUSE AND THE CLOSE. Open use: the ledger, the trailer, the verses from disk (2 Corinthians 8:21). Close with John 1:29, John 3:16, Hebrews 1:8, Colossians 1:17 and John 14:6.`,
    talkingPoints: [
      `A workman that needeth not to be ashamed (2 Timothy 2:15).`,
      `Buy the truth, and sell it not (Proverbs 23:23).`,
      `Lying lips are abomination; they that deal truly are His delight (Proverbs 12:22).`,
      `Bread of deceit is sweet, then gravel (Proverbs 20:17).`,
      `He that hateth dissembleth with his lips (Proverbs 26:24).`,
      `Thou hast not lied unto men (Acts 5:4).`,
      `By reason of use have their senses exercised (Hebrews 5:14).`,
      `Commit thou to faithful men, who shall be able to teach others also (2 Timothy 2:2).`,
      `Providing for honest things in the sight of men (2 Corinthians 8:21).`,
      `I am the way, the truth, and the life (John 14:6).`,
    ],
    discussionPrompts: [
      `What can you do now only because you practiced it?`,
      `When does help with learning become someone else doing the learning?`,
      `Who is hurt when a credential says something untrue?`,
      `Why might someone disguise a tool's work as their own?`,
      `Who taught you face to face, and what did they carry that no book could?`,
      `Where will you say plainly that you had help?`,
    ],
  },
  prayer: `Yahweh, You see every heart and every paper. Make us workmen who need not be ashamed, who buy the truth and do not sell it. Keep us from every disguise, and give us the patience to learn by use until our senses are exercised. Thank You for the people who taught us face to face; make us faithful to teach others also. Let us use every tool openly and never to pass as what we are not. Thank You for Jesus, the Lamb of Yahweh, the truth no one can fake. In Jesus’ Name, Amen.`,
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
    `// sov${WEEK} - ${TITLE} (DR-1911).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    '// Gmail thread 1a27b1da65d946a5, a college-news digest; its lead story is taught as reported, no second source found 2026-12-15.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
