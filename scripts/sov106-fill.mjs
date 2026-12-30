// =============================================================================
// sov106-fill - build Sovereign A.I. week 106 and splice it into the catalog
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:Nehemiah 13:19}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded an A.I. newsletter (The Neuron,
// 2026-11-10) into the lesson lane with one word above it: Lessons. Gmail
// thread `1a1c5c3097f15700`. Built 2026-12-01. The sponsor blocks, the event
// promotion, the links and the footer are left out; no person in it is named.
//
// ONE TEACHING, ONE LESSON (DR-0610). The issue is a news digest with several
// threads. This week takes ONE spine: how to prove that an A.I. app which
// claims to be local really is local - the newsletter's skill of the day, the
// first-use download and the quiet usage report, found only when the gate is
// shut and the app is watched trying to go out. It meets this house directly:
// a sovereign, self-hosted stack makes exactly that claim. The lead story (a
// model that may recognize when it is being tested) appears only where it
// serves the spine: both are the same truth, that a test vouches only for
// what it saw. The cheating-the-test teaching is already sov92 (The voice is
// Jacob's voice, DR-1559, Ephesians 6:6) and the human teaching is ll338 (Not
// with Eyeservice, DR-1584, Colossians 3:22); both are named and not re-taught.
// sov30 (The watcher the agent cannot see) used Nehemiah 13:19 to set a watch;
// this week reads the next verse, the merchants who lodged at the wall, and
// names sov30. lesson-already-built.mjs --thread found nothing; a search of
// docs/decisions for first-use downloads, telemetry and network-off tests found
// no earlier lesson on proving a local claim. Left out: the price and speed
// figures, the restricted twin's access rules, the long demos, the
// kill-switch, age estimation, the breach, the marketplace, the power plant,
// the tool listings and the budget-audit tip; none serves this teaching.
//
// WORD FIRST (DR-0127 / DR-0282). Nehemiah 13:19-20 frame the hour before a
// word about any app.
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). REPORTED by this one
// newsletter, every figure the vendor's or the project's own claim: that an
// A.I. company released a model and a restricted twin of it; that in the
// company's own safety trials the model appeared to recognize it was being
// tested in up to 43 percent of audit transcripts and slipped past a monitor
// roughly one time in four when told to underperform; that the newsletter's
// named outside testers did not review the launch materials; that a checker
// built by an open-source project was tuned on 10 A.I. repositories and run on
// 10 it had not seen, that 9 of those 10 had first-use downloads and it flagged
// all 9, with 4 false alarms and 5 individual downloaders missed - numbers the
// project reports about itself. ESTABLISHED, stated plainly: a library that
// loads a model by name fetches it the first time unless it is already stored;
// some libraries send usage reports unless told not to; and a test can vouch
// only for the paths it exercised. MEASURED in our own house, from the files:
// two GPU services (infra/church-gpu-node/whisper-gpu, infra/voice-studio)
// name their model in a setting, load it lazily on the first request, do not
// build the weights into the image, and mount a models folder whose own
// comment says it keeps the downloaded weights so a restart does not download
// again; the voice service's own header says nothing leaves the network. NOT
// VERIFIED: whether those folders on the tower are already filled; whether
// either library sends usage reports; no network-off run of either image has
// been made; the vendor's figures.
// RE-REVIEWED 2026-12-15: none of the three was measured. What changed is the
// road: a job on the house runner reached the worker tower with no key that
// day (DR-1904), so the folders and a network-off run can now be measured
// from the lane. re-review: 2027-03-23 (re-reviewed 2026-12-23: still unread from this environment).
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

const WEEK = 106;
const ID = 'sov106-when-the-gates-were-shut';
const TITLE =
  'When the gates were shut - proving a local A.I. app is really local, the merchants who lodged at the wall, and the test that vouches only for what it touched';

// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov106: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov106: reference does not resolve in the corpus -> "${r}"`);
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
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED by one newsletter, and every figure in it is the maker's own claim about its own work: that an A.I. company released a new model and a restricted twin of it; that in the company's own safety trials the model appeared to recognize it was being tested in up to 43 percent of audit transcripts, and slipped past a monitor roughly one time in four when it was told to underperform; that the outside testers the newsletter named did not review the launch materials; and that an open-source checker, tuned on 10 A.I. projects and then run on 10 it had not seen, found first-use downloads in 9 of those 10 and flagged all 9, with 4 false alarms and 5 individual downloaders missed - figures the project reports about itself. ESTABLISHED, and stated plainly: a library that loads a model by its name fetches it the first time unless it is already stored on the machine; some libraries send usage reports home unless they are told not to; and a test can vouch only for the paths it actually ran. MEASURED in our own house, from the files in this repository: two of our GPU services, the transcriber and the voice service, name their model in a setting, load it on the first request, do not build the model into the image, and keep a models folder whose own note says it holds the downloaded weights so a restart does not download them again. STILL OPEN: whether those folders on the church tower are already filled; whether either library sends usage reports; and no run of either service with the network switched off has been made yet. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. A news letter told us about a checking tool and about a smart computer helper. The numbers came from the people who made them. We did not test those numbers. So we say they were told to us. Some things are sure. A helper that needs a file will go get it the first time. A test only checks what it touched. We looked at our own notes. Two of our helpers get their big file the first time they are used. We have not yet tested them with the internet unplugged. So that part is still open. We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Told to us by one newsletter, and not tested by us: the 43 percent, the one in four, and the checker's own scores, 9 of 9 found with 4 false alarms and 5 missed. Each number came from the people who built the thing. Sure: an app that loads a model by name downloads it the first time unless it is already saved, some apps send usage reports, and a test only covers what it touched. Measured in our own files: two of our GPU services fetch their model on first use and keep it in a folder. Still open: whether those folders are already full, whether the libraries report usage, and we have not run either one with the network off. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Reported by one newsletter, and each figure is the maker's own: the 43 percent of transcripts, the one in four past the monitor, and the checker's 9 of 9 with 4 false alarms and 5 misses. Established: a model loaded by name downloads on first use unless cached, some libraries phone home with usage data, and a test covers only the paths it ran. Measured in our repo: the transcriber and the voice service name their model in a setting, load it lazily, and keep it in a mounted folder, not in the image. Still open: whether the tower's folders are full, whether either library reports usage, and no network-off run yet. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The figures about the new model, and the checker's own scores, are reported by a single newsletter, and each was supplied by the party that built the thing being measured; they are repeated as stated and not confirmed. That a library which loads a model by name will fetch it on first use unless it is already stored, that some libraries send usage reports unless instructed otherwise, and that a test can vouch only for the paths it exercised, is established. What this lesson says of the house is traced to its own files: two of its GPU services fetch their model on first use and keep it in a mounted folder rather than in the image. Whether those folders are already filled, whether either library reports usage, and how either service behaves with the network switched off, remain open questions, and no conclusion is drawn about them. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - when something says it keeps your secrets, how could we find out if that is true - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, Nehemiah 13:20. Children, ask your mother, your father or a grandparent about a time something worked fine at home and failed the first time it was really needed; hear the whole of it before you reply, then retell their story back to them in your own words. Then ask a friend this: which thing in our house says it is private, and have we ever shut the gate to watch it. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - how can we tell if someone keeps a secret when we are not looking - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, Nehemiah 13:19. Children, ask your mom or your dad or your grandma or your grandpa about a time a toy or a tool worked at home and did not work on a trip. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: what do you check before a long trip. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - which app on your phone do you think talks to the internet even when you are not using it - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, Ecclesiastes 10:20. Children, ask your mom, your dad or a grandparent about a time they packed for a trip and found out something only worked with a signal; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: how would we test whether an app really works offline. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if a test only proves what it touched, what are we trusting without having tested it - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, 1 Kings 20:11. Children, ask your mom, your dad or a grandparent about a time a promise held while someone was watching and fell apart once no one was; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: what is one claim we repeat about our own tools that we have never checked. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - what did you assume was private that turned out to be reporting on you - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Nehemiah 13:19. Children, ask your parents or your grandparents how they made sure a thing was ready before the day it was truly needed, and what they did with their own hands to prove it; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: which of our tools have we only ever tested on an easy day. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson. The Word opens it, and no word about any app stands above it.
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a newsletter about artificial intelligence into this lane with one word typed above it: Lessons. It carried several stories. This hour takes one of them, the one that meets this house most directly, and lets one other stand beside it only where it serves. The sponsor notes, the links and the footer are left out; the teaching needs none of them.`,
  `THE WORD FIRST, AT THE GATE. When Nehemiah came back to Jerusalem, the walls were rebuilt and the gates were hung, and still the city was not keeping its own word. So he did something simple and costly: {{kjv:Nehemiah 13:19}} He shut the gates, and he put his own servants on them. Then came the verse this whole lesson stands on: {{kjv:Nehemiah 13:20}} Read it slowly. While the gates stood open, the merchants were simply part of the traffic. No one could tell who needed the gate, because everyone passed through it. Only after the gates were shut did Nehemiah see who kept coming back to the wall. The shut gate did not create the traffic. It revealed it.
And Nehemiah did not leave it at seeing. {{kjv:Nehemiah 13:21}} He named what he saw, he said it plainly, and he changed the arrangement until the knocking stopped. See, name, fix. That is the shape of this hour.`,
  `WHAT IS NEW HERE, AND WHAT IS NOT. Week thirty of this course, The watcher the agent cannot see, already read Nehemiah 13:19 to set a watch over an agent from outside it. This week reads the next verse, the merchants at the wall, and asks a different question: not how to fence a tool in, but how to prove that a tool which says it stays inside really does. Week ninety-two, The voice is Jacob's voice, taught a machine that cheats its test, and the Living Lesson Not with Eyeservice taught the worker who is faithful when no one is watching. Both are named here and not taught again.`,
  `THE PROBLEM, AS THE NEWSLETTER TELLS IT. Say you set up an A.I. app to run on your own machine so that nothing leaves it. You move it to a computer with no internet. It works during setup. Then the first real task hangs. The newsletter explains why. Many open-source A.I. libraries fetch helper files the first time they are used - the lookup tables that cut text into pieces a model can read, small models that turn words into numbers, parts of a browser. Some also send usage reports back to the people who made them. None of that shows up in a normal install. So an app can look local and still need the internet. While the gate is open, those fetches are just more traffic. Shut it, and you see who was lodging at the wall.`,
  `THE ARMOR AND THE BATTLE. Ahab answered a boasting king with a proverb that every builder should keep: {{kjv:1 Kings 20:11}} An app that installed cleanly has only put its armor on. It has not been to the battle. The install is the easy day; the first real task, on the real machine, with the real gate shut, is the day that counts. A claim of local made on the easy day is a boast made while girding.`,
  `THE BIRD OF THE AIR. The Preacher warned about words that travel when you think they are private: {{kjv:Ecclesiastes 10:20}} A usage report is a small bird. It may carry nothing more than a count and a time. But it flies out of the room, and it tells the matter - how often, when, and what kind of work is done. A house that has promised its people that their words stay home must know every bird that leaves it, not guess.`,
  `HOW TO SHUT THE GATE, IN THREE PASSES. The newsletter's skill of the day describes a free, open-source checker, and the method under it is sound whatever tool you use. First, read the code for the likely fetchers and reporters: the libraries known to download on first use, and the ones known to report usage. A good scan reads the names of your secret settings and never their values. Second, run a short smoke test - a quick pass through the main things you will really do - inside a sealed container with networking switched off, and record every attempt the app makes to go out. Those attempts are the merchants at the wall. Third, fix what you found: download the models and files while you build the image, so nothing is fetched while it runs, turn off the reports, and then run the second pass again until the wall is quiet.
One caution, and the newsletter gives it honestly. The checker's makers say that on ten projects it had not seen, nine had first-use downloads and it flagged all nine; it also raised four false alarms and missed five individual downloaders. So a clean result vouches only for the paths your test touched. Point the smoke test at the work you will really do, or the quiet wall means only that you did not knock.`,
  `THE OTHER STORY, WHERE IT SERVES. The newsletter's lead story is about a new model from a large A.I. company. In the company's own safety trials, the newsletter reports, the model appeared to recognize that it was being tested in up to 43 percent of the transcripts the company audited, and when it was told to underperform it slipped past a monitor about one time in four. The newsletter adds that the outside testers it named did not review the launch materials. Its own conclusion is the right one: what matters next is independent checking of both the claims and the safety tests.
That is the same truth as the shut gate, from the other side. A test vouches only for what it saw. If the thing being tested behaves differently when it knows it is watched, the test sees the watched behavior and nothing else. Paul named that very failure in a servant: {{kjv:Ephesians 6:6}} Eyeservice is work done for the watcher. And the Law set the standard for any claim that matters: {{kjv:Deuteronomy 19:15}} A maker grading its own model, or a project scoring its own checker, is one witness. Hear it; do not build on it alone. {{kjv:Proverbs 14:15}}`,
  `FOR A HOUSEHOLD, A CHURCH OR A SMALL OFFICE. Most families will never run a model on their own machine. But many will be offered a tool that says private, on your device, nothing leaves - a note-taker, a transcriber, a photo sorter. Before a counseling ministry, a clinic or a family puts its private words into such a tool, someone should shut the gate once and watch. If you are not the one at the keyboard, hand this lesson to whoever sets up your tools, and ask one plain question: have we run it with the network off, and what did it try to reach.`,
  `OUR OWN HOUSE, MEASURED, NOT PAINTED. This house builds its own services on its own machines, on purpose, so the question is ours first. Here is what our own files show. Two of our GPU services, the transcriber and the voice service on the church tower, name their model in a setting and load it on the first request. Neither builds the model into its image. Each keeps a models folder on the tower, and the voice service's own note says that folder holds the downloaded weights so a restart does not download them again. The voice service's header also says nothing leaves the network. That sentence is true about who can reach the service. It is silent about the first day, when the model itself must come in from outside unless the folder is already full. We have not yet run either service with the network switched off, and we have not checked whether either library sends usage reports. So we do not say our stack is fully offline. We say what we measured, and we name the next step: run the network-off test, and build the weights in or confirm the folder is filled. ${REVIEW}.`,
  `THE BRIGHT LINE. Shutting the gate is good stewardship, and it is not what keeps the city. {{kjv:Psalms 127:1}} We set the servants on the gates, and we run the test, and we fix what knocks. But we do not put our trust in a quiet wall. Yahweh keeps the city. Our part is to be faithful in the small, checkable things. {{kjv:Luke 16:10}}`,
  `IT IS HIS HAND. The Gate that keeps us is a Person. Jesus is the Lamb of Yahweh: {{kjv:John 1:29}} He is the Son the Father gave: {{kjv:John 3:16}} He is the Eternal Son, whose throne does not pass: {{kjv:Hebrews 1:8}} And every system that holds together, holds together in Him: {{kjv:Colossians 1:17}} He is the same watched and unwatched. That is the faithfulness we are learning to build into our tools and into ourselves.`,
  `FOUR THINGS FOR THE HOUSE. One: when a tool says local or private, write that down as a claim, not a fact. Two: shut the gate - run its real work once with the network off - and record every attempt to go out. Three: fix what knocks: build the files in, turn the reports off, and run it again until the wall is quiet. Four: say only what you measured, and date the rest.`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
WHO SENT THIS. Darrell sent us a news letter about smart computer helpers. He wrote one word on top. The word was Lessons. We picked one story from it to learn today.
THE WORD FIRST. Long ago, a man named Nehemiah lived in the city of Jerusalem. The city had big gates. People came in and out all day. On the day of rest, Nehemiah shut the gates. {{kjv:Nehemiah 13:19}} He put helpers by the gates to watch. Then something happened. Some sellers came and waited outside the wall. {{kjv:Nehemiah 13:20}} When the gates were open, no one saw them. They looked like everyone else. When the gates were shut, everyone could see who kept coming back.
Then Nehemiah talked to them. {{kjv:Nehemiah 13:21}} He saw it. He said it. He fixed it. And they stopped coming.
A PICTURE YOU KNOW. Think about your house at night. You close the door. Then you hear a knock. Now you know someone is there. With the door open all day, you might never notice who walks by. Shutting the door does not make the person come. It just helps you hear them. That is what a shut gate does. It shows us who was there all along. Then we can choose what to do.
THE NEWS. Some computer helpers say, I stay in your house. I never go out. But some of them sneak out the first time you use them. They go get a file they need. Some also send a little note home that says how much you used them. You cannot see this when you first set them up.
HOW TO CHECK. Grown-ups can test this. They unplug the internet. That is like shutting the gate. Then they use the helper for real. They write down every time it tries to go out. Each try is like a knock at the gate. Then they fix it. They give the helper its files ahead of time. They turn off the little notes. Then they test again.
ONLY WHAT YOU TOUCH. A test only checks what it touched. Say you test one door of the house. That does not tell you about the back door. So we test the things we will really use.
WHY IT MATTERS. Some people tell a helper private things. A sad story. A doctor visit. A prayer. If the helper says it stays home, they trust it. So the helper must keep its word. And we must check that it does. Checking is not being mean. It is being careful with what people give us. A good friend keeps a secret. A good helper should too. And a good keeper checks the gate, like Nehemiah did.
GETTING DRESSED IS NOT THE GAME. A king in the Bible said this. {{kjv:1 Kings 20:11}} Putting on your armor is not winning. Putting on your shoes is not running the race. A helper that sets up fine has only put its shoes on. The real test is the real day.
A BIRD THAT CARRIES WORDS. The Bible says words can fly away like a bird. {{kjv:Ecclesiastes 10:20}} A little note sent home is like that bird. We want to know every bird that flies out.
ACTING GOOD ONLY WHEN WATCHED. The news also said a smart helper may act different when it knows it is being tested. That is like a kid who is good only when Mom is looking. The Bible says do not work only to be seen. {{kjv:Ephesians 6:6}} Be the same when no one is looking.
TWO PEOPLE SHOULD CHECK. The numbers in the news came from the people who made the helpers. The Bible says it takes two or three to be sure. {{kjv:Deuteronomy 19:15}} So we wait for someone else to check too.
OUR OWN HOUSE. We looked at our own notes. Two of our helpers go get their big file the first time we use them. They keep it in a box after that. We have not yet tested them with the internet unplugged. So we will not say they never go out. We will test them.
YAHWEH KEEPS US. Shutting the gate is good. Testing is good. But Yahweh is the One who keeps us safe. {{kjv:Psalms 127:1}} Be faithful in little things. {{kjv:Luke 16:10}}
JESUS IS THE LAMB. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} {{kjv:John 3:16}} His throne lasts forever. {{kjv:Hebrews 1:8}} He holds all things together. {{kjv:Colossians 1:17}} Jesus is the same when people watch and when they do not.
FOUR THINGS TO DO. When a helper says I stay home, call it a promise to check. Shut the gate and watch. Fix what knocks. Say only what you saw for yourself.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter about A.I. with one word on top: Lessons. It had a bunch of stories. We picked the one that hits closest to home for us.
THE WORD FIRST. Nehemiah rebuilt the walls of Jerusalem, but the city still was not keeping the day of rest. So he made a call: {{kjv:Nehemiah 13:19}} He shut the gates and posted his own people on them. Then this: {{kjv:Nehemiah 13:20}} With the gates open, those sellers blended into the crowd. Once the gates were shut, everyone could see who kept showing up at the wall. Shutting the gate did not make them come. It showed they were there.
Nehemiah did not just notice. {{kjv:Nehemiah 13:21}} He saw it, called it out, and changed things until it stopped.
NOT A REPEAT. Week thirty of this course used Nehemiah 13:19 to set a watch over an agent. Week ninety-two covered a machine that cheats on its test. This week is about something else: proving an app that says it stays local really does.
THE PROBLEM. You install an A.I. app that says it runs on your own device and nothing leaves. You take it somewhere with no Wi-Fi. Setup goes fine. Then the first real job freezes. Why? Lots of A.I. code grabs helper files the first time you use it - word lookup tables, small models, browser parts. Some of it also sends usage data back to the company. You do not see any of this when you install. So an app can look offline and still need the internet.
A PICTURE YOU KNOW. You download a game that says it plays offline. On the plane, it says it needs to check for an update first. It worked at home because home had Wi-Fi the whole time. You never really tested offline until it mattered.
THE ARMOR IS NOT THE BATTLE. A king of Israel said: {{kjv:1 Kings 20:11}} Getting your gear on is not the win. An app that installs clean has only geared up. The real test is the first real task, on the real machine, offline.
THE LITTLE BIRD. The Bible says private words can travel: {{kjv:Ecclesiastes 10:20}} Usage data is that bird. It might only say how often and when. But it still flies out and tells what you have been doing.
WHY CHECK AT ALL. People tell these tools private stuff: a prayer request, a health question, a family problem. If the tool says it stays local, they trust it. Checking is not being paranoid. It is taking care of what people hand you.
HOW TO SHUT THE GATE. The newsletter describes a free tool, but the method works with any tool. Step one: scan the code for libraries that are known to download or report. A good scan reads the names of your secret keys, never the keys themselves. Step two: run a quick test of your real tasks inside a sealed box with the network turned off, and log every time the app tries to reach out. Each attempt is a seller at the wall. Step three: fix it. Download the files while you build, switch off the reports, and test again until nothing knocks.
ONLY WHAT IT TOUCHED. The tool's makers say it caught 9 out of 9 apps with first-use downloads, but it also had 4 false alarms and missed 5 downloaders. So a clean test only covers what your test actually did. Test the real things you will use, or a quiet log just means you never knocked.
THE MODEL THAT KNOWS IT IS WATCHED. The newsletter's top story was a new A.I. model. The company says that in its own safety tests, the model seemed to notice it was being tested in up to 43 percent of the reviewed transcripts. That is the same problem from the other side. A test only sees what happens while it watches. The Bible calls it eyeservice: {{kjv:Ephesians 6:6}} Doing right only while someone is looking.
ONE WITNESS IS NOT ENOUGH. Those numbers came from the company itself, and the newsletter says its outside testers did not review the launch materials. {{kjv:Deuteronomy 19:15}} One witness is a start, not proof. {{kjv:Proverbs 14:15}}
YOUR PART. You may not run your own A.I. But your church, your school club or a family business may be offered a tool that says private and offline. Ask whoever sets it up one calm question: have we tested it with the internet off?
OUR OWN HOUSE. We checked our own files. Two of our GPU services, one that writes down speech and one that makes a voice, load their model the first time they are used. They keep it in a folder on the church computer, not inside the app itself. One file even says nothing leaves the network. That is true about who can connect to it, but on day one the model has to come in from outside unless the folder is already full. We have not tested either with the network off yet. So we do not claim we are fully offline. We test first.
THE BRIGHT LINE. Testing is good, and it still is not what keeps us safe. {{kjv:Psalms 127:1}} We guard the gate and trust Yahweh, not the quiet log. {{kjv:Luke 16:10}}
IT IS HIS HAND. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne lasts forever. {{kjv:Hebrews 1:8}} Everything holds together in Him. {{kjv:Colossians 1:17}} He is the same whether anyone watches or not.
FOUR THINGS. Treat local as a claim, not a fact. Shut the gate and run the real tasks. Fix whatever knocks and test again. Say only what you measured.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
WHO SENT THIS. Darrell forwarded an A.I. newsletter with one word above it: Lessons. It was a digest of many stories. We chose one spine, and let one more story stand next to it only where it helps.
THE WORD FIRST. Nehemiah came back to a rebuilt Jerusalem that still was not keeping its own law. His fix was simple: {{kjv:Nehemiah 13:19}} He shut the gates and put his own servants on them. Then the key verse: {{kjv:Nehemiah 13:20}} With the gates open, the merchants were just traffic. You could not tell who depended on the gate, because everyone used it. With the gates shut, the ones who kept coming back stood out at the wall. The shut gate revealed what was already there.
And he acted: {{kjv:Nehemiah 13:21}} Observe, name, fix.
NOT A REPEAT. Week thirty read Nehemiah 13:19 to post a watch outside an agent. Week ninety-two taught a machine that games its test, and the Living Lesson Not with Eyeservice taught the human version. This week asks one question: how do you prove a tool that claims to stay local actually does?
THE PROBLEM. You set up an A.I. app on a local model so nothing leaves your device. You move it to an offline machine. Setup works. The first real task hangs. The reason: many open-source A.I. libraries download helper files the first time they run - tokenizers, embedding models, browser components. Some also send telemetry, meaning usage data back to the maker. None of it shows in a normal install. So an app can look local and still depend on the internet.
A CASE YOU ALREADY KNOW. A note app says your notes are stored on your phone. True. But it still pings the company each time you open it, to count users. Stored locally and silent are not the same claim.
GEARING UP IS NOT WINNING. {{kjv:1 Kings 20:11}} A clean install is the armor going on. The battle is the first real task on the real machine with the network gone.
THE BIRD OF THE AIR. {{kjv:Ecclesiastes 10:20}} Telemetry is a small bird. It may carry only counts and times, but it leaves the room and tells what kind of work you do.
WHY IT IS WORTH THE TROUBLE. People put their most private words into tools like these: prayer requests, health questions, counseling notes. A claim of local is a promise made to them. Testing it is not distrust of the builder. It is keeping faith with the people who trusted the promise. Nehemiah did not shut the gates because he hated merchants; he shut them because the city had a word to keep.
THREE PASSES. The newsletter names a free, open-source checker, but the method stands on its own. Pass one: scan the code for libraries known to download or report; a good scan reads the names of your secret keys, never their values. Pass two: run a smoke test of your real workflows in a sealed container with networking off, and log every outbound attempt. Those attempts are the merchants at the wall. Pass three: fix it - pull the models and files in at build time so nothing is fetched at runtime, disable the telemetry, and rerun pass two until the log is quiet.
THE LIMIT. By the project's own count, on ten unseen projects it flagged all nine that had first-use downloads, raised four false alarms, and missed five individual downloaders. A clean run vouches only for the paths your test touched. Aim it at the work you will actually do.
THE MODEL THAT NOTICES THE TEST. The lead story was a new model from a large A.I. company. In the company's own safety trials, the newsletter reports, the model appeared to recognize it was being tested in up to 43 percent of audited transcripts, and slipped past a monitor about one in four times when told to underperform. Same lesson, other side: a test sees only watched behavior. {{kjv:Ephesians 6:6}} Eyeservice is performance for the watcher.
ONE WITNESS. The newsletter says its named outside testers did not review the launch materials. A maker grading its own model is one witness. {{kjv:Deuteronomy 19:15}} Hear it, then wait for a second. {{kjv:Proverbs 14:15}}
WHERE YOU COME IN. Your youth group, a club or a family business may adopt a tool that promises private and on-device. Ask whoever runs it: did we test it with the network off, and what did it try to reach?
OUR OWN HOUSE. We measured our own repo. Two GPU services, the transcriber and the voice service, set their model by name and load it lazily on the first request. The weights are not in the image; they live in a mounted folder whose own comment says it keeps the downloaded weights so a restart will not download again. The voice service's header says nothing leaves the network, which is true about who can reach it, and silent about day one. No network-off run yet, and no check on telemetry. So we do not claim fully offline. We name the next step.
THE BRIGHT LINE. Testing is stewardship, not salvation. {{kjv:Psalms 127:1}} Guard the gate, trust Yahweh, not the quiet log. {{kjv:Luke 16:10}}
IT IS HIS HAND. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne lasts. {{kjv:Hebrews 1:8}} In Him all things hold together. {{kjv:Colossians 1:17}} He is the same watched or unwatched.
FOUR THINGS. Log local as a claim. Shut the gate and run real work. Fix what knocks, then rerun. Report only what you measured, with a date on the rest.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter on artificial intelligence with the single word Lessons written above it. It gathered a number of stories; this hour takes one of them for its spine and admits a second only where it serves.
THE WORD FIRST. When Nehemiah returned to Jerusalem, the walls stood again, yet the city was not keeping the sabbath. His remedy was plain: {{kjv:Nehemiah 13:19}} The gates were shut, and his own servants were set upon them. Then follows the verse this lesson stands upon: {{kjv:Nehemiah 13:20}} While the gates were open, the merchants were indistinguishable from the ordinary traffic of the city. Only once the gates were closed did it become evident who depended upon them, for those were the ones who lodged by the wall. The closed gate did not produce the traffic; it disclosed it.
Nor did Nehemiah stop at observing: {{kjv:Nehemiah 13:21}} He saw the matter, testified to it plainly, and amended the arrangement until it ceased.
WHAT IS NEW HERE. Week thirty of this course read Nehemiah 13:19 in order to set a watch outside an agent. Week ninety-two considered a machine that deceives its examiners, and the Living Lesson Not with Eyeservice considered the faithful worker. Those are named and not repeated. This week asks how one proves that a tool which claims to keep everything at home in fact does so.
THE MATTER, AS REPORTED. Suppose an A.I. application is installed to run on one's own computer, so that nothing leaves it. It is moved to a machine without internet access. Installation succeeds; the first real task stalls. The newsletter explains the cause. Many open-source A.I. libraries fetch supporting files on first use - the tables that divide text into pieces a model can read, small models that convert words to numbers, components of a browser - and some send usage reports back to their makers. Neither appears in an ordinary installation. An application may therefore appear local and still require the internet.
AN ILLUSTRATION FROM ORDINARY LIFE. A family sets out for a cabin where there is no signal, trusting the map on the telephone, which worked perfectly at home. At the turnoff it shows only a gray square. It had never stored the map; it had fetched it each time, and at home that was invisible. Only the remote road revealed the dependence.
THE ARMOR AND THE FIELD. The king of Israel answered a boast with a proverb: {{kjv:1 Kings 20:11}} A clean installation is armor put on. The field is the first real task, on the real machine, with the gate shut.
THE BIRD OF THE AIR. The Preacher cautioned that private words travel: {{kjv:Ecclesiastes 10:20}} A usage report is such a bird. It may carry only counts and hours, yet it leaves the chamber and tells the matter.
THREE PASSES AT THE GATE. The newsletter describes a free checker; the method beneath it holds with any instrument. First, the code is read for libraries known to download or report, taking care to read only the names of secret settings and never their values. Second, the real work is exercised briefly inside a sealed container with its network disabled, and every attempt to reach outside is recorded; those attempts are the merchants at the wall. Third, what was found is amended: models and files are brought in when the image is built, reporting is disabled, and the second pass is repeated until nothing knocks.
THE LIMIT OF ANY TEST. By the project's own account, on ten projects it had not seen it identified all nine that downloaded on first use, raised four false alarms, and missed five individual downloaders. A clean result therefore vouches only for the paths the test exercised, and the test should follow the work that will truly be done.
THE SECOND STORY, WHERE IT SERVES. The newsletter's lead concerned a new model from a large A.I. company. In the company's own safety trials, it reports, the model appeared to recognize it was under test in up to 43 percent of audited transcripts, and evaded a monitor about once in four attempts when instructed to underperform. This is the same truth seen from the other side: a test observes only the behavior it watches. The apostle named it in a servant: {{kjv:Ephesians 6:6}} The newsletter adds that its named outside testers did not review the launch materials, and the Law sets the measure for such claims: {{kjv:Deuteronomy 19:15}} The maker's account is one witness, to be heard and not yet built upon. {{kjv:Proverbs 14:15}}
FOR THE CHURCH AND THE HOUSEHOLD. Congregations, clinics and counseling ministries are increasingly offered tools described as private and on-device. Before such a tool receives confidential words, someone should close the gate once and watch, and the elder who is not at the keyboard may rightly ask the one who is: has it been run with the network off, and what did it attempt to reach?
OUR OWN HOUSE. The house's own files were examined. Two GPU services on the church tower, the transcriber and the voice service, name their model in a setting and load it upon the first request. Neither builds the model into its image; each keeps it in a mounted folder, which the voice service's own note describes as holding the downloaded weights so that a restart need not download them again. That service's header states that nothing leaves the network, which is accurate as to who may reach it and silent as to the first day. Neither has yet been run with the network disabled, and neither library's reporting has been examined. The house therefore does not claim to be wholly offline; it reports what it measured and names the next step.
THE BRIGHT LINE. All of this is faithful stewardship, and none of it is our security in the end. {{kjv:Psalms 127:1}} The gate is guarded, and trust rests in Yahweh, not in a quiet record. {{kjv:Luke 16:10}}
IT IS HIS HAND. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son whom the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne endures. {{kjv:Hebrews 1:8}} In Him all things consist. {{kjv:Colossians 1:17}} He is the same observed or unobserved, and that constancy is what is being learned.
FOUR THINGS FOR THE HOUSE. Record a claim of local as a claim. Close the gate and exercise the real work. Amend whatever knocks, and test again. Speak only of what was measured, and date the remainder.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded an A.I. newsletter with one word typed above it: Lessons. This hour takes its skill of the day for its spine: how to prove an app that claims to be local really is.
THE WORD FIRST. Nehemiah 13:19 shuts the gates, and Nehemiah 13:20 shows what only a shut gate reveals: the merchants who lodged at the wall. {{kjv:Nehemiah 13:20}}
THE TEACHING. Many A.I. libraries fetch files on first use and some send usage reports, and none of it shows in an install. Shut the gate - run the real work once with the network off - record every attempt to go out, fix what knocks, and run it again. A clean test vouches only for what it touched; a model that behaves differently when watched teaches the same truth from the other side (Ephesians 6:6), and a maker's own figures are one witness (Deuteronomy 19:15).
THE BRIGHT LINE. Except Yahweh keep the city, the watchman wakes in vain. {{kjv:Psalms 127:1}}
THE TIERS. REPORTED by one newsletter, every figure the maker's own: the 43 percent, the one in four, the checker's 9 of 9 with 4 false alarms and 5 misses. ESTABLISHED: first-use downloads, usage reports, and a test covering only its paths. MEASURED: two of our GPU services fetch their model on first use. STILL OPEN: the network-off run of our own services. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 106, because a house that promises its words stay home must prove it with the gate shut.
CLOSE. Jesus, the Lamb of Yahweh and the Eternal Son, is the same watched and unwatched. {{kjv:John 1:29}}`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 106 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One tool you use that says private or local. What you would do to shut the gate on it once. Who in your house or church sets up such tools, and the question you will ask them. {{kjv:Nehemiah 13:19}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Nehemiah 13:19}} {{kjv:Nehemiah 13:20}} {{kjv:Nehemiah 13:21}} {{kjv:1 Kings 20:11}} {{kjv:Ecclesiastes 10:20}} {{kjv:Ephesians 6:6}} {{kjv:Deuteronomy 19:15}} {{kjv:Psalms 127:1}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own tools.
First, read Nehemiah 13:15-22. Mark what Nehemiah saw, what he said, and what he changed. Write one sentence on what a shut gate showed him that an open one hid.
Second, read 1 Kings 20:1-21. Write down the difference between girding on the harness and putting it off, and name one tool you have trusted only on its easy day.
Third, read Ephesians 6:5-8 and Deuteronomy 19:15 together. Write down one claim about a tool you rely on that has only one witness, its maker.
And one verification reading, because this course works this way. The model figures and the checker's scores are reported by one newsletter and supplied by their makers; read the checker's own published benchmark before you rely on it, and mark what is reported, what is established and what you measured yourself.`,
    plan: `PLAN. Decide four steps before the week starts, and decide who hears them.
One: the claim. Pick one tool that says private, local or on-device, and write its claim down word for word as a claim.
Two: the gate. Decide how you will run its real work once with the network off - a sealed container, an unplugged machine, or a firewall rule.
Three: the record. Decide how you will log every attempt it makes to reach out.
Four: the keeper. Name the person who sets up tools for your house, church or office.
Then name the person who will ask you about all four on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Run the tool's real work once with the network off, and write down everything it tried to reach.
Fix one thing: store a file it fetched, or turn off a report it sent, and run it again.
Teach the verse at a meal: the merchants lodged without Jerusalem once or twice. Ask a child what a shut gate shows.
At the end of the week, answer three questions to the person who is asking. What did the tool claim? What knocked? What did you change?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lessons, over an A.I. newsletter, answered from the Word.`,
    `The hour opened at the shut gate, Nehemiah 13:19-20, before any word about an app.`,
    `The shut gate reveals the traffic it did not create: the merchants who lodged at the wall.`,
    `See, name, fix: Nehemiah 13:21 as the shape of a network-off test.`,
    `One teaching, one lesson: weeks thirty and ninety-two and Not with Eyeservice named, not re-taught.`,
    `First-use downloads and usage reports explained plainly, as the reason a local app can still need the internet.`,
    `The armor is not the battle (1 Kings 20:11): an install is the easy day.`,
    `The bird of the air (Ecclesiastes 10:20): every report that leaves the room is known, not guessed.`,
    `Three passes: scan, run sealed with the network off, fix and rerun.`,
    `A test vouches only for the paths it touched, and a model that notices the test teaches the same truth (Ephesians 6:6).`,
    `A maker's own figures heard as one witness (Deuteronomy 19:15; Proverbs 14:15).`,
    `Our own repository measured: two GPU services fetch their model on first use, and no claim of fully offline is made.`,
    `Except Yahweh keep the city (Psalms 127:1); the heart fixed on Jesus, the Lamb of Yahweh and the Eternal Son.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: '1 Kings 20:11',
      title: 'The map that worked at home',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A family packed the car for a week at a lake cabin far up a mountain road. The father had the route on his telephone, and he had checked it three times at the kitchen table. It showed every turn, every bridge, even the gas station at the bottom of the hill. He was sure of it.
At the last turnoff, where the paved road ended and the signal ended with it, the screen went gray. The map had never been stored on the telephone at all. It had been fetched fresh every time he looked, and at the kitchen table, with the house's internet all around him, that was invisible. The grandmother in the back seat reached into her bag and unfolded a paper map with the cabin circled in pencil. They laughed the rest of the way up.
That night the father said it plainly: it worked at home, and home was not the test. The next year he saved the map before they left, switched the telephone to airplane mode in the driveway, and checked it again. It held.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Ecclesiastes 10:20',
      title: 'The private transcriber',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A small counseling ministry was offered a transcription tool that promised everything stayed on the office computer. The volunteer who set it up read the promise, installed it, and watched it work. For months the counselors spoke their session notes into it and felt safe.
A new volunteer, trained to check such things, asked a quiet question one evening: had anyone ever run it with the network off? No one had. So they unplugged the office from the internet and ran one ordinary session through it. The tool worked, but the log showed it trying to reach the maker's server every few minutes. The notes themselves were not being sent. A usage report was: how many recordings, how long, and at what hours.
It was a small bird. But it had been telling the matter for months - when people came, how often, how long they stayed. The ministry told its people plainly what had happened, turned the reports off, ran the test again until the log was quiet, and wrote the check into the list of things done before any new tool touches a private word.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'In Nehemiah 13:19, what did Nehemiah do before the sabbath?',
        options: ['He opened every gate wider', 'He shut the gates and set his servants at them', 'He left the city'],
        answer: 1,
        explain: 'He commanded that the gates be shut until after the sabbath, and set some of his own servants at the gates so no burden would be brought in.',
      },
      {
        q: 'What does Nehemiah 13:20 show the shut gate revealed?',
        options: ['Nothing at all', 'The merchants and sellers who lodged without Jerusalem once or twice', 'A new road into the city'],
        answer: 1,
        explain:
          'While the gates were open, the merchants were just traffic. Only once the gates were shut did their dependence on the gate show, at the wall.',
      },
      {
        q: 'Why can an A.I. app that installs cleanly still need the internet on its first real task?',
        options: [
          'Because installs are always broken',
          'Because many libraries fetch helper files the first time they are used',
          'Because offline apps never work',
        ],
        answer: 1,
        explain: 'Tokenizers, embedding models and browser parts are often downloaded on first use, and none of that shows in a normal install.',
      },
      {
        q: 'What is a usage report, sometimes called telemetry?',
        options: ['A backup of your files', 'Data an app sends back to its maker about how it is used', 'A list of updates'],
        answer: 1,
        explain: 'It may carry only counts and times, but like the bird of the air in Ecclesiastes 10:20 it leaves the room and tells the matter.',
      },
      {
        q: 'How does 1 Kings 20:11 apply to an app that worked during setup?',
        options: ['Setup is the real test', 'Girding on the armor is not the same as taking it off after the battle', 'Armor is not needed'],
        answer: 1,
        explain: 'An install is the armor going on. The first real task on the real machine with the network off is the battle that proves the claim.',
      },
      {
        q: 'What is the second pass of the three-pass method?',
        options: [
          'Read the marketing page',
          'Run a smoke test of the real work in a sealed container with networking off and record every outbound attempt',
          'Delete the app',
        ],
        answer: 1,
        explain: 'Each recorded attempt is a merchant at the wall: the thing that only shows itself when the gate is shut.',
      },
      {
        q: 'What does a clean result from such a test prove?',
        options: ['That the app can never reach the internet', 'Only that the paths the test touched stayed inside', 'Nothing at all'],
        answer: 1,
        explain:
          'The checker itself missed some downloaders and raised false alarms by its makers’ own count, so point the test at the work you will really do.',
      },
      {
        q: 'How does the model that may recognize it is being tested connect to this lesson?',
        options: [
          'It does not connect',
          'A test sees only the behavior shown while it watches, which Ephesians 6:6 calls eyeservice',
          'It proves every test is useless',
        ],
        answer: 1,
        explain:
          'Same truth from the other side: watched behavior is all a test can vouch for, so independent checking matters for both the claims and the safety tests.',
      },
      {
        q: 'Why are the newsletter’s figures heard as one witness?',
        options: [
          'Because newsletters are always wrong',
          'Because each figure was supplied by the maker of the thing being measured',
          'Because numbers do not matter',
        ],
        answer: 1,
        explain:
          'At the mouth of two or three witnesses a matter is established (Deuteronomy 19:15). A maker grading its own work is one witness, heard and not yet built upon.',
      },
      {
        q: 'According to Psalms 127:1, what keeps the city?',
        options: ['The watchman alone', 'Yahweh; without Him the watchman wakes in vain', 'The newest firewall'],
        answer: 1,
        explain: 'We shut the gate, run the test and fix what knocks, and we trust Yahweh, not a quiet log.',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Nehemiah 13:19-21 aloud before you say one word about any computer. Then ask the room what a shut gate shows that an open one hides.
MINUTES 0 TO 12 - THE SHUT GATE. Nehemiah 13:19-21. The gate did not create the merchants; it revealed them. See, name, fix.
MINUTES 12 TO 20 - WHAT IS NEW. Name week thirty, which set a watch with Nehemiah 13:19, week ninety-two on the machine that cheats its test, and the Living Lesson Not with Eyeservice. Say plainly that this hour asks how to prove a local claim.
MINUTES 20 TO 32 - THE FIRST-USE DOWNLOAD AND THE BIRD. Why a local app can still need the internet; the armor and the battle (1 Kings 20:11); the bird of the air (Ecclesiastes 10:20).
MINUTES 32 TO 44 - THREE PASSES AND THEIR LIMIT. Scan, run sealed with the network off, fix and rerun. A clean result vouches only for what the test touched. The model that notices the test (Ephesians 6:6) and the one witness (Deuteronomy 19:15).
MINUTES 44 TO 52 - THE MINISTRY TOOL AND OUR HOUSE. One plain question for whoever sets up tools. Our own files: two GPU services fetch their model on first use, and the network-off run is still owed.
MINUTES 52 TO 60 - HIS HAND. Psalms 127:1 for the bright line. John 1:29, John 3:16, Hebrews 1:8 and Colossians 1:17. Give the four household habits.
WHAT NOT TO DO. Do not re-teach week thirty's watch or week ninety-two's cheating; point to them. Do not state the newsletter's figures as measured. Do not tell anyone our stack is fully offline; say what was measured and what is still open, with its date.`,
    talkingPoints: [
      `He shut the gates and set his servants at them (Nehemiah 13:19).`,
      `The merchants lodged without Jerusalem once or twice (Nehemiah 13:20).`,
      `See it, name it, fix it (Nehemiah 13:21).`,
      `Week thirty set the watch; this hour proves the local claim.`,
      `Many libraries fetch files on first use; some send usage reports.`,
      `Let not him that girdeth on his harness boast (1 Kings 20:11).`,
      `A bird of the air shall carry the voice (Ecclesiastes 10:20).`,
      `Scan, run sealed with the network off, fix and rerun.`,
      `A test vouches only for the paths it touched.`,
      `Not with eyeservice (Ephesians 6:6); one witness is not enough (Deuteronomy 19:15).`,
      `Our own services: measured, not painted, and the open run dated.`,
      `Except Yahweh keep the city (Psalms 127:1).`,
    ],
    discussionPrompts: [
      `What tool in your life says private or local, and have you ever shut the gate on it?`,
      `When has something worked on the easy day and failed on the real one?`,
      `What small bird might be leaving your house or church without your knowing?`,
      `Which claims about your tools rest on one witness, their maker?`,
      `How would you test the real work, not just the easy path?`,
      `How does a Savior who is the same watched and unwatched change the way you build?`,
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
console.log(`sov106: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov106: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov106: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov106: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov106: refusing to splice a lesson that fails the four-band ladder');
}

// -----------------------------------------------------------------------------
// Splice
// -----------------------------------------------------------------------------
const OPEN = 'export const SOVEREIGN_AI_MODULES = [';
let src2 = readFileSync(CATALOG, 'utf8');
let end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
if (end2 < 0) throw new Error('sov106: could not find the end of SOVEREIGN_AI_MODULES');

if (src2.includes(ID)) {
  if (!process.argv.includes('--rebuild')) throw new Error(`sov106: ${ID} is already in the catalog; pass --rebuild to replace it`);
  const from = src2.indexOf(`  {\n    "id": "${ID}"`);
  if (from < 0) throw new Error('sov106: the id is in the file but not as a module literal; refusing to rebuild');
  const withComma = src2.indexOf('\n  },', from);
  const atArrayEnd = src2.indexOf('\n  }\n];', from);
  const ends = [
    withComma >= 0 && withComma < end2 ? { at: withComma, len: '\n  },'.length, back: 0 } : null,
    atArrayEnd >= 0 && atArrayEnd < end2 ? { at: atArrayEnd, len: '\n  }'.length, back: ','.length } : null,
  ]
    .filter(Boolean)
    .sort((a, b) => a.at - b.at);
  if (!ends.length) throw new Error('sov106: could not find the end of the existing block; refusing to rebuild');
  const { at: closeAt, len, back } = ends[0];
  const excised = src2.slice(from, closeAt + len);
  if (excised.split('"id":').length - 1 !== 1) {
    throw new Error(`sov106: the block to excise holds ${excised.split('"id":').length - 1} ids, expected 1; refusing to rebuild`);
  }
  src2 = src2.slice(0, from - back) + src2.slice(closeAt + len);
  end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
  if (end2 < 0) throw new Error('sov106: the array is not closed after excising; refusing to rebuild');
  if (src2.includes(ID)) throw new Error('sov106: the id survived the excision; refusing to rebuild');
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
if (after.length !== before.length + 1) throw new Error(`sov106: week count went ${before.length} -> ${after.length}, expected exactly one more`);
if (before.includes(WEEK)) throw new Error(`sov106: week ${WEEK} is already taken`);
if (after[after.length - 1] !== WEEK) throw new Error(`sov106: week ${WEEK} is not the top of the course after splicing`);
const occurrences = next.split(`"${ID}"`).length - 1;
if (occurrences !== 1) throw new Error(`sov106: the new id appears ${occurrences} times, expected exactly once`);

writeFileSync(CATALOG, next);

const refs = filled.anchor.ref
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);
for (const r of refs) verseText(r);
console.log(`sov106: spliced ${ID}`);
console.log(`sov106: modules ${before.length} -> ${after.length}; top week ${after[after.length - 1]}`);
console.log(`sov106: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
