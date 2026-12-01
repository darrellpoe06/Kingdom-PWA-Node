// =============================================================================
// sov104-fill - build Sovereign A.I. week 104 and splice it into the catalog
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:Numbers 16:48}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded a system design newsletter post
// (Level Up Coding, dated 2026-10-29) into the lesson lane with ONE WORD above
// it: Lessons. Gmail thread `1a187e4e35ab686b`. Built 2026-12-01. The sponsor
// block and the subscribe footer were removed before it reached the lane. One
// line of the post introduced a comparison table that the newsletter drew as a
// picture; the picture is not in the forward, so the lesson says so and does
// not invent its rows.
//
// ONE TEACHING, ONE LESSON (DR-0610). lesson-already-built.mjs --thread found
// nothing; --subject "circuit breaker" found only term matches. No week teaches
// failure containment: retries that make things worse, the three breaker
// states, what trips a breaker, failing fast, blast radius, fallbacks, watching
// the breaker, and when not to use one. Week 103 (#2987, merged) teaches where the
// lines between parts are drawn; this week teaches what to do when something
// across one of those lines fails, and points to it once. Service level
// objectives and agreements are left to a later forward; this week names a
// service level indicator only where the newsletter does.
//
// WORD FIRST (DR-0127 / DR-0282). Numbers 16:48 (he stood between the dead and
// the living; and the plague was stayed) and Genesis 8:8 (the dove sent forth
// to see if the waters were abated) frame the hour before a word about a
// breaker.
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). The forward is ONE
// newsletter post: trusted for the shape of the teaching, verified before
// anything is stated as ours. REPORTED, the newsletter's own framing: that
// most health-based breakers use three states; the four kinds of trip; the
// Envoy counter name upstream_cx_overflow; and its alerting advice.
// ESTABLISHED, stated plainly: a call with no time limit can hold a thread or
// a connection for as long as the other side stays silent; retrying against a
// dependency that is down adds load to it and holds more of your own
// resources; a slow dependency can use up a connection pool before it returns
// a single error. MEASURED in our own house (app/src/lib/voice-service.js):
// SPEAK_TIMEOUT_MS 45000 (line 119) and SPEAK_TIMEOUT_WHEN_DARK_MS 6000 (line
// 388), chosen by speakTimeoutFor (line 391); the NAS reading voice rests
// after a miss (mayTryLiteVoice line 423, LITE_REST_MS line 439: 30 s after a
// timeout, 45 s after a dark road, two minutes after a locked door), and
// liteRestFor (line 444) rests it for 0 on a busy 503 or a refused play; a new
// key ends the rest at once (line 425); use-read-aloud.js line 752 marks the
// miss and hands the reading to the device voice; funnel-health.yml line 50
// asks /voice-lite/health from outside. FOUND, NOT CHANGED: no file counts how
// often the reading voice rests (voice-service.js, use-read-aloud.js and
// lesson-audio-voice.js mark a miss; none counts one), so how often it opens
// is NOT VERIFIED; the NAS doorway
// (app/functions/_lib/funnel-proxy.js) sets no time limit of its own, already
// tracked by week 103 (#2987). re-review: 2027-01-15.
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

const WEEK = 104;
const ID = 'sov104-he-stood-between-the-dead-and-the-living';
const TITLE = 'He stood between the dead and the living - the circuit breaker, failing fast, and keeping a small failure small';

// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov104: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov104: reference does not resolve in the corpus -> "${r}"`);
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
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED by one forwarded newsletter post, and taught as its view: that most health-based breakers use three states; the four kinds of trip; the Envoy counter it names, upstream_cx_overflow; and its advice on what to alert on. Trust it, and verify it: Envoy's own documentation, not the newsletter, is the authority on the counter name, and the comparison table the post drew as a picture did not come through, so its rows are not guessed. ESTABLISHED: a call with no time limit can hold a thread or a connection as long as the other side stays silent; retrying a dependency that is down adds load to it and holds more of your own resources; a slow dependency can use up a connection pool before it returns an error. MEASURED in our own code: the voice studio limits of forty-five and six seconds; the reading voice's rest of thirty, forty-five or one hundred twenty seconds by cause, none for a busy answer, ended by a new key; the device voice reading meanwhile; and an outside witness on its health route. FOUND, NOT CHANGED: nothing counts how often the reading voice rests, so how often it opens is NOT YET MEASURED; and the doorway to the home server sets no time limit of its own, already recorded in week one hundred two. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. One letter about computers taught this. We did not test all of it. So we say it was told to us. Some things are sure. A call that never ends can tie up a helper for a long time. Trying again and again can make a tired helper more tired. We looked at our own app. Our reading voice waits a set time, then stops. If it fails, it rests a short time. The phone's voice reads while it rests. We do not yet count how many times it rests. So that part is not yet measured. We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Told to us by one newsletter, and not tested by us: the three states most breakers use, the four kinds of trip, and the name of one counter. The newsletter's comparison table was a picture that did not come through, so we do not guess what it said. Sure: a call with no time limit can tie things up as long as the other side is silent, and retrying a service that is down makes the pile bigger. Measured in our own app: the voice studio gets forty-five seconds, or six if it was last seen down; the reading voice on our home server rests after a miss, and the phone's own voice reads on. Not yet measured: how often that rest happens, because nothing counts it yet. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Reported by one newsletter: three states for most health breakers, four trip types, the Envoy counter upstream_cx_overflow, and its alert advice. Its comparison table was an image that did not come through; we do not invent it. Established: an unbounded call can hold a thread or socket indefinitely; retries add load to a down service; slow calls can drain a pool before any error. Measured in our code: a 45 second voice studio limit, 6 seconds when last seen dark; the home server reading voice rests 30, 45 or 120 seconds by cause, never for a busy 503; a fresh key ends the rest; the device voice reads meanwhile. Not yet measured: how often it opens, since nothing counts it. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The three states, the four kinds of trip, the counter name and the advice on alerting are reported by a single newsletter post and repeated as it states them; the comparison table it drew as a picture did not arrive with the forward, and nothing is supplied in its place. That a call without a time limit can hold resources indefinitely, that retries against a failed service add to its load and to ours, and that a slow service can exhaust a pool of connections before it reports an error, are established. What this lesson says of the house is traced to its own code: a limit on every request to the voice studio, a rest for the reading voice after a miss sized to its cause, no rest for a busy answer, the rest ended by a new key, and the device's voice reading meanwhile with a note saying so. How often that rest occurs in daily use is not yet measured, because nothing yet counts it. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - when something in our house stops working, how do we keep it from stopping everything else - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, Numbers 16:48. Children, ask your mother, your father or a grandparent about a time they stopped trying something that was not working and tried again later, and how they knew when to try again; hear the whole of it before you reply, then retell their story back to them in your own words. Then ask a friend this: where do we keep knocking on a door that is not going to open today. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - if the lights go out in one room, why do the other rooms stay on - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, Genesis 8:8. Children, ask your mom or your dad or your grandma or your grandpa about a time they had to wait and try again later. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: what do we do when a thing will not work today. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - when an app keeps spinning and never loads, what do you wish it would do instead - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, Proverbs 13:12. Children, ask your mom, your dad or a grandparent about a time a quick no was kinder than a long maybe; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: what do we keep retrying that we should give a rest. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if one part of your life went down, which other parts would it drag with it - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, Numbers 16:48. Children, ask your mom, your dad or a grandparent about a time they had a plan B that saved the day; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: what do we watch closely enough to know when it breaks. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - when is it wiser to stop trying for a while than to keep pushing - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Genesis 8:8. Children, ask your parents or your grandparents about a time one trouble spread into many, and what finally stopped it; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: who stands between the trouble and the rest of us. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson. The Word opens it, and no word about a breaker stands above
// that frame.
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a system design newsletter into this lane with ONE WORD typed above it: Lessons. The post was about circuit breakers, the part of a system whose whole job is to stop a small failure from spreading into a large one.`,
  `THE WORD FIRST, BETWEEN THE DEAD AND THE LIVING. In the wilderness, after a rebellion, a plague began to move through the camp of Israel. Moses sent Aaron with the censer, and Aaron did not wait or argue: {{kjv:Numbers 16:47}} Then the record gives one of the plainest sentences in the Word: {{kjv:Numbers 16:48}} The plague stopped at the line where Aaron stood. The atonement is the heart of it, and we come back to that at the end. But the shape is there for anyone who keeps a system: trouble that is allowed to travel keeps traveling.
And when it was time to learn whether the flood was over, Noah did not throw open the ark. He sent one bird: {{kjv:Genesis 8:8}} The first time the answer was no: {{kjv:Genesis 8:9}} He waited, sent her again, and the answer came back in her beak: {{kjv:Genesis 8:11}} One small test, a rest, another small test, and only then the whole household. These are the two halves of this lesson.`,
  `WHEN TRYING AGAIN MAKES IT WORSE. Retries are a good habit. A server is briefly busy, a packet is lost, and asking again a moment later works. But when the thing you depend on is truly down, retrying does not help. Every retry piles another request onto a failing service, and every waiting request holds one of your own threads or connections. Queues grow, and healthy parts of your system start to fail only because they are standing in line behind something that is not coming back soon.
Jethro saw this in a man, not a machine. He watched Moses hear cases from morning to evening, and said: {{kjv:Exodus 18:18}}`,
  `WHAT A CIRCUIT BREAKER IS. A circuit breaker sits between your code and something it calls, such as another service, a database or an outside API. It watches every call: the failures, the timeouts and the slow answers. When things look bad enough, it stops sending the calls at all and answers your own code at once with a no, instead of letting work pile up waiting for a service that will not recover on its own.
The newsletter describes three states that most health-based breakers use.
Closed. Calls flow normally, and the breaker keeps count of the failures, timeouts and slow calls.
Open. Calls fail at once, without touching the unhealthy service at all.
Half-open. After a rest, a small number of trial calls are let through to test whether the service has recovered. If they succeed, the breaker closes. If they fail, it opens again and rests again.
That third state is Noah's dove: one small test and a wait, until the olive leaf comes back.`,
  `WHAT TRIPS A BREAKER. The newsletter names four triggers. A run of failures in a row suits a call made rarely. A failure rate, too large a share of recent calls failing, suits a busy service, because it filters out noise. A slow-call rate matters more than it first appears: a slow database can use up your whole pool of connections long before it returns a single error. And breakers in a proxy or a service mesh may watch capacity rather than health, tripping on too many active or pending requests, retries or connections. They ask not whether the other side is broken, but whether your side can safely take any more.
The newsletter then compared the two kinds in a table drawn as a picture, and the picture did not come through in the forward, so we will not guess at its rows. Its point is clear from the words around it: one kind protects you from unhealthy behavior, the other from unhealthy volume, and teams often use both.`,
  `FAIL FAST, ON PURPOSE. The newsletter's sharpest line: a quick no is often safer than a slow collapse. The biggest gain is not speed but containment. The breaker stops your system spending its strength on calls that will almost certainly fail.
The Word knows what a long maybe does to a person: {{kjv:Proverbs 13:12}} A screen that spins for a minute and then fails has deferred hope and given nothing for it.
Failing fast also shapes how failure looks. Threads and pools stay free for work that can still succeed. One broken service is less likely to drag healthy ones down, a smaller blast radius. And you can degrade gracefully: saved data, a default or a partial page instead of nothing. If recommendations are down, show popular items. The user sees a smaller system for a while, not a frozen one. Paul knew both conditions: {{kjv:Philippians 4:12}}`,
  `WATCH THE BREAKER. A breaker nobody watches is a black box quietly deciding how available your system is. The newsletter lists what to track at the least: every change of state, from closed to open to half-open; the failure rate and the slow-call rate; the calls the breaker refused without forwarding them; and, in a proxy such as Envoy, its overflow counters, which the post names as upstream_cx_overflow.
It also says what to wake a person for: not every blip, but state changes above a set rate, and refused calls that stay high while the user-facing measures, the service level indicators, get worse. How those measures are chosen is its own lesson, left for its own week. The prophet put the posture in one line: {{kjv:Habakkuk 2:1}}`,
  `WHEN NOT TO LEAN ON A BREAKER. Breakers are powerful, and the newsletter is careful to say what they are not.
They are not a bandage for missing timeouts. If a call can hang for ever, the breaker only reacts after the damage is done. Set a clear, enforced time limit on every call first, because that is what limits how long anything stays blocked. There is a season for waiting and a season for letting go: {{kjv:Ecclesiastes 3:6}} A timeout is deciding in advance when the time to lose has come. That is the prudent man's work, done before the trouble: {{kjv:Proverbs 22:3}}
Retries and breakers solve different problems, so keep them apart. Retries help with brief, passing failures. Breakers help when failure lasts long enough that retrying itself does harm.
Do not put a breaker everywhere. Each one adds settings, watching and odd cases. Use them where failure is costly, not where it is only inconvenient: {{kjv:Proverbs 25:16}}
And be careful with shared breakers. If one breaker covers several independent providers, a failure in one can block traffic to the healthy ones too. Abraham pleaded for exactly that distinction: {{kjv:Genesis 18:25}} A breaker should cut off the failing part, not the healthy part standing beside it.`,
  `OUR OWN HOUSE, MEASURED, NOT PAINTED. This house runs its own reading voice, so here is what its own code shows. Every request to the voice studio has a time limit: forty-five seconds when it was last seen answering, six when it was last seen dark. A dark studio costs seconds, not minutes.
The reading voice on the home server behaves like a breaker, though no file calls it one. After a miss, the app rests that road instead of asking again on every paragraph, sized to the cause: thirty seconds after a slow answer, forty-five after no answer, two minutes after a locked door. A busy answer, or a play the screen refused, does not rest it at all, because busy is not broken: the newsletter's health-versus-volume line, in our own code. A new key ends the rest at once. After the rest, the next reading is the dove. And while the road rests, the device's own voice reads on from the same sentence, with a note saying whose voice is reading. That is the fallback. Outside the app, a witness asks the reading voice's health route.
The honest gaps. Nothing counts how often that rest happens, so we cannot yet say how often the breaker opens; that is the state-change counting the newsletter calls the minimum. And the doorway from the app to the home server sets no time limit of its own, found in week one hundred two of this course and tracked there.`,
  `WHAT IS NEW HERE. One teaching, one lesson. Week one hundred three of this course teaches where a system draws the lines between its parts. This week is what to do when something across one of those lines fails: how to keep it from crossing back over.`,
  `THE BRIGHT LINE. Every step in this lesson is good stewardship, and none of them is what keeps us. Breakers fail too, and are set wrong, and open when they should not. The Keeper does not: {{kjv:Psalms 121:4}}`,
  `IT IS HIS HAND. Aaron stood between the dead and the living with incense and atonement, and the plague stopped. He was a priest pointing past himself. The Word names the One who truly stands in that place: {{kjv:1 Timothy 2:5}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne is for ever, {{kjv:Hebrews 1:8}} and the One in whom all things hold together: {{kjv:Colossians 1:17}}`,
  `FOUR THINGS FOR THE HOUSE. One: put a time limit on every call before anything else. Two: when a service is truly down, stop asking, answer quickly, and serve something smaller while you wait. Three: test recovery with one small trial, not the whole load. Four: watch the breaker, count its changes, and wake someone only when users are paying for it.`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
WHO SENT THIS. Darrell sent us a letter about computers. He wrote one word on top. The word was Lessons. The letter was about a helper called a circuit breaker. It stops a small problem from getting big.
THE WORD FIRST. Long ago a sickness spread through the camp of Israel. It went from tent to tent. Aaron ran into the middle of the people. He prayed and made things right with Yahweh. {{kjv:Numbers 16:47}} Then he stood still in one spot. {{kjv:Numbers 16:48}} The sick ones were on one side. The well ones were on the other. The sickness stopped right where Aaron stood.
Do you know about Noah? After the big flood, Noah did not open the whole ark at once. He sent out one bird first. {{kjv:Genesis 8:8}} The dove came back. The water was still too high. So Noah waited a week. Then he sent her out again. {{kjv:Genesis 8:11}} This time she brought a leaf! Now Noah knew the land was dry.
TRYING AGAIN. Do you know what a helper is? On a computer, one program often asks another program for help. Most times the helper answers fast. Sometimes the helper is too busy for a moment. Then asking again works fine. But what if the helper is very sick? Asking over and over does not help. It makes the helper more tired. And everyone else has to wait in a longer line. Moses was once that tired helper. So many people came to him. His father-in-law said this. {{kjv:Exodus 18:18}} Too much asking wears a helper out.
THE BREAKER. Your house has a box of switches called breakers. If one room gets too much power, its switch clicks off. That room goes dark. But the rest of the house stays on. A computer breaker does the same thing. It watches the helper. If the helper keeps failing, the breaker stops sending it work. It says no right away instead.
THREE STATES. A breaker has three ways to be. Closed means work goes through. Open means work stops, and the answer is a quick no. Half-open means it tries one small test, like Noah's dove. If the test works, it closes again. If not, it waits some more.
A QUICK NO. Is it better to wait a long time for a no, or to hear it right away? The Bible says a long wait hurts. {{kjv:Proverbs 13:12}} A quick no lets you go do something else. Think of asking a friend to play at recess. A quick no lets you find another game. A long wait uses up the whole recess.
PLAN B. When a helper is down, the app can still show something. It might show an older picture. It might show part of the page. Paul knew how to live with a lot and with a little. {{kjv:Philippians 4:12}} A good app can do a little for a while.
KEEP WATCH. Someone should watch the breaker. A watchman stands on a tower. {{kjv:Habakkuk 2:1}} He does not shout at every small sound. But he does see when real trouble comes.
WAIT, BUT NOT FOREVER. Every ask needs a time to stop waiting. The Bible says there is a time to keep and a time to let go. {{kjv:Ecclesiastes 3:6}} A wise person gets ready before trouble comes. {{kjv:Proverbs 22:3}} Do not put breakers on every little thing either. Too much of a good thing is not good. {{kjv:Proverbs 25:16}} And do not let one sick helper stop the well helpers next to it. Abraham asked Yahweh about this. {{kjv:Genesis 18:25}}
OUR OWN APP. Our app can read lessons out loud. Our home computer makes the voice. When the voice does not answer, the app waits a short time. Then it stops asking for a little while. While it rests, your phone's own voice keeps reading. A little note tells you whose voice it is. After the rest, it tries one more time, like the dove. One thing is missing. The app does not count how many times this happens. We want to add that.
WHAT IS NEW. Another lesson taught how the parts of a computer are kept apart. This one teaches what to do when one part breaks.
YAHWEH KEEPS US. Breakers are good. But they can break too. Yahweh never sleeps. {{kjv:Psalms 121:4}}
JESUS STANDS BETWEEN. Aaron stood between the sick and the well. Jesus is the one who stands between us and Yahweh. {{kjv:1 Timothy 2:5}} Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} {{kjv:John 3:16}} His throne lasts forever. {{kjv:Hebrews 1:8}} He holds everything together. {{kjv:Colossians 1:17}}
FOUR THINGS TO DO. Do not wait forever. Stop asking a helper that is sick. Test with one small try. And keep watch. Then thank Yahweh, who keeps us.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter about how big computer systems are built. He typed one word on top: Lessons. This one was about circuit breakers. A breaker is the piece of a system that keeps one small failure from turning into a big one.
THE WORD FIRST. In the wilderness a plague started moving through Israel's camp. Moses told Aaron to hurry, and Aaron ran: {{kjv:Numbers 16:47}} Then comes one short sentence: {{kjv:Numbers 16:48}} The plague was spreading. It stopped at the line where Aaron stood. The heart of that story is the atonement, and we will come back to it. But its shape helps us here. Trouble that is allowed to travel keeps traveling.
After the flood, Noah did not swing the ark door open. He tested first: {{kjv:Genesis 8:8}} The dove came back with nothing. Noah waited a week and tried again. This time: {{kjv:Genesis 8:11}} Hold on to both stories. They are the two halves of this lesson.
WHEN RETRYING BACKFIRES. Apps ask other services for things all the time. Say a request fails from a quick hiccup. Trying again usually works. But say the service is really down. Then retrying just piles more requests onto something already falling over. Each waiting request also ties up part of your own app. The line gets longer. Parts of your app that were fine start failing just from waiting. Jethro saw this in Moses: {{kjv:Exodus 18:18}} An overloaded service wears out. So does everyone in line for it.
WHAT A BREAKER IS. Think of the breaker box in your house. One circuit pulls too much power, and its switch flips off. That room goes dark. But the house is not on fire. A software breaker sits between your code and a service it calls. It watches for failures, timeouts and slow answers. When things get bad enough, it stops making the calls. It answers your code with an instant no.
THE THREE STATES. Closed: calls go through, and the breaker keeps score. Open: calls fail right away. They never touch the sick service. Half-open: after a rest, a few test calls go through. If they work, it closes. If they fail, it opens again. That is Noah's dove.
WHAT FLIPS IT. Some breakers flip after several failures in a row. That is good for a call you make only now and then. Some flip when too big a share of recent calls fail. That is better for busy services. Some flip when too many calls are slow. A slow database can use up every connection before it shows a single error. And some watch load instead of health. They flip on too many requests, retries or connections at once. The newsletter had a table comparing these. It was an image that did not come through, so we will not make it up.
A FAST NO. The newsletter's big idea is this. A quick no is often safer than a slow crash. {{kjv:Proverbs 13:12}} You know this one. A loading wheel spins for a minute and then fails. That is worse than an error in one second. A breaker saves your app's strength for work that can still succeed. It keeps one broken service from dragging down the rest. And it lets the app show something smaller instead of nothing. That could be saved data, popular items, or most of the page. Paul knew how to live with less: {{kjv:Philippians 4:12}} A good app can too, for a while.
WATCH IT. A breaker nobody watches is a black box. Track when it changes state. Track how many calls fail or run slow, and how many it turned away. Do not alert on every blip. Alert when it stays open while users are clearly feeling it. {{kjv:Habakkuk 2:1}}
WHEN NOT TO USE ONE. A breaker is not a fix for missing timeouts. Every call needs a time limit first. {{kjv:Ecclesiastes 3:6}} Plan that before trouble starts. {{kjv:Proverbs 22:3}} Retries and breakers do different jobs, so keep them separate. Do not put breakers everywhere. Put them only where failure really costs something. {{kjv:Proverbs 25:16}} And watch out for one breaker covering many separate services. Then one bad one can block the good ones too. Abraham asked about exactly that: {{kjv:Genesis 18:25}}
OUR OWN APP. Our app reads lessons aloud with a voice made on our home server. Every request to the voice studio has a limit. It gets forty-five seconds, or six if it was down last time. When the reading voice misses, the app gives it a rest. It does not ask again every paragraph. The rest is thirty seconds after a slow answer, forty-five after no answer, and two minutes after a locked door. A busy server does not trigger a rest. Busy is not broken. While it rests, your phone's own voice keeps reading, and a note says so. Then the next reading tries again, like the dove. What is missing? Nothing counts how often that rest happens. And the doorway to our home server has no time limit of its own. Week one hundred two found that and is tracking it.
WHAT IS NEW. Week one hundred three teaches where to draw lines between parts. This week teaches what to do when something across a line breaks.
THE BRIGHT LINE. Breakers break too. {{kjv:Psalms 121:4}} Yahweh keeps us.
IT IS HIS HAND. Aaron stood between the dead and the living, and pointed past himself: {{kjv:1 Timothy 2:5}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne lasts forever, {{kjv:Hebrews 1:8}} the One who holds it all together. {{kjv:Colossians 1:17}}
FOUR THINGS. Time limits first. Stop asking a service that is down, and answer fast. Test recovery with one small try. Watch the breaker and alert only when users feel it.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
WHO SENT THIS. Darrell forwarded a system design newsletter with one word above it: Lessons. The post covered circuit breakers. Their job is containment. They keep one failing piece from taking down the rest.
THE WORD FIRST. A plague broke out in Israel's camp after a rebellion. Moses sent Aaron with the censer: {{kjv:Numbers 16:47}} Then: {{kjv:Numbers 16:48}} The spread stopped at a line, where one man stood. The atonement is the real center, and we return to it at the end. But the pattern matters here. Failure that can travel will travel.
Then Noah, after the flood. He did not open the door and hope. He ran a test: {{kjv:Genesis 8:8}} No result the first time. He waited seven days and ran it again: {{kjv:Genesis 8:11}} Small test, wait, test again. Remember that.
RETRIES THAT BACKFIRE. Retries handle transient faults well. A dropped packet or a brief overload clears, and the second try works. When a dependency is truly down, it is different. Each retry adds load to a service already failing. Each waiting call holds one of your threads, sockets or pool slots. Queues grow. Healthy services start failing because they are stuck waiting. That is a cascading failure. Jethro named the human version: {{kjv:Exodus 18:18}}
WHAT A BREAKER IS. A circuit breaker is a proxy between your code and a dependency. It watches every call for failures, timeouts and slow responses. Past a threshold, it stops forwarding requests. It fails fast instead.
THE STATES. Closed: requests flow, and the breaker counts failures. Open: requests fail immediately and never touch the dependency. Half-open: after a cooldown, a few trial calls probe for recovery. Success closes it. Failure reopens it. The dove is the half-open probe.
TRIP CONDITIONS. Consecutive failures suit low-traffic calls. Failure rate suits high-volume calls and filters noise. Slow-call rate catches a sick database that drains your connection pool before it ever errors. Capacity breakers in a proxy or mesh trip on too many active requests, pending requests, retries or connections. Those ask whether you can take more load, not whether the other side is broken. One guards health, the other guards volume, so teams often run both. The post had a comparison table, but it was an image and did not come through. We do not invent it.
FAIL FAST. The win is containment, not speed. A quick no beats a slow collapse. {{kjv:Proverbs 13:12}} Failing fast gives the user a quick error or fallback. It keeps threads and pools free for calls that can still succeed. It shrinks the blast radius. It lets you degrade gracefully: cached data, defaults, partial pages. Recommendations down? Show popular items. Profile slow? Render the rest. {{kjv:Philippians 4:12}}
A CASE YOU ALREADY KNOW. Picture a group chat that plans a weekend game. One friend owns the scores, and everybody waits on him before posting anything. He goes quiet for a whole afternoon. If everyone keeps pinging him, nothing moves and the whole group stalls. A smart group stops pinging after two tries, posts a rough score with a note, and checks back with him in an hour. That is a timeout, an open breaker, a fallback and a half-open probe, all without a single line of code.
WHY THE PROBE IS SMALL. When a crashed service comes back, it is weak for a while. If every waiting caller rushes at it in the same second, the flood can knock it straight back down. Engineers sometimes call that a thundering herd. The half-open state lets only a few trial calls through, so recovery is tested without being crushed. Noah sent one dove, not the whole ark full of animals, and he waited between tries.
OBSERVE IT. An unwatched breaker is a black box. Track state changes, failure and slow-call rates, and rejected calls. Envoy has overflow counters too, which the post names. Page on sustained opens tied to user-facing indicators, not on blips. {{kjv:Habakkuk 2:1}}
WHEN NOT TO. A breaker is not a substitute for timeouts. Bound every call first. {{kjv:Ecclesiastes 3:6}} {{kjv:Proverbs 22:3}} Keep retries and breakers separate. Put them where failure is costly, not everywhere. {{kjv:Proverbs 25:16}} Watch shared breakers. One breaker over several shards can block healthy ones. {{kjv:Genesis 18:25}}
OUR OWN CODE. Our read-aloud voice is a real case. Studio requests time out at 45 seconds, or 6 when last seen down. The home server voice acts like a breaker under another name. After a miss it rests: 30 seconds for a timeout, 45 for a dead road, 120 for a locked door. A busy 503 or a refused play does not trip it. Busy is load, not failure. A new key ends the rest early. The next read after the rest is the probe. Meanwhile the device voice reads on, with a note saying whose voice it is. That is the fallback. Gaps: no counter records the rests, so open frequency is unmeasured. Also the home server doorway has no timeout of its own, tracked since week one hundred two.
WHAT IS NEW. Week one hundred three draws the boundaries. This week contains failure at them, so a break on one side does not become a break on both.
THE BRIGHT LINE. Breakers misfire. {{kjv:Psalms 121:4}} Yahweh does not.
IT IS HIS HAND. Aaron's place points to Another: {{kjv:1 Timothy 2:5}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands forever, {{kjv:Hebrews 1:8}} and the One in whom all things consist. {{kjv:Colossians 1:17}}
FOUR THINGS. Timeouts first. Fail fast with a fallback. Probe recovery small. Observe, and alert on user impact.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter on the design of large computer systems, with the single word Lessons written above it. Its subject was the circuit breaker, a component whose entire purpose is to prevent a small failure from becoming a general one.
THE WORD FIRST. After the rebellion in the wilderness a plague went out among the people, and Moses sent Aaron in haste with the censer. The record says: {{kjv:Numbers 16:47}} and then, in one of the plainest sentences in all the Word: {{kjv:Numbers 16:48}} The plague was advancing, and it was halted at the place where one man stood. The atonement is the substance of that account, and this lesson returns to it at its close; but the shape of it is instructive to anyone responsible for a system. Whatever is permitted to spread will continue to spread.
When the flood was ending, Noah likewise did not open the ark on a hope. He made a trial: {{kjv:Genesis 8:8}} The first answer was that the waters remained. He waited seven days and sent the dove again, and this time she returned with evidence: {{kjv:Genesis 8:11}} A small test, a period of waiting, and a second small test, before the whole household went out. These two accounts are the two halves of what follows.
WHEN REPETITION DOES HARM. To try a failed request again is ordinarily sound practice; brief interruptions are common, and a second attempt usually succeeds. The newsletter's warning is that when a service has genuinely failed, repetition no longer helps. Each further attempt adds weight to a service that is already failing, and each request left waiting occupies some part of the system that sent it. Queues lengthen, and parts of the system that were entirely sound begin to fail merely because they are waiting on one that is not. Jethro observed the same thing in his son-in-law, who sat from morning to evening while the line never shortened, and told him plainly: {{kjv:Exodus 18:18}}
WHAT A CIRCUIT BREAKER IS. The name is borrowed from the household electrical panel, where a switch cuts power to one circuit that draws too much, so that one room goes dark rather than the whole house catching fire. In software, the breaker stands between a program and a service it relies on, and observes every call: the failures, the calls that ran out of time, and the slow replies. When conditions become bad enough, it ceases to send calls at all and answers the program immediately with a refusal.
THE THREE STATES. In the closed state calls proceed as usual and the breaker keeps its record. In the open state calls are refused at once, and the failing service is not approached at all. In the half-open state, after an interval, a small number of trial calls are permitted, to learn whether the service has recovered; success closes the breaker, and failure opens it again. Noah's dove is precisely that third state.
WHAT CAUSES IT TO OPEN. The newsletter distinguishes four conditions. A run of consecutive failures suits a call that is made seldom, where a few failures are significant. A failure rate, the proportion of recent calls that have failed, suits a busy service, because it is not misled by occasional noise. A rate of slow calls guards against a service that has not failed but has slowed, and which can consume every available connection before it reports a single error. And breakers placed in a proxy or a service mesh may watch capacity instead of health, opening when there are too many requests, retries or connections in progress; they ask not whether the other side is broken but whether this side can safely accept more. The newsletter illustrated the difference with a table that was sent as a picture and did not survive the forward, and its contents are not supplied here. Its conclusion is clear enough: one kind protects against unhealthy behavior, the other against unhealthy volume, and the two are often used together.
WHY A PROMPT REFUSAL HELPS. The principal benefit is containment rather than speed. A prompt refusal is frequently safer than a slow collapse, and Scripture knows the cost of prolonged uncertainty: {{kjv:Proverbs 13:12}} A refusal given at once allows the user to proceed; it preserves the system's resources for work that can still succeed; it confines the damage to the service that has failed; and it allows a reduced service in place of none, such as stored information, a reasonable default, or most of a page. Where a list of recommendations cannot be produced, popular items may be shown instead. The apostle described the same capacity in himself: {{kjv:Philippians 4:12}}
KEEPING WATCH OVER IT. A breaker that no one observes becomes an unexamined influence on how available the whole system is. The newsletter recommends recording every change of state, the failure and slow-call rates, and the number of calls refused, and raising an alarm not for momentary interruptions but for a breaker that remains open while the measures of the user's actual experience decline. The prophet's posture is the right one: {{kjv:Habakkuk 2:1}}
WHERE A BREAKER IS NOT THE ANSWER. A breaker does not excuse the absence of a time limit; every call should first be given a firm limit, for there is {{kjv:Ecclesiastes 3:6}} and a prudent keeper settles it in advance: {{kjv:Proverbs 22:3}} Retries and breakers address different failures and are best kept distinct. Breakers belong where failure is costly, not on every call: {{kjv:Proverbs 25:16}} And a single breaker placed over several independent services may shut off the sound ones along with the failing one, which is the very distinction Abraham pressed: {{kjv:Genesis 18:25}}
OUR OWN HOUSE. The house's own reading voice provides a measured example. Every request to the voice studio is given a limit of forty-five seconds when it was last known to be answering, and six seconds when it was last known to be dark. The reading voice served from the home server behaves as a breaker, though it is not called one: after a failure the application rests that route, for thirty seconds after a slow reply, forty-five after no reply, and two minutes after a refusal of its key. A busy reply does not cause a rest at all, since a busy server is not a failed one, and a newly issued key ends the rest at once. When the rest has passed, the next reading serves as the trial. In the meantime the device's own voice continues from the same sentence, and a note tells the listener whose voice is reading. What is lacking is a count of how often these rests occur, and the doorway to the home server still sets no time limit of its own, as week one hundred two of this course recorded.
WHAT IS NEW HERE. Week one hundred three concerns where a system draws the lines between its parts; this week concerns how failure is kept from crossing them.
THE BRIGHT LINE. Every breaker can itself fail or be misjudged. The Keeper cannot: {{kjv:Psalms 121:4}}
IT IS HIS HAND. Aaron stood between the dead and the living as a priest who pointed beyond himself, to the One the Word names: {{kjv:1 Timothy 2:5}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son whom the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne endures for ever, {{kjv:Hebrews 1:8}} and the One in whom all things consist. {{kjv:Colossians 1:17}}
FOUR THINGS FOR THE HOUSE. Give every call a time limit first. When a service has failed, cease asking, answer promptly, and offer what can still be offered. Test recovery with a single trial. And keep watch over the breaker, calling for help only when those served are bearing the cost.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a system design newsletter with ONE WORD typed above it: Lessons. It taught how a circuit breaker keeps one failing service from pulling down the rest.
THE WORD FIRST. Numbers 16:48 opens the hour - he stood between the dead and the living, and the plague was stayed - with Genesis 8:8 beside it - one dove sent out to see if the waters were abated. {{kjv:Numbers 16:48}} {{kjv:Genesis 8:8}}
THE TEACHING. When a service is truly down, retries pile up and spread the failure. A breaker watches every call, and when failures, timeouts or slow calls cross a line it opens and answers at once with a no; after a rest it lets a small trial through, half-open, and closes when the trial succeeds. It trips on failures in a row, a failure rate, a slow-call rate, or too much load. Fail fast, keep capacity free, shrink the blast radius, serve a fallback, and watch the breaker. Timeouts come first; retries stay separate; breakers go where failure is costly; shared breakers can block the healthy.
THE BRIGHT LINE. No breaker is the Keeper. {{kjv:Psalms 121:4}}
THE TIERS. REPORTED by one newsletter: the three states, the four trips, the counter name, the alert advice; its picture table did not arrive. ESTABLISHED: unbounded calls hold resources; retries add load; slow calls drain pools. MEASURED: our reading voice has time limits and rests after a miss, sized to the cause, never for a busy answer, with the device voice reading meanwhile. NOT YET MEASURED: how often it rests; nothing counts it. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 104, because a house that runs its own services must keep one failure from becoming all of them.
CLOSE. {{kjv:1 Timothy 2:5}} Jesus, the Lamb of Yahweh and the Eternal Son, is the One who stands between.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 104 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One thing you keep asking that is not going to answer today. One thing you depend on that has no time limit. One plan B you could serve while you wait. {{kjv:Numbers 16:48}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Numbers 16:48}} {{kjv:Genesis 8:8}} {{kjv:Genesis 8:11}} {{kjv:Exodus 18:18}} {{kjv:Proverbs 13:12}} {{kjv:Ecclesiastes 3:6}} {{kjv:Genesis 18:25}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own work.
First, read Numbers 16:41-50. Mark where Aaron stood and what stopped there. Write one sentence on a trouble in your life that kept spreading until someone stood still at a line.
Second, read Genesis 8:6-12. Write down how many times Noah sent the dove, how long he waited between, and what told him it was safe.
Third, read Exodus 18:13-23. Write down what Jethro saw happening to Moses and to the people waiting on him.
And one verification reading, because this course works this way. The three states, the four trips and the alert advice are the newsletter's, reported. That unbounded calls hold resources and that retries add load is established. Our reading voice's limits and rests are measured from our code. How often it rests is not yet measured.`,
    plan: `PLAN. Decide four steps before the week starts, and decide who hears them.
One: the limit. Name one thing you wait on with no time limit, and set one.
Two: the stop. Name one thing you keep retrying that is not going to answer today, and decide when you will try again.
Three: the plan B. For one thing you depend on, decide what smaller thing you will do when it is down.
Four: the watch. Decide one sign you will watch that tells you something has really broken, not just blinked.
Then name the person who will ask you about all four on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Set the one time limit you planned, and keep it.
Teach the verse at a meal: he stood between the dead and the living. Ask a child what in your house keeps one problem from spreading.
At the end of the week, answer three questions to the person who is asking. What did you stop retrying? What plan B did you use? What did you learn by watching?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lessons, over a system design newsletter, answered from the Word.`,
    `The hour opened between the dead and the living, Numbers 16:48, before any word about software.`,
    `Genesis 8:8 and 8:11: Noah's dove as the half-open trial, a small test and a wait before the whole load.`,
    `Why retries make a real outage worse, with Jethro's warning to Moses (Exodus 18:18).`,
    `The three breaker states, closed, open and half-open, taught plainly.`,
    `The four trips: failures in a row, failure rate, slow-call rate, and capacity.`,
    `Fail fast on purpose: a quick no over a slow collapse (Proverbs 13:12).`,
    `Fallbacks and graceful degradation, serving less rather than nothing (Philippians 4:12).`,
    `Watching the breaker: state changes, rates, refused calls, and alerts tied to what users feel (Habakkuk 2:1).`,
    `Timeouts first (Ecclesiastes 3:6; Proverbs 22:3), retries kept separate, breakers only where failure is costly (Proverbs 25:16).`,
    `Shared breakers that block the healthy with the failing (Genesis 18:25).`,
    `Our own reading voice measured: time limits, a rest sized to the cause, no rest for a busy answer, and the device voice reading meanwhile.`,
    `Jesus confessed as the one Mediator who stands between, the Lamb of Yahweh and the Eternal Son (1 Timothy 2:5).`,
    `The reported, the established, the measured and the still open told apart in every reader place, with a dated re-review.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Genesis 8:8',
      title: 'The phone tree',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A church used a phone tree to pass news: the pastor called five leaders, and each leader called ten families. One winter the church office phone line went down during a storm. The first leader, not knowing, called the office to confirm the message before passing it on. No answer. She called again. And again. The other four leaders did the same, and each of them waited by the phone for a call back before calling anyone else. By evening fifty families had heard nothing.
The next week a retired dispatcher on the deacon board offered one change. If the office does not answer twice, she said, stop calling it. Pass the news on with a note that the office could not confirm it, and have one person try the office again in an hour. If it answers then, everyone goes back to normal.
The next storm, the office line went down again. Two rings, no answer, and the leaders moved on. The families got the news within the hour, with an honest note on it. One deacon tried the office at the top of each hour, and at three o'clock it answered. The dispatcher said she had learned it on the job: you do not let one dead line hold up every call behind it.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Numbers 16:48',
      title: 'The checkout that waited',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A small online shop sold handmade goods. Its checkout page asked a shipping-rate service for a price before it would take payment. The developer had never set a time limit on that request; the shipping service had always answered.
One holiday morning the shipping service slowed to a crawl. It did not fail. It just took a minute or more to answer. Every customer who reached checkout waited, and every waiting customer held a connection on the shop's small server. Within twenty minutes all the connections were in use. Now the home page would not load either, nor the product pages, nor the contact form. A slow service at the end of one page had taken down the whole shop.
The owner and the developer sat down together that afternoon. They set a time limit of a few seconds on the shipping call. They added a breaker: if shipping kept failing or running slow, stop asking it for a while, show a flat shipping rate with a note, and test it again in a minute. The next time the shipping service slowed down, customers saw a flat rate and bought anyway. The developer said later that the shipping service had not broken their shop. Waiting on it forever had.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What does Numbers 16:48 say happened when Aaron stood between the dead and the living?',
        options: ['The plague spread faster', 'The plague was stayed', 'The people left the camp'],
        answer: 1,
        explain:
          'The plague was moving through the camp, and it stopped at the place where Aaron stood. Trouble that is allowed to travel keeps traveling; a breaker is a line where it stops.',
      },
      {
        q: 'Why can retrying make an outage worse?',
        options: [
          'Retries are always wrong',
          'When a service is truly down, each retry adds load to it and ties up more of your own resources while you wait',
          'Retries delete data',
        ],
        answer: 1,
        explain:
          'Retries help with brief hiccups. Against a service that is really down they pile up, queues grow, and healthy parts start failing just from waiting, as Jethro warned Moses (Exodus 18:18).',
      },
      {
        q: 'What does a circuit breaker do when it is open?',
        options: ['Sends every call as normal', 'Fails calls at once without touching the unhealthy service', 'Restarts the service'],
        answer: 1,
        explain: 'Open means the breaker answers your own code immediately with a no, so nothing waits on a service that is not going to answer.',
      },
      {
        q: 'Which state is like Noah sending out the dove in Genesis 8:8?',
        options: ['Closed', 'Open', 'Half-open'],
        answer: 2,
        explain:
          'After a rest, half-open lets a small trial through to see whether the service has recovered. Noah sent one dove, waited, and sent her again before the household went out.',
      },
      {
        q: 'Why does the slow-call rate matter, even when nothing is returning errors?',
        options: [
          'Slow calls are always fine',
          'A slow service can use up the whole connection pool before it returns a single error',
          'Slow calls use less memory',
        ],
        answer: 1,
        explain: 'A service does not have to be down to be dangerous. Calls that hang hold connections, and when the pool is empty everything else stops too.',
      },
      {
        q: 'What do capacity breakers in a proxy or service mesh ask?',
        options: ['Whether the other side is broken', 'Whether this side can safely take more load', 'Whether the user is signed in'],
        answer: 1,
        explain:
          'They trip on too many active or pending requests, retries or connections. One kind guards against unhealthy behavior, the other against unhealthy volume, and teams often use both.',
      },
      {
        q: 'According to the newsletter, what is the biggest benefit of failing fast?',
        options: ['Speed', 'Containment', 'Lower cost'],
        answer: 1,
        explain:
          'A quick no keeps threads and pools free, keeps one broken service from dragging down the rest, and lets the app serve something smaller. Hope deferred maketh the heart sick (Proverbs 13:12).',
      },
      {
        q: 'What should come first, before any circuit breaker?',
        options: ['More servers', 'A clear, enforced time limit on every call', 'More retries'],
        answer: 1,
        explain:
          'If a call can hang for ever, a breaker only reacts after the damage is done. There is a time to get and a time to lose (Ecclesiastes 3:6); a timeout decides it in advance.',
      },
      {
        q: 'What is the danger of one breaker shared across several independent providers?',
        options: ['It is too cheap', 'A failure in one provider can block traffic to the healthy ones too', 'It makes the code shorter'],
        answer: 1,
        explain:
          'Abraham pleaded that the righteous not be destroyed with the wicked (Genesis 18:25). A breaker should cut off the failing part, not the healthy one beside it.',
      },
      {
        q: 'In our own app, what happens while the home server reading voice is resting after a miss?',
        options: [
          'The app goes silent',
          'The device voice reads on from the same sentence, and a note says whose voice is reading',
          'The app asks the server again on every paragraph',
        ],
        answer: 1,
        explain:
          'That is a fallback: a smaller voice for a while, not a silent app. After the rest, the next reading is the trial. What the app does not yet do is count how often the rest happens.',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Numbers 16:46-48 and Genesis 8:8-11 aloud before you say one word about any computer. Then flip a light switch off and on and ask the room: why does the rest of the house stay lit when one breaker trips?
MINUTES 0 TO 12 - THE LINE AND THE DOVE. Numbers 16:47-48: the plague stayed where Aaron stood. Genesis 8:8-11: one trial, a wait, another trial. Hold the atonement as the heart of Numbers 16, and the breaker as a smaller picture.
MINUTES 12 TO 24 - RETRIES AND THE BREAKER. Why retries make a real outage worse (Exodus 18:18). What a breaker is. Closed, open and half-open.
MINUTES 24 TO 38 - TRIPS AND FAILING FAST. The four trips. A quick no over a slow collapse (Proverbs 13:12). Fallbacks and graceful degradation (Philippians 4:12).
MINUTES 38 TO 50 - WATCHING, LIMITS, AND OUR HOUSE. Habakkuk 2:1 for watching. Timeouts first (Ecclesiastes 3:6; Proverbs 22:3), breakers not everywhere (Proverbs 25:16), shared breakers (Genesis 18:25). Then our reading voice: limits, a rest sized to its cause, the device voice meanwhile, and the honest gap, nothing counts the rests.
MINUTES 50 TO 60 - HIS HAND. Psalms 121:4 for the bright line. 1 Timothy 2:5, John 1:29, John 3:16, Hebrews 1:8 and Colossians 1:17. Give the four household habits and the week's assignment.
WHAT NOT TO DO. Do not state the newsletter's framing as tested; it is one post, reported. Do not describe the comparison table; it did not arrive. Do not teach a breaker as a substitute for timeouts. Do not make the plague in Numbers 16 a mere illustration; the atonement is its heart.`,
    talkingPoints: [
      `He stood between the dead and the living; and the plague was stayed (Numbers 16:48).`,
      `One dove, sent to see if the waters were abated (Genesis 8:8).`,
      `Retries help with blips and hurt in a real outage (Exodus 18:18).`,
      `Closed, open, half-open.`,
      `Failures in a row, failure rate, slow-call rate, capacity.`,
      `A quick no over a slow collapse (Proverbs 13:12).`,
      `Serve less rather than nothing (Philippians 4:12).`,
      `Watch the breaker; page on user impact, not blips (Habakkuk 2:1).`,
      `Timeouts first (Ecclesiastes 3:6; Proverbs 22:3).`,
      `Not everywhere (Proverbs 25:16); not shared across the healthy (Genesis 18:25).`,
      `Our reading voice rests after a miss, and nothing counts it yet.`,
      `He that keepeth Israel shall neither slumber nor sleep (Psalms 121:4); one Mediator (1 Timothy 2:5).`,
    ],
    discussionPrompts: [
      `Where in your life does one trouble tend to spread into others?`,
      `What do you keep asking that is not going to answer today?`,
      `What do you wait on with no time limit at all?`,
      `What is your plan B when something you depend on is down?`,
      `How would you know the difference between a blip and a real break?`,
      `How does 1 Timothy 2:5 change what it means that Aaron stood between?`,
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
console.log(`sov104: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov104: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov104: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov104: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov104: refusing to splice a lesson that fails the four-band ladder');
}

// -----------------------------------------------------------------------------
// Splice
// -----------------------------------------------------------------------------
const OPEN = 'export const SOVEREIGN_AI_MODULES = [';
let src2 = readFileSync(CATALOG, 'utf8');
let end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
if (end2 < 0) throw new Error('sov104: could not find the end of SOVEREIGN_AI_MODULES');

if (src2.includes(ID)) {
  if (!process.argv.includes('--rebuild')) throw new Error(`sov104: ${ID} is already in the catalog; pass --rebuild to replace it`);
  const from = src2.indexOf(`  {\n    "id": "${ID}"`);
  if (from < 0) throw new Error('sov104: the id is in the file but not as a module literal; refusing to rebuild');
  const withComma = src2.indexOf('\n  },', from);
  const atArrayEnd = src2.indexOf('\n  }\n];', from);
  const ends = [
    withComma >= 0 && withComma < end2 ? { at: withComma, len: '\n  },'.length, back: 0 } : null,
    atArrayEnd >= 0 && atArrayEnd < end2 ? { at: atArrayEnd, len: '\n  }'.length, back: ','.length } : null,
  ]
    .filter(Boolean)
    .sort((a, b) => a.at - b.at);
  if (!ends.length) throw new Error('sov104: could not find the end of the existing block; refusing to rebuild');
  const { at: closeAt, len, back } = ends[0];
  const excised = src2.slice(from, closeAt + len);
  if (excised.split('"id":').length - 1 !== 1) {
    throw new Error(`sov104: the block to excise holds ${excised.split('"id":').length - 1} ids, expected 1; refusing to rebuild`);
  }
  src2 = src2.slice(0, from - back) + src2.slice(closeAt + len);
  end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
  if (end2 < 0) throw new Error('sov104: the array is not closed after excising; refusing to rebuild');
  if (src2.includes(ID)) throw new Error('sov104: the id survived the excision; refusing to rebuild');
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
if (after.length !== before.length + 1) throw new Error(`sov104: week count went ${before.length} -> ${after.length}, expected exactly one more`);
if (before.includes(WEEK)) throw new Error(`sov104: week ${WEEK} is already taken`);
if (after[after.length - 1] !== WEEK) throw new Error(`sov104: week ${WEEK} is not the top of the course after splicing`);
const occurrences = next.split(`"${ID}"`).length - 1;
if (occurrences !== 1) throw new Error(`sov104: the new id appears ${occurrences} times, expected exactly once`);

writeFileSync(CATALOG, next);

const refs = filled.anchor.ref
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);
for (const r of refs) verseText(r);
console.log(`sov104: spliced ${ID}`);
console.log(`sov104: modules ${before.length} -> ${after.length}; top week ${after[after.length - 1]}`);
console.log(`sov104: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
