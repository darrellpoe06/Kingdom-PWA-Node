// =============================================================================
// sov122-fill - build Sovereign A.I. week 122 as its own file (DR-1864)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:Jeremiah 6:14}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded a Level Up Coding newsletter,
// Reliability Engineering: The Essential Guide (sent 2026-12-08), with one word
// above it, Lesson, and a second line asking whether it might also shape the
// workers that run our loops. Gmail thread 1a255da78a18ad6c. The newsletter
// opens with a sponsored item about retrieval memory; it is left out.
//
// THE NUMBER. Main tops at week 113; weeks 114 to 121 were reserved and in
// flight on the build day (reserve/sov114 .. reserve/sov121). This build
// claimed reserve/sov122 with an empty lease; HELD names 114..121 so the strict
// order gates stay red until they land, and discharge themselves when they do.
//
// ONE TEACHING, ONE LESSON (DR-0610). Already taught and NAMED, not re-taught:
// week 25 (staged release and the canary), week 47 (the alarm nobody answers
// and the postmortem without blame), week 85 (chaos engineering, failover and a
// small blast radius), week 104 (circuit breakers, retries that worsen an
// outage, fallbacks), week 107 (SLI, SLO, SLA and the error budget). NEW HERE:
// the four separate questions (reached, right, absorbs, survives) and the green
// light that is wrong; measuring what the user feels rather than what the
// machine feels; backpressure and load shedding, choosing the one thing ahead;
// matching the response to the failure (readiness rests, liveness restarts);
// spreading retries with jitter; proving the recovery itself and writing the
// runbook plain; and proportion, not every guard on every part.
//
// WORD FIRST (DR-0127 / DR-0282). Jeremiah 6:14, read through Jeremiah 8:11,
// and Proverbs 27:23 frame the hour before a word about any machine.
//
// TRUST BUT VERIFY (DR-0190 / DR-0100 / DR-0076 section 8). The newsletter is a
// LEAD. Read at the primary source 2026-12-14: the Kubernetes project's own
// page on liveness, readiness and startup probes (kubernetes/website, raw
// content on GitHub): liveness restarts a container; a failed readiness probe
// removes the Pod's address from the Services that route to it; a startup probe
// holds the other two until the app has started; and its own caution that an
// incorrect liveness probe can lead to cascading failures, restarting
// containers under high load. Netflix's own Chaos Monkey README: it randomly
// terminates instances in production (week 85 teaches it; named only). OUR
// ARITHMETIC: 0.1% of 30 days is 43.2 minutes; of 365 days, 8.76 hours; 0.01%
// of a year, 52.6 minutes. The newsletter's 43, 8.8 and 53 hold. REPORTED, NOT
// READ INDEPENDENTLY: jitter and load-shedding practice are taught as the
// newsletter's; the two primary hosts tried (aws.amazon.com, sre.google) were
// refused by this sandbox's network, so that read was not independent. The
// database-tied liveness example is the newsletter's illustration, consistent
// with the Kubernetes caution. MEASURED in this repository (file:line):
// .github/workflows/site-health.yml:12-26 probes the live site from outside
// (up, intact, fresh, usable), and USABLE was added after a ~20-hour lockout
// while the page itself served (:22-26); infra/nas-loops/run.mjs:12-16 gives
// every NAS loop a wall-clock timeout, a daily cap and a single-flight lock;
// infra/nas-db-backup/db_backup.sh:25-27 and :133-141 restore the database
// backup into a scratch database on drill days, weekly by default (:51-52);
// app/src/lib/voice-service.js:405-409 and :439 fall back to the device's own
// voice and rest the dark road by cause; infra/nas-loops/loops/health-check.sh:5-11
// only watches internal endpoints and alerts: it restarts nothing and takes
// nothing out of rotation; infra/nas-loops/services.json:118 restores the
// public routes when they go dark. STILL OPEN: no service level objective is set
// for the app (week 107's finding stands), and nothing watches a NAS service's
// readiness apart from its liveness. No worker is changed by this lesson.
// re-review: 2027-01-20.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 122;
const ADDED = '2026-12-14';
const HELD = [114, 115, 116, 117, 118, 119, 120, 121];
const ID = 'sov122-saying-peace-when-there-is-no-peace';
const TITLE = 'Saying peace when there is no peace - the green light that is wrong, the one thing kept under load, and the rescue proved before the day';

// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov122: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov122: reference does not resolve in the corpus -> "${r}"`);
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
const REVIEW = 're-review: 2027-01-20';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. ESTABLISHED, read on the Kubernetes project's own page about health checks: a liveness check restarts a program that has stopped making progress; a failed readiness check stops traffic going to it until it recovers; a startup check holds the other two until a slow program has started; and the page itself cautions that a careless liveness check can cause cascading failures, restarting programs under heavy load. ESTABLISHED, on Netflix's own page: Chaos Monkey ends running machines in production on purpose. OUR OWN ARITHMETIC: one tenth of one percent of a thirty-day month is 43.2 minutes, and of a year 8.76 hours; one hundredth of one percent of a year is 52.6 minutes. The newsletter's figures hold. REPORTED, the newsletter's teaching and not read by us at its first source: spreading retries with jitter and the practice of shedding load. The two first-hand pages we tried were closed to our tools, so that reading was not independent. MEASURED in our own files: the outside witness that checks the live app from outside, and the usable check added after a lockout of about twenty hours while the page itself kept loading; a time limit, a daily cap and a one-at-a-time lock on every home-server loop; a weekly practice restore of the database backup; the reading voice falling back to the device's own voice; and a home health check that watches and warns but restarts nothing and rests nothing. STILL OPEN: the app has no written service level objective, and nothing on the home server rests a struggling service apart from restarting it. No worker was changed by this lesson. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. Some things are sure. We read the builders' own pages. One kind of check makes a stuck program start over. Another kind lets a tired program rest. The builders warn that starting over too fast can make things worse. We did our own math too, and the letter's numbers were right. Some things were only told to us. The tip about waiting a different amount of time came from the letter. We could not open the first pages to check it. Some things in our own house we looked up. Our app has a helper that checks it from outside. We practice getting back our saved data every week. Our reading voice has a backup voice. Some things are still open. Our app has no written goal for how often it must work. Our home computer does not yet let a tired program rest. We did not change any helper today. We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Sure, from the builders' own pages: a liveness check restarts a stuck program, a readiness check stops sending it work until it is ready, a startup check gives a slow program time, and the builders warn that a careless restart check can make a whole system fall over. Also sure: Chaos Monkey really does shut down machines on purpose. We checked the newsletter's math ourselves, and 43 minutes a month is right. Only reported, not checked by us: the advice about jitter and about turning work away, because the pages we tried were blocked to our tools. Measured in our own files: an outside check on the live app, which now asks whether you can really sign in after a lockout of about twenty hours; time limits and locks on every home-server loop; a weekly practice restore; and a backup reading voice. Still open: we have no written goal for how often the app must work, and our home health check only warns. We changed no worker today. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Established, from the Kubernetes documentation itself: liveness probes restart a container, a failed readiness probe removes the pod from the service's traffic, a startup probe delays the other two, and the docs caution that a badly built liveness probe can cause cascading failures under high load. Established, from Netflix's own README: Chaos Monkey terminates production instances at random. Our own arithmetic: 0.1% of 30 days is 43.2 minutes, of a year 8.76 hours; 0.01% of a year is 52.6 minutes. Reported by the newsletter only: jitter and load-shedding practice, since the primary pages we tried were blocked by our sandbox's network. Measured in our repo: an outside-in site probe with a usable check added after a roughly twenty-hour lockout while the HTML still served; a timeout, daily cap and single-flight lock on every NAS loop; a weekly restore drill; and a device-voice fallback for read-aloud. Still open: no SLO is written for the app, and the NAS health check alerts but never takes a service out of rotation. No worker changed. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. From the published documentation of the Kubernetes project, these are established: a liveness check restarts a program that has ceased to make progress; a failed readiness check withdraws traffic from it until it recovers; a startup check postpones the other two until a slow program has finished starting; and the documentation itself cautions that a carelessly built liveness check can produce cascading failures, restarting programs precisely when the load is heaviest. From Netflix's own published description, it is established that its Chaos Monkey deliberately ends running machines in production. The newsletter's figures for allowed downtime were recomputed by us and found correct: 43.2 minutes in a thirty-day month and 8.76 hours in a year at one tenth of one percent, and 52.6 minutes a year at one hundredth. The counsel on spreading retries and on refusing excess work is presented as the newsletter's own, because the primary pages we attempted could not be reached from our tools, and the reading was therefore not independent. In our own records we find an outside witness that tests the live application, strengthened with a usable check after a lockout of some twenty hours during which the page itself continued to load; a time limit, a daily cap and a single-instance lock on every loop on the home server; a weekly practice restore of the database backup; and a reading voice that falls back to the device's own. Two matters remain open: no service level objective has been written for the application, and nothing on the home server rests a struggling service other than restarting it. No worker was altered by this lesson. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - when have you said you were fine when you were not - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, Jeremiah 6:14. Children, ask your mother, your father or a grandparent about a time something looked fine from the outside and was broken inside, and how they found out; hear the whole of it before you reply, then retell their story back to them in your own words. Then ask a friend this: when everything is too much, what is the one thing we keep. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - when you are very tired, what helps you most - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, Mark 6:31. Children, ask your mom or your dad or your grandma or your grandpa about a time a light said on but the thing did not work. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: what is the one most important thing we do each day. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - when you have too much homework, what do you do first and what can wait - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, Luke 10:42. Children, ask your mom, your dad or a grandparent about a time they practiced for something hard before it came, like a fire drill; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: how can we tell when one of us says fine but is not. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - what would you check first if an app said everything worked but your message never arrived - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, 1 Samuel 17:39. Children, ask your mom, your dad or a grandparent about a time a plan for an emergency was tested only when the emergency came; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: which of our habits would hold up on our worst day. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - what would you do first if the power went out tonight - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Habakkuk 2:2. Children, ask your parents or your grandparents about a drill they practiced at work, at school or in the service, and whether it helped when the real day came; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: who keeps us when every keeper we have built is asleep. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `WHO SENT THIS. Darrell forwarded a coding newsletter's long guide to reliability engineering into this app with one word above it: Lesson. Beside it he asked a second question, whether this guide should also shape the workers that run our own loops. We answer both. The newsletter opened with a paid item about something else; it is left aside.`,
  `THE WORD FIRST. Before a word about anything we build, hear what Yahweh charged against the watchmen of Jerusalem. {{kjv:Jeremiah 6:14}} They were not silent. They gave a report, and the report was good, and it was wrong. The wound was real; the healing was on the surface; the word over it was peace. Yahweh said it twice, and the second time is word for word the first. {{kjv:Jeremiah 8:11}} The Word explains the Word: when He repeats a charge, it is not a slip of one season. A report that says all is well when it is not is the oldest failure there is. Then hear what a faithful keeper watches. {{kjv:Proverbs 27:23}} Not the barn, not the fence, not the shepherd's own comfort: the state of the flock. Know how the ones you keep are actually doing. Those two verses carry this whole week.`,
  `WHAT IS ALREADY TAUGHT. This course has walked part of this road. Week twenty-five taught releasing to a few before the many. Week forty-seven taught the alarm nobody answers and the review without blame. Week eighty-five taught testing for the storm, the second road and keeping one failure small. Week one hundred four taught the circuit breaker and the retry that makes an outage worse. Week one hundred seven taught the measure, the target, the promise and the error budget. We name them and do not teach them again. This week takes what is new in the guide.`,
  `FOUR QUESTIONS, NOT ONE. The guide asks four separate things of any system. Can people reach it? Does it give the right answer? Can it take a hit and keep going? Does what was saved survive? A system can pass one and fail another. The sharpest case is the one Jeremiah named: a service that answers every request with a cheerful all clear while handing back the wrong data. It is reachable. It is not right. Its green light says peace where there is no peace. Our own house learned this the hard way. The outside witness that checks our app was checking that the page loaded, and the page did load, for about twenty hours, while no one in the family could sign in. Every light was green. Now the witness also asks the question a person asks: can I actually use it? And for the last question, whether what was saved survives, Jesus already drew the line between a store that rots and one that lasts. {{kjv:Matthew 6:20}}`,
  `MEASURE WHAT THE SHEEP FEEL. The guide's next point is Proverbs 27:23 in modern clothes. Teams measure what is easy: how hot the processor runs, how full the memory is. Users do not feel the processor. They feel whether the page loads, whether the search finds anything, whether the payment goes through. So the best measure starts with the person and works back into the machine. The same is true of alarms. A weak alarm says a server has been busy for two minutes. A better one says one in twenty people cannot finish what they came to do. Wake a person only when a person must act now. An alarm that cries wolf every hour teaches everyone to stop listening, which week forty-seven already showed.`,
  `UNDER LOAD, THE ONE THING. Every system has a limit. When work comes faster than it can be done, the line grows, every request waits longer, people give up and try again, and the retries make the line longer still. The guide gives two answers. Backpressure tells whoever is sending the work to slow down: a line with an end, a limit on how many at once. Load shedding says no early to some work, so that the work that matters most still gets done. Graceful degradation keeps the heart of the service running while the extras switch off. Hear how Jesus answered a house under load. {{kjv:Luke 10:40}} {{kjv:Luke 10:41}} {{kjv:Luke 10:42}} He did not tell Martha that serving was wrong. He named the one thing. A house that knows its one thing before the rush can let the many things wait without losing what cannot be taken away. A service is the same: decide ahead of the spike what must keep working, and let the rest wait or fall away.`,
  `REST, NOT REPLACE. When a program stops working without crashing, stuck or tired, what should happen? The guide, and the Kubernetes project's own page, name three checks. A startup check gives a slow program time to start. A liveness check restarts a program that is truly stuck. A readiness check stops sending a struggling program new work until it recovers, and then sends work again. The project itself warns that a careless liveness check can cause cascading failures: restart every program at once under heavy load, and you have made the outage bigger. Hear how Jesus treated His own tired workers. {{kjv:Mark 6:31}} He did not replace them. He took them out of the crowd, let them eat and rest, and sent them back. That is readiness, not liveness. Match the answer to the failure: a tired worker rests, a stuck one starts over, a broken machine is replaced.`,
  `RETRIES THAT DO NOT ARRIVE TOGETHER. Week one hundred four taught that retries can make an outage worse. The guide adds one more thing. If ten thousand phones all try again exactly one second later, the load was not removed; it was only moved one second. Each retry should wait a little longer than the last, and a little differently from its neighbor, so they do not land together. The guide calls that difference jitter.`,
  `PROVE THE RESCUE BEFORE THE DAY. Every automatic recovery rests on one quiet assumption: that the recovery itself works. Hear David before the giant. {{kjv:1 Samuel 17:39}} The king's armor was the best in the land, and David put it off, because he had not proved it. What he took was what Yahweh had already proved in his hands. {{kjv:1 Samuel 17:37}} The guide says the same of backups, failovers and rollbacks: the first time you run a disaster plan should not be during the disaster. Practice the rare things - restoring a backup, switching to the spare, turning off a broken part. And write the steps down so that anyone can run them, not only the one person who remembers. {{kjv:Habakkuk 2:2}} A runbook is that table: what you will see, what it means, what to do, who to call, and how to know it worked.`,
  `NOT EVERY GUARD ON EVERY PART. The guide ends with a warning against doing too much. Every safeguard costs money and time and adds new ways to break. A payment path may need every guard there is; a page only the builders read can go down for an hour. {{kjv:Luke 14:28}} Count the cost, and guard each part as much as its people need, not more.`,
  `OUR OWN HOUSE, AND OUR WORKERS. Darrell asked whether this guide should shape the workers that run our loops. The guide names no new model; it is about how any worker is run, whether a person, a script or an A.I. So we held our own loops up to its four promises. Measure what users feel: yes, the outside witness checks the live app from outside, and now asks whether it can be used, not only whether it loads. Keep the blast radius small: yes, every loop on our home server has a time limit, a daily cap and a lock so two copies never stack. Degrade instead of collapse: in part, the reading voice falls back to the device's own voice when the home server's voice is dark, and rests the dark road for a time sized to the cause. Make recovery routine: yes for the data, the database backup is restored into a scratch copy every week to prove it can be. And two places it does not yet apply. The home health check watches the services and warns, but it never rests a struggling one; it can only report. And the app still has no written goal for how often it must work, as week one hundred seven found. Neither is changed in a lesson. Each is its own decision, and we will look again.`,
  `THE BRIGHT LINE. We build for failure because everything we build fails, and every keeper we make sleeps. One Keeper does not. {{kjv:Psalms 121:3}} {{kjv:Psalms 121:4}} Reliability engineering is good stewardship of what is in our hands. It is never a substitute for trusting the One who keeps us when every light is red, and it never lets us say peace where there is no peace.`,
  `CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} Systems go down. He does not. {{kjv:Hebrews 13:8}}`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.

THE WORD FIRST. This lesson is about telling the truth when something is broken. Long ago, some leaders in Jerusalem saw that the people were hurt. But they did not really help. They just said, all is well. Listen to what Yahweh said about them. {{kjv:Jeremiah 6:14}} Peace, peace. But there was no peace. Yahweh said it two times. Here is the second time. {{kjv:Jeremiah 8:11}} When the Bible says a thing twice, it wants us to listen. Here is another verse. A shepherd must know how his sheep are doing. {{kjv:Proverbs 27:23}} Not how the barn looks. How the sheep feel.

WE LEARNED SOME OF THIS BEFORE. We learned about testing for storms in week eighty-five. We learned about a switch that stops trouble in week one hundred four. We learned about goals for how well things work in week one hundred seven. Today we learn new things.

THE GREEN LIGHT. Darrell sent us a letter about computers. It asks four questions. Can you get to it? Does it give the right answer? Can it keep going when something breaks? Is your saved work still there? A computer can say all is well and still give the wrong answer. That is like the leaders in Jerusalem! Our own family app did this once. Its check said the page was fine. The page did load. But nobody could get in for almost a whole day. Now our check asks, can a person really use it? Jesus told us to keep our treasure where it will last. {{kjv:Matthew 6:20}}

HOW DO THE SHEEP FEEL. Some helpers only check if the computer is hot. But you do not care if the computer is hot. You care if your game opens. You care if your message goes. So we should check what people feel, like a good shepherd.

TOO MUCH AT ONCE. Sometimes too many people ask a computer for help at once. Then everyone waits. Then people ask again, and it gets worse. So a good computer picks the most important job and does that first. The other jobs wait. Jesus said this to a busy woman named Martha. {{kjv:Luke 10:40}} {{kjv:Luke 10:41}} {{kjv:Luke 10:42}} One thing is needful. Know your one thing before the busy day comes.

TIME TO REST. Sometimes a computer program gets tired and slow. One kind of check makes it start over. Another kind lets it rest, with no new work, until it is ready. Starting over too fast can make things worse. Jesus let His tired helpers rest. {{kjv:Mark 6:31}} He did not send them away. He let them eat and rest, and then they went back to work.

DO NOT ALL ASK AT ONCE. If everyone knocks on a door at the same time, it is too loud. It is better if each person waits a little bit, and a little bit differently. Computers do that too.

PRACTICE FIRST. David was going to fight a giant. The king gave him his armor. But David took it off. Listen. {{kjv:1 Samuel 17:39}} He had not tried it out. David trusted what Yahweh had already done for him. {{kjv:1 Samuel 17:37}} So practice your plan before the hard day. Like a fire drill! And write the plan down clearly, so anyone can do it. {{kjv:Habakkuk 2:2}}

NOT TOO MUCH. Some things need lots of guards. Some things do not. Think about what it costs. {{kjv:Luke 14:28}}

YOUR TURN. This is not only about computers. It is about you too. When you say I am fine, tell the truth. When your day is too busy, do your one most important thing first. When you are tired, it is okay to rest. And practice your plans before the hard day comes.

OUR HOUSE. Darrell asked if this letter should change the helpers that run our app. Here is what we found. Our app has a helper that checks it from outside. Our helpers have time limits, so they cannot run forever. Our reading voice has a backup voice. We practice getting our saved data back every week. But two things are not done yet. Our home computer can only warn us, not let a tired program rest. And our app has no written goal for how often it must work. We did not change anything today.

THE MOST IMPORTANT PART. Everything we build gets tired or breaks. But Yahweh never sleeps. Listen. {{kjv:Psalms 121:3}} {{kjv:Psalms 121:4}} He keeps us all the time.

JESUS. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} He holds all things together. {{kjv:Colossians 1:17}} Computers stop. Jesus never changes. {{kjv:Hebrews 13:8}}

${FACTS.child}

${TALK.child}`;

const YOUTH = `${TITLE}.

THE WORD FIRST. This week is about reports that sound good but are not true, and about what to do when things break. Start in Jerusalem. The people were hurt, and the leaders who should have helped only patched the surface and said everything was fine. Yahweh said this about them. {{kjv:Jeremiah 6:14}} Later He said it again, almost word for word. {{kjv:Jeremiah 8:11}} That is how the Bible teaches: when Yahweh repeats something, He means it. Then Proverbs gives the opposite picture, a shepherd who really checks. {{kjv:Proverbs 27:23}} He watches the flock itself, not the barn. Keep both pictures in mind.

WHAT WE ALREADY COVERED. In week twenty-five we learned about trying a change on a few people first. Week forty-seven covered the alarm nobody answers. Week eighty-five covered testing for the storm. Week one hundred four covered the circuit breaker. Week one hundred seven covered goals and the error budget. We will not repeat those.

FOUR QUESTIONS. Darrell forwarded a newsletter about how to keep computer systems working. It says to ask four different questions. Can people reach it? Is the answer right? Can it handle a problem and keep going? Does saved data survive? A system can be reachable and still wrong. It can show a green light while giving out bad information. That is saying peace when there is no peace. Our own app had this happen. Our outside check said the page loaded, and it did, but for about twenty hours nobody could sign in. Now the check also asks if a person can really use the app. Jesus taught us to keep treasure where nothing can ruin it. {{kjv:Matthew 6:20}}

MEASURE WHAT PEOPLE FEEL. It is easy to measure how busy a computer is. But people do not feel that. They feel whether the page opens and the message sends. Good measures start with the person, like the shepherd checking the flock. And alarms should go off only when someone really needs to act. Too many alarms, and people stop listening.

TOO MUCH WORK. When requests come in faster than a system can handle, the line grows and people try again, which makes it worse. One fix is to tell the sender to slow down. Another is to turn some work away early so the most important work still gets done; that is called load shedding. Another is to keep the main feature running while the extras turn off. Jesus spoke to a busy house. {{kjv:Luke 10:40}} {{kjv:Luke 10:41}} {{kjv:Luke 10:42}} He named one thing. Know your one thing before the rush, and the rest can wait.

REST OR RESTART. Sometimes a program does not crash, but gets stuck or worn out. Some checks restart it. Other checks stop sending it work until it is ready again. The builders of a big system called Kubernetes warn that restarting too quickly under heavy load can make everything fall over. Jesus handled His tired helpers this way. {{kjv:Mark 6:31}} He took them aside to eat and rest. He did not replace them. Tired means rest; stuck means restart; broken means replace.

DO NOT ALL RETRY AT ONCE. If thousands of phones all try again at the same second, the crowd just moves one second later. So each one should wait a bit longer each time, and a bit differently. That is called jitter.

TEST THE RESCUE. A backup plan only helps if it works. David knew this. {{kjv:1 Samuel 17:39}} He would not wear armor he had never tested. He trusted what Yahweh had already proven with the lion and the bear. {{kjv:1 Samuel 17:37}} Practice the rare emergencies before they happen. Then write the steps clearly so anyone can follow them. {{kjv:Habakkuk 2:2}}

DO NOT OVERDO IT. Every safety feature costs something. A payment system needs a lot of protection. A test page does not. {{kjv:Luke 14:28}}

YOUR OWN LIFE. These ideas are not only for computers. When you tell someone you are fine, is it true? When your week is too full, what is the one thing you will still do? When you are worn out, do you need rest or a fresh start? And have you ever practiced your plan for a hard day, before the hard day came?

OUR HOUSE AND OUR HELPERS. Darrell asked if this guide should change the helpers that run our app's jobs. The guide is not about a new A.I.; it is about how any helper should work. So we checked. Our app is checked from outside, including whether you can really sign in. Every job on our home server has a time limit, a daily limit and a lock. Our reading voice switches to the phone's own voice if the home voice is down. Our saved data gets a practice restore every week. Two things are not there yet. Our home health check can warn, but cannot let a tired program rest. And we have no written goal for how often the app must work. We did not change those in this lesson.

THE BRIGHT LINE. Everything we build will break sometimes. Yahweh never does. {{kjv:Psalms 121:3}} {{kjv:Psalms 121:4}} Planning for failure is wise. Trusting Him is better.

JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}} and the Eternal Son. {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} He holds all things together. {{kjv:Colossians 1:17}} Systems fail. He does not change. {{kjv:Hebrews 13:8}}

${FACTS.youth}

${TALK.youth}`;

const TEEN = `${TITLE}.

THE WORD FIRST. Before any of our own tools, look at the oldest bug report in the Book. Jerusalem's leaders saw real damage and shipped a surface fix with a status message of all clear. {{kjv:Jeremiah 6:14}} Yahweh repeats the charge almost exactly. {{kjv:Jeremiah 8:11}} Scripture interprets Scripture, and repetition marks weight. Then the opposite posture: a keeper who checks the real condition of what he keeps. {{kjv:Proverbs 27:23}} The flock, not the barn. Hold onto both.

ALREADY COVERED. Week twenty-five: canary releases. Week forty-seven: alert fatigue and the blameless review. Week eighty-five: chaos engineering and blast radius. Week one hundred four: circuit breakers and retry storms. Week one hundred seven: SLI, SLO, SLA and error budgets. Not re-taught here.

FOUR QUESTIONS. Darrell forwarded a long newsletter guide to reliability engineering. Its key split: availability asks if you can reach it, reliability asks if the answer is right, resilience asks if it absorbs failure, durability asks if written data survives. They move independently. The classic failure is an API returning 200 OK with wrong data: available, not reliable, a green light that lies. We lived it. Our outside-in site probe checked that the page loaded; it did, for about twenty hours, while nobody could sign in because the backend was refusing everyone. The probe now checks usable, not just up. And durability already has a Word: {{kjv:Matthew 6:20}}

MEASURE FROM THE USER BACK. CPU at 90% is an infrastructure fact. A failed checkout is a user fact. Start from what users feel and trace it back into the stack. Alerts too: weak is CPU over 80% for two minutes; better is 5% of checkouts failing for five minutes; best is checkout burning its error budget fast enough to threaten the target. Page a human only when a human must act now.

UNDER LOAD. Past capacity, queues grow, latency climbs, clients time out and retry, and retries add load. Backpressure pushes the pressure upstream with bounded queues and concurrency limits. Load shedding rejects excess early, failing fast instead of queueing forever, and protects priority traffic. Graceful degradation keeps the core working: cached data, read-only mode, features off. Here is a house under load. {{kjv:Luke 10:40}} {{kjv:Luke 10:41}} {{kjv:Luke 10:42}} Jesus does not shame the serving; He names the one thing. Decide your critical path before the spike, then let the rest queue or drop.

READINESS VERSUS LIVENESS. Processes fail without crashing: a deadlock, an exhausted pool, a stuck thread. Kubernetes' own docs separate three probes. Startup gives a slow app time. Liveness restarts a container that cannot make progress. Readiness pulls it from traffic until it recovers. The docs warn that a wrong liveness probe can cascade, restarting containers under high load and pushing more work onto the survivors. Look at how Jesus handled an overloaded team. {{kjv:Mark 6:31}} Pulled from rotation, fed, rested, returned. Not replaced. Tired gets readiness; stuck gets a restart; a bad machine gets replaced.

JITTER. If ten thousand clients all retry one second later, the spike just moves. Backoff that grows each time, plus a random offset per client, spreads the retries out.

PROVE THE RECOVERY. Automation assumes the recovery path works. David refused untested gear. {{kjv:1 Samuel 17:39}} He trusted what Yahweh had already proven. {{kjv:1 Samuel 17:37}} Drill the rare procedures: restore a backup, fail over, roll back, rotate a leaked key. Write runbooks plainly enough for anyone on call. {{kjv:Habakkuk 2:2}} Signal, impact, diagnosis, mitigation, escalation, verification.

PROPORTION. Every mechanism adds cost and new failure modes. A payment API earns heavy redundancy; an internal dashboard can go down. {{kjv:Luke 14:28}}

WHY THIS IS ABOUT YOU. You run systems too. Your phone. Your team. Your week. Some days are too full. Some days you are tired, not broken. Some plans you have never tried. So ask the four questions of your own life. Can people reach you? Is what you tell them true? Can you take a hit and keep going? Is what matters kept safe? Then pick your one thing. Rest when you need rest. And practice the hard plan before the hard day.

OUR STACK AND OUR WORKERS. Darrell asked whether this should shape the workers that run our loops. The guide names no model; it is about operating any worker. So we audited. Measure what users feel: the outside-in probe checks up, intact, fresh and usable. Small blast radius: every NAS loop runs under a timeout, a daily cap and a single-flight lock. Degrade, not collapse: read-aloud falls back to the device's voice and backs off the dark road by cause. Routine recovery: a weekly restore drill into a scratch database. Gaps: the NAS health check only alerts, with no readiness-style rest; and no SLO is written. Neither is changed in a lesson PR.

THE BRIGHT LINE. Every keeper we deploy has downtime. {{kjv:Psalms 121:3}} {{kjv:Psalms 121:4}} One Keeper has none. Engineering for failure is stewardship, never a replacement for trust, and never a license to report all clear when it is not.

JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} Uptime ends. He does not. {{kjv:Hebrews 13:8}}

${FACTS.teen}

${TALK.teen}`;

const SENIOR = `${TITLE}.

THE WORD FIRST. Before anything is said about the machinery of our day, consider the charge Yahweh brought against the watchmen of Jerusalem. The people were wounded in earnest, and those appointed to care for them applied a slight remedy and announced that all was well. {{kjv:Jeremiah 6:14}} The charge is repeated, nearly word for word, two chapters later, so that no reader may mistake it for an incidental remark. {{kjv:Jeremiah 8:11}} Scripture is its own interpreter, and its repetitions carry weight. Over against those watchmen stands the diligent keeper of Proverbs, whose attention is fixed upon the true condition of what has been entrusted to him. {{kjv:Proverbs 27:23}} He studies the flock itself, not the comfort of the barn. These two pictures govern the hour.

WHAT HAS ALREADY BEEN TAUGHT. This course has treated several neighboring matters in earlier weeks, and they are named here rather than repeated: week twenty-five, releasing a change to a few before the many; week forty-seven, the alarm that no one answers and the review that seeks causes rather than culprits; week eighty-five, testing against the storm and keeping a single failure small; week one hundred four, the circuit breaker and the retry that deepens an outage; and week one hundred seven, the measure, the target, the promise and the error budget.

THE OCCASION, AND FOUR QUESTIONS. Darrell forwarded a lengthy newsletter guide to reliability engineering, with the single word Lesson and a question about our own workers. Its most useful distinction is fourfold. One may ask whether a system can be reached, whether it gives the correct answer, whether it can absorb a failure and continue, and whether what has been saved survives. These are independent properties. The gravest case is a service that acknowledges every request as successful while returning incorrect information: it is reachable, it is not reliable, and its signal of health is the very peace that is no peace. Our own household has lived through this. The outside witness that tests our application confirmed that the page loaded, and the page did load, for some twenty hours during which no member of the family could sign in. The witness has since been taught to ask whether the application can be used, not merely whether it answers. On the survival of what is stored, the Lord Himself drew the distinction long ago. {{kjv:Matthew 6:20}}

MEASURING WHAT THE PEOPLE FEEL. The guide observes that teams tend to measure what is convenient, such as how hard a processor is working, rather than what their users experience. A user is indifferent to the processor; he cares whether the page opens and the payment is completed. Sound measurement begins with the person and works backward into the machinery, as the shepherd of Proverbs begins with the flock. The same counsel governs alarms. A person should be summoned only when a person must act at once; an alarm that sounds for every trifle soon trains its hearers to ignore it.

UNDER HEAVY LOAD, THE ONE THING. Every system has a limit. When requests arrive faster than they can be served, the queue lengthens, every caller waits longer, callers abandon the attempt and try again, and their retries lengthen the queue still further. The guide prescribes three remedies: backpressure, which asks the sender to slow; load shedding, which declines some work early so that the most important work is still accomplished; and graceful degradation, which keeps the essential service running while lesser features are withdrawn. Consider how the Lord answered a household under such strain. {{kjv:Luke 10:40}} {{kjv:Luke 10:41}} {{kjv:Luke 10:42}} He did not condemn the serving; He identified the one thing needful. A household, or a service, that settles its one thing before the rush can let many lesser things wait without losing what must not be taken away.

TO REST OR TO RESTART. A program may fail without stopping, stuck or exhausted. The Kubernetes project's own documentation distinguishes three checks: a startup check that allows a slow program time to begin, a liveness check that restarts a program unable to make progress, and a readiness check that withholds new work until a struggling program recovers. That documentation cautions plainly that a carelessly built liveness check can cause cascading failures, restarting programs under the heaviest load and shifting their burden onto those that remain. Observe the Lord's care for His own weary laborers. {{kjv:Mark 6:31}} He did not dismiss them. He drew them apart, let them eat and rest, and returned them to the work. The response is matched to the condition: the weary are rested, the stuck are restarted, and only the truly broken are replaced.

RETRIES SPREAD APART. Week one hundred four taught that retries can worsen an outage. The guide adds that if ten thousand callers all retry precisely one second later, the load has merely been postponed. Each retry should wait progressively longer, and each caller by a slightly different interval, which the guide calls jitter, so that the returns do not arrive together.

PROVING THE RESCUE BEFOREHAND. Every automatic recovery rests upon an assumption that the recovery itself will work. David declined the finest armor in the kingdom for exactly this reason. {{kjv:1 Samuel 17:39}} He relied instead upon what Yahweh had already proven in his hands against the lion and the bear. {{kjv:1 Samuel 17:37}} The guide counsels that the rarely used procedures, restoring a backup, failing over, rolling back, be practiced in calm weather, for the first performance of a disaster plan should not take place during the disaster. It counsels also that the steps be written plainly enough that anyone called upon may carry them out. {{kjv:Habakkuk 2:2}}

PROPORTION. The guide closes with a caution against excess. Every safeguard adds expense, effort and new ways to fail; a payment system may warrant every protection, while an internal page may be allowed an occasional outage. {{kjv:Luke 14:28}} Each part should be guarded according to the need of those who depend upon it.

OUR OWN HOUSE AND OUR WORKERS. Darrell asked whether this guide should shape the workers that run our loops. The guide recommends no new model; it concerns the conduct of any worker, whether a person, a script or an artificial intelligence. We therefore examined our own. Measuring what users feel: the outside witness tests the live application, including whether it can be used. Keeping failure small: every loop on the home server runs under a time limit, a daily cap and a lock that forbids two copies at once. Degrading rather than collapsing: the reading voice falls back to the device's own voice when the home server's voice is unavailable, and rests the failed road for a period suited to the cause. Making recovery routine: the database backup is restored into a scratch copy each week to prove that it can be. Two principles are not yet applied. The home health check observes and warns, but has no means of resting a struggling service; and no written objective states how reliably the application must serve. Neither is altered by this lesson; each requires its own decision.

THE BRIGHT LINE. We design for failure because all that we build fails, and every keeper we construct must sometimes sleep. {{kjv:Psalms 121:3}} {{kjv:Psalms 121:4}} There is one Keeper who does not. Reliability engineering is a faithful stewardship of what is in our hands; it is never a substitute for trust in Him, and it never permits us to report peace where there is none.

THE CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} Systems fail in their season; He remains. {{kjv:Hebrews 13:8}}

${FACTS.senior}

${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a coding newsletter's guide to reliability engineering with one word, Lesson, and a question: should it also shape the workers that run our loops?
THE WORD FIRST. {{kjv:Jeremiah 6:14}} Read through Jeremiah 8:11, it opens the hour: a report of peace over a real wound is the oldest failure. And the keeper who watches the flock itself: {{kjv:Proverbs 27:23}}
THE TEACHING. Ask four questions, not one: reached, right, able to absorb a hit, and kept safe. Measure what the people feel. Under load, know the one thing and let the rest wait (Luke 10:42). Rest the tired, restart the stuck (Mark 6:31). Prove the rescue before the day (1 Samuel 17:39) and write it plain (Habakkuk 2:2).
THE BRIGHT LINE. Every keeper we build sleeps; one Keeper does not (Psalms 121:4).
THE TIERS. ESTABLISHED from the Kubernetes project's own page: what each health check does, and its caution about restarting under load. OUR ARITHMETIC: the newsletter's downtime figures hold. REPORTED: jitter and load shedding, as the newsletter teaches them. MEASURED in our files: the outside witness, the loop limits, the weekly restore drill, the backup voice. STILL OPEN: no written service level objective, and no resting of a tired service at home. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 122, because a house that runs its own workers must decide how they fail.
CLOSE. {{kjv:Hebrews 13:8}} Jesus, the Lamb of Yahweh and the Eternal Son, does not go down.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 122 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One place you said fine when it was not. The one thing you will keep when the day is too full. One plan you will practice before you need it. {{kjv:Jeremiah 6:14}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Jeremiah 6:14}} {{kjv:Proverbs 27:23}} {{kjv:Luke 10:42}} {{kjv:Mark 6:31}} {{kjv:1 Samuel 17:39}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own house.
First, read Jeremiah 6:13-15 and then Jeremiah 8:10-12. Write one sentence on what the watchmen said, and what was really true.
Second, read Luke 10:38-42 and Mark 6:30-32. Write down what Jesus named as the one thing, and what He did with tired workers.
Third, read 1 Samuel 17:34-40. Write one sentence on why David put the armor off.
And one reading on how this course weighs things. What each health check does is established from its makers' own page. The downtime figures are our own arithmetic. The advice on jitter and shedding load is the newsletter's. What our own house does was read from its own files.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the honest light. Choose one place in your home or work where a sign says fine, and decide how you will check what the people feel instead.
Two: the one thing. Write down the one thing your household keeps when the day is too full.
Three: the drill. Choose one rare emergency, a lost phone, a power cut, a lost password, and write the steps plain enough for anyone in your house.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Check the one place you chose by asking the people it serves, not the sign.
On your fullest day, do the one thing first, and let the rest wait without guilt.
Run your drill once, in calm weather, and fix the step that did not work.
At the end of the week, answer three questions to the person who is asking. What did the sign say, and what was true? What did you keep? What did the drill teach you?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lesson, over a reliability engineering guide, answered from the Word, and his question about our workers answered from our own files.`,
    `The hour opens at Jeremiah 6:14, read through Jeremiah 8:11, before any word about machines.`,
    `Proverbs 27:23 as the rule for measuring: what the people feel, not what the machine feels.`,
    `Four questions told apart: reached, right, able to absorb a failure, and kept safe (Matthew 6:20).`,
    `The green light that is wrong, and our own twenty-hour lockout while the page kept loading.`,
    `Luke 10:40-42 for backpressure, load shedding and graceful degradation: know the one thing before the rush.`,
    `Mark 6:31 for readiness against liveness: the tired rest, the stuck restart, the broken are replaced.`,
    `The Kubernetes project's own caution that careless restarts cascade under load.`,
    `Jitter in plain words: retries that do not arrive together.`,
    `1 Samuel 17:39 and 17:37: prove the rescue before the day; Habakkuk 2:2 for the runbook written plain.`,
    `Luke 14:28 for proportion: not every guard on every part.`,
    `Weeks 25, 47, 85, 104 and 107 named and not re-taught.`,
    `Our own loops held up to the guide: what already applies, and two places that do not yet, with nothing changed in a lesson.`,
    `Psalms 121:3-4 as the bright line: every keeper we build sleeps, and He does not.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, the same yesterday, today and for ever (Hebrews 13:8).`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Mark 6:31',
      title: 'The relief cook',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A church fed three hundred people every Thanksgiving out of one kitchen. One year the line backed up to the parking lot, and the youngest cook at the stove started dropping things. The head deacon wanted to send him home and call someone new. The grandmother who ran the kitchen said no. She sat him on a stool by the back door with a plate and a glass of water, moved two volunteers to his burner, and told the line that the pies would come out last this year. Twenty minutes later he was back at the stove, steady. The pies came out last, and nobody missed them. When the deacon asked her afterward why she had not just replaced him, she said the boy was not broken, he was tired, and you do not throw away a good pot because it got hot.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: '1 Samuel 17:39',
      title: 'The generator in the shed',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A small clinic bought a backup generator after a storm knocked out its power for a day. It sat in the shed, and the sign on the wall said the clinic was protected. Two winters later the power failed during an evening of patients. The generator started, ran for four minutes, and stopped: the fuel had gone stale and no one had ever run it under a real load. They finished the evening by flashlight. The next spring the clinic's new manager put a line on the calendar for the first Saturday of every month: start the generator, run the clinic's lights on it for one hour, and write down what happened on a card taped to the door, with the steps for anyone who had to do it alone. The sign on the wall came down. She said the card on the door was the only sign she trusted, because someone had proved it that month.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What did the watchmen say in Jeremiah 6:14?',
        options: ['Flee to the mountains', 'Peace, peace; when there is no peace', 'Rebuild the wall'],
        answer: 1,
        explain:
          'They healed the hurt slightly and called it peace. Yahweh said it again in Jeremiah 8:11, word for word. A good report over a real wound is the oldest failure.',
      },
      {
        q: 'What does Proverbs 27:23 tell a keeper to watch?',
        options: ['The state of thy flocks', 'The price of wool', 'The neighbor’s fields'],
        answer: 0,
        explain: 'The flock itself, not the barn. In a system, that means measuring what the people feel, not only how hard the machine is working.',
      },
      {
        q: 'Which of these is a service that is reachable but not reliable?',
        options: ['A page that will not load', 'A service that says success while handing back the wrong data', 'A service that is down for maintenance'],
        answer: 1,
        explain: 'It answers, so it is reachable. It is wrong, so it is not reliable. Its green light says peace where there is no peace.',
      },
      {
        q: 'What happened to our own app for about twenty hours?',
        options: ['The page would not load at all', 'The page loaded, but no one could sign in, and the check stayed green', 'Nothing; it never happened'],
        answer: 1,
        explain: 'The outside check only asked whether the page loaded. It now also asks whether the app can actually be used.',
      },
      {
        q: 'What is load shedding?',
        options: ['Saying no early to some work so the most important work still gets done', 'Adding more servers forever', 'Turning everything off'],
        answer: 0,
        explain: 'Like Luke 10:42, know the one thing ahead of the rush, and let the rest wait or fall away.',
      },
      {
        q: 'What did Jesus do with His tired workers in Mark 6:31?',
        options: ['Sent them home for good', 'Took them apart to eat and rest, then back to the work', 'Gave them more work'],
        answer: 1,
        explain: 'That is a readiness check, not a restart: stop sending new work, let them recover, send work again.',
      },
      {
        q: 'What does the Kubernetes project itself warn about liveness checks?',
        options: ['They are never needed', 'A careless one can cause cascading failures, restarting programs under high load', 'They make every system faster'],
        answer: 1,
        explain: 'Restarting everything at once under load makes the outage bigger. Match the response to the failure.',
      },
      {
        q: 'Why does a retry need jitter?',
        options: [
          'So all the retries arrive at the same moment',
          'So retries wait a little differently and do not land together',
          'So the program never retries',
        ],
        answer: 1,
        explain: 'If ten thousand phones all retry one second later, the load has only moved one second. Spread them out.',
      },
      {
        q: 'Why did David put off Saul’s armor (1 Samuel 17:39)?',
        options: ['It was too old', 'He had not proved it', 'Saul asked for it back'],
        answer: 1,
        explain: 'He would not trust an untested rescue. He trusted what Yahweh had already proved (1 Samuel 17:37). Practice the recovery before the day.',
      },
      {
        q: 'What is the bright line of this week?',
        options: [
          'A reliable enough system never needs prayer',
          'Every keeper we build sleeps; Yahweh neither slumbers nor sleeps',
          'Every part needs every guard',
        ],
        answer: 1,
        explain:
          'Psalms 121:3-4. We engineer for failure as good stewards, never as a substitute for trusting Him, and never to report peace where there is none. Jesus does not change (Hebrews 13:8).',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Jeremiah 6:14 and Jeremiah 8:11 aloud before you say one word about any computer. Then ask the room: when have you seen a sign that said all is well when it was not?
MINUTES 0 TO 10 - THE FALSE PEACE AND THE FLOCK. Jeremiah 6:14 and 8:11. Proverbs 27:23: watch the flock, not the barn. Name weeks 25, 47, 85, 104 and 107 and do not re-teach them.
MINUTES 10 TO 22 - FOUR QUESTIONS AND THE GREEN LIGHT. Reached, right, absorbs a hit, survives (Matthew 6:20). Tell our own twenty-hour lockout while the page loaded. Measure what users feel; wake a person only when a person must act.
MINUTES 22 TO 34 - UNDER LOAD. Luke 10:40-42. Backpressure, load shedding, graceful degradation. Ask the room: what is your household's one thing?
MINUTES 34 TO 44 - REST OR RESTART. Mark 6:31. Startup, liveness and readiness checks, and the makers' own caution about restarts under load. Jitter in one minute.
MINUTES 44 TO 54 - PROVE THE RESCUE. 1 Samuel 17:39 and 17:37. Practice the rare procedures. Habakkuk 2:2: write the runbook plain. Luke 14:28 for proportion.
MINUTES 54 TO 60 - OUR WORKERS AND THE BRIGHT LINE. What already applies in our own loops and the two places that do not yet. Psalms 121:3-4. Close with John 1:29, John 3:16, Hebrews 1:8, Colossians 1:17 and Hebrews 13:8.
WHAT NOT TO DO. Do not teach the jitter and shedding advice as checked at its first source; it is the newsletter's. Do not promise that any change to our workers was made; none was. Do not re-teach the circuit breaker or the error budget. Do not shame Martha; Jesus did not. Do not put a link on the board.`,
    talkingPoints: [
      `Saying, Peace, peace; when there is no peace (Jeremiah 6:14).`,
      `The same charge repeated (Jeremiah 8:11).`,
      `Be thou diligent to know the state of thy flocks (Proverbs 27:23).`,
      `Where neither moth nor rust doth corrupt (Matthew 6:20).`,
      `Martha was cumbered about much serving (Luke 10:40).`,
      `One thing is needful (Luke 10:42).`,
      `Come ye yourselves apart, and rest a while (Mark 6:31).`,
      `I cannot go with these; for I have not proved them (1 Samuel 17:39).`,
      `What Yahweh had already proved, the lion and the bear (1 Samuel 17:37).`,
      `Write the vision, and make it plain upon tables (Habakkuk 2:2).`,
      `Sitteth not down first, and counteth the cost (Luke 14:28).`,
      `He that keepeth Israel shall neither slumber nor sleep (Psalms 121:4).`,
      `The same yesterday, and to day, and for ever (Hebrews 13:8).`,
    ],
    discussionPrompts: [
      `Where in your life does a sign say fine when the people would say otherwise?`,
      `What do you measure because it is easy, instead of what matters?`,
      `When your day is too full, what is the one thing?`,
      `When you are tired, do you need a rest or a restart?`,
      `What emergency plan have you never practiced?`,
      `Who could follow your plan if you were not there?`,
    ],
  },
  prayer: `Yahweh, You are the Keeper who neither slumbers nor sleeps. Keep us from saying peace where there is no peace, in our homes, in our work and in what we build. Teach us to know the true state of those You have given us to keep, to hold fast the one thing needful when the day is too full, to rest when we are weary, and to prove our plans before the hard day comes. Thank You for Jesus, the Lamb of Yahweh, who does not change. In Jesus’ Name, Amen.`,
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
console.log(`sov122: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov122: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov122: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov122: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov122: refusing to write a lesson that fails the four-band ladder');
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
    `// sov${WEEK} - ${TITLE} (DR-1864).`,
    '// GENERATED by scripts/sov122-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.',
    '// Gmail thread 1a255da78a18ad6c, a reliability engineering newsletter; primary sources read 2026-12-14.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov122: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov122: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
