// =============================================================================
// sov145-fill - build Sovereign A.I. week 145 as its own file (DR-2507)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. Darrell sent a video through the app's Research lesson
// door with a pasted summary of news reports above it; app lesson row
// 728e8c72-8655-4ab6-8987-17504b838530. The speaker, who calls themself the Tech
// Bard (no pronouns stated: they/them), reports a hidden device check found inside
// an AI company's desktop app by a developer whose paid account was banned; an
// engineer at the company confirmed it was a test against account farms and
// resellers and said it was turned off; the privacy policy did not name it.
//
// PLACEMENT. Technology work, so Sovereign A.I., week 145, its own file (DR-1830).
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). The material and the intake note were
// run through infra/nas-lesson-parity/fixes/verse_retrieval.py before any verse
// was chosen. Of its candidates the lesson teaches Luke 6:31, Luke 16:12, Romans
// 13:10, Romans 13:12, 1 Timothy 5:20, Mark 12:31 and 1 John 4:1, beside the
// intake's (Luke 8:17; Luke 12:2-3; 2 Corinthians 4:2; Romans 12:17; 2 Corinthians
// 8:21; John 3:20-21; Ephesians 5:11; Matthew 7:12; Luke 16:10; 1 Thessalonians
// 5:21; Proverbs 22:3). The rest come from the Word's own usage: Ephesians 5:13;
// Proverbs 20:23, 14:15, 27:23, 4:23, 28:13, 18:17, 24:28, 31:9; Leviticus 19:11;
// Luke 3:14; Exodus 23:1; Hebrews 4:13; Micah 6:8; Matthew 5:16; John 1:29.
//
// CARE (DR-0076, DR-0100). Every claim about the check, the bans, the engineer's
// words, the field counts and the build versions is reported (the speaker and the
// outlets the summary names), not verified here; the sources differ on some
// figures. Following the class rule, no company, app, product or payment company
// is named in a reader place; the engineers are named by role. The lesson says
// plainly that it, like the speaker's show, is made with help from that company's
// AI, and holds an even weight (Proverbs 20:23). It never teaches how to evade a
// fraud check.
//
// ONE TEACHING, ONE LESSON (DR-0610). Named, not re-taught: week 143 (least
// access), week 139 (whose machine holds your memory), week 121 (a builder fences
// its own tool) and the class opener (Why We Build Local). NEW HERE: a just check
// done in the light against the same check done in hiding.
//
// re-review: 2027-03-28.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 145;
const ADDED = '2026-12-28';
const HELD = [];
const ID = 'sov145-there-is-nothing-covered';
const TITLE = 'There is nothing covered, that shall not be revealed - a hidden check in an AI app, a just reason, and the notice a builder owes';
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

const REVIEW = 're-review: 2027-03-28';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED, not verified here: what the check asked, the field counts, the bans, the engineers' words and the build numbers, which differ between sources; all from the speaker and the outlets in the pasted summary. No company, app or product is named, per this class's rule; engineers are named by role. This lesson, like the speaker's show, was made with help from that company's AI, so we have held an even scale. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. This story comes from a video and from news reports. We have not checked every part of it. This lesson was made with help from that same company's computer helper, so we tried hard to be fair. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. The details come from the video and news reports and are not checked here, and the reports don't all agree on the numbers. We don't name the company or app. This lesson was made with help from that company's AI, so we tried to be fair both ways. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Everything about the check, the bans and the engineers' words is reported by the speaker and the news, not verified here, and the sources differ on some numbers. No company or app is named. This lesson was built with help from that same company's AI, so it aims for an even scale. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The account of the check, the bans and the engineers' words is reported, by the speaker and the outlets in the pasted summary, and not verified here; the sources differ on some figures. The company and app are not named, and this lesson, built with help from that company's AI, has tried to keep an even scale. ${REVIEW}.`,
};

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, ask your children which apps on the family's devices they think are watching, and read Luke 12:2 together. Ask your parents or grandparents how they decided which businesses to trust before there were apps. Read 2 Corinthians 8:21 with a friend, and talk about what it means to be honest where people can see.`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your children what it feels like when someone does something secret, and read Luke 12:2 together. Ask your parents how they choose which apps the family uses. Read 1 Thessalonians 5:21 with a friend and talk about testing things before you trust them.`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your kids which of their apps they think collects the most about them, and read Luke 12:2 together. Ask your parents how they decide whether to trust a company. Read 2 Corinthians 8:21 with a friend and talk about being honest where people can see.`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your children whether they have ever read an app's privacy page, and read Luke 12:2 together. Ask your parents or grandparents how trust in a business was earned when they were young. Read John 3:21 with a friend and talk about what it means to come to the light.`,
  senior: `TALK ABOUT IT TOGETHER. Parents and grandparents, ask your children and grandchildren which apps they trust and why, and read Luke 12:2 together. Ask your parents, if they are living, or an older friend how a shopkeeper earned trust in their day. Read 2 Corinthians 8:21 with a friend and talk about honest dealing in the open.`,
};

const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE ISSUE. A desktop AI app was reported to carry a hidden check on the computers it ran on, meant to catch fraud and told to no one. If a tool watches for a just reason, does it still owe people a plain word?`,
  `WHAT DOES KING JESUS SAY? Jesus said nothing stays hidden: {{kjv:Luke 12:2}} {{kjv:Luke 12:3}} And He gave the rule for how we treat the people we serve: {{kjv:Matthew 7:12}}`,
  `WHAT WAS REPORTED. A speaker who calls themself the Tech Bard, and who says an AI helps make their show, reports this. A banned developer took the company's desktop app apart, to reverse-engineer it, meaning to see how it works inside, and found an encrypted file, scrambled so only a key could read it. The company's server could unlock it and ask about the computer: graphics card, antivirus, disk encryption, username, and whether it was a virtual machine, a pretend computer inside another. For five seconds it could count, not record, key presses and clicks in the app's window. An engineer at the company confirmed in public it was a test to catch account farms, one person running accounts in bulk, and resellers, who sell that access; said it did not read chats; and said it was off. The privacy policy, the page that says what is collected, never named keyboard, mouse or antivirus checks. How many accounts, how long, and what happens to the answers were not said.`,
  `A JUST REASON. The speaker grants that fraud checks are normal, and that another payment company does one with a public page. Stopping those who deal falsely is just: {{kjv:Leviticus 19:11}} A business may know its own flock: {{kjv:Proverbs 27:23}}`,
  `THE FAULT WAS THE HIDING. The speaker's verdict: the fault was the silence, not the check. The Word agrees: {{kjv:2 Corinthians 4:2}} {{kjv:Romans 12:17}} {{kjv:2 Corinthians 8:21}} {{kjv:John 3:20}} {{kjv:John 3:21}} What the light shows can be mended: {{kjv:Ephesians 5:13}} {{kjv:Romans 13:12}}`,
  `WHAT A BUILDER OWES. A builder owes its users what it would want on its own machine: {{kjv:Luke 6:31}} {{kjv:Mark 12:31}} {{kjv:Romans 13:10}} The same scale for the builder and the user: {{kjv:Proverbs 20:23}} And faithfulness with what is not your own: {{kjv:Luke 16:10}} {{kjv:Luke 16:12}} One public page would have done it.`,
  `THE WRONGLY BANNED. Another engineer wrote that some legitimate accounts were caught by mistake and should appeal. The Word guards the accused: {{kjv:Luke 3:14|neither accuse any falsely}} {{kjv:Proverbs 24:28}} {{kjv:Exodus 23:1}} And it hears both sides: {{kjv:Proverbs 18:17}}`,
  `HOW A FAMILY WEIGHS A TOOL IT CANNOT SEE INSIDE. We cannot take an app apart, but we can test: {{kjv:1 Thessalonians 5:21}} {{kjv:1 John 4:1|believe not every spirit, but try the spirits}} {{kjv:Proverbs 14:15}} {{kjv:Proverbs 22:3}} Read the privacy policy and the changelog, the list of changes in each version; ask what the tool collects; prefer tools that tell you. Never install a plugin that promises to fool a fraud check: the speaker warns against it, and it would be dealing falsely. {{kjv:Proverbs 4:23}}`,
  `NAMED, NOT RE-TAUGHT. Taught already: least access (week 143), whose machine holds your memory (week 139), a builder fencing its tool (week 121), and why we build local. New here: a just check in the light against the same check in hiding.`,
  `WHY HE ALLOWS IT. Why does Yahweh allow people to be watched without being told, and some to be shut out by mistake? He sees all of it: {{kjv:Hebrews 4:13}} The hiding is man's choice, and He promises it will not stay hidden: {{kjv:Luke 8:17}} He asks His people to plead for the one wronged: {{kjv:Proverbs 31:9}} And He asks every builder the same thing: {{kjv:Micah 6:8}}`,
  `WEIGHED BY THE WORD. The speaker is near His Ways in granting the just reason, in counting carefully what is known (136 fields in an offline test with filler values, 26 named checks in one live exchange, the rest unreadable), in disclosing AI help, and in warning against evasion plugins (Romans 12:17). The company, by what it is reported to have done: its aim was just (Leviticus 19:11); the undisclosed check is far from honest things in the sight of men (2 Corinthians 8:21). The engineer who confirmed it in public and turned it off did what the Word honors: {{kjv:Proverbs 28:13}} The developer brought it to light (Ephesians 5:13), and, as the speaker says, their own project sells an evasion plugin, so they are not neutral. Each is weighed without contempt. {{kjv:Ephesians 5:11}}`,
  `THE CLOSE. Jesus, the Lamb of Yahweh, {{kjv:John 1:29}} works in the open, and asks His people to do the same: {{kjv:Matthew 5:16}}`,
];

const CHILD = `${TITLE}.
THE ISSUE. A computer program checked some things about people's computers without telling them clearly. Is that okay, even for a good reason?
WHAT DOES KING JESUS SAY? Jesus said "there is nothing covered, that shall not be revealed" (Luke 12:2) That means secrets come out. He also said {{kjv:Matthew 7:12|whatsoever ye would that men should do to you, do ye even so to them}} Treat people the way you want to be treated.
WHAT HAPPENED. A company makes a computer helper that people talk to. Inside the program, someone found a hidden check. It asked questions about each person's computer. The company said it was looking for cheaters. Cheaters were making lots of pretend accounts to sell. The company said the check did not read what people typed to the helper. Then it turned the check off.
A GOOD REASON. Catching cheaters is good. The Bible says {{kjv:Leviticus 19:11|Ye shall not steal, neither deal falsely}} Deal falsely means cheat.
BUT TELL PEOPLE. The problem was that people were not told. The Bible says {{kjv:2 Corinthians 8:21|Providing for honest things, not only in the sight of the Lord, but also in the sight of men}} That means be honest where people can see you.
COME TO THE LIGHT. Jesus said {{kjv:John 3:21|he that doeth truth cometh to the light}} When we do good things, we do not need to hide them.
SOME PEOPLE GOT IN TROUBLE BY MISTAKE. Some people who did nothing wrong lost their accounts. That is not fair. The Bible says do not blame people who did nothing wrong. If that happens, you can ask for help.
TEST THINGS. The Bible says {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}} Prove means test. Before you trust an app, ask a grown-up to check what it does.
DO NOT CHEAT BACK. Some people try to trick the checks. That is cheating too. We stay honest.
ASK QUESTIONS. It is good to ask what an app does. Grown-ups can read the page where a company tells what it collects. If a company tells you plainly, that is a good sign.
WHY DOES YAHWEH LET PEOPLE KEEP SECRETS? People choose to hide things, not Yahweh. He sees everything. And He promises that hidden things will come out.
WEIGHED BY THE WORD. The person in the video was fair. They said catching cheaters is good, but people should be told. The company had a good reason, but it should have told people. The worker at the company was right to tell the truth and stop the check.
AT HOME. Ask a grown-up to show you one app on the family's phone and what it says it does.
JESUS. Jesus, the Lamb of Yahweh {{kjv:John 1:29}}, never hides. He said {{kjv:Matthew 5:16|Let your light so shine before men}}
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
THE ISSUE. A popular AI app was reported to have a hidden check on people's computers. The reason was good: catching fraud. But nobody was told. Does a good reason make hiding okay?
WHAT DOES KING JESUS SAY? Jesus said "there is nothing covered, that shall not be revealed; neither hid, that shall not be known" (Luke 12:2) And "whatsoever ye would that men should do to you, do ye even so to them" (Matthew 7:12)
WHAT WAS REPORTED. A video host who calls themself the Tech Bard says a developer got banned from the app and then took it apart to see how it worked. Inside was a locked, encrypted file, meaning scrambled so only someone with a key can read it. The company's server could unlock it and ask about your computer: your graphics card, your antivirus, your username, and whether it was a virtual machine, which is a pretend computer running inside a real one. For five seconds it could count your key presses and clicks, but not record which keys. An engineer at the company said it was a test to catch account farms, people who make tons of accounts to resell. The engineer said it didn't read chats and had been turned off. The company's privacy policy, the page that tells you what they collect, never mentioned keyboard or mouse checks.
THE GOOD REASON. Stopping fraud is right. "Ye shall not steal, neither deal falsely" (Leviticus 19:11) The host even pointed out that other companies check for fraud too, but they say so on a public page. Paul wrote {{kjv:Romans 12:17|Provide things honest in the sight of all men}}
THE PROBLEM. The host's point: the check wasn't the problem; hiding it was. Paul wrote "Providing for honest things, not only in the sight of the Lord, but also in the sight of men" (2 Corinthians 8:21) Jesus said "he that doeth truth cometh to the light" (John 3:21)
MISTAKES. Another engineer said some real accounts got banned by mistake. The Bible tells us not to accuse people falsely. If it happens to you, appeal, which means ask them to look again.
CHECK YOUR APPS. "Prove all things; hold fast that which is good" (1 Thessalonians 5:21) Read what an app says it collects. Ask a parent. Prefer apps that tell you plainly.
DON'T CHEAT THE CHECKS. The host warned against add-ons that promise to fool fraud checks. They want deep access to your computer, and using them is dealing falsely.
OTHER WEEKS. Earlier weeks already covered giving each tool only the access it needs and keeping your own data local. This week is about doing the right thing in the open.
WHY HE ALLOWS IT. Why does Yahweh let people be watched without being told, or banned by mistake? People choose to hide; He sees everything, and He promises hidden things come out. He also asks us to speak up for people treated unfairly.
WEIGHED BY THE WORD. The host is near His Ways: fair about the good reason, careful about what is known and unknown, honest that AI helps make the show, and warning against cheating tools. The company had a just aim but was far from His Ways in hiding the check. The engineer was right to confirm it and turn it off.
JESUS. Jesus, the Lamb of Yahweh {{kjv:John 1:29}}, did everything in the open.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE ISSUE. An AI company's desktop app was reported to contain a hidden device check, built to catch fraud and disclosed to no one. When the reason is just, is the silence still wrong?
WHAT DOES KING JESUS SAY? "For there is nothing covered, that shall not be revealed; neither hid, that shall not be known" (Luke 12:2) "Therefore all things whatsoever ye would that men should do to you, do ye even so to them" (Matthew 7:12)
WHAT WAS REPORTED. A host who calls themself the Tech Bard, and who says AI helps make the show, reports that a developer whose paid account was banned reverse-engineered the app, meaning took it apart to see how it works. Inside was an encrypted file, scrambled so only the company's key could open it. The server could send that key plus a list of checks: graphics card, antivirus, disk encryption, username, and whether the computer was a virtual machine, a simulated computer running inside another. For five seconds it could count, not log, key presses and clicks in the app's window. An engineer at the company confirmed publicly it was a test to catch account farms, people running accounts in bulk, and resellers who sell that access. The engineer said it didn't read chats and had been turned off. The privacy policy, the page listing what's collected, covered device type and fraud, but not keyboard, mouse or antivirus checks. How many accounts, how long, and what happens to the data weren't disclosed.
A JUST AIM. "Ye shall not steal, neither deal falsely" (Leviticus 19:11) Fighting fraud is legitimate, and the host notes other companies do it with a public page.
THE REAL FAULT. The host's verdict: the fault was hiding it. "Providing for honest things, not only in the sight of the Lord, but also in the sight of men" (2 Corinthians 8:21) "he that doeth truth cometh to the light" (John 3:21) Paul "renounced the hidden things of dishonesty" (2 Corinthians 4:2) And {{kjv:Ephesians 5:13|all things that are reproved are made manifest by the light}}
WHAT A BUILDER OWES. If you build something that runs on other people's devices, treat them as you'd want to be treated. "Divers weights are an abomination unto the LORD" (Proverbs 20:23) One standard for you and your users.
FALSE ACCUSATIONS. Another engineer said some legitimate accounts were banned by mistake and urged appeals. John the Baptist told soldiers "neither accuse any falsely" (Luke 3:14)
TESTING TOOLS. "Prove all things; hold fast that which is good" (1 Thessalonians 5:21) "The simple believeth every word" (Proverbs 14:15) Read privacy policies and changelogs, which list what changed in each update. Prefer tools that disclose. Never use add-ons that claim to beat fraud checks; the host warns against them too.
EARLIER WEEKS. Least access, owning your data and building local were taught earlier. This week: doing the right thing in the light.
WHY HE ALLOWS IT. Why does Yahweh allow people to be watched without notice or banned by mistake? The hiding is human; He sees all of it and promises nothing hidden stays hidden. He asks us to defend the wronged.
WEIGHED BY THE WORD. The host is near His Ways: fair to the company's reason, careful with numbers, honest about AI help, against evasion. The company's aim was just; its silence was far from honest dealing in the open. The engineer who confirmed it and shut it off did right. The developer exposed it but sells an evasion tool, so isn't neutral.
JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} and He worked in the open.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE ISSUE. An AI company's desktop app was reported to carry a hidden check on the computers it ran on, meant to catch fraud and told to no one. If a tool watches for a just reason, does it still owe people a plain word?
WHAT DOES KING JESUS SAY? "For there is nothing covered, that shall not be revealed; neither hid, that shall not be known" (Luke 12:2) "Therefore all things whatsoever ye would that men should do to you, do ye even so to them: for this is the law and the prophets" (Matthew 7:12)
WHAT WAS REPORTED. A video host who calls themself the Tech Bard, and who says openly that an AI helps make the show, reports that a developer whose paid account was banned took the app apart to see how it worked. Inside was an encrypted file, scrambled so only the company's key could read it. Once a person signed in, the company's server could send that key with a list of questions about the computer: the graphics card, the antivirus, whether the disk was encrypted, the username, and whether it was a virtual machine, a pretend computer running inside another. For five seconds it could count, though not record, key presses and mouse clicks in the app's window. An engineer at the company confirmed in public that it was a test to catch account farms and resellers, people who open accounts in bulk and sell the access, said it did not read chats, and said it had been turned off. The privacy policy, the page that says what is collected, never named keyboard, mouse or antivirus checks.
A JUST AIM. "Ye shall not steal, neither deal falsely, neither lie one to another" (Leviticus 19:11) Many of us remember shopkeepers who watched for counterfeit bills; the watching was right.
THE FAULT WAS THE SILENCE. The host's verdict is ours too. "Providing for honest things, not only in the sight of the Lord, but also in the sight of men" (2 Corinthians 8:21) "But he that doeth truth cometh to the light" (John 3:21) A sign in the window would have answered every question.
THE WRONGLY SHUT OUT. Another engineer wrote that some legitimate accounts were caught by mistake. The Word says "Be not a witness against thy neighbour without cause" (Proverbs 24:28) Anyone wrongly shut out should appeal.
WEIGHING A TOOL WE CANNOT OPEN. Few of us can take an app apart, but we can still "Prove all things; hold fast that which is good" (1 Thessalonians 5:21) Read the privacy page and the changelog, the list of changes in each version; ask a grandchild to help; prefer tools that say plainly what they collect; and never install a plugin that promises to fool such checks.
EARLIER WEEKS. Least access, keeping your own records and building local were taught in earlier weeks; this week is about honest dealing in the light.
WHY HE ALLOWS IT. Why does Yahweh allow people to be watched without being told, and some to be shut out by mistake? The hiding is man's; He sees all things, and nothing hidden stays hidden. He asks us to plead the cause of the one wronged.
WEIGHED BY THE WORD. The host is near His Ways in fairness to the company's reason, care with what is known, honesty about AI help, and the warning against evasion tools. The company's aim was just, and its silence far from honest dealing in the open. The engineer who confirmed it and turned it off did right: {{kjv:Proverbs 28:13|whoso confesseth and forsaketh them shall have mercy}} The developer brought it to light but sells an evasion tool, so is not neutral.
THE CLOSE. Jesus, the Lamb of Yahweh, {{kjv:John 1:29}} invites us to walk in the light.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent a video about a hidden check in an AI app, with a summary of news reports, through the app's lesson door.
THE WORD FIRST. {{kjv:Luke 12:2}} {{kjv:2 Corinthians 8:21}}
THE BRIGHT LINE. A just check is no fault; a hidden one is. A builder owes the people its tool runs on a plain word, and a family may ask for one.
PLACEMENT. Sovereign A.I., week 145, because a household weighs the tools that run on its machines.
CLOSE. Jesus, the Lamb of Yahweh, who works in the light.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 145 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines by hand. One app on your family's devices whose privacy page you will read this week. One question you will ask about what it collects. One way you will be honest in the open in your own work. {{kjv:John 3:21|he that doeth truth cometh to the light}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Luke 12:2}} {{kjv:2 Corinthians 8:21}} {{kjv:John 3:21}} {{kjv:Matthew 7:12}} {{kjv:1 Thessalonians 5:21}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on the devices in your house.
First, read Luke 12:2-3. Write down one app you use whose inner workings you cannot see.
Second, read 2 Corinthians 8:21 and John 3:21. Write down what that app's privacy page says it collects.
Third, read 1 Thessalonians 5:21. Write down one question you would ask its maker.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the reading. Name the privacy page and changelog you will read.
Two: the question. Name what you will ask, and where.
Three: the light. Name one thing in your own work you will make plain to the people it affects.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Read the page and the changelog.
Ask the question.
Make the one thing plain.
At the end of the week, answer three questions to the person who is asking. What did you learn? What did you ask? What did you bring into the light?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `A video sent through the lesson door, answered from the Word. {{kjv:Luke 12:2|there is nothing covered, that shall not be revealed}}`,
    `Honest in the sight of men. {{kjv:2 Corinthians 8:21|Providing for honest things}}`,
    `He that doeth truth cometh to the light. {{kjv:John 3:21|he that doeth truth cometh to the light}}`,
    `The rule for every builder. {{kjv:Matthew 7:12|do ye even so to them}}`,
    `Test before you trust. {{kjv:1 Thessalonians 5:21|Prove all things}}`,
    `A just aim. {{kjv:Leviticus 19:11|neither deal falsely}}`,
    `One scale for builder and user. {{kjv:Proverbs 20:23|Divers weights are an abomination}}`,
    `Accuse none falsely. {{kjv:Luke 3:14|neither accuse any falsely}}`,
    `Weeks 143, 139 and 121 named, not re-taught.`,
    `Jesus confessed as the Lamb of Yahweh, who works in the light.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The camera in the bakery',
      body: `This is an openly made-up story. Mr. Okoro ran a bakery, and someone kept stealing from the register at night. He put up a small camera behind the counter. A week later a customer noticed it and felt uneasy, wondering what else was being watched. Mr. Okoro thought about it, then printed a sign for the door: For everyone's safety, this shop has a camera on the register only. The next week three customers thanked him, and one told him about a broken lock on the back door that turned out to be how the thief got in. Here is the point. A just watch kept in the open earns trust, while the same watch kept hidden spends it. This week, make one rule in your home or work plain to the people it affects. {{kjv:Romans 12:17}}`,
      verse: 'Romans 12:17',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The village scale in the square',
      body: `This is an openly made-up story, told the way an elder in a market town of the Andes might tell it. In the old days each trader kept his own scale under the table, and the farmers never knew whether they were cheated. One year the town council set a single iron scale in the middle of the square, where anyone could watch the weighing and anyone could test it with the council's stone weights. Some traders grumbled that it slowed them down. But trade grew, because farmers came from three valleys to sell where they could see the scale. Here is the point. A measure everyone can see protects the honest seller as much as the buyer. This week, choose one tool or service that tells you plainly how it works, and thank Yahweh for honest measures. {{kjv:Proverbs 16:11}}`,
      verse: 'Proverbs 16:11',
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What did Jesus say about things that are covered, in Luke 12:2?',
        options: ['They shall be revealed', 'They stay hidden forever', 'They do not matter'],
        answer: 0,
        explain: 'Nothing stays hidden. {{kjv:Luke 12:2}}',
      },
      {
        q: 'What shall happen to what was spoken in closets, in Luke 12:3?',
        options: ['It shall be proclaimed upon the housetops', 'It shall be forgotten', 'It shall be erased'],
        answer: 0,
        explain: 'What is said in secret comes out. {{kjv:Luke 12:3}}',
      },
      {
        q: 'In whose sight does 2 Corinthians 8:21 ask us to provide honest things?',
        options: ['The Lord’s and men’s', 'Only our own', 'No one’s'],
        answer: 0,
        explain: 'Honest where people can see. {{kjv:2 Corinthians 8:21}}',
      },
      {
        q: 'Who comes to the light, according to John 3:21?',
        options: ['He that doeth truth', 'He that hides', 'No one'],
        answer: 0,
        explain: 'Truth does not need to hide. {{kjv:John 3:21}}',
      },
      {
        q: 'What did Paul renounce, in 2 Corinthians 4:2?',
        options: ['The hidden things of dishonesty', 'All work', 'His friends'],
        answer: 0,
        explain: 'Honest work is done in the open. {{kjv:2 Corinthians 4:2}}',
      },
      {
        q: 'What is the rule of Matthew 7:12 for a builder?',
        options: ['Do to others as you would want done to you', 'Collect whatever you can', 'Tell no one anything'],
        answer: 0,
        explain: 'Would you want the check on your own machine untold? {{kjv:Matthew 7:12}}',
      },
      {
        q: 'What does Leviticus 19:11 forbid?',
        options: ['Stealing and dealing falsely', 'Checking for fraud', 'Asking questions'],
        answer: 0,
        explain: 'Stopping fraud is a just aim. {{kjv:Leviticus 19:11}}',
      },
      {
        q: 'What did John tell the soldiers in Luke 3:14?',
        options: ['Neither accuse any falsely', 'Accuse whoever you like', 'Say nothing'],
        answer: 0,
        explain: 'The wrongly banned are owed a fair hearing. {{kjv:Luke 3:14}}',
      },
      {
        q: 'What does 1 Thessalonians 5:21 tell us to do?',
        options: ['Prove all things; hold fast that which is good', 'Trust every app', 'Avoid all tools'],
        answer: 0,
        explain: 'Test a tool before you trust it. {{kjv:1 Thessalonians 5:21}}',
      },
      {
        q: 'What happens to the one who confesses and forsakes, in Proverbs 28:13?',
        options: ['He shall have mercy', 'He shall be punished forever', 'Nothing'],
        answer: 0,
        explain: 'Confessing and stopping is honored. {{kjv:Proverbs 28:13}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Luke 12:2-3 aloud before you say a word about apps. Then ask the room: which tools in your home can you not see inside?
MINUTES 0 TO 10 - THE ISSUE AND WHAT KING JESUS SAYS. Luke 12:2-3; Matthew 7:12. Name weeks 143, 139 and 121.
MINUTES 10 TO 20 - WHAT WAS REPORTED, TIERED. Keep every detail as reported; name no company, app or product.
MINUTES 20 TO 30 - A JUST AIM AND THE FAULT OF HIDING. Leviticus 19:11; 2 Corinthians 4:2; Romans 12:17; 2 Corinthians 8:21; John 3:20-21.
MINUTES 30 TO 40 - WHAT A BUILDER OWES AND THE WRONGLY BANNED. Luke 6:31; Proverbs 20:23; Luke 16:10; Luke 3:14; Proverbs 24:28.
MINUTES 40 TO 50 - HOW A FAMILY WEIGHS A TOOL. 1 Thessalonians 5:21; Proverbs 14:15; 22:3. Never teach evasion.
MINUTES 50 TO 60 - WHY HE ALLOWS IT, WEIGHED, AND THE CLOSE. Hebrews 4:13; Luke 8:17; Proverbs 28:13; John 1:29; Matthew 5:16.`,
    talkingPoints: [
      `Nothing covered stays covered (Luke 12:2).`,
      `A just aim (Leviticus 19:11); the fault was hiding it (2 Corinthians 8:21).`,
      `Come to the light (John 3:21).`,
      `Do as you would be done by (Matthew 7:12).`,
      `Test before you trust (1 Thessalonians 5:21); never teach evasion.`,
      `The Lamb who works in the light (John 1:29).`,
    ],
    discussionPrompts: [
      `What would you want a company to tell you before it checks your computer?`,
      `Why is a just check still wrong when it is hidden?`,
      `What is one thing in your own work you could make plainer to the people it affects?`,
      `How can we help an older relative read an app's privacy page this week?`,
    ],
  },
  prayer: `Yahweh, nothing is hidden from Your sight. Teach us to do our work in the light, honest before You and before people. Give us wisdom to test the tools that run in our homes, courage to ask plain questions, and grace toward those who confess and turn. Guard the wrongly accused and keep us from dealing falsely. In Jesus’ Name, Amen.`,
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
    `// sov${WEEK} - ${TITLE} (DR-2507).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    '// App lesson row 728e8c72-8655-4ab6-8987-17504b838530, a video and a pasted news summary on a hidden device check in an AI app; every detail reported, no company, app or product named.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
