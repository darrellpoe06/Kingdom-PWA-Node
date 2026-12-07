// =============================================================================
// sov112-fill - build Sovereign A.I. week 112 and splice it into the catalog
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:Daniel 1:12}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded a daily A.I. newsletter (an issue
// dated 2026-12-02) into the lesson lane with ONE WORD above it: Lesson. Gmail
// thread `1a236dd234c4583b`. Built 2026-12-07. Links, sponsor blocks, polls and
// contact details were removed before it reached this lane.
//
// THE NUMBER. Weeks 104 to 111 are each held by a reservation and an open
// branch (reserve/sov104..sov111). This week reserved reserve/sov112 and records
// 104..111 in HELD_IN_FLIGHT (sovereign-ai-class.test.js), the convention that
// gate documents.
//
// ONE TEACHING, ONE LESSON (DR-0610). The issue carried several stories. This
// week takes ONE teaching from it: how you know an A.I. is any good - test it
// on hard cases you chose before you ran it, write the expectation down first,
// score it against the lazy guess, keep the same test for the next change, and
// do not let the machine be its own only judge. Two stories of the issue carry
// that one teaching, so both are used, as one lesson: the newsletter's skill of
// the day (three hard examples, graded by hand, kept for the next prompt
// change) and the open cell-response model (it is scored against a lazy
// baseline that predicts no change, and its proof so far is cells in dishes).
// lesson-already-built.mjs --thread found nothing; --subject matched only common
// terms. Neighbors, DECLARED in the lesson: week 77 (prove all things) teaches
// proving a claim once; week 45 (no single witness) teaches the critic who
// scores another's evidence; week 36 teaches that proving, not generating, is
// the work. This week teaches the standing test kept and re-run. The rest of the
// issue (a gadget sold through an assistant, the judge who barred A.I. from her
// courtroom, the canceled game festival, the data center air permits, a chip
// maker's testimony, a company's public filing) is not taught here. Already on
// main, and not touched: sov86 and DR-1502 (an A.I. company's public filing).
//
// WORD FIRST (DR-0127 / DR-0282). Judges 7:4 and Ecclesiastes 11:6 frame the
// hour before a word about any machine. Daniel 1:12-17 is the supporting text;
// week 25 (DR-0619, deployment) already OPENED on Daniel 1:12 for a careful
// release, so this week does not re-anchor there and names week 25 instead.
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). The newsletter is a forwarded
// source, read as a lead, never as the citation. REPORTED by the newsletter: the
// model's release on 2026-12-01, free download, nearly 20,000 genes each given
// its own word, its size and single-GPU fit, the lab work on thyroid cancer cell
// lines, the preprint not yet peer reviewed, one cell line with limited
// benefit, about one in ten cancer drugs entering human trials approved within
// ten years (a 2023 study), and an earlier independent study (2025) that found
// models of this kind did not beat simple baselines. THE MAKER'S OWN CLAIM,
// taught as the maker's: that it beat the lazy baseline on all 32 of its
// evaluations, with no numbers shared and no rivals named. REPORTED, the
// newsletter's account of an A.I. company's guidance on evaluations, and its
// own starter prompt (paraphrased here, never quoted). MEASURED in this
// repository on 2026-12-07: 2,221 test files under app/src; 917 of them carry
// at least one proven-to-catch case (1,110 such cases in all); every push runs
// the whole suite (.github/workflows/ci.yml, sharded, every shard must pass);
// the four-band measure is one fixed test (four-band-ladder.js) read by 96
// files. STILL OPEN: whether labs outside the maker reproduce its predictions,
// and what its numbers are once shared. re-review: 2027-03-01.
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

// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov112: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov112: reference does not resolve in the corpus -> "${r}"`);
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


const WEEK = 112;
const ID = 'sov112-bring-them-down-unto-the-water';
const TITLE = 'Bring them down unto the water - test an A.I. on the hard cases, against the lazy guess, and keep the test';

// -----------------------------------------------------------------------------
// The sentences every reader place must carry, so a reader who reads ONE band
// still gets the tiers, the house finding and the date (DR-0795).
// -----------------------------------------------------------------------------
const REVIEW = 're-review: 2027-03-01';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. ESTABLISHED, and stated plainly: a fair test names its cases and its expectation before it runs; a score means little until it is set beside the lazy guess; most drugs that enter human trials are never approved; and a test kept and run again after every change is how a fix in one place is kept from breaking another. REPORTED by the newsletter, a forwarded source we read as a lead and not as the citation: the cell model's release, its size, its free download, the thyroid cancer work in dishes, the preprint not yet peer reviewed, the one-in-ten approval figure from a 2023 study, and an earlier independent study that found models of this kind did not beat simple baselines. THE MAKER'S OWN CLAIM, taught as the maker's: that it beat the lazy baseline on all 32 of its evaluations, with no numbers shared and no rivals named. MEASURED in our own files: 2,221 test files; 917 of them carry at least one proven-to-catch case; the whole suite runs on every push. STILL OPEN: whether labs outside the maker reproduce its predictions, and what its numbers are once shared. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. Some things are sure. A fair test is picked before you start. You write down what good looks like first. You check the helper against a lazy guess. A news letter told us about a new cell helper. Its makers say it beat the lazy guess. They did not show the numbers yet. It has only been tried on cells in dishes, not on sick people. We looked at our own app. It has more than two thousand test files. They run every time we change the app. Some things are still open. Will other labs get the same answer? We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Sure: a fair test picks its cases first, writes down what good looks like, and checks the result against the lazy guess. Reported by the newsletter: the cell model, its free download, and the cancer cells in dishes, from a paper that other scientists have not yet reviewed. The maker's own claim, which we report as theirs: it beat the lazy guess on all 32 of its tests, with no numbers shown. Measured in our own files: 2,221 test files, and 917 of them prove they can catch a real mistake. The whole set runs on every change. Still open: whether other labs get the same results. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Established: a fair test fixes its cases and expectations before the run, and a score only counts next to the lazy baseline. Reported by the newsletter: the model's release, its size, the thyroid cancer work in dishes, a preprint without peer review, and an earlier study where models like this did not beat simple baselines. The maker's claim, kept as the maker's: it beat the baseline on all 32 evaluations, with no numbers published. Measured in our repo: 2,221 test files, 917 with a proven-to-catch case, and the full suite on every push. Still open: outside replication, and the numbers themselves. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. That a fair test fixes its cases and its expectation before it is run, that a score means little until it is set beside the lazy guess, and that most drugs entering human trials are never approved, are established. The release of the cell model, its size, its free download, the laboratory work on thyroid cancer cells, the preprint not yet reviewed by other scientists, the one-in-ten figure, and the earlier independent study in which such models did not beat simple baselines are reported by the newsletter, a forwarded source read here as a lead rather than as the authority. That the model beat its lazy baseline on all 32 of its evaluations is the maker's own claim, made without published numbers, and is reported as such. What this lesson says of the house is traced to its own files: 2,221 test files, of which 917 carry at least one case proving that the check can catch a real fault, and the whole suite run on every change. Whether laboratories outside the maker will reproduce its predictions, and what its numbers prove to be once shared, remain open questions. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - how would you test whether a new helper is any good before you trust it - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, Daniel 1:12. Children, ask your mother, your father or a grandparent about a time they tried something new for a while before they trusted it, and how they knew it worked; hear the whole of it before you reply, then retell their story back to them in your own words. Then ask a friend this: what do we trust that we have never tested on a hard day. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - if a new friend says they can help with homework, how would you check - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, Daniel 1:12. Children, ask your mom or your dad or your grandma or your grandpa about a time they tried something for ten days. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: what is the hardest question we could ask a helper. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - when an app or a chatbot gives you an answer, how do you know it is right - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, Habakkuk 2:2. Children, ask your mom, your dad or a grandparent about a tool or a person they trusted too fast, and what they learned; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: what three hard questions would we ask before we trusted a helper with our work. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if you used A.I. for a school project, how would you prove it did the job and did not just sound right - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, Lamentations 3:40. Children, ask your mom, your dad or a grandparent about a time a fix in one place broke something somewhere else, and how they found it; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: what would the lazy guess score on our test, and do we beat it. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - what did you test before you trusted it, in the work of your own years, and how - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Judges 7:4. Children, ask your parents or your grandparents about a doctor's word, a new medicine or a new method that sounded certain and was not yet proven, and how they weighed it; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: who checks the checker in our house. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson. The Word opens it, and no word about machines stands above
// that frame.
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a daily A.I. newsletter into this lane with ONE WORD typed above it: Lesson. The issue carried many stories. One teaching runs through two of them, and that is the teaching of this week: how do you know a new helper is any good, before you trust it with real work? Its advertising, its polls and its links are left out; the teaching needs none of them.`,
  `THE WORD FIRST, AT THE WATER AND IN BABYLON. Long before any machine, Gideon stood before an army of thirty-two thousand, and a count told him nothing about who could carry the battle. Then Yahweh said: {{kjv:Judges 7:4}} The hard test sorted what the easy count could not.
In Babylon, a young captive named Daniel was handed a diet he would not eat. He did not argue, and he did not simply refuse. He offered the steward a test: {{kjv:Daniel 1:12}} Look at what he asked for. A set time, ten days, fixed before it began. A thing to measure, named in advance: {{kjv:Daniel 1:13}} And a comparison. Not Daniel against nothing, but Daniel against the ordinary way, the young men eating the king's portion. The steward agreed, and the test ran: {{kjv:Daniel 1:14}} Then the result was read by the one who had set the terms, not by Daniel himself: {{kjv:Daniel 1:15}}
Notice who judged. Daniel did not grade his own diet. The steward looked. And notice where the credit went. The record does not say pulse made them wise. It says: {{kjv:Daniel 1:17}} The test showed what was true. The gift was His.
Then the Preacher adds the other half: {{kjv:Ecclesiastes 11:6}} We sow, and we do not know which seed will prosper. A good test does not make us sure of the harvest. It tells us where to sow first.
Those pictures carry this whole lesson. Prove a helper on hard cases, on terms you set before you start, against the ordinary way, judged by someone other than the helper. And hold even a good result as a reason to sow, not as the harvest.`,
  `THE LAZY GUESS. The newsletter's first story was about a new model, released free for anyone to download, that predicts how human cells respond to a drug before anyone runs the experiment. Its makers turned each cell into a kind of sentence: the genes that are switched on, written out in order, with nearly twenty thousand genes each given its own word. The model reads that sentence beside a drug's structure and lists the handful of genes that should rise or fall.
Here is the part every builder needs. In most experiments, most genes do nothing. So a lazy model that always answers same as average, nothing changed, scores well without knowing anything. That lazy answer is called the baseline, and it is the line a real model must clear. The makers say theirs was the only model in their study to beat the baseline on all 32 of their evaluations. That is their claim. Their page shares no numbers and names no rivals, and an earlier independent study, the newsletter reports, found that models of this kind did not beat simple baselines at all.
So the first lesson of the week is plain. A score means nothing until you know what the lazy guess would have scored. Daniel was not measured against an empty room. He was measured against the king's table.`,
  `A TRIAGE TOOL, NOT A CURE. The newsletter is honest about what the model is. It is a way to decide which experiments to run first. The lab still decides what works. With university researchers, drugs it flagged made resistant thyroid cancer cells easier for engineered immune cells to attack, in lab dishes. Not in patients. The paper has not yet been reviewed by other scientists. In one cell line, the benefit was limited even though the target was there.
And the newsletter sets that beside a hard number: about one in ten new cancer drugs entering human trials won approval within ten years, according to a 2023 study. A good prediction does not change that number by itself. It may help a small lab choose which seed to sow first. {{kjv:Ecclesiastes 11:6}} That is a real gift, and it is not healing. Healing belongs to Another: {{kjv:Psalms 103:3}}`,
  `PICK THE HARD CASES. The newsletter's second story was a skill for anyone who uses A.I. in their work. It reports that an A.I. company found the same trouble across many teams building agents: spot checks work early, but once the system changes, a fix in one place quietly breaks something somewhere else. Its answer is an evaluation: a repeatable test with a task and a way to judge the result.
You do not need a software team to do this. Say you use an assistant to summarize meetings. Pick three old meetings, and pick them because they are hard: one plain meeting, one where people made decisions that contradict each other, and one where nobody clearly owned the next step. One good summary of an easy meeting proves very little. Three hard ones tell you much more.
That is Gideon's water again: the hard case sorts what the easy count cannot.`,
  `WRITE IT DOWN FIRST. Before you run anything, write down what a useful summary must include: the decisions, who owns each one, the deadlines, the questions still open. Write it before you see the answer, so the answer cannot quietly change what you were looking for. {{kjv:Habakkuk 2:2}} A plain expectation, written on the table before the run, is how anyone who reads it can tell whether the work hit the mark.
Then run all three. Grade them yourself, against what you wrote. The newsletter's starter idea is worth keeping, in our own words: ask the assistant to list what a useful summary of this meeting must include before it writes the summary, then to write it, then to flag any name, promise or date it is not sure of.`,
  `DO NOT LET THE HELPER BE ITS OWN ONLY JUDGE. You may ask the assistant to help you build the checklist. But do not let it be the only judge of its own work. Check its summary against the meeting itself, especially the names, the promises and the deadlines, because those are exactly the places a fluent answer can be quietly wrong. The steward looked at Daniel's face. Daniel did not write the report on himself.`,
  `KEEP THE SAME THREE. Here is the payoff. Keep the same three meetings. The next time you change your instructions, run all three again. A change that helps one may quietly hurt another, and you will only see it if the old cases are still on the table. {{kjv:Lamentations 3:40}} Search and try, and then try again, every time the way changes.`,
  `OUR OWN HOUSE, MEASURED, NOT PAINTED. This house runs on exactly this discipline, because an A.I. writes much of its code. We counted on the day this lesson was written. There are 2,221 test files in the app. Every push of every branch runs the whole suite, split into parts that must each pass, so an old case is never left off the table. 917 of those files carry at least one case that proves the check can catch a real mistake. That is the house's answer to the lazy guess: a check that always says pass is the lazy baseline of testing, so a check here must first be shown failing on a planted error before it is trusted. And the measure every new lesson must meet, the four-band ladder this very lesson passed, is one fixed test, kept the same and read by 96 files.
The house also refuses to let the helper be its own only judge. The A.I. writes the work, and it cannot talk past a gate that fails. An earlier record of this house says it plainly: many agents agreeing is not proof. The plumb line is held from outside.
And the house is honest about the edge. A test only proves what it was built to catch. Whatever no case covers is still open, and it is named rather than painted.`,
  `WHAT IS NEW HERE. One teaching, one lesson. Week seventy-seven teaches proving a claim once; week forty-five teaches the critic who scores another's evidence; week thirty-six teaches that proving, not producing, is the work. Week twenty-five opened on Daniel's ten days to teach a careful release. This week reads the same chapter for how a helper is judged, and teaches the standing test: chosen hard, written first, scored against the lazy guess, judged from outside, and kept for every change that follows.`,
  `THE BRIGHT LINE. A good test is good stewardship. It does not make anything true, and it does not heal anyone. It shows what is already so. The four young men in Babylon were proven by a test, and the gift was His. We test with Wisdom, keep the test with Understanding, read the result with Knowledge, and never mistake a passing score for the One who gives.`,
  `IT IS HIS HAND. The test of all tests was passed by One. He is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands for ever, {{kjv:Hebrews 1:8}} the One by whom all things consist. {{kjv:Colossians 1:17}}`,
  `FOUR THINGS FOR THE HOUSE. One: before you trust a helper, choose three hard cases, not three easy ones. Two: write down what good looks like before you run it, and ask what the lazy guess would score. Three: grade it yourself, against the real thing, and never let the helper be its own only judge. Four: keep the same cases and run them again after every change.`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
WHO SENT THIS. Darrell sent us a letter about A.I. helpers. He wrote one word on top. The word was Lesson. The letter asked a good question. How do you know a new helper is good, before you trust it?
THE WORD FIRST. Long ago Gideon had lots and lots of men. Counting them did not tell him much. So Yahweh gave a hard test at the water. {{kjv:Judges 7:4}} The hard test showed what the count could not.
Later, a boy named Daniel lived far from home. The king gave him rich food. Daniel did not want it. So he asked for a test. {{kjv:Daniel 1:12}} He picked the time. Ten days. He picked what to look at. Their faces. {{kjv:Daniel 1:13}} He said, look at us, and look at the boys who eat the king's food. Then you choose. The man said yes. {{kjv:Daniel 1:14}} When ten days were done, the man looked. {{kjv:Daniel 1:15}} Daniel and his friends looked better.
Who checked? Not Daniel. The man checked. And who gave the good gift? Yahweh did. {{kjv:Daniel 1:17}}
The Bible also says we plant seeds and do not know which ones will grow. {{kjv:Ecclesiastes 11:6}} A test does not make the seed grow. It helps us know where to plant first.
THE LAZY GUESS. Here is a fun idea. Some scientists made a computer helper. It guesses what a sick cell will do when it gets medicine. But most of the time, most parts of a cell do nothing. So a lazy helper could always say, nothing changed. And it would be right a lot! That lazy answer is the line to beat. The makers say their helper beat the lazy answer. They have not shown their numbers yet. So we wait and see.
Think about Daniel again. Nobody set him beside an empty room. He was set beside the boys who ate the king's food. A good test always asks, better than what?
NOT A CURE. The new helper has only been tried on cells in little dishes. It has not been tried on sick people. Most new medicines do not work out in the end. The helper can help a lab choose what to try first. That is good. But it does not heal anyone. Yahweh heals. {{kjv:Psalms 103:3}}
PICK THE HARD ONES. Now here is a skill you can use. Say a helper writes short notes about a meeting. How do you test it? Do not pick an easy meeting. Pick three hard ones. One is plain. One where people said opposite things. One where nobody said who would do the next job.
Remember Gideon at the water. A hard test shows more than an easy one.
WRITE IT FIRST. Before the helper starts, write down what a good answer needs. Who said what? Who will do the job? When is it due? Write it first. Then you can not change your mind after. {{kjv:Habakkuk 2:2}} The Bible says write it plain.
YOU CHECK IT. The helper can help you make your list. But the helper can not be the only one who checks. You check. Look at the names. Look at the dates. Those are the places a helper can be wrong and still sound sure.
KEEP THE SAME THREE. Keep your three hard meetings. Next time you change the helper, test all three again. A fix in one place can break another place. You will only see it if you test again. {{kjv:Lamentations 3:40}} Look again. And again.
A STORY ABOUT A SPELLING HELPER. A girl got a new spelling helper on her tablet. On day one she gave it easy words. Cat. Dog. Sun. It got them all right. Her big brother said, that is too easy. Give it hard words. So she wrote down three hard words and the right way to spell each one. She did it before she asked the helper. The helper got two right and one wrong! She kept the list. Next week the helper got an update. She tried the same three words again. Now it got all three. She was glad she kept the list.
OUR OWN HOUSE. Our app has lots of tests. More than two thousand test files! They all run every time we change the app. Many of them first prove they can catch a mistake. A test that always says yes is a lazy test. So we check that our tests can say no. And the A.I. that helps write our app is not the only judge. The tests judge its work.
YAHWEH GIVES THE GIFT. A good test is a good thing. But a test does not make anything true. It only shows what is true. Every good gift comes from Yahweh.
JESUS IS THE LAMB. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} The Father gave His Son because He loves us. {{kjv:John 3:16}} His throne lasts forever. {{kjv:Hebrews 1:8}} He holds everything together. {{kjv:Colossians 1:17}}
FOUR THINGS TO DO. Pick hard tests, not easy ones. Write down what good looks like first. Check it yourself. Keep your tests and use them again.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter about A.I. with one word on top: Lesson. Two of its stories ask the same question. How do you know an A.I. helper is good before you trust it with real work?
THE WORD FIRST. Gideon had thousands of soldiers, and counting them told him almost nothing. Then came the test at the water: {{kjv:Judges 7:4}} The hard test showed what the count could not.
Daniel was a teenager taken to Babylon. The king's kitchen sent him food he would not eat. Instead of a fight, he offered a test: {{kjv:Daniel 1:12}} He set the length before it began. He named what would be measured: {{kjv:Daniel 1:13}} And he compared himself with the young men eating the king's food, not with nobody. The steward agreed: {{kjv:Daniel 1:14}} At the end, the steward looked, not Daniel: {{kjv:Daniel 1:15}} And the Word says where the real gift came from: {{kjv:Daniel 1:17}}
Solomon adds the other side: {{kjv:Ecclesiastes 11:6}} You plant, and you do not know which seed will grow. A test helps you choose where to plant first. It does not make the harvest.
BEAT THE LAZY GUESS. The first story is about a free model that predicts how human cells react to a drug. It writes each cell as a kind of sentence, a list of the genes that are switched on, and it gives nearly twenty thousand genes their own word. Then it predicts which genes will go up or down.
Here is the catch. In most experiments, most genes barely move. So a lazy model that always says nothing changed gets a decent score without knowing anything. That lazy answer is the baseline, and a real model has to beat it. The makers say theirs beat the baseline on all 32 of their tests. But they have not shown the numbers, and an earlier study found that models like this did not beat simple baselines. So the honest answer for now is: maybe, and we will see.
Remember Daniel. A test always asks, better than what?
A HELPER, NOT A HEALER. So far the model has only been tried on thyroid cancer cells in lab dishes, in a paper other scientists have not reviewed yet. One kind of cell barely responded. And the newsletter shares a hard fact: only about one in ten new cancer drugs that reach human trials end up approved. The model may help a lab pick which experiments to try first. That matters. But it is not a cure, and healing is not a prediction: {{kjv:Psalms 103:3}}
PICK THREE HARD ONES. The second story is a skill you can use this week. Say you use A.I. to summarize class notes or a club meeting. Do not test it on the easy one. Pick three hard ones: a simple meeting, one where people decided opposite things, and one where nobody said who would do the next step.
Remember Gideon at the water: a hard test shows what a count cannot.
WRITE IT DOWN FIRST. Before you run anything, write down what a good summary has to include: decisions, who owns them, due dates, and open questions. {{kjv:Habakkuk 2:2}} Write it first, so you cannot move the target after you see the answer.
YOU ARE THE JUDGE. The A.I. can help you make the checklist. But it cannot be the only one grading its own work. Check its answer against the real notes, especially names, promises and dates. Those are where a smooth answer is most often wrong.
RUN THEM AGAIN. Keep the same three. Next time you change how you ask, run all three again. A change that fixes one can quietly break another. {{kjv:Lamentations 3:40}} Try again every time something changes.
YOUR SCIENCE FAIR. You already know this from science class. A fair experiment has a control group, the thing you compare against. You write your hypothesis before the experiment, not after. You measure the same way each time. And a judge who did not run the project checks your work. Daniel's ten days had every one of those. So does a good A.I. test. A tool that sounds smart is not the same as a tool that beats the control.
A QUICK EXAMPLE. Say a study app makes quiz questions from your notes. You test it on the chapter about the water cycle, the easiest chapter, and it does great. Then you test it on the chapter with three dates that are easy to mix up. It swaps two of them. That one hard chapter taught you more than ten easy ones. Write down the right dates first, keep that chapter as one of your three, and check it again after every update.
OUR OWN HOUSE. We counted our own files. Our app has 2,221 test files, and every change runs all of them. That means old tests stay on the table, just like the same three meetings. 917 of those files include a test that proves the check can catch a planted mistake, because a check that always passes is the lazy guess of testing. And the A.I. that helps write our app does not grade itself. The tests do, and it cannot argue past a test that fails.
THE BRIGHT LINE. A test is a good tool. It does not make something true. It shows what is already true. The gift is Yahweh's.
IT IS HIS HAND. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne lasts forever, {{kjv:Hebrews 1:8}} the One who holds all things together. {{kjv:Colossians 1:17}}
FOUR THINGS. Pick hard cases. Write the expectation first and ask what the lazy guess would score. Grade it yourself against the real thing. Keep the cases and run them again after every change.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
WHO SENT THIS. Darrell forwarded an A.I. newsletter with one word above it: Lesson. Two of its stories teach one skill. How do you evaluate a model or an A.I. workflow before you trust it?
THE WORD FIRST. Start at the water. Gideon's army was too big to read by count, so Yahweh moved the test: {{kjv:Judges 7:4}} The hard case sorted what the headcount could not.
Then Daniel 1, which is a controlled trial. Daniel proposed it: {{kjv:Daniel 1:12}} A fixed duration, set in advance. A defined measure: {{kjv:Daniel 1:13}} And a control group, the young men eating the king's portion. The steward ran it: {{kjv:Daniel 1:14}} Then the steward, an outside judge, read the result: {{kjv:Daniel 1:15}} The text is clear about cause, too: {{kjv:Daniel 1:17}} The test revealed the outcome. Yahweh gave it.
Ecclesiastes adds humility: {{kjv:Ecclesiastes 11:6}} You do not know which seed will prosper. A good evaluation tells you where to sow first. It does not promise the harvest.
THE BASELINE. The first story is a free, open cell-response model. Each cell becomes an ordered sentence of active genes, with about twenty thousand genes each given a dedicated token. Paired with a drug's structure, the model predicts which genes move up or down against the average response.
Why the average? In most perturbation experiments, most genes do not change. So a model that always predicts no change looks decent while knowing nothing. That is the baseline. The makers claim theirs was the only model in their study to beat it on all 32 evaluations. Hold that as their claim. They published no numbers and named no rivals, and an earlier independent study found models like this did not beat simple baselines. Until outside labs reproduce the results, the honest status is: promising, still open.
TRIAGE, NOT TREATMENT. The proof so far is thyroid cancer cell lines in dishes, from a preprint not yet peer reviewed. One line showed limited benefit despite having more of the target. And roughly one in ten cancer drugs entering human trials gets approved within ten years, per a 2023 study the newsletter cites. So this is a triage tool. It ranks experiments. It does not cure. {{kjv:Psalms 103:3}}
CHOOSE HARD CASES. The second story is an eval you can run without a dev team. Say you use A.I. to summarize meetings. Pick three real transcripts that are hard in different ways: one routine, one with conflicting decisions, one with no clear owner. Easy cases flatter a system. Hard cases expose it, as the water did for Gideon.
WRITE THE EXPECTATION FIRST. Before running anything, write the rubric: decisions, owners, deadlines, open questions. {{kjv:Habakkuk 2:2}} Writing it first stops you from moving the goalposts after you see the output.
DON'T LET THE MODEL GRADE ITSELF. Let the A.I. help draft the rubric, but you grade the output against the transcript. Check names, commitments and dates first, because a fluent model can be confidently wrong exactly there.
REGRESSION. Keep the same three cases. Every time you change the prompt, rerun all three. A tweak that fixes one transcript can quietly break another, and only a fixed set will show it. {{kjv:Lamentations 3:40}}
A BUILD YOU MIGHT MAKE. Say you build a bot that answers questions about your school's schedule. Before launch, write ten questions, including three nasty ones: a holiday week, a half day, and a question about an event that was canceled. Write the correct answer to each before you run the bot. Then ask what the lazy bot would score, one that always replies check the website. If your bot cannot beat that, it is not ready. Grade it yourself. Save the ten questions in a file. Every time you change the prompt or the model, rerun them and compare scores. When a real user finds a new failure, add that question to the file, so the bot can never quietly fail it again.
WHY THIS MATTERS. Without a fixed test, every change is a guess, and good-sounding output hides regressions. With one, you can say exactly what got better and what got worse. That is the difference between a demo and a tool.
THREE COMMON MISTAKES. First, testing only on examples the tool was built around, which is like grading a student on the exact questions from the review sheet. Second, reading the output before deciding what good looks like, so the standard bends to fit the answer. Third, asking the same model to score its own work and calling that a review.
OUR OWN HOUSE. We measured our own repo. There are 2,221 test files, and every push runs the full suite in shards that must all pass, so old cases stay on the table. 917 files include a proven-to-catch case: the check is shown failing on a planted error before it is trusted, because a check that always passes is the lazy baseline of testing. The four-band measure this lesson passed is one fixed test reused by 96 files. And the A.I. that writes code here is not its own judge. The gates are, and it cannot talk past a red one.
THE BRIGHT LINE. Evaluation is stewardship. It reveals truth. It does not create it, and it never heals. The gift is Yahweh's.
IT IS HIS HAND. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands forever, {{kjv:Hebrews 1:8}} the One in whom all things hold together. {{kjv:Colossians 1:17}}
FOUR THINGS. Choose hard cases. Write the expectation first and beat the baseline. Grade it yourself, never the model alone. Keep the set and rerun it after every change.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
WHO SENT THIS. Darrell forwarded a daily newsletter on artificial intelligence with the single word Lesson written above it. Among its several stories, two share one teaching: how a person may know whether a new mechanical helper deserves trust before it is given real work.
THE WORD FIRST. Gideon's host of thirty-two thousand could not be understood by counting, and so Yahweh moved the trial to the water: {{kjv:Judges 7:4}} The difficult case disclosed what the count could not.
In the court of Babylon, Daniel declined the king's provisions, and rather than contend with the steward he proposed a trial: {{kjv:Daniel 1:12}} The term was fixed beforehand. The measure was named beforehand: {{kjv:Daniel 1:13}} And the comparison was not with nothing, but with the ordinary course, the young men who ate at the king's table. The steward consented and conducted it: {{kjv:Daniel 1:14}} At its close the result was read by the steward, not by Daniel: {{kjv:Daniel 1:15}} The record is careful to assign the cause where it belongs: {{kjv:Daniel 1:17}} The trial disclosed the outcome; the gift was Yahweh's.
The Preacher supplies the needed humility: {{kjv:Ecclesiastes 11:6}} No trial guarantees which seed will prosper. A sound trial tells us where to sow first.
THE LAZY GUESS. The first story concerns a model released freely for anyone to use, which predicts how human cells will respond to a drug before the experiment is performed. Each cell is rendered as a kind of sentence, the active genes listed in order, with nearly twenty thousand genes each assigned its own word, and the model predicts which genes will rise or fall. The point of lasting value is this. In most such experiments most genes do not change, so a careless model that always predicts no change will appear competent while understanding nothing. That careless answer is the baseline, and any model worth trusting must surpass it. The makers state that theirs alone, in their own study, surpassed it on all 32 of their evaluations. That is their statement. They have published no figures and named no competitors, and the newsletter reports that an earlier independent study found models of this kind failed to surpass simple baselines. Daniel was weighed against the king's table; every claim of excellence must say against what.
AN AID TO CHOICE, NOT A REMEDY. The newsletter is candid. The evidence so far concerns thyroid cancer cells in laboratory dishes, described in a paper not yet reviewed by other scientists, and in one line of cells the benefit was limited. It also records that only about one in ten new cancer drugs entering human trials won approval within ten years, according to a 2023 study. The model may help a laboratory decide which experiments to attempt first, and that is a genuine service. It is not healing, which belongs to Another: {{kjv:Psalms 103:3}}
CHOOSE THE DIFFICULT CASES. The second story offers a discipline anyone may practice. Suppose an assistant is used to summarize meetings. Select three past meetings, each difficult in its own way: one ordinary, one in which the decisions contradicted one another, and one in which no one clearly took responsibility for the next step. Easy cases flatter; difficult ones reveal, as the water did for Gideon.
WRITE THE EXPECTATION BEFOREHAND. Before anything is run, write down what a useful summary must contain: the decisions, those responsible, the dates, and the questions left open. {{kjv:Habakkuk 2:2}} An expectation set down in advance cannot be quietly revised once the answer has been seen.
DO NOT LET THE HELPER JUDGE ITSELF. The assistant may help prepare the list, but it must not be the only judge of its own work. Compare its summary with the meeting itself, giving particular care to names, commitments and deadlines, for those are precisely where a fluent answer may be mistaken without seeming so.
KEEP THE SAME CASES. Retain the same three meetings, and whenever the instructions are altered, run all three again. An improvement in one case may quietly cost another, and only a fixed set will disclose it. {{kjv:Lamentations 3:40}}
AN ILLUSTRATION FROM ORDINARY LIFE. A family physician, offered a new testing device by a persuasive salesman, does not try it on the patient whose answer she already knows. She keeps a small file of difficult cases from years of practice: the patient whose symptoms misled everyone, the result that looked normal and was not, the case two specialists disagreed on. She writes her own reading of each before she runs the device, compares the device not with perfection but with what an ordinary careful guess would have said, and asks a colleague to look over the results. If the device is updated next year, she brings out the same file again. Nothing in that habit is new. It is Daniel's ten days, kept on a shelf.
OUR OWN HOUSE. The house's own files were examined on the day this lesson was written. The application holds 2,221 test files, and every change runs the whole of them, divided into parts each of which must pass, so that no earlier case is ever left aside. Of those files, 917 contain at least one case demonstrating that the check can detect a deliberately planted fault; a check that always passes is the careless baseline of testing, and the house will not trust one. The measure that every new lesson must meet, which this lesson met, is a single fixed test read by 96 files. And the artificial intelligence that drafts much of the work here is not its own judge: the checks are, and it cannot argue past one that fails. An earlier record of this house states plainly that many agents in agreement are no proof.
THE BRIGHT LINE. Testing is faithful stewardship. It discloses what is true; it creates nothing, and it heals no one. The gift is Yahweh's.
IT IS HIS HAND. The Lamb of Yahweh, {{kjv:John 1:29}} the Son whom the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne endures for ever, {{kjv:Hebrews 1:8}} is the One in whom all things consist. {{kjv:Colossians 1:17}}
FOUR THINGS FOR THE HOUSE. Choose difficult cases rather than easy ones. Write the expectation beforehand, and ask what the careless guess would have scored. Judge the result yourself against the real matter, never by the helper's word alone. Keep the same cases, and run them again after every change.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a daily A.I. newsletter with ONE WORD typed above it: Lesson. Two of its stories teach one skill: how you know a helper is good before you trust it.
THE WORD FIRST. Judges 7:4 opens the hour - an army a count could not read, sorted by one hard test at the water - with Ecclesiastes 11:6 beside it - we sow, and do not know which seed will prosper. Daniel 1:12-15 gives the rest of the method: a test whose time, measure and comparison were fixed before it ran, read by the steward and not by Daniel. {{kjv:Judges 7:4}} {{kjv:Ecclesiastes 11:6}}
THE TEACHING. Choose hard cases, not easy ones. Write down what good looks like before you run. Ask what the lazy guess would score, and beat it. Grade the result yourself against the real thing, and never let the helper be its own only judge. Keep the same cases and run them again after every change. A new cell-response model shows why: in most experiments most genes do nothing, so a lazy no-change guess scores well, and the makers' claim to beat it waits on numbers and outside labs.
THE BRIGHT LINE. A test shows what is true; it heals no one. {{kjv:Psalms 103:3}}
THE TIERS. ESTABLISHED: fair tests fix cases and expectations first and compare against a baseline. REPORTED by the newsletter: the model, its free download, the cells in dishes, a preprint not yet peer reviewed, the one-in-ten approval figure, an earlier study where such models did not beat baselines. THE MAKER'S CLAIM: beating its baseline on all 32 evaluations, no numbers shared. MEASURED: 2,221 test files, 917 with a proven-to-catch case, the whole suite on every push. STILL OPEN: outside replication and the numbers. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 112, because a house that builds with A.I. must know how to prove what it builds.
CLOSE. {{kjv:John 1:29}} Jesus, the Lamb of Yahweh and the Eternal Son, is the One by whom all things consist.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 112 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One helper you use that you have never tested on a hard case. Three hard cases you will test it on, with what a good answer must include, written before you run it. And what the lazy guess would have said. {{kjv:Daniel 1:12}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Judges 7:4}} {{kjv:Ecclesiastes 11:6}} {{kjv:Daniel 1:12}} {{kjv:Daniel 1:13}} {{kjv:Daniel 1:15}} {{kjv:Habakkuk 2:2}} {{kjv:Lamentations 3:40}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own work.
First, read Daniel 1:8-20. Mark the four parts of the test: the time, the measure, the comparison, and the judge. Write one sentence on which of those four your own checking usually leaves out.
Second, read Judges 7:2-7. Write down what the count could not tell Gideon, and what the test at the water did.
Third, read Ecclesiastes 11:1-6. Write down what the Preacher says we cannot know, and what he tells us to do anyway.
And one verification reading, because this course works this way. That a fair test fixes its cases first and compares against a baseline is established. The cell model's details are the newsletter's report. That it beat its baseline on all 32 evaluations is the maker's claim. Our own test count is measured from our files. Whether outside labs reproduce the model is still open.`,
    plan: `PLAN. Decide four steps before the week starts, and decide who hears them.
One: the helper. Name one A.I. tool or other helper you rely on.
Two: the cases. Choose three hard cases for it, each hard in a different way.
Three: the expectation. For each case, write down what a good answer must include, before you run it, and what the lazy guess would have said.
Four: the judge. Decide how you will check the answer against the real thing, and who besides you will look.
Then name the person who will ask you about all four on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Run the three cases and grade them yourself against what you wrote.
Change one thing about how you use the helper, and run all three again. Write down what got better and what got worse.
Teach the verse at a meal: prove thy servants ten days. Ask a child how they would test a new helper.
At the end of the week, answer three questions to the person who is asking. Did it beat the lazy guess? Where was it wrong? Will you keep the three cases?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lesson, over an A.I. newsletter, answered from the Word.`,
    `The hour opened at the water, Judges 7:4, before any word about machines.`,
    `Daniel 1:13-15: a test with its time, measure and comparison fixed first, read by the steward.`,
    `Daniel 1:17: the test showed the outcome; the gift was Yahweh's.`,
    `Ecclesiastes 11:6: a good test tells you where to sow first, not which seed will prosper.`,
    `The lazy guess named: why a no-change answer scores well, and why a real model must beat it.`,
    `A new cell-response model taught honestly: the maker's claim kept as the maker's, the proof so far in dishes.`,
    `Triage, not a cure: about one in ten trial drugs approved, and healing is His (Psalms 103:3).`,
    `Pick three hard cases, not easy ones (Judges 7:4).`,
    `Write the expectation down before the run (Habakkuk 2:2).`,
    `Never let the helper be its own only judge: check names, promises and dates against the real thing.`,
    `Keep the same cases and run them after every change (Lamentations 3:40).`,
    `Our own house measured: 2,221 test files, 917 with a proven-to-catch case, the whole suite on every push.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, by whom all things consist (John 1:29; Colossians 1:17).`,
    `The established, the reported, the maker's claim, the measured and the still open told apart in every reader place, with a dated re-review.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Habakkuk 2:2',
      title: 'The church bulletin helper',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A church secretary began using an assistant to turn the deacons' meeting notes into the weekly bulletin. The first week it was wonderful. The notes were short and the meeting had been simple.
The third week the meeting had been long. Two deacons had disagreed about the date of the fall supper, and nobody had said who would call the caterer. The bulletin came out with a confident date, the wrong one, and a line saying the caterer was confirmed. Three families planned around it.
The secretary did not throw the assistant away. She took that meeting and two other hard ones from the past year, and on an index card for each she wrote what the bulletin should have said: the dates, the names, and the things still undecided. She kept the cards in her desk. Every time she changed how she asked the assistant, she ran all three and checked them against the cards herself. The next time a meeting left something undecided, the bulletin said so plainly. The pastor asked her later what had changed. She said she had stopped testing it on the easy weeks.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Daniel 1:13',
      title: 'Ninety-five percent, better than what',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A small company bought a tool that promised to flag fraudulent invoices. The salesman showed a chart: ninety-five percent accurate. The owner was impressed and signed.
Six months later an auditor asked one question. How many of the company's invoices were fraudulent to begin with? The answer was about five in a hundred. So a tool that never flagged anything at all, that simply said every invoice was fine, would also have been ninety-five percent accurate. The auditor ran the tool's past results against that lazy answer. It had caught almost none of the real fraud. It had matched the lazy guess and been praised for it.
The owner kept the tool for one purpose: the auditor built a small file of the fraud cases they had actually found, wrote down what the tool should have said about each one, and ran every new version against that file before anyone trusted it again. The first new version failed. The third one passed. The owner said afterward that the chart had never been a lie. It had simply never said better than what.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'In Daniel 1:12, what did Daniel fix before the test began?',
        options: ['Nothing; he waited to see', 'A set time, ten days, and what would be given', 'Which steward would win'],
        answer: 1,
        explain:
          'Prove thy servants, I beseech thee, ten days. The time and the terms were set before the test ran, and the comparison with the king’s table followed in Daniel 1:13.',
      },
      {
        q: 'Who read the result of Daniel’s test?',
        options: ['Daniel himself', 'The steward who had set the terms', 'The king’s cooks'],
        answer: 1,
        explain:
          'The steward looked at their countenances at the end of ten days (Daniel 1:15). The one being tested did not grade himself, which is why a helper must never be its own only judge.',
      },
      {
        q: 'Why does a lazy model that always predicts no change score well on cell experiments?',
        options: ['Because in most experiments most genes do nothing', 'Because it is secretly very smart', 'Because cells never change'],
        answer: 0,
        explain:
          'Most genes barely move in most experiments, so guessing no change is often right while knowing nothing. That lazy answer is the baseline a real model must beat.',
      },
      {
        q: 'What is the honest status of the makers’ claim that their model beat the baseline on all 32 evaluations?',
        options: ['Proven by outside labs', 'Their own claim, with no numbers shared yet, waiting on outside labs', 'Disproven'],
        answer: 1,
        explain:
          'It is the maker’s claim. Their page shares no numbers and names no rivals, and an earlier independent study found models of this kind did not beat simple baselines. Still open until others reproduce it.',
      },
      {
        q: 'What is the model, by the newsletter’s own account?',
        options: ['A cure for cancer', 'A triage tool that helps decide which experiments to run first', 'A replacement for labs'],
        answer: 1,
        explain:
          'It ranks experiments; the lab still decides what works, and the proof so far is cells in dishes. Healing belongs to Yahweh (Psalms 103:3).',
      },
      {
        q: 'When testing an A.I. meeting summarizer, which three meetings should you choose?',
        options: [
          'Three easy, short meetings',
          'Three hard ones: a plain one, one with conflicting decisions, and one with no clear owner',
          'Whatever meeting happened last',
        ],
        answer: 1,
        explain: 'Easy cases flatter a system; hard ones expose it. The count told Gideon nothing; the test at the water did (Judges 7:4).',
      },
      {
        q: 'Why write down what a good answer must include before you run the test?',
        options: [
          'So the answer cannot quietly change what you were looking for',
          'Because the A.I. needs to read it',
          'It does not matter when you write it',
        ],
        answer: 0,
        explain: 'Write the vision, and make it plain upon tables (Habakkuk 2:2). An expectation written first cannot be moved after the answer is seen.',
      },
      {
        q: 'Where should you look hardest when you check an A.I. summary yourself?',
        options: ['The length', 'Names, commitments and deadlines', 'The fonts'],
        answer: 1,
        explain: 'Those are exactly the places a fluent answer can be confidently wrong, and the places that cost the most when they are.',
      },
      {
        q: 'Why keep the same three cases after you change your prompt?',
        options: [
          'To save time writing new ones',
          'Because a change that helps one case can quietly hurt another, and only a fixed set shows it',
          'Because the A.I. remembers them',
        ],
        answer: 1,
        explain: 'Let us search and try our ways (Lamentations 3:40), again after every change. In our own house, the whole suite runs on every push for the same reason.',
      },
      {
        q: 'What is the bright line over all of this?',
        options: [
          'A passing test makes a thing true',
          'A test shows what is true; it heals no one, and the gift is Yahweh’s',
          'A good enough score replaces judgment',
        ],
        answer: 1,
        explain:
          'The test in Babylon showed the outcome, and the record says He gave them knowledge and skill (Daniel 1:17). Testing is stewardship, not the source.',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Judges 7:4 and Ecclesiastes 11:6 aloud before you say one word about any machine. Then ask the room: before you trust a new helper, what do you check, and against what?
MINUTES 0 TO 12 - AT THE WATER AND IN BABYLON. Judges 7:4: a hard test sorts what a count cannot. Daniel 1:12-15: the time, the measure, the comparison and the judge, all fixed before the test ran. Daniel 1:17: the gift was His. Ecclesiastes 11:6: a test tells you where to sow, not what will prosper.
MINUTES 12 TO 24 - THE LAZY GUESS. The cell-response model as the newsletter reports it. Why a no-change guess scores well. The maker's claim kept as the maker's; the earlier study; still open.
MINUTES 24 TO 36 - TRIAGE AND THE HARD CASES. Cells in dishes, a preprint, about one in ten drugs approved; Psalms 103:3. Then three hard meetings, back at Gideon's water.
MINUTES 36 TO 48 - WRITE IT FIRST, JUDGE IT YOURSELF, KEEP IT. Habakkuk 2:2. Names, promises and dates checked against the real thing. The same three run again after every change; Lamentations 3:40.
MINUTES 48 TO 60 - OUR HOUSE AND HIS HAND. Our own test count and the proven-to-catch rule. The bright line. John 1:29, John 3:16, Hebrews 1:8 and Colossians 1:17. Give the four household habits and the week's assignment.
WHAT NOT TO DO. Do not present the cell model as a cure or as proven; the maker shared no numbers and the work is in dishes. Do not state the maker's claim as measured; it is the maker's. Do not teach the rest of the issue here: the gadget, the courtroom, the canceled festival, the data center permits, the testimony before Congress, a company's public filing; those are other lessons or none. Do not let the machinery stand over the Word; the Word frames the hour.`,
    talkingPoints: [
      `Prove thy servants, I beseech thee, ten days (Daniel 1:12).`,
      `Let our countenances be looked upon, and the countenance of the children that eat the king's meat (Daniel 1:13).`,
      `At the end of ten days the steward looked (Daniel 1:15).`,
      `The gift of knowledge and skill was His (Daniel 1:17).`,
      `Thou knowest not whether shall prosper (Ecclesiastes 11:6).`,
      `Better than what? Every score is set beside the lazy guess.`,
      `The maker's claim is the maker's, until others reproduce it.`,
      `Triage, not a cure; He healeth all thy diseases (Psalms 103:3).`,
      `Bring them down unto the water: hard cases sort what counts cannot (Judges 7:4).`,
      `Write the vision, and make it plain, before the run (Habakkuk 2:2).`,
      `Search and try our ways, again after every change (Lamentations 3:40).`,
      `The Lamb of Yahweh, by whom all things consist (John 1:29; Colossians 1:17).`,
    ],
    discussionPrompts: [
      `What helper do you trust that you have never tested on a hard case?`,
      `In Daniel 1, who judged the result, and why does that matter for A.I.?`,
      `What would the lazy guess score in your own work, and do you beat it?`,
      `Where has a fix in one place broken something somewhere else for you?`,
      `What would you write down before you test, so you cannot move the target later?`,
      `How does Daniel 1:17 keep a good test result in its place?`,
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
console.log(`sov112: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov112: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov112: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov112: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov112: refusing to splice a lesson that fails the four-band ladder');
}

// -----------------------------------------------------------------------------
// Splice
// -----------------------------------------------------------------------------
const OPEN = 'export const SOVEREIGN_AI_MODULES = [';
let src2 = readFileSync(CATALOG, 'utf8');
let end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
if (end2 < 0) throw new Error('sov112: could not find the end of SOVEREIGN_AI_MODULES');

if (src2.includes(ID)) {
  if (!process.argv.includes('--rebuild')) throw new Error(`sov112: ${ID} is already in the catalog; pass --rebuild to replace it`);
  const from = src2.indexOf(`  {\n    "id": "${ID}"`);
  if (from < 0) throw new Error('sov112: the id is in the file but not as a module literal; refusing to rebuild');
  const withComma = src2.indexOf('\n  },', from);
  const atArrayEnd = src2.indexOf('\n  }\n];', from);
  const ends = [
    withComma >= 0 && withComma < end2 ? { at: withComma, len: '\n  },'.length, back: 0 } : null,
    atArrayEnd >= 0 && atArrayEnd < end2 ? { at: atArrayEnd, len: '\n  }'.length, back: ','.length } : null,
  ]
    .filter(Boolean)
    .sort((a, b) => a.at - b.at);
  if (!ends.length) throw new Error('sov112: could not find the end of the existing block; refusing to rebuild');
  const { at: closeAt, len, back } = ends[0];
  const excised = src2.slice(from, closeAt + len);
  if (excised.split('"id":').length - 1 !== 1) {
    throw new Error(`sov112: the block to excise holds ${excised.split('"id":').length - 1} ids, expected 1; refusing to rebuild`);
  }
  src2 = src2.slice(0, from - back) + src2.slice(closeAt + len);
  end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
  if (end2 < 0) throw new Error('sov112: the array is not closed after excising; refusing to rebuild');
  if (src2.includes(ID)) throw new Error('sov112: the id survived the excision; refusing to rebuild');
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
if (after.length !== before.length + 1) throw new Error(`sov112: week count went ${before.length} -> ${after.length}, expected exactly one more`);
if (before.includes(WEEK)) throw new Error(`sov112: week ${WEEK} is already taken`);
if (after[after.length - 1] !== WEEK) throw new Error(`sov112: week ${WEEK} is not the top of the course after splicing`);
const occurrences = next.split(`"${ID}"`).length - 1;
if (occurrences !== 1) throw new Error(`sov112: the new id appears ${occurrences} times, expected exactly once`);

writeFileSync(CATALOG, next);

const refs = filled.anchor.ref
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);
for (const r of refs) verseText(r);
console.log(`sov112: spliced ${ID}`);
console.log(`sov112: modules ${before.length} -> ${after.length}; top week ${after[after.length - 1]}`);
console.log(`sov112: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
