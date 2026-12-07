// =============================================================================
// dev9-fill - build Development lesson 9 and splice it into the course
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (DR-0076 / DR-1468). Every quoted verse on this
// page is FILLED FROM app/public/bible/kjv at build time, through
// scripts/lib/kjv.mjs. The prose holds only a token, {{kjv:Proverbs 25:2}}, and
// this script replaces it with the corpus text followed by the reference. No
// verse was typed from memory. anchor.ref is DERIVED from the tokens that occur
// in the reader places (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded a ByteByteGo newsletter of
// 2026-11-12, Top Types of Hidden Coupling and How to Deal With Them, with a
// note above it asking for lessons, and asking us to review and research it: do
// we do these things or something else, and should we be using these methods if
// not. Gmail thread `1a1d0a582dd42e83`. Built 2026-12-01. Only the article's
// preview arrived (the body is behind the newsletter's paywall), so the six
// kinds are taken from its table of contents and their definitions from public
// engineering sources, tiered in the review note
// docs/99-session-notes/2026-12-01-research-review-hidden-coupling.md.
//
// PLACEMENT (decided at intake): the Development course, after dev8, because
// that course teaches from this build's own artifacts by path, and this review
// measured this build. scripts/new-lesson.mjs scaffolds Living Lessons only, so
// this module is spliced in the course file's own array, in the sov*-fill
// pattern, and the DR says so.
//
// ONE TEACHING, ONE LESSON (DR-0610). lesson-already-built.mjs --thread found
// nothing; no lesson teaches hidden coupling. Sovereign A.I. week seventy
// (every one over against his house) teaches coupled TEAMS and the one trumpet;
// it is named here and not re-taught.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');
const CATALOG = join(ROOT, 'app', 'src', 'lib', 'development-class.js');

const NUMBER = 9;
const ID = 'dev9-search-out-a-matter-the-hidden-couplings-no-diagram-shows';
const TITLE = 'Search Out a Matter — The Hidden Couplings No Diagram Shows';

function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`dev9: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`dev9: reference does not resolve in the corpus -> "${r}"`);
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

const REVIEW = 're-review: 2026-12-15';

// -----------------------------------------------------------------------------
// The adult lesson
// -----------------------------------------------------------------------------
const LESSON = `SEARCH OUT A MATTER - THE HIDDEN COUPLINGS NO DIAGRAM SHOWS. A diagram of a system shows boxes and arrows. It is honest about what it draws and silent about everything else, and most of what breaks a working system lives in that silence.

THE WORD FIRST. {{kjv:Proverbs 25:2}} Hiding is His glory; searching out is the honor given to the one who runs a house. The couplings in your system are hidden, not absent, and finding them is your job, not your bad luck. The Word sets the limit beside the duty: {{kjv:Deuteronomy 29:29}} What He has let us see in our own work is ours to act on. And it warns what happens to whatever we will not search: {{kjv:Luke 8:17}} A hidden coupling is always revealed. The only question is whether a search finds it on a quiet afternoon, or an outage finds it at night.

WHAT A COUPLING IS. Any reason one part of a system must WAIT for, CHANGE with, SHIP with, or FAIL with another. The newsletter Darrell forwarded named six kinds that diagrams miss. Only its preview reached us, so the names are the article's and the definitions come from public engineering writing cited in the review note. Each one is then MEASURED in this house, by path.

ONE - TEMPORAL COUPLING: ONE PART MUST WAIT FOR ANOTHER, RIGHT NOW. If a request finishes only when a second service answers at that moment, the two are tied in time, and the chance both are up is lower than either alone. {{kjv:Ecclesiastes 3:1}} A system that demands every part's time at once has made one season out of many. IN THIS HOUSE: twenty-three route files in app/functions come from one factory, app/functions/_lib/funnel-proxy.js, and each reaches the home server through one tunnel while the visitor waits. Guarded: an unreachable server gets an honest error naming the route. Not guarded: the call carries no time limit of its own, so a server that is slow rather than gone holds the visitor until the platform gives up.

TWO - SEMANTIC COUPLING: TWO PARTS MUST MEAN THE SAME THING BY THE SAME WORD. {{kjv:Amos 3:3}} Agreement is the joint; change what one side means and the other walks on alone. IN THIS HOUSE: the feedback table is read and written by app/src/lib/feedback-sync.js, app/src/lib/member-inspect-sync.js and app/src/lib/feedback-loop.js. Our isolation tests guard WHO may see a row; nothing guards what a column MEANS across those three. And the route app/functions/n8n/[[path]].js is named for a workflow tool the house is retiring for plain Python services, a name coupled to the past; renaming it is already tracked.

THREE - DEPLOYMENT COUPLING: ONE CHANGE CANNOT SHIP WITHOUT ANOTHER. IN THIS HOUSE THIS ONE IS CHOSEN. Every merge reaches the live site through one deploy job in .github/workflows/deploy-cloudflare-pages.yml, held by one lock that never cancels a deploy midway. Every merge waits its turn, because a site half-deployed is worse than one deployed late. {{kjv:Ephesians 4:16}} A coupling you chose, and wrote down why, is a joint. One nobody chose is a crack.

FOUR - SHARED SCHEMAS AND LIBRARIES: ONE FILE SERVES MANY MASTERS. Engineering writers broadly agree that sharing small utilities is safe and sharing business rules forces services to move in lockstep. {{kjv:Matthew 6:24}} IN THIS HOUSE: docs/decisions/INDEX.md and app/src/lib/ai-usage-ledger.json are touched by nearly every pull request; of the 132 merges from November 24 to December 1, 63 changed the index. That once made every open pull request conflict with every other. Now each new row is PLACED at a spot computed from its own number, a workflow keeps open pull requests current, and a script resolves the two ledgers. The fix was to make sharing safe, not to stop sharing. Likewise app/src/lib/church-classes.js is imported by forty-nine course files, and each course's tests guard it.

FIVE - OBSERVABILITY COUPLING: THE WATCHER SHARES A FATE WITH THE WATCHED. {{kjv:Luke 6:39}} A witness in the same ditch cannot tell you where the ditch is. IN THIS HOUSE: .github/workflows/site-health.yml probes the live site every ten minutes from GitHub's runners, outside the site. But GitHub also runs our merges and deploys; if it stops, the deploy stops and the witness goes blind in the same hour. Nothing independent of GitHub watches yet.

SIX - SHARED INCIDENTS: ONE FAILURE BECOMES EVERYONE'S. Google's reliability engineers write that overload of a shared resource is the most common cause of cascading failure. {{kjv:1 Corinthians 12:26}} IN THIS HOUSE: those twenty-three routes, and the services in the thirty-six home-server directories under infra/ (each named nas-), lean on one home server; when it sleeps they fail together. Guarded: the honest error and the rolling incident record the witness writes. Not guarded: no map yet lists which routes share which fate.

HOW TO DEAL WITH THEM - FOUR MOVES, NONE A REWRITE. SEARCH each kind, by path. NAME each coupling in writing, one row per kind. CHOOSE OR CUT: a coupling you keep gets a written reason; one you cannot defend gets a dated follow-up, built in its own change. WATCH FROM OUTSIDE, where the failure cannot reach. {{kjv:Proverbs 27:23}}

WHAT THIS HOUSE ADOPTS. We keep what we already do for deployment and for shared files. We adopt three methods we do not yet use: a time limit on every call to the home server, a written map of which routes share which fate, and a second witness that does not live on GitHub. Each is dated in the review note and built in its own pull request, not in this lesson. Teams couple too; Sovereign A.I. week seventy teaches that wall and its one trumpet, and this lesson does not repeat it.

THE BRIGHT LINE. Every coupling we build can fail; one cannot. {{kjv:Colossians 1:17}} All things hold together in Jesus, the Eternal Son - {{kjv:Hebrews 1:8}} - and the Lamb of Yahweh: {{kjv:John 1:29}} We search out our matters because He gave us that honor, not because our systems can hold themselves. {{kjv:Psalms 127:1}}`;

// -----------------------------------------------------------------------------
// The tiers, in every reader place
// -----------------------------------------------------------------------------
const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED by the newsletter's preview only: the six names of hidden coupling and the article's framing that diagrams miss them; the body of the article was not read. DOCUMENTED by public engineering sources, named in the review note: temporal coupling as one service needing another's answer at once (Chris Richardson's microservices writing), semantic coupling as services sharing concepts (Michael Nygard), deployment coupling and shared libraries as lockstep release (Sam Newman and others, whose words reach us through the slides and articles that quote them), shared resources as the usual cause of cascading failure (the Google site reliability book) and of noisy neighbors (Microsoft's architecture guidance). MEASURED in this house, from its files on December 1: twenty-three route files from one proxy factory whose call has no time limit of its own; three files sharing the feedback table; one deploy lock; sixty-three of 132 merges touching the decision index; forty-nine course files importing one helper; one outside witness that runs on GitHub; thirty-six home-server service directories under infra. STILL OPEN: what the article itself recommends, and how much load the home server's shared database carries from each service; neither was measured. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. A news letter gave us the six names. We only saw the start of it. Other writers told us what the names mean. We looked at our own app files and counted. Twenty-three roads use one helper. Many of those roads lean on one home computer. One watcher runs on GitHub. We have not checked how busy the home database gets. That is still an open question. We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Reported by the newsletter: the six names. Only the preview came. The article's own advice sits behind its paywall. So every meaning here comes from writers named in our review note. Measured in our own files: twenty-three routes from one proxy helper, with no time limit of their own; three files sharing one table; one deploy lock; one watcher that runs on GitHub; and one home server many services lean on. Still open: how much each service loads the shared database. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Reported, from the preview only: the six kinds and the claim that diagrams miss them. Documented by public sources: the definitions, with Sam Newman's words known through the slides and articles that quote him. Measured in our repository: twenty-three routes built by one factory whose fetch has no timeout; three readers of the feedback table; one deploy lock; sixty-three of 132 recent merges touching the index; one GitHub-hosted witness; thirty-six home-server service directories under infra. Still open: the article's own advice, and the shared database's load per service. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The six kinds of hidden coupling are reported from the newsletter's preview alone; the body of the article was not read, and its recommendations are not claimed here. Their definitions are drawn from published engineering sources named in the review note, some of them known through the slides and articles that quote them. What the lesson says of this house is measured from its own files: twenty-three routes from one proxy factory whose call carries no time limit of its own, three modules sharing one table, one deploy lock, sixty-three of 132 recent merges touching the decision index, a single outside witness hosted by GitHub, and thirty-six service directories that run on one home server. How much load each service places on the shared database remains an open question. ${REVIEW}.`,
};

const RHYTHM = 'Do it once today, at the table or on the way, as Deuteronomy 6:7 says, and with one friend this week.';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with your children today and ask one open question - what in our home would stop working if one thing broke - and listen to the end before you add a word; have them retell it, then teach them one verse back, Proverbs 25:2. Children, ask your mother, your father or a grandparent about a time one small failure stopped many things at once, and retell their story in your own words. Then sit with a friend and ask each other: what does my work depend on that I have never drawn? ${RHYTHM}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one question: if the power went out, what would stop? Listen to the whole answer. Have them say it back. Then teach them Proverbs 25:2. Children, ask your mom or your dad about a time one thing broke and many things stopped. Then tell the story back. Ask a friend this: what do we both need to play our game? ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, sit with your kids and ask what our family's day depends on that nobody ever mentions. Listen all the way through, have them retell it, and teach them Amos 3:3. Kids, ask your dad or your mom about a time a hidden link surprised them, and tell it back in your own words. Then talk with a friend about one thing you both use that would fail you both at once. ${RHYTHM}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your son or daughter to name one hidden dependency in their phone or their week, and listen before you answer; then read 1 Corinthians 12:26 together. Teens, ask your father or your mother how their work handles the day one shared system goes down, and retell what they said. Then sit with a friend and talk through the thing you each depend on most, including the parts nobody draws. ${RHYTHM}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, sit with your grandchildren and ask them what they think holds a house together when the power fails, and hear the answer through before teaching Colossians 1:17. Ask your own grown children about the hidden dependencies in their work, and listen for what they have never had to name; and if they are still living, ask your mother or your father what their own work leaned on that nobody ever wrote down. Then share with a friend of many years one coupling you learned the hard way, and what you would search out sooner now. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The four bands, by hand
// -----------------------------------------------------------------------------
const CHILD = `Search out a matter! This lesson is about the hidden couplings no diagram shows. A coupling is a link. It means one thing needs another thing. Some links are easy to see. Some are hidden.

THE WORD FIRST. Here is our verse. {{kjv:Proverbs 25:2}} Yahweh hides some things. Kings get the honor of looking for them. When we build, we look for the hidden links too. That is our job. It is not bad luck to find one. It is good work.

Think of a toy train. You can see the cars hooked together. Pull the first car, and the rest come too. That link is easy to see. Now think of the lights in your house. They all use the same power. You cannot see that link. But when the power goes out, all the lights go out at once. That is a hidden link.

The Word says hidden things do not stay hidden. {{kjv:Luke 8:17}} So it is better to find a hidden link on a calm day than to find it when something breaks.

Our app has hidden links too. A man who writes about computers named six kinds. Here they are, made simple.

One. Waiting. One part must wait for another part to answer. If the second part is slow, the first part waits too. It is like waiting for your friend to answer the door before you can play. Many roads in our app wait for one home computer. If that computer is slow, the roads wait. We want to fix that, so the waiting has an end.

Two. Same words. Two parts must mean the same thing by the same word. {{kjv:Amos 3:3}} If you say clean your room means put toys away, and your sister thinks it means make the bed, you do not agree. In our app, three parts read one list. They must agree what each word on the list means.

Three. Going out together. Some parts must be sent out at the same time. Our app sends out its changes one at a time, through one door. We chose that on purpose. It is like kids going down the slide one at a time. A link you choose is a good joint.

Four. Sharing one thing. Many parts use one shared list. When one part changes the list, every part feels it. Jesus said, {{kjv:Matthew 6:24}} A shared thing has many masters. In our app, almost every change writes on the same list. We found a way to keep the writing neat, so the changes do not bump into each other.

Five. The watcher. Who watches the app to see if it is working? If the watcher breaks at the same time as the app, nobody knows. {{kjv:Luke 6:39}} A watcher needs to stand in a different place. Our watcher lives in the same place as the helper that sends out changes. We want a second watcher somewhere else.

Six. Getting sick together. When parts share one home computer, they all stop together when it stops. The Word says, {{kjv:1 Corinthians 12:26}} When your foot hurts, your whole body slows down. Our body is like that. Our app is like that too.

So what do we do? There are four steps. First, we look. Second, we write each link down. Third, we keep the good ones and say why, and we fix the bad ones one at a time. Fourth, we put a watcher outside.

Here is the best news. Every link we make can break. But one link never breaks. {{kjv:Colossians 1:17}} Jesus holds everything together. He is the Lamb of Yahweh. He holds us together too.

Now you try. Find two things in your house that need the same thing to work.`;

const YOUTH = `Search out a matter: this lesson is about the hidden couplings no diagram shows. A coupling is any reason one part of a system has to wait for, change with, ship with, or fail with another part. A drawing of an app shows boxes and arrows. It does not show most of these. And the ones it does not show are the ones that surprise you.

THE WORD FIRST. {{kjv:Proverbs 25:2}} Yahweh hides things, and searching them out is an honor He gives. In building, hidden links are not bad luck. Finding them is the job. And the Word says what happens if we do not look: {{kjv:Luke 8:17}} A hidden link always shows up in the end, usually when something breaks. It is much better to find it on purpose.

A newsletter named six kinds of hidden coupling. We only saw its preview, so the meanings come from other engineering writers. Then we checked our own app for each one, by looking at real files.

Waiting, or temporal coupling. One part can only finish if another part answers right now. If both must be awake at once, the chance that both are awake is smaller than for either one. In our app, twenty-three routes are built from one helper file, app/functions/_lib/funnel-proxy.js, and they all wait on one home server. If it is down, the helper gives an honest error that names the route. But if it is just slow, nothing in the helper makes the wait stop early. That gap is written down to fix in its own change.

Same meaning, or semantic coupling. {{kjv:Amos 3:3}} Three files in our app share one feedback table, and all three have to agree on what each column means. Our tests check who can see the rows. Nothing checks the meaning yet. There is also a road named after a tool our app is leaving behind, so its name no longer says what it does.

Shipping together, or deployment coupling. Every change to our live site goes through one deploy lock, one at a time. That link is on purpose, because a half-finished deploy is worse than a late one. {{kjv:Ephesians 4:16}} A link you choose and explain is a joint, not a crack.

Shared files and libraries. {{kjv:Matthew 6:24}} Our list of decisions is changed by almost every update: 63 of the last 132. It used to cause constant conflicts, because two updates kept writing the same last line. Now each new line gets its own spot, and a script fixes the rest. Sharing was made safe, not stopped. One helper file is also used by forty-nine courses, and each course has tests that would notice if the helper changed under it.

The watcher, or observability coupling. {{kjv:Luke 6:39}} Our site's outside checker runs on GitHub every ten minutes. That is good, because it looks at the site from outside. But GitHub also runs our deploys. If GitHub stops, both stop together. We need a second watcher somewhere else.

Failing together, or shared incidents. {{kjv:1 Corinthians 12:26}} Many routes and services lean on one home server, so they fail together. We get honest errors, but there is no map yet of which ones fall together.

What to do, in four moves. Search for each kind. Write each one down. Keep the ones you chose with a reason, and fix the rest one at a time. Watch from outside. None of these moves means starting over. Try it on something small first, like your own phone or your school week, and write down every link you find. You will find more than you expected, and that means the search is working.

{{kjv:Colossians 1:17}} Every link we build can break. Jesus, the Eternal Son and the Lamb of Yahweh, holds all things together. That is why we can look at our weak spots without fear.`;

const TEEN = `Search out a matter, and find the hidden couplings no diagram shows. A system diagram is honest about what it draws. It is silent about the rest. Most of what breaks a working system lives in that silence. So define a coupling broadly. It is any reason one component must wait for, change with, ship with, or fail with another.

THE WORD FIRST. {{kjv:Proverbs 25:2}} Concealment is His glory. Searching is our honor. Hidden couplings are not absent. Finding them is part of the work. {{kjv:Luke 8:17}} If you do not search them out, an outage will reveal them for you.

The forwarded newsletter named six kinds. Only its preview arrived. So the definitions here come from public engineering writing, tiered in the review note. Each kind was then measured in this repository.

Temporal coupling. A request completes only if another service responds at that moment. Availability multiplies down a chain, so the whole is weaker than any link. Here, twenty-three route files share one factory, app/functions/_lib/funnel-proxy.js. Every one reaches the home server through one tunnel. If the server is unreachable, the factory returns an honest error naming the route. If the server is slow, the factory has no timeout of its own. That gap is a follow-up.

Semantic coupling. Separate code can be bound by a shared meaning. {{kjv:Amos 3:3}} The feedback table has three readers in app/src/lib. They must agree on every column. The isolation tests guard who sees rows. They do not guard what fields mean. The /n8n route is also named for a tool the house is retiring. The name now points at the past.

Deployment coupling. Some changes must ship together. Ours is deliberate. One lock in .github/workflows/deploy-cloudflare-pages.yml lets one deploy run at a time. It never cancels a deploy midway. A half-deployed site is worse than a late one. {{kjv:Ephesians 4:16}} A chosen coupling with a written reason is a joint. An unchosen one is a crack.

Shared schemas and libraries. {{kjv:Matthew 6:24}} A shared file serves many masters. The decision index changed in 63 of the last 132 merges. It once made every open pull request conflict with every other. The fix had three parts. Rows are placed by hash. A workflow keeps open pull requests current. A script resolves the ledgers. Sharing became safe. It was not banned. One helper file is imported by forty-nine courses, and each course's tests guard it.

Observability coupling. {{kjv:Luke 6:39}} The site's outside witness runs on GitHub every ten minutes. GitHub also runs the deploys. One outage there blinds both. Nothing independent watches yet.

Shared incidents. {{kjv:1 Corinthians 12:26}} Google's reliability engineers name overload of a shared resource as the usual root of cascading failure. Our routes and thirty-six home-server service directories lean on one machine. No map yet says which of them fall together.

The method has four moves. Search. Name. Choose or cut. Watch from outside. We adopt three things we do not yet do: a timeout on the proxy, a shared-fate map, and a second witness. Each gets its own change. None is a rewrite.

Start small in your own work. Take one thing you run. Write six lines, one for each kind. Mark each line chosen, with a reason, or follow-up, with a date. You will find links you never drew. That is not failure. That is the search doing its job. A builder who never finds a hidden coupling has not stopped having them. He has only stopped looking.

{{kjv:Colossians 1:17}} Every joint we build can fail. In Jesus, the Lamb of Yahweh and Eternal Son, all things consist. So we can name our weak joints honestly.`;

const SENIOR = `Search out a matter is the charge of this lesson, which concerns the hidden couplings that no architecture diagram displays. A diagram represents services, stores and their connections faithfully. Yet it says nothing of the dependencies it does not draw, and the failures of a mature system arise chiefly from those. A coupling may be defined as any condition under which one component must wait upon, change with, be released with, or fail alongside another.

THE WORD FIRST. {{kjv:Proverbs 25:2}} Concealment is His prerogative, and the searching out of a matter is an honor entrusted to those who govern a house. The proverb therefore frames hidden coupling not as misfortune but as a duty of stewardship. Scripture adds the consequence of neglect: {{kjv:Luke 8:17}} What is not searched out deliberately will be disclosed eventually. In software, that disclosure usually arrives as an outage.

The newsletter forwarded for this lesson named six kinds of hidden coupling, but only its preview was received. The definitions below are therefore drawn from published engineering sources, and each kind was measured against this repository.

Temporal coupling exists where a request can complete only if another service answers at that moment. The availability of the whole then falls below that of any part. In this house twenty-three routes are produced by a single factory, app/functions/_lib/funnel-proxy.js, and all of them reach the home server through one tunnel. An unreachable server yields an honest error naming the route. A merely slow server, however, is not bounded by any time limit of the factory's own, and that is recorded as a follow-up.

Semantic coupling binds separately written components through a shared meaning. {{kjv:Amos 3:3}} Three modules read the feedback table and must interpret its columns identically. The isolation tests govern who may read a row, not what a field signifies. The legacy /n8n route likewise bears the name of a tool the house is retiring, so its name no longer describes its work.

Deployment coupling, by contrast, is here chosen deliberately. A single lock in .github/workflows/deploy-cloudflare-pages.yml admits one production deploy at a time and never cancels one midway, because a partial deploy is worse than a delayed one. {{kjv:Ephesians 4:16}} A coupling chosen and justified in writing is a joint; one never chosen is a crack.

Shared schemas and libraries bind every consumer to every change. {{kjv:Matthew 6:24}} The decision index was altered by 63 of the 132 merges of the past week. The house resolved the resulting conflicts not by forbidding the shared file, but by placing each row by hash, keeping open requests current, and resolving the ledgers automatically. A helper module imported by forty-nine courses is guarded in the same spirit, by each course's own tests.

Observability coupling occurs when the watcher shares the fate of the watched. {{kjv:Luke 6:39}} The site's outside witness runs on GitHub every ten minutes, and GitHub also performs every deploy. No independent witness yet exists.

Shared incidents arise where apparently separate parts depend on one resource. The Google reliability authors identify overload of shared resources as the commonest origin of cascading failure. {{kjv:1 Corinthians 12:26}} The routes and thirty-six home-server service directories of this house lean upon one machine, and no map yet records which of them fail together.

The method is fourfold: search, name, choose or cut, and watch from outside. The house adopts a time limit on the proxy, a shared-fate map and a second witness, each to be built separately, and none requires a rewrite.

{{kjv:Colossians 1:17}} Every coupling of our making may fail. In Jesus, the Lamb of Yahweh and the Eternal Son, all things consist, and that is why a house may examine its weak joints without fear.`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `A DIAGRAM SHOWS THE ARROWS YOU DREW AND HIDES THE REST: SIX KINDS OF HIDDEN COUPLING, EACH MEASURED IN THIS HOUSE BY PATH, AND THE HONOR OF SEARCHING THEM OUT BEFORE AN OUTAGE DOES IT FOR YOU. {{kjv:Proverbs 25:2}}`,
  anchor: {
    ref: '',
    theme: `KJV: {{kjv:Proverbs 25:2}}`,
  },
  lesson: '',
  inApp: `Pick one thing you run - an app, a service, a household routine - and write one line for each of the six kinds: what it waits on, what words it must agree on, what must ship with it, what shared file or table it leans on, who watches it and from where, and what else falls if its one shared resource falls. Mark each line chosen, with a reason, or follow-up, with a date.`,
  benefits: [
    'A working definition of coupling: any reason one part must wait for, change with, ship with, or fail with another.',
    'Proverbs 25:2 as the posture: hidden is not absent, and searching out the matter is the honor given to the one who runs the house.',
    'Temporal coupling measured: twenty-three routes from one proxy factory, honest when the home server is gone, unbounded when it is slow.',
    'Semantic coupling measured: three readers of one table that must agree on meaning, and a route named for a tool being retired.',
    'Deployment coupling CHOSEN: one deploy lock, never cancelled midway, because a coupling with a written reason is a joint and not a crack.',
    'Shared files made safe rather than banned: rows placed by hash, open pull requests kept current, ledgers resolved by a script.',
    'Observability coupling named honestly: the only outside witness runs on the same platform as the deploys.',
    'Shared incidents and 1 Corinthians 12:26: parts that lean on one home server suffer together, and the map of who falls with whom is still owed.',
    'The four moves: search, name, choose or cut, and watch from outside.',
    'Colossians 1:17 as the bright line: every coupling we build can fail; in Jesus all things consist.',
  ],
  readOptionsAloud: true,
  quiz: {
    questions: [
      {
        q: 'What does Proverbs 25:2 teach a builder about hidden couplings?',
        options: [
          'Searching them out is the honor and duty of the one who runs the house',
          'Hidden things are best left alone',
          'Only experts should look for them',
        ],
        answer: 0,
        explain: 'It is the glory of Yahweh to conceal a thing, and the honor of kings to search out a matter. Hidden is not absent; finding it is the work.',
      },
      {
        q: 'Which definition of coupling does this lesson use?',
        options: [
          'Any reason one part must wait for, change with, ship with, or fail with another',
          'An arrow on a diagram',
          'Two services written in the same language',
        ],
        answer: 0,
        explain: 'The arrows show only some couplings. The definition is wide on purpose, so the undrawn ones are counted too.',
      },
      {
        q: 'What temporal-coupling gap did the measurement find in app/functions/_lib/funnel-proxy.js?',
        options: [
          'Its call to the home server carries no time limit of its own',
          'It returns blank pages when the server is down',
          'It is used by only one route',
        ],
        answer: 0,
        explain:
          'When the home server is unreachable it answers honestly with an error naming the route; when it is merely slow, nothing of its own stops the wait.',
      },
      {
        q: 'How does Amos 3:3 describe semantic coupling?',
        options: [
          'Two cannot walk together except they be agreed - shared meaning is the joint',
          'Two services should never talk',
          'Agreement is optional between services',
        ],
        answer: 0,
        explain: 'Three files reading one table must mean the same thing by each column. Change the meaning on one side and the others walk on alone.',
      },
      {
        q: 'Why is the single deploy lock a GOOD coupling?',
        options: [
          'It was chosen on purpose with a written reason: a half-deployed site is worse than a late one',
          'It is faster than parallel deploys',
          'Every coupling is good',
        ],
        answer: 0,
        explain: 'A coupling you chose and wrote down is a joint (Ephesians 4:16). A coupling nobody chose is a crack.',
      },
      {
        q: 'How did this house deal with the decision index being changed by most pull requests?',
        options: [
          'It made sharing safe: placed rows, kept pull requests current, and resolved ledgers by script',
          'It stopped sharing the file',
          'It asked people to resolve conflicts by hand',
        ],
        answer: 0,
        explain: 'Sixty-three of 132 recent merges touched the index. Banning the shared file was not the fix; making the shared file safe was.',
      },
      {
        q: 'What is observability coupling, in the words of Luke 6:39?',
        options: [
          'The blind leading the blind: a watcher that falls into the same ditch as the thing it watches',
          'Having too many dashboards',
          'Logging too much',
        ],
        answer: 0,
        explain: 'The outside witness of this site runs on GitHub, which also runs the deploys; one outage there blinds both.',
      },
      {
        q: 'What does 1 Corinthians 12:26 teach about shared incidents?',
        options: [
          'When one member suffers, all suffer with it - parts that share a resource fail together',
          'Each part fails on its own',
          'Shared resources never fail',
        ],
        answer: 0,
        explain: 'Twenty-three routes and the services in thirty-six home-server directories lean on one machine. When it sleeps, they suffer together.',
      },
      {
        q: 'What are the four moves this lesson teaches?',
        options: ['Search, name, choose or cut, and watch from outside', 'Rewrite, split, scale, and hope', 'Draw a bigger diagram'],
        answer: 0,
        explain: 'None of the four is a rewrite. Each coupling ends as a chosen joint with a reason, or a dated follow-up built in its own change.',
      },
      {
        q: 'What is the bright line of this lesson?',
        options: [
          'Every coupling we build can fail; in Jesus all things consist (Colossians 1:17)',
          'A well-designed system cannot fail',
          'Coupling should be removed entirely',
        ],
        answer: 0,
        explain: 'We search out our matters because He gave the honor of searching, not because our systems can hold themselves together.',
      },
    ],
  },
  facilitator: {
    talkingPoints: [
      'A diagram is honest about what it draws and silent about the rest.',
      'Coupling: wait for, change with, ship with, fail with.',
      'Proverbs 25:2 - the honor of searching out a matter.',
      'Luke 8:17 - what is not searched out is revealed by an outage.',
      'Six kinds, each measured here by path, with what guards it and what does not.',
      'A chosen coupling with a written reason is a joint (Ephesians 4:16); an unchosen one is a crack.',
      'Shared files made safe, not banned.',
      'Luke 6:39 - the watcher must stand outside the ditch.',
      '1 Corinthians 12:26 - parts that share a resource suffer together.',
      'Colossians 1:17 - in Jesus all things consist.',
    ],
    discussionPrompts: [
      'Draw something you run. Now list one thing it depends on that your drawing does not show.',
      'Which of your couplings did you choose on purpose, and which just happened?',
      'Where does your watcher stand? Would it see the failure, or fall into the same ditch?',
      'What one shared resource would take the most of your work down if it stopped?',
    ],
  },
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Amos 3:3',
      title: 'The two lists called done',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. Two brothers shared the chores, and their mother kept one list on the refrigerator. Each night she asked, Is it done? Each brother said yes.
One week the trash sat full by the curb, and the dishes waited in the sink. The mother was puzzled, because both boys had said done every night.
So she asked each one what done meant. The older brother said done meant he had started. The younger brother said done meant the other one had finished his part. They had used one word for a whole week, and they had never meant the same thing by it.
Nobody had lied. Nobody had been lazy. They had simply never agreed. The mother laughed, sat them both at the table, and wrote under the list what done would mean from now on: finished, put away, and checked. After that, the word carried one meaning, and the trash went out on time.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: '1 Corinthians 12:26',
      title: 'The one well',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A village had six houses, and each family was proud of its own garden. Each had its own gate, its own fence and its own tools. On a map of the village the six houses stood apart, with nothing drawn between them.
But all six drew water from one well at the center of the village, and nobody had drawn the well on the map, because everyone simply knew it was there.
One summer the well ran low. Every garden failed in the same week. The families had guarded their gates and mended their fences, and none of it mattered, because the one thing they truly shared was the one thing nobody had watched.
The next spring the village drew the well on its map, set one man to check it each morning, and dug a second well on the hill. The gardens grew again. The families did not stop sharing; they began to see what they shared.`,
    },
  ],
};

MODULE.lesson = [LESSON, FACTS.lesson, TALK.lesson].join('\n\n');
const LEVELS = {
  child: [CHILD, FACTS.child, TALK.child].join('\n\n'),
  youth: [YOUTH, FACTS.youth, TALK.youth].join('\n\n'),
  teen: [TEEN, FACTS.teen, TALK.teen].join('\n\n'),
  senior: [SENIOR, FACTS.senior, TALK.senior].join('\n\n'),
};

const filled = fillDeep({ ...MODULE, anchor: { ...MODULE.anchor } });
readerRefs.length = 0;
seenReader.clear();
filled.bigIdea = fill(MODULE.bigIdea, true);
filled.inApp = fill(MODULE.inApp, true);
filled.lesson = fill(MODULE.lesson, true);
filled.levels = {
  child: fill(LEVELS.child, true),
  youth: fill(LEVELS.youth, true),
  teen: fill(LEVELS.teen, true),
  senior: fill(LEVELS.senior, true),
};
filled.anchor.theme = fill(MODULE.anchor.theme);
filled.anchor.ref = readerRefs.join('; ');
// The key order the course's other lessons use.
const ordered = {
  id: filled.id,
  title: filled.title,
  bigIdea: filled.bigIdea,
  anchor: filled.anchor,
  lesson: filled.lesson,
  inApp: filled.inApp,
  benefits: filled.benefits,
  levels: filled.levels,
  readOptionsAloud: true,
  quiz: filled.quiz,
  facilitator: filled.facilitator,
  stories: filled.stories,
};

// -----------------------------------------------------------------------------
// Refuse to splice a lesson that fails its own measures
// -----------------------------------------------------------------------------
const { fourBandFaults, fk, words, overlapOf, FOUR_BANDS } = await import('../app/src/__tests__/fixtures/four-band-ladder.js');
const adultWords = words(ordered.lesson);
console.log(`dev9: adult prose words ${adultWords} fk ${fk(ordered.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `dev9: ${b} words ${words(ordered.levels[b])} share ${(words(ordered.levels[b]) / adultWords).toFixed(3)} fk ${fk(ordered.levels[b]).toFixed(2)} overlap-adult ${overlapOf(ordered.levels[b], ordered.lesson).toFixed(3)}`
  );
}
const faults = fourBandFaults(ordered);
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'dev9: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('dev9: refusing to splice a lesson that fails the four-band ladder');
}

// -----------------------------------------------------------------------------
// Splice: after the last module of DEVELOPMENT_MODULES
// -----------------------------------------------------------------------------
const OPEN = 'export const DEVELOPMENT_MODULES = [';
let src = readFileSync(CATALOG, 'utf8');
const start = src.indexOf(OPEN);
if (start < 0) throw new Error('dev9: could not find DEVELOPMENT_MODULES');
const MARK = `// dev${NUMBER} — spliced by scripts/dev9-fill.mjs; edit the generator, not this block.`;
let rebuildAt = -1;
if (src.includes(`"${ID}"`)) {
  if (!process.argv.includes('--rebuild')) throw new Error(`dev9: ${ID} is already in the course; pass --rebuild to replace it`);
  // Cut ONLY this block: from its mark to its own top-level close ("\n  },"),
  // and put the rebuilt block back in the same place. Cutting to the array's
  // end would also delete every lesson spliced after dev9 (dev10 on 2026-12-01,
  // DR-1766), and the count check below could not see it, because it counts
  // after the cut.
  const from = src.indexOf(`  ${MARK}`);
  const close = from < 0 ? -1 : src.indexOf('\n  },', from);
  if (from < 0 || close < 0) throw new Error('dev9: could not find the spliced block to rebuild');
  const head = src.slice(0, from).replace(/\n$/, '');
  src = head + src.slice(close + '\n  },'.length);
  rebuildAt = head.length;
}
const end = rebuildAt >= 0 ? rebuildAt : src.indexOf('\n];', start);
const block = JSON.stringify(ordered, null, 2)
  .split('\n')
  .map((l) => `  ${l}`)
  .join('\n');
const next = `${src.slice(0, end)}\n  ${MARK}\n${block},${src.slice(end)}`;
const ids = (t) => [...t.matchAll(/["']?id["']?:\s*["'](dev\d+)-/g)].map((m) => m[1]);
const before = ids(src);
const after = ids(next);
if (after.length !== before.length + 1) throw new Error(`dev9: lesson count went ${before.length} -> ${after.length}`);
if (before.includes(`dev${NUMBER}`)) throw new Error(`dev9: dev${NUMBER} is already taken`);
writeFileSync(CATALOG, next);
for (const r of ordered.anchor.ref
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean))
  verseText(r);
console.log(`dev9: spliced ${ID}; ${after.length} lessons; anchor ${ordered.anchor.ref.split(';').length} references`);
