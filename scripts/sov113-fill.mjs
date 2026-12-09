// =============================================================================
// sov113-fill - build Sovereign A.I. week 113 and splice it into the catalog
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:Acts 19:36}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded a daily business newsletter
// (issue dated 2026-12-04, its lead item on the week's encryption scare) into
// the lesson lane with ONE WORD above it: Lesson. Gmail thread
// `1a24625d17277cf9`. Built 2026-12-08. The sponsor blocks, links, bylines and
// the publisher's footer were removed before it reached this lane.
//
// THE NUMBER. Weeks 104 to 112 were each held on origin (reserve/sov104 ..
// reserve/sov112) by lanes still open as pull requests. This build claimed
// reserve/sov113 with an empty-value lease and took the next free week, as
// the week-111 lane did; HELD_IN_FLIGHT in sovereign-ai-class.test.js names the
// gap until those weeks land.
//
// ONE TEACHING, ONE LESSON (DR-0610). lesson-already-built.mjs --thread found
// nothing; --subject matched only common words. The nearest week is 102 (He
// shall not be afraid of evil tidings, DR-1739): the heart that is fixed when a
// flaw is reported, and a finder praising its own find. This week takes up what
// it did not: a rumor, a report and a measured fact arriving in the same week
// and sorted apart; the seller in the crowd; the strategic call that is not a
// tactical emergency; and a house moving its own keys early, without panic.
// The same newsletter's opening item (a chip maker's chief executive before
// the Senate) is already taught in ll310, ll319 and ll321, and its consumer
// item (a candy maker buying a protein bar maker) is a separate teaching; both
// are left out. A news digest built in parallel (its own thread) was told to
// leave this lab finding to this week.
//
// WORD FIRST (DR-0127 / DR-0282). Acts 19 (the uproar at Ephesus, raised by a
// trade with something to sell and quieted by a clerk who said do nothing
// rashly) and Nehemiah 6 (a report, answered by what was actually done, and
// the wall kept building) frame the hour before a word about encryption.
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). ESTABLISHED, stated plainly:
// Peter Shor showed in 1994 that a large enough quantum computer could break
// RSA, and the same method reaches elliptic-curve keys; NIST published its
// first post-quantum standards in 2024; a key-agreement secret recorded today
// can be read later if the underlying math falls (harvest now, read later);
// AES with a 256-bit key is not broken by Shor's method; moving a large
// system's keys takes years. REPORTED, by a forwarded newsletter, every week
// event and figure, taught as reported and never as measured: the rumor that
// an A.I. lab had broken RSA-2048; the lab's paper describing a theoretical
// flaw in post-quantum schemes and no immediate threat to today's; the
// security agency's statement urging a faster move; a vendor chief
// executive's posts and his company's share price; the sources who said
// RSA-2048 had not been broken; an expert's strategic-not-tactical framing;
// the bitcoin and quantum-stock moves. The lab named is the maker of the model
// that helped write this lesson; the lesson says so. MEASURED in this
// repository on 2026-12-08: the store signing key is RSA-2048 on a 25-year
// certificate (app/src/lib/store-signing.js); direct messages agree their keys
// by ECDH on P-256 and encrypt with AES-256-GCM (app/src/lib/dm-encryption.js);
// passkeys register ES256 and RS256 (app/src/lib/webauthn.js); no post-quantum
// algorithm is named anywhere in app/src; the site deploys to Cloudflare Pages
// (.github/workflows/deploy-cloudflare-pages.yml). STILL OPEN: whether a
// visitor's connection to the site is post-quantum today, and the house's plan
// and date for moving these three keys. That code is NOT changed here; a
// cryptography change is its own decision record. re-review: 2027-01-15.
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

const WEEK = 113;
const ID = 'sov113-do-nothing-rashly';
const TITLE = 'Do nothing rashly - a rumor, a report and a measured fact in the encryption panic, and keys moved early without fear';

// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov113: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov113: reference does not resolve in the corpus -> "${r}"`);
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
const REVIEW = 're-review: 2027-01-15';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. ESTABLISHED, and stated plainly: since 1994 it has been known that a large enough quantum computer could break RSA, and the same method reaches elliptic-curve keys; the first post-quantum standards were published in 2024; a secret recorded today can be read later if the math under it falls; a 256-bit AES key is not broken by that method; and moving a large system's keys takes years. REPORTED, by one forwarded newsletter, and taught as reported: the rumor, the lab's paper, the agency's warning, the vendor's posts and share price, the sources who said RSA-2048 still stands, the expert's words, and the market moves. MEASURED in our own files: the store signing key is RSA-2048 on a twenty-five-year certificate; direct messages agree their keys on the P-256 curve and lock the words with AES-256; passkeys sign with P-256 or RSA; no post-quantum method is named anywhere in the app. STILL OPEN: whether a visitor's connection to our site is post-quantum today, and our plan and date for moving the three keys. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. Some things are sure. A very strong new kind of computer could someday open some of today's locks. New locks are already made. We looked at our own app. We found three old locks. One locks the app's updates. One locks private notes. One helps you sign in. None of them is a new lock yet. The news from that week came from one letter, so we call it news, not sure. Two things are still open. Is the road to our app on a new lock? When will we change our three locks? We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Sure: a big enough quantum computer could break the math under RSA and elliptic-curve keys; new post-quantum standards came out in 2024; and a message copied today could be read later if its lock breaks. Reported, by one newsletter, so we call it reported: the rumor, the lab's paper, the agency's warning, the vendor's posts and its stock, and the market moves. Measured in our own files: our store signing key is RSA-2048, our private messages use the P-256 curve with AES-256, and passkeys use P-256 or RSA. None is post-quantum yet. Still open: whether the connection to our site is post-quantum today, and when we will move our keys. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Established: Shor's algorithm (1994) breaks RSA and elliptic-curve math on a large enough quantum computer; NIST published post-quantum standards in 2024; harvest now, read later is a real threat; AES-256 holds. Reported, by one newsletter: the rumor, the paper, the agency statement, the CEO's posts and stock, the anonymous sources, and the market moves. Measured in our repo: an RSA-2048 store signing key on a twenty-five-year certificate, P-256 key agreement with AES-256-GCM for direct messages, and ES256 or RS256 passkeys. No post-quantum algorithm in the app yet. Still open: whether our site's connections are post-quantum, and the plan and date to migrate. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. That a sufficiently large quantum computer could break RSA and elliptic-curve keys has been known since 1994; that the first post-quantum standards were published in 2024; that a secret recorded now may be read later; and that a 256-bit AES key withstands that attack, are established. The week's rumor, the laboratory's paper, the agency's warning, the vendor's statements and share price, the unnamed sources and the market movements are reported by one forwarded newsletter and are taught as reported. What the lesson says of the house is traced to its own files: a store signing key of RSA-2048 on a twenty-five-year certificate, private messages whose keys are agreed on the P-256 curve and whose words are locked with AES-256, and passkeys that sign with P-256 or RSA. No post-quantum method appears in the app. Whether a visitor's connection to the site is already post-quantum, and when the house will move its three keys, remain open questions. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - when you hear scary news, how do you tell a rumor from what really happened - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, Acts 19:36. Children, ask your mother, your father or a grandparent about a time a frightening story spread through the family, the church or the town, and what turned out to be true; hear the whole of it before you reply, then retell their story back to them in your own words. Then ask a friend this: what are we storing up now for a day we can see coming. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - when you hear a scary story at school, how can you find out if it is true - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, Acts 19:36. Children, ask your mom or your dad or your grandma or your grandpa about a time they heard a scary story that was not true. What did they do? Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: what can we get ready now, before we need it. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - when something scary is all over your feed, who do you check with before you believe it - and listen all the way to the end before you correct anything; have them retell the answer in their own words, then teach them one verse, Acts 17:11. Children, ask your mom, your dad or a grandparent about a time a rumor went around and someone made a quick choice they later wished they had waited on; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: who gains if we panic about this. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if a headline says your phone's security is broken, what would you want to read before you change anything - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, Nehemiah 6:8. Children, ask your mom, your dad or a grandparent about a time a salesperson used a scare to sell them something, and what they wish they had asked; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: what lock in our lives would we be sorry to find old on the day it is tested. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - what alarm in your own lifetime turned out to be smaller than it sounded, and what one turned out to be real - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Genesis 41:36. Children, ask your parents or your grandparents about a time the family prepared early for something hard and was glad of it; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: which of our preparations are we putting off because no one is shouting yet. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson. The Word opens it, and no word about encryption stands
// above that frame.
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a daily business newsletter into this lane with ONE WORD typed above it: Lesson. Its lead story was a week of alarm about the locks that guard the internet. Within five days the same question was told three ways: as a rumor, as a report, and as a measured fact. This lesson is about telling those three apart under pressure, and about what a steward does next. The newsletter's other stories, and its advertising, are left out.`,
  `THE WORD FIRST, IN EPHESUS. Long before any of this, a city filled with noise. A silversmith at Ephesus made shrines for the city's idol, and when Paul's preaching began to turn people away from idols, the silversmith gathered the men of his trade and told them plainly what was at stake: {{kjv:Acts 19:25}} Their alarm was real, and so was their interest. The whole city rushed into the theatre, and the record describes what a panic looks like from the inside: {{kjv:Acts 19:32}} Many voices, one fear, and most people not even sure why they were there.
Then the town clerk stood up. He did not deny that something was happening. He weighed what was actually known, and he said: {{kjv:Acts 19:36}} Quiet is not the same as doing nothing. The clerk went on to name the proper road: the courts were open, and a real complaint could be brought there. Quiet means doing the right thing in the right order.`,
  `THE WORD FIRST, ON THE WALL. Nehemiah was rebuilding the wall of Jerusalem when an open letter arrived. It carried a report, and it named a witness: {{kjv:Nehemiah 6:6}} Nehemiah did not argue with a rumor by raising his voice. He answered it with what was actually being done: {{kjv:Nehemiah 6:8}} And he named what the report was for: {{kjv:Nehemiah 6:9}} The point of the panic was to stop the work. His answer was to keep building.
Those two scenes carry this whole lesson. Sort what is said from what is so. Notice who gains from the noise. Then keep doing the right work, in order, without haste and without delay.`,
  `WHAT THE WEEK LOOKED LIKE, AS IT WAS REPORTED. Everything in this section comes from one forwarded newsletter, and we teach it as reported, not measured. Early in the week a rumor spread that an artificial intelligence lab had broken RSA-2048, one of the main locks that keep internet traffic private. Then the lab published its own paper. It said its system had found a weakness in theory in some of the new post-quantum locks, the ones built to replace today's, and no immediate threat to the locks in use now. Two days later the national security agency said that leading technology companies had told it A.I. had found flaws in present-day systems after all, and it urged government and business to move faster to post-quantum locks. Large firms signed a joint statement agreeing. One of them was a security company whose chief executive posted that anything using RSA or elliptic-curve locks could be assumed at risk, that this was not a drill, and that his company's software was the answer. Its shares rose more than thirteen percent in a day, to a record. Later, unnamed sources told a financial paper that RSA-2048 had not been broken. A cryptography professor said it was reasonable to guess the labs had found a real weakness in at least one elliptic-curve system. A former agency security chief called it a strategic call to arms, not a tactical emergency, and told people not to cancel their weekend plans. Bitcoin fell as much as thirteen percent, and quantum computing stocks jumped, though the warnings were not really about quantum machines at all.
One more thing must be said plainly. The lab named in these reports is the company that makes the model that helped write this lesson. We say so, so that its interest is weighed like anyone else's.`,
  `THREE KINDS OF WORD. A rumor is a claim with no source you can check. It travels because it frightens, and it grows as it goes. A report is a claim with a named source: a paper, a statement, a person who says, I saw this. A report can be true or false, but it can be checked, and it should be checked against its own source, not against what others said about it. A measured fact is something you can hold up yourself: a number read from the real thing, a line in your own files, a test that passes or fails.
The rumor that week said the lock was broken. The lab's own paper said something smaller and stranger. The agency's report said something larger than the paper. Each was a different kind of word, and each deserved a different response. The noble listeners at Berea are the pattern: {{kjv:Acts 17:11}} They did not reject what they heard, and they did not swallow it. They went to the source, daily, and checked.`,
  `WHO HAS SOMETHING TO SELL. The silversmith at Ephesus was not wrong that his trade was in danger. He was wrong to make the city's fear serve his trade. In that week, a security company warned of danger and offered its product as the cure, and its shares went up. That does not make the warning false. The newsletter itself asked the fair question: is this real, or is it motivated reasoning? The steward's habit is simple. When someone tells you to be afraid, ask what they gain if you are. Then weigh their words with that in view, and look for a witness who gains nothing either way. Quantum companies' shares jumped on warnings that were not about quantum machines. Bitcoin fell on fear that A.I. could break it. A crowd that does not know why it came together will pay for that confusion somewhere.`,
  `WHAT IS ESTABLISHED. Under the noise, some things are not in doubt. In 1994 the mathematician Peter Shor showed that a large enough quantum computer could break RSA, and the same method reaches the elliptic-curve locks that guard most of the web today. Because that has been known for decades, new locks have been designed to resist it. The first official post-quantum standards were published in 2024. Not every lock is in danger the same way. The keys that two machines agree on in the open, and the signatures that prove who sent something, rest on the math that is exposed. The locks that scramble the words themselves, such as AES with a 256-bit key, are not broken by Shor's method.
And there is a danger that does not wait for the break. Someone can copy locked messages today, store them, and read them on the day the math falls. This is called harvest now, read later. It means that for a secret that must stay secret for years, the day to move is before the break, not after.`,
  `STRATEGIC, NOT TACTICAL. The former agency chief's words are the clerk's words in modern dress. A tactical emergency means drop everything tonight. A strategic call means change course now and keep at it until it is done. Panic treats every warning as tonight's fire, and so it burns out, buys the first thing offered, and stops. The Word names that haste for what it is: {{kjv:Proverbs 19:2}} Knowledge first, then the step.
Joseph is the pattern for the other half. He did not panic over the famine he saw coming, and he did not wait for it either. He stored ahead, year by year: {{kjv:Genesis 41:35}} {{kjv:Genesis 41:36}} And Jesus gave the reason for watching even when the hour is not known: {{kjv:Luke 12:39}} No one can tell you the day the old locks fall. That is exactly why a household with secrets to keep moves early, steadily, and without fear.`,
  `OUR OWN HOUSE, MEASURED, NOT PAINTED. We did not ask whether the internet is safe. We opened our own files and looked at our own locks. There are three. The key that signs this app's store updates is RSA-2048, made in the browser, on a certificate meant to last twenty-five years. Private direct messages agree a shared key between two people on the P-256 elliptic curve, then lock the words with AES-256. Passkeys, used to sign in, sign with P-256 or, as a fallback, with RSA. Not one of these is post-quantum, and no post-quantum method is named anywhere in the app.
What that means is different for each. The words of a message are locked with AES-256, which holds. But the key that unlocks them was agreed on an elliptic curve, so a message copied today could be read on the day that curve falls. That is harvest now, read later, met in this house. The store key is a signature: a break would let a forger sign a false update after that day, and the key is meant to live for twenty-five years, longer than any of the timelines in the week's news. The passkey signatures are checked at each sign-in and can be registered again.
This lesson does not change that code. A change to how a house keeps its keys is its own decision, written down and tested by itself. What this lesson does is name the exposure honestly, so that the move can be planned. Two edges are still open. The site is served through the same company whose chief executive said this was not a drill, and whether a visitor's connection to it is post-quantum today is still open. And the house's plan and date for moving its three keys is still open.`,
  `WHAT IS NEW HERE. One teaching, one lesson. Week one hundred two taught the heart that is fixed when a flaw is reported, and the finder who praises its own find. This week takes up what that one did not: a rumor, a report and a measured fact arriving in the same week, the seller in the crowd, the call that is strategic and not tactical, and a house that measures its own locks and moves them early.`,
  `THE BRIGHT LINE. Strong locks are good stewardship. They are not what keeps the house. {{kjv:Psalms 127:1}} The watchman is right to watch, and to change the locks before the thief comes; and it is Yahweh who keeps the city.`,
  `IT IS HIS HAND. The silversmiths cried for an idol that could not keep anything. The One we trust is not made with hands. He is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands for ever, {{kjv:Hebrews 1:8}} the One by whom all things consist. {{kjv:Colossians 1:17}} Fear is not His voice. His voice says be quiet, and do the next right thing.`,
  `FOUR THINGS FOR THE HOUSE. One: sort every alarming claim into rumor, report or measured fact before you act on it, and check a report against its own source. Two: ask who gains from your fear, and look for a witness who gains nothing. Three: measure your own locks; name each key, what it guards and how long it must last. Four: move early and steadily, starting with the secrets that must stay secret longest, without haste and without delay.`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
WHO SENT THIS. Darrell sent us a letter from the news. He wrote one word on top. The word was Lesson. The letter told about a scary week. People were afraid that the locks on the internet were broken. Some of the story was true. Some of it was not.
THE WORD FIRST. Long ago there was a city called Ephesus. A man there made little silver idols. He sold them for money. Paul told people about Jesus, and they stopped buying idols. So the silver man got scared. He called his friends together. He said this. {{kjv:Acts 19:25}} He was afraid for his money.
Soon the whole city was yelling. Everyone ran to one big place. But most of them did not know why. {{kjv:Acts 19:32}} Some yelled one thing. Some yelled another. That is what fear does.
Then a wise man stood up. He was the town clerk. He told them to calm down. {{kjv:Acts 19:36}} Be quiet. Do not rush. Think first.
THE WALL. Another time, a man named Nehemiah was building a wall. Some men did not want the wall built. They sent him a letter. It said people were saying bad things about him. {{kjv:Nehemiah 6:6}} Nehemiah wrote back. He said it was not true. {{kjv:Nehemiah 6:8}} Then he said why they sent it. They wanted him to be afraid and stop working. {{kjv:Nehemiah 6:9}} But Nehemiah did not stop. He kept building.
WHAT ARE LOCKS ON THE INTERNET. When you send a note on a computer, it goes a long way. Many people could peek at it. So computers put a lock on it. The lock is made of hard math. Only the right key can open it.
THE SCARY WEEK. Here is what the news letter said. First, a story ran fast. It said a smart computer helper had broken one of the biggest locks. That was a rumor. A rumor is a story with no one to check it with.
Then the people who made the smart helper wrote a paper. It said the helper found a small weak spot. But the weak spot was in some new locks, not the old ones. And it was only an idea so far.
Then a big safety office spoke. It said to start changing to new locks soon. A man who sells locks for computers said this is not a drill. He also said, buy my locks. Lots of people bought his company's stock. Later, people said the big old lock was still not broken.
THREE KINDS OF NEWS. So there are three kinds of news. A rumor is a story with no one to check. A report is a story that says who it came from. You can check it. A fact is something you can see and count for yourself.
The people in a town called Berea did this well. When they heard something new, they checked it every day. {{kjv:Acts 17:11}} Be like them. Check before you believe.
WHO GETS SOMETHING. The silver man wanted people to be scared, so they would buy his idols. Some people today want you scared, so you will buy their thing. That does not mean they are lying. But ask this. Who gets something if I am scared?
WHAT IS TRUE. Some things are true for sure. People know a very strong new kind of computer could open some old locks someday. So smart people made new locks. They are ready now.
And here is something sneaky. A thief could copy a locked note today. He could keep it in a box. Then one day, when he gets a new key, he could open it. So it is wise to change to new locks early.
DO NOT RUSH. DO NOT WAIT. The Bible says rushing without knowing is wrong. {{kjv:Proverbs 19:2}} But waiting too long is wrong too. Joseph knew a hungry time was coming. So he saved food early. {{kjv:Genesis 41:35}} {{kjv:Genesis 41:36}} He did not panic. He did not wait. He got ready.
Jesus told a story about a thief. If you knew when the thief would come, you would watch. {{kjv:Luke 12:39}} We do not know when. So we get ready now.
A GAME TO PLAY. Here is a game. When you hear big news, hold up one finger if it is a rumor. Hold up two if it is a report. Hold up three if it is a fact you can see. Then ask, who told you? Ask a grown-up to help you check.
OUR OWN HOUSE. We looked at our own app. We found three locks. One lock keeps the app's updates safe. One lock keeps private notes between friends safe. One lock helps you sign in. All three are good locks. But none of them is a new lock yet. So we wrote that down. We did not change them today. Changing a lock is a big job. We will plan it with care.
YAHWEH KEEPS THE CITY. Good locks are good. But locks do not keep us safe. {{kjv:Psalms 127:1}} Yahweh keeps the city.
JESUS IS THE LAMB. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} {{kjv:John 3:16}} His throne lasts forever. {{kjv:Hebrews 1:8}} He holds everything together. {{kjv:Colossians 1:17}} He is not afraid. He tells us to be quiet and do the next right thing.
FOUR THINGS TO DO. Ask if it is a rumor, a report or a fact. Ask who gets something if you are scared. Look at your own locks. Get ready early, calm and steady.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
WHO SENT THIS. Darrell forwarded a business newsletter with one word on top: Lesson. Its main story was a week when people panicked about the locks that keep the internet private. In five days, one question showed up as a rumor, then a report, then a fact. This lesson is about telling those apart, and about what to do after.
THE WORD FIRST. In the city of Ephesus, a silversmith made little shrines for the city's idol. When Paul's preaching turned people away from idols, sales dropped. So he called his fellow workers together and said: {{kjv:Acts 19:25}} His fear was real, and so was his interest. The whole city rushed into the theatre, shouting. {{kjv:Acts 19:32}} Most of the crowd did not even know why they were there.
Then the town clerk stood up and calmed them: {{kjv:Acts 19:36}} He did not say nothing was wrong. He said, think first, and use the right road. The courts were open if anyone had a real complaint.
Nehemiah faced the same thing while rebuilding Jerusalem's wall. His enemies sent an open letter with a report in it: {{kjv:Nehemiah 6:6}} He answered with what was really happening: {{kjv:Nehemiah 6:8}} And he saw what the letter was for: {{kjv:Nehemiah 6:9}} They wanted him scared so the work would stop. He kept building.
WHAT ENCRYPTION IS. When you message a friend, your words travel through many machines. Encryption scrambles them so only the right key can unscramble them. The locks most of the internet uses, called RSA and elliptic-curve, are built on math problems that normal computers would take ages to solve.
THE WEEK, AS REPORTED. All of this comes from one newsletter, so we call it reported. First a rumor raced around that an A.I. lab had cracked RSA-2048, one of the biggest locks. Then the lab posted its own paper. It said its A.I. had found a weakness in theory in some of the new post-quantum locks, and no immediate threat to today's locks. Then the national security agency said tech companies had told it A.I. found flaws in today's systems after all, and it told everyone to switch to new locks faster. A security company's CEO posted that this was not a drill and pointed people to his company's software. Its stock jumped more than thirteen percent. Later, unnamed sources said RSA-2048 had not been broken. A former agency security chief said it was a call to start moving, not an emergency, and told people to keep their weekend plans. Bitcoin dropped. Quantum computing stocks jumped, even though the warnings were not really about quantum machines.
One honest note: the lab in this story makes the A.I. model that helped write this lesson. We say that so you can weigh its interest too.
RUMOR, REPORT, FACT. A rumor has no source you can check. A report names its source, so you can go read it yourself. A fact is something you can measure. That week, the rumor said the lock was broken. The lab's paper said something smaller. The agency said something bigger than the paper. The people of Berea had the right habit: {{kjv:Acts 17:11}} They did not just believe or ignore. They checked the source every day.
WHO WANTS YOU SCARED. The silversmith needed a scared city to protect his business. Today, a company can warn about danger and also sell the fix. That does not make the warning false. The newsletter itself asked whether some of it was motivated reasoning. So ask: who gains if I panic? Then find someone who gains nothing either way.
WHAT IS ACTUALLY TRUE. Some things are settled. Back in 1994, a mathematician named Peter Shor showed that a big enough quantum computer could break RSA and elliptic-curve math. That is why new post-quantum locks were designed, and the first official standards came out in 2024. Not every lock is equally at risk. The part that scrambles your actual words, like AES with a 256-bit key, holds up. The part that sets up the key between two devices is the weak spot.
Here is the sneaky part. Someone can copy locked messages now, save them, and read them later when the math finally breaks. People call it harvest now, read later. That is why the time to switch is before the break.
STRATEGIC, NOT AN EMERGENCY. An emergency means drop everything tonight. A strategic call means change direction now and keep going until it is done. Panic is like cramming the night before. It burns out fast. The Word warns about that kind of rush: {{kjv:Proverbs 19:2}} Learn first, then move.
Joseph is the example. He saw a famine coming and did not freak out or wait. He saved up, year after year: {{kjv:Genesis 41:35}} {{kjv:Genesis 41:36}} Jesus said the same about a thief: {{kjv:Luke 12:39}} You do not know the hour. So you get ready now.
YOUR OWN LOCKS. Think about your own accounts. Do you use the same password everywhere? Do you have sign-in codes turned on? You do not need to panic about quantum computers. But you can start, this week, on the locks you control.
OUR OWN HOUSE. We checked our own app's code. We found three locks. The key that signs the app's updates is RSA-2048, made to last twenty-five years. Private messages set up their key on an elliptic curve called P-256, then lock the words with AES-256. Passkeys sign in with P-256 or RSA. None of them is post-quantum yet. For messages, that means a copy taken today might be readable someday. For the update key, it means a forger might someday sign a fake update, and that key is meant to last longer than any timeline in the news. We did not change the code in this lesson. Changing how a house keeps its keys is its own decision. But now it is named and can be planned.
THE BRIGHT LINE. Good locks are good work. They are not what keeps us safe. {{kjv:Psalms 127:1}} Yahweh keeps the city.
IT IS HIS HAND. The crowd at Ephesus shouted for an idol that could not protect anything. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne lasts forever, {{kjv:Hebrews 1:8}} the One who holds all things together. {{kjv:Colossians 1:17}}
FOUR THINGS. Sort the news into rumor, report or fact. Ask who gains from your fear. Check your own locks. Start early and keep steady.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
WHO SENT THIS. Darrell forwarded a business newsletter with one word above it: Lesson. Its lead was the week the internet's encryption seemed to be breaking. Inside five days the same claim arrived as rumor, then report, then measurement. The skill this lesson teaches is sorting those under pressure, and then acting like a steward instead of a crowd.
THE WORD FIRST. At Ephesus, Demetrius the silversmith built a business on shrines for the local idol. Paul's preaching cut into sales, so he rallied his trade: {{kjv:Acts 19:25}} Real threat, real self-interest, all in one speech. The city flooded the theatre: {{kjv:Acts 19:32}} A crowd running on fear, most of it clueless about why.
The town clerk broke it up without denying anything: {{kjv:Acts 19:36}} His point was process. If there was a real case, the courts were open. Quiet is not passive. It is doing the right thing in the right order.
Nehemiah got the same treatment while rebuilding Jerusalem's wall. An open letter cited an unnamed crowd and one named witness: {{kjv:Nehemiah 6:6}} He replied with the facts on the ground: {{kjv:Nehemiah 6:8}} And he named the goal behind the report: {{kjv:Nehemiah 6:9}} The panic was meant to stop the work. He kept building.
THE CRYPTO BASICS. Most internet security leans on public-key cryptography. RSA rests on how hard it is to factor huge numbers. Elliptic-curve cryptography rests on a different hard problem on curves. These handle two jobs: agreeing on a shared secret key between two machines, and signing things to prove who sent them. Then a symmetric cipher such as AES uses that shared key to encrypt the actual data.
THE WEEK, AS REPORTED. Treat all of this as reported, since it comes from one newsletter. A rumor claimed a frontier A.I. lab had cracked RSA-2048. The lab then published a paper: its A.I. had found a theoretical flaw in some post-quantum schemes, with no immediate threat to current encryption. Two days later the NSA said leading tech companies had flagged that A.I. found flaws in present-day systems, and it urged an accelerated move to post-quantum cryptography. Big firms co-signed. A security company's CEO posted that anything on RSA or elliptic curves should be assumed at risk, said it was not a drill, and pitched his product. His stock hit a record, up over thirteen percent. Unnamed sources then told a financial paper that RSA-2048 had not been compromised. A Columbia cryptographer said it was reasonable to guess a practical elliptic-curve weakness had been found. A former NSA cybersecurity chief called it a strategic call to arms, not a tactical emergency. Bitcoin fell as much as thirteen percent. Quantum stocks spiked on warnings that were mainly about A.I.
Full disclosure: the lab here is the maker of the model that helped write this lesson. Weigh its interest like anyone's.
RUMOR, REPORT, MEASUREMENT. A rumor has no checkable source. A report names one, so you read the source itself, not someone's summary of it. A measurement is something you produce from the real system. That week the rumor overclaimed, the lab's paper claimed less, and the agency claimed more than the paper. Different words, different weight. The Bereans are the model: {{kjv:Acts 17:11}} Open, not gullible. They went to the primary text, daily.
FOLLOW THE INCENTIVE. Demetrius was not wrong about his trade. He was wrong to turn a city's fear into his marketing. A vendor who warns and sells in the same breath may still be right, but the incentive goes on the scale. The newsletter itself raised motivated reasoning. So ask who profits if you panic, and look for a source with no stake.
WHAT IS ESTABLISHED. In 1994 Peter Shor published a quantum algorithm that factors large numbers and solves the elliptic-curve problem efficiently on a big enough quantum computer. That breaks RSA and ECC key agreement and signatures. AES-256 is not broken by Shor; the best known quantum attack only weakens it, and 256-bit keys stay strong. NIST published its first post-quantum standards in 2024. And the attack does not need to happen today to matter: harvest now, decrypt later means traffic recorded now can be opened once the math falls.
STRATEGIC VS TACTICAL. Tactical means tonight. Strategic means a new heading you hold until you arrive. Panic turns every strategic warning into a tactical one, then quits. {{kjv:Proverbs 19:2}} Knowledge first, then motion. Joseph read the coming famine strategically and stockpiled over years: {{kjv:Genesis 41:35}} {{kjv:Genesis 41:36}} Jesus gave the logic for preparing without a date: {{kjv:Luke 12:39}}
HOW TO MIGRATE, IN ORDER. First, inventory every key: what algorithm, what it protects, how long it must stay secret. Second, rank by lifetime: the longer a secret must last, the sooner it moves, because of harvest now, decrypt later. Third, plan for hybrid: run a classic and a post-quantum method together during the change, so a flaw in the new one is not a disaster. Fourth, ship, test and record each move as its own decision.
A FIVE-STEP CHECK. Use it on the next scary headline. Who said it? Where is the source? What does the source itself say? Who gains if you panic? What is one calm step you can take this week? Write the answers down. Then act on the last one.
OUR OWN REPO. We measured our own code. The store signing key is RSA-2048 on a twenty-five-year self-signed certificate. Direct messages run ECDH on P-256 to agree a pair key, then AES-256-GCM for the text. Passkeys register ES256, with RS256 as a fallback. No post-quantum algorithm appears anywhere in the app. Risk by item: messages are the harvest-now case, since copied ciphertext plus public keys could be opened later. The store key is a signature whose life outruns every timeline in the news. Passkeys can be re-registered. We changed none of it in this lesson, because a crypto change deserves its own decision and tests.
THE BRIGHT LINE. Crypto is stewardship, not salvation. {{kjv:Psalms 127:1}} Yahweh keeps the city.
IT IS HIS HAND. The theatre shouted for an idol that guarded nothing. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands forever, {{kjv:Hebrews 1:8}} the One in whom all things hold together. {{kjv:Colossians 1:17}}
FOUR THINGS. Classify the claim before you react. Weigh the incentive. Inventory your own keys. Migrate early, longest-lived secrets first, steady and calm.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
WHO SENT THIS. Darrell forwarded a daily business newsletter with the single word Lesson written above it. Its principal story concerned a week of public alarm over the methods that keep communication on the internet private. Within five days one question was presented as rumor, then as report, then as measured fact, and the newsletter's readers were left to sort them. This lesson concerns that sorting, and the conduct of a steward once it is done.
THE WORD FIRST. At Ephesus a silversmith named Demetrius prospered by making shrines for the city's idol. When the apostle's preaching began to turn the people from idols, he assembled the craftsmen of his trade and spoke candidly: {{kjv:Acts 19:25}} His alarm was genuine, and so was his interest in it. The city rushed into the theatre, and Luke records the condition of a frightened multitude with great exactness: {{kjv:Acts 19:32}}
It was the town clerk who restored order, and he did so without pretending that nothing had occurred. Having weighed what was known, he counselled: {{kjv:Acts 19:36}} He then directed them to the lawful remedy: the courts were open, and any genuine complaint might be brought there. Quietness in his sense was not inaction. It was right action taken in its proper order.
Nehemiah met the same device while restoring the wall of Jerusalem. An open letter reached him, citing common talk and naming a witness: {{kjv:Nehemiah 6:6}} He replied with the plain facts of the work: {{kjv:Nehemiah 6:8}} And he discerned the purpose of the report: {{kjv:Nehemiah 6:9}} The alarm was intended to halt the building. He continued to build.
HOW THE INTERNET KEEPS A SECRET. Most private communication on the internet depends upon two families of mathematical locks, known as RSA and elliptic-curve cryptography. They are used to agree upon a shared key between two machines that have never met, and to sign messages so that their origin can be proven. A second kind of cipher, of which AES is the best known, then uses the agreed key to conceal the message itself.
THE WEEK, AS IT WAS REPORTED. What follows is drawn from a single forwarded newsletter and is taught as report, not as measurement. Early in the week a rumor spread that an artificial intelligence laboratory had broken RSA-2048, one of the principal locks in use. The laboratory then published its own paper, which described a theoretical weakness in certain of the new post-quantum methods intended to replace today's, and stated that present-day encryption faced no immediate threat. Two days later the national security agency announced that leading technology companies had informed it that artificial intelligence had found flaws in present-day systems, and urged government and industry to hasten the transition to post-quantum methods. Several large firms endorsed that call. The chief executive of one security company wrote publicly that anything relying on RSA or elliptic curves might be presumed at risk, that this was not a drill, and that his company's products were the remedy; its shares rose by more than thirteen percent in a day, to a record. Unnamed sources afterward told a financial newspaper that RSA-2048 had not been broken. A professor of cryptography judged it reasonable to suppose that a practical weakness had been found in at least one elliptic-curve system. A former head of the agency's cybersecurity work described the moment as a strategic call to arms and not a tactical emergency. The price of bitcoin fell sharply, and the shares of quantum computing firms rose, although the warnings concerned artificial intelligence more than quantum machines.
It must also be said that the laboratory named in these reports is the maker of the model that assisted in preparing this lesson. The fact is stated so that its interest may be weighed with everyone else's.
RUMOR, REPORT AND FACT. A rumor is a claim without a source that can be examined; it travels because it alarms, and it enlarges as it travels. A report is a claim with an identifiable source, and it ought to be weighed against that source itself rather than against the commentary upon it. A measured fact is something one can establish oneself, from the thing in question. In that week the rumor claimed more than the laboratory's paper, and the agency's statement claimed more than the paper as well. Each called for a different response. The Jews of Berea showed the right disposition: {{kjv:Acts 17:11}} They neither dismissed what they heard nor accepted it on hearing; they examined it at its source, and did so daily.
THE INTEREST OF THE SPEAKER. Demetrius was correct that his trade was endangered. His fault lay in enlisting a city's fear in the service of his trade. When a firm warns of a danger and offers its own product as the cure in the same breath, the warning is not thereby false, but the interest belongs in the balance. The newsletter itself raised the question of motivated reasoning. The prudent course is to ask who benefits if one is alarmed, and to seek a witness who benefits from neither answer.
WHAT IS ESTABLISHED. Certain matters lie beyond dispute. In 1994 the mathematician Peter Shor demonstrated that a sufficiently large quantum computer could break RSA, and the same method applies to elliptic-curve keys. For that reason new methods have long been in preparation, and the first official post-quantum standards were published in 2024. The ciphers that conceal the message itself, such as AES with a 256-bit key, are not broken by Shor's method. And there is a danger that does not await the breaking of the locks: messages may be copied and stored today and read on the day the mathematics yields. For any secret that must be kept for many years, the time to change the lock is therefore before the breach and not after it.
STRATEGIC, NOT TACTICAL. A tactical emergency requires that everything be set aside tonight. A strategic summons requires a change of course now, maintained until the course is completed. Alarm confuses the two, spends itself in a night, purchases whatever is first offered, and then subsides. Scripture names the fault: {{kjv:Proverbs 19:2}} Joseph is the pattern of the alternative. Foreseeing a famine, he neither despaired nor delayed, but laid up provision through the years of plenty: {{kjv:Genesis 41:35}} {{kjv:Genesis 41:36}} And our Lord supplied the reason for vigilance when the hour is unknown: {{kjv:Luke 12:39}}
AN ILLUSTRATION FROM ORDINARY LIFE. A household that keeps important papers in an old strongbox need not rush out on the evening a neighbor reports a burglary down the street. But it would do well to find out which papers are in the box, how long each must be kept safe, and whether a better box is to be had; and then to move the most valuable papers first, over the following weeks, without either fright or forgetting.
OUR OWN HOUSE. The house's own files were examined. It holds three such locks. The key that signs the application's store updates is RSA-2048, on a certificate intended to remain valid for twenty-five years. Private messages between members agree their shared key upon the P-256 elliptic curve and conceal their words with AES-256. Passkeys used for signing in employ P-256, or RSA as a fallback. None is post-quantum, and no post-quantum method is named anywhere in the application. The messages are the case of a secret copied now and read later. The signing key's intended life exceeds every timeline mentioned in that week's reports. The passkeys can be enrolled again. This lesson does not alter any of that code; a change in how the house keeps its keys is a decision in its own right, to be recorded and tested on its own. Whether a visitor's connection to the site is already post-quantum, and when the house will move its three keys, remain open questions.
THE BRIGHT LINE. All of this is faithful stewardship, and none of it is the foundation. {{kjv:Psalms 127:1}} The watchman is right to keep his watch, and it is Yahweh who keeps the city.
IT IS HIS HAND. The theatre at Ephesus cried for an idol that could keep nothing. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son whom the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne endures for ever, {{kjv:Hebrews 1:8}} and the One in whom all things consist. {{kjv:Colossians 1:17}}
FOUR THINGS FOR THE HOUSE. Sort every alarming claim into rumor, report or fact before acting upon it. Weigh the interest of the one who speaks. Examine your own locks and how long each must hold. And move early and steadily, the longest-kept secrets first, without haste and without delay.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a daily business newsletter with ONE WORD typed above it: Lesson. Its lead story was a week of alarm over the locks that keep the internet private.
THE WORD FIRST. Acts 19:36 opens the hour - a town clerk quieting a city that a silversmith's trade had stirred up - with Nehemiah 6:8 beside it - a report answered by what was actually being done, and the wall kept building. {{kjv:Acts 19:36}} {{kjv:Nehemiah 6:8}}
THE TEACHING. A rumor has no source to check; a report names one, and is checked against it; a measured fact is read from the real thing. Ask who gains from your fear. Some things are settled: a large enough quantum computer could break today's RSA and elliptic-curve keys, new standards exist, and a secret copied today can be read later. So the call is strategic, not tactical: measure your own keys, and move them early, steadily, without panic.
THE BRIGHT LINE. No lock keeps the city. {{kjv:Psalms 127:1}}
THE TIERS. ESTABLISHED: Shor's 1994 result, the 2024 standards, harvest now and read later, AES-256 holding. REPORTED, by one newsletter: the rumor, the paper, the agency's warning, the vendor's posts and stock, the market moves. MEASURED: our store key is RSA-2048, our messages agree keys on P-256, our passkeys sign with P-256 or RSA, and nothing in the app is post-quantum yet. STILL OPEN: whether our site's connections are post-quantum, and our plan and date to move. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 113, because a house that keeps its own data keeps its own keys.
CLOSE. {{kjv:John 1:29}} Jesus, the Lamb of Yahweh and the Eternal Son, is not the author of fear.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 113 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One alarm you heard this month, sorted: rumor, report or fact. Who would gain if you panicked over it. One lock of your own you will check this week, and how long it must hold. {{kjv:Acts 19:36}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Acts 19:36}} {{kjv:Nehemiah 6:8}} {{kjv:Acts 19:32}} {{kjv:Acts 19:25}} {{kjv:Acts 17:11}} {{kjv:Proverbs 19:2}} {{kjv:Genesis 41:36}} {{kjv:Luke 12:39}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own life.
First, read Acts 19:23-41. Mark what the silversmith said was at stake, what the crowd knew, and what road the town clerk pointed to. Write one sentence on a fear someone tried to sell you.
Second, read Nehemiah 6:1-9. Write down what the letter reported, who it named as a witness, and how Nehemiah answered.
Third, read Genesis 41:33-36. Write down what Joseph stored, when he stored it, and why.
And one verification reading, because this course works this way. That a large enough quantum computer could break RSA and elliptic-curve keys is established. The week's events are reported by one newsletter. Our own three keys are measured from our files. Whether our site's connections are post-quantum, and when we will move our keys, is still open.`,
    plan: `PLAN. Decide four steps before the week starts, and decide who hears them.
One: the sort. Take one alarming claim you heard lately and name it rumor, report or fact, and name its source.
Two: the interest. Write who gains if you are afraid of it, and find one witness who gains nothing either way.
Three: the locks. List three locks you keep - a password, a bank sign-in, a phone backup - and how long each must stay safe.
Four: the move. Choose the one that must last longest and set a date to strengthen it.
Then name the person who will ask you about all four on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Strengthen one lock: turn on a second sign-in step, change one reused password, or move one old secret somewhere safer.
Teach the verse at a meal: ye ought to be quiet, and to do nothing rashly. Ask a child how they tell a rumor from a fact.
At the end of the week, answer three questions to the person who is asking. What did you sort? Whose interest did you weigh? What lock did you move?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lesson, over a business newsletter, answered from the Word.`,
    `The hour opened at Ephesus, Acts 19:36, before any word about encryption.`,
    `Acts 19:25 and 19:32: a trade's real interest, and a crowd that knew not why it came.`,
    `Nehemiah 6:6-9: a report with a named witness, answered with what was actually done, and the wall kept building.`,
    `Three kinds of word told apart: rumor, report and measured fact.`,
    `The Berean habit (Acts 17:11): check a report against its own source, daily.`,
    `Follow the interest: ask who gains from your fear, and find a witness who gains nothing.`,
    `What is established: Shor's 1994 result, the 2024 post-quantum standards, and AES-256 holding.`,
    `Harvest now, read later, and why a long-kept secret moves before the break (Luke 12:39).`,
    `Strategic, not tactical: no haste (Proverbs 19:2), no delay (Genesis 41:35-36).`,
    `A migration in order: inventory, rank by lifetime, run old and new together, record each move.`,
    `Our own app measured: an RSA-2048 store key, P-256 message keys, P-256 or RSA passkeys, nothing post-quantum yet.`,
    `The model's maker named as the lab in the news, so its interest is weighed too.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, and Psalms 127:1 for the bright line.`,
    `The established, the reported, the measured and the still open told apart in every reader place, with a dated re-review.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Acts 17:11',
      title: 'The prayer chain and the bank letter',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. On a Tuesday night the church prayer chain carried a request that was not quite a prayer. Someone had heard that the bank holding the building fund was about to fail. By Wednesday morning three members had called the treasurer, and one wanted the whole fund pulled out in cash that day.
The treasurer was an old bookkeeper who did not hurry. She asked each caller the same question: who said it, and where did they read it? Nobody knew. So she found the one thing that was written down, a notice the bank had mailed to its customers, and read it at the Wednesday meeting. It said the bank was changing owners and that deposits were insured up to a stated limit. The fund was over that limit by a small amount.
The board did not pull the money out that day. Over the next two months they opened a second account at another bank and moved the part above the limit, step by step, with two signatures each time. A deacon said afterward that the rumor had been wrong and the risk had been real, and that the trick was to answer the rumor with the letter and the risk with a plan.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Luke 12:39',
      title: 'The new safe and the old key',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A small accounting office read a frightening article one morning about thieves who could open older office safes. That afternoon a salesman called, mentioned the article by name, and offered a new safe at a price that would only last until Friday. The owner bought it the same day and felt better.
Nobody made a list of what the office actually kept, or where. The new safe held the checkbooks. But the old safe stayed in the back room, holding years of client records nobody had thought about, and its key still hung on a nail by the door, where it had always been.
A year later the back room was broken into. The new safe was never touched. The old one was opened with its own key. The owner said afterward that the article had been right about the danger, and the salesman had been right about the safe, and he had still lost what mattered, because he had bought before he had looked. He kept a list after that, and he started it with whatever had to stay safe the longest.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What did the town clerk at Ephesus tell the crowd in Acts 19:36?',
        options: ['To run to the temple', 'To be quiet, and to do nothing rashly', 'To ignore the danger completely'],
        answer: 1,
        explain:
          'He did not deny that something was happening. He told them to be quiet and to do nothing rashly, and he pointed them to the proper road, the courts, for a real complaint.',
      },
      {
        q: 'According to Acts 19:25, what was the silversmith worried about?',
        options: ['The weather', 'That his trade, by which he and the craftsmen had their wealth, was in danger', 'That the city wall was falling'],
        answer: 1,
        explain:
          'His alarm was real, and so was his interest. A warning from someone who gains by your fear may still be true, but the interest belongs on the scale.',
      },
      {
        q: 'What is the difference between a rumor and a report?',
        options: [
          'A rumor is always false and a report is always true',
          'A rumor has no source you can check; a report names a source you can check it against',
          'There is no difference',
        ],
        answer: 1,
        explain:
          'A report can be right or wrong, but it can be checked, and it should be checked against its own source rather than against what others said about it.',
      },
      {
        q: 'How did Nehemiah answer the open letter in Nehemiah 6:8?',
        options: ['He stopped building to defend himself', 'He said there were no such things done, and kept building', 'He sent a bigger army'],
        answer: 1,
        explain:
          'He answered the report with what was actually being done, and he saw that its purpose was to make the workers afraid so the work would stop (Nehemiah 6:9).',
      },
      {
        q: 'What did the lab’s own paper say, as the newsletter reported it?',
        options: [
          'That RSA-2048 was broken that day',
          'That it found a weakness in theory in some post-quantum methods, and no immediate threat to today’s encryption',
          'That encryption no longer matters',
        ],
        answer: 1,
        explain: 'The rumor said more than the paper did. Going to the source, like the Bereans in Acts 17:11, showed a smaller and different claim.',
      },
      {
        q: 'What has been established since 1994?',
        options: [
          'That a large enough quantum computer could break RSA and elliptic-curve keys',
          'That all encryption is already broken',
          'That quantum computers can never be built',
        ],
        answer: 0,
        explain: 'Peter Shor showed it in 1994. That is why new post-quantum standards were designed, and the first ones were published in 2024.',
      },
      {
        q: 'What does harvest now, read later mean?',
        options: [
          'Farmers should store grain',
          'Someone can copy locked messages today and read them on the day the math under the lock falls',
          'Passwords expire every harvest season',
        ],
        answer: 1,
        explain:
          'It is why a secret that must stay secret for years should move to a stronger lock before the break, like the goodman of the house who would have watched had he known the hour (Luke 12:39).',
      },
      {
        q: 'What is the difference between a strategic call and a tactical emergency?',
        options: [
          'A strategic call means change course now and keep at it; a tactical emergency means drop everything tonight',
          'They mean the same thing',
          'A strategic call means do nothing',
        ],
        answer: 0,
        explain:
          'Panic turns every warning into tonight’s fire and then quits. Joseph stored ahead steadily, year by year (Genesis 41:35-36), without haste (Proverbs 19:2) and without delay.',
      },
      {
        q: 'Which of our app’s three locks is the clearest case of harvest now, read later?',
        options: ['The passkeys', 'The private direct messages, whose key is agreed on an elliptic curve', 'None of them'],
        answer: 1,
        explain:
          'The words are locked with AES-256, which holds, but the key that unlocks them was agreed on the P-256 curve. A copy taken today could be read on the day that curve falls.',
      },
      {
        q: 'According to Psalms 127:1, what is the bright line over all of this?',
        options: [
          'Strong enough locks keep any house safe',
          'Unless Yahweh keeps the city, the watchman wakes in vain',
          'Only experts should care about security',
        ],
        answer: 1,
        explain:
          'Changing the locks before the thief comes is good stewardship. It is Yahweh who keeps the city, and Jesus, the Lamb of Yahweh, is not the author of fear.',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Acts 19:36 and Nehemiah 6:8 aloud before you say one word about any computer. Then hold up a padlock and ask the room: how would you know if this lock were broken?
MINUTES 0 TO 12 - EPHESUS AND THE WALL. Acts 19:25 and 19:32: a trade's interest and a crowd that knew not why it came. Acts 19:36: be quiet, do nothing rashly, use the proper road. Nehemiah 6:6-9: a report with a named witness, answered with what was being done, and the work kept going.
MINUTES 12 TO 24 - THE WEEK AS REPORTED. Walk through the rumor, the paper, the agency, the vendor, the sources and the expert. Say every time that it is reported by one newsletter. Say plainly that the lab named is the maker of the model that helped write this lesson.
MINUTES 24 TO 36 - THREE KINDS OF WORD AND THE INTEREST. Rumor, report, measured fact. The Bereans (Acts 17:11). Who gains from your fear.
MINUTES 36 TO 48 - WHAT IS SETTLED AND HOW TO MOVE. Shor's 1994 result, the 2024 standards, AES-256 holding, harvest now and read later. Strategic, not tactical: Proverbs 19:2, Genesis 41:35-36, Luke 12:39.
MINUTES 48 TO 60 - OUR HOUSE AND HIS HAND. Our three measured keys and the two open edges. Psalms 127:1 for the bright line. John 1:29, John 3:16, Hebrews 1:8 and Colossians 1:17. Give the four household habits and the week's assignment.
WHAT NOT TO DO. Do not tell the room the internet is broken, and do not tell them nothing is wrong; teach the tiers. Do not state the week's events as measured; they are reported. Do not mock the vendor or the agency; weigh them. Do not say our keys have been changed; they have not, and the plan is still open. Do not teach the chip maker's hearing or the snack maker's purchase here; those are other lessons. Do not let the machinery stand over the Word; the Word frames the hour.`,
    talkingPoints: [
      `Ye ought to be quiet, and to do nothing rashly (Acts 19:36).`,
      `By this craft we have our wealth: weigh the interest (Acts 19:25).`,
      `The more part knew not wherefore they were come together (Acts 19:32).`,
      `It is reported, and Gashmu saith it: a report names its witness (Nehemiah 6:6).`,
      `There are no such things done as thou sayest (Nehemiah 6:8).`,
      `They made us afraid, that the work be not done (Nehemiah 6:9).`,
      `Searched daily, whether those things were so (Acts 17:11).`,
      `He that hasteth with his feet sinneth (Proverbs 19:2).`,
      `Laid up for store, against the years of famine (Genesis 41:35-36).`,
      `Had he known what hour the thief would come, he would have watched (Luke 12:39).`,
      `Strategic, not tactical: move early, steadily, without fear.`,
      `The watchman wakes in vain unless He keeps the city (Psalms 127:1).`,
    ],
    discussionPrompts: [
      `What alarm have you heard lately, and was it a rumor, a report or a fact?`,
      `When has someone used your fear to sell you something?`,
      `Who in your life gains nothing either way, and could be your second witness?`,
      `What secret of yours must stay safe the longest?`,
      `What preparation are you putting off because no one is shouting yet?`,
      `How does Psalms 127:1 change the way you think about locks and watchmen?`,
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
console.log(`sov113: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov113: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov113: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov113: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov113: refusing to splice a lesson that fails the four-band ladder');
}

// -----------------------------------------------------------------------------
// Splice
// -----------------------------------------------------------------------------
const OPEN = 'export const SOVEREIGN_AI_MODULES = [';
let src2 = readFileSync(CATALOG, 'utf8');
let end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
if (end2 < 0) throw new Error('sov113: could not find the end of SOVEREIGN_AI_MODULES');

if (src2.includes(ID)) {
  if (!process.argv.includes('--rebuild')) throw new Error(`sov113: ${ID} is already in the catalog; pass --rebuild to replace it`);
  const from = src2.indexOf(`  {\n    "id": "${ID}"`);
  if (from < 0) throw new Error('sov113: the id is in the file but not as a module literal; refusing to rebuild');
  const withComma = src2.indexOf('\n  },', from);
  const atArrayEnd = src2.indexOf('\n  }\n];', from);
  const ends = [
    withComma >= 0 && withComma < end2 ? { at: withComma, len: '\n  },'.length, back: 0 } : null,
    atArrayEnd >= 0 && atArrayEnd < end2 ? { at: atArrayEnd, len: '\n  }'.length, back: ','.length } : null,
  ]
    .filter(Boolean)
    .sort((a, b) => a.at - b.at);
  if (!ends.length) throw new Error('sov113: could not find the end of the existing block; refusing to rebuild');
  const { at: closeAt, len, back } = ends[0];
  const excised = src2.slice(from, closeAt + len);
  if (excised.split('"id":').length - 1 !== 1) {
    throw new Error(`sov113: the block to excise holds ${excised.split('"id":').length - 1} ids, expected 1; refusing to rebuild`);
  }
  src2 = src2.slice(0, from - back) + src2.slice(closeAt + len);
  end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
  if (end2 < 0) throw new Error('sov113: the array is not closed after excising; refusing to rebuild');
  if (src2.includes(ID)) throw new Error('sov113: the id survived the excision; refusing to rebuild');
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
if (after.length !== before.length + 1) throw new Error(`sov113: week count went ${before.length} -> ${after.length}, expected exactly one more`);
if (before.includes(WEEK)) throw new Error(`sov113: week ${WEEK} is already taken`);
if (after[after.length - 1] !== WEEK) throw new Error(`sov113: week ${WEEK} is not the top of the course after splicing`);
const occurrences = next.split(`"${ID}"`).length - 1;
if (occurrences !== 1) throw new Error(`sov113: the new id appears ${occurrences} times, expected exactly once`);

writeFileSync(CATALOG, next);

const refs = filled.anchor.ref
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);
for (const r of refs) verseText(r);
console.log(`sov113: spliced ${ID}`);
console.log(`sov113: modules ${before.length} -> ${after.length}; top week ${after[after.length - 1]}`);
console.log(`sov113: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
