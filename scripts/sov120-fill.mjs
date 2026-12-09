// =============================================================================
// sov120-fill - build Sovereign A.I. week 120 as its own file (DR-1830)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:Deuteronomy 30:14}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell sent a video link through the app's
// Research page lesson door: a creator's walkthrough of Betelgeuse, an
// experimental fork of llama.cpp that runs a very large mixture-of-experts model
// on a 12 GB graphics card by paging its experts in from an NVMe drive. Row
// c671009b-04ee-4482-b5ef-921cb7f50d67 (research item
// fcc45886-0a1f-4001-bb95-a6b8537cabb4). The NAS fetched the auto-generated
// captions (no minute marks, a machine's hearing); the home builder stopped on
// the row at its retry ceiling (refused for misquoted verses, DR-1646 names the
// row as evidence of that habit). Built here by hand 2026-12-09.
//
// THE NUMBER. Weeks 112 to 119 were reserved and in flight on the build day
// (reserve/sov112 .. reserve/sov119). This build claimed reserve/sov120 with an
// empty lease; HELD names 112..119 so the strict order gates stay red until
// they land, and discharge themselves when they do.
//
// ONE TEACHING, ONE LESSON (DR-0610). No lesson in app/src/lib, docs/decisions
// or any claude/lesson-* branch names Betelgeuse, demand paging or a victim
// cache. Already taught and NAMED, not re-taught: week 84 (the body hath many
// members, DR-1381 era) owns the mixture-of-experts arrangement itself, many
// experts kept and a few called for each word; week 2 owns what a model costs
// to run; week 78 owns counting the cost. NEW HERE: WHERE the members that are
// not called are kept, in three tiers by nearness; the catch a short memory of
// the conversation puts on it; the project's own later pages overturning the
// video; and the license that does not move with the engine.
//
// WORD FIRST (DR-0127 / DR-0282). Deuteronomy 30:14, read through Romans 10:8,
// and Joseph's cities (Genesis 41:35, 36, 48) frame the hour before a word about
// any machine.
//
// TRUST BUT VERIFY (DR-0190 / DR-0100 / DR-0076 section 8). The video is a LEAD.
// Primary sources read 2026-12-09: the project's own README on GitHub, the
// Alpha-Orionis-XS model card and its bundle-manifest.json on Hugging Face, and
// the base model's card (Qwen3.8-Flash-Next). ESTABLISHED from them: 125B
// parameters with 6B activated per token; 48 layers; 512 experts, 10 routed plus
// 1 shared; 262,144 tokens of native context; all 24,576 routed experts kept,
// bytes unchanged, no pruning or requantizing; three model files totaling 68.05
// GB (dense 3.77, n-gram table 28.80, experts 35.48); the measured run held to 12
// GiB of RAM with swap off, context 512, one server slot; the host victim cache
// sits INSIDE that limit; text only. REPORTED by the developer, never re-run by
// us: 22.03 tokens a second warm and 16.80 cold, which the card itself says came
// from DIFFERENT runs and are not one controlled pair; the 0.9 baseline for stock
// llama.cpp is user-reported. WHAT CHECKING CHANGED: the project's current README
// calls the Alpha-Orionis-XS bundle deprecated and unvalidated and has moved to
// another model; the card warns that the engine's MIT license does not relicense
// the weights (Qwen Community License 1.0, with commercial limits) and that the
// development server must not face an untrusted network without authentication.
// The video's summary carried minute marks our caption copy cannot confirm.
// MEASURED in this repository: the household's GPU is an RTX 4070 with 12 GB
// (DR-0053),
// a GPU purchase was deferred until workload data proves VRAM is binding
// (DR-0053), and the voice studio's public road is gated by the family bearer
// because the studio has no auth of its own (infra/nas-loops/services.json).
// STILL OPEN: whether paging experts would help any workload on our own 4070.
// Nothing installs Betelgeuse. re-review: 2027-01-20.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 120;
const ADDED = '2026-12-09';
const HELD = [112, 113, 114, 115, 116, 117, 118, 119];
const ID = 'sov120-the-word-is-very-nigh-unto-thee';
const TITLE = 'The word is very nigh unto thee - keep near what is needed now, lay up the rest in the cities, and read the catch before the claim';

// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov120: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov120: reference does not resolve in the corpus -> "${r}"`);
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
  lesson: `WHERE WE STAND ON THE FACTS. ESTABLISHED from the makers' own pages, and stated plainly: the model has 125 billion parameters with about 6 billion at work for each word, 48 layers, 512 experts per layer with 10 routed and 1 shared called at a time, and room for 262,144 tokens of conversation; the bundle keeps all 24,576 routed experts with their bytes unchanged; its three model files come to 68.05 gigabytes; the measured run was held to 12 gibibytes of memory with swap off, 512 tokens of context and one conversation at a time. REPORTED by the developer and not re-run by us: 22.03 tokens a second warm and 16.80 cold, from two different runs, and a 0.9 baseline for the stock engine that a user reported. CHANGED BY CHECKING: the bundle in the video is now called deprecated and unvalidated by its own project; the weights keep their own license; the server is not to face an open network without a lock. MEASURED in our own files: a 12 gigabyte card in the house, a purchase held until real work proves the need, and a public road with a lock in front of a studio that has none. STILL OPEN: whether paging experts would help any work on our own card. Nothing here installs it. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. Some things are sure. We read the makers' own pages. The big helper really has many parts. All the parts are kept. The fast cupboard really is small. The talk-memory really is short. Some things were only told to us. The speed numbers came from the person who built it. We did not test them. Some things changed when we checked. The builders now say that old version is out of date. Some things in our own house we looked up. We have a card about the same size. We did not buy a bigger one until we know we need it. Some things are still open. We do not know yet if this trick would help our own card. We are not putting it in our app. We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Sure, from the makers' own pages: 125 billion parts with about 6 billion used for each word, 512 experts in each of 48 layers, all 24,576 kept, three files that add up to 68 gigabytes, a run held to 12 gibibytes of memory, and a talk-memory of only 512 tokens. Reported by the builder, not tested by us: about 22 words a second when warm and about 17 when cold, from two different runs. Changed when we checked: the builders now call that version out of date, the license stays with the model's owner, and the server needs a lock. Measured in our own files: our card is also 12 gigabytes, and we held off buying a bigger one. Still open: whether this would help our own card. We are not installing it. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Established, from primary pages: 125B parameters, about 6B active per token, 48 layers of 512 experts with 10 routed plus 1 shared, 262,144 tokens of native context, all 24,576 routed experts kept with unchanged bytes, 68.05 GB across three files, and a test run capped at 12 GiB of RAM, swap off, 512 tokens of context, one slot. Reported by the developer only: 22.03 tok/s warm and 16.80 cold, from different runs, plus a user-reported 0.9 baseline. Changed by checking: the bundle is now deprecated and unvalidated, the weights keep the Qwen license, and the server must not face an open network without authentication. Measured in our repo: a 12 GB card, a GPU purchase deferred until real workloads prove VRAM is the limit, and a bearer lock in front of a studio with no auth of its own. Still open: whether paging would help us at all. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. From the makers' own published pages, these are established: a model of 125 billion parameters with about 6 billion engaged for each token, 48 layers of 512 experts with ten routed and one shared called at a time, a native context of 262,144 tokens; a bundle that keeps all 24,576 routed experts with their bytes unaltered, in three model files totaling 68.05 gigabytes; and a measured run confined to 12 gibibytes of memory with swap disabled, a 512-token context and a single conversation. The speeds are the developer's report and were not reproduced by us: 22.03 tokens a second warm and 16.80 cold, taken from different runs and not a controlled pair, beside a stock baseline of 0.9 that a user reported. Checking changed the account: the project now calls this bundle deprecated and unvalidated, the weights remain under their owner's license, and the server is not to be exposed to an untrusted network without authentication. In our own records we find a 12 gigabyte card in the household, a purchase deferred until real workloads prove memory is the constraint, and a public road guarded by a family lock in front of a studio that has none. Whether paging experts would serve any work on our own card remains an open question; nothing is installed. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - which verse do you know well enough to say without opening the Book - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, Deuteronomy 30:14. Children, ask your mother, your father or a grandparent about a time they had to read the small print before they believed a big promise, and what they found; hear the whole of it before you reply, then retell their story back to them in your own words. Then ask a friend this: what do we keep close, and what do we only keep in storage. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - what toys stay on your shelf, and what goes in the box under the bed - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, Deuteronomy 30:14. Children, ask your mom or your dad or your grandma or your grandpa about a time a toy or a gadget did not do what the box said. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: what Bible verse can we both say from memory. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - what do you keep in your backpack, what stays in your locker, and what stays at home - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, Genesis 41:48. Children, ask your mom, your dad or a grandparent about a time a video or an ad made something sound better than it was, and how they found out; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: which verse do we know by heart, and which do we still have to look up. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - when you watch a tech video that says a cheap computer can do something amazing, what do you check before you believe it - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, Proverbs 18:17. Children, ask your mom, your dad or a grandparent about a time they bought something and the catch was in the small print; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: what would we lose if our phones forgot everything, and what do we carry in our heads instead. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - what did you have to carry in your memory before everything was kept in a phone - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Romans 10:8. Children, ask your parents or your grandparents about a pantry, a cellar or a storehouse they knew, and how they decided what to keep near the kitchen; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: which promise in the Word do we keep nearest. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `WHO SENT THIS. Darrell sent a video link through the Research page of this app with one word on it: Lesson. Our own machine at home read the video's captions. Those captions are a machine's hearing, not the speaker's own text, and they had no minute marks. The home lesson builder tried this row more than once and stopped. It was built by hand on the ninth of December.`,
  `THE WORD FIRST. Before a word about anything we build, hear where Yahweh keeps what His people need most. {{kjv:Deuteronomy 30:14}} The Word is not stored far off, across the sea or up in heaven. It is kept nearest, in the mouth and in the heart, so that it can be done today. Paul reads the same verse and tells us what it means: {{kjv:Romans 10:8}} The Word explains the Word. What we need at once, we keep close. The psalmist says why: {{kjv:Psalms 119:11}}`,
  `Then Yahweh showed Joseph how to keep a harvest for a famine. {{kjv:Genesis 41:35}} {{kjv:Genesis 41:36}} And Joseph did it in a particular way. {{kjv:Genesis 41:48}} He did not haul every sheaf to one palace. The grain of each field was laid up in the city that field fed. Nothing was thrown away, and each store sat near the people who would eat from it. The faithful steward then gives the portion at the right time, not the whole granary at once: {{kjv:Luke 12:42}} And a wise householder can reach into his store for what the day needs. {{kjv:Matthew 13:52}} Near for today, stored in order for tomorrow, nothing lost: that is the shape of this whole week.`,
  `WHAT THE VIDEO SHOWED. A video creator walked through Betelgeuse, an experimental fork of llama.cpp, a program that runs language models at home. The claim was large: a model with 125 billion parameters running on an ordinary graphics card with 12 gigabytes of memory, a card many families already own. Normally a model must fit inside the card's memory, and this one is far too big. Its files come to about 68 gigabytes.`,
  `This model is a mixture of experts. We taught that arrangement in week eighty-four, the body hath many members: many experts are kept, and only a few are called for each word. Here the makers' card says 10 routed experts and 1 shared expert are called at a time, out of 512 in each of 48 layers. That is 24,576 routed experts in all. We do not teach that again here. This week asks a new question. If only a few are called at once, where do the rest wait?`,
  `THREE PLACES, BY NEARNESS. Betelgeuse keeps the model in three places. The card's own fast memory holds the parts used for every word and a pool of 5,000 expert slots. The computer's ordinary memory holds experts that were used a moment ago and just pushed out of the card. The makers call it a victim cache. The rest wait on a fast storage drive, and an expert is read from it only when the router asks for it. Its makers call this demand paging. Near for now, close by for what was just used, stored in order for the rest. That is Joseph's cities in silicon. And like Joseph, nothing was thrown away. The makers say plainly that no expert was pruned and no number was changed; the same bytes were only laid out so each expert can be fetched by itself.`,
  `The lesson for a house that builds its own tools is real. For years the only answer to a model too big for the card was to buy a bigger card. This project shows that careful keeping can matter as much as more room. Knowing what is needed now, and keeping it near, is a kind of stewardship, and it is cheaper than buying.`,
  `THE BED IS SHORTER. Now read the catch. {{kjv:Isaiah 28:20}} The model was built to hold 262,144 tokens of conversation, a long book. This run was set to hold 512, about a page. Ask it a short question and it answers. Paste in a long letter, a chapter or a program, and it has no room to stretch out. Paging solves where the weights live. It does nothing for how much of the conversation the model can remember. Those are two different problems, and fixing one did not fix the other. It served one conversation at a time. It reads text only; the parts for pictures were left out. It is built for Linux and one family of graphics card. And its own makers call it experimental and partly broken.`,
  `WHAT CHECKING CHANGED. {{kjv:Proverbs 18:17}} The video spoke first. So we went and searched it out on the makers' own pages: the project's page, the model card, the list of files, and the base model's card. Much of the video held. The numbers about the model's size, its layers, its experts and its long native memory are on the makers' pages. The three files add to 68.05 gigabytes. The run really was held to 12 gibibytes of memory with swap turned off, and the victim cache lives inside that limit, not beside it.`,
  `But three things changed. First, the speed. The 22.03 tokens a second came from a warm run that had seen the same work before, and the 16.80 cold number came from a different run. The model card says these are not one controlled pair, and that the old baseline of 0.9 for the stock engine was reported by a user and not re-run. These are the developer's numbers, and we teach them as the developer's numbers. {{kjv:Proverbs 14:15}} Second, and larger, the project has already moved on. Its current page calls the very bundle the video showed deprecated and unvalidated. It now runs a different model. The road the video walked has been closed by the people who built it, within weeks. {{kjv:Isaiah 40:8}} Tools change by the month. The Word does not. Third, the video's summary carried minute marks that our copy of the captions cannot confirm, and the captions heard the project's own name in more than five different ways. A machine's hearing is a lead, never a quotation.`,
  `THE LANDMARK THAT DOES NOT MOVE. {{kjv:Proverbs 22:28}} The engine is free to use under the MIT license. The weights are not the engine's to give. The makers' card says the engine's license does not relicense the model, which stays under its owner's community license, with limits on some business uses. Changing the box a thing is carried in does not change who owns it. Before anyone builds a business on a model, read whose landmark it is.`,
  `AND A LOCK ON THE DOOR. The same card warns: do not open this development server to an untrusted network without authentication and a review. Sovereign does not mean open. Our own house already keeps that rule. The voice studio on the family's graphics card has no lock of its own, so the public road to it checks the family's key before a single word is spoken.`,
  `OUR OWN HOUSE. Our records name the family's graphics card: an RTX 4070 with 12 gigabytes, the same size as the card in the video. And our records show a choice already made: no new graphics card was bought until real work proves that memory is what holds us back. That is counting the cost, which week seventy-eight teaches. {{kjv:Luke 14:28}} So this week installs nothing. A deprecated bundle, a page-sized memory and a narrow hardware target do not belong in a family app. What we keep is the idea: keep near what is needed now, store the rest in order, and measure before we buy. Whether paging experts would help any work on our own card is still open, and we will look again.`,
  `THE BRIGHT LINE. No memory hierarchy can hold the Word for you. A machine can fetch a page from storage when it is asked. The Word is meant to be nearer than that, already in the mouth and in the heart before the need arrives. {{kjv:Deuteronomy 30:14}} Store the Book on every shelf you own, and still hide it in your heart.`,
  `CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} Tools are deprecated in a season. He is not. {{kjv:Hebrews 13:8}}`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.

THE WORD FIRST. This lesson is about keeping things near. Yahweh keeps His Word very near to you. Listen. {{kjv:Deuteronomy 30:14}} Near means in your mouth. Near means in your heart. You do not have to go far to find it. Paul said the same thing. {{kjv:Romans 10:8}} The Bible helps us read the Bible. A song in the Psalms says why we keep it close. {{kjv:Psalms 119:11}}

JOSEPH'S CITIES. Long ago, Joseph saved food for a time with no rain. Yahweh told him how. {{kjv:Genesis 41:35}} {{kjv:Genesis 41:36}} Here is what Joseph did. {{kjv:Genesis 41:48}} Did you see it? The food from each field went to the city near that field. He did not put it all in one big house far away. He did not throw any of it away. Each city had food close by. Jesus told about a helper who gives food at the right time. {{kjv:Luke 12:42}} Jesus also told about a man with a store room. He took out what he needed, new things and old things. {{kjv:Matthew 13:52}}

THE BIG COMPUTER HELPER. Now let us talk about a computer. Darrell sent us a video. It showed a very big computer helper. The helper is so big it does not fit in the fast part of a home computer. The fast part is like a small cupboard. The helper has many little parts inside. For each word, it only uses a few parts. We learned about that in week eighty-four.

So where do the other parts wait? A builder put them in three places. The few parts in use go in the small fast cupboard. The parts used a minute ago go on a shelf nearby. All the rest go in a big box in the basement. When the helper needs a part from the basement, the computer goes and gets it. Nothing is thrown away. That is like Joseph's cities! Near for now. Close by for what was just used. Stored for later.

THE CATCH. But there is a catch. Listen to this verse. {{kjv:Isaiah 28:20}} It means a bed that is too short. You cannot stretch out. This helper has a short bed too. It can only remember a tiny bit of what you say. About one page. If you tell it a long story, it runs out of room. So it can answer short questions. It cannot read a whole book with you.

WE CHECKED. The Bible says to check what you hear. {{kjv:Proverbs 18:17}} So we read the builders' own pages. Some things were true. Some things were only what the builder said. The speed was the builder's own number. The builders now say this version is out of date. They already moved on to a new one! Tools change fast. The Word does not. {{kjv:Isaiah 40:8}} Wise people look before they believe. {{kjv:Proverbs 14:15}}

WHOSE IS IT. The helper belongs to the people who made it. The free program does not change who owns it. The Bible says do not move a neighbor's fence stone. {{kjv:Proverbs 22:28}} And the builders said: lock the door. Do not let strangers in. Our family app already does that.

OUR HOUSE. Our family has a computer card the same size. We did not buy a bigger one. First we want to know if we really need it. That is counting the cost. {{kjv:Luke 14:28}} We are not putting this helper in our app. It is too new and too broken.

THE MOST IMPORTANT PART. A computer has to go and get a part from the basement. But Yahweh wants His Word to be closer than that. Keep it in your heart now, before you need it. {{kjv:Deuteronomy 30:14}}

JESUS. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} He holds all things together. {{kjv:Colossians 1:17}} Tools get old. Jesus never changes. {{kjv:Hebrews 13:8}}

${FACTS.child}

${TALK.child}`;

const YOUTH = `${TITLE}.

THE WORD FIRST. This week is about what we keep close and what we store away. Start where Yahweh keeps His Word. {{kjv:Deuteronomy 30:14}} It is not far away. It is in your mouth and in your heart, so you can do it today. Paul quotes the same verse and explains it. {{kjv:Romans 10:8}} That is how the Bible teaches: one verse helps you understand another. The psalm tells us why it belongs inside us. {{kjv:Psalms 119:11}}

JOSEPH'S PLAN. Before seven hard years, Yahweh showed Joseph how to save food. {{kjv:Genesis 41:35}} {{kjv:Genesis 41:36}} Look closely at how he did it. {{kjv:Genesis 41:48}} The grain from the fields around each city was stored in that same city. He kept it near the people who would need it. He did not waste any of it. Jesus later described a wise helper who hands out food at the right time, not all at once. {{kjv:Luke 12:42}} And He described a householder who pulls from his store whatever the day needs. {{kjv:Matthew 13:52}} Near for now, stored in order for later, nothing lost. Keep that picture in mind.

THE VIDEO. Darrell sent us a video about a computer project called Betelgeuse. It runs an A.I. model at home. This model is huge, with 125 billion parts called parameters. Its files are about 68 gigabytes. A normal gaming graphics card only has 12 gigabytes of fast memory. Normally the whole model has to fit in that memory. This one does not even come close.

But this model is built from many small experts, and it only uses a few for each word. We learned that idea in week eighty-four. Out of 512 experts in each layer, it calls 10, plus one that is always shared. So the question this week is new: where do all the other experts wait?

THREE PLACES. The project keeps the model in three places. The graphics card holds the parts used every time, plus room for a few thousand experts. The computer's regular memory holds experts that were just used and pushed out. The builders call that a victim cache. Everything else waits on a fast storage drive. An expert is only loaded from the drive when it is needed. That is called demand paging. Does that sound familiar? It is Joseph's plan. Near for now, close by for what was just used, stored in order for the rest. And nothing was deleted. The builders kept every one of the 24,576 experts.

Here is the good idea for people who build their own tools. For years, the only answer to a model that was too big was to buy a bigger card. This shows that smart keeping can sometimes matter as much as more space.

THE SHORT BED. But there is a big catch. {{kjv:Isaiah 28:20}} The model was made to remember a long conversation, like a whole book. This setup only remembers about a page, 512 tokens. Ask a short question and it works. Give it a long chapter or a big homework file and it runs out of room. Moving the experts around does not fix that. It also only handles one conversation at a time, only text, and only one kind of computer. The builders themselves call it experimental and partly broken.

WE CHECKED IT. {{kjv:Proverbs 18:17}} The video told its side first. So we checked the builders' own pages. A lot was true: the size, the layers, the experts, the 68 gigabytes, and the memory limit in the test. But three things changed. First, the speed of about 22 words a second came from a warm run that had done the same work before. A colder run was slower, and it was a different test. Those are the builder's numbers, not ours. {{kjv:Proverbs 14:15}} Second, the builders now call the version in the video out of date. They already moved on to a different model. {{kjv:Isaiah 40:8}} Tools change in weeks. The Word stays. Third, the computer that wrote the captions heard the project's name more than five different ways. A machine's hearing is a clue, not a quote.

WHOSE IS IT. {{kjv:Proverbs 22:28}} The program is free to use. But the model inside still belongs to the company that made it, with its own rules. Changing the box does not change the owner. And the builders warn: do not let strangers reach this server without a lock. Our family app already puts a lock in front of its voice computer.

OUR HOUSE. Our records say our family's graphics card also has 12 gigabytes. We decided not to buy a bigger card until real work proves we need one. That is counting the cost, from week seventy-eight. {{kjv:Luke 14:28}} We are not installing this project. It is too new, it is out of date, and its memory is too short. We keep the idea and leave the tool.

THE BRIGHT LINE. A computer has to go fetch what it needs from storage. Yahweh wants His Word closer than that, already inside you before the hard day comes. {{kjv:Deuteronomy 30:14}}

JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}} and the Eternal Son. {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} He holds all things together. {{kjv:Colossians 1:17}} Tools wear out. He does not change. {{kjv:Hebrews 13:8}}

${FACTS.youth}

${TALK.youth}`;

const TEEN = `${TITLE}.

THE WORD FIRST. Before any hardware, look at where Yahweh stores what matters most. {{kjv:Deuteronomy 30:14}} The Word is not kept in some far-off archive. It sits in the fastest place you have, your mouth and your heart, ready to use today. Paul quotes the verse and names it. {{kjv:Romans 10:8}} Scripture interprets Scripture. And the psalm gives the reason it lives inside you, not on a shelf. {{kjv:Psalms 119:11}}

Joseph is the second picture. Yahweh warned of seven lean years and gave a plan. {{kjv:Genesis 41:35}} {{kjv:Genesis 41:36}} Then notice the layout. {{kjv:Genesis 41:48}} Each city stored the grain from its own fields. The supply sat near the people who would eat it, nothing was wasted, and the reserve was kept in order. Jesus describes the faithful steward who gives each portion in its season, not the whole warehouse at once. {{kjv:Luke 12:42}} And He describes a householder who draws from his treasure whatever the day calls for. {{kjv:Matthew 13:52}} Near for now, ordered storage for later, nothing thrown out. Hold onto that.

THE CLAIM. Darrell sent a video about Betelgeuse, an experimental fork of llama.cpp, the open engine many people use to run A.I. models at home. The claim: a 125-billion-parameter model running on a 12 GB graphics card, the kind in a lot of gaming PCs. The model's files total about 68 GB. Normally the weights need to fit in the card's VRAM. This one is more than five times too big.

The model is a mixture of experts, which week eighty-four already covers: many experts kept, only a few called for each token. Here that means 10 routed plus 1 shared, out of 512 per layer, across 48 layers, so 24,576 routed experts. We are not re-teaching that. The new question is storage. If only a few experts are active, where do the rest sit?

THE MEMORY HIERARCHY. Betelgeuse uses three tiers. VRAM holds the dense weights used for every token, plus a pool of 5,000 expert slots. System RAM holds a victim cache: experts recently evicted from VRAM, kept in case they are needed again. The NVMe drive stores everything else, and an expert gets read from it only when the router selects it. That is demand paging. It is Joseph's layout in hardware: hot data near, recent data close, the rest stored in order. And nothing was pruned. The builders say the expert bytes were copied unchanged, only rearranged so each expert can be fetched on its own.

That is a real insight for anyone building local tools. The usual answer to a model too big for your card has been to buy a bigger card. This shows that smarter memory management can sometimes matter as much as more memory.

THE CATCH. {{kjv:Isaiah 28:20}} The base model supports 262,144 tokens of context. This configuration was set to 512, about one page. Short prompts work. A long document, a big code file or a long chat will not fit. Paging fixes where the weights live, not how much of the conversation the model can hold. Two problems, and solving one does not solve the other. It also runs one conversation at a time, text only, on Linux with one family of NVIDIA card. Its own builders call it experimental and partly broken.

WHAT CHECKING CHANGED. {{kjv:Proverbs 18:17}} The video argued first, so we cross-examined it with primary sources: the project's README, the model card, the file manifest, and the base model's card. The architecture numbers held up. The three files add up to 68.05 GB. The test really was capped at 12 GiB of RAM with swap off, and the victim cache counted inside that cap.

Three things changed. One: the 22.03 tok/s figure was a warm, repeated workload, and the 16.80 cold figure came from a separate run, so they are not a controlled pair. The 0.9 tok/s stock baseline was user-reported. Those are the developer's claims, not our measurements. {{kjv:Proverbs 14:15}} Two: the project's current README calls the exact bundle from the video deprecated and unvalidated, and has moved to a different model. The video was out of date within weeks. {{kjv:Isaiah 40:8}} Three: the summary listed timestamps our caption copy cannot verify, and the auto-captions spelled the project's name more than five ways. Machine transcription is a lead, not a quote.

THE LICENSE. {{kjv:Proverbs 22:28}} The engine is MIT licensed. The weights are not. The model card says the MIT license does not relicense the model, which stays under the Qwen Community License with limits on some commercial uses. Repackaging a model does not transfer ownership. Read the license before you build on it.

SECURITY. The model card also warns: do not expose the development server to an untrusted network without authentication. Self-hosted is not the same as secure. Our app already follows this: the family's voice studio has no auth of its own, so the public route checks the family's key first.

OUR HOUSE. Our records list the household GPU as an RTX 4070 with 12 GB, the same VRAM as the video's card. They also record a decision to defer buying a GPU until real workloads prove VRAM is the bottleneck. That is week seventy-eight's count the cost. {{kjv:Luke 14:28}} So we are not installing Betelgeuse: deprecated bundle, 512-token context, narrow hardware support. We keep the principle and leave the tool.

THE BRIGHT LINE. A cache miss means the system goes back to storage and waits. Yahweh wants His Word to never be a cache miss in you, already loaded in your mouth and heart before you need it. {{kjv:Deuteronomy 30:14}}

JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} Software versions get deprecated. He does not. {{kjv:Hebrews 13:8}}

${FACTS.teen}

${TALK.teen}`;

const SENIOR = `${TITLE}.

THE WORD FIRST. Before anything is said about the tools of our day, consider where Yahweh has determined that His people should keep what they need most. {{kjv:Deuteronomy 30:14}} The commandment is not placed beyond the sea or above the heavens, where someone must be sent to fetch it; it is placed in the nearest of all places, the mouth and the heart, so that it may be obeyed without delay. The apostle Paul takes up the same verse and declares its meaning in the light of the gospel. {{kjv:Romans 10:8}} Scripture is its own interpreter. And the psalmist supplies the reason the Word must be held within rather than merely possessed. {{kjv:Psalms 119:11}}

The second picture is Joseph's. When Yahweh revealed the seven years of plenty and the seven years of famine, He also gave a plan of storage. {{kjv:Genesis 41:35}} {{kjv:Genesis 41:36}} The manner of its execution deserves attention. {{kjv:Genesis 41:48}} The produce of each district was laid up in the city that district surrounded. The reserve was kept near those who would depend upon it, it was kept in order, and none of it was discarded. Jesus later commended the faithful and wise steward who distributes each portion in its due season rather than emptying the storehouse at once. {{kjv:Luke 12:42}} He likewise spoke of the instructed householder who brings out of his treasure whatever the occasion requires, things new and old. {{kjv:Matthew 13:52}} Near for the present need, ordered storage for the future, and nothing lost: this is the pattern by which the rest of the hour should be judged.

THE OCCASION. Darrell sent, through the research door of this application, a video describing a project called Betelgeuse. It is an experimental modification of llama.cpp, a widely used program for running language models on one's own computer. The claim is a striking one: that a model of 125 billion parameters, whose files occupy roughly 68 gigabytes, can run on an ordinary graphics card with only 12 gigabytes of its own memory. Ordinarily a model must fit entirely within that memory to run at a useful speed, and this one exceeds it several times over.

The model is built as a mixture of experts, an arrangement already taught in week eighty-four, the body hath many members, where many specialists are retained and only a few are summoned for each word. In this instance ten routed experts and one shared expert are called at a time, out of 512 in each of 48 layers, for 24,576 routed experts in all. That teaching is not repeated here. The question this week is a different one: if only a few are summoned at any moment, where are the others kept?

THREE PLACES BY NEARNESS. Betelgeuse keeps the model in three tiers. The graphics card's own memory holds the portions consulted for every word, together with a pool of 5,000 places for experts. The computer's ordinary memory holds what its makers call a victim cache, the experts most recently displaced from the card, retained in case they are wanted again. Everything else remains on a fast storage drive, and an expert is read from it only at the moment it is required, a technique known as demand paging. The resemblance to Joseph's arrangement is plain: what is needed now is kept nearest, what was lately used is kept close at hand, and the remainder is stored in order. Nor was anything discarded. The makers state that every expert was preserved with its data unaltered, merely rearranged so that each could be retrieved individually.

The principle has genuine value for any household that builds its own tools. For years the only remedy for a model too large for one's equipment was to purchase larger equipment. This project demonstrates that careful management of what is kept where can sometimes accomplish as much as additional capacity, and at far less cost.

THE BED IS SHORTER. Yet the account has a serious limitation. {{kjv:Isaiah 28:20}} The underlying model was designed to hold 262,144 tokens of conversation, roughly the length of a substantial book. This configuration was restricted to 512, scarcely a page. A brief question receives an answer; a long letter, a chapter or a body of program code cannot be accommodated. Paging addresses where the model's weights reside; it does nothing to enlarge the conversation the model can retain. These are distinct problems, and the solution of the first leaves the second untouched. The arrangement also serves a single conversation at a time, handles text alone, and is built for one operating system and one family of graphics card. Its own makers describe it as experimental and partly broken.

WHAT EXAMINATION CHANGED. {{kjv:Proverbs 18:17}} The video stated its case first, and so we examined it against the makers' own published pages: the project's description, the model card, the list of files with their sizes, and the original model's card. Much was confirmed. The model's size, layers, experts and native context are as the video said. The three files total 68.05 gigabytes. The measured run was indeed confined to 12 gibibytes of memory with swap disabled, and the victim cache was counted within that limit rather than beside it.

Three matters, however, were altered by examination. First, the reported speed. The figure of 22.03 tokens a second was obtained on a warm, repeated workload, and the colder figure of 16.80 came from a separate run; the model card itself cautions that the two do not form a controlled comparison, and that the baseline of 0.9 for the unmodified engine was reported by a user and not re-run. These are the developer's figures, and they are presented as such. {{kjv:Proverbs 14:15}} Second, and more significant, the project has already moved past what the video showed. Its current page describes the very bundle demonstrated as deprecated and unvalidated, and it now runs a different model entirely. The road the video traveled was closed by its own builders within a matter of weeks. {{kjv:Isaiah 40:8}} Third, the summary that accompanied the video carried minute marks our copy of the captions cannot confirm, and the automatic captions rendered the project's name in more than five different ways. A machine's hearing may serve as a lead; it may not be treated as a quotation.

THE LANDMARK. {{kjv:Proverbs 22:28}} The engine is offered freely under the MIT license, but the model's weights are not the engine's to give. The model card states explicitly that the engine's license does not relicense the model, which remains under its owner's community license with restrictions on certain commercial uses. Repackaging a thing does not transfer its ownership, and anyone contemplating a business built upon such a model should first establish whose landmark it is.

THE LOCKED DOOR. The same card warns that the development server is not to be exposed to an untrusted network without authentication and a proper review. Keeping one's tools at home is not the same as keeping them secure. Our own household already observes this rule: the voice studio on the family's graphics card has no lock of its own, and so the public route to it verifies the family's key before any word is spoken.

OUR OWN HOUSE. The household's records identify its graphics card as an RTX 4070 with 12 gigabytes, the same capacity as the card in the video. They also record a decision already taken: that no new graphics card would be purchased until actual workloads demonstrate that memory is the limiting factor. That is the counting of the cost taught in week seventy-eight. {{kjv:Luke 14:28}} Accordingly, nothing is installed this week. A deprecated bundle, a page-length memory and a narrow range of supported equipment do not belong in a family's application. What we retain is the principle: keep near what is needed now, store the remainder in order, and measure before purchasing.

THE BRIGHT LINE. No arrangement of memory can hold the Word on a person's behalf. A machine fetches from storage what it is asked for, after the request arrives. Yahweh intends His Word to be nearer than that, already in the mouth and the heart before the hour of need. {{kjv:Deuteronomy 30:14}} The Book may stand on every shelf in the house, and it must still be hidden in the heart.

THE CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} Tools are superseded within a season; He remains. {{kjv:Hebrews 13:8}}

${FACTS.senior}

${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent a video link through the app's Research page with one word: Lesson. It showed a home computer project that runs a very large A.I. model on an ordinary graphics card by keeping most of the model in storage until it is needed.
THE WORD FIRST. {{kjv:Deuteronomy 30:14}} Read through Romans 10:8, it opens the hour: the Word is kept nearest, in the mouth and in the heart. Joseph's cities stand beside it: {{kjv:Genesis 41:48}}
THE TEACHING. Keep near what is needed now, keep close what was just used, and store the rest in order, losing nothing. Then read the catch before the claim: the memory of the conversation was cut to about a page, the speeds are the builder's own report, the project has since retired the version shown, the weights keep their owner's license, and the server needs a lock.
THE BRIGHT LINE. No memory hierarchy holds the Word for you. {{kjv:Deuteronomy 30:14}}
THE TIERS. ESTABLISHED from the makers' pages: the model's size, its experts, the 68 gigabytes, the memory cap and the 512-token context. REPORTED by the developer: the speeds. CHANGED BY CHECKING: the bundle is deprecated, the license stays, the door needs a lock. MEASURED in our files: a 12 gigabyte card at home and a purchase held until the need is proven. STILL OPEN: whether paging would help our own card. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 120, because a house that runs its own models decides what it keeps near and what it buys.
CLOSE. {{kjv:Hebrews 13:8}} Jesus, the Lamb of Yahweh and the Eternal Son, does not change when the tools do.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 120 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One verse you can say without opening the Book. One thing you keep in storage that you should keep near, or the other way round. One claim you heard this week that you will check before you believe it. {{kjv:Deuteronomy 30:14}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Deuteronomy 30:14}} {{kjv:Genesis 41:48}} {{kjv:Isaiah 28:20}} {{kjv:Proverbs 18:17}} {{kjv:Proverbs 22:28}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own house.
First, read Deuteronomy 30:11-14 and then Romans 10:6-10. Write one sentence on what Paul says the near word is.
Second, read Genesis 41:33-49. Mark where the grain was stored and why that place, and write down what was wasted. (Nothing.)
Third, read Isaiah 28:14-20. Write one sentence on what the short bed and the narrow covering show about a plan that looks finished but does not fit.
And one reading on how this course weighs things. The model's size, its experts and its limits are established from the makers' own pages. The speeds are the developer's report. The project's own later pages changed the story. Whether this idea would help our own card is still open.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the near. Choose one verse to carry by heart this week, so it is ready before you need it.
Two: the stored. Choose one cupboard, drawer or folder and sort it into near, close by, and stored, throwing nothing useful away.
Three: the claim. Choose one thing you were told this week by a video, an ad or a post, and name the first-hand page where you will check it.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Say your verse each morning before you open a screen.
Sort the one place you chose, and tell someone in your house where things now live.
Check the one claim at its source, and write down what held, what was only reported, and what changed.
At the end of the week, answer three questions to the person who is asking. What is nearer now? What did you store in order? What did checking change?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lesson, over a video about running a giant model on a small card, answered from the Word.`,
    `The hour opens at Deuteronomy 30:14, read through Romans 10:8, before any word about machines.`,
    `Joseph's cities (Genesis 41:48) as the picture of a memory hierarchy: near for now, stored in order, nothing lost.`,
    `Luke 12:42 and Matthew 13:52: the portion in due season, and the householder who draws from his treasure.`,
    `Week eighty-four's mixture of experts is named and not re-taught; this week teaches where the uncalled experts wait.`,
    `Demand paging and the victim cache explained in plain words for every age.`,
    `Isaiah 28:20 as the catch: a context cut to about a page, and paging that cannot fix it.`,
    `Proverbs 18:17 practiced: the video checked against the makers' own pages, and three things changed.`,
    `The speeds taught as the developer's report, with the makers' own warning that they are not one controlled pair.`,
    `The bundle in the video found deprecated by its own project, with Isaiah 40:8 beside it.`,
    `Proverbs 22:28 on the license that does not move when a model is repackaged.`,
    `A lock on the door: the makers' own security warning, and our house's bearer in front of the voice studio.`,
    `Our own house measured: a 12 gigabyte card and a purchase held until real work proves the need, and nothing installed.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, the same yesterday, today and for ever (Hebrews 13:8).`,
    `The established, the reported, the changed, the measured and the still open told apart in every reader place, with a dated re-review.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Genesis 41:48',
      title: 'The spice rack and the cellar',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A grandmother cooked for a family of eleven every Sunday in a kitchen the size of a hallway. Her grandson, visiting from college, asked how she fit it all. She laughed and showed him. Salt, pepper, oil and the one wooden spoon she used for everything stayed on the counter by the stove. The spices she had used last week sat on a little rack above it, and when a new one came out of the cellar, the one she had not touched longest went back down. Everything else, the canned peaches, the flour sacks, the jars from the summer garden, waited in the cellar in labeled rows. She threw nothing away, and she never carried the whole cellar upstairs. The grandson told her that his computer class had just taught him the same thing with a long name. She asked him what it was called. When he said demand paging, she said her mother had called it common sense, and handed him the spoon.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Proverbs 18:17',
      title: 'The deal in the video',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A young man who repaired computers for his church saw a video that said a cheap card could now run a giant model at home. He was ready to tell the board that they could stop paying for an online service and save a thousand dollars a year. His uncle, who had been an electrician for forty years, asked him one question: did you read the maker's own page? He had not. That night he did. The model was real and the trick was clever. But the version in the video had already been retired by its own makers, the memory of the conversation fit about a page, the speed was the builder's best day and not a test anyone had repeated, and the model's license limited some business uses. He went to the board anyway, and told them what he had found and what he had not. They kept the service another year and set a date to look again. He said later that the most useful thing he learned that month was not the trick. It was his uncle's question.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'According to Deuteronomy 30:14, where is the Word kept?',
        options: ['Beyond the sea', 'Very nigh unto thee, in thy mouth and in thy heart', 'In the temple only'],
        answer: 1,
        explain:
          'The Word is kept nearest, in the mouth and the heart, so it can be done today. Paul reads the same verse in Romans 10:8 and calls it the word of faith.',
      },
      {
        q: 'Where did Joseph lay up the food of each field (Genesis 41:48)?',
        options: ['All of it in Pharaoh’s palace', 'In the city that the field was round about', 'He sold it to other nations'],
        answer: 1,
        explain:
          'Each city kept the grain from its own fields: near the people who would eat it, stored in order, nothing wasted. That is the shape of the memory hierarchy this week teaches.',
      },
      {
        q: 'In the Betelgeuse project, where do the experts wait that are not needed right now?',
        options: ['They are deleted', 'Most wait on a fast storage drive, with recently used ones kept in ordinary memory', 'They are sent to another company'],
        answer: 1,
        explain:
          'Three tiers: the card holds what is used for every word and a pool of expert slots, ordinary memory holds a victim cache of recently used experts, and the drive stores the rest until the router asks for them.',
      },
      {
        q: 'Did the makers prune or delete experts to make the model fit?',
        options: ['Yes, most of them', 'No, all 24,576 routed experts were kept with their bytes unchanged', 'They replaced them with a smaller model'],
        answer: 1,
        explain: 'The makers state it was a storage-layout change only: no training, no pruning and no new quantization. Like Joseph, nothing was thrown away.',
      },
      {
        q: 'What does Isaiah 28:20 picture, and how does it fit this week?',
        options: ['A bed too short to stretch out on: a context cut to about a page', 'A house built on sand', 'A lamp under a bushel'],
        answer: 0,
        explain:
          'The model was built for 262,144 tokens of conversation, but this run held 512. Paging solves where the weights live, not how much the model can remember.',
      },
      {
        q: 'What does Proverbs 18:17 teach about the video?',
        options: [
          'The first to speak is always right',
          'The first in his own cause seems just until his neighbour comes and searches him',
          'Never watch videos',
        ],
        answer: 1,
        explain: 'The video spoke first, so we searched it out on the makers’ own pages. Much held, and three things changed.',
      },
      {
        q: 'How should the 22.03 tokens a second be taught?',
        options: [
          'As our own measurement',
          'As the developer’s report from a warm, repeated run, not paired with the cold run',
          'As a guaranteed speed for any prompt',
        ],
        answer: 1,
        explain:
          'The model card itself says the warm and cold figures came from different runs and that the profile does not guarantee those speeds. Proverbs 14:15: the prudent man looks well to his going.',
      },
      {
        q: 'What did checking the project’s current page find about the bundle in the video?',
        options: ['It is the newest version', 'It is now deprecated and unvalidated, and the project moved to another model', 'It was never real'],
        answer: 1,
        explain: 'The road the video walked was closed by its own builders within weeks. Isaiah 40:8: tools fade like grass, and the Word stands for ever.',
      },
      {
        q: 'Why does Proverbs 22:28 belong in this lesson?',
        options: [
          'Because the engine’s free license does not change who owns the model’s weights',
          'Because computers need fences',
          'Because old tools are always best',
        ],
        answer: 0,
        explain:
          'The engine is MIT licensed, but the weights stay under their owner’s community license with limits on some business uses. Repackaging does not move the landmark.',
      },
      {
        q: 'What is the bright line of this week?',
        options: [
          'A bigger card saves the house',
          'No memory hierarchy can hold the Word for you; it must already be in your mouth and heart',
          'Every new tool should be installed at once',
        ],
        answer: 1,
        explain:
          'A machine fetches from storage after it is asked. Yahweh wants His Word nearer than that, hidden in the heart before the need (Psalms 119:11), and Jesus does not change when tools do (Hebrews 13:8).',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Deuteronomy 30:14 and Romans 10:8 aloud before you say one word about any computer. Then ask the room: which verse can you say right now without opening the Book?
MINUTES 0 TO 12 - THE NEAR WORD AND JOSEPH'S CITIES. Deuteronomy 30:14, Romans 10:8, Psalms 119:11. Genesis 41:35, 36 and 48: grain stored in the city its field fed. Luke 12:42 and Matthew 13:52: the portion in season and the householder's treasure.
MINUTES 12 TO 24 - THE CLAIM. A 125-billion-parameter model on a 12 gigabyte card. Name week eighty-four for the mixture of experts and do not re-teach it. Ask: where do the uncalled experts wait?
MINUTES 24 TO 36 - THREE PLACES BY NEARNESS. The card, the victim cache in ordinary memory, and the drive. Nothing pruned. Draw the three tiers beside Joseph's cities.
MINUTES 36 TO 48 - THE SHORT BED AND WHAT CHECKING CHANGED. Isaiah 28:20 for the 512-token context. Proverbs 18:17 and 14:15 for the speeds, the deprecated bundle and the misheard captions. Isaiah 40:8.
MINUTES 48 TO 60 - THE LANDMARK, THE LOCK AND OUR HOUSE. Proverbs 22:28 for the license. The makers' security warning and our own locked road. Our 12 gigabyte card and the purchase held until the need is proven (Luke 14:28). The bright line, Deuteronomy 30:14. Close with John 1:29, John 3:16, Hebrews 1:8, Colossians 1:17 and Hebrews 13:8.
WHAT NOT TO DO. Do not teach the speeds as measured; they are the developer's report. Do not tell anyone to install this project; it is experimental and its bundle is deprecated. Do not quote the video's captions as the speaker's words; they are a machine's hearing. Do not re-teach week eighty-four. Do not put a link on the board.`,
    talkingPoints: [
      `The word is very nigh unto thee, in thy mouth, and in thy heart (Deuteronomy 30:14).`,
      `Paul reads it as the word of faith (Romans 10:8).`,
      `Thy word have I hid in mine heart (Psalms 119:11).`,
      `The food of the field, which was round about every city, laid he up in the same (Genesis 41:48).`,
      `Their portion of meat in due season (Luke 12:42).`,
      `Things new and old out of his treasure (Matthew 13:52).`,
      `The bed is shorter than that a man can stretch himself on it (Isaiah 28:20).`,
      `His neighbour cometh and searcheth him (Proverbs 18:17).`,
      `The prudent man looketh well to his going (Proverbs 14:15).`,
      `The grass withereth, the flower fadeth (Isaiah 40:8).`,
      `Remove not the ancient landmark (Proverbs 22:28).`,
      `Sitteth not down first, and counteth the cost (Luke 14:28).`,
      `The same yesterday, and to day, and for ever (Hebrews 13:8).`,
    ],
    discussionPrompts: [
      `Which verse do you carry near enough to say without looking it up?`,
      `What in your home is kept near, what is kept close by, and what is stored away?`,
      `When has something worked well only because it had seen the same job before?`,
      `What claim did you hear this week that you have not yet checked at its source?`,
      `When have you bought something before counting whether you needed it?`,
      `Whose landmark are you standing near when you use a free tool?`,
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
console.log(`sov120: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov120: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov120: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov120: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov120: refusing to write a lesson that fails the four-band ladder');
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
    `// sov${WEEK} - ${TITLE} (DR-1842).`,
    '// GENERATED by scripts/sov120-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.',
    '// Row c671009b-04ee-4482-b5ef-921cb7f50d67, a video link sent through the Research page; primary sources read 2026-12-09.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov120: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov120: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
