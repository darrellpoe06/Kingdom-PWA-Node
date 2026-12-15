// =============================================================================
// sov114-fill - build Sovereign A.I. week 114 and splice it into the catalog
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:Nehemiah 6:5}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded a weekly system design
// newsletter (issue EP235, dated 2026-12-05, five short pieces: three kinds of
// retrieval, monolith against microservices, agentic A.I., cookies, sessions,
// JWT and PASETO, and short- against long-term agent memory) into the lesson
// lane with ONE WORD above it: Lessons. Gmail thread `1a24717b56e23709`.
// Built 2026-12-08. The sponsor blocks, links and footer were removed before it
// reached this lane; the lesson needs none of them.
//
// THE NUMBER. Main's highest week was 103. Weeks 104 to 112 are each reserved
// on origin and open as pull requests; reserve/sov113 is held by the parallel
// encryption lesson from a sibling forward (thread 1a24625d17277cf9). This
// branch claimed reserve/sov114 with an empty lease and takes the next free
// week rather than one a sibling holds (DR-1738's rule).
//
// ONE TEACHING, ONE LESSON (DR-0610). The newsletter's other pieces are taught
// already and are NAMED, not re-taught: retrieval and the chunk that drops its
// condition is week 22; the tool that forgets between sessions is week 20; an
// agent that must bring the hard matter to a person is weeks 56 and 111; the
// boundary between a monolith and its services is week 103. Week 50 teaches
// identity carried across sites (sign-in, delegated authority, the king's
// ring); week 93 teaches the porter at the gate. No week teaches WHO chooses how
// a token is checked. That is this week: the stricter default.
//
// WORD FIRST (DR-0127 / DR-0282). Nehemiah 6:5 and Daniel 6:8 frame the hour
// before a word about software. Neither verse appears anywhere else in the app.
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). ESTABLISHED, stated plainly:
// a cookie is a small value the browser keeps and sends back; a session keeps
// the state on the server under an id; a JWT carries signed claims and its
// header NAMES an algorithm; a verifier that obeys that header can be told
// "none", or can be tricked into treating a public key as a shared secret, and
// both are long-known attack classes. REPORTED, the newsletter's own claim,
// taught as its view: that PASETO's versioned protocols with predefined
// algorithms reduce configuration mistakes and algorithm-confusion attacks.
// MEASURED in this repository on 2026-12-08: infra/nas-supabase/mint_keys.py
// verify_jwt never reads the header (HMAC-SHA256 fixed by the verifier); two
// selftest checks added in this same change prove it refuses alg none and a
// genuinely signed HS512 token; a header-honoring variant failed both (12/14);
// the two server doors that check a person's sign-in (app/functions/api/
// checkout.js, infra/cf-roads-worker/edge.js) verify nothing locally and ask
// the sign-in service instead; the home stack's sign-in tokens expire in one
// hour (GOTRUE_JWT_EXP 3600). NOT VERIFIED: how the sign-in service and the
// database's web layer themselves treat the header (their code, not ours).
// re-review: 2027-01-15.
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

const WEEK = 114;
const ID = 'sov114-an-open-letter-in-his-hand';
const TITLE = 'An open letter in his hand - the stricter default: the one who checks a token chooses how it is checked, never the token';

// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov114: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov114: reference does not resolve in the corpus -> "${r}"`);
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

// -----------------------------------------------------------------------------
// The sentences every reader place must carry, so a reader who reads ONE band
// still gets the tiers, the house finding and the date (DR-0795).
// -----------------------------------------------------------------------------
const REVIEW = 're-review: 2027-01-15';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. ESTABLISHED, and stated plainly: a cookie is a small value the browser keeps and sends back; a session keeps a person's state on the server under an id; a signed token carries its claims with it, and the token's own header names the method for checking it; a checker that obeys that header can be told to skip the check, or tricked into using a public key as a secret, and both tricks are long known. REPORTED, the newsletter's own claim, taught as its view: that the stricter format, with fixed and versioned methods, cuts down configuration mistakes and these confusion attacks. MEASURED in our own files: the checker in our key minter never reads the header at all; two new checks prove it refuses a token that says none and a token that picks its own method, and a checker that obeyed the header failed both; the two server doors that check a person's sign-in ask the sign-in service rather than checking the token themselves; and sign-in tokens on the home server expire after one hour. STILL OPEN: how the sign-in service and the database's web layer treat that header inside their own code. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. Some things are sure. A website can give you a pass. The pass says who you are. A careless guard lets the pass say how to check it. That is a trick, and it is old. We looked at our own app. Our checker picks its own way to check. It does not listen to the pass. We added two tests this week to prove it. Some things we have not checked yet. Two big helpers have their own checkers inside. We did not read those. So that is still open. We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Sure: a cookie is a small note your browser keeps, a session is a record the server keeps, and a token is a signed pass you carry. Also sure: a guard who lets the pass pick how it gets checked can be fooled, and people have known that trick for years. The newsletter's own view, which we weigh by the Word: the stricter pass, with fixed methods, prevents a lot of setup mistakes. Measured in our own files: our key checker never reads the method the pass names; two new tests prove it; and our sign-in doors ask the sign-in service instead of checking passes alone. Still open: how two big outside helpers check passes inside their own code. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Established: cookies, sessions and signed tokens work the way this lesson says, a JWT header names its algorithm, and verifiers that trust that header can be fooled by none or by key confusion. Reported, the newsletter's view: the stricter format reduces config mistakes and confusion attacks. Measured in our repo: the minter's verifier ignores the header and hard-codes one method; two new selftest checks prove it, and a header-trusting copy failed both; the two sign-in doors hand the token to the sign-in service; home tokens last one hour. Still open: how the sign-in service and the database layer handle the header inside their own code. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. That a cookie is a small value kept by the browser, that a session keeps its state on the server, that a signed token carries its claims and names in its own header the method of checking it, and that a checker which obeys that header can be deceived, are established and long known. That the stricter format, with fixed and versioned methods, reduces mistakes of configuration and confusion is the newsletter's claim, reported as its view and weighed by the Word. What this lesson says of the house is traced to its own files: the checker in the key minter never consults the header; two new checks prove that it refuses both a token marked none and one that names a method of its own; the two server doors that examine a person's sign-in defer to the sign-in service; and sign-in tokens on the home server expire within the hour. How the sign-in service and the database's web layer treat that header within their own code remains an open question, and no conclusion is drawn about it. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - when someone hands you a note that says it is from me, how would you know - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, Nehemiah 6:5. Children, ask your mother, your father or a grandparent about a time a letter, a call or a message claimed to be from someone it was not from, and how they found out; hear the whole of it before you reply, then retell their story back to them in your own words. Then ask a friend this: where do we let the message tell us how to check it. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - if a note came home that said it was from me, how could you tell - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, Nehemiah 6:5. Children, ask your mom or your dad or your grandma or your grandpa about a time someone tried to trick them with a note or a call. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: what is our secret way to know it is really us. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - when a text says it is from the school or the bank, what do you check before you believe it - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, Proverbs 14:15. Children, ask your mom, your dad or a grandparent about a time a message told them to trust it and they checked another way first; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: who picks how we check, us or the message. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if you built a login for an app, how would your app decide a pass is real - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, Deuteronomy 25:13. Children, ask your mom, your dad or a grandparent about a time a rule at work or school had too many options, and somebody picked the wrong one; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: what choice should we take away so nobody gets it wrong. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - how do you know that a message on your phone is truly from the one it names - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Daniel 6:8. Children, ask your parents or your grandparents how a bank, an office or a church once checked a signature, and what the clerk compared it against; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: which of our checks are fixed, and which let the stranger decide. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson. The Word opens it, and no word about software stands above
// that frame.
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a weekly system design newsletter into this lane with ONE WORD typed above it: Lessons. It held five short pieces. Four are taught in other weeks and named at the end of this one. The fifth explained how a website remembers who you are - cookies, sessions, signed tokens, and a stricter kind of token - and inside it sat one sentence worth a whole hour: the stricter kind fixes its methods ahead of time, so fewer people set it up wrong. Its advertising and its links are left out; the teaching needs neither.`,
  `THE WORD FIRST, ON THE WALL. Long before any of this machinery, Nehemiah was rebuilding the wall of Jerusalem, and his enemies wanted him off it. Four times they sent the same invitation: {{kjv:Nehemiah 6:2}} Four times he answered the same way: {{kjv:Nehemiah 6:3}} He would not come down to meet them on the ground they chose.
Then the fifth message came, and it came differently: {{kjv:Nehemiah 6:5}} An open letter. Not sealed. Anyone could read it on the way, and nothing on it proved who had written what it said. It carried a rumor, said to be reported among the nations, that Nehemiah meant to make himself king. Nehemiah did not argue with the letter on its own terms. He answered: {{kjv:Nehemiah 6:8}} A claim is not true because it arrives. And a letter does not get to decide how it will be judged.
Then, far east in Persia, a king was asked to fix a law so that no one could bend it afterward: {{kjv:Daniel 6:8}} Once signed, the terms were settled. Nobody could argue a different reading at the door, not even the king.
Those two pictures carry this whole lesson. Do not let the message choose how it is checked. And when you must fix the rules ahead of time, fix the right ones.`,
  `HOW A WEBSITE REMEMBERS YOU. A website has a short memory. Each time your browser asks for a page, the site sees a stranger, unless something reminds it. The newsletter names four ways.
A cookie is a small value the site asks your browser to keep, like your language or your color theme. The browser sends it back with every visit.
A session keeps the real record on the server. When you sign in, the server writes down who you are in its own book and hands your browser only a number, the session id, inside a cookie. Each visit, the server looks the number up in its own book. The truth stays with the server, and the server can tear out the page whenever it wants: sign the person out, and the number is worth nothing.
A signed token turns that around. Instead of keeping the record, the server writes the facts - who you are, when the pass runs out - onto the pass itself, signs it, and hands it to you. Each visit, the server checks the signature and reads the facts. There is no book to look up. That is quick, and it works across many servers. But the facts now travel with the person, and a pass cannot easily be taken back before it runs out.`,
  `THE CHOICE INSIDE THE TOKEN. The most common signed token has three parts: a header, the facts, and the signature. And the header says how the signature was made. It names the method. That sounds helpful. A careless checker reads the header and does what it says.
So the open letter came back. Early on, the rules allowed a method called none, meaning there is no signature at all. A checker that obeyed the header would read none, skip the check, and believe whatever the facts said. Anyone could write themselves a pass. That is Sanballat's open letter, accepted at the gate.
The second trick is quieter. Some tokens are signed with a private key and checked with a public one, which everyone is allowed to have. Others are signed with one shared secret. A forger takes the public key, which is no secret at all, uses it as a shared secret to sign a pass, and writes in the header that this is the shared-secret kind. A checker that obeys the header now checks the forgery with the public key as its secret, and the forgery passes. The letter chose the test, and it chose one it could pass.
The Word has a word for the checker who believes the paper in front of him: {{kjv:Proverbs 14:15}} The simple checker believes every header. The prudent one looks well to his going.`,
  `THE CHECKER CARRIES ONE WEIGHT. The fix is not clever. The checker decides the method before the letter arrives, and ignores what the letter says about itself. It accepts one method, or a short list it chose ahead of time, and refuses anything else.
The Word gave Israel the same rule for the marketplace: {{kjv:Deuteronomy 25:13}} A trader with two weights in the bag could weigh with whichever one suited him today. Israel was told to carry one: {{kjv:Deuteronomy 25:15}} A checker that lets each token pick its own weight is carrying a bag of weights. A checker that carries one weight cannot be talked into the wrong one.
That is also what Nehemiah did on the wall. The invitation named the place, the plain of Ono, and he did not come down to it. The checker does not come down to the ground the token names.`,
  `THE STRICTER DEFAULT. The newsletter's stricter token goes one step further. It does not let the token name a method at all, and it barely lets the builder choose one either. Each version of the format comes with its methods already fixed. A token marked with a version and a purpose has exactly one way to be signed and one way to be checked. There is nothing to set up wrong, because there is nothing to set up.
When a method grows weak, nobody bends the old version. A new version is published, and a house moves to it on purpose, on a date, all at once. That is Daniel 6:8 in a builder's hands: sign the writing, that it be not changed.
And here the Word adds a warning. The men who asked Darius for that unchangeable law asked for it to trap Daniel. A fixed rule is strong. It is exactly as good as what it fixes. A stricter default helps only when the thing made fixed is sound. Yahweh kept Daniel in the den; He did not keep the wicked law.`,
  `WHAT THE NEWSLETTER CLAIMS, AND WHAT IT DOES NOT. The newsletter reports that the stricter format, with versioned protocols and predefined methods, reduces configuration mistakes and these confusion attacks. That is its claim, and it is reasonable: a choice that does not exist cannot be made wrongly. It does not mean every older token is broken. A careful builder who fixes the method in the checker gets much of the same safety. And no format fixes everything. A stolen signing key still signs perfect forgeries. A pass that lasts for months is a long open door. A pass kept where any script on the page can read it can be carried off. A stricter default removes one choice. It does not remove the need to keep the key, keep passes short, and keep them out of reach.`,
  `OUR OWN HOUSE, MEASURED, NOT PAINTED. This house runs its own sign-in service and database on the home server, and it mints the keys that service uses with a small script of its own. That script has a checker, used to prove every key it mints is genuine. We read it. It never opens the header. It always checks with one method, the shared-secret kind, under the house's own secret. The token gets no vote.
Reading is not proving, so this week two tests were added to the script's own self-check. One hands it a token whose header says none, with no signature. The other hands it a token honestly signed with the right secret, but under a different method the token names for itself. The checker refuses both. To prove the tests can catch something, a copy of the checker was changed to obey the header. That copy failed both tests. The real one passes all fourteen checks, and those checks run on every change before it can merge.
The two server doors in the app that check whether a person is signed in do not check the token themselves at all. They hand it to the sign-in service and ask whether it is good. Our own code chooses no method there. And the home server's sign-in tokens run out after one hour.
One edge is left open, and named. The sign-in service and the database's web layer each check tokens inside their own code, which is not ours, and we have not read how they treat the header.`,
  `WHAT IS NEW HERE. One teaching, one lesson. Week twenty-two teaches retrieval and the piece that drops its condition. Week twenty teaches the tool that forgets between visits. Weeks fifty-six and one hundred eleven teach the hard matter brought to a person. Week one hundred three teaches where a system draws its boundaries. Week fifty teaches the name you carry from site to site, and week ninety-three the porter at the gate. This week asks what none of them does: who chooses how a pass is checked.`,
  `THE BRIGHT LINE. A fixed method is good stewardship. It is not what keeps the house safe. {{kjv:Proverbs 21:31}} We fix our checks with Wisdom, test them with Understanding, and keep our keys with Knowledge, and we never mistake a careful format for the Keeper.`,
  `IT IS HIS HAND. There is one Door, and it was not chosen by the one coming in. Jesus said: {{kjv:John 10:9}} He is not one method on a list a stranger may pick from. He is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands for ever, {{kjv:Hebrews 1:8}} the One by whom all things consist. {{kjv:Colossians 1:17}}`,
  `FOUR THINGS FOR THE HOUSE. One: never let a message choose how it is checked; decide the method before it arrives. Two: carry one weight, or a short list chosen ahead, and refuse everything else. Three: prefer a format that removes the choice, and when a method grows weak, move to a new version on purpose. Four: a stricter default is not a kept key; keep the secret, keep passes short, and prove every check by watching it catch a forgery.`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
WHO SENT THIS. Darrell sent us a letter about computers. He wrote one word on top. The word was Lessons. One part of the letter asked a good question. How does a website know it is really you?
THE WORD FIRST. Long ago a man named Nehemiah fixed the wall around his city. Some bad men wanted him to stop. They asked him to come down and meet them. {{kjv:Nehemiah 6:2}} He said no. He said his work was too big to leave. {{kjv:Nehemiah 6:3}} He stayed on the wall.
Then they sent a letter. {{kjv:Nehemiah 6:5}} It was an open letter. It had no seal on it. Anyone could have written it. The letter told a story that was not true. Nehemiah did not believe it just because it came. {{kjv:Nehemiah 6:8}} He said, that is made up.
Far away, a king made a rule. His men asked him to sign it so it could never change. {{kjv:Daniel 6:8}} Once it was signed, no one could change it. But those men were not good. They made that rule to trap Daniel. Yahweh kept Daniel safe from the lions. So a rule that cannot change is very strong. Be sure it is a good rule.
Keep two pictures in your mind. A letter does not get to say how we check it. And when a rule stays fixed, make it a good one.
A PASS. When you go to a fair, they stamp your hand. Then you can come back in. A website does something like that. When you sign in, it gives your computer a pass. The pass says who you are. Each time you come back, the site looks at the pass.
THE TRICK. Some passes have a note on top. The note says how to check the pass. A careless guard reads the note and does what it says. A bad pass can say none. That means, do not check me. Then the careless guard lets it in! That is like the open letter. It had no seal. It still tried to get in.
The Bible says a wise person does not believe every word. {{kjv:Proverbs 14:15}} A wise guard does not believe every note.
ONE WAY TO CHECK. A good guard picks the way to check before anyone comes. The guard does not ask the pass. Long ago, sellers had stones to weigh food. A bad seller kept two stones. He used the one that helped him. {{kjv:Deuteronomy 25:13}} Yahweh said, keep one true stone. {{kjv:Deuteronomy 25:15}} A good guard keeps one true way to check.
THE STRICT PASS. Some new passes are strict. They have no note on top. There is only one way to check them. So no guard can be tricked into the wrong way. When that way gets old, everyone moves to a new version of the pass. They do it all together, on purpose. The newsletter says this stops a lot of mistakes. That is what the letter says. We did not measure it ourselves.
A STORY ABOUT A POOL. Think about a town pool. Kids get a stamp on their hand. A helper checks the stamps with a special light. One day a boy said, my stamp is a new kind, check it with your eyes. The helper did. Soon lots of kids said that. The boss fixed it. One stamp, one light, every time. Nobody gets to pick. Now the pool was fair for everyone.
WHERE THE PASS IS KEPT. There are two ways to keep a pass. In one way, the website keeps a big book. Your name is in the book. Your computer just holds a number. When you come back, the site looks up your number in its book. If you leave, the site can cross you out. In the other way, the site writes your name right on the pass. It signs the pass so no one can change it. You carry the pass. The site does not need a book. But it is hard to take that pass back. So the pass has a time on it. When the time runs out, the pass stops working.
TEST THE GUARD. How do you know a guard is good? You test the guard. Send a fake pass on purpose. A good guard says no. If the guard says yes, now you know. Fix the guard before a real trick comes.
STILL BE CAREFUL. A strict pass is good. But you still must keep the secret key safe. The key is what makes the stamp. If someone takes your pass, they can use it. So passes should not last too long.
OUR OWN HOUSE. Our app has its own checker. We looked at it. It always checks one way. It never reads the note on the pass. This week we gave it two tests. One test sent a pass that said, do not check me. One sent a pass that picked its own way. Our checker said no to both! We also made a broken copy that obeyed the note. The broken copy got tricked. So we know the tests work. Our passes also stop working after one hour.
YAHWEH KEEPS US SAFE. Good checks are good. But checks do not keep us safe. {{kjv:Proverbs 21:31}} Yahweh keeps us safe.
JESUS IS THE DOOR. Jesus said He is the door. {{kjv:John 10:9}} There is one door, and He is it. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} {{kjv:John 3:16}} His throne lasts forever. {{kjv:Hebrews 1:8}} He holds everything together. {{kjv:Colossians 1:17}}
FOUR THINGS TO DO. Do not let a note pick how you check it. Keep one true way. Change the way all together, on purpose. And keep your pass safe.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter about how websites and apps are built, with one word on top: Lessons. One section explained how a site remembers that you signed in. Inside it was one sharp idea: the safest pass is the one that does not get to choose how it is checked.
THE WORD FIRST. Nehemiah was rebuilding Jerusalem's wall, and his enemies kept trying to pull him off it. They invited him down to a meeting four times: {{kjv:Nehemiah 6:2}} Four times he sent the same answer: {{kjv:Nehemiah 6:3}}
The fifth time they sent something else: {{kjv:Nehemiah 6:5}} An open letter had no seal, so nothing proved who wrote it, and it spread a rumor that Nehemiah wanted to be king. He did not play along: {{kjv:Nehemiah 6:8}} A message is not true because it shows up.
In Persia, King Darius was asked to make a rule that could never be bent: {{kjv:Daniel 6:8}} The men who asked were setting a trap for Daniel, and Yahweh rescued Daniel from the lions. So the lesson is twofold. A rule fixed ahead of time is powerful. Make sure it is a good one.
HOW A SITE REMEMBERS YOU. A website forgets you between clicks unless something reminds it. A cookie is a small note your browser keeps and sends back, like your favorite color theme. A session is when the server keeps your record in its own list and gives your browser just a number to show. If you sign out, the server crosses out the number. A token is different. The server writes your facts on a pass, signs it, and gives it to you to carry. Then it only has to check the signature. That is fast, but a pass is hard to cancel before it runs out.
THE NOTE ON THE PASS. The usual kind of token has a header, a short note on top that says how it was signed. A careless checker just does what the note says. So a forger writes none in the note, meaning no signature at all, and the careless checker skips the check. Or the forger picks a method that lets them use a key everyone already has. Either way, the pass chose its own test and passed it. That is the open letter walking through the gate. The Word warns about this: {{kjv:Proverbs 14:15}}
ONE WEIGHT. The fix is simple. The checker decides how to check before any pass arrives, and ignores the note. In the market, Israel was told not to carry two weights: {{kjv:Deuteronomy 25:13}} Carry one true one: {{kjv:Deuteronomy 25:15}} A checker with one fixed method cannot be talked into the wrong one.
THE STRICTER PASS. The newsletter describes a stricter kind of token. It has no note that picks a method. Each version comes with its methods already locked in. Nobody can set it up wrong, because there is nothing to set. When a method gets old, everyone moves to the next version on purpose. The newsletter says this cuts down on setup mistakes and tricks. That is its claim, and it makes sense: a choice that does not exist cannot be made wrong.
A PASS YOU CANNOT TAKE BACK. Here is the trade-off people forget. With a session, the server can cancel you in one step, because it keeps the list. With a token, the facts travel with you, so the server has nothing to cross out. If a token is stolen, it keeps working until the time written on it runs out. That is why good tokens do not last long. An hour is common. A week is risky. Months is an open door.
PROVE THE CHECK. Saying a checker is safe is not the same as showing it. The honest way is to try to fool it on purpose. Send it a pass that says none. Send it a pass that picks its own method. If it refuses both, good. Then do one more thing: break the checker on purpose and run the same tests. If the tests still pass with a broken checker, the tests were not really testing anything. A test you have never seen fail has not proven much.
WHAT IT DOES NOT FIX. A strict pass is still a pass. If someone steals the signing key, they can make real-looking passes. If a pass lasts for months, a stolen one works for months. So keep keys secret and passes short.
YOUR SCHOOL ID. Think about a school dance. Each student shows an ID at the door. Imagine the ID had a sticky note that said, check me by looking at the photo only. A lazy volunteer would follow the note. A good volunteer ignores the note and checks the list from the office. The office picked how to check before anyone showed up. That is the whole idea.
WHY THIS MATTERS FOR APPS. If you ever build an app with a login, you will use a library that checks tokens. Look for the setting that names which methods it accepts, and set it. Never leave it on accept whatever the token says.
OUR OWN HOUSE. We checked our own files. The script that makes our home server's keys has a checker, and it never reads the note on the pass. It always uses one method. This week we added two tests: a pass that says none, and a pass signed with the right secret but a method it picked itself. The checker refused both. Then we made a broken copy that obeyed the note, and it failed both tests, so we know the tests can catch a mistake. Our sign-in doors do not even check passes alone; they ask the sign-in service. And home passes expire after one hour.
THE BRIGHT LINE. Good checks are good work. They are not what keeps us safe. {{kjv:Proverbs 21:31}}
IT IS HIS HAND. Jesus is the one Door, and the one coming in does not get to pick another: {{kjv:John 10:9}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne lasts forever, {{kjv:Hebrews 1:8}} the One who holds all things together. {{kjv:Colossians 1:17}}
FOUR THINGS. Do not let a pass pick its own test. Carry one weight. Prefer the stricter pass and upgrade on purpose. And keep keys secret and passes short.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
WHO SENT THIS. Darrell forwarded a system design newsletter with one word above it: Lessons. One of its five sections compared cookies, sessions, JWTs and PASETO. The line that mattered most was short: PASETO uses versioned protocols with predefined algorithms, so there is less to configure wrong.
THE WORD FIRST. Nehemiah was on the wall, and Sanballat kept inviting him down: {{kjv:Nehemiah 6:2}} His answer never changed: {{kjv:Nehemiah 6:3}} He would not meet on ground the other side picked.
Then came this: {{kjv:Nehemiah 6:5}} An open letter. No seal, no proof of authorship, just a claim. Nehemiah answered the claim, not the letter's framing: {{kjv:Nehemiah 6:8}}
In Persia, officials asked King Darius to lock a law so nobody could reinterpret it: {{kjv:Daniel 6:8}} They meant it as a trap for Daniel, and Yahweh delivered Daniel anyway. Fixed rules are powerful. That is exactly why what you fix has to be right.
FOUR WAYS TO REMEMBER A USER. A cookie is a small key-value the server asks the browser to store and send back, such as language or theme. A session stores your state server-side and gives the browser only a session id in a cookie; the server looks it up on every request and can delete it to log you out. A JWT flips that: the server signs your claims, such as user id and expiry, into a token you carry, and on each request it verifies the signature and reads the claims. No lookup, easy to scale, but hard to revoke before expiry. PASETO is a stricter token format built to replace the risky parts of JWT.
THE HEADER PROBLEM. A JWT has a header, a payload and a signature, and the header contains alg, the algorithm used to sign it. A naive verifier reads alg and obeys it. Two classic attacks follow. First, alg none: no signature at all, and a naive verifier accepts it. Second, algorithm confusion: the server signs with RS256, a private key, and verifies with the public key. An attacker signs a forged token with HS256, using the public key as the HMAC secret, and sets alg to HS256. The naive verifier uses the public key as the secret, and the forgery checks out. In both cases the token chose its own test. {{kjv:Proverbs 14:15}}
THE FIX IN ANY FORMAT. Pin the algorithm in the verifier. Pass an explicit allow-list, one algorithm if you can, and reject everything else regardless of the header. That is the old rule of weights: {{kjv:Deuteronomy 25:13}} One weight, chosen ahead: {{kjv:Deuteronomy 25:15}}
WHAT PASETO CHANGES. PASETO removes the choice. A token is marked with a version and a purpose, like v4.public, and each pair maps to exactly one algorithm. There is no alg field to trust, and no setting to get wrong. When cryptography ages, you do not patch v4. You move to v5 on purpose. The newsletter says this reduces config mistakes and algorithm-confusion attacks. That is its claim, and the logic holds: a choice that does not exist cannot be misconfigured.
SESSION OR TOKEN. Which one should you use? It depends on the job. A session is easy to cancel. The server owns the record. You can log someone out right away. A token is easy to share across many servers. No lookup is needed. But you cannot easily take it back. So ask what matters more. Is it instant logout? Use a session. Is it many servers with no shared store? A short token may fit. Many apps use both. A short token rides on each request. A longer refresh record stays on the server. That way a stolen token dies soon. And the server can still cut off the refresh.
WHAT IT DOES NOT FIX. Neither format saves you from a leaked signing key, a token that lasts for months, or a token stored where any injected script can read it. Keep keys secret, expiry short, and storage tight. If you need instant logout, a server-side session may be the right tool.
A BUILD YOU MIGHT MAKE. Say you build a study app with a login. Use a well-known library. In the verify call, pass the exact algorithm you sign with. Write a test that feeds it a token with alg none and expects a rejection. Write another that signs with a different algorithm and expects a rejection. Then break the verifier on purpose and watch both tests fail. That last step proves your tests are real.
THE FOUR QUESTIONS. Before you ship any auth check, ask four questions. Who decides the algorithm, my code or the token? What happens to alg none? How long does a token live? Where is it stored on the client? If the answer to the first is the token, fix that before anything else.
OUR OWN HOUSE. We measured our repo. The script that mints keys for the home server's sign-in stack has a verifier. It never parses the header; it always does HMAC-SHA256 with the house secret. This week two selftest checks were added: an alg none token and a correctly-keyed HS512 token. Both are refused. A copy of the verifier patched to obey the header failed both, so the checks are proven to catch. The selftest runs in CI on every change, fourteen checks now. The two server routes that check a user's sign-in do not verify locally; they call the sign-in service. Home tokens expire in an hour. The gap, stated plainly: we have not read how the sign-in service and the database's web layer treat alg inside their own code.
THE BRIGHT LINE. Security is stewardship, not salvation. {{kjv:Proverbs 21:31}}
IT IS HIS HAND. There is one Door, and the one entering does not choose another: {{kjv:John 10:9}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands forever, {{kjv:Hebrews 1:8}} the One in whom all things hold together. {{kjv:Colossians 1:17}}
FOUR THINGS. The verifier picks the algorithm, never the token. Pin one, reject the rest. Prefer formats that remove the choice, and upgrade versions on purpose. And remember the format does not guard the key.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter on the design of computer systems, with the single word Lessons written above it. Among its five short pieces was an account of how a website remembers a visitor, and within it a principle that deserves an hour of its own: the strictest arrangement is one in which the credential presented at the door has no say in how it will be examined.
THE WORD FIRST. While Nehemiah rebuilt the wall of Jerusalem, his adversaries sought repeatedly to draw him away: {{kjv:Nehemiah 6:2}} His reply was the same each time: {{kjv:Nehemiah 6:3}} He declined to meet them upon ground of their choosing.
Their fifth approach took another form: {{kjv:Nehemiah 6:5}} An open letter bore no seal; nothing in it established who stood behind its contents, and it repeated a report that Nehemiah intended to make himself king. He did not accept the letter's terms. He judged its claim: {{kjv:Nehemiah 6:8}}
In the court of Persia, King Darius was urged to establish a decree beyond any later amendment: {{kjv:Daniel 6:8}} Those who urged it intended a snare for Daniel, and Yahweh delivered His servant from the lions. A rule fixed beforehand is a strong thing. Its strength is a reason to fix only what is right.
HOW A WEBSITE REMEMBERS A VISITOR. Left to itself, a website does not recognize a returning visitor. A cookie is a small value the site asks the browser to keep and return with each visit, such as a preferred language. A session keeps the record on the site's own server and gives the browser only a reference number; the site consults its own register at each visit and may strike the entry out at any time, which ends the visit. A signed token reverses this arrangement. The site writes the particulars, such as the visitor's identity and an expiry, upon the token itself, signs it, and hands it over; at each visit it examines the signature and reads the particulars, consulting no register. This is efficient across many machines, but a token once issued cannot easily be withdrawn before its expiry.
THE WEAKNESS IN THE HEADING. The most common signed token carries a heading that names the method by which it was signed. A careless examiner reads the heading and proceeds accordingly. Two deceptions follow. In the first, the heading names no method at all, and the careless examiner omits the examination. In the second, the forger names a method under which a key already available to the public may serve as the secret, signs accordingly, and the examiner, obeying the heading, is satisfied. In either case the credential has chosen its own test. Scripture describes the examiner exactly: {{kjv:Proverbs 14:15}}
ONE WEIGHT IN THE BAG. The remedy is that the examiner settles the method beforehand and disregards what the credential says of itself. The law of the marketplace said as much: {{kjv:Deuteronomy 25:13}} And positively: {{kjv:Deuteronomy 25:15}} An examiner with one settled method cannot be persuaded to use another.
THE STRICTER FORMAT. The newsletter describes a newer kind of token that goes further still. It carries no heading naming a method. Each version of the format has its methods settled in advance, so that a token of a given version and purpose admits of exactly one manner of signing and one of examination. Nothing is left to be configured, and therefore nothing can be configured wrongly. When a method grows weak with time, the old version is not altered; a new version is issued, and a household moves to it deliberately. The newsletter reports that this reduces mistakes of configuration and attacks of confusion. That is its claim, and it stands to reason, since a choice that does not exist cannot be made in error.
WHAT IT DOES NOT ACCOMPLISH. No format protects a signing key that has been stolen, a token permitted to last for months, or a token kept where any script on the page may read it. The key must still be guarded, the token's life kept short, and its place of keeping secure.
AN ILLUSTRATION FROM ORDINARY LIFE. A bank clerk receiving a check drawn on an account compares its signature with the card the bank holds on file. Suppose a note were pinned to that check asking that the clerk compare only the first initial. No careful clerk would comply. The bank, not the bearer, decided long ago how a signature is to be examined, and the bearer has no voice in it.
OUR OWN HOUSE. The house's own files were examined. The house runs its own sign-in service and database on the home server, and a small script of its own mints the keys they use. That script contains an examiner used to prove each key genuine. It never reads the heading; it always applies one method under the house's own secret. This week two further checks were added to the script's self-examination: a token whose heading names no method, and a token correctly signed with the house's secret under a method it names for itself. The examiner refuses both. To prove that these checks can detect a fault, a copy of the examiner was altered to obey the heading, and it failed both. The self-examination now runs fourteen checks on every change before it may be merged. The two doors in the app that confirm a person's sign-in do not examine the token themselves; they refer it to the sign-in service. Tokens on the home server expire within the hour. What remains unexamined is how the sign-in service and the database's web layer treat the heading within their own code, which the house did not write.
THE BRIGHT LINE. All of this is faithful stewardship, and none of it is the foundation of safety. {{kjv:Proverbs 21:31}}
IT IS HIS HAND. There is one Door, and the one who enters does not appoint another: {{kjv:John 10:9}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son whom the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne endures for ever, {{kjv:Hebrews 1:8}} and the One in whom all things consist. {{kjv:Colossians 1:17}}
FOUR THINGS FOR THE HOUSE. Let the examiner, never the credential, decide how a credential is examined. Keep one settled method and refuse all others. Prefer an arrangement that removes the choice, and move to a new version deliberately when a method grows weak. And remember that no format guards the key.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a system design newsletter with ONE WORD typed above it: Lessons. One of its pieces compared cookies, sessions and signed tokens, and named a stricter token whose methods are fixed ahead of time.
THE WORD FIRST. Nehemiah 6:5 opens the hour - an open letter, no seal, claiming what it could not prove, refused by the one it was sent to - with Daniel 6:8 beside it - a writing signed so that it be not changed. {{kjv:Nehemiah 6:5}} {{kjv:Daniel 6:8}}
THE TEACHING. A cookie is a note the browser keeps; a session is a record the server keeps; a signed token carries its facts with it. The common token's header names how it should be checked, and a checker that obeys can be told none, or tricked into using a public key as a secret. So the checker, never the token, chooses the method. The stricter format removes the choice entirely, fixing each version's methods ahead of time and moving to a new version on purpose. It still does not guard the key.
THE BRIGHT LINE. No format keeps the house. {{kjv:Proverbs 21:31}}
THE TIERS. ESTABLISHED: how cookies, sessions and tokens work; the none and confusion tricks. REPORTED, the newsletter's view: the stricter format cuts configuration mistakes. MEASURED: our minter's checker ignores the header, two new checks prove it, a header-obeying copy failed both; our sign-in doors ask the sign-in service; home tokens last one hour. STILL OPEN: how the sign-in service and the database layer treat the header. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 114, because a house that runs its own sign-in decides its own checks.
CLOSE. {{kjv:John 10:9}} Jesus, the Lamb of Yahweh and the Eternal Son, is the one Door, and the one coming in does not choose another.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 114 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One message you received that told you how to check it. One check in your work or home that should be fixed ahead of time. One key you hold that no format will guard for you. {{kjv:Nehemiah 6:5}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Nehemiah 6:5}} {{kjv:Daniel 6:8}} {{kjv:Nehemiah 6:3}} {{kjv:Nehemiah 6:8}} {{kjv:Proverbs 14:15}} {{kjv:Deuteronomy 25:15}} {{kjv:John 10:9}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own work.
First, read Nehemiah 6:1-9. Mark how the fifth message differed from the first four, and how Nehemiah answered it. Write one sentence on a message in your own life that tried to set the terms of its own checking.
Second, read Daniel 6:1-23. Write down what the officials asked the king to fix, why they asked, and Who kept Daniel.
Third, read Deuteronomy 25:13-16. Write down what a bag with two weights let a trader do, and what Israel was told to carry instead.
And one verification reading, because this course works this way. That a token's header names its method, and that a checker obeying it can be fooled, is established. That the stricter format cuts configuration mistakes is the newsletter's view. Our own checker's behavior is measured from our files and proven by tests. How two outside services treat the header is still open.`,
    plan: `PLAN. Decide four steps before the week starts, and decide who hears them.
One: the doors. List the places in your work, church or home where something is checked before it is let in: a login, a signature, a phone call, a delivery.
Two: who decides. For each, write who chooses how it is checked, the checker or the thing being checked.
Three: one weight. Pick one check that lets the thing being checked choose, and write the one method you will fix instead.
Four: the key. Name one key, password or secret that no rule will guard for you, and how you will keep it.
Then name the person who will ask you about all four on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Fix one check: take away the choice from the thing being checked, and write down the one way it will be checked from now on.
Teach the verse at a meal: an open letter in his hand. Ask a child how they would know a note was really from you.
At the end of the week, answer three questions to the person who is asking. What did you stop letting a message decide? What did you fix ahead of time? What key are you keeping, and where?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lessons, over a system design newsletter, answered from the Word.`,
    `The hour opened on the wall, Nehemiah 6:5, before any word about software.`,
    `Nehemiah 6:3: the one who checks does not come down to the ground the message picks.`,
    `Nehemiah 6:8: a claim is not true because it arrives.`,
    `Daniel 6:8: a writing fixed so it be not changed, and the warning that a fixed rule is only as good as what it fixes.`,
    `Cookies, sessions and signed tokens told apart plainly.`,
    `The header that names its own test, the none trick and the key-confusion trick, and the simple who believe every word (Proverbs 14:15).`,
    `One weight in the bag: the checker pins the method (Deuteronomy 25:13, 25:15).`,
    `The stricter format: versions with fixed methods, upgraded on purpose.`,
    `What no format fixes: a stolen key, a long-lived pass, a pass stored within reach.`,
    `Our own house measured: a checker that ignores the header, two new checks proven to catch, sign-in doors that defer to the sign-in service, one-hour home tokens.`,
    `Jesus confessed as the one Door, the Lamb of Yahweh and the Eternal Son (John 10:9).`,
    `The established, the reported, the measured and the still open told apart in every reader place, with a dated re-review.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Deuteronomy 25:13',
      title: 'The pool stamp',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A town pool stamped every swimmer's hand at the gate, and a teenage helper checked the stamps under a small purple lamp whenever anyone came back from the snack stand. One hot afternoon a boy held out a smudged hand and said his stamp was the new kind, the kind you just look at. The helper was kind and busy, so she looked, and let him in.
By the next week half the children knew the line. The new kind. Just look at it. The line at the gate moved faster than ever, and the pool was more crowded than the town had paid for.
The pool's manager did not shout at anyone. She threw away the bag of old stamps, kept one stamp and one lamp at the gate, and wrote a card for the helpers: every hand, the same lamp, every time, no matter what the swimmer says about it. At the end of the summer, when the town bought a new kind of stamp, every helper switched on the same morning, together. The helper said later that the boy had not really been lying about the stamp. He had just been allowed to choose the test.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Nehemiah 6:8',
      title: 'The letter that chose its own seal',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A small charity built a website where volunteers signed in to see which families needed groceries that week. A kind volunteer who knew some programming set it up over a few weekends, using a well-known library to check the sign-in passes. He left the library's checking on its old default, which read the note on each pass and did what the note said.
Someone outside the charity noticed. They wrote a pass by hand with a note on top that said none, and inside it wrote that they were the coordinator. The website believed it. For two weeks the stranger could read every family's address and change where the donated gift cards were mailed.
A bank clerk caught it, because the mailing address on a large order did not match any family on file. The fix took one line: tell the checker which single method to accept and refuse every other. The volunteer wept when he saw it. He said the website had never been checking anyone. It had been asking each visitor how they would like to be checked. The charity wrote to every family, told them the truth, and changed every pass that night.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What was different about the fifth message Sanballat sent to Nehemiah (Nehemiah 6:5)?',
        options: ['It was sealed with the king’s ring', 'It was an open letter, with nothing to prove who wrote what it said', 'It was delivered by an angel'],
        answer: 1,
        explain:
          'An open letter carried claims with no seal behind them. Nehemiah judged the claim and did not accept the letter’s terms, answering that no such things were done (Nehemiah 6:8).',
      },
      {
        q: 'In a session, where does the real record of who you are live?',
        options: ['On the server, with only an id in your browser', 'Written on a pass you carry', 'Nowhere at all'],
        answer: 0,
        explain:
          'A session keeps the record in the server’s own book and gives the browser only a number. The server can strike the entry out at any time, which signs the person out.',
      },
      {
        q: 'What does the header of a common signed token (a JWT) say?',
        options: ['The user’s password', 'The method used to sign it', 'The name of the website'],
        answer: 1,
        explain: 'The header names the algorithm. A careless checker reads it and obeys, which lets the token choose how it will be checked.',
      },
      {
        q: 'What does the none trick do to a checker that obeys the header?',
        options: ['It makes the checker skip the signature check entirely', 'It makes the token expire', 'It encrypts the facts'],
        answer: 0,
        explain:
          'A header that says none means there is no signature. A checker that obeys believes whatever the facts say, like accepting an open letter at the gate.',
      },
      {
        q: 'In the key-confusion trick, what does the forger use as the shared secret?',
        options: ['A stolen password', 'The public key, which everyone is allowed to have', 'A random number'],
        answer: 1,
        explain:
          'The forger signs with the public key as if it were a shared secret and writes that method in the header. A checker that obeys the header checks the forgery the same way, and it passes. The simple believe every word (Proverbs 14:15).',
      },
      {
        q: 'What is the fix that works in any token format?',
        options: ['Make tokens longer', 'The checker fixes the method ahead of time and refuses any other', 'Let users pick the method they like'],
        answer: 1,
        explain: 'The checker carries one weight, not a bag of them (Deuteronomy 25:13, 25:15). The token gets no vote in how it is checked.',
      },
      {
        q: 'What does the stricter format the newsletter describes do differently?',
        options: [
          'It lets each token list several methods',
          'Each version has its methods fixed ahead of time, so there is nothing to set up wrong',
          'It needs no signature',
        ],
        answer: 1,
        explain:
          'A version and a purpose map to exactly one method. When a method grows weak, a house moves to a new version on purpose: sign the writing, that it be not changed (Daniel 6:8). The newsletter’s claim that this cuts mistakes is reported, not measured by us.',
      },
      {
        q: 'Why does the lesson warn about Daniel 6:8 even while using it?',
        options: [
          'Because the verse is hard to read',
          'Because the officials fixed that law to trap Daniel: a fixed rule is only as good as what it fixes',
          'Because Persia had no laws',
        ],
        answer: 1,
        explain: 'A rule made unchangeable is strong in either direction. Fix only what is sound. Yahweh kept Daniel; He did not keep the wicked law.',
      },
      {
        q: 'What did this house measure about its own key checker?',
        options: [
          'It obeys the header like most checkers',
          'It never reads the header, and two new tests prove it refuses none and a self-chosen method',
          'It has never been tested',
        ],
        answer: 1,
        explain:
          'The checker always uses one method under the house’s own secret. A copy changed to obey the header failed both new tests, which proves the tests can catch the fault.',
      },
      {
        q: 'According to Proverbs 21:31, what is the bright line over all of this?',
        options: ['A strict format keeps the house safe', 'The horse may be prepared for battle, but safety belongs to Yahweh', 'More checks mean no risk'],
        answer: 1,
        explain:
          'Fixing and testing our checks is good stewardship. Safety is Yahweh’s, and Jesus is the one Door the one coming in does not get to choose (John 10:9).',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Nehemiah 6:5 and Daniel 6:8 aloud before you say one word about any computer. Then hold up a folded note and ask the room: if this says it is from me, how will you check?
MINUTES 0 TO 12 - THE WALL AND THE DECREE. Nehemiah 6:2-3: he would not come down to the ground they chose. Nehemiah 6:5 and 6:8: the open letter and the answer. Daniel 6:8: a writing fixed so it be not changed, and why it was asked for.
MINUTES 12 TO 24 - HOW A SITE REMEMBERS YOU. Cookie, session, signed token. Who keeps the record, and who can take it back.
MINUTES 24 TO 36 - THE CHOICE INSIDE THE TOKEN. The header that names its method. The none trick and the key-confusion trick. Proverbs 14:15.
MINUTES 36 TO 48 - ONE WEIGHT AND THE STRICTER DEFAULT. Deuteronomy 25:13 and 25:15: the checker pins the method. The stricter format: fixed versions, upgraded on purpose. What no format fixes.
MINUTES 48 TO 60 - OUR HOUSE AND HIS HAND. Our checker that ignores the header, the two new tests, and the one open edge. Proverbs 21:31 for the bright line. John 10:9, John 1:29, John 3:16, Hebrews 1:8 and Colossians 1:17. Give the four household habits and the week's assignment.
WHAT NOT TO DO. Do not teach that every older token is broken; a pinned checker is safe in much the same way. Do not state the newsletter's claim as measured; it is its view. Do not claim we know how the sign-in service treats the header inside its own code; that is still open. Do not teach retrieval, agent memory, agents asking a person, encryption's future or system boundaries here; those are other weeks. Do not let the machinery stand over the Word; the Word frames the hour.`,
    talkingPoints: [
      `With an open letter in his hand (Nehemiah 6:5).`,
      `I cannot come down (Nehemiah 6:3): the checker keeps its own ground.`,
      `There are no such things done as thou sayest (Nehemiah 6:8).`,
      `Sign the writing, that it be not changed (Daniel 6:8), and fix only what is right.`,
      `A cookie, a session and a signed token, told apart.`,
      `The simple believeth every word (Proverbs 14:15): the checker that obeys the header.`,
      `Not divers weights (Deuteronomy 25:13), but a perfect and just weight (Deuteronomy 25:15).`,
      `The stricter default: nothing to set up wrong, because nothing to set.`,
      `A format does not guard the key.`,
      `Safety is His, not the horse’s (Proverbs 21:31); I am the door (John 10:9).`,
    ],
    discussionPrompts: [
      `What message in your life tried to tell you how to check it?`,
      `Where do you carry two weights, one for yourself and one for others?`,
      `Which of your checks should be fixed ahead of time, and which truly need judgment?`,
      `What rule have you seen fixed in place that should never have been fixed?`,
      `What key do you hold that no rule or format will guard for you?`,
      `How does John 10:9 change what it means that the one coming in does not choose the door?`,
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
console.log(`sov114: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov114: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov114: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov114: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov114: refusing to splice a lesson that fails the four-band ladder');
}

// -----------------------------------------------------------------------------
// Splice
// -----------------------------------------------------------------------------
const OPEN = 'export const SOVEREIGN_AI_MODULES = [';
let src2 = readFileSync(CATALOG, 'utf8');
let end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
if (end2 < 0) throw new Error('sov114: could not find the end of SOVEREIGN_AI_MODULES');

if (src2.includes(ID)) {
  if (!process.argv.includes('--rebuild')) throw new Error(`sov114: ${ID} is already in the catalog; pass --rebuild to replace it`);
  const from = src2.indexOf(`  {\n    "id": "${ID}"`);
  if (from < 0) throw new Error('sov114: the id is in the file but not as a module literal; refusing to rebuild');
  const withComma = src2.indexOf('\n  },', from);
  const atArrayEnd = src2.indexOf('\n  }\n];', from);
  const ends = [
    // back: 1 drops the newline before the excised block too, so a rebuild is
    // byte-identical (sov103's back: 0 left one blank line per rebuild).
    withComma >= 0 && withComma < end2 ? { at: withComma, len: '\n  },'.length, back: 1 } : null,
    atArrayEnd >= 0 && atArrayEnd < end2 ? { at: atArrayEnd, len: '\n  }'.length, back: ','.length } : null,
  ]
    .filter(Boolean)
    .sort((a, b) => a.at - b.at);
  if (!ends.length) throw new Error('sov114: could not find the end of the existing block; refusing to rebuild');
  const { at: closeAt, len, back } = ends[0];
  const excised = src2.slice(from, closeAt + len);
  if (excised.split('"id":').length - 1 !== 1) {
    throw new Error(`sov114: the block to excise holds ${excised.split('"id":').length - 1} ids, expected 1; refusing to rebuild`);
  }
  src2 = src2.slice(0, from - back) + src2.slice(closeAt + len);
  end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
  if (end2 < 0) throw new Error('sov114: the array is not closed after excising; refusing to rebuild');
  if (src2.includes(ID)) throw new Error('sov114: the id survived the excision; refusing to rebuild');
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
if (after.length !== before.length + 1) throw new Error(`sov114: week count went ${before.length} -> ${after.length}, expected exactly one more`);
if (before.includes(WEEK)) throw new Error(`sov114: week ${WEEK} is already taken`);
if (after[after.length - 1] !== WEEK) throw new Error(`sov114: week ${WEEK} is not the top of the course after splicing`);
const occurrences = next.split(`"${ID}"`).length - 1;
if (occurrences !== 1) throw new Error(`sov114: the new id appears ${occurrences} times, expected exactly once`);

writeFileSync(CATALOG, next);

const refs = filled.anchor.ref
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);
for (const r of refs) verseText(r);
console.log(`sov114: spliced ${ID}`);
console.log(`sov114: modules ${before.length} -> ${after.length}; top week ${after[after.length - 1]}`);
console.log(`sov114: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
