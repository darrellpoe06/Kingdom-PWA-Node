// =============================================================================
// sov118-fill - build Sovereign A.I. week 118 and splice it into the catalog
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:Proverbs 21:22}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded an engineering newsletter (How
// Can a Small LLM Outsmart a Bigger Model, 2026-12-08) into the lesson lane
// with ONE WORD above it: Lesson. Gmail thread `1a2568ac2b32a466`. Built
// 2026-12-08. The sponsor block and links were removed before it reached this
// lane; the lesson names no person from it.
//
// THE NUMBER. Weeks 110 to 117 are reserved on origin for lessons still in
// flight (reserve/sov110 .. reserve/sov117; week 117 is a sibling forward on
// what a person shares with a model, built in parallel), so this lesson takes
// week 118 (reserve/sov118) and records 110 to 117 as HELD_IN_FLIGHT in
// sovereign-ai-class.test.js, the convention week 109 used for 104 to 108.
//
// ONE TEACHING, ONE LESSON (DR-0610). lesson-already-built.mjs --thread and
// --subject found nothing. The neighbors are DECLARED in the lesson: week 2
// teaches that size drives capability and hardware; week 76 teaches the small
// model in your hand on Proverbs 30:24-28 and David's unproved armor, so
// neither is this week's spine; week 84 teaches distillation as the teacher and
// the smaller student. This week takes up what none of them does: training,
// specialization and checking can outweigh parameter count; extra attempts
// help only with a real checker; retrieval and tools mean part of the
// advantage belongs to the system around the model; and a fair comparison has
// to name that difference.
//
// WORD FIRST (DR-0127 / DR-0282). Proverbs 21:22 (the wise man who scaleth the
// city of the mighty) and Proverbs 24:5 (a man of knowledge increaseth
// strength) frame the hour before a word about models. The verses are about
// people; the lesson says plainly that a model has no wisdom of its own.
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). ESTABLISHED, stated plainly:
// parameters are the numbers a model learns in training; more of them is more
// room, not more skill by itself; a test that runs code is a real checker for
// code; a calculator or a database does arithmetic and counting reliably.
// REPORTED, from the forwarded newsletter, which says it is built from
// publicly shared details: Chinchilla (70B) outperforming Gopher (280B) on
// the same training compute by training on more tokens; Phi-3's filtered and
// synthetic training data; LoRA; knowledge distillation; HELM; research on
// test-time compute. None was read at its source in this session. MEASURED in
// this repository on 2026-12-08: app/src/lib/llm-providers.js seeds two kinds
// of 14B local model (a general instruct model and a coder model marked first
// choice for code), a local embedding model for retrieval, and three vendor
// providers; app/src/lib/llm-router.js routes by plain code, no model call
// decides routing, and private specs are local-only; app/src/lib/llm-review.js
// keeps the local model's review advisory, never a gate; app/src/__tests__
// holds more than two thousand test files. STILL OPEN: no fair, held-out
// comparison of the local coder model against a vendor model on the house's
// own work exists; the register's availability marks date from 2026-07-08.
// re-review: 2027-01-19.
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

const WEEK = 118;
const ID = 'sov118-a-wise-man-scaleth-the-city-of-the-mighty';
const TITLE =
  'A wise man scaleth the city of the mighty - why a small, well-trained model can beat a big one, and why the checker and the fair scale decide it';
// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov118: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov118: reference does not resolve in the corpus -> "${r}"`);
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
const REVIEW = 're-review: 2027-01-19';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. ESTABLISHED, and stated plainly: a model's parameters are the numbers it learned in training; more of them is more room, and room is not skill by itself; a test that runs code is a real checker for code; and a calculator or a database counts and adds more reliably than a model guessing. REPORTED, the newsletter's own account of named research, taught here as reported and not as measured, since the newsletter says it is built from publicly shared details: a seventy-billion-parameter model outscoring a two-hundred-eighty-billion-parameter one on the same training budget by training on more text; a small model trained on filtered and machine-written teaching material doing well for its size; small add-on training that leaves the base model fixed; and research finding that, in some reasoning settings, a suitably trained small model given extra attempts can beat a larger model answering once. MEASURED in our own files: the house's register of models lists two kinds of fourteen-billion-parameter model on the church's own machines, one general and one trained for code and marked first choice for code work, beside a search model and three vendor models; plain code picks which one runs, and private work never leaves our machines; the local model's review of a change is advice and never the gate; and more than two thousand test files are the gate. STILL OPEN: the house has never weighed its code model against a vendor model on a fair, held-apart set of its own tasks, and the register's marks of which machines are ready date from July 2026. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. Some things are sure. A bigger computer brain has more room. More room is not the same as being well taught. An answer key really can check a math page. A letter told us about some tests that other people ran. We did not run those tests ourselves. We also looked at our own app. It has two helper brains on the church's own computers. One of them was trained just for writing code. Plain rules pick which helper does a job. A helper's own opinion never decides if work is good. Over two thousand checks decide that. But we have never raced our small helper against a big one in a fair race. So that part is still open. We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Sure: more parameters means more room, not more skill by itself, and a test that runs the code is a real checker. Reported by the newsletter, and taught as its report: a smaller model beat one four times its size on the same training budget by learning from more text, and a small model trained on carefully chosen material did well for its size. Measured in our own files: our app keeps two kinds of fourteen-billion-parameter model on the church's machines, one trained for code; plain code decides which one runs; the local model's opinion of a change is only advice; more than two thousand test files decide. Still open: we have never compared our code model to a big vendor model fairly on our own tasks. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Sure: parameters are learned numbers, room is not skill, and tests that run the code are a real checker. Reported by the newsletter, and taught as its report: a 70-billion-parameter model beat a 280-billion one on the same budget by reading more text; filtered and made-up practice data helped a small model; and extra tries helped small models in some reasoning tasks. Measured in our repo: two kinds of 14-billion-parameter local model, one a coder that comes first for code; routing in plain code; local review only as advice; more than two thousand test files as the gate. Still open: no fair test of our coder against a vendor model on our own tasks, and the marks of which machines are ready date from July 2026. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. That a model's parameters are the values it learned in training, that greater capacity is not of itself greater skill, that a test which runs a program is a genuine check upon it, and that a calculator or a database counts more reliably than any model's guess, are established. The newsletter's account of particular research is reported, and the newsletter says of itself that it was assembled from publicly shared details: a model of seventy billion parameters outscoring one of two hundred eighty billion on the same training budget by learning from more text, a small model raised on carefully filtered material performing well for its size, and small models given additional attempts surpassing larger ones in certain reasoning tasks. Those accounts are taught as reported, not as measured. What this lesson says of the house is traced to its own files: two kinds of fourteen-billion-parameter model kept on the church's own machines, one trained for code and preferred for it; routing decided by plain code; the local model's review held as advice only; and more than two thousand test files standing as the gate. Whether the house's code model would hold its own against a vendor model in a fair comparison upon held-apart tasks has never been measured, and that remains open. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - what is one thing you got good at because you practiced it, not because you were the biggest or the oldest - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, Proverbs 24:5. Children, ask your mother, your father or a grandparent about a time someone smaller, younger or newer beat them at something because that person had trained for it; hear the whole of it before you reply, then retell their story back to them in your own words. Then ask a friend this: when we compare two things, are we weighing them on the same scale. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - what is something you are good at because you practiced - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, Proverbs 24:5. Children, ask your mom or your dad or your grandma or your grandpa who helped hold their arms up when they were tired. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: how do we know a race was fair. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - why does trying again only help if somebody checks your answer - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, Proverbs 25:4. Children, ask your mom, your dad or a grandparent about a job they learned so well that they could beat someone stronger at it; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: who holds up our hands when we get tired. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if you had to pick between a huge tool that knows a little about everything and a small one trained for your exact job, how would you test which is better - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, Proverbs 16:11. Children, ask your mom, your dad or a grandparent about a time a comparison was unfair, one side given every advantage and the other none, and how they found out; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: what is the checker in our own work, and does it actually separate good from bad. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - what have you seen a well-trained hand do that a stronger one could not - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Proverbs 21:22. Children, ask your parents or your grandparents about a trade or a craft they learned, who taught it to them, and how they knew the work was right before it left their hands; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: whose work are we weighing on a different scale than our own. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson. The Word opens it, and no word about models stands above
// that frame.
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded an engineering newsletter into this lane with ONE WORD typed above it: Lesson. Its question was a plain one: how can a small language model do better than a much bigger one? Its advertising and its links are left out; the teaching needs neither.`,
  `THE WORD FIRST, AT THE WALL. Before anyone built a machine that writes, the Word had already described a contest between the strong and the taught. A city stood behind its walls, held by mighty men who trusted those walls: {{kjv:Proverbs 21:22}} The mighty had the numbers, the stone and the confidence. The wise man had less of everything except what he knew, and he took the city. Two chapters on, the reason is given: {{kjv:Proverbs 24:5}} Strength is not only what you are born with. Knowledge increaseth it.
These verses are about people. A model has no wisdom of its own; it holds the patterns it was trained on, and nothing more. But the principle under the verses, that what you were taught and how well can outweigh how big you are, is what this newsletter found in its own field. So we read the field by the Word, and not the other way round.`,
  `THE WORD FIRST, IN THE FIELD. Isaiah gives the second picture: a farmer who was taught. {{kjv:Isaiah 28:26}} And what he was taught was to fit the tool to the grain: {{kjv:Isaiah 28:27}} A heavy cart wheel rolled over cummin would crush the seed it was meant to free. A small rod is right for it. The farmer is not wise because he owns the biggest wheel. He is wise because he was instructed, and he uses each tool for the work it fits. Hold those two pictures, the wall and the field, and the whole of this lesson is already in your hands.`,
  `WHAT SIZE BUYS. A language model reads text in small pieces called tokens, and during training it learns patterns for guessing which piece comes next. Those patterns live in numbers called parameters, or weights. When someone says a model has three billion or seventy billion parameters, they are telling you how much room it has. Week two of this course already taught the honest chain: size drives what a model can do and what hardware it needs. This week asks the next question. Room is not skill. What fills the room, and how well? And most work does not need every room: a service that sorts support messages has a far narrower job than an assistant that discusses history and writes software. One more line is worth keeping: a better model is not the same as a better application. Sometimes the small model was trained better; sometimes the system around it did the lifting. An honest builder names which one he has.`,
  `TRAINING CAN OUTWEIGH SIZE. As the newsletter reports it, one research team trained a model of seventy billion parameters and found it outscored a model four times its size across many tests, on the same training budget, because the smaller one was trained on much more text. Another team trained a small model mostly on carefully filtered web pages and on teaching examples written by other models, weighted toward material that actually teaches, and reported strong results for its size. We teach those as the newsletter's report.
The lesson under them is a builder's lesson: the training material is part of the design. Clear, varied examples teach better than a larger heap of duplicates. And a stack of perfect examples that all follow one pattern makes a model that shines in a demonstration and stumbles the first time a real request looks different.`,
  `TRAINED FOR ONE JOB. When David was hiding from Saul, men came to him who had trained for exactly the fight in front of them: {{kjv:1 Chronicles 12:2}} Both hands, bow and sling. Not the biggest army in the land, but a band whose skill fit the work.
Builders do something like this with a model. It is called fine-tuning: you show the model examples of an input and the output you want, and training adjusts its numbers so it is more likely to give that output. Picture a help desk that sorts messages into billing, delivery, account access and cancellation. A message says, I was charged after cancelling. Is that billing or cancellation? It depends on what the company wants to happen next. A small model trained on correctly labeled examples can learn that company's line. A large general model may understand the sentence perfectly and still pick the wrong box for that business.
Examples placed in a prompt shape one request and are gone; fine-tuning changes every request after, and a cheaper form trains only a small add-on beside the frozen model. Train on the real thing: real wording, unclear cases, and the cases where the right answer is to ask a question. And know the limit. A model trained to sort support messages is still poor at investigating an outage.`,
  `THE TEACHER AND THE REWARD. Week eighty-four of this course already taught how a large model can teach a smaller one, the teacher and the student. One thing is added here. The teacher's answers are checked and filtered before the student learns from them, and a reward teaches exactly what it rewards. Reward neat formatting and you teach formatting. Reward passing meaningful tests and you teach working code. Neither machine-written lessons nor automatic rewards are right just because they were easy to produce.`,
  `MORE TRIES NEED A FURNACE. There is a second way to get more from a small model: let it work harder on each request. Instead of taking its first answer, a system can ask for several, check each one, and keep the best. Or it can take one answer, report the exact failure back, and ask for a fix: this code accepts a name with nothing before the dash. Builders call this extra work at answering time test-time compute.
The Word knows what refining needs: {{kjv:Proverbs 25:4}} The silver becomes a vessel only when the dross is taken away. Heat alone does nothing; separation does. And Jeremiah saw the furnace run without separating: {{kjv:Jeremiah 6:29}} The founder melteth in vain. More fire, same metal.
More candidates help only when something real can tell a stronger answer from a weaker one: tests that run the code, a separate checker, or a person. Asking the same model to grade its own answers may repeat the same misunderstanding; the Word calls that measuring yourself by yourself: {{kjv:2 Corinthians 10:12}} And there is a floor: if a model almost never finds a valid approach, a hundred attempts mostly give you a hundred failures. A longer answer is not a better one either.`,
  `THE STONE AND THE TWO WHO HELD HIS HANDS. Israel fought Amalek while Moses stood on the hill: {{kjv:Exodus 17:11}} And then: {{kjv:Exodus 17:12}} The battle turned on hands that could not stay up alone. A stone to sit on, and two men holding his arms. Nobody who saw that day would say the victory was Moses' arm by itself.
A small model often wins the same way. Ask about a procedure that changed yesterday, and the largest model in the world cannot know it; a small model handed the right page can. Builders call this retrieval. Tools work alike: a database counts, a calculator adds, and the model explains the result. But part of that win belongs to the stone and the two who held up the hands, and an honest comparison says so. The helpers bring their own failures, the wrong page or a misread result, so the whole path is tested.`,
  `GIVE EACH STEP ONE JOB. Keep each call to the model small enough to check. The model pulls the fields from a purchase order; ordinary code checks them and does the arithmetic; any failure goes back as a precise error. Passing a check proves only that check: well-formed data does not prove the supplier's name is right. And handing a hard case to a bigger model should rest on measured signals, such as a failed check or missing evidence, never on the model saying it feels confident.`,
  `A JUST BALANCE. When two models are compared, the Word's standard for every scale applies: {{kjv:Proverbs 16:11}} Decide first what success means. Test on examples kept apart from training, including rare ones and unfamiliar wording, or you will mistake familiarity for skill. Give the bigger model a fair setup. If one side had search, extra attempts or tools, write that down beside the score. Count the cost and the time of the whole request, not one call: repeated attempts, a checker, hand-offs, and the upkeep of a specialist. Then set a baseline, study its repeated errors, fix those, and keep only what measurably helps.`,
  `OUR OWN HOUSE, MEASURED, NOT PAINTED. This house runs on the same pattern, and we read its own files this week. Its register of models lists two kinds of fourteen-billion-parameter model kept on the church's own machines: a general one, and one trained for code that the register marks as the first choice for code work. Beside them sit a small search model that helps find our own documents, and three vendor models for the hardest reasoning. The choice of which model runs is made by plain code; no model is asked to decide, and private work never leaves our machines. When the local model reviews a change, its findings are advice, shown on a board and never allowed to pass or block the work. The gate is the lint and the test suite, more than two thousand test files that run on every change. That is the furnace this house trusts.
And here is our own gap, named plainly. We have never weighed our code model against a vendor model on a fair, held-apart set of our own tasks. So this lesson does not claim that our small model beats a big one here; we do not know that, and we will not paint it. The register's marks of which machines are ready also date from July 2026. Both are still open, with a date to look again.`,
  `WHAT IS NEW HERE. One teaching, one lesson. Week two taught that size drives capability and cost. Week seventy-six taught the small model in your hand, from the little things that are exceeding wise and David's untested armor. Week eighty-four taught the teacher and the smaller student. This week teaches what none of them does: that training, specialization and checking can outweigh size; that extra attempts help only with a real checker; that retrieval and tools mean part of a small model's win belongs to the system around it; and that a fair comparison has to say so.`,
  `THE BRIGHT LINE. Isaiah ends the farmer's lesson by naming where the skill came from: {{kjv:Isaiah 28:29}} The farmer's discretion was a gift. A model has none of its own; it carries what people taught it, and the Knowledge and Understanding to teach it well are given, not grown in a machine. And no model, small or large, is where safety comes from. We train with Wisdom, test with Understanding, fill the house with Knowledge, and serve the people in Love, and we leave the outcome with Yahweh.`,
  `IT IS HIS HAND. Every model is a pattern learned from outside itself. Jesus is not. He is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands for ever, {{kjv:Hebrews 1:8}} the One before all things, by whom all things consist. {{kjv:Colossians 1:17}} He was never trained into the truth. He is the Truth, and He never needs a furnace.`,
  `FOUR THINGS FOR THE HOUSE. One: fit the tool to the grain; use the smallest model trained for the job, and the large one for the hard exceptions. Two: train on what is real, varied and checked. Three: give extra tries only where a real checker takes away the dross. Four: weigh with a just balance; name the help the model had, and count the whole cost and the whole time.`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
WHO SENT THIS. Darrell sent us a letter about computer helpers. He wrote one word on top. The word was Lesson. The letter asked a good question. How can a small helper do better than a big one?
THE WORD FIRST. Long ago there was a city with big walls. Strong men lived inside. They felt safe. But listen to this. {{kjv:Proverbs 21:22}} A wise man got in! He was not the strongest. He knew more. The Bible tells us why that works. {{kjv:Proverbs 24:5}} Knowing things makes you stronger.
These verses are about people. A computer helper is not wise. It only learned from what people showed it. But the same idea helps us think about it.
A FARMER WHO WAS TAUGHT. Here is another story from the Bible. A farmer grew tiny seeds. Who taught him how? {{kjv:Isaiah 28:26}} He learned to use the right tool. {{kjv:Isaiah 28:27}} A big heavy wheel would smash tiny seeds. So he used a little stick. The little stick was just right.
WHAT BIG MEANS. A computer helper has lots of tiny numbers inside. Grown-ups call them parameters. More numbers means more room to learn. But room is not the same as being taught well. A big empty toy box is not full of toys. In week two our class learned that bigger helpers need bigger computers. Now we learn that bigger is not always better.
PRACTICE BEATS SIZE. The letter told about two helpers. One was big. One was smaller. The smaller one read much more while it was learning. And it did better on lots of tests! Another small helper learned from very good lessons. It did well too. The letter said so. We did not run those tests ourselves.
Good lessons matter. But they must be different from each other. If you only practice one kind of math problem, a new kind can trip you up.
TRAINED FOR ONE JOB. Some men came to help King David. They had practiced and practiced. {{kjv:1 Chronicles 12:2}} They could throw stones with either hand! They were trained for just that job.
A small computer helper can be trained for one job too. Say a store gets lots of notes. Some are about money. Some are about lost boxes. A small helper can learn to sort them the store's way. A big helper might know more words. But it might put a note in the wrong pile. The small one practiced that store's piles.
But a sorting helper cannot do every job. It is good at sorting. That is all.
TRY AGAIN, BUT CHECK. You can ask a helper to try many times. Then you keep the best try. But how do you know which try is best? You need a way to check. The Bible talks about making silver. {{kjv:Proverbs 25:4}} You have to take out the dirt. Then you get something good. If you just heat it and never take out the dirt, it is a waste. {{kjv:Jeremiah 6:29}}
So trying again only helps if someone checks. An answer key can check a math page. A test can check computer code. And a helper should not grade its own work. That is like checking yourself with yourself. {{kjv:2 Corinthians 10:12}}
FRIENDS WHO HOLD YOUR HANDS. Moses had a hard job in a battle. He had to hold his hands up high. He got very tired. {{kjv:Exodus 17:12}} His friends gave him a rock to sit on. They held up his arms. Then he could keep going.
Small helpers have friends too. A helper can look things up in a book the app gives it. A helper can use a calculator for math. Those friends help it win. So when we say the small helper won, we should say who helped.
A FAIR RACE. Think about two kids in a race. What if one starts way ahead? That race is not fair. The Bible says to use fair scales. {{kjv:Proverbs 16:11}} When we test two helpers, we must test them the same way. We must say which one had friends helping. We must count how long each one took.
OUR OWN HOUSE. We looked at our own app. It has two helper brains on the church's own computers. One of them was trained just to write code. Plain rules pick which helper does a job. The helper never picks for itself. Private things stay on our own computers. And a helper's opinion never says the work is good. Over two thousand checks do that. But here is something we do not know yet. We have never raced our small helper against a big one in a fair race. So we do not say it wins. We will find out.
THE GIFT COMES FROM YAHWEH. The farmer's skill was a gift. {{kjv:Isaiah 28:29}} Every good thing we know comes from Yahweh. Computer helpers are only tools. We use them with love.
JESUS IS THE LAMB. Computer helpers have to be taught. Jesus did not. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} {{kjv:John 3:16}} His throne lasts forever. {{kjv:Hebrews 1:8}} He holds everything together. {{kjv:Colossians 1:17}} He is always right.
A STORY ABOUT A PUZZLE. Two kids did the same puzzle. One kid was big and fast. One kid was small, but had done this puzzle with Grandpa many times. Who finished first? The small kid! Practice helped. But when they got a brand new puzzle, the big kid did better. The small kid had only practiced one.
WHEN TO ASK FOR HELP. Some jobs are too hard for a small helper. Then the app can hand the job to a big helper. But how does it know when? It does not ask the small helper if it feels sure. A helper can feel sure and still be wrong. The app looks for real signs. Did a check fail? Is a fact missing? Then it is time to ask the big helper. That is a good way to share the work. The small helper does the easy jobs every day. The big helper does the hard ones.
FOUR THINGS TO DO. Use the right tool for the job. Learn from good and different lessons. Check your answers. And keep the race fair.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter for software builders with one word on top: Lesson. It asked how a small A.I. language model can sometimes do a job better than a much larger one.
THE WORD FIRST. Proverbs tells about a city full of strong men behind strong walls: {{kjv:Proverbs 21:22}} The wise man did not have their numbers or their stone. He had what he knew. Then Proverbs explains it: {{kjv:Proverbs 24:5}} Knowledge adds strength.
Those verses are about people. A model is not wise; it only holds patterns it learned. But the idea that training can beat size is exactly what the newsletter was about.
Isaiah adds a picture of a farmer: {{kjv:Isaiah 28:26}} What was he taught? To match the tool to the crop: {{kjv:Isaiah 28:27}} A huge wheel would crush tiny cummin seeds. A small rod does it right.
WHAT SIZE GIVES YOU. A language model breaks text into small pieces called tokens and learns to guess the next one. What it learns is stored in numbers called parameters. A model with seventy billion parameters has more room than one with three billion. In week two this course learned that bigger models need bigger hardware. Room is not skill. Now the question is different: what fills the room, and how well was it trained? Most jobs only need part of the room. A tool that sorts help-desk messages does not need to know world history.
TRAINING CAN BEAT SIZE. As the newsletter reports it, one research team built a model with seventy billion parameters. They trained it on a lot more text. It beat a model four times bigger that had the same training budget. Another team trained a small model on carefully picked web pages. They added practice examples written by other models. It did well for its size. So the training material is part of the design. Good, clear, varied examples teach better than a giant pile of copies. And what if all your examples look the same? Then the model may look great in a demo. Then it trips on real requests.
TRAINED FOR ONE JOB. The men who came to David had trained for a special skill: {{kjv:1 Chronicles 12:2}} Left hand or right, bow or sling.
A model can be trained for one job too. Builders show it lots of examples of a question and the right answer, and the training adjusts its numbers. That is called fine-tuning. Say a company sorts messages into billing, delivery, account and cancel. Someone writes, I got charged after I cancelled. Which pile? That depends on the company's own rules. A small model trained on the company's real examples can learn those rules. A big general model might understand the words and still pick the wrong pile. There is even a cheaper way that leaves the main model alone and trains only a small add-on. But a model trained for sorting is still bad at other jobs, like figuring out why a server crashed.
Week eighty-four already taught how a big model can teach a smaller one. Just remember: whatever you reward is what gets learned. Reward neat answers and you get neat answers. Reward answers that pass real tests and you get answers that work.
TRYING AGAIN NEEDS A CHECKER. A system can ask a model for several answers and keep the best one. Or it can show the model an exact error and ask for a fix. That only works if something can tell good from bad. Making silver works the same way: {{kjv:Proverbs 25:4}} You must remove the junk. Heating without removing it is wasted: {{kjv:Jeremiah 6:29}}
For code, running tests can be the checker. For other work you might need a separate checker or a person. Letting a model grade itself may repeat the same mistake, like the people who measure themselves by themselves: {{kjv:2 Corinthians 10:12}} And if a model almost never gets it right, more tries mostly means more wrong answers.
HELP FROM THE SIDE. Moses held up his hands while Israel fought: {{kjv:Exodus 17:12}} He did not do it alone.
A small model gets help too. If your school changed its rules yesterday, the biggest model in the world does not know. A small model that is handed the new rule book does. That is called retrieval. Tools help the same way: a calculator adds, a database counts, and the model explains the result. But when the small model wins with that help, part of the win belongs to the help. An honest builder says so. Helpers can fail too. They can find the wrong page. They can read a right answer wrong. So the whole path gets tested.
ONE JOB PER STEP. It is easier to check small steps. Let the model pull facts out of a page. Let regular code do the math. Send back a clear error if something does not match. Passing one check only proves that check. And a model saying it is sure does not make it right.
A FAIR TEST. The Word asks for honest scales: {{kjv:Proverbs 16:11}} So when you compare two models, decide what success means first. Test them on examples they never trained on. Set up the big one fairly too. Write down which one had search, tools or extra tries. Count the cost and the time for the whole job, not just one answer.
YOUR SPORTS TEAM. Picture two basketball teams. One is taller. The other practices the same plays every day and has a coach who checks every film. The shorter team often wins. But what if the taller team got a new ball? What if the shorter team had to use a flat one? Then that game says nothing about who is better. A fair game has the same ball, the same court and the same clock.
WHO GETS THE HARD ONES. A smart app does not send every question to the biggest model. Most questions go to the small one, because it is fast and cheap and trained for them. The hard ones go to a bigger model. How does the app decide? Not by asking the model if it feels sure. A model can sound sure and be wrong. The app uses real signs instead, like a failed check or a missing fact. And the app keeps track of the cost and the time for both paths, so it knows the plan is really working.
OUR OWN HOUSE. We read our own app's files. It keeps two kinds of fourteen-billion-parameter model on the church's own computers. One is trained for code and is the first choice for code work. There is also a small model that helps search our documents, and three bigger vendor models for the hardest thinking. Plain code decides which model runs; no model decides. Private work stays on our machines. When the local model reviews a change, its opinion is only advice. More than two thousand test files decide if a change is good. But we have never tested our code model against a big vendor model in a fair way on our own tasks. So we do not claim it wins. That is still open.
THE BRIGHT LINE. Isaiah says where the farmer's skill came from: {{kjv:Isaiah 28:29}} A model has no wisdom. Any skill in training it well is a gift from Yahweh, and our safety is in Him, not in any model.
IT IS HIS HAND. A model has to be trained into its answers. Jesus never did. He is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne lasts forever, {{kjv:Hebrews 1:8}} the One who holds all things together. {{kjv:Colossians 1:17}}
FOUR THINGS. Pick the right tool for the job. Train on real, varied, checked examples. Only try again when you can really check the answers. And keep every comparison fair.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter for engineers with one word above it: Lesson. It asked how a small language model can beat a much larger one, and it walked through training, focus on one job, extra tries, search and tools, splitting the work, and fair testing.
THE WORD FIRST. A city of strong men trusts its walls, and one man who knows more takes it: {{kjv:Proverbs 21:22}} Then the rule behind it: {{kjv:Proverbs 24:5}} Knowledge adds to strength. Both verses are about people, and a model is not a person: it has no wisdom, only patterns it learned. But the newsletter's main claim rests on the same rule.
The farmer in Isaiah was taught rather than born skilled: {{kjv:Isaiah 28:26}} His skill was picking the right tool for each crop: {{kjv:Isaiah 28:27}} A wheel for wheat, a rod for cummin, because the wrong tool, even a bigger one, wrecks the job.
WHAT PARAMETERS ARE. A model reads text as tokens and learns to guess the next one. What it learns is stored in numbers called parameters, or weights. The count tells you how much room the model has. It does not tell you what the model read, how long it trained, or what it was trained to do well. Week two covered what size costs in hardware. This week covers what size does and does not buy. Keep one more line in mind: a better model and a better app are two different wins, since a small model can win because it was trained better or because the system around it did the work.
DATA OVER SIZE. As the newsletter reports it, one team built a 70-billion-parameter model that beat a 280-billion-parameter model on many tests with the same training budget, because the smaller one read far more text. Another team trained a small model on carefully filtered web pages plus practice examples written by other models, choosing material that teaches, and it scored well for its size.
Here is the point: your training data is part of your design, because you choose the cases, define the right answer and decide what counts most. Made-up examples can fill gaps, like empty input or repeated values. But check them before you train on them, and keep them varied. If every example looks the same, you get a model that aces the demo and fails on real users.
ONE JOB. The men who joined David had trained for one kind of fight: {{kjv:1 Chronicles 12:2}} Left hand or right, bow or sling.
Fine-tuning does that for a model. You give it pairs of a question and the answer you want, and training shifts its weights toward that answer. Say a help desk sorts messages into billing or cancel. A user writes: I was charged after cancelling. Which one is it? That depends on the company's own rules, and labeled examples teach those rules. A big general model may get the meaning and still pick the wrong box.
Examples in a prompt only change one request, while fine-tuning lasts. A cheaper kind freezes the main model and trains a small add-on next to it, which saves time and storage. Train on real wording, unclear cases, missing details, and cases where the right move is to ask a question. And know the limit: a model that sorts tickets will not suddenly fix a crashed server.
Week eighty-four covered a big model teaching a small one. Add one rule here: you get what you reward. Reward neat format, and you teach neat format. Reward passing real tests, and you teach code that works.
EXTRA TRIES NEED A CHECKER. A system can ask for several answers and pick one, or it can send back an exact error and ask for a fix. The Word's picture of refining fits: {{kjv:Proverbs 25:4}} The silver turns into a vessel when the junk is removed. Heat alone does nothing, and without that step the work is wasted: {{kjv:Jeremiah 6:29}}
So the real problem is checking. Tests can check code, but other work needs a separate grader, a check against the facts, or a person. A model that grades itself can repeat its own blind spot. Paul names that mistake: {{kjv:2 Corinthians 10:12}} And there is a floor. If a model almost never finds a good approach, more tries just give you more fails. Long step-by-step answers help only if training taught the model to use them. Length is not logic.
SEARCH AND TOOLS. Moses won with help: {{kjv:Exodus 17:12}} A stone and two men.
Search does that for a small model: the app looks through its own files and hands the model the right page, so the small model can answer about a rule that changed yesterday while a huge model cannot. Tools help too: a database counts and a calculator adds. The model turns the question into the right step and explains the answer. That can let a small model's app beat a big model with no help. But part of the win belongs to the help, and a fair test has to say so. Help can fail too, by finding the wrong page or running the wrong query. So test the whole path.
SPLIT THE WORK. Give each step one job you can check. Let the model pull fields from a page, and let plain code check them and do the math. Send back a clear error when they do not match. Passing a format check only proves the format. And send hard cases to a bigger model based on real signs, like a failed check. Never send them just because the model says it feels sure.
FAIR TESTING. Here is the standard: {{kjv:Proverbs 16:11}} Decide what success means for each task. Test on examples the model never trained on, including rare ones and odd wording. Set up the big model fairly. Write down every edge each side had, like search, retries or tools. Count the cost of the whole job, including retries, graders, hand-offs and upkeep. Time the whole job too. Then set a baseline, study the repeat errors, fix those, and keep only what really helps.
A BUILD YOU MIGHT MAKE. Your club builds a homework helper. A weak write-up says the small model beat the big one, 90 to 80. A strong write-up says which tasks, and how many test examples it never saw. It says the small model had the textbook to search and three tries with a grader, while the big model got one try and no textbook, and it says what each cost per question. The small model might still win, but now a reader can see why.
OUR OWN HOUSE. We read our own repo. Its list of models has two kinds of 14-billion-parameter model on the church's own machines: one general, and one a coder marked as first choice for code. There is also a small model that helps search our files, and three vendor models. Plain code picks which one runs; no model makes that call, and private work stays on our machines. When the local model reviews a change, it only gives advice, shown on a board but never allowed to block or pass anything. The real gate is lint plus more than two thousand test files. Here is what we lack: we have never tested our coder against a vendor model in a fair way on our own tasks. So we do not claim small beats big here.
THE BRIGHT LINE. The farmer's skill came from somewhere: {{kjv:Isaiah 28:29}} A model has no wisdom, and the skill to train one well is a gift from Yahweh. Our safety is in Him, not in any model.
IT IS HIS HAND. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands forever, {{kjv:Hebrews 1:8}} the One in whom all things hold together. {{kjv:Colossians 1:17}} No one had to train Him into the truth.
FOUR THINGS. Fit the model to the task. Treat your data as design. Spend extra tries only with a real checker. Test on a fair scale, and name every edge.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter written for engineers, with the single word Lesson written above it. The issue considered how a small language model may, under the right conditions, accomplish a particular task more reliably than a far larger one. It considered also what an honest builder ought to measure before saying so.
THE WORD FIRST. The Proverbs describe a city held by the mighty, secure in its walls and its numbers, and the man who took it: {{kjv:Proverbs 21:22}} He had less strength than the defenders. He had more understanding, and understanding prevailed. The same book gives the principle: {{kjv:Proverbs 24:5}} Strength is not fixed at birth; knowledge increases it. These sayings concern people. It must be said plainly that a model possesses no wisdom of its own; it holds only the patterns it was given in training. Yet the principle beneath them is the very one the newsletter found at work in its own field.
Isaiah supplies a second picture, of a farmer who was instructed: {{kjv:Isaiah 28:26}} His instruction was in the fitting of each instrument to its crop: {{kjv:Isaiah 28:27}} The heavy wheel that serves for wheat would ruin the cummin, and the small rod is right for it. His skill lies not in owning the largest instrument but in knowing which one the work requires.
WHAT SIZE PROVIDES. A language model reads text in small portions called tokens and learns, during training, to anticipate which portion follows. What it learns is held in numerical values called parameters. A larger count signifies greater capacity, and week two of this course has already shown that capacity governs both capability and the hardware required. The present question is a different one: what fills that capacity, and how well it was developed. Most applications require only a portion of what a general model offers. A service that extracts the features of products from their descriptions has a narrow office. An assistant expected to discuss history, write programs and interpret scientific papers has a very wide one. The newsletter added a distinction worth preserving: a better model and a better application are not the same achievement.
TRAINING MAY OUTWEIGH SIZE. The newsletter reports that one research team trained a model of seventy billion parameters upon a great deal more text. It outperformed a model four times its size across many evaluations, within the same training budget. It reports also that another team trained a small model principally upon carefully filtered material and upon instructional examples composed by other models, with notable results for its size. These are taught as reported. The lesson beneath them is that the training material is itself part of the design: which situations the model will meet, what conduct is correct in each, and which examples deserve the greater weight. Variety matters as much as polish. A collection of excellent examples that all follow one pattern produces a model that performs well in demonstration and poorly when ordinary requests arrive in unfamiliar forms.
TRAINED TO A PARTICULAR WORK. Among those who came to David were men prepared for one kind of service: {{kjv:1 Chronicles 12:2}} Their worth lay in a skill fitted exactly to the task. Builders prepare a model in a similar way, by showing it many examples of a request and the correct response until its parameters favor that conduct. Consider a department that sorts correspondence by subject. A customer writes that a charge appeared after cancellation. Whether that belongs to billing or to cancellation depends upon the organization's own procedure. A smaller model taught from correctly labeled examples may learn that procedure. A larger general model may understand the sentence perfectly well and still assign it wrongly. Examples placed within a single request influence that request alone; training of this kind persists. There are economical methods also, which leave the original model fixed and train only a small addition beside it. Yet such preparation has its limits: a model trained to sort correspondence remains unfit to investigate a complicated failure. Week eighty-four has already treated the larger model that teaches a smaller one. One caution is added here: what is rewarded in training is what is learned, so that rewarding tidy form teaches tidiness, while rewarding success against meaningful tests teaches work that functions.
ADDITIONAL ATTEMPTS REQUIRE A TRUE TEST. A system may ask a model for several answers and retain the best, or return a precise account of a failure and request a correction. The Scriptures describe the condition on which refining succeeds: {{kjv:Proverbs 25:4}} The dross must be taken away. Where it is not, the labor is lost: {{kjv:Jeremiah 6:29}} Additional attempts are therefore of value only where there exists a reliable means of distinguishing the sound answer from the unsound. For programs, tests that execute the code may serve. For other work a separate examiner, a check against evidence, or a person may be needed. A model asked to judge its own answers may repeat its own misunderstanding, as the apostle observed of those who measure themselves by themselves: {{kjv:2 Corinthians 10:12}} And where a model seldom finds a valid approach at all, many attempts chiefly multiply failures.
THE SUPPORT BENEATH THE HANDS. While Israel fought against Amalek, the outcome followed the hands of Moses: {{kjv:Exodus 17:11}} When his strength failed, others sustained it: {{kjv:Exodus 17:12}} No witness of that day would ascribe the victory to his arm alone. A small model is frequently sustained in the same manner. Supplied by the application with the relevant documents, it may answer correctly about a procedure revised only yesterday, which no model trained earlier could know. Supplied with tools, a database to count and a calculator to add, it need only frame the request and explain the result. Such designs may allow a modest model to surpass a larger one working without support. But a portion of that success belongs to the support, and a fair account will say so. The supporting parts bring their own faults, the wrong document retrieved or a correct figure misread, and so the whole path from question to answer must be examined.
EACH STEP GIVEN ONE CHARGE. The newsletter recommends that each request to a model carry a manageable responsibility: the model extracts what is written, ordinary programs verify and calculate, and any discrepancy is returned as a precise error. A passing check establishes only what that check examined. And the decision to refer a difficult case to a larger model should rest upon measured signs, never upon the model's own declaration of confidence.
A JUST BALANCE. When two models are compared, the standard is the one given for every measure: {{kjv:Proverbs 16:11}} Success should be defined before testing begins. Testing should use examples kept apart from training, including uncommon requests and incomplete ones. The larger model should be given a reasonable configuration, and every advantage either side enjoyed, whether retrieval, additional attempts or tools, should be recorded beside the result. Cost should be counted across the whole request, including repetitions, examiners and referrals, together with the expense of maintaining a specialist, and time should be measured the same way.
AN ILLUSTRATION FROM ORDINARY LIFE. A church office once compared two ways of drafting its weekly bulletin. A volunteer reported that the small program on the office computer did as well as an expensive service. Asked how it was tested, she explained that the small program had been given the last year of bulletins to consult, while the expensive service had been given nothing. The comparison was not false, but it was not complete until that difference was written beside it.
OUR OWN HOUSE. The house's own files were examined. Its register of models lists two kinds of fourteen-billion-parameter model kept on the church's own machines, one general and one trained for programming and preferred for that work. Beside them are a small model that assists in searching the house's documents and three vendor models reserved for the most demanding reasoning. The choice among them is made by plain code and not by any model, and private work does not leave the house's machines. The local model's review of a proposed change is held as advice and is never permitted to decide. The decision rests with the lint and with more than two thousand test files. What the house has not done must be stated with equal plainness: it has never weighed its programming model against a vendor model upon a fair, held-apart set of its own tasks. It therefore makes no claim that its smaller model is the better one.
THE BRIGHT LINE. Isaiah closes the farmer's lesson by naming the source of his skill: {{kjv:Isaiah 28:29}} A model has no wisdom, and whatever skill men exercise in training one is a gift given to them. Safety rests with Yahweh, not with any model, great or small.
IT IS HIS HAND. Every model is a pattern received from outside itself. Jesus is not. He is the Lamb of Yahweh, {{kjv:John 1:29}} the Son whom the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne endures for ever, {{kjv:Hebrews 1:8}} and the One by whom all things consist. {{kjv:Colossians 1:17}} He was never instructed into the truth; He is the Truth.
FOUR THINGS FOR THE HOUSE. Fit each instrument to its work. Regard the training material as part of the design. Permit additional attempts only where a true test separates the sound from the unsound. And weigh every comparison on a just balance, recording the help each side received and the whole of its cost.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded an engineering newsletter with ONE WORD typed above it: Lesson. It asked how a small language model can do a job better than a much bigger one.
THE WORD FIRST. Proverbs 21:22 opens the hour - the wise man who took the city of the mighty - with Proverbs 24:5 beside it - knowledge increaseth strength. {{kjv:Proverbs 21:22}} {{kjv:Proverbs 24:5}}
THE TEACHING. Size is room, not skill. Training can outweigh size, and the training material is part of the design (Isaiah 28:26). A model trained for one job can beat a general one at that job (1 Chronicles 12:2), and the tool is fitted to the grain (Isaiah 28:27). Extra attempts help only when a real checker takes away the dross (Proverbs 25:4; Jeremiah 6:29), and a model grading itself measures itself by itself (2 Corinthians 10:12). Search and tools can carry a small model, so part of the win belongs to the system around it (Exodus 17:12). A fair comparison names that difference on a just balance (Proverbs 16:11).
THE BRIGHT LINE. A model has no wisdom; the skill to train it well is a gift. {{kjv:Isaiah 28:29}}
THE TIERS. ESTABLISHED: parameters are learned numbers; capacity is not competence; tests that run code are a real checker. REPORTED, the newsletter's account of named research: a smaller model outscoring one four times its size on the same training budget; filtered and machine-written teaching data lifting a small model; small models with extra attempts beating larger single attempts in some reasoning settings. MEASURED: our register keeps two kinds of fourteen-billion-parameter model on the church's own machines, one trained for code; plain code routes; local review is advice; more than two thousand test files are the gate. STILL OPEN: no fair, held-apart comparison of our code model against a vendor model on our own tasks. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 118, because a house that runs its own small models must know when, and why, they can be trusted with the work.
CLOSE. {{kjv:John 1:29}} Jesus, the Lamb of Yahweh and the Eternal Son, was never trained into the truth.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 118 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One skill you have that beats someone bigger or stronger because you trained for it. The checker in your own work, the thing that really separates good from bad. One comparison you made that was not on a just balance, and what you would write beside it now. {{kjv:Proverbs 24:5}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Proverbs 21:22}} {{kjv:Proverbs 24:5}} {{kjv:Isaiah 28:27}} {{kjv:Proverbs 25:4}} {{kjv:Exodus 17:12}} {{kjv:Proverbs 16:11}} {{kjv:Isaiah 28:29}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own work.
First, read Proverbs 21:22 and Proverbs 24:3-6. Write one sentence on a time knowledge did what strength could not.
Second, read Isaiah 28:23-29. List each crop and the tool fitted to it, and write down one tool in your own work that is too big for the job you use it for.
Third, read Exodus 17:8-15 and Proverbs 25:4. Write down who held up the hands, what took away the dross, and what plays each part in your own work.
And one sorting reading, because this course works this way. That parameters are room and not skill is established. The research the newsletter names is its report, taught as reported. Our own register, router and gate are measured from our files. Whether our code model would beat a vendor model fairly on our own tasks is still open.`,
    plan: `PLAN. Decide four steps before the week starts, and decide who hears them.
One: the grain. Pick one task you do often and name the smallest tool that does it well.
Two: the training. Write down three real, different examples of that task, including one hard or unclear case.
Three: the furnace. Name the checker that would tell a good result from a bad one, and who or what runs it.
Four: the balance. If you compare two ways of doing it, write down what help each one gets, and what each costs in money and in time.
Then name the person who will ask you about all four on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Do the task with the right-sized tool, and run the checker every time.
Teach the verse at a meal: a man of knowledge increaseth strength. Ask a child what they got good at by practicing.
At the end of the week, answer three questions to the person who is asking. What did the smallest fitting tool do well? What did the checker catch? What did you write beside your comparison?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lesson, over an engineering newsletter, answered from the Word.`,
    `The hour opened at the wall, Proverbs 21:22 and Proverbs 24:5, before any word about models.`,
    `Said plainly: the verses are about people, and a model has no wisdom of its own.`,
    `Isaiah 28:26-27: the farmer taught to fit the tool to the grain.`,
    `Size is room, not skill: what fills the room and how well (week two named, not re-taught).`,
    `Training can outweigh size, and the training material is part of the design, taught as the newsletter's report.`,
    `1 Chronicles 12:2: a band trained for one fight, and a model fine-tuned for one job, with its limits.`,
    `A reward teaches what it rewards (week eighty-four named for the teacher and the student).`,
    `Proverbs 25:4 and Jeremiah 6:29: extra attempts help only when a real checker takes away the dross.`,
    `2 Corinthians 10:12: a model grading itself measures itself by itself.`,
    `Exodus 17:12: search and tools hold up a small model's hands, and part of the win is theirs.`,
    `Proverbs 16:11: a fair comparison names every advantage and counts the whole cost and time.`,
    `Our own house measured: a code-trained local model, routing in plain code, local review as advice, more than two thousand test files as the gate, and the fair comparison we have not made named as open.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, never trained into the truth (John 1:29).`,
    `The established, the reported, the measured and the still open told apart in every reader place, with a dated re-review.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Proverbs 24:5',
      title: 'The spelling bee list',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A small church held a spelling bee every spring, and that year a fifth grader signed up beside an eighth grader who read everything she could find. Everyone expected the older girl to win.
The younger one had a grandmother who sat with her every night for a month with the official word list, one card at a time, and when a word was missed they did not move on until it was right. Round after round, the younger girl spelled the list words without a pause. The older girl, strong as she was, guessed at three of them and missed one.
Then the judges ran out of list words and turned to new ones. The fifth grader missed the very first word she had never practiced, and the eighth grader spelled it easily. On the drive home the grandmother laughed and said they had learned two things: practice on the real list beats being the biggest reader in the room, and practice on one list does not make you good at every word.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Jeremiah 6:29',
      title: 'Twenty tries and no test',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. The owner of a small cleaning business wanted her spreadsheet to work out overtime by itself. She asked a free chat tool to write the formula, did not like the first answer, and asked again, and again, twenty times in all. She kept the one that sounded the most sure of itself and pasted it in.
For two months it ran. Nobody tested it against a paycheck anyone already knew was right. Then a worker who kept her own hours in a notebook came in quietly and showed her the numbers. The formula had been dropping the overtime on any week that ran past a Sunday. Four people had been paid short, and one of them had borrowed to cover rent.
The owner paid every dollar back that afternoon, with an apology to each one. Then she wrote out three paychecks she had worked by hand and knew were right, and made any new formula match all three before it touched a real check. Twenty tries had only given her twenty guesses. One real test gave her the truth.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What does Proverbs 21:22 say the wise man did?',
        options: ['He ran from the city', 'He scaleth the city of the mighty and cast down the strength of its confidence', 'He built a bigger wall'],
        answer: 1,
        explain:
          'He had less strength and more understanding, and understanding took the city. The verse is about people; this lesson uses its principle to read training against size.',
      },
      {
        q: 'According to Proverbs 24:5, what does a man of knowledge do?',
        options: ['Increaseth strength', 'Needs no help', 'Grows taller'],
        answer: 0,
        explain:
          'Strength is not fixed at birth; knowledge adds to it. For a model, what it was trained on and how well can matter more than how many parameters it has.',
      },
      {
        q: 'In Isaiah 28:27, why is the cummin beaten out with a rod and not a cart wheel?',
        options: ['The rod is cheaper', 'The heavy wheel would crush it; the tool is fitted to the grain', 'The farmer had no wheel'],
        answer: 1,
        explain: 'The farmer was taught to match each tool to its crop. A builder fits the model to the job, not the biggest model to every job.',
      },
      {
        q: 'What does a model’s parameter count tell you?',
        options: ['How well it was trained', 'How much room it has to hold patterns', 'Whether it is right'],
        answer: 1,
        explain: 'Parameters are the learned numbers, so the count is capacity. Room is not skill: what fills it, and how well, is decided by training.',
      },
      {
        q: 'As the newsletter reports it, why did a seventy-billion-parameter model outscore one four times its size on the same training budget?',
        options: ['It was trained on much more text', 'It cheated on the tests', 'It used a bigger computer'],
        answer: 0,
        explain:
          'With a fixed budget, more parameters can leave less room for training examples. This is the newsletter’s report of named research, taught as reported.',
      },
      {
        q: 'Why can a small model trained on a company’s labeled examples sort the message I was charged after cancelling better than a large general one?',
        options: [
          'It learned that company’s own line between billing and cancellation',
          'Small models always understand English better',
          'The large model cannot read',
        ],
        answer: 0,
        explain:
          'The right box depends on what the business wants to happen next. A large model may understand the sentence and still choose wrong for that workflow, as 1 Chronicles 12:2 shows skill fitted to one fight.',
      },
      {
        q: 'When does asking a model for many answers actually help?',
        options: ['Always', 'Only when a real checker can tell the stronger answers from the weaker', 'Only when the model says it is sure'],
        answer: 1,
        explain: 'Proverbs 25:4: the vessel comes when the dross is taken away. Jeremiah 6:29: without separation, the founder melteth in vain.',
      },
      {
        q: 'Why is a model grading its own answers a weak checker?',
        options: ['It may repeat its own misunderstanding, measuring itself by itself', 'It is too slow', 'It always grades too hard'],
        answer: 0,
        explain: '2 Corinthians 10:12 names comparing ourselves among ourselves as not wise. An independent test, evidence check or person separates better.',
      },
      {
        q: 'In Exodus 17:12, what kept Moses’ hands steady until the going down of the sun?',
        options: ['His own strength', 'A stone under him, and Aaron and Hur holding up his hands', 'A long rest'],
        answer: 1,
        explain:
          'Search and tools hold up a small model the same way. When it wins with that help, part of the win belongs to the help, and a fair comparison says so.',
      },
      {
        q: 'What has this house NOT yet done, by its own measured account?',
        options: [
          'Kept any local model',
          'Weighed its code model against a vendor model on a fair, held-apart set of its own tasks',
          'Run tests on its changes',
        ],
        answer: 1,
        explain:
          'So the lesson makes no claim that the small model beats a big one here. It is named as open with a date, on the just balance of Proverbs 16:11.',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Proverbs 21:22 and Proverbs 24:5 aloud before you say one word about any machine. Then ask the room: who here has seen someone smaller beat someone bigger because they had practiced?
MINUTES 0 TO 10 - THE WALL AND THE FIELD. Proverbs 21:22 and 24:5: the taught man and the mighty city. Isaiah 28:26-27: the farmer taught to fit the tool to the grain. Say plainly that the verses are about people, and a model has no wisdom.
MINUTES 10 TO 22 - SIZE AND TRAINING. Parameters as room, with week two named. Training can outweigh size, as the newsletter reports. The training material is part of the design; variety matters.
MINUTES 22 TO 32 - ONE JOB. 1 Chronicles 12:2 and the support-desk sorter. The limit of a specialist. A reward teaches what it rewards; week eighty-four named for the teacher and the student.
MINUTES 32 TO 42 - THE FURNACE. Proverbs 25:4 and Jeremiah 6:29: extra attempts help only with a real checker. 2 Corinthians 10:12: a model grading itself. The floor: more tries for a model that rarely succeeds is more failure.
MINUTES 42 TO 52 - THE HANDS AND THE BALANCE. Exodus 17:12: search and tools, and whose win it is. One job per step. Proverbs 16:11: what a fair comparison writes down.
MINUTES 52 TO 60 - OUR HOUSE AND HIS HAND. The register, the router, the advisory review, the test files, and the comparison we have not made. Isaiah 28:29 for the bright line. John 1:29, John 3:16, Hebrews 1:8 and Colossians 1:17. Give the four household habits and the week's assignment.
WHAT NOT TO DO. Do not state the research the newsletter names as measured; it is its report. Do not say a small model is always better; it is better at the job it was trained for, with a real checker, when the comparison is fair. Do not claim our own code model beats a vendor model; we have not measured it. Do not re-teach week seventy-six's little things exceeding wise or week eighty-four's teacher and student; name them and move on. Do not let the machinery stand over the Word; the Word frames the hour.`,
    talkingPoints: [
      `A wise man scaleth the city of the mighty: understanding over walls (Proverbs 21:22).`,
      `A man of knowledge increaseth strength: training over size (Proverbs 24:5).`,
      `Instructed to discretion: the farmer was taught, not born skilled (Isaiah 28:26).`,
      `The cummin with a rod: fit the tool to the grain (Isaiah 28:27).`,
      `Both the right hand and the left: trained for one fight (1 Chronicles 12:2).`,
      `Take away the dross: the checker makes the vessel (Proverbs 25:4).`,
      `The founder melteth in vain: more heat without separation (Jeremiah 6:29).`,
      `Measuring themselves by themselves: a model grading itself (2 Corinthians 10:12).`,
      `Aaron and Hur stayed up his hands: the system around the model (Exodus 17:12).`,
      `A just weight and balance: name every advantage, count the whole cost (Proverbs 16:11).`,
      `A model has no wisdom of its own.`,
      `Wonderful in counsel, and excellent in working: the skill is a gift (Isaiah 28:29).`,
    ],
    discussionPrompts: [
      `What have you become good at by practice that someone bigger could not match?`,
      `Which tool in your work is a cart wheel on cummin, too big for the job?`,
      `What is the real checker in your work, and does it truly separate good from bad?`,
      `Who holds up your hands, and do you give them their share of the credit?`,
      `What comparison have you made that was not on a just balance?`,
      `How does Isaiah 28:29 change the way we think about our own skill?`,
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
console.log(`sov118: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov118: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov118: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov118: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov118: refusing to splice a lesson that fails the four-band ladder');
}

// -----------------------------------------------------------------------------
// Splice
// -----------------------------------------------------------------------------
const OPEN = 'export const SOVEREIGN_AI_MODULES = [';
let src2 = readFileSync(CATALOG, 'utf8');
let end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
if (end2 < 0) throw new Error('sov118: could not find the end of SOVEREIGN_AI_MODULES');

if (src2.includes(ID)) {
  if (!process.argv.includes('--rebuild')) throw new Error(`sov118: ${ID} is already in the catalog; pass --rebuild to replace it`);
  const from = src2.indexOf(`  {\n    "id": "${ID}"`);
  if (from < 0) throw new Error('sov118: the id is in the file but not as a module literal; refusing to rebuild');
  const withComma = src2.indexOf('\n  },', from);
  const atArrayEnd = src2.indexOf('\n  }\n];', from);
  const ends = [
    withComma >= 0 && withComma < end2 ? { at: withComma, len: '\n  },'.length, back: 0 } : null,
    atArrayEnd >= 0 && atArrayEnd < end2 ? { at: atArrayEnd, len: '\n  }'.length, back: ','.length } : null,
  ]
    .filter(Boolean)
    .sort((a, b) => a.at - b.at);
  if (!ends.length) throw new Error('sov118: could not find the end of the existing block; refusing to rebuild');
  const { at: closeAt, len, back } = ends[0];
  const excised = src2.slice(from, closeAt + len);
  if (excised.split('"id":').length - 1 !== 1) {
    throw new Error(`sov118: the block to excise holds ${excised.split('"id":').length - 1} ids, expected 1; refusing to rebuild`);
  }
  src2 = src2.slice(0, from - back) + src2.slice(closeAt + len);
  end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
  if (end2 < 0) throw new Error('sov118: the array is not closed after excising; refusing to rebuild');
  if (src2.includes(ID)) throw new Error('sov118: the id survived the excision; refusing to rebuild');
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
if (after.length !== before.length + 1) throw new Error(`sov118: week count went ${before.length} -> ${after.length}, expected exactly one more`);
if (before.includes(WEEK)) throw new Error(`sov118: week ${WEEK} is already taken`);
if (after[after.length - 1] !== WEEK) throw new Error(`sov118: week ${WEEK} is not the top of the course after splicing`);
const occurrences = next.split(`"${ID}"`).length - 1;
if (occurrences !== 1) throw new Error(`sov118: the new id appears ${occurrences} times, expected exactly once`);

writeFileSync(CATALOG, next);

const refs = filled.anchor.ref
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);
for (const r of refs) verseText(r);
console.log(`sov118: spliced ${ID}`);
console.log(`sov118: modules ${before.length} -> ${after.length}; top week ${after[after.length - 1]}`);
console.log(`sov118: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
