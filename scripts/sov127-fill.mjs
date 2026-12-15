// =============================================================================
// sov127-fill - build Sovereign A.I. week 127 as its own file (DR-1918)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. An app lesson row sent through the Research page
// lesson door, 0d659ae2-e1f8-4ca7-992f-1e07839d23ec: machine captions of a
// public video by the same PCI DSS career coach as week 126 (YouTube
// xsHAR3kqKAY), a live walkthrough auditing a network firewall against the
// standard. His mid-video paid community pitch was stripped before it reached
// us and is never promoted here.
//
// THE NUMBER. Main tops at week 124; weeks 125 and 126 ride this branch before
// it. This build claimed reserve/sov127 with an empty lease on 2026-12-15.
//
// ONE TEACHING, ONE LESSON (DR-0610). Week 126 (DR-1917) is the career road and
// the gifts; this week is the hands-on audit: the open book, the setting that
// looked right and was off, the finding fixed through change control, and
// evidence. Each names the other; neither re-teaches the other. No other lesson
// teaches PCI DSS or GRC auditing.
//
// TRUST BUT VERIFY (DR-0190 / DR-0100 / DR-0076 section 8). DOCUMENTED through
// search results on 2026-12-15 that quote PCI DSS v4 and the council's FAQ:
// 8.3.4 (lock after not more than ten failed attempts, at least thirty minutes
// or until identity is confirmed), 8.3.6 (twelve characters, or eight where a
// system cannot hold twelve, letters and numbers), fifteen idle minutes before
// re-authentication. REPORTED, the coach's own: the firewall, its grayed-out
// lockout, its seven-character minimum, and his change-control counsel under
// requirement 6, whose section number we did not trace. MEASURED in this
// repository: .github/workflows/ci.yml, auto-open-pr.yml and auto-merge.yml are
// the road every change takes to the live app (CLAUDE.md, DR-0103).
// re-review: 2027-03-15.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 127;
const ADDED = '2026-12-15';
const HELD = [];
const ID = 'sov127-the-honour-of-kings-is-to-search-out-a-matter';
const TITLE = 'The honour of kings is to search out a matter - the firewall audit, the open book, and the evidence';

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
  lesson: `WHERE WE STAND ON THE FACTS. DOCUMENTED, read through search results that quote the standard and the council’s own answers: under PCI DSS version 4, requirement 8.3.4 locks a user ID after not more than ten failed attempts, for at least thirty minutes or until the person’s identity is confirmed; requirement 8.3.6 asks for passwords of at least twelve characters, or eight where a system cannot hold twelve, with both letters and numbers; and the council’s own answer on idle sessions describes re-authentication after fifteen idle minutes. REPORTED, the coach’s own: the firewall he shows, its grayed-out lockout setting, its seven-character minimum, and his counsel on change control under requirement 6, which we did not trace to its section number ourselves. The standard is a free download from the council’s document library; read the current version before you audit anything. MEASURED in our own house: no change reaches our live app except through a branch, a pull request and the gates in our CI workflow; nothing is changed on the live system by hand. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. Some things we checked. The rules say a locked door after ten wrong tries. The rules say a password needs at least twelve letters and numbers. Some things a man showed us. He showed us one computer and its settings. We did not see that computer ourselves. In our own app, we never fix things in a hurry. Every change gets checked first. We will look again later. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Checked through sources that quote the rule book: lock an account after no more than ten bad tries, for at least thirty minutes; passwords at least twelve characters with letters and numbers; lock an idle screen after fifteen minutes. Shown by the coach only: the firewall and its settings. In our own app, every change goes through a branch, a review and automatic checks before it goes live. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Documented through sources quoting PCI DSS v4: 8.3.4, lockout after no more than ten failed tries, for thirty minutes or until identity is confirmed; 8.3.6, twelve-character passwords (eight if the system cannot do twelve) with letters and numbers; fifteen idle minutes before re-authentication. Reported by the coach: the firewall screens, the grayed-out setting, and his change-control counsel under requirement 6. Measured in our repo: every change ships through a branch, a pull request and CI gates; nothing is hand-edited live. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. Through sources that quote the standard and the council’s published answers we can state that PCI DSS version 4 requires, under 8.3.4, that a user identity be locked after not more than ten failed attempts, for at least thirty minutes or until identity is confirmed; under 8.3.6, that passwords be at least twelve characters, or eight where a system cannot support twelve, containing both letters and numbers; and that an idle session require re-authentication after fifteen minutes. The firewall, its settings and the coach’s counsel on change control are his own demonstration, reported rather than examined by us. In our own records, no change reaches the live application except by a branch, a pull request and the automated gates of our CI workflow. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - how do you know something is safe, and not only that it looks safe - and listen all the way to the end before you add a word; have them retell it in their own words, then teach them one verse, Proverbs 18:13. Children, ask your mother, your father or a grandparent about a time they checked something twice and were glad they did; hear the whole story before you reply, then retell it back to them in your own words. Then ask a friend this: what is one setting on our phones or our home network we have never checked. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - how do we know our doors are really locked - and listen all the way to the end before you talk; have them say it back in their own words, then teach them one verse, Proverbs 25:2. Children, ask your mom or your dad or your grandma to show you how they lock the house at night. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: what do you check before bed. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - what password or lock do you use, and how strong is it - and listen all the way to the end; have them retell the answer in their own words, then teach them one verse, Nehemiah 7:3. Children, ask your mom, your dad or a grandparent how they keep important papers or accounts safe, and hear the whole of it before you answer; then retell it in your own words. Then ask a friend this: what would we find if we checked our phone settings together. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your son or daughter one open question today - if you audited our home Wi-Fi router, what would you check first - and listen to the end before you answer; have them retell it, then teach one verse, Proverbs 18:13. Teens, ask your mom, your dad or a grandparent about a time a rule at work felt pointless until they learned why it was there, and hear all of it; retell it back in your own words. Then ask a friend this: what device could we audit together this week, with screenshots. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents and parents, sit with a child or grandchild this week and ask one open question - how would you check that our accounts are truly protected - and listen to the end before you counsel; ask them to retell your answer, then teach them one verse, 1 Corinthians 14:40. Children and grandchildren, ask your parents or grandparents what checklists they kept in their work, and why; hear all of it and retell it in your own words. Then ask a friend of your own age this: which of our settings have we never examined. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
};

// -----------------------------------------------------------------------------
// The adult lesson
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE WORD FIRST. Before any word about firewalls, hear the honor Yahweh puts on careful searching: {{kjv:Proverbs 25:2}} And hear the order of the search: {{kjv:Proverbs 18:13}} Read first. Look second. Speak third.`,
  `WHAT WAS SENT. The same card-security coach from last week, week 126, made a second video. Last week was the road and the gifts. This one is the work itself: a live walkthrough of auditing a network firewall against the card-payment standard, PCI DSS. His point is that the most valuable skill here is not technology but reading, attention to detail and clear speech, and that you can practice it without being paid.`,
  `AN AUDIT IS A COMPARISON. He defines an audit simply: you compare one thing against another. A firewall is compared against a standard. So the first question is never which button to press; it is which book you are measured by. The standard has twelve requirements in six themes, all about protecting card data, and some of them are not technical at all: fences, cameras and visitor escorts for requirement 9, written policy for requirement 12. The standard is free from the council’s document library. Paul’s rule fits the job: {{kjv:1 Thessalonians 5:21}}`,
  `THE OPEN BOOK. He calls the job an open-book test. Before he looks at the system, he downloads the device’s own administration guide and reads the requirement he is testing. The auditor never logs in and never touches a setting; he watches over the administrator’s shoulder. {{kjv:Proverbs 18:13}} Preparation is what keeps a review from becoming a guess.`,
  `WHAT LOOKS RIGHT AND WHAT IS RIGHT. Requirement 8.3.4 says to lock a user ID after no more than ten failed attempts, for at least thirty minutes or until the person is confirmed. On the firewall he shows, the lockout field reads five, which looks compliant. But the setting is grayed out: it is not turned on. So the control fails, and the part of the requirement that depends on it fails too. {{kjv:Proverbs 18:17}} The first look said compliant. The search said otherwise. And the standard is all or nothing: every applicable bullet must be met. James says the same of the law: {{kjv:James 2:10}}`,
  `THE GATES. A firewall is a gate, and the Word knows about gates. When Nehemiah rebuilt Jerusalem he did not leave the gates to chance: {{kjv:Nehemiah 7:3|Let not the gates of Jerusalem be opened until the sun be hot; and while they stand by, let them shut the doors, and bar them}} A lockout, a password rule and an idle timeout are bars on a door. {{kjv:Proverbs 27:12}}`,
  `THE PASSWORD FINDING. Requirement 8.3.6 asks for passwords of at least twelve characters, or eight if the system cannot hold twelve, with letters and numbers. The firewall shows a minimum of seven and no complexity. Non-compliant. Here he makes the point that matters most: do not have the administrator change it on the call. Write it up as a formal finding, then let it be fixed through the company’s change-control process, with approval and evidence, because a live change made in the meeting would itself break the change-control rule. {{kjv:1 Corinthians 14:40}}`,
  `AUTHORITY WITHOUT POWER. He tells the auditor plainly: you have no power to tell anyone what to do; you have an authoritative source. You show the administrator the requirement and why it exists. That is how the Word itself corrects: {{kjv:2 Timothy 4:2|reprove, rebuke, exhort with all longsuffering and doctrine}} Not by force, but by the standard, patiently.`,
  `EVIDENCE, NOT OPINION. Screenshot every finding, compliant or not. There are no opinions in this, he says; everything rests on evidence. Scripture set that rule long ago: {{kjv:2 Corinthians 13:1}} When Jeremiah bought a field, Yahweh had the deed kept, sealed and open copies both, so the proof would outlast the moment: {{kjv:Jeremiah 32:14}} And write it so the next reader can act on it: {{kjv:Habakkuk 2:2}} An auditor who sees the gap and stays silent fails the people behind the gate: {{kjv:Ezekiel 33:6|if the watchman see the sword come, and blow not the trumpet}}`,
  `THE DAY OF SMALL THINGS. He admits the work is boring and that few want it. {{kjv:Zechariah 4:10|For who hath despised the day of small things?}} He tells learners to practice on their own devices, even a home Wi-Fi router, against a configuration guide, and to put those projects on a resume.`,
  `OUR OWN HOUSE. This app keeps the same discipline he teaches: no change reaches the live app except through a branch, a pull request and the automated gates in our CI workflow. Nothing is hand-edited on the running system. That is our change control.`,
  `CLOSE. {{kjv:Psalms 127:1}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} He is the Keeper of the city.`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
SEARCH IT OUT. The Bible says kings are honored when they look carefully. {{kjv:Proverbs 25:2|the honour of kings is to search out a matter}} Looking carefully is a good thing to do.
A COMPUTER GATE. A firewall is like a gate for a computer. It keeps bad things out. Stores that take cards must have strong gates. A checker makes sure the gates are good.
LAST WEEK AND THIS WEEK. Last week we learned about gifts that open doors. This week we see what a checker does.
READ FIRST. A good checker reads the rules first. Then he looks. The Bible says do not answer before you listen. {{kjv:Proverbs 18:13|He that answereth a matter before he heareth it, it is folly and shame unto him}}
IT LOOKED RIGHT. The man showed a computer. One setting said five. Five looked fine! But the setting was turned off. So it did not work at all. The Bible says the first story can seem right until someone checks. {{kjv:Proverbs 18:17|his neighbour cometh and searcheth him}}
SHUT THE GATES. Long ago, Nehemiah fixed the walls of Jerusalem. He told the guards to shut the gates. {{kjv:Nehemiah 7:3|let them shut the doors, and bar them}} A password is like a bar on a door.
NO RUSHING. The password was too short. The man did not fix it right away in a rush. He wrote it down. Then it got fixed the right way. {{kjv:1 Corinthians 14:40|Let all things be done decently and in order}}
TAKE A PICTURE. The checker takes a picture of each thing he finds. A picture shows the truth. The Bible says two or three witnesses settle a matter. {{kjv:2 Corinthians 13:1|In the mouth of two or three witnesses shall every word be established}}
SMALL THINGS MATTER. Checking settings is small work. But small work matters. {{kjv:Zechariah 4:10|who hath despised the day of small things?}}
CHECK YOUR OWN HOME. You can be a checker too. Ask a grown-up to help. Is the front door locked at night? Does the smoke alarm beep when you push the button? Take a picture. Write it down. Then show a grown-up what you found.
OUR APP. In our app, we never fix things in a hurry. Every change gets checked first.
JESUS. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} He keeps us safe.
A PRAYER FOR TODAY. Yahweh, help me look carefully and tell the truth. Amen.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
START WITH THE WORD. {{kjv:Proverbs 25:2}} Searching carefully is honorable. {{kjv:Proverbs 18:13}} Listen and read before you speak.
WEEK 127. Last week, week 126, we met a coach who helps people get into card-security jobs. This week he shows the actual work: checking a firewall against the card rules, called PCI DSS.
WHAT AN AUDIT IS. An audit compares two things. Here, a firewall’s settings are compared with the rule book. The rule book has twelve parts, and some are not about computers at all: locks and cameras, or written policies.
READ THE MANUAL FIRST. He reads the device’s manual and the rule before he looks at anything. He never touches the settings himself. He watches the administrator do it.
LOOKS RIGHT, ISN’T. The rule says lock an account after no more than ten bad tries. The setting said five, which looked fine, but it was grayed out, meaning switched off. So it failed. {{kjv:Proverbs 18:17|He that is first in his own cause seemeth just; but his neighbour cometh and searcheth him}} And one missed part means the whole rule is not met. {{kjv:James 2:10}}
GATES. {{kjv:Nehemiah 7:3|let them shut the doors, and bar them}} Locks and strong passwords are bars on a door.
THE PASSWORD. The rule says at least twelve characters with letters and numbers. The firewall allowed seven. Instead of fixing it during the meeting, he wrote it up and had it fixed through the proper approval steps, because a quick fix on the spot would break a different rule. {{kjv:1 Corinthians 14:40}}
PROOF. Take a screenshot of everything. Pass or fail, keep a picture. Then nobody has to take your word for it. Save the pictures in a safe place. {{kjv:2 Corinthians 13:1}} No opinions, only evidence.
NO POWER, BUT A SOURCE. The auditor cannot boss anyone. He points to the rule and explains why. {{kjv:2 Timothy 4:2|exhort with all longsuffering and doctrine}}
PRACTICE AT HOME. Check your own router or phone settings against a guide, take screenshots, and write what you found. {{kjv:Zechariah 4:10|who hath despised the day of small things?}}
YOU CAN DO THIS. You do not need to be a computer genius. You need to read well. You need to look closely. You need to tell the truth about what you see. Those are skills you can build now. Read the directions all the way through. Check your work twice. Say what you found, even when it is not what people want to hear. Write it down so you do not forget.
OUR APP. Every change to our app goes through review and automatic checks before it goes live. Nobody fixes things in a rush on the live app.
JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}} and the Eternal Son. {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} He holds all things together. {{kjv:Colossians 1:17}}
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE WORD FIRST. {{kjv:Proverbs 25:2}} Searching out a matter is honorable work. {{kjv:Proverbs 18:13}} Prepare before you judge.
THE SEQUEL. Week 126 was the career road into card security. This is the hands-on part, from the same coach: a live firewall audit against PCI DSS.
DEFINE IT. An audit is a comparison: the system against a framework. PCI DSS has twelve requirements in six themes. Requirement 9 is physical security. Requirement 12 is policy on paper. You do not need to be a tech person. You need to read, interpret and explain.
OPEN BOOK. Download the admin guide first. Read the requirement. The auditor never logs in or changes anything; the admin drives while you watch. Everything is prepared in advance, so there are no surprises on the call.
THE CATCH. Requirement 8.3.4: lock the account after no more than ten failed tries, for at least thirty minutes or until identity is confirmed. The field said five. Looks compliant. But it was grayed out, so it was off. Fail. {{kjv:Proverbs 18:17}} All or nothing: {{kjv:James 2:10}}
GATES AND BARS. {{kjv:Nehemiah 7:3|let them shut the doors, and bar them}} Lockouts and password rules are bars. {{kjv:Proverbs 27:12|A prudent man foreseeth the evil, and hideth himself}}
THE PASSWORD. Requirement 8.3.6: twelve characters minimum, letters and numbers. The firewall had seven and no complexity. Fail. Do not let the admin fix it live on the call. Write the finding. Fix it through change control with approval and proof. A live fix would break the change rules. {{kjv:1 Corinthians 14:40}}
EVIDENCE. Screenshot every result, pass or fail. {{kjv:2 Corinthians 13:1}} Keep it where it lasts, like Jeremiah’s deed: {{kjv:Jeremiah 32:14|that they may continue many days}} Write it so the next person can act: {{kjv:Habakkuk 2:2|make it plain upon tables, that he may run that readeth it}} Silence about a gap fails people: {{kjv:Ezekiel 33:6|if the watchman see the sword come, and blow not the trumpet}}
AUTHORITY. You cannot order anyone. You point to the source and explain the why. {{kjv:2 Timothy 4:2|reprove, rebuke, exhort with all longsuffering and doctrine}}
PRACTICE. Audit your home router against a config guide. Screenshot it. Put it on your resume. {{kjv:Zechariah 4:10|who hath despised the day of small things?}}
WHY THIS IS A CALLING. Most people would rather build something new than check something old. That is exactly why careful auditors are rare and trusted. A teenager who learns to read a standard, compare it to a real device, and write a clean finding with evidence already has the core of the job. The rest is reps, documentation, and the patience to explain the same rule kindly to the fifth administrator who pushes back.
OUR STACK. No change hits our live app without a branch, a pull request and CI gates.
JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}}
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE WORD BEFORE THE WORK. {{kjv:Proverbs 25:2}} Careful inquiry is honored in Scripture. {{kjv:Proverbs 18:13}} The order is to hear, then to judge.
THE OCCASION. The coach whose career counsel formed week 126 published a second video, a live walkthrough of assessing a network firewall against the card-payment standard. He holds that the most valuable skill in this work is not technical mastery but careful reading, attention to detail and clear communication, and that it may be practiced without pay.
WHAT AN AUDIT IS. An audit is a comparison of a system with a framework. The standard comprises twelve requirements in six themes, all directed to protecting card data, and several are not technical at all: physical security under requirement 9 and written policy under requirement 12. It is freely available from the council’s document library. {{kjv:1 Thessalonians 5:21}}
PREPARATION. The coach describes the work as an open-book examination. Before reviewing the device he reads its administration guide and the requirement in question; he never signs in or alters a setting, but observes while the administrator does so.
APPEARANCE AND FACT. Requirement 8.3.4 requires that a user identity be locked after not more than ten failed attempts. On the firewall he examines, the lockout value reads five, which appears compliant, yet the setting is disabled. The control therefore fails, together with the part of the requirement that depends upon it. {{kjv:Proverbs 18:17}} Because every applicable element must be met, a single omission fails the requirement, as James observes of the law: {{kjv:James 2:10}}
THE GATES OF THE CITY. Nehemiah ordered of Jerusalem’s gates, {{kjv:Nehemiah 7:3|let them shut the doors, and bar them}} Lockouts, password rules and idle timeouts are the bars of a modern gate.
ORDER IN CORRECTION. Requirement 8.3.6 calls for passwords of at least twelve characters with letters and numbers; the firewall permits seven, with no complexity. The coach insists that the deficiency be submitted as a formal finding and corrected through the company’s change-control procedure, with approval and evidence, rather than altered during the review, since such an alteration would itself violate the procedure. {{kjv:1 Corinthians 14:40}}
EVIDENCE AND WITNESS. Every result is to be photographed, whether compliant or not, {{kjv:2 Corinthians 13:1}} and kept as Jeremiah kept the evidence of his purchase, {{kjv:Jeremiah 32:14|both which is sealed, and this evidence which is open}} The auditor commands no one; he presents the authoritative source and its reason, {{kjv:2 Timothy 4:2|exhort with all longsuffering and doctrine}} and he does not keep silent about what he has seen: {{kjv:Ezekiel 33:6|if the watchman see the sword come, and blow not the trumpet}}
OUR OWN PRACTICE. No change reaches this application’s live system except by branch, pull request and the automated gates of our CI workflow.
THE CLOSE. {{kjv:Psalms 127:1}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}}
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent a lesson row through the Research page door: the same card-security coach as week 126, now auditing a real firewall live against the payment-card standard.
THE WORD FIRST. {{kjv:Proverbs 25:2}} {{kjv:Proverbs 18:13}}
THE BRIGHT LINE. Read the standard before you judge, prove every finding with evidence, and fix nothing in a hurry: correction goes through order, not around it.
PLACEMENT. Sovereign A.I., week 127, because a house that runs its own systems must audit its own gates; week 126 is the road into this work.
CLOSE. {{kjv:Psalms 127:1}} Jesus, the Lamb of Yahweh and the Eternal Son, keeps the city.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 127 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One device you will audit against its own guide. One setting that looked right but you will check is truly on. One finding you will write plainly, with a picture as proof. {{kjv:Proverbs 25:2}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Proverbs 25:2}} {{kjv:Proverbs 18:13}} {{kjv:Proverbs 18:17}} {{kjv:Nehemiah 7:3}} {{kjv:1 Corinthians 14:40}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own gates.
First, read Nehemiah 7:1-4. Write down what Nehemiah ordered for the gates, and who stood watch.
Second, read Proverbs 18:13 and 18:17. Write one sentence on why preparation and a second look matter.
Third, read Ezekiel 33:1-6. Write down what the watchman owes the people.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the standard. Download one configuration guide for a device you own, your router or your phone.
Two: the check. Choose three settings to compare: a lockout, a password length, an idle timeout.
Three: the proof. Decide how you will capture each result and where you will log it.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Read the guide first, then look at each setting, and take a picture of every result.
Write each finding plainly. Fix nothing in a hurry; decide the change, then make it in order.
At the end of the week, answer three questions to the person who is asking. What did you compare? What looked right but was not? What proof did you keep?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `A lesson row sent through the Research page door, answered from the Word: a live firewall audit taught by its principles. {{kjv:Proverbs 25:2|the honour of kings is to search out a matter}}`,
    `The hour opens at Proverbs 25:2 and 18:13, before any word about firewalls. {{kjv:Proverbs 18:13|He that answereth a matter before he heareth it}}`,
    `An audit as a comparison against a standard, read first like an open book. {{kjv:1 Thessalonians 5:21|Prove all things}}`,
    `Proverbs 18:17 for the setting that looked compliant and was switched off. {{kjv:Proverbs 18:17|his neighbour cometh and searcheth him}}`,
    `Nehemiah 7:3 for the gates and the bars of a modern system. {{kjv:Nehemiah 7:3|let them shut the doors, and bar them}}`,
    `1 Corinthians 14:40 for change control: write the finding, fix it in order. {{kjv:1 Corinthians 14:40|decently and in order}}`,
    `2 Corinthians 13:1 for evidence, and Ezekiel 33:6 for the duty to report. {{kjv:2 Corinthians 13:1|In the mouth of two or three witnesses}}`,
    `Requirements 8.3.4 and 8.3.6 checked against sources quoting the standard; the coach’s firewall reported as his.`,
    `Our own house: no change reaches the live app except through a branch, a pull request and CI gates.`,
    `Week 126 named as the road into this work; neither week re-teaches the other.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, the Keeper of the city (Psalms 127:1).`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Proverbs 18:17',
      title: 'The smoke detector that said it was fine',
      body: `This is an openly made-up story. Twelve-year-old Marcus got a school assignment: audit your house for safety, with a checklist from the fire department. He marched through the house with a clipboard and his mom’s phone for pictures. Smoke detector in the hall: green light on. Check! He was about to move on when he remembered the checklist said press the test button. He pressed it. Nothing. Silence. The green light was on, but the battery inside was dead, and the light ran off a tiny backup that could not make a sound. His dad climbed up, swapped the battery, and pressed the button. The whole house screamed. The dog hid under the bed. Marcus wrote it up just like the checklist said: finding, picture before, picture after, date fixed. His teacher gave him an A and wrote on top in red pen: Looked right is not the same as is right. His grandmother, reading over his shoulder, said that was in the Bible: He that is first in his own cause seemeth just; but his neighbour cometh and searcheth him. (Proverbs 18:17)`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Nehemiah 7:3',
      title: 'The gatekeeper of the walled city',
      body: `This is an openly made-up story, told with respect for the walled city of Harar in Ethiopia, whose old gates were shut each night by watchmen for centuries. In such a city a young gatekeeper named Yonas was given the eastern gate. The old keeper handed him the key and a worn book of rules: shut the gate at dusk, bar it with the beam, walk the wall at the third hour, and write down every person who passed after dark. One evening a rich merchant arrived late and offered Yonas a coin to leave the bar off, just this once, so his caravan could come and go. The beam was heavy, and the coin was large. Yonas read the rule book aloud to the merchant by lamplight and shut the gate. The merchant complained to the elders in the morning. The elders called Yonas, read the same book, and thanked him. That same week thieves tried the eastern gate in the night and found it barred. The old keeper visited him, and they read together from Nehemiah: let them shut the doors, and bar them: and appoint watches of the inhabitants of Jerusalem, every one in his watch. (Nehemiah 7:3)`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What does Proverbs 25:2 say is the honor of kings?',
        options: ['To hide everything', 'To search out a matter', 'To trust the first answer'],
        answer: 1,
        explain: 'Careful searching is honorable work, which is what an audit is. {{kjv:Proverbs 25:2|the honour of kings is to search out a matter}}',
      },
      {
        q: 'What is an audit, as the coach defines it?',
        options: ['Guessing what is wrong', 'A comparison of one thing against another, like a system against a standard', 'Changing settings quickly'],
        answer: 1,
        explain: 'Which book you are measured by comes first. {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}}',
      },
      {
        q: 'What does Proverbs 18:13 teach the auditor?',
        options: ['Answer fast', 'Answering a matter before hearing it is folly and shame', 'Never answer'],
        answer: 1,
        explain:
          'Read the guide and the requirement first. Preparation keeps a review from becoming a guess. {{kjv:Proverbs 18:13|it is folly and shame unto him}}',
      },
      {
        q: 'Why did the lockout setting of five fail even though five is under ten?',
        options: ['Five is too many', 'The setting was grayed out, switched off', 'The firewall was new'],
        answer: 1,
        explain: 'It looked compliant until it was searched. {{kjv:Proverbs 18:17|his neighbour cometh and searcheth him}}',
      },
      {
        q: 'What does PCI DSS requirement 8.3.4 ask for, as the sources quoting the standard give it?',
        options: [
          'No lockout ever',
          'Lock a user ID after not more than ten failed attempts, for at least thirty minutes or until identity is confirmed',
          'Lock after one try forever',
        ],
        answer: 1,
        explain: 'A lockout is a bar on the gate. {{kjv:Nehemiah 7:3|let them shut the doors, and bar them}}',
      },
      {
        q: 'What minimum password length does 8.3.6 ask for?',
        options: ['Seven characters', 'Twelve characters, or eight where a system cannot hold twelve, with letters and numbers', 'Four numbers'],
        answer: 1,
        explain:
          'The firewall allowed seven with no complexity, so it was a finding. {{kjv:Proverbs 27:12|A prudent man foreseeth the evil, and hideth himself}}',
      },
      {
        q: 'Why should the administrator not fix the password rule live on the call?',
        options: ['It takes too long', 'A live change would break change control; write the finding and fix it in order', 'Auditors do not care'],
        answer: 1,
        explain: 'Correction goes through order, not around it. {{kjv:1 Corinthians 14:40|Let all things be done decently and in order}}',
      },
      {
        q: 'What does the auditor keep for every result, pass or fail?',
        options: ['An opinion', 'A screenshot as evidence', 'Nothing'],
        answer: 1,
        explain: 'No opinions, only evidence. {{kjv:2 Corinthians 13:1|In the mouth of two or three witnesses shall every word be established}}',
      },
      {
        q: 'How does an auditor without power get a setting changed?',
        options: ['By shouting', 'By showing the authoritative source and why it exists, patiently', 'By changing it himself'],
        answer: 1,
        explain: 'The Word corrects by doctrine and patience. {{kjv:2 Timothy 4:2|exhort with all longsuffering and doctrine}}',
      },
      {
        q: 'How does this app control its own changes?',
        options: ['Anyone edits the live system', 'Every change goes through a branch, a pull request and CI gates', 'Changes are never checked'],
        answer: 1,
        explain: 'That is our change control. {{kjv:Psalms 127:1|except the LORD keep the city, the watchman waketh but in vain}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Proverbs 25:2 and 18:13 aloud before you say a word about firewalls. Then ask the room: what have you checked that looked fine and was not?
MINUTES 0 TO 10 - SEARCH OUT THE MATTER. Proverbs 25:2; 18:13; 1 Thessalonians 5:21. Name week 126.
MINUTES 10 TO 20 - THE OPEN BOOK. An audit as a comparison; the twelve requirements; read the guide first.
MINUTES 20 TO 35 - LOOKS RIGHT, IS NOT. The grayed-out lockout (8.3.4); Proverbs 18:17; James 2:10; Nehemiah 7:3.
MINUTES 35 TO 45 - THE FINDING IN ORDER. The password rule (8.3.6); change control; 1 Corinthians 14:40; 2 Timothy 4:2.
MINUTES 45 TO 55 - EVIDENCE AND THE WATCHMAN. 2 Corinthians 13:1; Habakkuk 2:2; Ezekiel 33:6; Zechariah 4:10.
MINUTES 55 TO 60 - OUR HOUSE AND THE CLOSE. Branch, pull request, gates. Close with Psalms 127:1, John 1:29, John 3:16, Hebrews 1:8 and Colossians 1:17.`,
    talkingPoints: [
      `The honour of kings is to search out a matter (Proverbs 25:2).`,
      `He that answereth before he heareth (Proverbs 18:13).`,
      `His neighbour cometh and searcheth him (Proverbs 18:17).`,
      `Offend in one point, guilty of all (James 2:10).`,
      `Shut the doors, and bar them (Nehemiah 7:3).`,
      `Decently and in order (1 Corinthians 14:40).`,
      `In the mouth of two or three witnesses (2 Corinthians 13:1).`,
      `If the watchman see the sword come (Ezekiel 33:6).`,
      `Who hath despised the day of small things (Zechariah 4:10).`,
    ],
    discussionPrompts: [
      `What setting in your life looked right but you never checked was on?`,
      `Why read the standard before looking at the system?`,
      `Why is fixing a finding on the spot a problem?`,
      `How do you correct someone when you have no power over them?`,
      `What device could you audit this week, with pictures as proof?`,
      `What does the watchman owe the people behind the gate?`,
    ],
  },
  prayer: `Yahweh, You keep the city, and without You the watchman wakes in vain. Give us the honor of searching out a matter: to read before we judge, to look past what only seems right, and to prove every finding with honest evidence. Make us faithful watchmen who speak when we see the gap, and patient teachers who correct by the standard and not by force. Let all our changes be done decently and in order. Thank You for Jesus, the Lamb of Yahweh, the Keeper of the gate. In Jesus’ Name, Amen.`,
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
    `// sov${WEEK} - ${TITLE} (DR-1918).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    '// App lesson row 0d659ae2-e1f8-4ca7-992f-1e07839d23ec, a firewall audit walkthrough; 8.3.4 and 8.3.6 documented, his firewall reported.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
