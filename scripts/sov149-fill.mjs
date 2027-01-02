// =============================================================================
// sov149-fill - build Sovereign A.I. week 149 as its own file (DR-2680)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. Darrell sent a short video through the app's Research
// lesson door; app lesson row abbe2ca7-d654-41a5-9659-e81695d7394b. A speaker (no
// pronouns stated: they/them) warns that apps built by prompting an AI get sued
// over screens a screen reader cannot use, copied privacy policies, and delete
// buttons that only hide a profile; the dollar figures are the speaker's.
//
// PLACEMENT. Technology work, so Sovereign A.I., week 149, its own file (DR-1830).
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). The material was run through
// infra/nas-lesson-parity/fixes/verse_retrieval.py before any verse was chosen.
// Beside the intake's (Leviticus 19:14; Deuteronomy 27:18; Proverbs 31:8-9;
// Matthew 5:37; Proverbs 12:22; Proverbs 11:1; Luke 16:10; Luke 12:2-3; Matthew
// 7:12; Proverbs 15:22), it teaches from the retrieved candidates Matthew 22:39 and
// Romans 13:10, and from the Word's own usage Job 29:15; Luke 14:13; Ephesians
// 4:25; 1 John 3:18; Galatians 6:2; Matthew 6:33; John 1:29.
//
// CARE (DR-0076, DR-0100). Every dollar figure is the speaker's. A reference
// article read 2027-01-02 says California's consumer privacy law fines up to 2,500
// dollars per unintentional violation and 7,500 per intentional one, counted by
// violation, with a right to request deletion; the statute's own text refused this
// session. Not legal advice, said once per band. No company, service or product
// is named. This app was itself built with a coding agent; every band says so.
//
// ONE TEACHING, ONE LESSON (DR-0610). Named, not re-taught: week 145. NEW HERE:
// build for the blind neighbor, tell the truth about data, let delete delete.
//
// re-review: 2027-04-02.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 149;
const ADDED = '2027-01-02';
const HELD = [];
const ID = 'sov149-a-stumblingblock-before-the-blind';
const TITLE = 'Nor put a stumblingblock before the blind - a screen a neighbor cannot use, a privacy page that hides, and a delete button that does not delete';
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

const REVIEW = 're-review: 2027-04-02';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED, not proven: the 10,000 to 50,000 dollar settlement range, the 2,500 dollars per download, and the 7,500 dollars per user are the speaker's figures. One reference article read for this lesson says California's consumer privacy law sets fines of up to 2,500 dollars for each unintentional violation and 7,500 dollars for each intentional one, counted by violation rather than by download, and gives consumers a right to ask a business to delete their personal information; the law's own text could not be read here. The European figures are the speaker's. No service, company or product is named. This lesson is not legal advice. This app was itself built with help from a coding agent, so we have tried to keep an even scale. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. The money numbers in the video come from the speaker, and we have not checked them all. This lesson is not advice from a lawyer. This app was built with help from a computer helper too, so we tried to be fair. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. The dollar figures are the speaker's and are not checked here; a reference article says the California law counts fines per violation, not per download. No company is named. This is not legal advice. This app was built with help from a coding agent, so we tried to keep an even scale. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. The settlement range and the per-download and per-user fines are the speaker's figures, not proven by us. A reference article says California's law sets up to 2,500 dollars per unintentional violation and 7,500 per intentional one, counted by violation. No company is named, and this is not legal advice. This app was built with help from a coding agent, so it aims for an even scale. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The speaker's dollar figures are reported, not proven. A reference article says California's privacy law fines up to 2,500 dollars per unintentional violation and 7,500 per intentional one, counted by violation rather than by download; the statute itself could not be read here. No company is named, and this lesson is not legal advice. This app was built with help from a coding agent, and it has tried to keep an even scale. ${REVIEW}.`,
};

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, ask your children how someone who cannot see might use a phone, and read Leviticus 19:14 together. Ask your parents or grandparents whether an app or website ever shut them out because it was hard to use. Read Matthew 5:37 with a friend and talk about what it means for a button to do what it says.`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your children how they could help a friend who cannot see, and read Leviticus 19:14 together. Ask your parents about a time a machine or website was hard to use. Read Matthew 5:37 with a friend and talk about keeping your word.`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your kids what apps they use that a blind person could not, and read Leviticus 19:14 together. Ask your parents how they decide which apps to trust with their information. Read Matthew 7:12 with a friend and talk about building things you would want built for you.`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your children to try using their phone with the screen reader turned on for five minutes, and read Leviticus 19:14 together. Ask your parents or grandparents how they feel when they cannot tell where their information goes. Read Matthew 5:37 with a friend and talk about a delete button that tells the truth.`,
  senior: `TALK ABOUT IT TOGETHER. Parents and grandparents, ask your children and grandchildren whether the apps they build or use would work for someone whose eyes are failing, and read Leviticus 19:14 together. Ask your parents, if they are living, or an older friend what makes a screen hard for them to use. Read Matthew 5:37 with a friend and talk about honesty built into the tools we make.`,
};

const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE ISSUE. Apps built fast with AI often forget blind users, copy a privacy page that tells nothing true, and offer a delete button that deletes nothing. A video warns these invite lawsuits. What does the Word say a builder owes?`,
  `WHAT DOES KING JESUS SAY? Jesus gave the builder's rule: {{kjv:Matthew 7:12}} He asked for a word that means what it says: {{kjv:Matthew 5:37}} And He said nothing hidden stays hidden: {{kjv:Luke 12:2}} {{kjv:Luke 12:3}}`,
  `WHAT WAS REPORTED. A speaker in a short video warns that an app made by vibe coding, building software by telling an AI what you want without reading the code closely, can be sued over three things. First, screens that do not work with a screen reader, a program that reads the screen aloud for someone who cannot see it, or with keyboard navigation, moving through an app with keys instead of a mouse or a touch; the speaker says settlements under the ADA, the Americans with Disabilities Act, a law protecting people with disabilities, run 10,000 to 50,000 dollars. Second, a privacy policy, the page that tells users what an app collects and where it goes, copied from the web that does not say where the data really goes; the speaker says watchdogs can fine 2,500 dollars per download. Third, a delete-account button that only hides the profile on the front end, the part of the app a person sees, while the private data stays in the database, where the app stores its records; the speaker says the GDPR, Europe's data-protection law, and the CCPA, California's consumer privacy law, give users a right to be forgotten, with fines up to 7,500 dollars per user.`,
  `A STUMBLINGBLOCK BEFORE THE BLIND. Yahweh wrote care for the blind into His law: {{kjv:Leviticus 19:14}} {{kjv:Deuteronomy 27:18}} A screen a blind neighbor cannot use is a stumblingblock in a new form. Job could say of himself: {{kjv:Job 29:15}} A builder can be eyes to the blind by labeling every button, letting every control be reached by the keyboard, and testing with a screen reader before release. Jesus told His host to invite {{kjv:Luke 14:13|the poor, the maimed, the lame, the blind}}`,
  `A POLICY THAT TELLS THE TRUTH. {{kjv:Proverbs 12:22}} A privacy policy copied from someone else's app is a statement about your app that may be false. Tell users plainly where their information goes. {{kjv:Ephesians 4:25}}`,
  `A DELETE THAT DELETES. A button marked delete that only hides is a yea that means nay. {{kjv:Proverbs 11:1}} {{kjv:Luke 16:10}} When a user asks to be removed, remove what the law and honesty require, and say truly what remains and why.`,
  `LOVE IS THE LARGER REASON. The speaker's warning is about lawsuits. The Word's reason is larger: {{kjv:Matthew 22:39}} {{kjv:Romans 13:10}} Fear of a fine may make a builder careful; love of a neighbor makes a builder good. {{kjv:1 John 3:18}}`,
  `SPEAK FOR THOSE WHO CANNOT. {{kjv:Proverbs 31:8}} {{kjv:Proverbs 31:9}} Many users cannot complain; they simply cannot use what was built. A builder speaks for them by building for them.`,
  `SEEK COUNSEL. This lesson is not legal advice. {{kjv:Proverbs 15:22}} A builder who collects people's information or serves the public asks a lawyer, reads the law's own words, and does not build on a copied page.`,
  `NAMED, NOT RE-TAUGHT. Taught already: the notice a builder owes, there is nothing covered (week 145). New here: build for the blind neighbor, tell the truth about data, and let a delete button delete.`,
  `WHY HE ALLOWS IT. Why does Yahweh allow builders to shut out the disabled and hide what they do with data? Haste and greed are man's, not His. He sees what is covered (Luke 12:2), and He calls His people to be eyes to the blind: {{kjv:Galatians 6:2}}`,
  `WEIGHED BY THE WORD. The speaker is near His Ways in caring for disabled users and in insisting that delete must mean delete (Leviticus 19:14; Matthew 5:37), and in telling builders to get a real policy from a real attorney (Proverbs 15:22). The speaker's dollar figures stay theirs; the per-download framing does not match the California law as the reference article gives it, which counts by violation. Fear of lawsuits is the smaller reason; love of neighbor is the larger (Matthew 22:39).`,
  `THE CLOSE. {{kjv:Matthew 6:33}} Jesus, the Lamb of Yahweh, {{kjv:John 1:29}} opened the eyes of the blind and hid nothing.`,
];

const CHILD = `${TITLE}.
THE ISSUE. Some people make apps fast with a computer helper. Sometimes a blind person cannot use the app. Sometimes a delete button does not really delete. What does the Bible say a builder should do?
WHAT DOES KING JESUS SAY? Jesus said {{kjv:Matthew 7:12|all things whatsoever ye would that men should do to you, do ye even so to them}} That means treat others the way you want to be treated. He also said {{kjv:Matthew 5:37|let your communication be, Yea, yea; Nay, nay}} That means say what you mean.
WHAT HAPPENED. A person made a video for people who build apps. They said three things can get an app builder in trouble. One, a blind person cannot use the app. Two, the app does not tell the truth about where your information goes. Three, a delete button hides your things but does not really delete them.
HELP THE BLIND. The Bible says {{kjv:Leviticus 19:14|nor put a stumblingblock before the blind}} A stumblingblock is something that makes a person trip. Some blind people use a screen reader, which is a program that reads the screen out loud. An app should work with it.
A HELPER NAMED JOB. A man in the Bible named Job said {{kjv:Job 29:15|I was eyes to the blind}} That means he helped people who could not see.
TELL THE TRUTH. The Bible says {{kjv:Proverbs 12:22|they that deal truly are his delight}} Deal truly means be honest. An app should tell people the truth.
HONEST BUTTONS. A button that says delete should really delete. The Bible says {{kjv:Proverbs 11:1|a just weight is his delight}} A just weight means an honest measure. An honest button does what it says.
LOVE YOUR NEIGHBOR. The Bible says {{kjv:Matthew 22:39|Thou shalt love thy neighbour as thyself}} The people who use an app are our neighbors.
ASK WISE HELPERS. The Bible says {{kjv:Proverbs 15:22|in the multitude of counsellors they are established}} Counsellors are wise helpers. Builders should ask for help.
WHY DOES YAHWEH LET PEOPLE FORGET OTHERS? Some people are in a hurry and forget people who are different. That is their mistake, not Yahweh's. He wants us to help carry each other's loads.
WEIGHED BY THE WORD. The person in the video cared about blind people and honest buttons. That is close to the Bible (Leviticus 19:14). Being afraid of getting in trouble is one reason, but loving people is the bigger reason (Matthew 22:39).
JESUS. Jesus, the Lamb of Yahweh {{kjv:John 1:29}}, healed the blind and always told the truth.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
THE ISSUE. Apps built fast with AI often skip blind users, copy a privacy page, and fake the delete button. A video says that can get a builder sued. What does the Bible say a builder owes?
WHAT DOES KING JESUS SAY? {{kjv:Matthew 7:12}} Jesus also said {{kjv:Matthew 5:37|let your communication be, Yea, yea; Nay, nay}} And {{kjv:Luke 12:2|For there is nothing covered, that shall not be revealed}}
WHAT THE VIDEO SAYS. A speaker talks about vibe coding. That means making an app by telling an AI what you want. You do not check the code closely. The speaker names three dangers. First, a blind person may not be able to use the app. Blind people use a screen reader, a program that reads the screen out loud. Some people use keyboard navigation, moving with keys instead of a mouse. Second, the privacy policy may be copied. A privacy policy is the page that says what the app collects and where it goes. Third, the delete button may only hide your profile on the front end, the part you see. Your data stays in the database, where the app stores records. The speaker names some laws. The ADA is the Americans with Disabilities Act. The GDPR is Europe's privacy law. The CCPA is California's privacy law. The dollar amounts are the speaker's.
DO NOT TRIP THE BLIND. {{kjv:Leviticus 19:14|nor put a stumblingblock before the blind}} A stumblingblock makes someone fall. A screen a blind person cannot use is one. Try closing your eyes and using your favorite app with only your ears; that is what some of your neighbors face every day. {{kjv:Job 29:15|I was eyes to the blind, and feet was I to the lame}}
TELL THE TRUTH. {{kjv:Proverbs 12:22|Lying lips are abomination to the LORD: but they that deal truly are his delight}} A copied policy can be a lie about your own app. If you would not sign it, do not post it.
DELETE MEANS DELETE. {{kjv:Proverbs 11:1|a just weight is his delight}} A button that says delete and only hides is not honest. {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}}
THE BIGGER REASON. The video is about avoiding lawsuits. The Bible's reason is love: {{kjv:Matthew 22:39|Thou shalt love thy neighbour as thyself}} {{kjv:1 John 3:18|let us not love in word, neither in tongue; but in deed and in truth}}
GET HELP. This lesson is not legal advice. {{kjv:Proverbs 15:22|in the multitude of counsellors they are established}} Ask a real lawyer and read the actual law.
OTHER WEEKS. Week 145 already covered the notice a builder owes.
WHY HE ALLOWS IT. Why does Yahweh let builders leave people out? Rushing and greed are human choices. He sees what is hidden, and He asks us to {{kjv:Galatians 6:2|Bear ye one another’s burdens}}
WEIGHED BY THE WORD. The speaker is close to the Bible in caring for disabled users and honest deletion (Leviticus 19:14; Matthew 5:37) and in saying get a real attorney (Proverbs 15:22). The per-download fine does not match the California law as a reference article describes it. Love of neighbor is the bigger reason.
JESUS. Jesus, the Lamb of Yahweh {{kjv:John 1:29}}, opened blind eyes and hid nothing.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE ISSUE. AI-built apps often leave out blind users, paste in a privacy page, and fake the delete button. A video warns those invite lawsuits. How does the Word weigh what a builder owes?
WHAT DOES KING JESUS SAY? {{kjv:Matthew 7:12}} {{kjv:Matthew 5:37}} {{kjv:Luke 12:3|Therefore whatsoever ye have spoken in darkness shall be heard in the light}}
WHAT WAS REPORTED. A speaker warns vibe coders about three risks. Vibe coders are people who build apps by telling an AI what they want. They often do not read the code. Risk one: the app has no screen reader support. A screen reader is software that reads the screen aloud for blind users. The app may also lack keyboard navigation, which means getting around with keys instead of a mouse. The speaker says ADA cases, under the Americans with Disabilities Act, settle for 10,000 to 50,000 dollars. Risk two: a copied privacy policy. That is the page that says what is collected and where it goes. If it does not match the app, the speaker says it can cost 2,500 dollars per download. Risk three: a fake delete button. It hides the profile on the front end, the part you see. But the data stays in the database, where the app keeps its records. The speaker cites the GDPR, Europe's privacy law, and the CCPA, California's privacy law, and says 7,500 dollars per user.
A STUMBLINGBLOCK. {{kjv:Leviticus 19:14|nor put a stumblingblock before the blind}} {{kjv:Deuteronomy 27:18|Cursed be he that maketh the blind to wander out of the way}} A screen a blind person cannot use is a modern stumblingblock. Label buttons, support the keyboard, test with a screen reader.
A TRUE POLICY. {{kjv:Proverbs 12:22|they that deal truly are his delight}} {{kjv:Ephesians 4:25|speak every man truth with his neighbour}}
AN HONEST DELETE. {{kjv:Proverbs 11:1|a just weight is his delight}} A delete that hides is a yes that means no. If a user leaves, their private details should leave too. If the law says to keep something, say so.
THE LARGER REASON. Lawsuits are the smaller motive. {{kjv:Matthew 22:39|Thou shalt love thy neighbour as thyself}} {{kjv:Romans 13:10|Love worketh no ill to his neighbour}}
SPEAK FOR THEM. {{kjv:Proverbs 31:8|Open thy mouth for the dumb}} Many users never complain; they just leave.
COUNSEL. This is not legal advice. {{kjv:Proverbs 15:22|in the multitude of counsellors they are established}}
EARLIER WEEKS. Week 145 covers the notice a builder owes.
WHY HE ALLOWS IT. Why does Yahweh allow builders to shut people out? Haste and greed are human; He sees what is covered (Luke 12:2) and calls us to bear one another's burdens (Galatians 6:2).
WEIGHED BY THE WORD. The speaker is near His Ways in caring for disabled users and demanding honest deletion (Leviticus 19:14; Matthew 5:37), and in sending builders to a real attorney (Proverbs 15:22). The per-download framing does not match the California law as the reference article reads. Love of neighbor outweighs fear of a fine.
JESUS. Jesus, the Lamb of Yahweh, {{kjv:John 1:29}} opened the eyes of the blind and hid nothing.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE ISSUE. Apps made quickly with AI often forget blind users, copy a privacy page that tells nothing true, and offer a delete button that deletes nothing. A video warns these invite lawsuits. What does the Word say a builder owes?
WHAT DOES KING JESUS SAY? {{kjv:Matthew 7:12}} {{kjv:Matthew 5:37}} {{kjv:Luke 12:2}}
WHAT THE VIDEO DESCRIBES. The speaker is talking to people who make apps by vibe coding, which means describing to an AI what you want and accepting the code it hands back without studying it. Three mistakes, the speaker says, bring lawsuits. The first is a screen a blind person cannot use: it does not speak to a screen reader, the tool that reads each word and button aloud, and it cannot be worked by keyboard navigation, pressing keys to move from one part to the next, as many with shaky hands must do. For that the speaker names the ADA, the Americans with Disabilities Act, our national law for people with disabilities, and settlements of 10,000 to 50,000 dollars. The second is a privacy policy, the notice that is supposed to say what an app gathers about you and who receives it, lifted from some other company and not true here; the speaker claims a fine of 2,500 dollars for every download. The third is a delete button that clears your name from the front end, the screen you look at, while every detail you gave stays behind in the database, the app's filing cabinet. There the speaker names the GDPR, the privacy law of Europe, and the CCPA, California's consumer privacy law, and fines as high as 7,500 dollars for each user.
A STUMBLINGBLOCK BEFORE THE BLIND. {{kjv:Leviticus 19:14}} {{kjv:Deuteronomy 27:18}} Many of us now hold phones at arm's length or turn the text up large. A screen that shuts out the failing eye is a stumblingblock in a new form. {{kjv:Job 29:15}}
A POLICY THAT TELLS THE TRUTH. {{kjv:Proverbs 12:22}} Borrowing another company's notice is like signing a letter someone else wrote about your own house. {{kjv:Ephesians 4:25}}
A DELETE THAT DELETES. {{kjv:Proverbs 11:1}} {{kjv:Luke 16:10}} We were raised to believe a shredded paper was gone. A button marked delete should be just as honest.
LOVE IS THE LARGER REASON. {{kjv:Matthew 22:39}} {{kjv:1 John 3:18}} The video speaks of courts and fines. The Word speaks of neighbors, and a builder who loves them needs no court to be careful.
SPEAK FOR THOSE WHO CANNOT. {{kjv:Proverbs 31:8}} {{kjv:Proverbs 31:9}}
SEEK COUNSEL. This lesson is not legal advice. {{kjv:Proverbs 15:22}}
EARLIER WEEKS. Week 145 taught the notice a builder owes.
WHY HE ALLOWS IT. Why does Yahweh allow builders to shut out the disabled and hide what they do with what we tell them? Haste and greed are man's, not His. He sees what is covered, and He calls His people to {{kjv:Galatians 6:2|Bear ye one another’s burdens}}
WEIGHED BY THE WORD. The speaker is near His Ways in caring for disabled users and honest deletion (Leviticus 19:14; Matthew 5:37) and in telling builders to get a real policy from a real attorney (Proverbs 15:22). The per-download framing does not match California's law as the reference article gives it. Love of neighbor is the larger reason (Matthew 22:39).
THE CLOSE. {{kjv:Matthew 6:33}} Jesus, the Lamb of Yahweh, {{kjv:John 1:29}} opened the eyes of the blind and hid nothing.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent a short video warning that apps built fast with AI shut out blind users, copy privacy pages and fake the delete button, through the app's lesson door.
THE WORD FIRST. {{kjv:Leviticus 19:14}} {{kjv:Matthew 5:37}}
THE BRIGHT LINE. Build for the blind neighbor, tell users truly where their information goes, and let a delete button delete; not for fear of a fine, but for love of the neighbor.
PLACEMENT. Sovereign A.I., week 149, because whoever builds with AI answers for what it builds.
CLOSE. Jesus, the Lamb of Yahweh, who opened the eyes of the blind and hid nothing.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 149 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines by hand. One app or page you use or build that a blind neighbor could not. One place your information goes that you were never told. One button you will test to see if it does what it says.`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Leviticus 19:14}} {{kjv:Matthew 5:37}} {{kjv:Proverbs 12:22}} {{kjv:Matthew 7:12}} {{kjv:Proverbs 15:22}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on something you build or use.
First, read Leviticus 19:14 and Job 29:15. Write down one screen a blind neighbor could not use.
Second, read Proverbs 12:22. Write down what your app, or an app you use, says about where information goes, and whether it is true.
Third, read Matthew 5:37. Write down one button that should do what it says, and whether it does.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the test. Turn on a screen reader and try one screen.
Two: the policy. Read one privacy page slowly and compare it to what the app does.
Three: the button. Test one delete button, or ask the company what it really removes.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Run the screen reader test.
Read the policy.
Test the button.
At the end of the week, answer three questions to the person who is asking. What could a blind neighbor not do? What did the policy leave out? What did the button really do?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `A video sent through the lesson door, answered from the Word. {{kjv:Leviticus 19:14|nor put a stumblingblock before the blind}}`,
    `Eyes to the blind. {{kjv:Job 29:15|I was eyes to the blind}}`,
    `Yea means yea. {{kjv:Matthew 5:37|let your communication be, Yea, yea; Nay, nay}}`,
    `Deal truly. {{kjv:Proverbs 12:22|they that deal truly are his delight}}`,
    `Do unto others. {{kjv:Matthew 7:12|do ye even so to them}}`,
    `Seek counsel. {{kjv:Proverbs 15:22|in the multitude of counsellors they are established}}`,
    `Love your neighbor. {{kjv:Matthew 22:39|Thou shalt love thy neighbour as thyself}}`,
    `Nothing covered. {{kjv:Luke 12:2|there is nothing covered, that shall not be revealed}}`,
    `Week 145 named, not re-taught.`,
    `Jesus confessed as the Lamb of Yahweh, who opened blind eyes and hid nothing.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The ramp by the bakery door',
      body: `This is an openly made-up story. A baker opened a new shop with three steep steps at the door, and for a month business was fine. Then she noticed a woman in a wheelchair who came every Saturday and waited on the sidewalk while her grandson went in to buy the bread. One Saturday the baker came out with a tray and asked what the grandmother would choose if she could see the case herself. The woman laughed and said she had never once picked her own loaf. That week the baker built a ramp and lowered one shelf. The next Saturday the grandmother rolled in, looked over every loaf, and chose the rye. Before long, parents with strollers and men with canes were coming too, and the baker's line doubled. Here is the point. What you build for the neighbor you forgot ends up serving everyone, so build so that no one has to wait outside. This week, find one thing you use or make that someone could not reach, and fix it if you can. {{kjv:Job 29:15}}`,
      verse: 'Job 29:15',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The ledger that was never burned',
      body: `This is an openly made-up story, told the way a grandmother in a village of Ghana might tell it. A moneylender kept a book of every family's debts. When a widow paid off her husband's debt, he showed her the page torn out and thrown in the fire, and she went home free. But he had torn out a blank page; the real one he kept. Years later, when the widow's son asked for a loan, the moneylender opened the book and showed the old debt, and said the boy's family was not to be trusted. The widow came with the whole village and asked for the page. When the book was opened before everyone, the truth was plain, and no one in the village would borrow from him again. Here is the point. What you say you have removed must truly be removed, because nothing covered stays covered, so let your delete mean delete and your word mean what it says. This week, keep one promise exactly as you said it. {{kjv:Luke 12:2}}`,
      verse: 'Luke 12:2',
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What does Leviticus 19:14 forbid putting before the blind?',
        options: ['A stumblingblock', 'A gift', 'A friend'],
        answer: 0,
        explain: 'A screen a blind neighbor cannot use is a stumblingblock. {{kjv:Leviticus 19:14}}',
      },
      {
        q: 'What did Job say he was to the blind?',
        options: ['Eyes', 'A stranger', 'A judge'],
        answer: 0,
        explain: 'A builder can be eyes to the blind. {{kjv:Job 29:15}}',
      },
      {
        q: 'How did Jesus want our word to be?',
        options: ['Yea, yea; nay, nay', 'Long and clever', 'Hidden'],
        answer: 0,
        explain: 'A delete button should mean what it says. {{kjv:Matthew 5:37}}',
      },
      {
        q: 'Who are Yahweh’s delight, according to Proverbs 12:22?',
        options: ['They that deal truly', 'They that copy others', 'They that hide'],
        answer: 0,
        explain: 'A privacy page must be true. {{kjv:Proverbs 12:22}}',
      },
      {
        q: 'What is Jesus’ rule for how we treat others?',
        options: ['Do to them as you would have them do to you', 'Look out for yourself', 'Do only what the law requires'],
        answer: 0,
        explain: 'Build what you would want built for you. {{kjv:Matthew 7:12}}',
      },
      {
        q: 'What does Proverbs 11:1 call Yahweh’s delight?',
        options: ['A just weight', 'A false balance', 'A quick profit'],
        answer: 0,
        explain: 'An honest button is a just weight. {{kjv:Proverbs 11:1}}',
      },
      {
        q: 'What did Jesus say about what is covered?',
        options: ['It shall be revealed', 'It stays hidden forever', 'It does not matter'],
        answer: 0,
        explain: 'Hidden data and hidden deeds come to light. {{kjv:Luke 12:2}}',
      },
      {
        q: 'What is the larger reason to build well, beyond fear of a lawsuit?',
        options: ['Love of neighbor', 'More downloads', 'Looking good'],
        answer: 0,
        explain: 'Love your neighbor as yourself. {{kjv:Matthew 22:39}}',
      },
      {
        q: 'Where are purposes established, according to Proverbs 15:22?',
        options: ['In the multitude of counsellors', 'In working alone', 'In copying others'],
        answer: 0,
        explain: 'Ask a real lawyer and wise helpers. {{kjv:Proverbs 15:22}}',
      },
      {
        q: 'What should we seek first, according to Matthew 6:33?',
        options: ['His kingdom and His righteousness', 'The fastest launch', 'More users'],
        answer: 0,
        explain: 'Everything else follows. {{kjv:Matthew 6:33}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Leviticus 19:14 aloud before you say a word about apps. Then ask the room: who might not be able to use what we build?
MINUTES 0 TO 10 - THE ISSUE AND WHAT KING JESUS SAYS. Matthew 7:12; Matthew 5:37; Luke 12:2-3. Name week 145.
MINUTES 10 TO 20 - WHAT WAS REPORTED. Keep every dollar figure the speaker's; name no company. Define vibe coding, screen reader, keyboard navigation, ADA, privacy policy, front end, database, GDPR and CCPA.
MINUTES 20 TO 30 - A STUMBLINGBLOCK BEFORE THE BLIND. Leviticus 19:14; Deuteronomy 27:18; Job 29:15; Luke 14:13.
MINUTES 30 TO 40 - A TRUE POLICY AND AN HONEST DELETE. Proverbs 12:22; Ephesians 4:25; Proverbs 11:1; Luke 16:10.
MINUTES 40 TO 50 - LOVE AND COUNSEL. Matthew 22:39; Romans 13:10; 1 John 3:18; Proverbs 31:8-9; Proverbs 15:22.
MINUTES 50 TO 60 - WHY HE ALLOWS IT, WEIGHED, AND THE CLOSE. Galatians 6:2; Matthew 6:33; John 1:29.`,
    talkingPoints: [
      `Put no stumblingblock before the blind (Leviticus 19:14).`,
      `Be eyes to the blind (Job 29:15).`,
      `Deal truly about data (Proverbs 12:22).`,
      `Let a delete mean delete (Matthew 5:37).`,
      `Love is the larger reason (Matthew 22:39).`,
      `Seek counsel; this is not legal advice (Proverbs 15:22).`,
    ],
    discussionPrompts: [
      `Who might not be able to use something you build or use every day?`,
      `Where does your information go, and were you ever told truly?`,
      `What would it cost to make a delete button honest, and why is it worth it?`,
      `How does love of neighbor change the way a builder works?`,
    ],
  },
  prayer: `Yahweh, You see the blind and the forgotten. Make us builders who put no stumblingblock before anyone, who tell the truth about what we keep, and whose yes means yes. Give us counsel when we do not know, and love that goes beyond fear. In Jesus’ Name, Amen.`,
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
    `// sov${WEEK} - ${TITLE} (DR-2680).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    '// App lesson row abbe2ca7-d654-41a5-9659-e81695d7394b, a short video on three things that get an AI-built app sued; every dollar figure reported, no company, service or product named.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
