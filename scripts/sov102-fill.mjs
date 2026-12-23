// =============================================================================
// sov102-fill - build Sovereign A.I. week 102 and splice it into the catalog
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:Psalms 112:7}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded an IT Brew issue of 2026-10-28
// into the lesson lane with one word above it: Lessons. Gmail thread
// `1a182d6b6a581622`. Built 2026-12-01. The sponsor blocks, links and footer
// are left out; no person in it is named in the lesson.
//
// ONE TEACHING, ONE LESSON (DR-0610). lesson-already-built.mjs --thread found
// nothing. But the STORY is not new: sov71 (Hide thyself for a little moment,
// thread 1a163ce16938ed48) already teaches the PHP flaw found with A.I. help,
// the protective silence that broke early, and the gates shut on purpose. This
// week does not teach those again. It takes what only this second report
// carries: (1) the finder's own headline - the company that found the flaw
// called it one of the most impactful security issues in recent memory, which
// is praise from its own mouth; (2) a second witness that agrees on the weight
// of the matter and differs on its details, which is how a matter is
// established and how it is not; (3) the newsletter's own question, is the sky
// falling, answered by a fixed heart rather than by panic or a shrug; and (4)
// the one new technical line, that the flaw could let an attacker READ the
// server's working memory, which adds a step after patching: change the
// secrets that memory may have held. sov101 owns find, patch, restart and
// rebuild; this week points to it and does not repeat it.
// spm11 (Too old to patch, DR-1358, Software Project Management) took up a
// university advisory on the same PHP2Shell flaw and owns the unsupported
// version; it is named in the adult lesson and the senior band.
//
// The newsletter's other items (higher pay for A.I. skills; a jobs outlook;
// three short reads) do not serve this teaching and are left out.
//
// WORD FIRST (DR-0127 / DR-0282). Psalms 112:7 and Isaiah 8:12 frame the hour
// before a word about PHP.
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). REPORTED by this one
// newsletter, and repeated as it states it: that on October 21 the A.I.
// company reported its A.I. had exposed a critical flaw in PHP; that the
// company framed it as one of the most impactful security issues in recent
// memory; that companies and governments rushed to patch or go offline; that a
// security research team said the flaw lets an attacker run code on affected
// servers or read sensitive process memory; that a web survey company
// estimates 69.3 percent of websites use PHP; that a threat-intelligence
// firm's team learned of it the afternoon before, because the information
// leaked ahead of a coordinated disclosure. REPORTED by a web search over
// secondary coverage on 2026-12-01 (a mediated read, not the primary
// advisories): coverage generally describes TWO flaws found by researchers
// with the help of the company's model, and the accounts disagree on the day
// of the patch and of the planned disclosure. sov71's own mediated read
// (2026-10) reported two flaws, a researcher using A.I., and roughly 70
// percent. ESTABLISHED, stated plainly: a program that leaks memory can leak
// whatever secrets were in that memory, so secrets a vulnerable server held
// are changed after the patch. MEASURED in our own house: no .php file and no
// PHP package manifest in this repository; fifteen compose files under
// infra/, and no image named for PHP or a common PHP application. NOT
// VERIFIED: the primary advisories; whether any image we did not build, the
// home server's own management pages, or our network gear runs PHP inside.
// RE-REVIEWED 2026-12-15 against PHP's own change log (php.net/ChangeLog-8.php,
// read directly): the releases dated 22 Oct 2026 (8.3.36, 8.4.27, 8.5.12)
// each open with "Fixed GHSA-w8hw-w9fx-j79w, GHSA-6wmf-4rv5-p3rp (Avoid state
// corruption via bailout)". ESTABLISHED by that primary source: TWO advisories,
// fixed in releases dated 22 October. STILL NOT VERIFIED: the two advisory
// pages themselves, who found them, the finder's ranking, the 69.3 percent,
// and whether anything in the house we did not build runs PHP inside.
// re-review: 2027-03-23 (re-reviewed 2026-12-23: the sources are still unread from this environment).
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

const WEEK = 102;
const ID = 'sov102-he-shall-not-be-afraid-of-evil-tidings';
const TITLE = 'He shall not be afraid of evil tidings - the second report of the PHP flaw, the finder’s own headline, and the heart that is fixed';

// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov102: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov102: reference does not resolve in the corpus -> "${r}"`);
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
// The sentences every reader place must carry (DR-0795).
// -----------------------------------------------------------------------------
const REVIEW = 're-review: 2026-12-15';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED by one newsletter, and repeated as it states it: that the A.I. company reported on October 21 that its A.I. had exposed a critical flaw in PHP; that the company called it one of the most impactful security issues in recent memory; that companies and governments rushed to patch their websites or take them offline; that a security research team said the flaw lets an attacker run code on affected servers or read sensitive process memory; that a web survey company estimates PHP is used by 69.3 percent of websites; and that the details leaked ahead of a coordinated disclosure. REPORTED by secondary coverage read through a search, not by the advisories themselves: two flaws, found by researchers with the help of the company's model, and a patch day and a planned disclosure day that the accounts do not agree on. ESTABLISHED, and stated plainly: a flaw that lets memory be read can give away whatever secrets were in that memory, so the secrets a vulnerable server held are changed after it is patched. MEASURED in our own house, from the files in this repository: not one PHP file and no PHP package list; fifteen container recipes for the home server, and none names a PHP image or a common PHP application. STILL OPEN: the PHP project's own advisories are the final word on the details, and the lesson follows them where they differ; and whether any image we did not build, the home server's own management pages, or our network gear runs PHP inside is still an open question. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. A news letter told us this story. We did not test it ourselves. So we say it was told to us. Other reports tell the story a little differently. Some things are sure. A fix should go on fast. A secret that may have been seen should be changed. We looked at our own notes. Our app does not use PHP. Our home computer boxes do not name PHP. We have not looked inside every box yet. So that part is still an open question. We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Told to us by one newsletter, and not tested by us: who found the flaw, how big the finder said it was, the 69.3 percent, and that the news leaked early. Other reports tell it a little differently, and the official notices from the PHP project are the final word. Sure: a patch goes on fast, and a secret that may have been read gets changed. Measured in our own files: no PHP file anywhere, and fifteen container recipes with none naming PHP. Still open: whether something we did not build hides PHP inside, like a router's settings page. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Reported by one newsletter: the finder, the finder's own ranking of it, the 69.3 percent, and the leak before the coordinated disclosure. Reported by other coverage: two flaws, and dates that do not line up. The official advisories are the final word. Established: patch fast, and rotate any secret a vulnerable server held in memory. Measured in our repo: zero PHP files, no PHP package list, and fifteen compose files with no PHP image. Still open: whether a third-party image, the server's admin pages, or the router runs PHP inside. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. Who found the flaw, how its finder ranked it, the share of websites said to use PHP, and the early leak are reported by a single newsletter and repeated as it states them; other coverage, read through a search rather than at the source, speaks of two flaws and does not agree on the dates, and the project's own advisories remain the authority on the details. That a patch should be applied promptly, and that any secret a vulnerable server held in memory should be changed afterward, is established. What this lesson says of the house is traced to its own files: not one PHP file, no PHP package list, and fifteen container recipes, none of which names a PHP image. Whether an image the house did not build, the server's own management pages, or the network equipment runs PHP within it remains an open question, and no conclusion is drawn about it. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - when a headline says the sky is falling, what is the first thing you want to know - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, Psalms 112:7. Children, ask your mother, your father or a grandparent about a time scary news came and they stayed calm and did the next right thing; hear the whole of it before you reply, then retell their story back to them in your own words. Then ask a friend this: who told us how big this news was, and did they have a reason to make it sound big. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - when you hear scary news, what helps your heart be still - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, Psalms 112:7. Children, ask your mom or your dad or your grandma or your grandpa about a time they heard bad news and did not panic. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: if two people tell a story two ways, how do we find out what is true. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - when everyone online is freaking out about something, how do you decide what to do - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, Isaiah 8:12. Children, ask your mom, your dad or a grandparent about a time they had to change a password or a lock because someone might have seen it; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: who gains when a story sounds as big as possible. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - when the company that found a problem is also the one telling you how big it is, how much do you trust the size - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, Proverbs 27:2. Children, ask your mom, your dad or a grandparent about a time two people told them the same story two ways, and how they found out what really happened; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: what is one thing we would actually do if the sky really were falling. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - which frightening headline do you remember that turned out smaller than it sounded, and which turned out larger - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Psalms 112:7. Children, ask your parents or your grandparents how they kept steady through alarming news in their own lifetime, and what they did that day with their own hands; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: whose voice do we let set the size of our fear. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson. The Word opens it, and no word about PHP stands above it.
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a technology newsletter into this lane with one word typed above it: Lessons. Its lead story asked a question in its headline: is the sky falling. Under it was a flaw in PHP, a language a great share of the web is built on, found with the help of an A.I., with its details leaked before the planned day, and the world rushing to patch or to go offline. The sponsor notes, the links and the footer are left out; the teaching needs none of them.`,
  `THE WORD FIRST, IN THE HEART. Before there was a website, the psalmist described the man who fears Yahweh, and what bad news does and does not do to him: {{kjv:Psalms 112:7}} Notice what the verse does not say. It does not say he never hears evil tidings. He hears them. It does not say the tidings are false. Some are true. It says his heart is fixed. It is set, like a post sunk in the ground, so the wind of the news moves the branches and not the root.
And Yahweh told Isaiah how to stand when a whole people is shaking with one alarm: {{kjv:Isaiah 8:12}} Do not take on the crowd's fear as your own. Then He told him where fear belongs: {{kjv:Isaiah 8:13}} The fear of Yahweh is not one more alarm added to the pile. It is the one fear that puts every other fear in its place.`,
  `WHAT IS NEW HERE. This course has already taught this very story. Week seventy-one, Hide thyself for a little moment, read the first report of the PHP flaw and taught the silence that protects while a fix is built, the gate shut on purpose, the hold that broke early, and the tool that finds a hole being the tool that opens it. Week one hundred and one taught the watchman's work when a shared runtime is flawed: find every copy, patch, restart and rebuild. And the Software Project Management course, in its eleventh lesson, Too old to patch, took up an advisory on the same flaw and taught why a version past its support cannot be fixed on the day the fix arrives. This week does not teach those again. It takes up what only a second report can teach: who set the size of the story, what two witnesses agree on and where they part, how to answer the question is the sky falling, and one new line in the report that adds a step after the patch.`,
  `WHAT THE SECOND REPORT SAID. Here it is, as the newsletter states it. On October 21 the A.I. company reported that its A.I. had exposed a critical flaw in PHP, the open-source language behind many websites and web applications. The company called it one of the most impactful security issues in recent memory. Around the world, companies and governments rushed to patch their websites or take them offline. A security research team said the flaw lets an attacker run code on affected servers or read sensitive process memory. A web survey company estimates that PHP is used by 69.3 percent of all websites. An executive at a threat-intelligence firm said his team learned of the flaw the afternoon before, because the information leaked ahead of a coordinated disclosure. And then the newsletter said there was no need to panic.`,
  `THE FINDER'S OWN HEADLINE. Look at who said how big it was. The one who called it among the most impactful in recent memory was the company whose A.I. found it. That may be true. The flaw was serious enough that governments switched their own sites off, and we will not shrink a real danger to sound wise. But the Word is plain about praise from one's own mouth: {{kjv:Proverbs 27:2}} And Paul gives the reason: {{kjv:2 Corinthians 10:18}} A company that sells A.I. has a reason to want its A.I. to have found the biggest thing. That does not make the claim false. It makes it a claim to be weighed by someone else's scale. So we let the size of a thing be set by those with nothing to gain from it: the people who had to fix it, the ones who switched off their own services, and the record that comes after.`,
  `TWO WITNESSES, AND WHERE THEY PART. Solomon wrote a rule every reader of news needs: {{kjv:Proverbs 18:17}} The first report always sounds complete, until the second one arrives. This story now has more than one witness. The digest week seventy-one was built from, and the coverage around it, spoke of two flaws found by a researcher with A.I. help. This newsletter speaks of one critical flaw that the company's A.I. exposed. Other coverage says researchers found two flaws with the help of the company's model, and does not agree on whether the fix and the planned announcement fell on the twenty-first or the twenty-second. One source says about seventy percent of websites; this one says 69.3 percent.
The Law set the standard for establishing a matter long before newsrooms existed: {{kjv:Deuteronomy 19:15}} Where the witnesses agree, the matter stands: the flaw was real and serious, a fix shipped, word of it got out before the planned day, and many sites were patched or taken down. Where they part, on how many flaws, who exactly found them, and which day, we do not pick the version we like best. We say the details differ and we wait for the record. And on the percentage, there is a quiet lesson of its own: a survey can only count the sites whose language it can detect, so a share of all websites is a measurement with an edge, not a census.
The Word names the opposite habit: {{kjv:Proverbs 14:15}} The simple are not the people who hear little. They are the people who believe every word they hear, in the order they hear it.`,
  `IS THE SKY FALLING. The newsletter asked it and answered it: no need to panic. That answer is right, and it needs one more half. Panic goes wrong in two directions. One kind freezes and does nothing, because the news is too big to face. The other kind flails, tearing out systems and changing everything at once, and breaks more than the flaw ever would. Jesus spoke to His disciples about far worse news than a software flaw: {{kjv:Matthew 24:6}} See that ye be not troubled. He did not say see that ye not hear. He said hear it, and do not be shaken by it. The fixed heart is not the heart that shrugs. It is the heart steady enough to do the next right thing.
And the Word shows that next right thing too: {{kjv:Proverbs 22:3}} The prudent man is not afraid, and he is not careless. He sees the trouble coming and steps out of its way. That is what the patching was. That is what the sites taken offline for a while were. Not fear. Prudence.`,
  `THE ONE NEW LINE: MEMORY. The second report carries one detail the first did not: the flaw could let an attacker read sensitive process memory. A running program holds things in its memory while it works: the passwords it uses to reach its database, the keys it uses to talk to other services, the session codes of the people signed in at that moment. A flaw that lets a stranger read that memory may have let him copy those secrets, and patching does not take them back out of his hands. So for a server that ran an affected version, the work is not finished at the patch. After the fix is on, the secrets that server held are changed: its database passwords, its keys, and the sessions of its users, who are asked to sign in again. You patch the wall, and then you change the locks, because you cannot know who copied a key while the wall was open.`,
  `WHAT IT MEANS FOR A HOUSEHOLD OR A CHURCH. Most families do not run PHP. But many churches, ministries and small businesses have a website built on a site builder that does, often kept by a volunteer or a hired hand. The fixed heart does not panic and does not shrug. It sends one calm message to whoever keeps the site: did our site run on PHP, was it patched, and were its passwords changed afterward. Then it writes down the answer.`,
  `OUR OWN HOUSE, MEASURED, NOT PAINTED. Here is what our own files show. This app is written in JavaScript, and the repository holds not one PHP file and no PHP package list. The home server's services are written down as fifteen container recipes, and none of them names a PHP image or a common PHP application. So for the parts of the house we wrote, there was nothing to patch. That is a measurement, not a boast, and it has an edge: the recipes name images other people built, and they do not show what is packed inside them; and the home server's own management pages and our network gear were not searched. Whether any of those runs PHP is still an open question, with a date set to look again.`,
  `THE BRIGHT LINE. Every step here is good stewardship: weigh the headline, wait for the witnesses, patch, change the locks, tell the one who keeps the site. None of it is our safety. {{kjv:Proverbs 21:31}} The horse is made ready. We do make it ready. But we do not mistake the readiness for the One who keeps us. That is exactly what lets the heart be fixed: it trusts in Yahweh, not in the patch.`,
  `IT IS HIS HAND. Isaiah's word about fear goes on, in the next verse, to name a sanctuary. The One who is our sanctuary has a name. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands for ever, {{kjv:Hebrews 1:8}} the One by whom all things consist. {{kjv:Colossians 1:17}} The heart is fixed on Him, so the evil tidings do not move it.`,
  `FOUR THINGS FOR THE HOUSE. One: when news is big, ask who set its size, and let another's mouth praise a find, not the finder's own. Two: wait for the second witness; hold fast to what the witnesses agree on, and say plainly where they differ. Three: do not freeze and do not flail; foresee the evil and step aside, by patching or by closing the door for a while. Four: if a server could have had its memory read, patch it and then change every secret it held, and tell whoever keeps the sites you depend on.`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
WHO SENT THIS. Darrell sent us a news letter about computers. He wrote one word on top. The word was Lessons. The news said, is the sky falling? That means, is something very bad about to happen?
THE WORD FIRST. The Bible tells about a man who is not scared of bad news. {{kjv:Psalms 112:7}} Tidings is an old word for news. Fixed means set firm, like a fence post in the ground. The wind can shake the top. But the post does not move. His heart trusts Yahweh, so it stays put.
Yahweh told Isaiah not to be scared just because everyone else is scared. {{kjv:Isaiah 8:12}} Then He told him who to fear. {{kjv:Isaiah 8:13}} That means to honor Yahweh most of all. When we honor Him most, other scary things get smaller.
THE NEWS. Many websites are built with a computer language called PHP. A language is how people tell a computer what to do. A computer helper called an A.I. found a weak spot in PHP. A bad guy could use it. He could make a website do what he wants. He could even peek at secret things the website was holding. People all over the world rushed to fix their websites. Some turned their websites off for a while, to be safe.
WE HEARD THIS BEFORE. We had a lesson about this same story. It was week seventy-one. Today we learn three new things.
NEW THING ONE, WHO SAID IT WAS BIG? The company that found the weak spot said it was one of the biggest ever. Maybe it was big. But the Bible says this. {{kjv:Proverbs 27:2}} That means let other people say you did great. Do not say it about yourself. Paul said it too. {{kjv:2 Corinthians 10:18}} So we listen to the people who had to fix it, too.
A PICTURE YOU KNOW. Think about a boy who catches a fish. He runs home and says it was the biggest fish in the whole lake! Was it? Maybe. But we want to see the fish. And we want to hear from his friend who was there.
NEW THING TWO, TWO STORIES. The Bible says the first story sounds right until someone else tells it. {{kjv:Proverbs 18:17}} Our two news stories did not match in every way. One said one weak spot. One said two. They did not agree on the day. The Bible says a thing is sure when two or three people say the same. {{kjv:Deuteronomy 19:15}} Both stories agree on the big part. The weak spot was real. It got fixed. So we hold on to that part. A silly person believes every word. {{kjv:Proverbs 14:15}} A wise person checks.
NEW THING THREE, DO NOT PANIC. The news letter said there is no need to panic. Jesus said that too, about much bigger news. {{kjv:Matthew 24:6}} Panic is when you get so scared you can not think. Some people freeze. Some people run around and break things. Neither one helps.
But do not just shrug either. A wise person sees trouble coming and gets out of the way. {{kjv:Proverbs 22:3}} Fixing the website was getting out of the way. Turning it off for a while was getting out of the way too.
WHAT IS MEMORY? A computer has a place where it keeps things it is using right now. That place is called memory. It is like your desk while you do homework. Your pencil is there. Your book is open. Maybe a note with a secret code is on it too. When you are done, you put things away. But while you work, it is all out on the desk. Now think about a window by your desk. If the window is open, someone outside could look in. He could read the note with the code. That is what the weak spot did. It opened a window to the desk. Closing the window is good. But he may have read the code already. So you make a new code.
CHANGE THE SECRET. Here is one more thing. The bad guy could peek at secrets. A secret might be a password. A password is like a key. Say you lost your house key. You find the hole in the fence and fix it. Good! But someone might have picked up your key. So you change the lock too. That is what helpers do. They fix the weak spot. Then they change the passwords.
OUR OWN HOUSE. We looked at our own notes. Our app does not use PHP at all. Our home computer has fifteen kinds of boxes written down. None of them says PHP. Some boxes were made by other people. We have not looked inside all of them yet. So we wrote that down to check. We do not pretend it is done.
YAHWEH KEEPS US. Fixing things is good. Changing locks is good. But that is not what keeps us safe in the end. {{kjv:Proverbs 21:31}} We get ready. Yahweh keeps us safe.
JESUS IS THE LAMB. Our heart is fixed on Jesus. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} {{kjv:John 3:16}} His throne lasts forever. {{kjv:Hebrews 1:8}} He holds everything together. {{kjv:Colossians 1:17}}
FOUR THINGS TO DO. Ask who said it was big. Wait for the second story. Do not panic, and do not shrug. Fix it, then change the lock. Then thank Yahweh, who keeps us.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
WHO SENT THIS. Darrell forwarded a tech newsletter with one word on top: Lessons. Its headline asked, is the sky falling? The story was a weak spot in PHP, a language a huge part of the web runs on. An A.I. helped find it, the news leaked early, and the whole world rushed to patch or go offline.
THE WORD FIRST. A psalm describes the person who trusts Yahweh when bad news shows up: {{kjv:Psalms 112:7}} He still hears the news. The news might even be true. But his heart is fixed, set in place like a post in concrete. The news shakes the branches, not the root.
When a whole nation was panicking, Yahweh told Isaiah: {{kjv:Isaiah 8:12}} Do not catch the crowd's fear like a cold. Then He showed where fear belongs: {{kjv:Isaiah 8:13}} When Yahweh is the One you honor most, every other fear shrinks to its real size.
WE HAVE SEEN THIS STORY. Week seventy-one of this course already taught the first report: keeping quiet while the fix is built, shutting the gate on purpose, and how the secret got out early. Week one hundred and one taught how to find, patch and restart. This week is about what the second report adds.
WHO SET THE SIZE. The company whose A.I. found the flaw called it one of the most impactful security issues in recent memory. Maybe it was. Governments really did switch off their own sites, so it was serious. But think about who is talking. A company that sells A.I. wants its A.I. to have found the biggest thing. The Word says: {{kjv:Proverbs 27:2}} And Paul: {{kjv:2 Corinthians 10:18}} So we do not just take the finder's word for how big it was. We listen to the people who had to clean it up.
A PICTURE YOU KNOW. A YouTuber posts a video titled THE BIGGEST GLITCH EVER FOUND in this game. Maybe it is a real glitch. But he makes money when you click. So before you believe the size, you check what the game's makers said, and what other players saw.
TWO WITNESSES. Solomon wrote: {{kjv:Proverbs 18:17}} The first story always sounds complete until someone else tells it. Our stories do not fully match. One report said a researcher used A.I. to find two flaws. This newsletter said the company's A.I. exposed one critical flaw. Other coverage disagrees on the exact day of the fix. The Law set the rule: {{kjv:Deuteronomy 19:15}} Where the witnesses agree, we can stand on it: the flaw was real, a fix came out, the news leaked early, and lots of sites were patched or shut. Where they differ, we just say so. And the Word warns about the opposite: {{kjv:Proverbs 14:15}} Simple does not mean you heard too little. It means you believed everything you heard.
HOW TO READ A SCARY HEADLINE. Here is a simple habit for the next time your feed blows up. First, slow down. Nothing you do in the next ten seconds will fix anything, but a lot of bad choices get made in those ten seconds. Second, ask who is talking. Is it the person who found the problem, the person selling the fix, the people who had to clean it up, or someone getting paid for your click? Third, look for a second source that does not depend on the first one. Fourth, write down what both sources agree on. That is the part you can act on. Fifth, ask one honest question: does this touch anything I use or anything my family runs? If not, you can pray for the people fixing it and get on with your day. If yes, do the next right thing calmly, like changing a password or telling the adult who runs the family computer. This is not being cold. It is being steady, so your help is actually help.
IS THE SKY FALLING? The newsletter said no need to panic. Jesus said something like it about far worse news: {{kjv:Matthew 24:6}} Panic goes wrong two ways. Some people freeze and do nothing. Others freak out and change everything at once and break stuff. The fixed heart does neither. It does the next right thing. {{kjv:Proverbs 22:3}} Patching was stepping out of the way. Taking a site offline for a while was too. That is not fear. That is being wise.
THE NEW PART: MEMORY. The second report said the flaw could let an attacker read a server's memory. While a website runs, its memory holds secrets: the password to its database, keys to other services, and the logins of people using it right then. If someone could read that, they might have copied those secrets. Patching does not un-copy them. So after the patch, the people running the site change the passwords and keys, and make users sign in again. Fix the hole, then change the locks.
YOUR PART. You probably do not run a website. But maybe your church, your team or a family business has one. A calm message to whoever runs it is a good thing: did our site use PHP, did it get patched, and did the passwords get changed after? That is the watchman's job, done without panic. And do the same for yourself. If an app or a site you use says it had a security problem and asks you to sign in again or pick a new password, do it that day, and do not reuse that password anywhere else. That is changing your own lock, and it takes two minutes.
OUR OWN HOUSE. We checked our own files. This app is written in JavaScript, and there is not one PHP file in it. The home server has fifteen container recipes, and none names PHP. So there was nothing of ours to patch. But we have not checked inside images other people built, the server's own settings pages, or our router. That is written down to check.
THE BRIGHT LINE. Getting ready is good. It is still not what keeps us safe. {{kjv:Proverbs 21:31}} We get the horse ready, and we trust Yahweh, not the patch.
IT IS HIS HAND. Our heart is fixed on a Person. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne lasts forever, {{kjv:Hebrews 1:8}} the One who holds all things together. {{kjv:Colossians 1:17}}
FOUR THINGS. Ask who set the size of the story. Wait for the second witness. Do not freeze and do not freak out. Patch it, then change the passwords, and tell whoever runs the sites you use.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
WHO SENT THIS. Darrell forwarded a tech newsletter with one word above it: Lessons. The headline asked if the sky was falling. The story was a flaw in PHP, the language under a big share of the web. An A.I. helped find it. Details leaked before the planned date. Companies and governments rushed to patch or go dark.
THE WORD FIRST. Start with a heart that bad news cannot move: {{kjv:Psalms 112:7}} He hears the evil tidings. They may be true. But his heart is fixed, set like a post in the ground. The wind moves the top and not the root.
When Judah was shaking with one shared alarm, Yahweh told Isaiah: {{kjv:Isaiah 8:12}} Do not borrow the crowd's fear. Then He named the right fear: {{kjv:Isaiah 8:13}} The fear of Yahweh is not one more alarm. It is the one that ranks the rest.
NOT A REPEAT. Week seventy-one already taught this story's first report: protective silence, the gate shut on purpose, the hold that broke, and the tool that cuts both ways. Week one hundred and one taught find, patch, restart and rebuild. This week takes what only a second report can teach.
WHO SET THE SIZE. The newsletter says the company whose A.I. found the flaw framed it as one of the most impactful security issues in recent memory. That might be accurate. Governments switching off their own services says it was serious. But notice the source. A company that sells A.I. benefits when its A.I. finds something huge. The Word: {{kjv:Proverbs 27:2}} And Paul: {{kjv:2 Corinthians 10:18}} So let the size be set by people with nothing to gain: the maintainers, the defenders, and the record that follows.
A CASE YOU ALREADY KNOW. A phone maker announces its new camera is the best ever made. Maybe. You still wait for the reviews. Then you read what reviewers with no deal agree on.
TWO WITNESSES. {{kjv:Proverbs 18:17}} The first report always sounds complete. Here the witnesses part on details. The report week seventy-one used said two flaws, found by a researcher with A.I. help. This newsletter says one critical flaw, exposed by the company's A.I. Other coverage says two flaws, found by researchers using the company's model. The dates of the fix and the planned disclosure do not line up across sources. One says about seventy percent of sites. This one says 69.3. Now apply the standard: {{kjv:Deuteronomy 19:15}} What the witnesses agree on stands. The flaw was real and serious. A fix shipped. Word leaked early. Many sites patched or went offline. What they disagree on, you report as disagreement. You do not pick your favorite. One more catch on the percentage. A web survey can only count sites whose language it can detect. So treat the figure as a measurement with an edge, not a census. The opposite habit: {{kjv:Proverbs 14:15}}
READING A SECURITY HEADLINE, STEP BY STEP. When a story like this one breaks, the people who actually keep systems running tend to follow the same quiet order, and you can borrow it for any alarming news. They start by asking whether the thing named in the headline is something they run at all, because a flaw in software you do not use is a story about someone else's house. If they do run it, they look for the maintainers' own advisory rather than a summary of a summary, and they read which versions are affected before they touch anything. They check whether the vulnerable part faces the internet, since a server strangers can reach is fixed before one that sits behind a locked door. They patch, they confirm the new version is the one that is actually running, and, when the flaw could have exposed secrets, they rotate those secrets as well. Only after all of that do they write up what happened, so the next alarm goes faster. Notice that nothing in that order is panic and nothing in it is a shrug. Each step is small and checkable, and that is exactly what a fixed heart looks like when it puts its hands to the work.
IS THE SKY FALLING. The newsletter said no need to panic. Right, but incomplete. Panic fails in two directions. Freeze and do nothing. Or flail, ripping out systems all at once and breaking more than the flaw would. Jesus, about far worse news: {{kjv:Matthew 24:6}} Hear it. Do not be shaken. Then act: {{kjv:Proverbs 22:3}} Patching was stepping aside. Going offline for a while was stepping aside. That is prudence, not fear.
THE NEW DETAIL: MEMORY. The second report says the flaw could let an attacker read sensitive process memory. A running server holds secrets in memory. Database passwords. API keys. Session tokens for whoever is signed in. If memory could be read, assume those may have been copied. A patch closes the hole. It does not recall stolen keys. So after patching an affected server, rotate its credentials and keys. Then end active sessions so users sign in again. Patch the wall, then change the locks.
WHERE YOU COME IN. Your church, your club or a family business may run a site on a PHP-based builder. Send one calm message to whoever maintains it. Ask three things. Did it run PHP? Was it patched? Were the credentials rotated afterward? Then write down the answer.
OUR OWN HOUSE. We measured our own repo. The app is JavaScript, and there are zero PHP files and no PHP package list. Fifteen compose files define the home server's containers, and none names a PHP image. So nothing we wrote needed this patch. The gap, named plainly: a compose file shows the image name, not what a third-party image carries inside. We also have not searched the server's own admin pages or the router. That check is dated.
THE BRIGHT LINE. All of this is stewardship, not safety. {{kjv:Proverbs 21:31}} We prepare the horse. We trust Yahweh, not the patch. That trust is what keeps the heart fixed.
IT IS HIS HAND. The heart is fixed on a Person. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands forever, {{kjv:Hebrews 1:8}} the One in whom all things hold together. {{kjv:Colossians 1:17}}
FOUR THINGS. Ask who set the size. Wait for the second witness, and say where the witnesses differ. Neither freeze nor flail. Patch, rotate every secret the server held, and warn whoever runs the sites you depend on.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
WHO SENT THIS. Darrell forwarded a technology newsletter with the single word Lessons written above it. Its lead story bore the headline, is the sky falling, and concerned a flaw in PHP, the programming language on which a very large share of the world's websites is built. The flaw had been found with the help of artificial intelligence, its details had escaped before the appointed day, and organizations across the world hurried either to repair their sites or to take them offline.
THE WORD FIRST. The psalmist describes the man who fears Yahweh, and what ill news can and cannot do to him: {{kjv:Psalms 112:7}} He is not spared the hearing of evil tidings, nor are such tidings always false. What distinguishes him is that his heart is fixed, set firm like a post sunk deep in the ground, so that the wind of the report stirs the branches and leaves the root where it was.
When a whole people trembled under one shared alarm, Yahweh instructed Isaiah: {{kjv:Isaiah 8:12}} He was not to take the crowd's fear as his own. And then he was told where fear rightly belongs: {{kjv:Isaiah 8:13}} The fear of Yahweh is not one more alarm added to the rest; it is the one fear that sets every other in its proper proportion.
WHAT IS NEW HERE. This course has taught the same event once already. Week seventy-one considered the first report of the PHP flaw, with the silence that protects while a remedy is prepared, the gate closed deliberately, the confidence that broke too soon, and the tool that cuts in both directions. Week one hundred and one taught the steward's work when a shared runtime is flawed, and the eleventh lesson of the Software Project Management course, Too old to patch, considered why an unsupported version cannot be repaired on the day the repair arrives. This week takes up only what a second report can teach.
WHO SET THE SIZE OF THE STORY. The newsletter records that the company whose A.I. found the flaw described it as one of the most impactful security issues in recent memory. That may well be so; governments do not switch off their own services lightly. Yet the source deserves notice. A company that sells artificial intelligence has every reason to wish its product had found something of the first magnitude. The Word is plain on the point: {{kjv:Proverbs 27:2}} And the apostle gives the reason: {{kjv:2 Corinthians 10:18}} The finder's estimate is therefore weighed on another's scale: that of the maintainers who repaired it, the defenders who acted on it, and the record that follows.
AN ILLUSTRATION FROM ORDINARY LIFE. A man who has found a promising seam of coal does not ask the county to accept his own estimate of its size. He sends for the surveyor, because the one who will profit by the find is not the one who should measure it.
TWO WITNESSES, AND WHERE THEY DIFFER. Solomon observed: {{kjv:Proverbs 18:17}} The first account always seems complete until a second is heard. The accounts of this event do not wholly agree. The report on which week seventy-one was built spoke of two flaws found by a researcher with A.I. assistance; this newsletter speaks of one critical flaw exposed by the company's A.I.; other coverage speaks of two flaws found by researchers with the help of the company's model, and the sources differ on the day of the repair and of the planned announcement. One gives roughly seventy percent of websites, and this one 69.3 percent. The Law long ago supplied the standard: {{kjv:Deuteronomy 19:15}} On what the witnesses share, the matter is established: the flaw was real and grave, a remedy was published, word of it escaped early, and a great many sites were repaired or withdrawn. On what they do not share, the honest course is to say that they differ and to await the record. Even the percentage deserves a caution, since a survey can count only those sites whose language it is able to detect. The contrary habit is named plainly: {{kjv:Proverbs 14:15}}
IS THE SKY FALLING. The newsletter answered its own question: there was no need to panic. The answer is sound, but incomplete. Panic errs in two directions: it freezes and does nothing, or it flails, dismantling systems in haste and doing more harm than the flaw itself. Our Lord spoke of far graver tidings than these: {{kjv:Matthew 24:6}} He did not forbid the hearing; He forbade the trouble of heart. And the Word supplies the steady course: {{kjv:Proverbs 22:3}} To repair a site promptly, or to take it offline for a season, is not fear but foresight.
THE NEW PARTICULAR: MEMORY. The second report adds a detail the first did not: the flaw could allow an attacker to read a server's working memory. While it runs, a program holds in memory the passwords by which it reaches its records, the keys by which it speaks to other services, and the sessions of those signed in at that moment. If such memory could be read, those secrets may have been copied, and no repair recalls what has already been taken. For any server that ran an affected version, therefore, the work does not end with the repair. Its passwords and keys are changed afterward, and its users are asked to sign in again. One mends the wall, and then one changes the locks.
FOR THE CHURCH AND THE HOUSEHOLD. Few families run such software, but many congregations, ministries and small businesses keep a website built on a PHP-based builder, often tended by a volunteer. A single unhurried inquiry is in order: whether the site ran on PHP, whether it was repaired, and whether its passwords were changed afterward, with the answer written down.
OUR OWN HOUSE. The house's own files were examined. The application is written in JavaScript; the repository holds not one PHP file and no PHP package list; and the fifteen container recipes for the home server name no PHP image. Nothing the house wrote required this repair. The limit of that finding is stated: the recipes name images that others prepared without showing their contents, and the server's own management pages and the network equipment were not searched. That question carries a date.
THE BRIGHT LINE. All of this is faithful stewardship, and none of it is our security in the end. {{kjv:Proverbs 21:31}} The horse is prepared, and rightly; but the heart is fixed on Yahweh and not upon the preparation, and that is precisely why it is not afraid.
IT IS HIS HAND. The heart is fixed upon a Person. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son whom the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne endures for ever, {{kjv:Hebrews 1:8}} and the One in whom all things consist. {{kjv:Colossians 1:17}}
FOUR THINGS FOR THE HOUSE. Ask who set the size of the report, and let another's mouth praise the find. Await the second witness, holding to what the witnesses share and naming where they differ. Neither freeze nor flail, but foresee the evil and step aside. And where memory may have been read, repair, then change every secret the server held, and inform whoever keeps the sites you rely upon.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a technology newsletter with one word typed above it: Lessons. Its headline asked whether the sky was falling over a flaw in PHP, found with A.I. help, leaked before its planned day, and patched or switched off around the world.
THE WORD FIRST. Psalms 112:7 opens the hour - not afraid of evil tidings, the heart fixed - with Isaiah 8:12 beside it - neither fear ye their fear. {{kjv:Psalms 112:7}} {{kjv:Isaiah 8:12}}
THE TEACHING. Week seventy-one taught this story's first report. A second report teaches four new things: ask who set the size of the story, because the finder praised its own find; hold to what two witnesses agree on and say where they differ; neither freeze nor flail, but foresee the evil and step aside; and where a server's memory could be read, patch it and then change every secret it held.
THE BRIGHT LINE. Safety is of Yahweh, not of the patch. {{kjv:Proverbs 21:31}}
THE TIERS. REPORTED by one newsletter: the finder, its own ranking, the 69.3 percent, the memory detail and the early leak. REPORTED by secondary coverage: two flaws and dates that disagree. ESTABLISHED: change secrets a vulnerable server held. MEASURED: no PHP in our repository; fifteen container recipes name no PHP image. STILL OPEN: what third-party images, the server's admin pages and the router run; the advisories are the final word on the details. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 102, because a house that runs its own services reads the news about them with a fixed heart and its own measurements.
CLOSE. Jesus, the Lamb of Yahweh and the Eternal Son, is where the heart is fixed. {{kjv:John 1:29}}`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 102 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One headline that scared you, and who set its size. One story you heard two ways, and what both versions agreed on. One password or key you should change because someone might have seen it. {{kjv:Psalms 112:7}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Psalms 112:7}} {{kjv:Isaiah 8:12}} {{kjv:Proverbs 27:2}} {{kjv:Proverbs 18:17}} {{kjv:Deuteronomy 19:15}} {{kjv:Matthew 24:6}} {{kjv:Proverbs 22:3}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own work.
First, read Psalms 112:1-8. Mark what the man who fears Yahweh hears, and what his heart does. Write one sentence on the last bad news that moved your root and not just your branches.
Second, read Isaiah 8:11-14. Write down what fear Isaiah was told to refuse, and what fear he was told to keep.
Third, read Proverbs 18:17 and Deuteronomy 19:15 together. Write down one story you believed on the first telling that changed when you heard the second.
And one verification reading, because this course works this way. The finder, its ranking, the percentage and the memory detail are reported by one newsletter; two flaws and the disputed dates are reported by other coverage; the advisories are the final word. Changing secrets a vulnerable server held is established. Our own files are measured. What third-party images and our own gear carry is still open.`,
    plan: `PLAN. Decide four steps before the week starts, and decide who hears them.
One: the size. Pick one alarming headline this week and write down who first said how big it was, and whether they gain from it.
Two: the witnesses. Find a second account of the same story and list what the two agree on and where they part.
Three: the locks. Name one password you have reason to think someone may have seen, and decide when you will change it.
Four: the keeper. Name one website your church, family or work depends on, and the person who keeps it.
Then name the person who will ask you about all four on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Change the password you named, and sign out of the places it was used.
Send one calm message to whoever keeps the site you named, asking whether it was patched and its passwords changed.
Teach the verse at a meal: he shall not be afraid of evil tidings. Ask a child what helps their heart stay still.
At the end of the week, answer three questions to the person who is asking. Who set the size? What did the witnesses agree on? What did you change?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lessons, over a technology newsletter, answered from the Word.`,
    `The hour opened in the fixed heart, Psalms 112:7, before any word about PHP.`,
    `Isaiah 8:12-13: refuse the crowd's fear, and let Yahweh be the fear that ranks the rest.`,
    `One teaching, one lesson: week seventy-one's first report named, and only the second report's new teaching built.`,
    `The finder's own headline weighed on another's scale (Proverbs 27:2; 2 Corinthians 10:18).`,
    `Two witnesses: what they agree on stands, where they part is said plainly (Proverbs 18:17; Deuteronomy 19:15).`,
    `A share of all websites taught as a measurement with an edge, not a census.`,
    `Neither freeze nor flail: foresee the evil and step aside (Matthew 24:6; Proverbs 22:3).`,
    `The new line in the report: memory that could be read means secrets that must be changed after the patch.`,
    `A calm question for whoever keeps the church or business website.`,
    `Our own repository measured: no PHP file, no PHP image, and the honest gap in third-party images and our own gear named.`,
    `Safety is of Yahweh (Proverbs 21:31); the heart fixed on Jesus, the Lamb of Yahweh and the Eternal Son.`,
    `The reported, the established, the measured and the still-open told apart in every reader place, with a dated re-review.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Proverbs 18:17',
      title: 'The two phone calls',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A grandfather got a phone call from a neighbor down the road. The creek was over the bridge, the neighbor said, and the whole road was gone. The grandfather's first thought was to load the truck and leave.
His granddaughter, visiting for the week, asked whether anyone else had seen it. So he called the man who drove the school bus on that road every morning. The bus driver had crossed an hour before. Water was over one end of the bridge, he said, ankle deep, and the county had set out a sign.
Two witnesses. They agreed the creek was up and the bridge was wet. They did not agree on gone. The grandfather did not load the truck. He did not shrug either. He moved the car to high ground, filled the water jugs, and called back in two hours. By supper the creek was down.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Proverbs 22:3',
      title: 'The lock that was not changed',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A small ministry's website ran on a popular site builder, kept by a volunteer. When word of a serious flaw went around, the volunteer applied the update that same night and wrote to the pastor that all was well.
The update closed the hole. But the flaw had been the kind that let a stranger read what the server held in memory, and the site's database password had been sitting in that memory the whole time. Nobody changed it. Weeks later, the donor list turned up where it should not have been.
The volunteer told the pastor plainly what had happened, and what had been skipped. Together they changed every password, wrote to every donor, and wrote one new line at the top of their checklist: after the patch, change the locks.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What does Psalms 112:7 say about the man who trusts Yahweh?',
        options: ['He never hears bad news', 'He is not afraid of evil tidings; his heart is fixed', 'He believes every report'],
        answer: 1,
        explain: 'He still hears the evil tidings. His heart is fixed, trusting Yahweh, so the news moves the branches and not the root.',
      },
      {
        q: 'In Isaiah 8:12-13, what fear does Yahweh tell Isaiah to refuse, and what fear to keep?',
        options: ['Refuse the crowd’s fear; let Yahweh be your fear', 'Refuse all fear of every kind', 'Keep the crowd’s fear so you fit in'],
        answer: 0,
        explain: 'Neither fear ye their fear. Sanctify Yahweh of hosts and let Him be your fear: the one fear that ranks all the others.',
      },
      {
        q: 'Which earlier week of this course already taught the first report of this same PHP story?',
        options: ['Week one', 'Week seventy-one', 'Week one hundred and two'],
        answer: 1,
        explain:
          'Week seventy-one, Hide thyself for a little moment, taught the silence that protects and the gate shut on purpose. This week builds only what the second report adds.',
      },
      {
        q: 'Who called the flaw one of the most impactful security issues in recent memory?',
        options: ['A government agency', 'The company whose A.I. found it', 'Nobody'],
        answer: 1,
        explain: 'The finder ranked its own find. That may be true, but Proverbs 27:2 says let another man praise thee, and not thine own mouth.',
      },
      {
        q: 'What does Proverbs 18:17 teach about the first report of a story?',
        options: ['The first report is always right', 'It seems just until a second comes and searches it', 'Only the second report matters'],
        answer: 1,
        explain: 'He that is first in his own cause seemeth just; but his neighbour cometh and searcheth him. Wait for the second witness.',
      },
      {
        q: 'When the witnesses to a story differ on details, what is the honest course?',
        options: ['Pick the version you like best', 'Hold to what they agree on and say plainly where they differ', 'Throw out the whole story'],
        answer: 1,
        explain:
          'At the mouth of two or three witnesses the matter is established (Deuteronomy 19:15). What they share stands; what they do not, we name as a difference.',
      },
      {
        q: 'Which two ways does panic go wrong?',
        options: ['It freezes or it flails', 'It reads too slowly', 'It trusts too much'],
        answer: 0,
        explain: 'Some freeze and do nothing; some rip out everything at once and break more than the flaw would. The fixed heart does the next right thing.',
      },
      {
        q: 'What does Proverbs 22:3 say the prudent man does when he foresees evil?',
        options: ['He ignores it', 'He hides himself, stepping out of its way', 'He spreads the alarm'],
        answer: 1,
        explain: 'Patching a site, or taking it offline for a while, is stepping out of the way. That is prudence, not fear.',
      },
      {
        q: 'If a flaw could let an attacker read a server’s memory, what must happen after the patch?',
        options: ['Nothing more; the patch undoes everything', 'Change the passwords, keys and sessions the server held', 'Turn the server off forever'],
        answer: 1,
        explain: 'Memory holds secrets while a program runs. A patch closes the hole but cannot recall a copied key, so the locks are changed too.',
      },
      {
        q: 'According to Proverbs 21:31, where does safety come from?',
        options: ['From the horse', 'From Yahweh', 'From the newest patch'],
        answer: 1,
        explain: 'Proverbs 21:31 says the horse is prepared, but safety is of Yahweh. We prepare, and the heart is fixed on Him, not on the preparation.',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Psalms 112:7 and Isaiah 8:12-13 aloud before you say one word about any computer. Then ask the room: what is the last headline that made your heart race?
MINUTES 0 TO 12 - THE FIXED HEART. Psalms 112:7 and Isaiah 8:12-13. Ask: what is the difference between not hearing bad news and not being moved by it?
MINUTES 12 TO 20 - WHAT IS NEW. Name week seventy-one, which taught this story's first report, and week one hundred and one. Say plainly that this hour builds only on what the second report adds.
MINUTES 20 TO 32 - WHO SET THE SIZE, AND THE TWO WITNESSES. The finder's own headline (Proverbs 27:2; 2 Corinthians 10:18). Where the witnesses agree and where they part (Proverbs 18:17; Deuteronomy 19:15; Proverbs 14:15).
MINUTES 32 TO 44 - IS THE SKY FALLING. Freeze and flail (Matthew 24:6). Foresee and step aside (Proverbs 22:3). Then the memory line: patch, then change the locks.
MINUTES 44 TO 52 - THE CHURCH SITE AND OUR HOUSE. One calm question to whoever keeps the site. Our own files: no PHP file, no PHP image, and the open question in third-party images and our own gear.
MINUTES 52 TO 60 - HIS HAND. Proverbs 21:31 for the bright line. John 1:29, John 3:16, Hebrews 1:8 and Colossians 1:17. Give the four household habits and the week's assignment.
WHAT NOT TO DO. Do not re-teach week seventy-one's silence and gates, or week one hundred and one's find-patch-restart; point to them. Do not state the newsletter's details as tested; they are reported, and other accounts differ. Do not dismiss the danger as hype; it was real and serious. Do not name any person from the newsletter. Do not teach the newsletter's pay or jobs items here. Do not let the machinery stand over the Word; the Word frames the hour.`,
    talkingPoints: [
      `He shall not be afraid of evil tidings: his heart is fixed (Psalms 112:7).`,
      `Neither fear ye their fear (Isaiah 8:12); let Him be your fear (Isaiah 8:13).`,
      `Week seventy-one taught the first report; this hour teaches the second.`,
      `Let another man praise thee, and not thine own mouth (Proverbs 27:2).`,
      `Not he that commendeth himself is approved (2 Corinthians 10:18).`,
      `The first in his own cause seemeth just (Proverbs 18:17).`,
      `At the mouth of two or three witnesses (Deuteronomy 19:15).`,
      `The simple believeth every word (Proverbs 14:15).`,
      `See that ye be not troubled (Matthew 24:6); neither freeze nor flail.`,
      `The prudent man foreseeth the evil and hideth himself (Proverbs 22:3).`,
      `Memory that could be read means secrets that must be changed.`,
      `Safety is of Yahweh (Proverbs 21:31).`,
    ],
    discussionPrompts: [
      `What headline has moved your root and not just your branches?`,
      `When has a finder or a seller told you how big their own find was?`,
      `What story did you believe on the first telling that changed on the second?`,
      `Do you tend to freeze or to flail when the news is bad?`,
      `Which password or key do you have reason to change this week?`,
      `How does a heart fixed on Jesus change the way you read the news?`,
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
console.log(`sov102: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov102: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov102: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov102: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov102: refusing to splice a lesson that fails the four-band ladder');
}

// -----------------------------------------------------------------------------
// Splice
// -----------------------------------------------------------------------------
const OPEN = 'export const SOVEREIGN_AI_MODULES = [';
let src2 = readFileSync(CATALOG, 'utf8');
let end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
if (end2 < 0) throw new Error('sov102: could not find the end of SOVEREIGN_AI_MODULES');

if (src2.includes(ID)) {
  if (!process.argv.includes('--rebuild')) throw new Error(`sov102: ${ID} is already in the catalog; pass --rebuild to replace it`);
  const from = src2.indexOf(`  {\n    "id": "${ID}"`);
  if (from < 0) throw new Error('sov102: the id is in the file but not as a module literal; refusing to rebuild');
  const withComma = src2.indexOf('\n  },', from);
  const atArrayEnd = src2.indexOf('\n  }\n];', from);
  const ends = [
    withComma >= 0 && withComma < end2 ? { at: withComma, len: '\n  },'.length, back: 0 } : null,
    atArrayEnd >= 0 && atArrayEnd < end2 ? { at: atArrayEnd, len: '\n  }'.length, back: ','.length } : null,
  ]
    .filter(Boolean)
    .sort((a, b) => a.at - b.at);
  if (!ends.length) throw new Error('sov102: could not find the end of the existing block; refusing to rebuild');
  const { at: closeAt, len, back } = ends[0];
  const excised = src2.slice(from, closeAt + len);
  if (excised.split('"id":').length - 1 !== 1) {
    throw new Error(`sov102: the block to excise holds ${excised.split('"id":').length - 1} ids, expected 1; refusing to rebuild`);
  }
  src2 = src2.slice(0, from - back) + src2.slice(closeAt + len);
  end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
  if (end2 < 0) throw new Error('sov102: the array is not closed after excising; refusing to rebuild');
  if (src2.includes(ID)) throw new Error('sov102: the id survived the excision; refusing to rebuild');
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
if (after.length !== before.length + 1) throw new Error(`sov102: week count went ${before.length} -> ${after.length}, expected exactly one more`);
if (before.includes(WEEK)) throw new Error(`sov102: week ${WEEK} is already taken`);
if (after[after.length - 1] !== WEEK) throw new Error(`sov102: week ${WEEK} is not the top of the course after splicing`);
const occurrences = next.split(`"${ID}"`).length - 1;
if (occurrences !== 1) throw new Error(`sov102: the new id appears ${occurrences} times, expected exactly once`);

writeFileSync(CATALOG, next);

const refs = filled.anchor.ref
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);
for (const r of refs) verseText(r);
console.log(`sov102: spliced ${ID}`);
console.log(`sov102: modules ${before.length} -> ${after.length}; top week ${after[after.length - 1]}`);
console.log(`sov102: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
