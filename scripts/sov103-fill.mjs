// =============================================================================
// sov103-fill - build Sovereign A.I. week 103 and splice it into the catalog
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:Exodus 36:13}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded a system design newsletter
// (Level Up Coding, Monolith vs Microservices vs Modular Monolith, dated
// 2026-10-27) into the lesson lane with ONE WORD above it: Lessons. Gmail
// thread `1a17dbdec3732fb1`. Built 2026-12-01. The sponsor block and the
// subscribe footer were removed before it reached this lane; the lesson needs
// neither.
//
// THE NUMBER. This lesson was built as week 102 on an orphaned hold
// (reserve/sov102, taken 2026-11-24 for a branch that never reached origin).
// While its pull request waited on CI, a sibling forward landed on main as
// week 102 (sov102-he-shall-not-be-afraid-of-evil-tidings, DR-1739). The
// course is gated contiguous (sovereign-ai-class.test.js), and DR-1738 had
// already said the later of two claimants takes the next free week, so this
// lesson moves to 103 rather than displacing a week already on main.
//
// ONE TEACHING, ONE LESSON (DR-0610). lesson-already-built.mjs --thread found
// nothing; --subject matched only the source name. No week teaches where a
// system's boundaries belong. The neighbors are DECLARED in the lesson: week
// 100 (rooms in the ark) teaches containers and the kernel they share; week 83
// teaches all-or-nothing inside one record; week 27 teaches the joints between
// a field and its column; week 88 teaches how machines are kept in step; week
// 70 teaches each team building over against its own house. This week takes up
// what none of them does: whether a boundary inside the code must also become a
// boundary across the network. Two sibling forwards from the same newsletter
// week are built in their own sessions; their angles (a move into management, a
// failing AI project, legacy integration, a language flaw, pay and jobs) are
// left to them.
//
// WORD FIRST (DR-0127 / DR-0282). Exodus 36:13 and Numbers 32:1 frame the hour
// before a word about software.
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). ESTABLISHED, stated plainly:
// a monolith is built and deployed as one unit; a call inside one program is
// not a call across a network; a network call can time out, fail, or run twice;
// one database transaction does not span separate databases; a saga commits
// step by step and undoes a finished step with a compensating one. REPORTED,
// the newsletter's own judgments, taught as its view: that the worst outcome is
// a distributed monolith; that the three shapes are not levels of maturity; and
// the common path, monolith to modular monolith to selective microservices.
// MEASURED in this repository on 2026-12-01: the June decision that chose a
// small shell plus feature modules (DR-0078); the boundary gate
// (scripts/module-boundary-guard.mjs) passing over more than 1,500 feature
// files; the shell at 5,172 lines (9,481 when the decision was written); two
// grandfathered reach-backs into the shell, a third found stale and removed in
// this same change; more than twenty same-origin routes over one shared proxy
// (app/functions/_lib/funnel-proxy.js) that answers an unreachable home server
// with an honest 502; four GPU services in infra/church-gpu-node. NOT
// VERIFIED: whether features reach into one another's insides (the gate does
// not check it); how long the proxy waits before it gives up (it sets no limit
// of its own). re-review: 2027-01-15.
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

const WEEK = 103;
const ID = 'sov103-so-it-became-one-tabernacle';
const TITLE =
  'So it became one tabernacle - where a system draws its boundaries: the monolith, the modular monolith, microservices, and the distributed monolith';

// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov103: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov103: reference does not resolve in the corpus -> "${r}"`);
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
  lesson: `WHERE WE STAND ON THE FACTS. ESTABLISHED, and stated plainly: a monolith is built and deployed as one unit; a call across a network can time out, fail, arrive late, or run twice; one database transaction does not reach across separate databases; and a saga undoes a finished step with a compensating one. REPORTED, the newsletter's own judgments, taught as its view and weighed by the Word: that the worst outcome is a distributed monolith, and that these shapes are not levels of maturity. MEASURED in our own files: the app ships as one unit; its module lines are checked on every change across more than fifteen hundred feature files; two reach-backs into the shell are named, and a stale third was removed; more than twenty routes reach the home server through one shared doorway; four GPU services stand apart. STILL OPEN: whether one feature reaches into another's insides, and how long the shared doorway waits before it gives up. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. Some things are sure. A program can be one piece. A message sent far away can get lost. We looked at our own app. It is shipped as one piece. Inside, it has many parts with fences. A checker looks at the fences every time we change the app. We fixed one fence rule this week. Some things we have not checked yet. We do not know if every part keeps out of the other parts. So that is still open. We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Sure: a monolith ships as one piece, and a call across a network can be slow, fail, or happen twice. The newsletter's own opinion, which we weigh by the Word: the worst shape is a distributed monolith. Measured in our own files: the app ships as one piece with many parts inside; a checker guards the line between the shell and the parts on every change; the shell is about half the size it was in June; and four services stand on their own because they need a graphics card. Still open: whether the parts keep out of each other's insides, and how long our doorway to the home server waits. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Established: a monolith deploys as one unit; a network call can time out, fail, or run twice; one local transaction cannot span separate databases. Reported, the newsletter's view: the distributed monolith is the worst outcome, and the shapes are not levels of maturity. Measured in our repo: one app shipped as one unit, a gate over more than fifteen hundred feature files, two named reach-backs into the shell, more than twenty routes through one shared proxy, and four GPU services kept apart. Still open: whether features reach into each other's insides, and the proxy's wait limit. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. That a monolith is built and deployed as one unit, that a call across a network may time out, fail or be repeated, and that one local transaction cannot span separate databases, are established. That the distributed monolith is the worst outcome, and that these shapes are not levels of maturity, are the newsletter's judgments, reported as its view and weighed by the Word. What this lesson says of the house is traced to its own files: one app shipped as one unit, a boundary gate over more than fifteen hundred feature files, two named places where a feature still reaches back into the shell, more than twenty routes through one shared doorway to the home server, and four GPU services kept apart. Whether the features keep out of one another's insides, and how long that doorway waits before it gives up, remain open questions, and no conclusion is drawn about them. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - what in our house works best as one piece, and what works best kept apart - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, Exodus 36:13. Children, ask your mother, your father or a grandparent about a time a family or a business split something in two, and whether it was worth what it cost; hear the whole of it before you reply, then retell their story back to them in your own words. Then ask a friend this: what have we separated that still cannot move without the other. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - what toy is best kept as one piece, and what toy is best in its own box - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, Exodus 36:13. Children, ask your mom or your dad or your grandma or your grandpa about a time they had to send a message far away. Did it get there? Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: what do we share that works best together. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - when a group project is split up, how do you keep the parts from stepping on each other - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, Amos 3:3. Children, ask your mom, your dad or a grandparent about a time a message they sent never got an answer, and what they did next; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: what do we split up that would be easier kept together. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if you were building an app with friends, which parts would you keep in one program and which would you split off, and why - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, Numbers 32:1. Children, ask your mom, your dad or a grandparent about a time they divided up a job and then found everyone still had to wait on everyone else; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: where are we paying for distance and getting no freedom for it. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - what did you learn about keeping things together, or keeping them apart, from the work you did in your own years - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Ecclesiastes 4:6. Children, ask your parents or your grandparents about a business, a church or a family that divided something and had to keep it coordinated across the miles, and what that cost; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: what have we divided for show that we still carry as one. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson. The Word opens it, and no word about software stands above
// that frame.
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a system design newsletter into this lane with ONE WORD typed above it: Lessons. The newsletter asked one question under a familiar argument: when you divide a program into parts, do the lines inside the code also need to become lines across the network? Its advertising and its sign-up footer are left out; the teaching needs neither.`,
  `THE WORD FIRST, IN THE TABERNACLE. Before there was a computer, Yahweh gave Moses a dwelling made of many parts. There were ten curtains, each woven on its own, each with its own measure. They were not sewn into one great cloth. They were joined at one place only, by loops and gold clasps called taches, and when Bezaleel's workers finished, the record says: {{kjv:Exodus 36:13}} Many curtains. Each its own piece. One tabernacle, raised together and carried together.
And the joining was specified to the loop: {{kjv:Exodus 26:5}} The curtains did not grip each other anywhere they pleased. They met only where the pattern said they would meet, loop to loop, along one edge.
Then, years later, at the edge of the promised land, two tribes asked for something different. {{kjv:Numbers 32:1}} Their need was real, and it was not the need of the other tribes. They had cattle, and Gilead was cattle country. So they were given land of their own across the Jordan. But they were not cut loose. They promised: {{kjv:Numbers 32:17}} Separate land, and still one people, bound by a word they kept.
Those two pictures carry this whole lesson. Keep the parts distinct and joined at agreed places. Separate a part only when its need is truly different, and when you do, keep the agreement.`,
  `A MONOLITH IS ABOUT HOW IT SHIPS. A monolith is a program built and released as one unit. That word describes how it ships, not whether it is tidy inside. One monolith can be a tangle, where every feature reaches into every other. Another can be clean, with clear parts and clear lines between them. Both are monoliths, because both are released together.
That brings real gifts: direct calls with no network between, one program to search when something breaks, changes that succeed or fail together in one transaction, and one thing to build and release.
The price is that everything ships together, and fails together. But the newsletter makes the sharp point: shipping together is not, by itself, a reason to split the program apart.`,
  `SOMETIMES THE TROUBLE IS NOT THE MONOLITH. As a program grows, the lines inside it can wear away. Ordering reaches straight into Payments. Inventory writes to the Catalog's tables. Everyone borrows shared pieces because it is quick. Soon a small change in one place breaks three others, and nobody can change anything without understanding everything.
People blame the monolith. The deeper trouble is coupling: the fence was never kept.
The Word has a plain rule about fences: {{kjv:Proverbs 22:28}} A landmark is the stone that marks where one field ends and the next begins. It only works if it stays where it was set. A line in the code that anyone may step over whenever it is handy is a landmark already moved.`,
  `THE MODULAR MONOLITH: DISTINCT, JOINED, ONE. The newsletter's middle way is the modular monolith. Picture a shop's program in five parts: Catalog owns the products and prices; Inventory owns the stock; Ordering owns the carts and orders; Payments owns the payments; Shipping owns the deliveries. It still ships as one unit. But each part owns its own work and offers other parts only a small, agreed way in.
So when Ordering needs stock held, it does not write to Inventory's tables just because the database lets it. It asks Inventory to hold the stock, through a door Inventory controls. That door is the loops of Exodus 26:5: the one edge where two curtains are allowed to meet.
And here is the newsletter's warning that matters most. Folders are not fences. A modular monolith becomes real when its lines are enforced, by a check that fails when someone crosses them. Then you have separation without distance: direct calls, one release, one transaction when the work needs it. Many curtains, one tabernacle.`,
  `MICROSERVICES MOVE THE LINE ACROSS THE NETWORK. Microservices begin with the same idea, parts that own their own work. The difference is that each part becomes its own program, released on its own, usually with its own data, talking to the others over the network.
That buys real freedom: separate releases, separate growth, separate tools, a failure that stays in one part, and teams that keep their own schedules.
The newsletter's clearest test is growth. Suppose recommendations eat most of your computing, and account settings use almost none. A monolith can run many copies behind a load balancer, but every copy carries both. Split recommendations out, and you can grow it alone. Some parts even need different machines entirely: one needs a graphics card, another needs great memory, the rest run on ordinary machines. That is Gilead. When the need is truly different, a land of its own makes sense.`,
  `WHAT THE DISTANCE COSTS. Inside one program, one part calling another is a simple step. Across a network, everything changes. A request can time out. A service can be down. A retry can run the same work twice. Messages arrive late, or out of order. Delays pile up across a chain of calls.
The Word records a runner who arrived first and could not say what happened. King David asked whether his son was safe, and the messenger answered: {{kjv:2 Samuel 18:29}} That is a timeout. The message came back, and it did not say whether the work was done. So the one who sent it must now decide whether to send again, without knowing whether the first one landed.
That is why services must agree on terms ahead of time: {{kjv:Amos 3:3}} Agreement across a distance means retries that are safe, so a request repeated twice changes nothing the second time; a clear record of what each side believes; and messages traced across every service they touch.
Data changes too. Placing an order means creating the order, holding the stock, and recording the payment. Inside one program and one database, that can be one transaction: all of it, or none of it. Across three services with three databases, that single transaction is gone. You need a saga instead: each service commits its own step, and if a later step fails, an earlier one is undone by a new step that puts things back. If the stock was held and the payment failed, something must release the stock.
Joseph's brothers knew the shape of that. Money that should have been spent was found back in their sacks, and their father told them: {{kjv:Genesis 43:12}} A finished step that should not stand is not erased. It is carried back, on purpose, by a new step. That is a compensating action.
And every service adds its own pipeline, checks, secrets, monitors and alarms. Microservices do not remove complexity. They trade simplicity for freedom at a distance.`,
  `THE WORST OF BOTH: THE DISTRIBUTED MONOLITH. In the newsletter's judgment, the worst trade is to pay for the distance and get no freedom for it. Split one program into twenty services, but if they must still change together, release together, and lean on each other at every step, they are still one tangled system, now with a network in the middle. That is a distributed monolith.
Its signs are plain: changes that must land together, shared tables, long chains of calls, one library change that rebuilds everything, and one sick service that sickens the rest.
Solomon weighed that trade long ago: {{kjv:Ecclesiastes 4:6}} Twenty services that cannot move apart are both hands full: full of network failures, tracing, pipelines and coordination, with none of the quiet that independence was supposed to buy.`,
  `CHOOSING WHERE THE LINE GOES. The same five business parts can live in all three shapes. What changes is where the lines are enforced. In a plain monolith, the lines depend on habit and care. In a modular monolith, the lines are explicit and checked, and still ship together. In microservices, some lines move into separate programs, with their own data, release and network.
These are not grades in school. The newsletter names a common path: monolith, then modular monolith, then a few services split out on purpose. The word that matters is few: most work stays in a well-kept modular monolith, and one or two parts move out because their need is truly different.
Start with the need, and count the cost before you build: {{kjv:Luke 14:28}} If you need cleaner lines in the code, strengthen the fence inside. If you need different behavior while running, then consider carrying that line across the network, and keep the agreement when you do.`,
  `OUR OWN HOUSE, MEASURED, NOT PAINTED. This app is built and shipped as one unit; a change that passes its checks is released whole. In June this house wrote down its shape: a small shell, holding sign-in, roles, the shared design and the data layer, with feature modules plugged into it, each owning its own screens, logic and tests. That decision refused both one tangled program and a scatter of separate ones. In this lesson's words, it chose the modular monolith.
And the line is enforced, not hoped for. A gate runs on every change and checks more than fifteen hundred feature files: the shell's list of screens may not pull in any screen directly, and no feature may reach back into the shell. The shell itself has shrunk from more than nine thousand lines when that decision was written to about five thousand today.
The gate allows two old exceptions, each named, where a feature still borrows from the shell. There had been three. While this lesson was written, one was found stale: that feature no longer reached back, so its allowance would have let a new reach pass. It was removed, and the gate now fails whenever an allowance outlives its reason.
The home server is where this house does carry lines across the network. More than thirty folders of services live there. More than twenty doors in the app lead to them, all through one shared doorway, which answers a silent server with an honest error naming the door instead of an empty page. Once, one such door was missing at one address, and uploads went nowhere while the screen showed an empty list. That is the cost of distance, met in this house.
And where the need is truly different, the house splits on purpose. Four services on the graphics machine, for speech, voices, images and a local model, each reserve a graphics card. They live on their own machine because their need is different. That is Gilead.
Two edges are left open, and named. The June decision also said features should not reach into one another's insides; the gate does not check that yet, and which imports between features are shared parts and which are reaching has not been sorted. And the shared doorway sets no time limit of its own, so how long it waits for a silent server is not measured.`,
  `WHAT IS NEW HERE. One teaching, one lesson. Weeks one hundred, eighty-three, twenty-seven, eighty-eight and seventy teach containers, all-or-nothing records, the joints of a field, machines kept in step, and teams over against their own houses. This week asks what none of them does: must a line in the code also become a line across the network?`,
  `THE BRIGHT LINE. A well-drawn boundary is good stewardship. It is not what holds the house up. {{kjv:Psalms 127:1}} We draw the lines with Wisdom, enforce them with Understanding, and count the cost with Knowledge, and we never mistake an architecture for the Builder.`,
  `IT IS HIS HAND. The tabernacle was one because its pattern came from One. And the Church is one the same way, not because its members are the same, but because they are joined to the Head: {{kjv:Ephesians 4:16}} Every joint supplies something; every part works in its measure; the whole grows in love. He is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands for ever, {{kjv:Hebrews 1:8}} the One by whom all things consist. {{kjv:Colossians 1:17}}`,
  `FOUR THINGS FOR THE HOUSE. One: keep each part's work its own, and let parts meet only at agreed doors. Two: enforce the lines with a check that fails, not with a folder and a hope, and remove an exception when its reason is gone. Three: carry a line across the network only when a part's need is truly different, and count the cost of distance first. Four: when you do separate, keep the agreement: safe retries, honest errors, compensating steps, and messages you can trace.`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
WHO SENT THIS. Darrell sent us a letter about computers. He wrote one word on top. The word was Lessons. The letter asked a good question. When you build a big program in parts, should the parts live together or apart?
THE WORD FIRST. Long ago Yahweh told Moses how to build a holy tent. It was called the tabernacle. It had ten big curtains. Each curtain was made on its own. Then the curtains were joined. They used little loops and gold hooks. When the work was done, the Bible says this. {{kjv:Exodus 36:13}} Many curtains. One tent.
The curtains did not grab each other just anywhere. They met at one edge, loop to loop. {{kjv:Exodus 26:5}} Each one had its own place to hook on.
Later, two of the tribes had lots and lots of cows. They found land that was just right for cows. {{kjv:Numbers 32:1}} So they got land of their own, across the river. But they did not leave the family. They promised to help the others. {{kjv:Numbers 32:17}} They lived apart. They still kept their word.
Many parts, one tent. Apart for a good reason, and still one family. Keep those two pictures in your mind.
ONE PIECE. Some computer programs are built as one piece. People call that a monolith. You fix it and send it out all at once. That is easy in some ways. One part can talk to another part right away. Nothing gets lost on the way.
A TANGLE. But a big program can get messy. One part grabs things that belong to another part. Then you fix one thing and three things break. It is like a messy toy box. The blocks and the crayons and the puzzle pieces are all mixed up. You can not find anything.
The Bible has a rule about fences. {{kjv:Proverbs 22:28}} A landmark is a big stone at the edge of a field. It shows where your field stops. Do not move it. A program needs lines like that too. Each part keeps to its own side.
PARTS WITH FENCES. So here is a smart way. Keep one program, but give it parts with fences. Each part has its own job. One part keeps the toys. One part keeps the orders. One part keeps the money. If one part needs something, it asks at the door. It does not reach over the fence. That is like the loops on the curtains. Each curtain hooks on at its own edge. And a checker can watch the fences. If someone climbs over, the checker says stop.
PARTS FAR APART. Some people split a program into many little programs. Each one lives on its own. They send messages back and forth. That can be good. A part that works very hard can get its own big computer. But messages can get lost. A message can come too late. A message can even come twice.
In the Bible, a runner came to King David with news. But he did not know the answer. {{kjv:2 Samuel 18:29}} He saw a big noise. He did not know what it was. A computer message can be like that. It comes back, but it does not say if the job got done.
So the far-apart parts must agree first. {{kjv:Amos 3:3}} They agree on how to talk. They agree on what to do if a message gets lost.
PUTTING IT BACK. Sometimes one step works and the next step does not. Then you must undo the first step. Joseph's brothers found money in their bags. It was not supposed to be there. Their dad said to take it back. {{kjv:Genesis 43:12}} Taking it back is a new step. It fixes what should not stay.
THE WORST MIX. Here is the worst way of all. Some people split the program far apart. But the parts still need each other all the time. Then they get all the trouble of being far apart. And they get none of the good. The Bible says it is better to have a little with peace. {{kjv:Ecclesiastes 4:6}} One hand full and quiet is better than two hands full and tired.
A STORY ABOUT A KITCHEN. Think about a kitchen at church. Everyone cooks there on Sunday. If nobody has a shelf, the cups get lost. The pots get mixed up. Lunch is late. Is the kitchen too small? No. It just has no lines. Give each team its own shelf. Hang a paper by the door. If you need a pot from another team, write it down and ask. Now lunch is on time. You did not need a new kitchen. You needed good lines. And if one group needs a big oven that the others do not, maybe that group gets a place of its own.
COUNT FIRST. So how do you choose? Count the cost first. {{kjv:Luke 14:28}} Keep parts together with good fences. Only move a part far away if it really needs to be different. Moving far away costs a lot. Messages must go back and forth. Someone must watch them. So do not move just because it looks grown up.
OUR OWN HOUSE. Our app is shipped as one piece. Inside, it has many parts with fences. A checker looks at the fences every time we change the app. This week we found an old rule that did not fit anymore. We took it out. Now the checker is stricter. Some of our helpers live far away on a home computer. When that computer does not answer, our app tells the truth. It does not pretend. Four helpers need a special picture card in the computer. So they live on their own computer. That is like the cows getting their own land.
YAHWEH BUILDS THE HOUSE. Good fences are good. But fences do not keep us safe. {{kjv:Psalms 127:1}} Yahweh builds the house. Yahweh keeps the city.
JESUS IS THE LAMB. Jesus joins all of His people together, like one body. {{kjv:Ephesians 4:16}} Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} {{kjv:John 3:16}} His throne lasts forever. {{kjv:Hebrews 1:8}} He holds everything together. {{kjv:Colossians 1:17}}
FOUR THINGS TO DO. Keep each job in its own place. Ask at the door. Only move far away when you really need to. And keep your word, like the two tribes did.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter about how big programs are built, with one word on top: Lessons. It asked a sharp question. When you split a program into parts, do those parts also need to live apart, on different machines, talking over a network?
THE WORD FIRST. Yahweh gave Moses the pattern for the tabernacle, a holy tent made of many parts. Ten curtains were each woven on their own. They were joined with loops and gold clasps, and the record says: {{kjv:Exodus 36:13}} Many pieces, one tent. And they joined only at one edge: {{kjv:Exodus 26:5}} Every curtain knew exactly where it met the next one.
Years later, two tribes had more cattle than they could count. They saw land made for cattle: {{kjv:Numbers 32:1}} Their need was different from everyone else's, so they got land of their own. But they promised to stay part of the people: {{kjv:Numbers 32:17}} Apart, and still bound by their word.
ONE PIECE. A monolith is a program built and shipped as one piece. That word is about how it ships, not how neat it is inside. It has real perks. Parts talk to each other directly, with no network in between. You can track a bug through one program. And a few database changes can all succeed or all fail together. The downside is that everything ships at once. Your small fix waits on someone else's big change.
THE REAL PROBLEM. As a program grows, the lines inside it can wear away. The ordering code writes straight into the stock records. Everyone grabs everyone's pieces because it is faster. Then one change breaks three things. People blame the monolith, but the real problem is that the parts were never kept apart. The Word has a rule for that: {{kjv:Proverbs 22:28}} A landmark marks where one field ends. It only helps if nobody moves it.
PARTS WITH FENCES. The newsletter's middle way is the modular monolith. Still one program, still shipped as one piece. But each part owns its own job and offers the others one small door. If ordering needs stock held, it asks the stock part, instead of reaching into its records. Here is the key: folders are not fences. If nothing stops someone from reaching across, the mess comes back. The lines only count when they are enforced, so a check fails the build when someone crosses them.
PARTS FAR APART. Microservices take the same parts and make each one its own program, with its own data, shipped on its own, talking over the network. That brings real freedom. One part can update without the others. A hungry part can get more machines by itself. A part that needs a graphics card can live where the graphics cards are. That is the tribes with the cattle: a different need, a different land.
WHAT DISTANCE COSTS. Across a network, a request can time out. A service can be down. A retry can do the same job twice. In the Word, a runner reached King David first and still could not say what happened: {{kjv:2 Samuel 18:29}} That is a timeout. The answer came, but not the news. So services must agree ahead of time: {{kjv:Amos 3:3}} They agree that sending something twice is safe. They agree on what an error looks like.
UNDOING A STEP. Ordering something means three steps: make the order, hold the stock, take the payment. In one program, that can be one all-or-nothing change. Across three services, it cannot. So if the payment fails, a new step must release the stock. Joseph's brothers found money in their bags that should not have been there, and their father said: {{kjv:Genesis 43:12}} Carry it back. A finished step is undone by a new one.
THE WORST MIX. The newsletter calls this the worst outcome: splitting into many services that still change together and still need each other for every request. That is a distributed monolith, all the costs of distance and none of the freedom. {{kjv:Ecclesiastes 4:6}} Two hands full of trouble, and no quiet.
HOW TO CHOOSE. These shapes are not levels you graduate through. Most of a program can stay in one well-fenced piece, with only a few parts split out because they truly need to be different. Count the cost before you build: {{kjv:Luke 14:28}}
WHERE THE LINE GOES. So here is the order. First, give each part of the program its own job and one small door. Second, add a checker that stops anyone who reaches over the fence. Third, only if one part truly needs something the others do not, like a graphics card or its own update schedule, move that one part out. Most programs never need step three for most of their parts.
YOUR GROUP PROJECT. You already know this. A group project can be split so each person owns one section. That works when each section has a clear edge and you agree on how they fit. It falls apart when everyone keeps editing everyone else's slides, or when nobody can finish until all five people answer a text. Splitting up only helps when the parts can really move on their own. And if they cannot, it is better to sit at one table. One more thing. Somebody should own the shared parts, like the title slide and the final check. A project with no owner for the joints falls apart at the joints, even when every section is good.
WHY THE TIMEOUT IS TRICKY. Think about texting a friend to ask them to buy two tickets. You hit send. Nothing comes back. Did they get it? Did they buy the tickets? If you text again, will they buy four? That is the exact problem a program has across a network. The fix is to agree ahead of time. You both agree that the same message sent twice still means two tickets. Programmers call that safe to repeat. And you agree that if something goes wrong, the friend says so plainly instead of going quiet.
OUR OWN HOUSE. We checked our own files. The app ships as one piece. In June this house chose a small shell with feature parts plugged into it, so it is a modular monolith. A checker runs on every change and fails if a part reaches back into the shell. This week it found an old exception that no longer fit and we removed it, so the fence is tighter. The shell is about half the size it was in June. Our home server runs separate services, reached over the network through one shared doorway that gives an honest error when the server is silent. And four services sit on their own machine because they need graphics cards. That is our Gilead.
THE BRIGHT LINE. Good boundaries are good work. They are not what holds us up. {{kjv:Psalms 127:1}} Yahweh builds the house.
IT IS HIS HAND. The Church is one body, joined to Jesus: {{kjv:Ephesians 4:16}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne lasts forever, {{kjv:Hebrews 1:8}} the One who holds all things together. {{kjv:Colossians 1:17}}
FOUR THINGS. Give each part its own job. Let parts meet only at agreed doors. Split a part off only when its need is truly different. And when you split, keep the agreement.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
WHO SENT THIS. Darrell forwarded a system design newsletter with one word above it: Lessons. It reframed an old argument. The question is not monolith or microservices. The question is whether your module boundaries also need to become deployment boundaries.
THE WORD FIRST. The tabernacle was built from many separate parts. Ten curtains were woven one by one and joined with loops and gold clasps: {{kjv:Exodus 36:13}} Distinct pieces, one structure, raised and carried as one. The joints were specified exactly: {{kjv:Exodus 26:5}} Curtains met only along one edge, loop to loop. No curtain stitched itself to another wherever it liked.
Later two tribes asked for land east of the Jordan, because their need was different: {{kjv:Numbers 32:1}} Moses agreed, on one condition. They kept their word to the rest: {{kjv:Numbers 32:17}} Separate land. Same people. A promise that held across the river.
WHAT A MONOLITH IS. A monolith is built and deployed as one unit. The word describes shipping, not structure. A monolith can be a tangle or it can be cleanly divided. Its strengths are real. Calls stay in-process, with no network hop. Debugging follows one request through one app. Several database writes can share one local transaction. You build, test and release one thing. The cost is deployment coupling. Unrelated changes ship together and fail together.
COUPLING IS THE REAL PROBLEM. As apps grow, internal lines erode. Orders reaches into Payments. Inventory edits Catalog tables. Shared classes spread everywhere. Then one change ripples through the whole system. That is coupling, and it is not solved by redeploying. The Word names the fix: {{kjv:Proverbs 22:28}} A boundary only works if it stays put.
THE MODULAR MONOLITH. Keep one deployment, but enforce the modules. Each one owns its data and logic and exposes a small public interface. Ordering does not update Inventory's tables just because they share a database. It calls Inventory's reserve method instead. And folders are not boundaries. If nothing fails when someone crosses a line, the line is decoration. Enforce it with a check that breaks the build. You get logical separation without physical separation. Calls stay in-process. One local transaction can still cover a workflow.
MICROSERVICES. Now each module becomes its own service, with its own runtime, data and deploys, talking over APIs or messages. You gain independent deploys, independent scaling, freedom of tools, fault isolation and team ownership. Scaling is the clearest case. If recommendations need ten times the compute, or need GPUs while everything else runs on plain machines, give them their own service. That is Gilead: a genuinely different need.
THE COST OF THE NETWORK. A function call becomes a network request. Requests time out. Services go down. Retries can run twice. Messages arrive late. The Word has a timeout in it: {{kjv:2 Samuel 18:29}} The runner arrived, and nobody knew if the work was done. So services must agree on the contract up front: {{kjv:Amos 3:3}} That agreement means idempotent requests, so a repeat does nothing new. It means clear error shapes, and tracing across every hop.
SAGAS. Placing an order means create the order, reserve the stock, record the payment. In one database, that is one ACID transaction. Across three services with three databases, it is a saga. Each step commits alone, and a failure later triggers compensating steps earlier. Reserved stock gets released when payment fails. Joseph's father put it this way: {{kjv:Genesis 43:12}} Do not pretend the step never happened. Carry it back with a new one.
THE DISTRIBUTED MONOLITH. The newsletter calls this the worst outcome. Twenty services that must deploy together, share schemas, chain five calls per request, and fail in a cascade. All of the network's costs, none of its independence. {{kjv:Ecclesiastes 4:6}} Both hands full.
CHOOSING. These are not maturity levels. A common path is monolith, then modular monolith, then selective services. Selective is the key word. Count the cost first: {{kjv:Luke 14:28}} Need cleaner code? Strengthen the module boundary. Need different runtime behavior? Then consider the network boundary.
THE FOUR QUESTIONS. Before you split a part off, ask four questions. Does it need to deploy on a different schedule? Does it need to scale differently? Does it need different hardware or tools? Does a different team own it? If every answer is no, keep it inside, behind a strong module boundary. If one answer is yes and it matters, that part may have earned its own service.
A BUILD YOU MIGHT MAKE. Say you and two friends build a study app. One makes the flashcards, one makes the planner, one makes the sign-in. Keep it one app at first. Give each part its own folder and its own small set of functions the others may call. Add a lint rule that fails if the planner imports flashcard internals. Later, if the flashcards need heavy AI on a GPU, split that one part out. The rest stays home. When you split it, write down the contract first. What does the planner send? What does the flashcard service send back? What happens if it does not answer in two seconds? What if the same request arrives twice? Agree on those, test them, and only then flip the switch.
HOW TO SPOT THE WORST MIX. Run five quick tests on any split system. Does changing one service force changes in others? Do services read each other's tables? Does one request wait on a long chain of calls? Does a shared library update rebuild everything? Does one failure cascade? Each yes is a sign of a distributed monolith. The fix is not always more services. Often it is fewer, with stronger lines inside. Sometimes the honest move is to fold services back together.
OUR OWN HOUSE. We measured our own repo. The app ships as one unit. In June this house chose a small shell plus feature modules, which is a modular monolith. A gate checks more than fifteen hundred feature files on every change. It fails if the shell's screen list pulls in a screen directly, or if a feature reaches back into the shell. Two old exceptions are named. A third was stale, and we removed it this week. Now the gate fails on any stale exception. The shell has shrunk from over nine thousand lines to about five thousand. Across the network, the app reaches the home server through more than twenty routes over one shared proxy. That proxy returns an honest error when the server is silent. And four GPU services live on their own machine. The gap we name plainly: the gate does not yet check whether features reach into each other. The proxy sets no timeout of its own.
THE BRIGHT LINE. Architecture is stewardship, not salvation. {{kjv:Psalms 127:1}} Yahweh builds the house.
IT IS HIS HAND. The Body is one because it is joined to the Head: {{kjv:Ephesians 4:16}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands forever, {{kjv:Hebrews 1:8}} the One in whom all things hold together. {{kjv:Colossians 1:17}}
FOUR THINGS. Own your module and expose a small door. Enforce boundaries with a check that fails. Split across the network only for a genuinely different need. When you split, keep the contract: safe retries, honest errors, compensation, tracing.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter on the design of large computer systems, with the single word Lessons written above it. The newsletter set aside a familiar quarrel among builders of software and asked a better question: when a program is divided into parts, must those parts also be separated into different programs, communicating across a network?
THE WORD FIRST. The tabernacle Yahweh commanded was made of many parts. Ten curtains were woven separately, each to its own measure, and joined by loops and clasps of gold; and when the craftsmen had finished, the record states: {{kjv:Exodus 36:13}} The parts remained distinct, yet the dwelling was one, raised together and carried together. Nor was the joining left to the workmen's convenience: {{kjv:Exodus 26:5}} The curtains met only where the pattern appointed, along a single edge, loop answering to loop.
Many years afterward, on the threshold of the promised land, two tribes requested an inheritance of their own: {{kjv:Numbers 32:1}} Their need was genuine and it was particular to them, and Moses granted it. Yet the separation was conditioned upon a promise faithfully kept: {{kjv:Numbers 32:17}} They were given separate land and remained one people, bound by their word across the river.
WHAT A MONOLITH IS. A monolith is a program that is built and released as a single unit. The term describes the manner of its release, not the order within it. A monolith may be a tangle in which every part reaches into every other, or it may be carefully divided; it remains a monolith because its parts are released together. Its advantages are considerable. One part calls another directly, within the same program. A difficulty can be traced through a single application. Several changes to the records can succeed or fail together as one transaction. There is one thing to build, test and release. Its cost is that everything is released together, and an unrelated alteration may be held back by, or fail with, another.
WHEN THE BOUNDARIES WEAR AWAY. As a program grows, its internal divisions may erode. The ordering portion writes directly into the payment records; one department edits another's tables; shared pieces are borrowed for convenience. A small change then disturbs several others, and no one can alter anything without understanding everything. The program as a whole is blamed, but the deeper fault is that the divisions were never kept. The ancient counsel applies: {{kjv:Proverbs 22:28}} A landmark preserves a boundary only while it remains where it was set.
THE MODULAR MONOLITH. The newsletter commends a middle course. The program is still released as one unit, but each part owns its own work and records, and offers the others only a small, agreed entrance. When ordering requires stock to be set aside, it asks the inventory portion to do so through that entrance, rather than altering inventory's records because the database happens to permit it. The newsletter's most important caution follows: divisions that exist only as folders are not divisions at all, for nothing prevents a hurried hand from reaching across them. A boundary becomes real when a check refuses any change that crosses it. The parts then remain distinct without being distant: they still call one another within one program, still release together, and may still share one transaction when the work requires it.
MICROSERVICES. A further step makes each part a program of its own, usually with its own records, released independently and communicating across the network. The gains are real: one part may be released without the others, a heavily used part may be given more machines by itself, a part may use different tools where there is good reason, a failing part may falter without bringing down the rest, and different teams may own different parts. The clearest case is growth. If one function consumes most of the computing, or requires machines with graphics processors while the remainder runs on ordinary equipment, it is sensible to give it a place of its own. That is the land of Gilead: a genuinely different need, met by a genuinely separate place.
THE COST OF DISTANCE. Across a network, a request may go unanswered, a service may be unavailable, a repeated request may perform the same work twice, and messages may arrive late or out of order. Scripture records a messenger who arrived first and could not report the outcome: {{kjv:2 Samuel 18:29}} An answer without news is precisely what a builder faces when a request times out; it is not known whether the work was done. Hence the parts must agree beforehand: {{kjv:Amos 3:3}} Such agreement includes requests that may safely be repeated, plain and honest errors, and the ability to trace a single request through every service it touches.
The records change also. Placing an order requires creating it, setting aside the stock and recording the payment. Within one program and one database these may form a single transaction. Divided among three services and three databases, that single transaction no longer exists. Each step is committed separately, and if a later step fails, an earlier one must be reversed by a further step designed for the purpose. Jacob's counsel to his sons fits the case: {{kjv:Genesis 43:12}} What ought not to stand is not concealed or forgotten; it is deliberately carried back.
THE DISTRIBUTED MONOLITH. In the newsletter's judgment, the worst arrangement is to bear the costs of distance and receive none of its liberty: many services that must still change together, release together, share the same records, and depend upon one another at every step. It is one tangled system with a network in the middle of it. The Preacher weighed such a bargain: {{kjv:Ecclesiastes 4:6}}
CHOOSING THE BOUNDARY. These arrangements are not grades of maturity through which every program must pass. A common progression runs from a monolith, to a modular monolith, to a few services separated deliberately. Most of the work may remain within one well-ordered program while one or two parts are moved out because their requirements truly differ. The cost should be reckoned first: {{kjv:Luke 14:28}} Where cleaner order is needed within the code, strengthen the boundary within. Where different behavior is needed while running, consider carrying that boundary across the network, and keep faith with the agreement when it is done.
AN ILLUSTRATION FROM ORDINARY LIFE. A family business may keep its accounts, its orders and its correspondence under one roof, each in its own room with its own keeper, and the household runs well. Opening a second location makes sense when a particular trade genuinely requires a different place, such as a workshop that needs heavy equipment. But if every decision at the second location must still be telephoned back to the first and approved, the family has gained a second rent and a longer day, and no freedom.
OUR OWN HOUSE. The house's own files were examined. The app is built and released as one unit. In June the house recorded its chosen shape: a small shell, holding sign-in, roles, the shared design and the data layer, with feature modules joined to it, each owning its own screens and logic. That is the modular monolith. The boundary is enforced. A gate examines more than fifteen hundred feature files on every change and refuses a change if the shell's list of screens draws one in directly, or if a feature reaches back into the shell. Two older exceptions are named and dated. A third was found stale while this lesson was prepared and was removed, and the gate now fails whenever an exception outlives its reason. The shell has diminished from more than nine thousand lines to about five thousand. Across the network, the app reaches the home server by more than twenty routes through one shared doorway, which returns an honest error naming the route when the server does not answer. And four services that require graphics processors are kept on a machine of their own. What remains unexamined is whether the features keep out of one another's internal workings, which the gate does not yet check. The length of time the doorway waits for a silent server is likewise unexamined.
THE BRIGHT LINE. All of this is faithful stewardship, and none of it is the foundation. {{kjv:Psalms 127:1}} The builder is right to draw and keep his lines, and it is Yahweh who builds the house.
IT IS HIS HAND. The tabernacle was one because its pattern came from One, and the Church is one because its members are joined to the Head: {{kjv:Ephesians 4:16}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son whom the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne endures for ever, {{kjv:Hebrews 1:8}} and the One in whom all things consist. {{kjv:Colossians 1:17}}
FOUR THINGS FOR THE HOUSE. Let each part keep its own work and meet the others only at agreed entrances. Enforce the boundaries with a check, and remove an exception when its reason is gone. Separate a part across the network only when its need is truly different, and reckon the cost first. And where parts are separated, keep the agreement faithfully.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a system design newsletter with ONE WORD typed above it: Lessons. It asked whether the lines inside a program must also become lines across the network.
THE WORD FIRST. Exodus 36:13 opens the hour - many curtains coupled with taches, so it became one tabernacle - with Numbers 32:1 beside it - two tribes whose need was truly different, given land of their own and still bound by their word. {{kjv:Exodus 36:13}} {{kjv:Numbers 32:1}}
THE TEACHING. A monolith ships as one unit; its real trouble is usually coupling, not shipping. A modular monolith keeps one release but enforces the lines between its parts, which meet only at agreed doors. Microservices move a line across the network, buying independent release and growth at the price of timeouts, retries, sagas and operations. A distributed monolith pays that price and gets no freedom. So draw the line inside first, and carry it across the network only where a part's need is genuinely different.
THE BRIGHT LINE. No architecture builds the house. {{kjv:Psalms 127:1}}
THE TIERS. ESTABLISHED: one-unit release, network failure, the limits of one transaction. REPORTED, the newsletter's view: the distributed monolith as the worst outcome. MEASURED: this app ships as one unit with enforced module lines; a stale exception was removed; more than twenty routes reach the home server through one doorway; four GPU services stand apart. STILL OPEN: whether features reach into one another; how long that doorway waits. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 103, because a house that builds its own systems decides its own boundaries.
CLOSE. {{kjv:Ephesians 4:16}} Jesus, the Lamb of Yahweh and the Eternal Son, is the Head the whole body is joined to.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 103 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One thing you keep together that works because it is together. One thing you separated that still cannot move without the other. One agreement you need to make before you split anything else. {{kjv:Exodus 36:13}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Exodus 36:13}} {{kjv:Numbers 32:1}} {{kjv:Exodus 26:5}} {{kjv:Proverbs 22:28}} {{kjv:Numbers 32:17}} {{kjv:Amos 3:3}} {{kjv:Ecclesiastes 4:6}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own work.
First, read Exodus 26:1-6 and Exodus 36:8-13. Mark where the curtains were allowed to meet, and what the record says they became. Write one sentence on something in your life that works because its parts are distinct and joined.
Second, read Numbers 32:1-22. Write down why the two tribes asked for separate land, and what Moses required before he said yes.
Third, read Genesis 43:11-15. Write down what Jacob told his sons to carry back, and why.
And one verification reading, because this course works this way. That a monolith ships as one unit and a network call can fail or repeat is established. That the distributed monolith is the worst outcome is the newsletter's view. Our own app's shape is measured from our files. Whether our features reach into one another is still open.`,
    plan: `PLAN. Decide four steps before the week starts, and decide who hears them.
One: the parts. List the parts of one system you keep, at work, at church or at home, and what each one owns.
Two: the doors. For two of those parts, name the one agreed way they should meet.
Three: the line. Name one place a part reaches across a line it should not, and how you would make that line hold.
Four: the cost. Name one thing you are tempted to split apart, and write what the distance would cost before you do it.
Then name the person who will ask you about all four on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Fix one crossing: move one thing back behind its own line, or write down the door it should use.
Teach the verse at a meal: so it became one tabernacle. Ask a child what in your house works best together and what works best apart.
At the end of the week, answer three questions to the person who is asking. What did you keep together? What did you keep apart, and why? What agreement did you make?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lessons, over a system design newsletter, answered from the Word.`,
    `The hour opened in the tabernacle, Exodus 36:13, before any word about software.`,
    `Exodus 26:5: parts that meet only where the pattern says, loop to loop.`,
    `Numbers 32:1 and 32:17: a part separated for a genuinely different need, still bound by its word.`,
    `A monolith taught as a way of shipping, not a judgment of tidiness.`,
    `Coupling named as the usual trouble, and the moved landmark of Proverbs 22:28.`,
    `The modular monolith: enforced lines, small doors, one release.`,
    `Microservices: the freedom of distance, and its price in timeouts and retries (2 Samuel 18:29; Amos 3:3).`,
    `Sagas and compensating steps, carried back on purpose (Genesis 43:12).`,
    `The distributed monolith: both hands full (Ecclesiastes 4:6).`,
    `Selective separation, with the cost counted first (Luke 14:28).`,
    `Our own app measured: one release, an enforced module gate, a stale exception removed, one doorway to the home server, four GPU services apart.`,
    `Jesus confessed as the Head the whole body is joined to, the Lamb of Yahweh and the Eternal Son (Ephesians 4:16).`,
    `The established, the reported, the measured and the still open told apart in every reader place, with a dated re-review.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Exodus 26:5',
      title: 'The church kitchen',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A church kitchen fed the whole congregation every Sunday, and for years it was a cheerful mess. Whoever came in first used whatever they found. The coffee team borrowed the soup pots. The bakers used the coffee team's measuring cups. By noon nobody could find anything, and somebody always blamed the kitchen for being too small.
A retired cook offered to help. She did not ask for a bigger kitchen. She labeled one shelf for each team and hung one clipboard by the door, where anyone who needed another team's things wrote a note and asked. The first month people grumbled. The second month the soup came out on time.
Then the youth group asked for a kitchen of their own for their Friday meals. The deacons almost said yes. The cook asked one question first: will you need the same pots and the same Sunday schedule? They would. So the youth got a shelf and a line on the clipboard, and the money for a second kitchen went to the food pantry. The cook said afterward that the kitchen had never been too small. It had just never had any lines in it.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Ecclesiastes 4:6',
      title: 'Twelve programs and one Friday',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A small company had one program that took its orders. It worked, but it was tangled, and a consultant told the owner that modern companies split their programs into many small services. Within a year there were twelve.
On a Friday afternoon, a change to how customer names were stored went out. Three of the twelve services read those names straight from the same table. All three broke at once. The orders service waited on the pricing service, which waited on the customer service, so orders stopped too. The one developer who understood all twelve spent the night reading logs from twelve places to find one cause.
On Monday the owner asked a plain question: what have the twelve let us do that the one could not? Nobody could name anything. They still changed together, shipped together and failed together. Over the next season the company folded most of the services back into one program, with firm lines inside it, and kept only the one that sent invoices on its own schedule. The developer said later that they had paid for distance and never received any freedom.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What does Exodus 36:13 say the many curtains became when they were coupled with the taches?',
        options: ['Ten separate tents', 'One tabernacle', 'A wall'],
        answer: 1,
        explain:
          'The curtains stayed distinct pieces, joined at agreed places, and became one tabernacle, raised and carried together. That is the picture of a modular monolith.',
      },
      {
        q: 'What does the word monolith actually describe?',
        options: ['That the code is messy', 'That the program is built and deployed as one unit', 'That the program is old'],
        answer: 1,
        explain:
          'Monolith describes how a program ships. A monolith can be a tangle or it can be cleanly divided inside; it is a monolith because it is released together.',
      },
      {
        q: 'According to the newsletter, what is often the deeper problem when a growing monolith becomes hard to change?',
        options: ['Coupling: parts reaching into each other', 'Too few servers', 'The programming language'],
        answer: 0,
        explain:
          'When Ordering writes Inventory’s tables and everyone borrows everyone’s code, the lines are gone. Like a moved landmark (Proverbs 22:28), a line no one keeps is no line at all.',
      },
      {
        q: 'What makes a modular monolith real rather than just organized folders?',
        options: ['Its boundaries are enforced, so crossing them fails a check', 'It has more folders', 'It runs on more machines'],
        answer: 0,
        explain:
          'If nothing stops a hurried hand from reaching across, the code only looks divided. A check that fails on a crossing makes the line hold, while the program still ships as one.',
      },
      {
        q: 'Why did the tribes of Reuben and Gad ask for land of their own in Numbers 32:1?',
        options: ['They were angry with Moses', 'They had a great multitude of cattle and the land was a place for cattle', 'They wanted to leave Israel'],
        answer: 1,
        explain:
          'Their need was genuinely different, and they kept their word to the rest (Numbers 32:17). A service split out for a truly different need, such as a graphics card, is Gilead.',
      },
      {
        q: 'What does a timeout across a network leave you not knowing?',
        options: ['The time of day', 'Whether the work on the other side was done', 'The name of the server'],
        answer: 1,
        explain:
          'Like the runner in 2 Samuel 18:29 who saw a great tumult and knew not what it was, a timeout returns no news. That is why requests must be safe to repeat.',
      },
      {
        q: 'What is a saga?',
        options: [
          'One transaction across every database at once',
          'A chain of steps each committed on its own, with compensating steps that undo earlier ones if a later one fails',
          'A very long log file',
        ],
        answer: 1,
        explain:
          'Across separate databases there is no single transaction. If the stock was held and the payment failed, a new step releases the stock, carried back on purpose like the money in Genesis 43:12.',
      },
      {
        q: 'What is a distributed monolith?',
        options: [
          'A monolith that runs on many copies behind a load balancer',
          'Many services that still change, deploy and fail together, paying the network’s costs without its freedom',
          'A program with no database',
        ],
        answer: 1,
        explain:
          'The newsletter calls it the worst outcome: both hands full with travail (Ecclesiastes 4:6), with none of the quiet independence was supposed to buy.',
      },
      {
        q: 'What is the key word in the path monolith, modular monolith, selective microservices?',
        options: ['Selective', 'Monolith', 'Modern'],
        answer: 0,
        explain:
          'Most of the work can stay in a well-fenced program. Only the few parts whose need is truly different move out, with the cost counted first (Luke 14:28).',
      },
      {
        q: 'According to Psalms 127:1, what is the bright line over all of this?',
        options: [
          'A good architecture keeps the house standing',
          'Unless Yahweh builds the house, the builders labor in vain',
          'More services make a system safe',
        ],
        answer: 1,
        explain:
          'Drawing and keeping boundaries is good stewardship. It is Yahweh who builds the house, and Jesus is the Head the whole body is joined to (Ephesians 4:16).',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Exodus 36:13 and Numbers 32:1 aloud before you say one word about any computer. Then hold up a set of building blocks snapped together and ask the room: is this one thing, or many?
MINUTES 0 TO 12 - THE TABERNACLE AND GILEAD. Exodus 36:13 and Exodus 26:5: many parts, joined only at agreed edges, one tabernacle. Numbers 32:1 and 32:17: a part separated for a genuinely different need, still bound by its word.
MINUTES 12 TO 24 - THE MONOLITH AND THE TANGLE. What a monolith is, and what it is not. Coupling as the usual trouble. Proverbs 22:28 for the line that must stay put.
MINUTES 24 TO 36 - THE MODULAR MONOLITH AND MICROSERVICES. Enforced lines and small doors in one release. Then the line moved across the network, and what that buys.
MINUTES 36 TO 48 - THE COST AND THE WORST MIX. Timeouts and retries (2 Samuel 18:29; Amos 3:3). Sagas and compensating steps (Genesis 43:12). The distributed monolith (Ecclesiastes 4:6). Selective separation (Luke 14:28).
MINUTES 48 TO 60 - OUR HOUSE AND HIS HAND. Our own app's measured shape and its two open edges. Psalms 127:1 for the bright line. Ephesians 4:16, John 1:29, John 3:16, Hebrews 1:8 and Colossians 1:17. Give the four household habits and the week's assignment.
WHAT NOT TO DO. Do not teach microservices as the grown-up shape and a monolith as the beginner's; the newsletter says plainly they are not levels of maturity. Do not state the newsletter's judgments as measured; they are its view. Do not claim our features keep out of one another; that is still open. Do not teach moving into management, a failing AI project, connecting old systems, a language flaw, pay or the jobs outlook here; those are other lessons. Do not let the machinery stand over the Word; the Word frames the hour.`,
    talkingPoints: [
      `So it became one tabernacle (Exodus 36:13).`,
      `The loops may take hold one of another, at one edge (Exodus 26:5).`,
      `A place for cattle: a genuinely different need (Numbers 32:1).`,
      `Separate land, and still armed with their brethren (Numbers 32:17).`,
      `A monolith describes how it ships, not how tidy it is.`,
      `Remove not the ancient landmark: lines that stay put (Proverbs 22:28).`,
      `The modular monolith: enforced lines, small doors, one release.`,
      `A timeout is a runner who knew not what it was (2 Samuel 18:29).`,
      `Can two walk together, except they be agreed (Amos 3:3).`,
      `Carry it again in your hand: the compensating step (Genesis 43:12).`,
      `Both hands full with travail: the distributed monolith (Ecclesiastes 4:6).`,
      `Except Yahweh build the house (Psalms 127:1); the whole body fitly joined together (Ephesians 4:16).`,
    ],
    discussionPrompts: [
      `What in your life works because its parts are distinct and joined at agreed places?`,
      `Where have you blamed the size of something when the real trouble was that nobody kept the lines?`,
      `What part of your work has a genuinely different need from the rest?`,
      `What have you separated that still cannot move without the other?`,
      `What agreement should you make before you split anything else apart?`,
      `How does Ephesians 4:16 change what it means for many parts to be one?`,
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
console.log(`sov103: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov103: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov103: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov103: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov103: refusing to splice a lesson that fails the four-band ladder');
}

// -----------------------------------------------------------------------------
// Splice
// -----------------------------------------------------------------------------
const OPEN = 'export const SOVEREIGN_AI_MODULES = [';
let src2 = readFileSync(CATALOG, 'utf8');
let end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
if (end2 < 0) throw new Error('sov103: could not find the end of SOVEREIGN_AI_MODULES');

if (src2.includes(ID)) {
  if (!process.argv.includes('--rebuild')) throw new Error(`sov103: ${ID} is already in the catalog; pass --rebuild to replace it`);
  const from = src2.indexOf(`  {\n    "id": "${ID}"`);
  if (from < 0) throw new Error('sov103: the id is in the file but not as a module literal; refusing to rebuild');
  const withComma = src2.indexOf('\n  },', from);
  const atArrayEnd = src2.indexOf('\n  }\n];', from);
  const ends = [
    withComma >= 0 && withComma < end2 ? { at: withComma, len: '\n  },'.length, back: 0 } : null,
    atArrayEnd >= 0 && atArrayEnd < end2 ? { at: atArrayEnd, len: '\n  }'.length, back: ','.length } : null,
  ]
    .filter(Boolean)
    .sort((a, b) => a.at - b.at);
  if (!ends.length) throw new Error('sov103: could not find the end of the existing block; refusing to rebuild');
  const { at: closeAt, len, back } = ends[0];
  const excised = src2.slice(from, closeAt + len);
  if (excised.split('"id":').length - 1 !== 1) {
    throw new Error(`sov103: the block to excise holds ${excised.split('"id":').length - 1} ids, expected 1; refusing to rebuild`);
  }
  src2 = src2.slice(0, from - back) + src2.slice(closeAt + len);
  end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
  if (end2 < 0) throw new Error('sov103: the array is not closed after excising; refusing to rebuild');
  if (src2.includes(ID)) throw new Error('sov103: the id survived the excision; refusing to rebuild');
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
if (after.length !== before.length + 1) throw new Error(`sov103: week count went ${before.length} -> ${after.length}, expected exactly one more`);
if (before.includes(WEEK)) throw new Error(`sov103: week ${WEEK} is already taken`);
if (after[after.length - 1] !== WEEK) throw new Error(`sov103: week ${WEEK} is not the top of the course after splicing`);
const occurrences = next.split(`"${ID}"`).length - 1;
if (occurrences !== 1) throw new Error(`sov103: the new id appears ${occurrences} times, expected exactly once`);

writeFileSync(CATALOG, next);

const refs = filled.anchor.ref
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);
for (const r of refs) verseText(r);
console.log(`sov103: spliced ${ID}`);
console.log(`sov103: modules ${before.length} -> ${after.length}; top week ${after[after.length - 1]}`);
console.log(`sov103: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
