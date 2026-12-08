// =============================================================================
// sov117-fill - build Sovereign A.I. week 117 and splice it into the catalog
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:Judges 16:17}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded a short marketing email for a
// paid A.I. governance certification course into the lesson lane with ONE
// WORD above it: Lesson. Gmail thread `1a256eb9352adbf8`. Built 2026-12-08.
// Its links, images, recipient greeting and social footers were removed before
// it reached this lane. It is an advertisement: the lesson teaches the
// PRINCIPLE it names and never names, links, recommends or warns against the
// product or the company that sells it.
//
// THE NUMBER. Weeks 110 to 116 are each held on origin (reserve/sov110..
// sov116), most with an open pull request. This week reserved reserve/sov117
// with an empty lease and records 110..116 in HELD_IN_FLIGHT
// (sovereign-ai-class.test.js), the convention that gate documents.
//
// ONE TEACHING, ONE LESSON (DR-0610). lesson-already-built.mjs --thread found
// nothing; --subject matched terms only. Governance and oversight of A.I. are
// already taught, and are NAMED in the lesson, not re-taught: week 6 (which
// mind fits which work, local or vendor), week 19 (the servant under
// authority and the guardrails), week 40 (the leaders use it more than the
// led), week 46 (the helper that asks to see everything, Hezekiah's
// treasury), week 55 (the desk above the desk) and week 56 (oversight is a
// charge). What none of them teaches, and this week does, is narrow and
// personal: the three things ONE worker decides BEFORE one prompt is sent -
// which tool is approved, what is left out, and when a person steps in.
//
// WORD FIRST (DR-0127 / DR-0282). Judges 16:17 (he told her all his heart)
// and Genesis 42:23 (they knew not that Joseph understood them, for he spake
// by an interpreter) frame the hour before a word about any tool; no earlier
// week of this course quotes Judges 16 or Genesis 42:23. Psalms 141:3 (the
// watch set before the mouth) and Proverbs 29:11 carry the decision made
// beforehand; Leviticus 10:1 the fire not commanded; Proverbs 11:13 what was
// entrusted; Exodus 18:22 the line drawn before the cases come; Psalms 139:4
// the bright line; John 2:24-25 the One who knew all men.
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). ESTABLISHED, stated plainly:
// words put into an online tool leave the sender's hands and are kept and
// handled under the terms of whoever runs it; to translate, summarize or edit
// a text, the tool must be given the whole text; a key or a private record
// once sent cannot be called back by the one who sent it. REPORTED, the
// advertiser's own claims (a forwarded advertisement, trust but verify): that
// A.I. is already used at work for quick translations, summaries and final
// edits, and that people still lack clear guidance on what they may share and
// where. MEASURED in this repository on 2026-12-08 at origin/main d44a82a:
// scripts/secret-scan-guard.mjs runs in CI (ci.yml) over every tracked text
// file on every push, born of a 2026-11-05 review that found one real
// credential committed in a workflow; it read 8,406 files clean this day. The
// lesson lane teaches a personal forward generically (DR-1790 records it).
// DR-0062 keeps the app vendor-LLM-independent. STILL OPEN: we found no single
// written list naming which outside A.I. tools may receive which kind of
// information, and no check can stop a person pasting by hand.
// re-review: 2027-01-20.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');
const CATALOG = join(ROOT, 'app', 'src', 'lib', 'sovereign-ai-class.js');

// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov117: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov117: reference does not resolve in the corpus -> "${r}"`);
  return t;
}

const TOKEN = /\{\{kjv:([^}|]+?)\}\}/g;
const readerRefs = [];
const seenReader = new Set();

function fill(text, isReaderPlace = false) {
  return String(text).replace(TOKEN, (_, ref) => {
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

const WEEK = 117;
const ID = 'sov117-set-a-watch-before-my-mouth';
const TITLE = 'Set a watch before my mouth - which tool, what you leave out, and when a person steps in, decided before you hit send';

// -----------------------------------------------------------------------------
// The sentences every reader place must carry, so a reader who reads ONE band
// still gets the tiers, the house finding and the date (DR-0795).
// -----------------------------------------------------------------------------
const REVIEW = 're-review: 2027-01-20';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. ESTABLISHED, and stated plainly: words put into an online tool leave your hands and are kept and handled under the terms of whoever runs it; to translate, summarize or polish a text, the tool must be given the whole text; and a key or a private record, once sent, cannot be called back by the one who sent it. REPORTED, the advertiser's own claims and carried here as its own account, from a forwarded advertisement we read as a lead and teach as its claim, not as our measure: that A.I. is already part of everyday work for quick translations, summaries and final edits, and that people still lack clear guidance on what they may share and where. MEASURED in our own files: a check reads more than eight thousand files on every push and turns the build red when a key appears, built after one real sign-in code was found written into the house's own files; and the lane that built this lesson teaches a personal forward without names, places or dates. STILL OPEN: we found no single written list of which outside A.I. tools may be given which kind of information, and no check can stop a person pasting by hand. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. Some things are sure. When you type words into a helper on the internet, the words leave your hands. The people who run the helper keep them. You cannot take them back. An ad told us that many workers use these helpers now. That is the ad's own report. It is the ad's word, not our measure. We looked at our own app too. A guard reads all our files each time we save new work. If it finds a secret key, it stops the work. One part is still open. We do not yet have one list that says which helpers may get which words. We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Sure: what you type into an online helper leaves your hands, the company that runs it keeps it by its own rules, and you cannot pull it back. Reported by the ad, as its own account, and taught as its claim, not as our measure: that people already use A.I. at work for quick translations, summaries and final edits, and that they still need clear rules about what to share. Measured in our own files: a guard reads more than eight thousand files every time new work is pushed, and a secret key turns the build red. It was built after one real sign-in code was found in our files. Still open: we have no single list of which outside helpers may get which kind of words. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Established: text you send to an online tool leaves your control, the company keeps it under its own terms, and a pasted key or private record cannot be unsent. Reported by the ad, as its own account, a source we read as a lead, taught as its claim, not as our measure: A.I. is already used at work for translations, summaries and final edits, and workers still lack clear rules. Measured in our repo: a scan reads more than eight thousand files on every push and fails the build on a key, built after one real sign-in code was found committed. Still open: no single written list of which outside tools may get which kind of data, and nothing stops a hand from pasting. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. That words entered into an online tool pass out of the sender's keeping and are held under the terms of whoever operates it, that a translation, summary or edit requires the whole text to be supplied, and that a key or private record once sent cannot be recalled, are established. That such tools are already a routine part of working life for these three tasks, and that workers still lack clear guidance, are the advertiser's own claims, a forwarded source read here as a lead and taught as its claim, not as our measure. What this lesson says of the house is traced to its files: a scan examines more than eight thousand files on every push and fails the build when a key appears, a safeguard built after one genuine sign-in code was found committed; and the lane that prepared this lesson teaches a personal forward without names, places or dates. It remains open that no single written list sets out which outside tools may receive which kind of information, and that no check can prevent a person from pasting by hand. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - what is something a friend told you that is not yours to pass on - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, Psalms 141:3. Children, ask your mother, your father or a grandparent about a time they kept something private that others wanted to know, and what it cost or saved; hear the whole of it before you reply, then retell their story back to them in their own words. Then ask a friend this: what would we leave out before we send. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - what is a secret a friend told you that you should keep - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, Psalms 141:3. Children, ask your mom or your dad or your grandma or your grandpa about a time they kept a promise to keep something quiet. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: what words should stay at home. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - what would you never type into a chat with a stranger - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, Proverbs 11:13. Children, ask your mom, your dad or a grandparent about a time someone shared something about them that was not theirs to share, and how it felt; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: which helper do we trust with our words, and why. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if you used an A.I. tool for homework, what did you paste into it, and whose words were they - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, Genesis 42:23. Children, ask your mom, your dad or a grandparent what their work allows them to share and what it does not, and who decided; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: what do we decide before we send. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - when you ask a machine to translate or tidy something, what goes in with it that you did not mean to send - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Proverbs 29:11. Children, ask your parents or your grandparents about a confidence they were trusted with at work or at church, and how they kept it; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: who checks the work before it leaves our hands. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson. The Word opens it, and no word about any tool stands above
// that frame.
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a short advertisement for a paid course on governing A.I., with ONE WORD typed above it: Lesson. Its subject line asked a good question: you know how to prompt; do you know what to leave out? We teach the principle it names, not the product. Its name, its company, its links, its greeting and its footers were left out before this lesson was written, which is the lesson itself at work.`,
  `THE WORD FIRST, IN THE VALLEY OF SOREK. Delilah asked Samson three times where his strength lay, and three times he gave her something else. Then she pressed him day after day, until he was worn out, and he gave her everything: {{kjv:Judges 16:17}} He told her all his heart. Now watch what the listener did with it: {{kjv:Judges 16:18}} What he said in one room was carried to another, and the people who received it came with money in their hand. Samson's mistake was not that he spoke. It was that he gave all of it to a listener whose masters he did not know, because the asking had worn him down.`,
  `THE WORD FIRST, IN EGYPT. Years before, Joseph's brothers stood before a governor they did not recognize. They talked freely among themselves about the brother they had sold, in their own tongue, as if the man between them only passed words along: {{kjv:Genesis 42:23}} They knew not that Joseph understood them. The one in the middle of the translation heard every word. In that room it turned to mercy, for Joseph wept. But the brothers did not know that when they spoke, and neither do we when we hand our words to a go-between.`,
  `THE WATCH IS SET BEFORE. David prayed: {{kjv:Psalms 141:3}} A watch is posted before anyone comes to the gate, not after. A door is shut before the wind, not once the room is cold. And Solomon says the same of the wise: {{kjv:Proverbs 29:11}} He keeps it in. Those pictures carry this whole lesson. What we give, to whom, and who checks it, are decided before we send, not in the moment we are pressed.`,
  `WHAT THE ADVERTISEMENT SAID. As the advertiser tells it, people already use A.I. for a quick translation, a summary of a document, or a final edit of a report, and they still need clear guidance on what they can share and where. It says good governance starts before you hit send, and names three things to know: which tools are approved, what information can be shared, and when a human needs to step in. Those three are this whole lesson. Its course and its promises we do not teach, and we neither recommend nor warn against them.`,
  `THE QUICK TASK HIDES THE WHOLE TEXT. A quick task feels small, so we do not guard it. But to translate a letter, the tool must be given the whole letter. To summarize a file, it must read the whole file. To polish a report, the whole report goes in. What comes out is short. What went in was all of it. That is the interpreter again: the go-between hears every word. And once the words leave your hands, you do not hold them anymore. Where they are kept, who may read them, and whether they are used to train the tool are set by the terms of whoever runs it, not by you. {{kjv:Proverbs 13:3}}`,
  `THE FIRST DECISION: WHICH TOOL. {{kjv:Leviticus 10:1}} Nadab and Abihu were priests on duty, with real censers, doing a holy work. What was wrong was the fire: one He commanded them not. At work, an approved tool is one that those who have charge of the work have chosen, after reading its terms and learning where the words go. A tool you found yourself, however clever, is a fire nobody commanded for that work. If you do not know whether a tool is approved, that is your answer for today: ask before you paste.`,
  `THE SECOND DECISION: WHAT YOU LEAVE OUT. Leave out what is not yours to give: other people's names, their health, their money, their accounts and addresses, and anything told to you in trust. {{kjv:Proverbs 11:13}} Leave out keys and passwords, always. Leave out what has not yet been made public. Then give the least the task needs. Write the customer instead of a name, a range instead of an exact sum, a city instead of a street. The sentence about the meeting can be translated without the name of the person who was sick. Samson could have told her something true about the harvest. He did not have to give her all his heart.`,
  `THE THIRD DECISION: WHEN A PERSON STEPS IN. {{kjv:Exodus 18:22}} Jethro drew the line before the cases came: the great matters to Moses, the small ones to the judges. Draw yours before the prompt. A machine translation of a medical, legal or money letter is read by a person who knows both languages before anyone acts on it. A summary someone will decide on is checked against the source. A final edit that goes out under your name is read by you, all of it, before it goes. Week fifty-five of this course teaches the desk above the desk, and week one hundred eleven teaches the great matters brought up when agents join a team; this week takes only the line one worker draws ahead of time.`,
  `DECIDED BEFORE, NOT IN THE MOMENT. The moment of the deadline is the worst time to decide, because that is when the asking wears us down, as it wore down Samson. {{kjv:Ecclesiastes 5:2}} So write the three answers once for the tasks you do most. For a translation: this tool, these things left out, this person reads it. For a summary: this tool, the names replaced, the source checked. For a final edit: this tool, nothing private in it, I read it whole. Then the moment only follows what was already decided.`,
  `WHAT IS NEW HERE. One teaching, one lesson. Week six of this course teaches which mind fits which work, local or vendor. Week nineteen teaches the servant under authority and its guardrails. Week forty teaches that the leaders use it more than the led. Week forty-six teaches the helper that asks to see everything. Week fifty-six teaches that oversight is a charge, not a ceremony. Week one hundred eleven teaches what an agent needs to join a team, and that the great matters come to the one with authority. This week is narrower and more personal: the three things one worker decides before one prompt is sent.`,
  `OUR OWN HOUSE, MEASURED, NOT PAINTED. This house keeps the watch in two places, and we name a gap in a third. First, the lane that built this lesson. The email behind it came with its links, its greeting and its footers removed before the builder saw it, and the lane's rule is that a personal forward is taught without names, places or dates. Second, the house's own code. In November a review found one real sign-in code written into the house's own files. Now a check reads more than eight thousand files on every push and turns the build red the moment a key appears, so the watch no longer depends on anyone remembering. The gap: we found no single written list of which outside A.I. tools may be given which kind of information, and no check can stop a person pasting by hand. That watch is still a person's. We name it, and we will look again.`,
  `THE BRIGHT LINE. {{kjv:Psalms 139:4}} We keep a watch over our words for our neighbor's sake, not to hide anything from Yahweh. Nothing is hidden from Him. And no rule makes a tool trustworthy. A list of approved tools helps; a check helps; but the watch over what goes in is kept by a person, every time. We choose the tool with Wisdom, weigh what the task needs with Understanding, know what is ours to share with Knowledge, and guard the names we were trusted with in Love.`,
  `IT IS HIS HAND. Samson gave all his heart to a listener who sold it. Jesus saw every heart and was never deceived: {{kjv:John 2:24}} {{kjv:John 2:25}} He is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands for ever, {{kjv:Hebrews 1:8}} the One by whom all things consist. {{kjv:Colossians 1:17}} The One who knows all our words is also the One we can tell everything to.`,
  `FOUR THINGS FOR THE HOUSE. One: use the approved tool, and ask before you paste into any other. Two: leave out what is not yours to give, and every key. Three: give the least the task needs. Four: decide before you send when a person steps in, and who that person is.`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
WHO SENT THIS. Darrell sent us an ad. He wrote one word on top. The word was Lesson. The ad asked a good question. You know how to ask a computer helper for things. But do you know what to leave out? We left out the ad's name and its links. That is part of the lesson too.
THE WORD FIRST. Samson was very strong. A woman named Delilah kept asking him why. Three times he did not tell her. She asked him every day. He got so tired. Then he told her everything. {{kjv:Judges 16:17}} He told her all his heart. Now see what she did. {{kjv:Judges 16:18}} She called the men who wanted to hurt him. They came with money. What Samson said did not stay in the room. It went to people who paid for it.
Here is another story. Joseph's brothers came to Egypt. Joseph was a ruler there. They did not know him. A helper spoke for them in two languages. So they talked about their secrets right in front of Joseph. {{kjv:Genesis 42:23}} They did not know that Joseph heard every word. The one in the middle heard it all.
David asked Yahweh to guard his mouth. {{kjv:Psalms 141:3}} A guard stands at the gate before anyone comes. Not after. And a wise man keeps some words in. {{kjv:Proverbs 29:11}}
So keep these stories in your mind. Choose who you tell. Choose what you tell. And choose before you speak.
WHAT THE AD SAID. The ad said grown-ups use computer helpers at work. They use them to change words into another language. That is a translation. They use them to make a long paper short. That is a summary. They use them to fix the last spelling. The ad said three things matter before you send. Which helpers are allowed? What words may you share? When should a real person check? Those three things are our whole lesson.
THE WHOLE LETTER GOES IN. Here is a surprise. A small job can carry a big secret. To change a letter into another language, the helper must read the whole letter. To make a paper short, it must read the whole paper. Only a little comes out. But all of it went in. Just like the helper in Egypt, the helper hears every word. And once you send it, you cannot take it back. {{kjv:Proverbs 13:3}}
THE FIRST CHOICE. WHICH HELPER. Two priests named Nadab and Abihu brought fire to Yahweh. But it was the wrong fire. {{kjv:Leviticus 10:1}} He did not tell them to use it. At school or at work, the grown-ups in charge pick the approved helpers. They know where the words go. If you do not know if a helper is approved, stop. Ask before you paste.
THE SECOND CHOICE. WHAT TO LEAVE OUT. Leave out things that are not yours to tell. Leave out other people's names. Leave out where people live. Leave out if someone is sick. Leave out secrets a friend told you. {{kjv:Proverbs 11:13}} Never type a password. Use small words in their place. Say my friend, not her name. Samson could have talked about the weather. He did not have to tell all his heart.
THE THIRD CHOICE. WHEN A PERSON STEPS IN. Moses had helpers. The small jobs went to them. The big jobs came to Moses. {{kjv:Exodus 18:22}} They chose that before the jobs came. So choose before you send. If the words are about a doctor or money, a real person checks them. If someone will do what the words say, a real person checks them. If it has your name on it, you read all of it first.
CHOOSE BEFORE THE RUSH. When we are in a hurry, it is hard to choose well. Samson was tired when he told. {{kjv:Ecclesiastes 5:2}} So pick your answers early. This helper. These things left out. This person checks. Then when the rush comes, you already know.
A STORY ABOUT A NOTE. A girl wanted to change a thank you note into Spanish. She typed it into a helper. But first she read it. It had her aunt's sick news in it. She took that part out. Then her dad, who speaks Spanish, read it before she sent it. He fixed one word. That is all three choices.
OUR OWN HOUSE. We looked at our own app. When this ad came to us, someone took out the links and names first. In our app, a guard reads all our files each time we save new work. One time a real secret code got into our files by mistake. Now the guard stops the work if a secret key shows up. But we do not have one list yet of which helpers may get which words. A person still has to keep that watch. We said so.
NOTHING IS HIDDEN FROM HIM. {{kjv:Psalms 139:4}} We do not keep quiet to hide from Yahweh. Nothing is hidden from Him. We keep quiet to keep our friends safe. And no rule makes a helper safe by itself. The watch is kept by a person.
JESUS KNOWS EVERY HEART. Samson told a person who sold his secret. Jesus knew every heart. {{kjv:John 2:24}} {{kjv:John 2:25}} Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} {{kjv:John 3:16}} His throne lasts forever. {{kjv:Hebrews 1:8}} He holds everything together. {{kjv:Colossians 1:17}} You can tell Him everything.
FOUR THINGS TO DO. Use the approved helper. Leave out what is not yours. Give only what is needed. Let a person check, and choose that before you send.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
WHO SENT THIS. Darrell forwarded an ad for a paid course on using A.I. safely at work, with one word on top: Lesson. The ad's subject line asked a sharp question. You know how to prompt. Do you know what to leave out? We are not selling or judging the course, so its name and links were removed before we wrote a word. That removal is the lesson in action.
THE WORD FIRST. Delilah kept asking Samson the secret of his strength. He dodged three times. She kept pushing every day until he was worn out. Then: {{kjv:Judges 16:17}} He gave her the whole thing. Watch where it went next: {{kjv:Judges 16:18}} His words left the room and reached the people who wanted to hurt him, and they came with cash. Speaking was not his mistake. Handing everything to a listener whose bosses he did not know was the mistake.
Now jump to Egypt. Joseph's brothers stood before a powerful ruler they did not recognize. They spoke in their own language about their guilt, thinking the man in the middle was only passing words along: {{kjv:Genesis 42:23}} Joseph understood every word. That day it led to mercy. But the brothers did not know that while they talked.
And David prayed: {{kjv:Psalms 141:3}} A guard goes on duty before trouble shows up. Solomon adds: {{kjv:Proverbs 29:11}} The wise person holds some things back.
THE AD'S THREE QUESTIONS. As the ad tells it, people already use A.I. for quick translations, summaries of documents and final edits of reports, and they still need clear guidance about what to share and where. It says good habits start before you hit send: which tools are approved, what information can be shared, and when a human should step in. Those three questions are this lesson.
SMALL JOB, WHOLE TEXT. A quick job feels harmless. But to translate a message, the tool needs the entire message. To summarize a file, it reads the entire file. To polish a report, the entire report goes in. The answer is short. What you sent was everything. Like the interpreter in Egypt, the tool hears it all. And once it leaves your hands, the company that runs the tool decides where it is stored and who sees it, not you. {{kjv:Proverbs 13:3}}
QUESTION ONE: WHICH TOOL. {{kjv:Leviticus 10:1}} Nadab and Abihu were real priests doing real worship. The problem was the fire itself: one Yahweh had not asked for. At school or work, an approved tool is one the people in charge picked after reading its rules. A random app you found is fire nobody asked for. Not sure if a tool is approved? Ask before you paste.
QUESTION TWO: WHAT TO LEAVE OUT. Leave out what is not yours: other people's names, health news, money details, addresses, and anything shared with you in trust. {{kjv:Proverbs 11:13}} Never paste a password or a key. Leave out plans that are not public yet. Then send only what the job needs. Write a classmate instead of a name. Write my town instead of a street. Samson could have shared something true and small. He did not have to give all his heart.
QUESTION THREE: WHEN A PERSON STEPS IN. {{kjv:Exodus 18:22}} Jethro set the rule before the cases arrived: big ones to Moses, small ones to the helpers. Set yours before you prompt. A translation about health, law or money gets read by a person who knows both languages before anyone acts on it. A summary someone will make a choice from gets checked against the original. Anything with your name on it, you read in full before it goes out.
DECIDE BEFORE THE PRESSURE. Samson gave in when he was tired and pushed. Deadlines push us too. {{kjv:Ecclesiastes 5:2}} So write your three answers once for the jobs you do most. For a translation: this tool, these details removed, this person checks. Then when you are rushed, you only follow what you already chose.
YOUR GROUP PROJECT. Say your group asks an A.I. tool to clean up your slides. One slide has a teammate's phone number and a note that she missed class for a doctor visit. Before you paste, you delete both. You use the school's approved tool, not some random site. And your teacher, or you, read the final slides all the way through before you present. Three questions, answered before you hit send.
OUR OWN HOUSE. We checked our own files. When this ad reached us, the links, greeting and footers were already gone, and our rule is to teach any personal email without names, places or dates. A guard reads more than eight thousand files every time new work is pushed and stops the build if a secret key shows up. It exists because one real sign-in code once slipped into our files. The gap we admit: no single list says which outside A.I. helpers may get which kind of words, and nothing stops someone pasting by hand.
THE BRIGHT LINE. {{kjv:Psalms 139:4}} We do not hold words back to hide from Yahweh. Nothing is hidden from Him. We hold them back to protect our neighbors. And no rule makes a tool trustworthy by itself. A list helps, a guard helps, but the watch is kept by a person every single time.
JESUS, WHO KNOWS EVERY HEART. Samson trusted someone who sold him out. Jesus was never fooled: {{kjv:John 2:24}} {{kjv:John 2:25}} He is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne lasts forever, {{kjv:Hebrews 1:8}} who holds all things together. {{kjv:Colossians 1:17}} He knows every word we say, and we can tell Him anything.
FOUR HABITS. Use the approved tool. Leave out what is not yours. Send only what the job needs. Decide before you send when a person steps in.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
WHO SENT THIS. Darrell forwarded a marketing email for a paid certification in A.I. governance with one word above it: Lesson. The email's subject line was the hook: you know how to prompt, but do you know what to leave out? We teach the principle it names and nothing else. The product's name, links and footer were stripped before writing began, which is the habit this lesson teaches.
THE WORD FIRST. Delilah worked on Samson for days. Three times he gave her a fake answer. Then the pressure got to him: {{kjv:Judges 16:17}} He told her all his heart. Look at the chain of custody: {{kjv:Judges 16:18}} His words traveled out of that room to people who paid for them. The error was not talking. It was giving everything to a listener whose real employers he never checked, under pressure, in the moment.
Then Egypt. Joseph's brothers spoke openly in front of a ruler they assumed could not follow their language: {{kjv:Genesis 42:23}} The middleman they ignored understood every word. It ended in mercy, but they did not know that when they spoke.
David's prayer sets the timing: {{kjv:Psalms 141:3}} A watch is posted before anyone reaches the gate. Proverbs agrees: {{kjv:Proverbs 29:11}} The wise keep some of it in.
WHAT THE EMAIL CLAIMED. According to the advertiser, A.I. is already part of everyday work: a quick translation, a document summary, a final edit of a report. People still need clear guidance on what they can share and where. Good governance, it says, starts before you hit send, with three questions: which tools are approved, what information can be shared, and when a human needs to step in. That is the frame for this week.
THE INPUT IS THE RISK. Small tasks feel low stakes, so we skip the check. But translation needs the full text. A summary needs the full document. A final edit needs the full report. The output is short; the input was everything. The tool is the interpreter in the room, hearing it all. After you send, the provider's terms decide storage, access and whether your text trains the model. You lose control at the paste. {{kjv:Proverbs 13:3}}
DECISION ONE: THE TOOL. {{kjv:Leviticus 10:1}} Nadab and Abihu were authorized priests doing authorized work with the wrong fire, one Yahweh had not commanded. At work, an approved tool is one the people responsible chose after reviewing its terms and data handling. An unapproved app, however good, is uncommanded fire for that job. If you cannot confirm a tool is approved, the default is no: ask before you paste.
DECISION TWO: WHAT YOU LEAVE OUT. Strip what is not yours to share: names, health details, financial data, account numbers, addresses, and anything told to you in confidence. {{kjv:Proverbs 11:13}} Never paste credentials, keys or passwords. Hold back anything unreleased. Then send the minimum the task requires: a role for a name, a range for an exact number, a region for an address. Samson had other true things to say. He did not need to hand over all his heart.
DECISION THREE: WHEN A HUMAN STEPS IN. {{kjv:Exodus 18:22}} Jethro set the escalation rule before any case arrived. Do the same before the prompt. A machine translation of a medical, legal or financial document gets read by a bilingual person before anyone acts on it. A summary that drives a decision gets checked against the source. Anything sent under your name, you read end to end first. Week fifty-five teaches the desk above the desk; this week is just the line you draw in advance.
DECIDE AHEAD OF THE DEADLINE. Samson folded under pressure, and deadlines are pressure. {{kjv:Ecclesiastes 5:2}} So write the three answers once per common task. Translation: this tool, these fields removed, this reviewer. Summary: this tool, names swapped for roles, source checked. Final edit: this tool, nothing private, I read all of it. When the rush hits, you execute, you do not improvise.
YOUR FIRST JOB. Picture a part-time job where your manager asks you to translate a customer complaint and draft a reply. The complaint has the customer's full name, order number and a note about a medical condition. You use the store's approved tool, not your personal account. You replace the name with the customer and drop the order number and the medical note. Before the reply goes out, a coworker who speaks the language reads it. Three decisions, made before send.
OUR OWN REPO. We measured our own house. This email arrived with links, greeting and footers already removed, and the lesson lane teaches any personal forward with no names, places or dates. A scan reads more than eight thousand files on every push and fails the build if a key appears. It was built after a review found one real sign-in code committed in the house's files. The honest gap: we found no single written list of which outside A.I. tools may get which kind of data, and nothing technical stops a manual paste.
THE BRIGHT LINE. {{kjv:Psalms 139:4}} Keeping a watch on our words is not hiding from Yahweh. Nothing is hidden from Him. We guard words for our neighbor's sake. And no rule makes a tool trustworthy on its own. An approved list helps and a scan helps, but the watch over input is kept by a person, every time.
THE ONE WHO KNEW ALL MEN. Samson trusted a listener who sold him. Jesus was never taken in: {{kjv:John 2:24}} {{kjv:John 2:25}} He is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands forever, {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} He already knows every word, and He is the One we can tell everything.
FOUR RULES. Use the approved tool or ask first. Leave out what is not yours and every key. Send the minimum. Decide before you send when a person steps in.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
WHO SENT THIS. Darrell forwarded a brief advertisement for a paid course in the governance of artificial intelligence, with a single word written above it: Lesson. Its subject line posed a fair question: one may know how to instruct such a tool, but does one know what to withhold from it? This lesson takes up the principle and leaves the product aside. Its name, its sender, its links and its closing material were removed before any of this was written, and that removal is itself the practice under discussion.
THE WORD FIRST. Delilah pressed Samson for the source of his strength, and three times he answered her falsely. She pressed him daily, until his soul was vexed, and at last he yielded: {{kjv:Judges 16:17}} He told her all his heart. The sequel shows where confided words may travel: {{kjv:Judges 16:18}} What was spoken privately passed at once to those who had paid to hear it. Samson's fault lay not in speaking but in surrendering everything to one whose true masters he had never considered, and in doing so when weariness had overcome his judgment.
A second account comes from Egypt. Joseph's brothers, standing before a governor they did not know, spoke openly of their old guilt in their own tongue, supposing that the one between them merely relayed their words: {{kjv:Genesis 42:23}} The intermediary they discounted understood all of it. In that instance it issued in mercy, but they had no means of knowing so when they spoke.
David's prayer establishes the order of things: {{kjv:Psalms 141:3}} A watch is set before any approach to the gate. And Solomon commends restraint: {{kjv:Proverbs 29:11}} The wise man keeps it in until afterwards.
THE ADVERTISER'S CLAIM. By the advertiser's account, such tools are already part of ordinary working life, used for a quick translation, the summary of a document, or the final editing of a report, while those who use them still lack clear guidance on what may be shared and where. Sound governance, it argues, begins before the message is sent, and turns on three questions: which tools are approved, what information may be shared, and when a person must intervene. Those three questions supply the structure of this lesson.
THE WHOLE TEXT PASSES. A brief task invites carelessness precisely because it seems slight. Yet a translation requires the entire letter, a summary the entire document, and an edit the entire report. The result returned is short; what was surrendered was complete. The tool stands where the interpreter stood. Once the text has left the sender's hands, its storage, its readers and any use of it in training are governed by the operator's terms, not by the sender's wishes. {{kjv:Proverbs 13:3}}
THE FIRST DECISION, CONCERNING THE TOOL. {{kjv:Leviticus 10:1}} Nadab and Abihu were ordained priests engaged in lawful service, and their fault lay in the fire itself, which had not been commanded. In a place of work, an approved tool is one chosen by those responsible for the work, after its terms and its handling of information have been examined. A tool adopted privately, however capable, is fire not commanded for that service. Where approval is uncertain, the prudent course is to inquire, and to ask before you paste.
THE SECOND DECISION, CONCERNING WHAT IS WITHHELD. Leave out whatever is not one's own to disclose: the names of others, their health, their finances, their accounts and addresses, and anything received in confidence. {{kjv:Proverbs 11:13}} A password or key is never to be entered. Matters not yet made public are likewise withheld. What remains should be the least the task requires, with a role in place of a name, a range in place of a figure, and a district in place of an address. Samson had other true things he might have said; he was under no obligation to give all his heart.
THE THIRD DECISION, CONCERNING A PERSON'S REVIEW. {{kjv:Exodus 18:22}} Jethro settled the division of cases before any case was heard. The same order applies before a prompt. A machine translation of a medical, legal or financial letter is read by a competent bilingual person before anyone acts upon it. A summary on which a decision will rest is compared with its source. Anything issued under one's own name is read in full by oneself before it is sent. Week fifty-five considers the desk above the desk; this week concerns only the line drawn in advance.
SETTLED BEFOREHAND. The hour of the deadline is the poorest time for judgment, since it is then that pressure prevails, as it prevailed over Samson. {{kjv:Ecclesiastes 5:2}} It is therefore wise to settle the three answers once for the tasks most often done: for translation, the tool, the details removed and the reviewer; for a summary, the tool, the names replaced and the source checked; for a final edit, the tool, nothing private included, and one's own full reading.
AN ILLUSTRATION FROM ORDINARY LIFE. The secretary of a small congregation was asked to translate a pastoral letter for families who read another language. The draft she meant to paste included the week's prayer list, with names and illnesses. She removed the list, used the tool the church office had chosen rather than one on her own telephone, and asked a bilingual deacon to read the result before it was printed. He corrected a phrase that would have embarrassed everyone. All three decisions were made before she pressed send.
THE HOUSE, EXAMINED. The house's own files were examined. The advertisement behind this lesson reached its builder with links, greeting and footers already removed, and the lane's rule is that a personal forward is taught without names, places or dates. A scan reads more than eight thousand files on every push and halts the build whenever a key appears, a safeguard established after one genuine sign-in code was found in the house's own files. A gap is acknowledged: no single written list was found setting out which outside tools may receive which kind of information, and no check can prevent a manual paste.
THE BRIGHT LINE. {{kjv:Psalms 139:4}} A watch over our words is not an attempt at concealment from Yahweh, for nothing is hidden from Him. It is kept for the protection of our neighbors. Nor does any rule render a tool trustworthy of itself. A list of approved tools assists, and a scan assists, but the watch over what is entered is kept by a person on every occasion.
THE ONE WHO KNEW ALL MEN. Samson confided in one who sold his confidence. Jesus was never deceived: {{kjv:John 2:24}} {{kjv:John 2:25}} He is the Lamb of Yahweh, {{kjv:John 1:29}} the Son whom the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne endures for ever, {{kjv:Hebrews 1:8}} and the One in whom all things consist. {{kjv:Colossians 1:17}} He knows every word before it is spoken, and to Him everything may be told.
FOUR THINGS FOR THE HOUSE. Use the approved tool, or ask before using another. Withhold what is not one's own, and every key. Supply only what the task requires. Decide before you send when a person must review, and who that person is.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a short advertisement for a paid A.I. governance course with ONE WORD typed above it: Lesson. Its subject line asked whether we know what to leave out of a prompt. We teach the principle, never the product.
THE WORD FIRST. Judges 16:17 opens the hour - Samson told all his heart to a listener whose masters he did not know - with Genesis 42:23 beside it: the one in the middle of a translation heard every word. {{kjv:Judges 16:17}} {{kjv:Genesis 42:23}}
THE TEACHING. A quick translation, summary or final edit sends the whole text. So three things are decided before you hit send: which tool is approved (Leviticus 10:1), what you leave out - other people's names, health and money, what you were trusted with, and every key (Proverbs 11:13) - and when a person steps in to check (Exodus 18:22). The watch is set before the mouth, not after. {{kjv:Psalms 141:3}}
THE BRIGHT LINE. Nothing is hidden from Yahweh; we keep the watch for our neighbor. No rule makes a tool trustworthy; the watch is kept by a person. {{kjv:Psalms 139:4}}
THE TIERS. ESTABLISHED: what you send leaves your hands, and the whole text goes in. REPORTED, the advertiser's own claims: everyday use for translation, summary and editing, and the lack of clear guidance. MEASURED: our scan reads more than eight thousand files on every push. STILL OPEN: no single written list of approved tools by kind of information. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 117, because a house that keeps its own A.I. must also keep a watch over what it hands to anyone else's.
CLOSE. {{kjv:John 1:29}} Jesus, the Lamb of Yahweh and the Eternal Son, knew what was in man.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 117 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines for the task you hand to a tool most often. Which tool is approved for it. What you will leave out every time. Who reads it before it goes, and when. {{kjv:Psalms 141:3}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Judges 16:17}} {{kjv:Genesis 42:23}} {{kjv:Psalms 141:3}} {{kjv:Leviticus 10:1}} {{kjv:Proverbs 11:13}} {{kjv:Exodus 18:22}} {{kjv:Psalms 139:4}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own work.
First, read Judges 16:4-21. Mark how many times Delilah asked, what wore Samson down, and where his words went after he spoke. Write one sentence about a time you said more than you meant to because you were pressed.
Second, read Genesis 42:6-24. Write down what the brothers said in front of the interpreter, and what they assumed about him.
Third, read Leviticus 10:1-3, Proverbs 11:13 and Exodus 18:13-26. Write down who chose the fire, who keeps a confidence, and when Jethro drew his line.
And one verification reading, because this course works this way. That sent words leave your hands is established. The advertiser's claims about everyday use are its own, not checked by us. Our scan and the lane's privacy rule are measured from our own files, and the missing list of approved tools is named as still open.`,
    plan: `PLAN. Decide three answers before the week starts, and decide who hears them.
One: the tool. Name the one task you most often hand to an A.I. tool, and find out whether the tool you use is the approved one.
Two: what you leave out. Write the list of things that never go in for that task: names, health, money, accounts, addresses, confidences and keys.
Three: the person. Write who reads the result before anyone acts on it.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Before every prompt this week, stop for one breath and answer the three questions.
Teach the verse at a meal: set a watch before my mouth. Ask a child what words should never go to a stranger.
At the end of the week, answer three questions to the person who is asking. What did you leave out? Which tool did you check? Who read the result before it went?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lesson, over a course advertisement, answered from the Word and not from the product.`,
    `The hour opened in the valley of Sorek, Judges 16:17, before any word about a tool.`,
    `Judges 16:17-18: all his heart given under pressure, and carried to people who paid for it.`,
    `Genesis 42:23: the one in the middle of a translation hears every word.`,
    `Psalms 141:3 and Proverbs 29:11: the watch is set before, not after.`,
    `The quick task hides the whole text: translation, summary and final edit each send all of it.`,
    `The first decision, which tool is approved, from the fire not commanded (Leviticus 10:1).`,
    `The second decision, what you leave out, from the faithful spirit that conceals the matter (Proverbs 11:13).`,
    `The third decision, when a person steps in, from the line Jethro drew before the cases came (Exodus 18:22).`,
    `Decided before the deadline, because pressure is what wore Samson down.`,
    `Earlier weeks named and not re-taught: six, nineteen, forty, forty-six, fifty-five and fifty-six.`,
    `Our own house measured: the scan on every push and the lane that teaches personal mail without names; the missing list of approved tools named as still open.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, who knew what was in man (John 2:24-25).`,
    `The established, the reported, the measured and the still open told apart in every reader place, with a dated re-review.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Genesis 42:23',
      title: 'The flyer for the fall picnic',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A youth leader wanted the fall picnic flyer in a second language, so the families who spoke it would come. She opened a translation tool on her phone and started to paste. Then she stopped. The text she had copied was not only the flyer. Below it sat the prayer list from the same document: two names, one surgery, one lost job.
She laughed at herself, deleted everything below the flyer, and switched to the tool the church office had chosen. Then she sent the result to a grandmother in the choir who spoke both languages. The grandmother wrote back with one fix. The tool had turned bring a side dish into something closer to bring a sideways plate. The picnic was full. Nobody's name went anywhere it did not belong, and the plates were the right way up.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Proverbs 11:13',
      title: 'The meeting notes',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A team lead was behind on a Friday. He had an hour of meeting notes and a manager waiting for a summary. He pasted the whole page into a free chat tool he liked on his own account, and in a minute he had a neat paragraph.
The notes held more than the meeting. They held a coworker's request for leave, and the reason for it, which she had told him in confidence. Nothing bad happened that anyone could see. But on Monday he learned the tool was not the one his workplace had approved, and that its terms allowed the company to keep what it was given. He could not get the words back.
He went to his coworker and told her plainly what he had done. She forgave him. He wrote three lines on a card and kept it by his keyboard: which tool, what stays out, who reads it. He has not needed to make that visit again.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'According to Judges 16:17-18, what happened to the words Samson spoke to Delilah?',
        options: ['They stayed between the two of them', 'She sent for the lords of the Philistines, who came with money', 'She forgot them'],
        answer: 1,
        explain: 'What he said in one room was carried to another and paid for. Words given to a listener go where the listener’s masters want them to go.',
      },
      {
        q: 'What did Joseph’s brothers not know when they spoke in front of the interpreter (Genesis 42:23)?',
        options: ['That Joseph understood them', 'That the interpreter was tired', 'That the room was empty'],
        answer: 0,
        explain: 'The one in the middle of a translation heard every word. A translation tool is given every word of the text it translates.',
      },
      {
        q: 'Why is a quick translation, summary or final edit not a small thing to hand to a tool?',
        options: [
          'Because it takes too long',
          'Because the whole text must be given to the tool, even though only a little comes back',
          'Because tools cannot translate',
        ],
        answer: 1,
        explain: 'What comes out is short, but what went in was all of it. Once it leaves your hands, the terms of whoever runs the tool decide where it goes.',
      },
      {
        q: 'What was wrong with the fire Nadab and Abihu offered (Leviticus 10:1)?',
        options: ['It was too small', 'It was fire He commanded them not', 'It was offered on the wrong day'],
        answer: 1,
        explain:
          'They were priests doing a holy work; the fault was in the fire itself. At work, an approved tool is the one chosen by those who have charge of the work.',
      },
      {
        q: 'If you do not know whether a tool is approved for your work, what should you do?',
        options: ['Use it anyway if it is fast', 'Ask before you paste', 'Use it only for long documents'],
        answer: 1,
        explain: 'Not knowing is the answer for today. The decision about the tool is made before the prompt, not in the middle of a deadline.',
      },
      {
        q: 'Which of these should you leave out before sending a text to an A.I. tool?',
        options: [
          'The task you want done',
          'Other people’s names, health and money, what you were trusted with, and every key or password',
          'The language you want it in',
        ],
        answer: 1,
        explain: 'Leave out what is not yours to give. Proverbs 11:13: he that is of a faithful spirit concealeth the matter.',
      },
      {
        q: 'What does giving the least the task needs look like?',
        options: ['Pasting the whole folder to be safe', 'Writing the customer instead of a name, and a range instead of an exact sum', 'Leaving out the task'],
        answer: 1,
        explain: 'Most tasks do not need the private details. A sentence can be translated without the name of the person it is about.',
      },
      {
        q: 'What did Jethro do before the cases came (Exodus 18:22)?',
        options: ['He drew the line: great matters to Moses, small ones to the judges', 'He waited to see what came', 'He sent every case to Moses'],
        answer: 0,
        explain:
          'The line was drawn ahead of time. Before the prompt, decide when a person steps in, such as a bilingual reader for a medical, legal or money letter.',
      },
      {
        q: 'Why decide the three answers before the deadline?',
        options: ['Because pressure is when judgment fails, as it did for Samson', 'Because tools are slower in the morning', 'Because it is required by law'],
        answer: 0,
        explain:
          'Samson told all when he was worn down. Ecclesiastes 5:2 warns against being hasty to utter. Decide once; then the moment only follows the decision.',
      },
      {
        q: 'According to Psalms 139:4, why do we keep a watch over our words?',
        options: [
          'To hide things from Yahweh',
          'Not to hide from Him, for He knows every word, but to keep faith with our neighbor',
          'Because words do not matter',
        ],
        answer: 1,
        explain: 'Nothing is hidden from Him. The watch is for our neighbor’s sake, and it is kept by a person; no rule makes a tool trustworthy by itself.',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Judges 16:16-18 and Genesis 42:23 aloud before you say one word about any tool. Then ask the room: when have you said more than you meant to, because you were pressed?
MINUTES 0 TO 12 - SOREK AND EGYPT. Judges 16:17-18: all his heart, and the listener who sold it. Genesis 42:23: the interpreter who understood. Psalms 141:3 and Proverbs 29:11: the watch set before.
MINUTES 12 TO 24 - THE QUICK TASK. The advertisement's three uses, told as its own claims. Why a translation, a summary and a final edit each send the whole text.
MINUTES 24 TO 40 - THE THREE DECISIONS. Which tool (Leviticus 10:1; ask before you paste). What you leave out (Proverbs 11:13; the least the task needs). When a person steps in (Exodus 18:22). Do not re-teach the desk above the desk; week fifty-five has it. Do not re-teach the helper that asks to see everything; week forty-six has it. Do not re-teach agents joining a team; week one hundred eleven has it.
MINUTES 40 TO 50 - DECIDED BEFORE. Ecclesiastes 5:2. Have each person write three lines for their most common task.
MINUTES 50 TO 60 - OUR HOUSE AND HIS HAND. The scan on every push, the lane's privacy rule, and the missing list we named. Psalms 139:4 for the bright line. John 2:24-25, John 1:29, John 3:16, Hebrews 1:8 and Colossians 1:17. Give the four household habits.`,
    talkingPoints: [
      `He told her all his heart: everything, under pressure (Judges 16:17).`,
      `She sent and called for the lords: the words were carried and paid for (Judges 16:18).`,
      `They knew not that Joseph understood them: the go-between hears every word (Genesis 42:23).`,
      `Set a watch before my mouth: the watch is set before (Psalms 141:3).`,
      `A wise man keepeth it in till afterwards (Proverbs 29:11).`,
      `Strange fire, which He commanded them not: the approved tool (Leviticus 10:1).`,
      `He that is of a faithful spirit concealeth the matter: what you leave out (Proverbs 11:13).`,
      `Every great matter they shall bring unto thee: when a person steps in (Exodus 18:22).`,
      `Let thy words be few: decided before the deadline (Ecclesiastes 5:2).`,
      `Thou knowest it altogether: nothing is hidden from Him (Psalms 139:4).`,
      `He knew what was in man (John 2:25).`,
    ],
    discussionPrompts: [
      `What task do you hand to an A.I. tool most often, and what goes in with it?`,
      `Which of the three decisions do you usually skip?`,
      `Whose names or private matters have you been trusted with at work, church or home?`,
      `Who in your circle could read a translation in both languages before it goes?`,
      `What pressure makes you say more than you meant to?`,
      `How does Psalms 139:4 change why we keep a watch over our words?`,
    ],
  },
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
// Refuse to splice a lesson that fails its own measures
// -----------------------------------------------------------------------------
const { fourBandFaults, fk, words, overlapOf, FOUR_BANDS } = await import('../app/src/__tests__/fixtures/four-band-ladder.js');
const adultWords = words(filled.lesson);
console.log(`sov117: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov117: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov117: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov117: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov117: refusing to splice a lesson that fails the four-band ladder');
}

// -----------------------------------------------------------------------------
// Splice
// -----------------------------------------------------------------------------
const OPEN = 'export const SOVEREIGN_AI_MODULES = [';
let src2 = readFileSync(CATALOG, 'utf8');
let end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
if (end2 < 0) throw new Error('sov117: could not find the end of SOVEREIGN_AI_MODULES');

if (src2.includes(ID)) {
  if (!process.argv.includes('--rebuild')) throw new Error(`sov117: ${ID} is already in the catalog; pass --rebuild to replace it`);
  const from = src2.indexOf(`  {\n    "id": "${ID}"`);
  if (from < 0) throw new Error('sov117: the id is in the file but not as a module literal; refusing to rebuild');
  const withComma = src2.indexOf('\n  },', from);
  const atArrayEnd = src2.indexOf('\n  }\n];', from);
  const ends = [
    withComma >= 0 && withComma < end2 ? { at: withComma, len: '\n  },'.length, back: 0 } : null,
    atArrayEnd >= 0 && atArrayEnd < end2 ? { at: atArrayEnd, len: '\n  }'.length, back: ','.length } : null,
  ]
    .filter(Boolean)
    .sort((a, b) => a.at - b.at);
  if (!ends.length) throw new Error('sov117: could not find the end of the existing block; refusing to rebuild');
  const { at: closeAt, len, back } = ends[0];
  const excised = src2.slice(from, closeAt + len);
  if (excised.split('"id":').length - 1 !== 1) {
    throw new Error(`sov117: the block to excise holds ${excised.split('"id":').length - 1} ids, expected 1; refusing to rebuild`);
  }
  src2 = src2.slice(0, from - back) + src2.slice(closeAt + len);
  end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
  if (end2 < 0) throw new Error('sov117: the array is not closed after excising; refusing to rebuild');
  if (src2.includes(ID)) throw new Error('sov117: the id survived the excision; refusing to rebuild');
}

const block = JSON.stringify(filled, null, 2)
  .split('\n')
  .map((l) => `  ${l}`)
  .join('\n');
const tailHasComma = /\}\s*,\s*$/.test(src2.slice(0, end2));
const next = tailHasComma ? `${src2.slice(0, end2)}\n${block},${src2.slice(end2)}` : `${src2.slice(0, end2)},\n${block}${src2.slice(end2)}`;

const weeks = (text) => [...new Set([...text.matchAll(/sov(\d+)-/g)].map((m) => Number(m[1])))].sort((a, b) => a - b);
const before = weeks(src2);
const after = weeks(next);
if (after.length !== before.length + 1) throw new Error(`sov117: week count went ${before.length} -> ${after.length}, expected exactly one more`);
if (before.includes(WEEK)) throw new Error(`sov117: week ${WEEK} is already taken`);
if (after[after.length - 1] !== WEEK) throw new Error(`sov117: week ${WEEK} is not the top of the course after splicing`);
const occurrences = next.split(`"${ID}"`).length - 1;
if (occurrences !== 1) throw new Error(`sov117: the new id appears ${occurrences} times, expected exactly once`);

writeFileSync(CATALOG, next);

const refs = filled.anchor.ref
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);
for (const r of refs) verseText(r);
console.log(`sov117: spliced ${ID}`);
console.log(`sov117: modules ${before.length} -> ${after.length}; top week ${after[after.length - 1]}`);
console.log(`sov117: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
