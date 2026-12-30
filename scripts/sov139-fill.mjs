// =============================================================================
// sov139-fill - build Sovereign A.I. week 139 as its own file (DR-2196)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. Darrell forwarded, under the one word Lesson, a
// sponsored newsletter message (Gmail thread 1a29e5f154a23da4): an IT reseller's
// advertisement for a cloud A.I. agent that keeps one memory of all your work,
// runs under your control, and lets you pick models from several companies. Every
// claim is the advertiser's; no product is named or promoted in the lesson.
//
// PLACEMENT. Technology work, so Sovereign A.I., week 139, its own file (DR-1830).
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). The material and the intake note were
// run through infra/nas-lesson-parity/fixes/verse_retrieval.py before any verse
// was chosen. Of its candidates the lesson teaches 2 Kings 20:13, 20:14, 20:15,
// 20:16, 20:17; Luke 16:10, 16:11, 16:12; Proverbs 14:15, 22:3, 14:8, 4:26; 1 John
// 4:1; 2 Chronicles 32:25, 32:27; Matthew 25:14, 25:21; and 1 Chronicles 29:14.
// The rest come from the Word's own usage: Yahweh leaving Hezekiah to try him (2
// Chronicles 32:31), Hezekiah's answer about his own days (2 Kings 20:19), keeping
// what is entrusted (Proverbs 11:13; 25:9; 1 Timothy 6:20), the cost counted (Luke
// 14:28), and why He allows it (Galatians 6:7; Hebrews 12:11; Proverbs 3:11, 3:12).
//
// CARE (DR-2084, DR-0100). Every claim is the advertiser's report. One thing is
// plain fact and stated plainly: a service that runs in the cloud runs on the
// provider's computers. The Hezekiah account is taught as what happened to that
// king of Judah in his own day; no promise or judgment to Israel is handed to a
// nation today.
//
// ONE TEACHING, ONE LESSON (DR-0610). Named, not re-taught: week 35 (open weights,
// a just weight), week 135 (an agent that drifted from its assignment) and week
// 138 (no smith found). NEW HERE: one memory, held where.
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

const WEEK = 139;
const ADDED = '2026-12-22';
const HELD = [];
const ID = 'sov139-faithful-in-that-which-is-another-mans';
const TITLE = 'Faithful in that which is another man’s - one memory for all your work, held on whose machine, and what under your control means';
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
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED, by the advertiser alone and taught as its claim: that one agent can analyze data, draft documents, run projects and ship code; that it keeps one memory so work picks up where you left off; that it runs under your control; that one thread holds chat, tasks and code; and that you may pick models from several companies. None of it is tested here. ESTABLISHED, and said plainly: a service that runs in the cloud runs on the provider's computers, not yours, so the one memory sits on their machines under their terms. What under your control means in this offer, the advertisement does not say. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. An ad says its computer helper remembers all your work and that you are in control. That is what the ad says. We have not checked it. One thing is sure: the cloud means someone else's computer. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Every promise in the ad is the company's own claim, and we haven't tested any of it. What is sure: a cloud service runs on the company's computers, so the one memory lives on their machines. The ad never says what under your control means. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. The promises, the one memory, the control and the choice of models are the advertiser's claims, untested here. What is established: the cloud is the provider's hardware, so the memory sits on their machines under their terms. The ad does not define control. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The promises belong to the advertiser and have not been tested; what is plain is that a service in the cloud runs on the provider's own machines, so the one memory of your work rests in their keeping, under terms the advertisement does not spell out. ${REVIEW}.`,
};

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with your children tonight and ask them one open question: if a helper remembered everything you ever told it, where would you want that memory kept? Listen all the way to the end, then read 2 Kings 20:13-17 together. Children, ask your mother or father what they keep at home and what they keep somewhere else, and why. Then ask a friend to read Luke 16:10-12 with you this week, talk about it honestly, and pray for one another to be faithful with what is entrusted.`,
  child: `TALK ABOUT IT TOGETHER. Parents, read Proverbs 22:3 with your children at bedtime and ask them what it means to see trouble coming. Kids, ask your parents where our family keeps important papers. Tell a friend one secret you will always keep safe for them, and then pray with that friend.`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your kids one question tonight: which apps remember the most about you, and where do those memories live? Listen first, then read 2 Kings 20:15 together. Kids, ask your parents how they decide what to share online. Read Luke 16:12 with a friend this week, and pray for each other.`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your teenage children one honest question tonight: what would a stranger learn if they could read everything your apps remember? Listen to the end, then read 2 Kings 20:13-17 together. Teens, ask your parents what they wish they had kept private. Read Proverbs 14:15 with a friend, and pray for each other.`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, sit with your grandchildren and tell them about the drawer or the box where your family kept its important papers, and why it stayed at home. Ask your own family where their records are kept now, and listen to the end. Call a friend of many years, read Luke 16:10-12 together, and pray for one another to be found faithful.`,
};

const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE WORD FIRST. Jesus set the rule for everything held in trust: {{kjv:Luke 16:10}} {{kjv:Luke 16:11}} {{kjv:Luke 16:12}} The first question about any treasure is whose it is and who keeps it. And the Word has a king who showed strangers everything he kept.`,
  `WHAT WAS SENT. A sponsored message in an industry newsletter, forwarded under the word Lesson: an IT reseller's advertisement for a cloud A.I. agent. It asks what if one agent could analyze data, draft documents, run projects and ship code, under your control, and says the agent runs in the cloud and keeps one memory, so work picks up wherever you left off. It offers one thread for chat, tasks and code, starting on a phone and finishing on the web, and a choice of models from several companies. The advertiser is named here only as the source; no product is taught or promoted. Week 35 taught open weights and a just weight, week 135 an agent that drifted from its assignment, and week 138 who may hold the tools; this week does not repeat them. It asks one question the advertisement raises and does not answer: one memory, held where?`,
  `HEZEKIAH AND THE ENVOYS. Envoys came from Babylon to a king of Judah with a gift: {{kjv:2 Kings 20:12}} He showed them everything: {{kjv:2 Kings 20:13}} The prophet came at once with two questions: {{kjv:2 Kings 20:14}} {{kjv:2 Kings 20:15}} And then the word: {{kjv:2 Kings 20:16}} {{kjv:2 Kings 20:17}} {{kjv:2 Kings 20:18}} The Chronicler names what was under it: {{kjv:2 Chronicles 32:25}} He had much to show: {{kjv:2 Chronicles 32:27}} That is the history of one king in his own day, and its lesson is plain wisdom for every house: what you show, and to whom, is not a small thing.`,
  `ONE MEMORY, HELD WHERE. An agent that keeps one memory of all your work is a treasury: your plans, your drafts, your numbers, your clients' words. The advertisement says it runs in the cloud. That is plain fact: the cloud is the provider's computers, so the memory sits on their machines. It also says under your control, and never says what that means: whether you can take the memory home, whether they can read it, what happens to it if you leave. The Word asks the steward's question first: {{kjv:Luke 16:12|if ye have not been faithful in that which is another man’s, who shall give you that which is your own?}} Our clients' words, our family's records and our own work are entrusted to us. Handing all of them to a stranger's machine in one place is a choice to make with open eyes.`,
  `LOOK WELL TO YOUR GOING. {{kjv:Proverbs 14:15}} {{kjv:Proverbs 22:3}} {{kjv:Proverbs 14:8}} {{kjv:Proverbs 4:26}} {{kjv:Ephesians 4:14}} {{kjv:Proverbs 27:23}} An advertisement is the first speaker in its own cause; it tells what it gives and rarely what it keeps. Test the spirit of an offer before you trust it: {{kjv:1 John 4:1|believe not every spirit, but try the spirits}} And count the cost before you build: {{kjv:Luke 14:28}}`,
  `WHAT IS ENTRUSTED STAYS KEPT. The Word honors the one who keeps what is told him: {{kjv:Proverbs 11:13}} {{kjv:Proverbs 25:9}} {{kjv:1 Timothy 6:20|keep that which is committed to thy trust}} Jesus told of goods delivered to servants for a time: {{kjv:Matthew 25:14}} {{kjv:Matthew 25:15}} and of the word the faithful one heard: {{kjv:Matthew 25:21}} And David confessed whose all of it is: {{kjv:1 Chronicles 29:14}} This house keeps its own records on a machine in its own home for that reason. A tool on someone else's machine can still be used well, for work that is safe to share, with the terms read and a copy kept at home.`,
  `WHY HE ALLOWS IT. Why would Yahweh let a careless showing lead to loss, for a king or for us? He tests the heart, as He did that king: {{kjv:2 Chronicles 32:31}} Hezekiah's own answer shows how short a view can be: {{kjv:2 Kings 20:19}} What is sown is reaped: {{kjv:Galatians 6:7}} And His correction is love, not cruelty: {{kjv:Proverbs 3:11}} {{kjv:Proverbs 3:12}} {{kjv:Hebrews 12:11}}`,
  `WEIGHED BY THE WORD. The advertiser is near His Ways in wanting work to pick up where it left off and in naming control as something a buyer should want, for {{kjv:Proverbs 22:3|A prudent man foreseeth the evil}}. It is partly far in promising control without saying what it is, for {{kjv:Proverbs 14:15|The simple believeth every word}}, and the reader who signs without asking is far. Hezekiah is weighed in his own story: faithful in much else, far in that one showing, and he humbled himself after: {{kjv:2 Chronicles 32:26|Hezekiah humbled himself for the pride of his heart}} No one is weighed with contempt.`,
  `THE LAMB. Jesus, the Lamb of Yahweh, kept everything the Father gave Him and lost none: {{kjv:John 1:29}}`,
];

const CHILD = `${TITLE}.
FIRST, THE BIBLE. Jesus said {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}} He also asked, if you are not careful with what belongs to someone else, {{kjv:Luke 16:12|who shall give you that which is your own?}}
WHAT HAPPENED. An ad came by email. The ad was for a computer helper. It said the helper remembers all your work in one place, called the cloud. It said you are in control. The cloud is not in your house. It is the company's computer, far away.
A KING WHO SHOWED TOO MUCH. Long ago a king named Hezekiah had visitors from a faraway land. He showed them all his gold and treasures. A prophet asked him, {{kjv:2 Kings 20:15|What have they seen in thine house?}} The king said they saw everything. The prophet said one day all of it would be carried away: {{kjv:2 Kings 20:17|nothing shall be left}} And it was.
KEEP SAFE WHAT IS GIVEN. A good friend keeps secrets. Grown-ups keep important papers safe. We should be careful where we put things that matter.
LOOK BEFORE YOU LEAP. The Bible says {{kjv:Proverbs 14:15|The simple believeth every word}} An ad tells you the good part. A wise child asks, where does it go, and who can see it?
SEE TROUBLE COMING. The Bible says {{kjv:Proverbs 22:3|A prudent man foreseeth the evil, and hideth himself}} That means a wise person sees trouble before it comes and gets ready.
BE FAITHFUL IN LITTLE. Jesus told a story about servants who took good care of their master's money. The master said, {{kjv:Matthew 25:21|Well done, thou good and faithful servant}}
EVERYTHING IS YAHWEH'S. King David said everything we have comes from Yahweh. We take care of it for Him.
ASK THREE QUESTIONS. Before you let an app remember your things, ask a grown-up three questions. Where is it kept? Who can see it? Can we take it back home? If nobody knows, wait.
THE TIN BOX. Some grandmas keep recipes in a tin box at home. That is a good idea. A copy at home stays safe even if an app goes away.
WHY DOES YAHWEH LET PEOPLE LOSE THINGS WHEN THEY ARE CARELESS? Yahweh lets us learn. The Bible says {{kjv:Galatians 6:7|whatsoever a man soweth, that shall he also reap}} He wants our hearts to grow wise. When we make a mistake, He still loves us and helps us do better.
WEIGHED BY THE WORD. Wanting your work to be easy to find is good. Saying you are in control without saying how is not enough. We ask before we trust.
JESUS. Jesus is the Lamb of Yahweh. He kept safe everyone His Father gave Him. {{kjv:John 1:29}}
A PRAYER FOR TODAY. Yahweh, help me take good care of what is mine and what belongs to others. Amen.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
START WITH THE WORD. {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}} Jesus kept going: {{kjv:Luke 16:12|if ye have not been faithful in that which is another man’s, who shall give you that which is your own?}} Everything you hold, you hold in trust.
THE AD. Darrell forwarded a sponsored ad for a cloud A.I. agent. It promised one helper for data, documents, projects and code, with one memory so your work picks up where you left off, and it said under your control. It runs in the cloud, which means on the company's computers. The ad never says what control means: can you take the memory home, can they read it, what happens if you leave?
HEZEKIAH'S TOUR. Envoys from Babylon visited King Hezekiah, and he showed them every treasure he had. Isaiah asked, {{kjv:2 Kings 20:15|What have they seen in thine house?}} Hezekiah said, everything. Isaiah told him all of it would one day be carried to Babylon: {{kjv:2 Kings 20:17|nothing shall be left}} Showing everything to strangers felt friendly, but it cost his house.
ONE MEMORY, ONE PLACE. A memory of all your work is a treasure: your ideas, your messages, other people's words. Putting all of it on someone else's machine is a choice to make with open eyes, not because an ad said it's easy.
DON'T BELIEVE EVERY WORD. {{kjv:Proverbs 14:15|The simple believeth every word: but the prudent man looketh well to his going}} Ads tell you what you get, not what they keep. {{kjv:Proverbs 22:3|A prudent man foreseeth the evil, and hideth himself}} Read the terms. Ask the questions.
KEEP WHAT'S ENTRUSTED. Proverbs says a faithful spirit keeps a secret. Your friends' messages aren't yours to hand to anyone. Jesus praised the servant who was faithful with what his master left him.
IT'S ALL HIS. David prayed that everything comes from Yahweh, and we give back what's His.
USE TOOLS WISELY. A cloud tool can be fine for work that's safe to share, with the terms read and a copy saved at home.
THREE QUESTIONS. Before you let any app remember your stuff, ask: where is the memory kept, who can read it, and can I take it with me? If the company won't answer clearly, that's an answer too.
NOT ONLY YOUR STUFF. Your group chats hold your friends' words, not just yours. Hezekiah's treasure wasn't only his; it belonged to his kingdom, and Isaiah said even his sons would be taken away. What you hand over can cost other people too.
KEEP A COPY. The simplest wisdom is old: keep a copy of what matters at home, on something you own. Photos, schoolwork and messages you'd hate to lose all count.
WHY HE ALLOWS IT. Why does Yahweh let carelessness cost us? The Bible says He left Hezekiah {{kjv:2 Chronicles 32:31|to try him, that he might know all that was in his heart}} What we sow we reap. And His correction trains us; it doesn't crush us.
WEIGHED BY THE WORD. The ad is near in caring about control. It's partly far in promising control without explaining it. Hezekiah was far in that one showing, and later he humbled himself. No contempt.
JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}}, and He lost none of those the Father gave Him.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE STANDARD. {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}} Then the harder line: {{kjv:Luke 16:12|if ye have not been faithful in that which is another man’s, who shall give you that which is your own?}} Stewardship starts with knowing whose a thing is and who keeps it.
THE AD. A sponsored newsletter message advertised a cloud A.I. agent that analyzes data, drafts documents, runs projects and ships code, keeps one memory so work picks up where you left off, and runs under your control, with models from several companies. It runs in the cloud, which is the provider's hardware. The ad never defines control: export, access by the provider, and what happens when you leave all go unanswered.
THE ENVOYS. When Babylon's envoys came, Hezekiah showed them his silver, gold, spices, armor and treasuries. Isaiah asked two questions, and the second was {{kjv:2 Kings 20:15|What have they seen in thine house?}} His answer was everything, and the word came back that everything would be carried to Babylon: {{kjv:2 Kings 20:17|nothing shall be left}} Chronicles says his heart was lifted up. That is one king's history, and its wisdom is general: what you show, and to whom, matters.
THE TREASURY. One memory of all your work holds your plans, drafts, numbers and other people's words. Moving all of it onto another's machine is a decision to weigh, not a feature to accept.
LOOK WELL. {{kjv:Proverbs 14:15|The simple believeth every word: but the prudent man looketh well to his going}} {{kjv:Proverbs 22:3|A prudent man foreseeth the evil, and hideth himself}} An ad is the first speaker in its own cause. Read the terms, test the claim, and count the cost before you build.
KEEP IT. Proverbs 11:13 honors the one who conceals a matter. Paul told Timothy to keep what was committed to his trust. Jesus praised the servant faithful over a few things: {{kjv:Matthew 25:21|Well done, thou good and faithful servant}}
HIS. David prayed that all things come of Yahweh. We are stewards, not owners.
USE, DON'T SURRENDER. A cloud tool can serve well for work that is safe to share, with the terms read and a copy kept at home.
THREE QUESTIONS BEFORE YOU SIGN. Where is the memory physically kept? Who besides you can read it, including the provider and anyone who later buys the provider? How do you export it, in a form you can open without them? Vague answers are information.
OTHER PEOPLE'S WORDS. A memory of your work includes your friends', teammates' and clients' words. Isaiah told Hezekiah that his own sons would be taken; a showing rarely costs only the one who shows.
A COPY AT HOME. The old discipline still works: keep what matters on a device you own.
WHY HE ALLOWS IT. Why does Yahweh let a careless showing lead to loss? Second Chronicles says He left Hezekiah {{kjv:2 Chronicles 32:31|to try him, that he might know all that was in his heart}} We reap what we sow, and His correction yields the peaceable fruit of righteousness.
WEIGHED BY THE WORD. The advertiser is near in valuing control, partly far in promising it without defining it. Hezekiah was far in that showing and humbled himself after. No contempt.
JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} who kept all the Father gave Him.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE WORD BEFORE THE WORK. {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}}, and {{kjv:Luke 16:12|if ye have not been faithful in that which is another man’s, who shall give you that which is your own?}} Many of us kept other people's money, papers and confidences for a whole working life, and learned that trust begins with knowing where a thing is kept.
WHAT WAS SENT. A sponsored message in a trade newsletter advertised a cloud A.I. agent: one helper for data, documents, projects and code, one memory so that work resumes where it was left, a choice of models from several companies, and all of it, the advertisement says, under your control. It runs in the cloud, which is to say on the provider's own machines, and the advertisement does not say what control means there.
THE ENVOYS FROM BABYLON. Hezekiah showed the envoys the house of his precious things, the silver and the gold and the spices and all that was found in his treasures. Isaiah asked, {{kjv:2 Kings 20:15|What have they seen in thine house?}}, and when the king answered, all, the word came that all would be carried into Babylon, and {{kjv:2 Kings 20:17|nothing shall be left}}. The Chronicler says his heart was lifted up.
ONE MEMORY, KEPT ELSEWHERE. A memory of all one's work is a treasury of plans, drafts, accounts and the words of others. Many of us remember when the family's important papers stayed in a drawer at home; the question is the same now, only the drawer has moved.
LOOK WELL TO THY GOING. {{kjv:Proverbs 14:15|The simple believeth every word: but the prudent man looketh well to his going}}; {{kjv:Proverbs 22:3|A prudent man foreseeth the evil, and hideth himself}}. An advertisement pleads its own cause; read the terms and count the cost.
WHAT IS COMMITTED. He that is of a faithful spirit concealeth the matter, and Paul charged Timothy to keep that which is committed to his trust. The servant faithful over a few things heard, {{kjv:Matthew 25:21|Well done, thou good and faithful servant}}.
ALL OF THINE. David confessed that all things come of Yahweh, and of His own we give Him.
A FAIR USE. A cloud tool can serve well for what is safe to share, with its terms read and a copy kept at home.
THREE QUESTIONS. Where is it kept, who may read it, and how is it brought home? A clear answer to all three is the beginning of trust, and a vague one is a warning.
WHY HE ALLOWS IT. Many of us have asked why a careless moment can cost so much. Yahweh left Hezekiah {{kjv:2 Chronicles 32:31|to try him, that he might know all that was in his heart}}; whatsoever a man soweth he reaps; and no chastening seems joyous for the present, yet afterward it yields the peaceable fruit of righteousness.
WEIGHED BY THE WORD. The advertiser is near in prizing control and partly far in promising it undefined; Hezekiah was far in that showing and humbled himself after. No contempt.
FOR OUR GRANDCHILDREN. They will be offered one memory for everything. We can teach them to ask where it is kept, who can read it, and how to take it home.
THE CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} who kept all that the Father gave Him.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a sponsored advertisement under the word Lesson: a cloud A.I. agent that keeps one memory of all your work, under your control.
THE WORD FIRST. {{kjv:Luke 16:12|if ye have not been faithful in that which is another man’s, who shall give you that which is your own?}} {{kjv:2 Kings 20:15|What have they seen in thine house?}}
THE BRIGHT LINE. Before you hand one memory of all your work to any machine, ask where it is kept, who can read it, and how you take it home.
PLACEMENT. Sovereign A.I., week 139, because a house that keeps its own records must know where its memory lives.
CLOSE. Jesus, the Lamb of Yahweh, kept all that the Father gave Him.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 139 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One service that remembers your work. Where its memory is kept. One step to keep a copy at home. {{kjv:Proverbs 22:3|A prudent man foreseeth the evil}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Luke 16:12}} {{kjv:2 Kings 20:15}} {{kjv:Proverbs 14:15}} {{kjv:Proverbs 22:3}} {{kjv:Luke 16:10}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on the memory you keep.
First, read 2 Kings 20:12-19. Write down what Hezekiah showed, to whom, and what followed.
Second, read Luke 16:10-12. Write one sentence on what faithful with another man's means for the records you hold.
Third, read Proverbs 14:15 and 22:3. Write down three questions to ask before you trust a service with your work.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the memory. Name one service that remembers your work or your family's records.
Two: the questions. Find out where it is kept, who can read it, and how you take it out.
Three: the copy. Name one step to keep a copy at home.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Read the terms of the service you named.
Take the copy step you named.
At the end of the week, answer three questions to the person who is asking. Where is the memory kept? Who can read it? What did you bring home?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `An advertisement forwarded under one word, answered from the Word. {{kjv:Luke 16:12|that which is another man’s}}`,
    `Faithful in least, faithful in much. {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}}`,
    `The question at the treasury door. {{kjv:2 Kings 20:15|What have they seen in thine house?}}`,
    `What followed the showing. {{kjv:2 Kings 20:17|all that is in thine house}}`,
    `Not every word. {{kjv:Proverbs 14:15|The simple believeth every word}}`,
    `The prudent foresee. {{kjv:Proverbs 22:3|A prudent man foreseeth the evil, and hideth himself}}`,
    `What is committed, kept. {{kjv:1 Timothy 6:20|keep that which is committed to thy trust}}`,
    `Why He allows it. {{kjv:2 Chronicles 32:31|to try him, that he might know all that was in his heart}}`,
    `Weeks 35, 135 and 138 named, not re-taught.`,
    `Jesus confessed as the Lamb of Yahweh, who kept all the Father gave Him.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The recipe box',
      body: `This is an openly made-up story. A grandmother kept her family's recipes on cards in a tin box on the kitchen shelf. Her grandson offered to put them all in an app that would remember every one and share them anywhere. She said yes, on one condition: he would print a copy for the tin. He grumbled a little, but he printed every card and slid the pages into the tin. Two years later the company behind the app was sold, the app shut down, and every recipe in it was gone, along with the notes his aunts had typed in beside them. The family was sad for a week. Then the grandmother took down the tin, and at the next holiday the pies tasted exactly the way they always had. The tin was still on the shelf. Inside its lid she had written a verse: {{kjv:Proverbs 22:3|A prudent man foreseeth the evil, and hideth himself}}`,
      verse: 'Proverbs 22:3',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The open ledger',
      body: `This is an openly made-up story. A bookkeeper for a small clinic moved all the clinic's records into one online system that promised to remember everything and keep it under the clinic's control. He never read who else could see it. A year later the system's owner was bought, the terms changed, and the clinic's patients' names were offered to marketers. The bookkeeper sat with the clinic's owner to tell her. She was quiet a long time, then read him a verse she kept on her desk: {{kjv:Luke 16:12|if ye have not been faithful in that which is another man’s, who shall give you that which is your own?}}`,
      verse: 'Luke 16:12',
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What did Jesus say of him that is faithful in that which is least, in Luke 16:10?',
        options: ['He is faithful also in much', 'He is never trusted', 'He needs no rules'],
        answer: 0,
        explain: 'Little things train big trust. {{kjv:Luke 16:10}}',
      },
      {
        q: 'What question does Luke 16:12 ask?',
        options: ['Who shall give you that which is your own?', 'Why work at all?', 'Who is the richest?'],
        answer: 0,
        explain: 'Faithful with what is entrusted first. {{kjv:Luke 16:12}}',
      },
      {
        q: 'What did Isaiah ask Hezekiah in 2 Kings 20:15?',
        options: ['What have they seen in thine house?', 'How much did it cost?', 'When will they return?'],
        answer: 0,
        explain: 'The question at the treasury door. {{kjv:2 Kings 20:15}}',
      },
      {
        q: 'What did Isaiah say would happen to all in Hezekiah’s house, in 2 Kings 20:17?',
        options: ['It would be carried into Babylon', 'It would double', 'Nothing'],
        answer: 0,
        explain: 'What was shown was taken. {{kjv:2 Kings 20:17}}',
      },
      {
        q: 'What does the simple man do, in Proverbs 14:15?',
        options: ['Believeth every word', 'Reads every term', 'Asks two witnesses'],
        answer: 0,
        explain: 'An ad is the first speaker in its own cause. {{kjv:Proverbs 14:15}}',
      },
      {
        q: 'What does a prudent man do, in Proverbs 22:3?',
        options: ['Foreseeth the evil, and hideth himself', 'Ignores the warning', 'Shows everything'],
        answer: 0,
        explain: 'See it before it comes. {{kjv:Proverbs 22:3}}',
      },
      {
        q: 'Why was Hezekiah left to himself, according to 2 Chronicles 32:31?',
        options: ['To try him, to know all that was in his heart', 'Because he was forgotten', 'For no reason'],
        answer: 0,
        explain: 'Why He allows it. {{kjv:2 Chronicles 32:31}}',
      },
      {
        q: 'What did Paul tell Timothy to keep, in 1 Timothy 6:20?',
        options: ['That which is committed to thy trust', 'Only his own things', 'Nothing'],
        answer: 0,
        explain: 'What is entrusted stays kept. {{kjv:1 Timothy 6:20}}',
      },
      {
        q: 'What did the faithful servant hear, in Matthew 25:21?',
        options: ['Well done, thou good and faithful servant', 'Try harder', 'You are dismissed'],
        answer: 0,
        explain: 'Faithful over a few things. {{kjv:Matthew 25:21}}',
      },
      {
        q: 'Where do all things come from, according to 1 Chronicles 29:14?',
        options: ['Of thee, and of thine own have we given thee', 'From the market', 'From ourselves'],
        answer: 0,
        explain: 'We are stewards. {{kjv:1 Chronicles 29:14}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Luke 16:10-12 and 2 Kings 20:13-17 aloud before you say a word about A.I. Then ask the room: what service remembers the most about your work, and where is that memory kept?
MINUTES 0 TO 10 - FAITHFUL IN ANOTHER MAN'S. Luke 16:10-12. Name weeks 35, 135 and 138.
MINUTES 10 TO 20 - HEZEKIAH AND THE ENVOYS. 2 Kings 20:13-17; 2 Chronicles 32:25, 32:27.
MINUTES 20 TO 30 - ONE MEMORY, HELD WHERE. The advertisement's claims, and the one plain fact: the cloud is the provider's machines.
MINUTES 30 TO 40 - LOOK WELL, AND KEEP IT. Proverbs 14:15; 22:3; 14:8; 4:26; 1 John 4:1; Luke 14:28; Proverbs 11:13; 25:9; 1 Timothy 6:20; Matthew 25:14, 25:21; 1 Chronicles 29:14.
MINUTES 40 TO 50 - WHY HE ALLOWS IT. 2 Chronicles 32:31; 2 Kings 20:19; Galatians 6:7; Proverbs 3:11-12; Hebrews 12:11.
MINUTES 50 TO 60 - WEIGHED, AND THE CLOSE. John 1:29.`,
    talkingPoints: [
      `Faithful in another man's (Luke 16:12).`,
      `What have they seen in thine house (2 Kings 20:15).`,
      `Not every word (Proverbs 14:15).`,
      `The prudent foresee (Proverbs 22:3).`,
      `Keep what is committed (1 Timothy 6:20).`,
      `Left to try him (2 Chronicles 32:31).`,
    ],
    discussionPrompts: [
      `What does under your control need to mean before you trust it?`,
      `What have strangers seen in your house: your files, your messages, your family's records?`,
      `Whose words do you hold that are not yours to hand on?`,
      `What one copy should your household keep at home?`,
    ],
  },
  prayer: `Yahweh, everything we hold comes of You, and the words of others are trusted to us for a time. Make us faithful in what is least and in what is another's. Give us prudence to see before we sign, and keep us from showing our house to strangers out of pride. Teach us to use good tools wisely and to keep at home what we must keep. Thank You for Jesus, the Lamb of Yahweh, who kept all that You gave Him. In Jesus’ Name, Amen.`,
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
    `// sov${WEEK} - ${TITLE} (DR-2196).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    '// Gmail thread 1a29e5f154a23da4, a sponsored advertisement for a cloud A.I. agent with one memory; its claims reported, no product named or promoted.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
