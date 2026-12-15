// =============================================================================
// sov123-fill - build Sovereign A.I. week 123 as its own file (DR-1830)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:Deuteronomy 25:15}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded a technology newsletter for CIOs
// with one word above it: Lesson. Gmail thread 1a25af58e06225b7. The item is a
// SPONSORED MESSAGE from a data-quality vendor carried in the newsletter, not
// reporting. Its one teaching: a business lets an A.I. speak to its customers
// on records it is only mostly sure of. The lesson never names or promotes the
// vendor and never prints a link.
//
// THE NUMBER. Weeks 114 to 122 were reserved and in flight on the build day
// (reserve/sov114 .. reserve/sov122; sov122 is the parallel reliability
// lesson). This build claimed reserve/sov123 with an empty lease; HELD names
// 114..122 so the strict order gates stay red until they land, and discharge
// themselves when they do.
//
// ONE TEACHING, ONE LESSON (DR-0610). Searched app/src/lib, docs/decisions and
// the open claude/lesson-* branches 2026-12-14. Already taught and NAMED, not
// re-taught: week 52 (the just weight as a validator that checks a file against
// its standard), week 33 (the faithful witness against a tool trained to be
// liked), week 82 (Ahimaaz, the runner with no tidings ready), week 113 (the
// seller in the crowd). DR-1189 (the jobs ledger) and the datasystems course's
// stale-loop flag touch data truth from the operator's side and are not this
// teaching. NEW HERE: the RECORD under a voice that speaks for you - outdated,
// incomplete, and two records for one person in two systems (divers weights in
// one bag) - and what scale does to a small error rate.
//
// WORD FIRST (DR-0127 / DR-0282). Deuteronomy 25:13-15 and Proverbs 20:10, with
// Proverbs 14:5 beside them, frame the hour before a word about any machine.
//
// TRUST BUT VERIFY (DR-0190 / DR-0100 / DR-0076 section 8). The forward is an
// advertisement. REPORTED by the vendor and NOT verified by us: 29 percent of
// technology leaders fully confident in the data under their A.I.; 79 percent
// scaling A.I. across departments or fully integrated; 150 North American
// leaders in retail, banking and fintech; the weak spots named as customer
// contact data and address and location data; the top challenges named as
// outdated records, incomplete data and matching customers across systems. We
// did not read the full survey; it sits behind the vendor's own page. The
// vendor sells the remedy for the worry its survey measures (week 113's seller
// in the crowd), and the lesson says so. ESTABLISHED in principle, plainly: a
// voice that answers from records can only repeat what the records hold. The
// arithmetic of scale (one in a hundred over ten thousand answers) is
// arithmetic, taught as such, not a measurement. MEASURED in this repository:
// the quotation gate's first run read 25,192 quoted spans and found 18 that
// were not the verse they named, all repaired that session
// (app/src/__tests__/quoted-verse-is-the-verse.test.js); one Gmail thread id is
// the key that matches one forward to one record, and two records naming one
// thread fail the build unless the pair is recorded
// (scripts/one-thread-one-record-guard.mjs); Layer 0 says a remembered file
// must be checked to still exist before it is relied on (CLAUDE.md); and
// unknown freshness never reads as fresh (CLAUDE.md, DR-0125). STILL OPEN: we
// have not audited every place this app speaks to a person from a stored
// contact or address record. re-review: 2027-01-25.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 123;
const ADDED = '2026-12-14';
const HELD = [114, 115, 116, 117, 118, 119, 120, 121, 122];
const ID = 'sov123-divers-weights-in-the-bag';
const TITLE = 'Divers weights in the bag - a voice that speaks for you is only as true as the records it reads';

// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov123: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov123: reference does not resolve in the corpus -> "${r}"`);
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

// -----------------------------------------------------------------------------
// The sentences every reader place must carry, so a reader who reads ONE band
// still gets the tiers, the house finding and the date (DR-0795).
// -----------------------------------------------------------------------------
const REVIEW = 're-review: 2027-01-25';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED by a company that sells data cleaning, in its own paid message, and not checked by us: of 150 technology leaders in North America, in stores, banks and money apps, 29 percent said they were fully confident in the data under their A.I., while 79 percent were already spreading A.I. across their departments or had it fully built in; the weakest records were customer contact details and addresses; the top troubles were outdated records, incomplete data and trouble matching one customer across systems. We did not read the full survey. The seller of the cure measured the worry, and we say so. ESTABLISHED, and stated plainly: a voice that answers from records can only repeat what the records hold. The one-in-a-hundred sum is arithmetic, not a measurement. MEASURED in our own house: the gate that checks our quotations read 25,192 of them on its first run and found 18 that were not the verse they named, and all 18 were fixed that day; one email thread is the key that matches one forward to one lesson record, and two records claiming one thread stop the build; our first rule file says a remembered file must be checked before it is trusted; and our site check never reads an unknown date as fresh. STILL OPEN: we have not yet checked every place this app speaks to a person from a stored phone number or address. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. Some things were only told to us. A company that sells data cleaning sent an ad. The ad said only 29 out of 100 leaders were fully sure of their lists. It said 79 out of 100 already let a computer helper talk for them. We did not check those numbers. The company sells the fix, so we are careful. Some things are sure. A helper can only say what its list says. Some things in our own house we counted. Our checker read 25,192 Bible quotes in our lessons. It found 18 that were wrong. We fixed all 18 the same day. Some things are still open. We have not yet checked every place our app talks to a person from a saved phone number or address. We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Reported, not checked by us: an ad from a company that sells data cleaning says only 29 percent of 150 tech leaders are fully confident in their data, while 79 percent are already using A.I. across the company. It says the worst records are phone numbers, emails and addresses, and the top troubles are old records, missing parts and one customer showing up as two. We did not read the whole survey, and the company sells the fix. Sure: a voice that answers from records can only repeat what the records hold. Measured in our own house: our quote checker read 25,192 quotes and found 18 wrong, and we fixed all 18; one email thread matches one lesson record; and our rules say to check an old note before trusting it. Still open: we have not checked every place this app speaks to a person from a saved phone number or address. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Reported by a vendor in a sponsored message, not verified by us: of 150 North American tech leaders in retail, banking and fintech, 29 percent were fully confident in the data powering their A.I., and 79 percent were already scaling it or had it fully integrated; the weak spots were customer contact data and address data; the top problems were outdated records, incomplete data and matching customers across systems. We did not read the full survey, and the vendor sells the fix. Established: a voice that answers from records can only repeat what they hold. The one-in-a-hundred sum is arithmetic, not a measurement. Measured in our repo: the quotation gate's first run read 25,192 spans and found 18 that were not the verse they named, all repaired that session; one thread id is the key that matches one forward to one record, and a second claim on it fails the build; Layer 0 says to verify a remembered file before relying on it; unknown freshness never reads as fresh. Still open: we have not audited every place the app speaks from a stored contact or address record. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. What follows is reported, and we have not verified it. A company that sells data cleaning published, in a paid message, a survey of 150 technology leaders in North America across retail, banking and financial technology. It says that 29 percent were fully confident in the data beneath their A.I., while 79 percent were already extending A.I. across their departments or had fully integrated it; that the weakest records were customer contact details and addresses; and that the principal difficulties were outdated records, incomplete data and the matching of one customer across several systems. We did not read the full survey, and the company sells the remedy for the concern it measured. What is established may be stated plainly: a voice that answers from records can only repeat what those records contain. The sum of one error in a hundred across ten thousand answers is arithmetic, not a measurement. In our own house we measured four things: the gate that checks our quotations read 25,192 of them on its first run and found 18 that were not the verse they named, all corrected the same day; one email thread is the key that matches one forwarded teaching to one record, and a second record claiming it stops the build; our first rule file requires that a remembered file be checked before it is relied upon; and our site check never treats an unknown date as fresh. What remains an open question is whether every place this application speaks to a person from a stored telephone number or address has been examined; it has not yet been. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - when did someone get your name, your age or your address wrong, and how did it feel - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, Proverbs 14:5. Children, ask your mother, your father or a grandparent about a time a company, a school or an office had an old address or a wrong name for them, and what it cost to fix; hear the whole of it before you reply, then retell their story back to them in your own words. Then ask a friend this: where in our lives are we only mostly sure, and speaking as if we were fully sure. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - has anyone ever called you by the wrong name - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, Proverbs 14:5. Children, ask your mom or your dad or your grandma or your grandpa about a letter that went to the wrong house. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: how do we check before we tell. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - what is one thing you said this week that you were only mostly sure of - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, Deuteronomy 25:15. Children, ask your mom, your dad or a grandparent about a time a store, a bank or a school had two different records for them, and which one was right; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: what list do we keep that might be out of date. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if an app texted a thousand people in your name, what would you check first - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, Proverbs 20:10. Children, ask your mom, your dad or a grandparent about a time an automated call or letter said something about them that was not true; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: what do we post or forward that we are only mostly sure of. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - how did a shopkeeper keep accounts true when every record was kept by hand - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Exodus 23:1. Children, ask your parents or your grandparents about a time a record about them was wrong, and how long it took to put right; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: whose name do we speak in, and how sure are we of what we say. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `WHO SENT THIS. Darrell forwarded a technology newsletter for business technology leaders with one word above it: Lesson. The piece he forwarded is not news. It is a paid message from a company that sells data cleaning, carried inside the newsletter. We keep that in view the whole hour, and we do not name or promote the seller.`,
  `THE WORD FIRST. Before a word about anything we build, hear what Yahweh says about the weights in a merchant's bag. {{kjv:Deuteronomy 25:13}} {{kjv:Deuteronomy 25:14}} A merchant with two weights, a great and a small, could buy with one and sell with the other, and every customer would think the scale was honest. Then comes the command, and one word in it matters for this whole week: {{kjv:Deuteronomy 25:15}} Not a mostly just weight. A perfect one, whole, the same weight every time it is set on the scale. Proverbs says what the two weights are in His sight: {{kjv:Proverbs 20:10}}`,
  `And the Word puts the same rule on the mouth that it puts on the scale. {{kjv:Proverbs 14:5}} {{kjv:Exodus 23:1}} A false report does not need a liar behind it. A witness who repeats what he has not checked raises it just the same. The Word explains the Word: the weight in the bag and the word in the mouth are both measures, and both are His.`,
  `WHAT THE MESSAGE SAID. The paid message asks a pointed question: is being mostly confident good enough when A.I. talks to your customers? It reports a survey the seller paid for. Only 29 percent of the technology leaders asked said they were fully confident in the data under their A.I. Yet 79 percent were already spreading A.I. across their departments or had fully built it in. When the A.I. becomes the voice of the company, the message says, mostly confident becomes real risk. It names where the records are weakest: customer phone numbers and emails, and customer addresses. And it names three troubles: records that are out of date, records that are missing parts, and one customer who shows up as two or three different people in different systems.`,
  `WE WEIGH THE MESSENGER FIRST. {{kjv:Proverbs 14:15}} The company that measured the worry sells the cure. We met that pattern in week one hundred thirteen, the seller in the crowd. That does not make the survey false. It does mean the numbers are the seller's report, from 150 leaders the seller chose to ask, and we did not read the full report. We teach the 29 and the 79 as reported, nothing more.`,
  `BUT THE SHAPE UNDER IT IS TRUE, AND WE SAY SO PLAINLY. A voice that answers from records can only repeat what the records hold. That is not a survey finding. It is how every such system works. If the record says a family still lives at the old house, the voice will speak to the old house. If the record is missing a field, the voice will either say nothing or fill the gap with a guess, and a guess spoken in a company's name is a report. If one customer lives in two systems as two people, the voice holds divers weights in one bag. It may tell her one thing on the phone and another in the mail, and both will sound sure.`,
  `THREE KINDS OF FALSE WEIGHT. The outdated record is a weight that was true once. The incomplete record is a weight with a piece broken off. The mismatched record is two weights for one person. None of them needs a dishonest man to put it in the bag. Each one only needs a house that speaks before it checks.`,
  `WHAT SCALE DOES. {{kjv:James 3:5}} A tongue is a little member. A voice that speaks for a whole company is not little. Here is plain arithmetic, not a measurement: a voice that is right ninety-nine times in a hundred, answering ten thousand people a day, says something false to about a hundred people every day, and says it in the company's name, in the same sure tone it uses for the truth. A clerk who was mostly right hurt one customer at a time and could be corrected at the counter. A voice at scale multiplies the small weight by every customer who meets it.`,
  `THE MESSENGER SPEAKS FOR THE ONE WHO SENDS HIM. {{kjv:Proverbs 25:13}} In week eighty-two we watched Ahimaaz run first with nothing to tell, and we do not tell that story again here. This week asks a different question: not whether the runner had news, but whether the record he was handed was true. A voice that speaks for you carries your name. What it says from a stale or broken record, it says as you.`,
  `OUR OWN HOUSE, MEASURED. We hold ourselves to the same weight. The gate that checks the Scripture quoted in our lessons read 25,192 quotations on its first run. It found 18 that were not the verse they named: a lowered capital, a word added, two verses stitched together. That is about seven in ten thousand, more than ninety-nine point nine percent right. We did not call that good enough. All 18 were repaired the same day, and the gate now reads every quotation in every lesson on every build. This lesson's own verses were filled from the Bible text on disk, not typed from memory. One email thread is the key that matches one forward to one lesson record, so two records cannot quietly become two people; a second claim on a thread stops the build unless someone writes down why. Our first rule file says a remembered file must be checked to still exist before it is relied on, because memories describe what was true when they were written. And our site check never treats an unknown date as fresh. That is how a house keeps its weights.`,
  `WHAT IS STILL OPEN. We have not yet checked every place this app speaks to a person from a stored phone number or address. Until we have, we do not claim it. We will look again on the date below.`,
  `THE BRIGHT LINE. Mostly is not a weight Yahweh accepts in the bag. {{kjv:Deuteronomy 25:15}} Do not let any voice speak in your name, to anyone, from a record you have not weighed. If you cannot make the record whole, let the voice say what it does not know, and stop there. {{kjv:Proverbs 14:5}} A faithful witness would rather say I do not know than say a confident thing that is false.`,
  `CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} He is the witness whose word never needs a correction. {{kjv:Revelation 3:14}}`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.

THE WORD FIRST. This lesson is about telling the truth with what we use. Long ago, people bought food by weight. A seller put a stone on one side of a scale. Yahweh said do not keep two stones. {{kjv:Deuteronomy 25:13}} {{kjv:Deuteronomy 25:14}} One big stone and one small stone would trick people. Yahweh wants one true stone. {{kjv:Deuteronomy 25:15}} Perfect means whole. Not almost. Not mostly. Here is how Yahweh feels about two stones. {{kjv:Proverbs 20:10}} The Bible says the same thing about our words. {{kjv:Proverbs 14:5}} And this one says do not pass on a story that is not true. {{kjv:Exodus 23:1}}

THE AD. Darrell sent us an ad. It came from a company that sells a way to clean up lists. The ad talked about big stores and banks. Many of them now have a computer helper that talks to people. The helper reads a list to know who you are. It reads your name. It reads your phone number. It reads where you live.

The ad said only 29 out of 100 leaders were fully sure their lists were right. But 79 out of 100 already let a helper talk for them. The company that sells the fix made those numbers. So we are careful with them. {{kjv:Proverbs 14:15}}

THREE WRONG STONES. A list can be wrong three ways. It can be old. Maybe you moved, and the list still has your old house. It can be missing a part. Maybe it has your name but not your street. It can have you twice. Maybe one list says you are Sam and another list says you are Samuel at a different house. That is like two stones in one bag! The helper reads the list. Then it says what the list says. If the list is wrong, the helper is wrong too. And it sounds very sure.

ONE SMALL FIRE. The Bible says a little fire can burn a big forest. {{kjv:James 3:5}} One wrong word is small. But a helper talks to many, many people. If it is wrong one time in a hundred, and it talks to ten thousand people, that is a hundred people a day who hear something wrong.

A GOOD MESSENGER. When someone speaks for you, they carry your name. {{kjv:Proverbs 25:13}} A good messenger tells the truth. We learned about a fast runner with no news in week eighty-two. This week is about the list the messenger reads.

OUR HOUSE. We check our own lessons too. A checker read 25,192 Bible quotes in our lessons. It found 18 that were not quite right. That is very few! But we fixed all 18 the same day. Now it checks every quote, every time. We did not type the verses in this lesson from memory. We filled them from the Bible on our own computer.

THE MOST IMPORTANT PART. Almost true is not true. Yahweh wants one true stone. {{kjv:Deuteronomy 25:15}} If you are not sure, say I do not know. A true witness does not make things up. {{kjv:Proverbs 14:5}}

JESUS. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} He holds all things together. {{kjv:Colossians 1:17}} Jesus is the true witness. He never needs to be fixed. {{kjv:Revelation 3:14}}

${FACTS.child}

${TALK.child}`;

const YOUTH = `${TITLE}.

THE WORD FIRST. This week is about the records a voice reads before it speaks. Start with a merchant's bag. {{kjv:Deuteronomy 25:13}} {{kjv:Deuteronomy 25:14}} With a big weight and a small weight, a seller could cheat in both directions and still look honest. Yahweh gives one rule instead. {{kjv:Deuteronomy 25:15}} Notice the word perfect. It means whole, the same every time. Not mostly right. Here is how He sees two weights. {{kjv:Proverbs 20:10}} The Bible puts the same rule on our words. {{kjv:Proverbs 14:5}} {{kjv:Exodus 23:1}} You do not have to be a liar to raise a false report. You only have to repeat something you did not check.

THE AD. Darrell forwarded a newsletter for business tech leaders. The part he forwarded was not news. It was a paid ad from a company that sells data cleaning. It asked a good question: is being mostly confident good enough when A.I. talks to your customers?

The ad says only 29 percent of the leaders it asked were fully confident in the data behind their A.I. But 79 percent were already using A.I. across their company. The weakest records were phone numbers, emails and addresses. We do not repeat those numbers as facts. The company that measured the worry sells the cure. We learned to watch for that in week one hundred thirteen. {{kjv:Proverbs 14:15}}

THE PART THAT IS TRUE. Here is what is true no matter who says it. A voice that answers from records can only repeat what the records hold. The ad named three problems. Old records: you moved, but the record did not. Missing parts: the record has your name but not your street, so the voice either skips it or guesses. And one person counted twice: you are in one system as Jordan and another as Jordy at an old address. That last one is two weights in one bag. The voice might tell you one thing by text and another by mail, and both will sound sure. None of these needs a liar. Each one only needs a company that lets the voice speak before anyone checks the list.

WHAT SCALE DOES. {{kjv:James 3:5}} One wrong answer is small. Do the math: a voice that is right 99 times out of 100, talking to 10,000 people a day, tells about 100 people something wrong every day. That is arithmetic, not a measured fact. And it says each wrong thing in the company's name, in the same confident voice.

THE MESSENGER CARRIES YOUR NAME. {{kjv:Proverbs 25:13}} In week eighty-two we met a runner who ran first with no news. This week is not about him. It is about the record the messenger was handed. If it is wrong, the voice is wrong in your name.

OUR HOUSE. We hold our own app to the same rule. Our quote checker read 25,192 Bible quotes in our lessons on its first run. It found 18 that did not match the verse they named. That is more than 99.9 percent right. We still fixed all 18 that same day, and the checker now reads every quote on every build. One email thread matches one lesson record, so the same forward cannot turn into two records without someone noticing. Our rules say an old note must be checked before it is trusted. We have not yet checked every place our app speaks to a person from a saved phone number or address. That is still open.

THE BRIGHT LINE. Mostly is not a weight Yahweh accepts. {{kjv:Deuteronomy 25:15}} Never let a voice speak in your name from a record you have not checked. If the record is not whole, let the voice say I do not know. {{kjv:Proverbs 14:5}}

JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}} and the Eternal Son. {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} He holds all things together. {{kjv:Colossians 1:17}} He is the faithful and true witness. {{kjv:Revelation 3:14}}

${FACTS.youth}

${TALK.youth}`;

const TEEN = `${TITLE}.

THE WORD FIRST. Before any A.I., look at a merchant's bag. {{kjv:Deuteronomy 25:13}} {{kjv:Deuteronomy 25:14}} Two weights let a seller buy heavy and sell light. Every customer still trusts the scale. Yahweh's rule is one weight. {{kjv:Deuteronomy 25:15}} The key word is perfect. It means whole, and the same every time. Not mostly. And here is His verdict on two. {{kjv:Proverbs 20:10}} The same standard covers speech. {{kjv:Proverbs 14:5}} {{kjv:Exodus 23:1}} A false report does not need a liar. Repeating what you never checked is enough.

THE PITCH. Darrell forwarded a newsletter for CIOs. The item was a sponsored message from a data-quality vendor, not reporting. Its headline question is a good one: is mostly confident good enough when A.I. talks to your customers?

The vendor's survey says 29 percent of technology leaders are fully confident in the data powering their A.I., while 79 percent are already scaling A.I. or have it fully integrated. The weakest data, it says, is phone, email and address data. That is exactly what customer-service bots depend on. Weigh the source. {{kjv:Proverbs 14:15}} The company measuring the fear sells the cure. That is the seller in the crowd from week one hundred thirteen. It does not make the survey false. It makes it a vendor's report, from people the vendor chose to ask. We did not read the full survey.

THE STRUCTURE UNDER IT. Here is what is true no matter the source. A system that answers from records can only say what those records hold. The vendor lists three failure modes. Outdated records are a true weight that went stale. Incomplete records are a weight with a piece missing, so the system skips the field or fills it with a guess. Records that do not match across systems are one customer stored as two people with different data. That is divers weights in one bag. A support bot might confirm one address in chat. The billing system mails another. Both sound equally sure.

WHAT SCALE DOES. {{kjv:James 3:5}} Run the math. It is arithmetic, not a measurement. Being right 99 percent of the time across 10,000 chats a day means about 100 wrong answers a day. Each one comes in the company's name, as sure as the right ones. A clerk who was mostly right made one mistake at a time and could fix it at the counter. Automation multiplies the error by the volume.

THE MESSENGER CARRIES YOUR NAME. {{kjv:Proverbs 25:13}} Week eighty-two covered Ahimaaz, the runner with no tidings, and we do not re-teach him here. This week asks an earlier question. Was the record the messenger was handed true?

OUR HOUSE. We apply the same standard to ourselves. The quote gate's first run read 25,192 quotes in our lessons. It found 18 that were not the verse they named: lowered capitals, added words, two verses stitched together. That is about 99.93 percent right. We did not accept it. All 18 were fixed that day, and the gate now runs on every build. The verses in this lesson were filled from the KJV on disk, not typed from memory. Matching: one email thread id is the key that maps one forward to one record. A second record claiming the same thread fails the build unless the pair is written down. Staleness: our first rule file says to check that a remembered file still exists before trusting it. Our site check never treats an unknown date as fresh. Still open: we have not checked every screen where the app speaks to a person from a saved phone number or address.

THE BRIGHT LINE. Mostly is not a weight Yahweh accepts. {{kjv:Deuteronomy 25:15}} No voice speaks in your name from a record you have not weighed. When the record is not whole, the honest answer is I do not know. {{kjv:Proverbs 14:5}}

JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} He is the faithful and true witness, whose record never needs a patch. {{kjv:Revelation 3:14}}

${FACTS.teen}

${TALK.teen}`;

const SENIOR = `${TITLE}.

THE WORD FIRST. Before anything is said about the tools of our day, consider the merchant's bag as the law of Moses regards it. {{kjv:Deuteronomy 25:13}} {{kjv:Deuteronomy 25:14}} A trader who carried two weights, a heavy and a light, could buy by the one and sell by the other, and every customer would continue to trust a scale that was quietly dishonest. Against this Yahweh sets a single standard. {{kjv:Proverbs 20:10}} And He states it positively, with a word that governs the whole of this hour. {{kjv:Deuteronomy 25:15}} The weight is to be perfect: whole, consistent, the same each time it is laid upon the scale. Not a weight that is mostly just. The Word then applies the same standard to the mouth that it applies to the balance. {{kjv:Proverbs 14:5}} {{kjv:Exodus 23:1}} It is worth observing that a false report requires no deliberate liar. A witness who repeats what he has never examined raises it just as surely. Scripture is its own interpreter here: the weight in the bag and the word in the mouth are both measures, and both belong to Him.

THE OCCASION. Darrell forwarded a newsletter written for those who lead technology in businesses. The item he sent is not reporting. It is a paid message from a company that sells data cleaning, carried within the newsletter, and we shall neither name nor commend that company. Its question is nonetheless a fair one: is a business that is mostly confident in its records entitled to let an A.I. speak to its customers?

The message reports a survey the company commissioned. It says that only 29 percent of the technology leaders asked were fully confident in the data beneath their A.I., while 79 percent were already extending A.I. across their departments or had fully integrated it. It names the weakest records as customer contact details and addresses, the very information on which personal service depends. Before weighing the figures we weigh the messenger. {{kjv:Proverbs 14:15}} The company that measured the concern sells its remedy, the pattern of the seller in the crowd taught in week one hundred thirteen. That does not render the survey false, but it does make its figures the seller's report, drawn from respondents the seller chose, and we did not read the full report.

WHAT IS TRUE BENEATH IT. One thing, however, may be stated without hesitation, because it is not a survey finding but the nature of every such system: a voice that answers from records can only repeat what those records contain. The message names three defects. An outdated record is a weight that was once true and is no longer. An incomplete record is a weight with a piece broken from it, and a voice reading it must either fall silent or supply a guess, and a guess spoken in a company's name is a report. A record that fails to match across systems is one customer kept as two, each with its own particulars. That is divers weights in a single bag. The voice may confirm one address by telephone while the billing office writes to another, and both will be delivered with equal assurance.

WHAT SCALE DOES. {{kjv:James 3:5}} Consider the arithmetic, which is arithmetic and not a measurement. A voice that is right ninety-nine times in a hundred, answering ten thousand people a day, will tell roughly a hundred of them something untrue every day, each in the company's name and in the same confident tone it uses for the truth. A clerk at a counter who was mostly accurate erred with one customer at a time and could be corrected on the spot. A voice multiplied across a whole clientele multiplies the light weight with it.

THE MESSENGER BEARS HIS MASTER'S NAME. {{kjv:Proverbs 25:13}} In week eighty-two we followed Ahimaaz, who ran first with nothing to tell, and that account is not repeated here. The present question lies further upstream: whether the record placed in the messenger's hand was true. Whatever a voice says from a stale or broken record, it says as the one who sent it.

OUR OWN HOUSE. We hold ourselves to the same weight. The gate that examines the Scripture quoted in our lessons read 25,192 quotations on its first run and found 18 that were not the verse they named: a capital lowered, a word added, two verses joined as one. That is a rate of accuracy above ninety-nine point nine percent. It was not accepted as sufficient. All 18 were corrected that same day, and the gate now reads every quotation on every build. The verses in this lesson were filled from the Bible text kept on our own disk, not written from memory. One email thread serves as the key that matches one forwarded teaching to one record, so that one source cannot silently become two; a second record claiming the same thread halts the build unless the reason is written down. Our first rule file requires that a remembered file be checked before it is relied upon, since memory describes what was true when it was recorded. And our site check never treats an unknown date as fresh. We have not yet examined every place this application speaks to a person from a stored telephone number or address, and until we have, we make no claim about it.

THE BRIGHT LINE. Mostly is not a weight that Yahweh accepts in the bag. {{kjv:Deuteronomy 25:15}} Let no voice speak in your name, to anyone, from a record you have not weighed. Where the record cannot be made whole, let the voice confess what it does not know and stop there. {{kjv:Proverbs 14:5}} A faithful witness would rather say I do not know than speak a confident falsehood.

THE CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} He is the faithful and true witness, whose testimony has never required correction. {{kjv:Revelation 3:14}}

${FACTS.senior}

${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a technology newsletter for business leaders with one word: Lesson. The item was a paid message from a company that sells data cleaning, asking whether mostly confident is good enough when A.I. talks to customers.
THE WORD FIRST. {{kjv:Deuteronomy 25:15}} Beside it stand the two weights Yahweh hates, {{kjv:Proverbs 20:10}} and the witness He trusts: {{kjv:Proverbs 14:5}}
THE TEACHING. A voice that speaks for you can only repeat what its records hold. An outdated record, an incomplete record, and one customer kept as two are three false weights, and scale multiplies each of them in your name.
THE BRIGHT LINE. Mostly is not a weight Yahweh accepts. No voice speaks in your name from a record you have not weighed; where the record is not whole, it says what it does not know.
THE TIERS. REPORTED by the seller, not checked by us: 29 percent fully confident, 79 percent scaling, 150 leaders asked. ESTABLISHED: a voice repeats its records. MEASURED in our house: 18 of 25,192 quotations wrong on the first run and all 18 fixed, one thread to one record, a remembered file checked before it is trusted. STILL OPEN: every place this app speaks from a stored phone number or address. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 123, because a house that runs its own voice answers for every record it speaks from.
CLOSE. Jesus, the Lamb of Yahweh and the Eternal Son, is the faithful and true witness.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 123 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One record about you that is out of date somewhere. One place you speak, post or forward something you are only mostly sure of. One check you will make before you speak for someone else. {{kjv:Deuteronomy 25:15}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Deuteronomy 25:15}} {{kjv:Proverbs 20:10}} {{kjv:Proverbs 14:5}} {{kjv:Exodus 23:1}} {{kjv:James 3:5}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own house.
First, read Deuteronomy 25:13-16 and Leviticus 19:35-36. Write one sentence on why the Word says perfect and just, and not only just.
Second, read Proverbs 14:5, 14:25 and Exodus 23:1. Write one sentence on how a person can raise a false report without meaning to lie.
Third, read James 3:2-6. Write one sentence on what changes when one tongue speaks to thousands.
And one reading on how this course weighs things. The survey figures are a seller's report and were not checked. That a voice repeats its records is established. Our own house was measured. Whether every place this app speaks from a stored record has been checked is still open.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the record. Choose one list you keep - contacts, a family calendar, a church roll, a customer file - and name the day you will check it.
Two: the match. Look for one person who appears twice in two places, and decide which record is true.
Three: the voice. Name one thing that speaks in your name - an auto-reply, a reminder, a group text - and what record it reads.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Check the list you chose, and mark every entry that is old, missing a part, or doubled.
Fix what you can. Where you cannot, write I do not know beside it instead of a guess.
Turn off or correct one thing that speaks in your name from a record you have not weighed.
At the end of the week, answer three questions to the person who is asking. What was out of date? What was doubled? What did you stop saying until you were sure?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lesson, over a paid message about A.I. speaking to customers, answered from the Word.`,
    `The hour opens at Deuteronomy 25:13-15 and Proverbs 20:10, before any word about machines.`,
    `The word perfect in Deuteronomy 25:15 set against the phrase mostly confident.`,
    `Proverbs 14:5 and Exodus 23:1: a false report needs no liar, only a witness who did not check.`,
    `The seller's survey taught as the seller's report, with Proverbs 14:15 and week 113's seller in the crowd named.`,
    `Three false weights in plain words: the outdated record, the incomplete record, and one person kept as two.`,
    `James 3:5 and plain arithmetic on what scale does to a small error rate, taught as arithmetic.`,
    `Proverbs 25:13: a voice that speaks for you carries your name; week 82's runner named and not re-taught.`,
    `Our own house measured: 18 of 25,192 quotations wrong on the first run, and all 18 fixed the same day.`,
    `One thread, one record: how this app keeps one source from silently becoming two.`,
    `A remembered file checked before it is trusted, and an unknown date never read as fresh.`,
    `The bright line for any family or business: no voice speaks in your name from a record you have not weighed.`,
    `Jesus confessed as the Lamb of Yahweh, the Eternal Son, and the faithful and true witness (Revelation 3:14).`,
    `The reported, the established, the measured and the still open told apart in every reader place, with a dated re-review.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Deuteronomy 25:15',
      title: 'The birthday cards',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A woman who ran a small bakery decided to send every customer a birthday card with a free cupcake. She had two lists, one from her old order book and one from her new phone app, and she merged them in an evening. The cards went out. A week later a man came in holding two cards, one for Robert and one for Bob, each with a different birthday. Then a mother came in to say her son had received a card at the house they had left three years ago, and the new family had eaten his cupcake. The baker laughed, gave them both a cupcake on the spot, and that night sat down with both lists and a cup of coffee. She found forty people who were two people, and twenty addresses that were old. The next year she sent fewer cards, and every one went to the right house. Her daughter asked why she had not just sent them all again. She said a card in my name should know who it is talking to.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Exodus 23:1',
      title: 'The reminder that kept calling',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A clinic set up an automatic phone voice to remind patients of their visits and of bills that were due. It was friendly, polite and very sure of itself. An elderly man received a call every week saying he owed money for a visit. He had paid it months before. His payment had been recorded under his name spelled one way, and the bill sat under his name spelled another way, so the system believed he was two people, one who had paid and one who had not. Every call was in the clinic's name. He grew frightened and stopped coming in at all. When his daughter finally called the office, a clerk found the two records in ten minutes and joined them. The clinic's director apologized in person. Then she asked her staff a question that changed how they worked: how many other people is our voice frightening right now, in our name, from a record no one has looked at? They stopped the calls until they knew.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What does Deuteronomy 25:15 command about weights?',
        options: ['A mostly just weight is enough', 'A perfect and just weight, a perfect and just measure', 'Use whatever weight the buyer asks for'],
        answer: 1,
        explain: 'Perfect means whole and the same every time. The Word does not accept a weight that is only mostly just, which is the heart of this week.',
      },
      {
        q: 'According to Proverbs 20:10, how does Yahweh regard divers weights and divers measures?',
        options: ['As a clever business practice', 'As alike abomination to Him', 'As acceptable if no one notices'],
        answer: 1,
        explain: 'Two weights in one bag let a seller cheat while looking honest. This week compares that to one customer kept as two records in two systems.',
      },
      {
        q: 'What kind of source was the forwarded message?',
        options: ['Independent news reporting', 'A paid message from a company that sells data cleaning', 'A government study'],
        answer: 1,
        explain:
          'It was a sponsored message. Its survey figures are the seller’s report, which we did not verify, and the seller sells the remedy for the worry it measured (Proverbs 14:15).',
      },
      {
        q: 'What is established no matter who says it?',
        options: ['Every company has bad data', 'A voice that answers from records can only repeat what the records hold', 'A.I. always tells the truth'],
        answer: 1,
        explain: 'That is how every such system works. If the record is old, missing a part, or doubled, the voice repeats the error with the same confidence.',
      },
      {
        q: 'Which of these is NOT one of the three false weights the lesson names?',
        options: ['An outdated record', 'A record kept in a locked drawer', 'One customer kept as two people in two systems'],
        answer: 1,
        explain: 'The three are the outdated record, the incomplete record, and the mismatched record. A record kept safely is not a false weight.',
      },
      {
        q: 'What does Exodus 23:1 add about a false report?',
        options: [
          'Only a deliberate liar raises one',
          'Thou shalt not raise a false report, so repeating what you did not check can raise one',
          'False reports do not matter if they are small',
        ],
        answer: 1,
        explain: 'A false report needs no dishonest man behind it. A witness, or a machine, that repeats an unchecked record raises it just the same.',
      },
      {
        q: 'A voice is right 99 times in 100 and answers 10,000 people a day. About how many hear something false each day?',
        options: ['One', 'About a hundred', 'None, because 99 percent is good enough'],
        answer: 1,
        explain:
          'One percent of 10,000 is 100. That is arithmetic, not a measurement, and it shows what scale does to a small error rate (James 3:5: a little fire kindles a great matter).',
      },
      {
        q: 'When our quotation gate first ran, what did it find and what did we do?',
        options: [
          '18 of 25,192 quotations were not the verse they named, and all 18 were fixed the same day',
          'Nothing was wrong',
          'We decided 99.9 percent was good enough and left them',
        ],
        answer: 0,
        explain: 'More than 99.9 percent right was not counted as good enough. The gate now checks every quotation on every build.',
      },
      {
        q: 'Why does Proverbs 25:13 belong in this lesson?',
        options: ['Because a messenger who speaks for you carries your name', 'Because snow is cold', 'Because messengers should always run fast'],
        answer: 0,
        explain:
          'A faithful messenger refreshes those who send him. A voice that speaks for a family or a business carries their name, so what it says from a broken record it says as them.',
      },
      {
        q: 'What is the bright line of this week?',
        options: [
          'Use A.I. only when you are 79 percent sure',
          'No voice speaks in your name from a record you have not weighed; where the record is not whole, it says I do not know',
          'Never keep any records at all',
        ],
        answer: 1,
        explain:
          'Mostly is not a weight Yahweh accepts (Deuteronomy 25:15). A faithful witness will not lie (Proverbs 14:5), and Jesus is the faithful and true witness (Revelation 3:14).',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Deuteronomy 25:13-15 and Proverbs 20:10 aloud before you say one word about any computer. Then ask the room: what is the difference between a just weight and a perfect and just weight?
MINUTES 0 TO 12 - THE BAG AND THE MOUTH. Deuteronomy 25:13, 14 and 15; Proverbs 20:10. Then Proverbs 14:5 and Exodus 23:1: the same rule on speech, and a false report that needs no liar.
MINUTES 12 TO 22 - THE MESSAGE AND ITS MESSENGER. A paid message, not news. The 29 and the 79 are the seller's report. Proverbs 14:15, and name week 113's seller in the crowd.
MINUTES 22 TO 36 - THREE FALSE WEIGHTS. The outdated record, the incomplete record, one person kept as two. A voice repeats its records. Draw two weights in one bag beside two records for one customer.
MINUTES 36 TO 46 - WHAT SCALE DOES. James 3:5. Do the arithmetic on the board: one in a hundred across ten thousand a day. Proverbs 25:13: the messenger carries the sender's name. Name week 82's runner and do not re-teach him.
MINUTES 46 TO 60 - OUR HOUSE AND THE BRIGHT LINE. 18 of 25,192 quotations, all fixed. One thread, one record. A remembered file checked before it is trusted. What is still open. The bright line, Deuteronomy 25:15. Close with John 1:29, John 3:16, Hebrews 1:8, Colossians 1:17 and Revelation 3:14.
WHAT NOT TO DO. Do not teach the survey figures as fact; they are a seller's report. Do not name or promote the seller. Do not say this app has checked every record it speaks from; that is still open. Do not re-teach week 82, week 52 or week 113. Do not put a link on the board.`,
    talkingPoints: [
      `Thou shalt not have in thy bag divers weights, a great and a small (Deuteronomy 25:13).`,
      `A perfect and just weight, a perfect and just measure (Deuteronomy 25:15).`,
      `Divers weights, and divers measures, both of them are alike abomination (Proverbs 20:10).`,
      `A faithful witness will not lie (Proverbs 14:5).`,
      `Thou shalt not raise a false report (Exodus 23:1).`,
      `The simple believeth every word (Proverbs 14:15).`,
      `How great a matter a little fire kindleth (James 3:5).`,
      `A faithful messenger to them that send him (Proverbs 25:13).`,
      `The faithful and true witness (Revelation 3:14).`,
    ],
    discussionPrompts: [
      `Where is a record about you out of date right now?`,
      `When has a company spoken to you from a wrong record, and how did it feel?`,
      `What speaks in your name - an auto-reply, a reminder, a group text - and what does it read?`,
      `When is I do not know the most honest answer a voice can give?`,
      `Who chose the people a survey asked, and who paid for it?`,
      `What would perfect, not mostly, look like for one list you keep?`,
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
// Refuse to write a lesson that fails its own measures
// -----------------------------------------------------------------------------
const { fourBandFaults, fk, words, overlapOf, FOUR_BANDS } = await import('../app/src/__tests__/fixtures/four-band-ladder.js');
const adultWords = words(filled.lesson);
console.log(`sov123: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov123: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov123: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov123: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov123: refusing to write a lesson that fails the four-band ladder');
}

const refs = filled.anchor.ref
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);
for (const r of refs) verseText(r);

const out = writeSovLessonFile({
  module: filled,
  added: ADDED,
  held: HELD,
  header: [
    `// sov${WEEK} - ${TITLE} (DR-1866).`,
    '// GENERATED by scripts/sov123-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.',
    '// Gmail thread 1a25af58e06225b7, a sponsored message in a CIO newsletter; the survey figures are the vendor’s report.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov123: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov123: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
