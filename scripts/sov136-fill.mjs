// =============================================================================
// sov136-fill - build Sovereign A.I. week 136 as its own file (DR-2188)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. Darrell forwarded an A.I. newsletter of 2026-12-18
// under the word Lesson; Gmail thread 1a29e3312a0c11e8. Its lead story: an A.I.
// company offering up to $100M for independent scientists to test biological
// ideas (conjectures) its model proposed, with preliminary laboratory support for
// only four; a second company funding similar work; who decides what gets
// studied; and a tip to double-check any machine-cleaned draft before sending.
//
// PLACEMENT. Technology work, so Sovereign A.I., week 136, its own file (DR-1830).
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). The material was run through
// infra/nas-lesson-parity/fixes/verse_retrieval.py before any verse was chosen.
// Of its candidates the lesson teaches Proverbs 25:2, Proverbs 14:15, Acts 17:11,
// Deuteronomy 19:15, 1 Thessalonians 5:21, Ecclesiastes 5:2 and James 5:12. The
// rest come from the Word's own usage: counsel (Proverbs 11:14; 15:22; 18:17),
// trying what is claimed (1 John 4:1; Proverbs 18:13), a test of ten days
// (Daniel 1:12, 1:13, 1:20), Luke's careful order (Luke 1:3, 1:4), the Maker of
// what is found (Psalms 104:24; 111:2; Proverbs 3:19; Colossians 1:16, 1:17;
// Romans 1:20), the one who pays (Exodus 23:8; Proverbs 22:7), plain words
// (Matthew 5:37; Ephesians 4:25; Proverbs 12:22), haste (Proverbs 19:2; 21:5),
// and humility before Him (Isaiah 55:8; Romans 11:33; 1 Corinthians 8:2; Proverbs
// 26:12; James 1:5).
//
// ONE TEACHING, ONE LESSON (DR-0610). Named, not re-taught: week 77 (prove all
// things: a machine's proof of a conjecture) and week 135 (this train's teaching
// 5). NEW HERE: ideas that must be tested by others before they are trusted.
//
// TRUST BUT VERIFY (DR-0190 / DR-0100 / DR-0076 section 8). REPORTED, the
// newsletter's: the $100M, 2.3 million leads, 270 conjectures, four with
// preliminary support, the second company's nine teams, the writing tool, and the
// lip-reading test; no model version is named. re-review: 2027-03-22.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 136;
const ADDED = '2026-12-22';
const HELD = [];
const ID = 'sov136-the-honour-of-kings-is-to-search-out-a-matter';
const TITLE = 'Whether those things were so - a machine’s ideas, the laboratory that tests them, and who decides what is studied';
// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov${WEEK}: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov${WEEK}: reference does not resolve in the corpus -> "${r}"`);
  return t;
}

const TOKEN = /\{\{kjv:([^}|]+?)(?:\|([^}]+))?\}\}/g;
const readerRefs = [];
const seenReader = new Set();

function fill(text, isReaderPlace = false) {
  return String(text).replace(TOKEN, (_, ref, part) => {
    const r = ref.trim();
    const t = verseText(r);
    let q = t;
    if (part) {
      if (!t.includes(part)) throw new Error(`sov${WEEK}: "${part}" is not in ${r}`);
      q = part;
    }
    if (isReaderPlace && !seenReader.has(r)) {
      seenReader.add(r);
      readerRefs.push(r);
    }
    return `"${q}" (${r})`;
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

const REVIEW = 're-review: 2027-03-22';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED, by the newsletter alone and taught as its report: that an A.I. company had agents generate 2.3 million research leads over two months, narrowed them to 270 biological conjectures and released a public catalog; that it offers up to $100 million for independent scientists to test them; that preliminary laboratory evidence supports four; that another company is funding nine research teams to test machine-made ideas; that a new writing tool can clean up dictated drafts; and that a reporter found a viral model could not really read lips or guess passcodes but could recover short handwriting from pen movements. No model version or product is named here. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. A newsletter told this story about a computer that had science ideas. We have not checked the numbers, so we tell them as the newsletter's report. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. The numbers come from one newsletter's report: the millions of ideas, the 270 picked, the four with early support, and the $100 million. We teach them as reported, and we don't name any product. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Every figure is the newsletter's report: 2.3 million leads, 270 conjectures, four with early lab support, $100 million for testing, and the second company's nine teams. We teach them as reported and name no product. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The figures belong to the newsletter that reported them: the millions of ideas, the few hundred chosen, the four with early laboratory support, and the money offered to test them. We present them as its report and endorse no product. ${REVIEW}.`,
};

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with your children tonight and ask them one open question: how do you know whether something you read is true? Listen all the way to the end, then teach them Acts 17:11. Children, ask your mother or father about a time they believed something too quickly. Then ask a friend to read 1 Thessalonians 5:21 with you this week, test one claim you have both heard, and pray for one another.`,
  child: `TALK ABOUT IT TOGETHER. Parents, read Acts 17:11 with your children at bedtime and ask them how the Bereans checked what they heard. Kids, ask your parents how they know if a story is true. Tell a friend one fact you checked this week, and then pray with that friend.`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your kids one question tonight: what's something you saw online that turned out to be false? Listen first, then read Proverbs 14:15 together. Kids, ask your parents how they check before they share. Read 1 Thessalonians 5:21 with a friend this week, and pray for each other.`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your teenage children one honest question tonight: if a computer told you something new, how would you test it? Listen to the end, then read Deuteronomy 19:15 together. Teens, ask your parents who taught them to check their sources. Read Acts 17:11 with a friend, and pray for each other.`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, sit with your grandchildren and tell them about something everyone believed that later proved false. Ask your own family how they decide what to trust, and listen to the end. Call a friend of many years who worked in a field of careful study, and pray together for those who test what is claimed.`,
};

const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE WORD FIRST. Yahweh hides things in His creation for people to find: {{kjv:Proverbs 25:2}} The finding is honorable work, and it has a rule: {{kjv:1 Thessalonians 5:21}} The Bereans kept it with the apostle himself: {{kjv:Acts 17:11}}`,
  `WHAT WAS SENT. An A.I. newsletter forwarded under the word Lesson. Its lead story, as it reports: an A.I. company had its agents read published biology, generate millions of research leads, and narrow them to a few hundred conjectures, ideas that might be true based on existing evidence but still need to be tested. It offers up to $100 million for independent scientists to test them, and so far preliminary laboratory evidence supports four. Another company is funding similar work. The newsletter's own take is careful: a plausible idea can fall apart in living organisms, originality still has to be shown, researchers must be free to challenge the machine's conclusions and publish negative results, and the money gives the company influence over which questions get studied. A second item advises double-checking names, figures and commitments in any machine-cleaned draft before sending it. Week 77 taught a machine's proof of a conjecture and week 135 taught agents that drifted; this week does not repeat them.`,
  `A CONJECTURE IS NOT A FINDING. The Word warns against believing a claim because it was said well: {{kjv:Proverbs 14:15}} {{kjv:1 John 4:1}} {{kjv:Proverbs 18:13}} An idea that might be true is honored by testing it, not by announcing it.`,
  `TESTED BY OTHERS. A matter stands on more than one witness: {{kjv:Deuteronomy 19:15}} The first voice always sounds right until another examines it: {{kjv:Proverbs 18:17}} Safety is in many counsellors: {{kjv:Proverbs 11:14}} {{kjv:Proverbs 15:22}} {{kjv:Proverbs 24:6}} {{kjv:Proverbs 20:18}} That is why the newsletter is right that independent scientists, free to find the idea wrong, are the real measure.`,
  `A TEST OF TEN DAYS. Daniel proposed an experiment and let the results speak: {{kjv:Daniel 1:12}} {{kjv:Daniel 1:13}} The outcome was measured: {{kjv:Daniel 1:20}} Luke did the same with his history, checking it from the beginning: {{kjv:Luke 1:3}} {{kjv:Luke 1:4}} The Preacher set his heart to search the same way: {{kjv:Ecclesiastes 7:25}}`,
  `WHO DECIDES WHAT IS STUDIED. The newsletter notes that whoever pays shapes the questions. The Word knew this long before: {{kjv:Exodus 23:8}} {{kjv:Deuteronomy 16:19}} {{kjv:Proverbs 28:21}} {{kjv:Proverbs 22:7}} Funding is not wrong, but the one who pays should not also be the one who decides what counts as true.`,
  `THE MAKER OF WHAT IS FOUND. Whatever a laboratory confirms, it is discovering what He made: {{kjv:Psalms 104:24}} {{kjv:Proverbs 3:19}} {{kjv:Psalms 111:2}} {{kjv:Colossians 1:16}} {{kjv:Romans 1:20}} {{kjv:Genesis 1:31}} {{kjv:Psalms 139:14}} A machine that notices a pattern in the cell is reading His handwriting, not writing its own.`,
  `PLAIN WORDS BEFORE YOU SEND. The newsletter's small tip carries a large principle: a tool that polishes your words can change your commitments. {{kjv:Matthew 5:37}} {{kjv:James 5:12}} {{kjv:Ephesians 4:25}} {{kjv:Proverbs 12:22}} Read what goes out under your name before it goes. {{kjv:Ecclesiastes 5:2}} {{kjv:Proverbs 16:3}}`,
  `WHY HE ALLOWS IT. Why would Yahweh let machines propose ideas that may be wrong, and let money steer what is studied? He has made the finding a shared and patient work, and He lets error be possible so that testing is necessary and pride is checked: {{kjv:Isaiah 55:8}} {{kjv:Romans 11:33}} {{kjv:1 Corinthians 8:2}} {{kjv:Proverbs 26:12}} Haste costs: {{kjv:Proverbs 19:2}} {{kjv:Proverbs 21:5}} And He gives wisdom to those who ask: {{kjv:James 1:5}}`,
  `WEIGHED BY THE WORD. The newsletter is near His Ways in calling the ideas conjectures, in insisting that independent scientists test them and publish failures, and in naming the influence of the one who pays, for {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}}. The company that funds testing rather than announcing discoveries is near in that choice (Proverbs 18:17). Its grip on which questions are asked is partly far, for {{kjv:Exodus 23:8|the gift blindeth the wise}}. No one is weighed with contempt.`,
  `THE LAMB. Jesus, the Lamb of Yahweh, by whom all things consist, is the Truth every honest search eventually meets: {{kjv:John 1:29}} {{kjv:Colossians 1:17}}`,
];

const CHILD = `${TITLE}.
FIRST, THE BIBLE. The Bible says Yahweh hides wonderful things in the world for us to find. {{kjv:Proverbs 25:2|the honour of kings is to search out a matter}} Finding out how things work is good work.
WHAT HAPPENED. A newsletter says a company used a computer to read lots of science books. The computer came up with millions of ideas about how living things work. Some ideas might be true. Some might be wrong. Nobody knows yet. So the company is paying scientists to test them. So far only four ideas have passed early tests.
AN IDEA IS NOT A FACT. A guess is not the same as the truth. We have to check. The Bible says {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}}
THE BEREANS. Long ago, people in a town called Berea heard Paul teach. They did not just believe him. They checked the Bible every day to see if he was right. {{kjv:Acts 17:11|searched the scriptures daily, whether those things were so}}
DON'T BELIEVE EVERYTHING. The Bible says {{kjv:Proverbs 14:15|The simple believeth every word}} A wise person checks first.
DANIEL'S TEST. Daniel asked to eat vegetables and water for ten days to see what would happen. At the end, everyone could see the result. That was a fair test.
TWO OR THREE. The Bible says a thing is settled by two or three people who saw it, not just one. {{kjv:Deuteronomy 19:15|at the mouth of two witnesses, or at the mouth of three witnesses}}
YAHWEH MADE IT ALL. Every true thing scientists find, Yahweh made first. The Bible says His works are wonderful.
CHECK BEFORE YOU SEND. If a computer fixes your words, read them again before you send them. Make sure they still say what you mean.
WHY DOES YAHWEH LET COMPUTERS MAKE WRONG GUESSES? Yahweh lets us test things so we learn to be careful and humble. When we don't know, we can ask Him for wisdom.
WEIGHED BY THE WORD. Testing ideas before trusting them is Yahweh's way. Believing every idea right away is not.
JESUS. Jesus is the Lamb of Yahweh, and He is always true. {{kjv:John 1:29}}
A PRAYER FOR TODAY. Yahweh, help me check what I hear and hold on to what is true. Amen.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
START WITH THE WORD. {{kjv:Proverbs 25:2|It is the glory of God to conceal a thing: but the honour of kings is to search out a matter}} Yahweh hid things in creation for us to find. Searching is honorable, and it has a rule: {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}}
THE STORY. A newsletter reports that an A.I. company had its agents read biology research and come up with millions of leads, then narrowed them to a few hundred conjectures. A conjecture is an idea that might be true but hasn't been tested. The company is offering up to $100 million for independent scientists to test them. So far, early lab tests support four.
AN IDEA ISN'T A DISCOVERY. The newsletter is honest: a smart-sounding idea can fall apart when tested on real living things. The Bible agrees: {{kjv:Proverbs 14:15|The simple believeth every word: but the prudent man looketh well to his going}}
THE BEREANS. When Paul preached in Berea, the people {{kjv:Acts 17:11|searched the scriptures daily, whether those things were so}} They checked even an apostle. You can check a computer.
MORE THAN ONE WITNESS. {{kjv:Deuteronomy 19:15|at the mouth of two witnesses, or at the mouth of three witnesses}} One source isn't enough. Proverbs says the first person to tell his side sounds right until someone else asks questions.
DANIEL'S EXPERIMENT. Daniel asked for a ten-day test of vegetables and water, then let everyone compare the results. That's how you treat a claim: test it and look.
WHO PAYS. The newsletter points out that whoever funds the research gets to steer which questions get asked. The Bible warns that a gift can blind the wise. Scientists need to be free to prove the computer wrong.
YAHWEH'S HANDWRITING. Anything true that gets discovered was made by Him first. {{kjv:Psalms 104:24|O LORD, how manifold are thy works! in wisdom hast thou made them all}}
CHECK YOUR DRAFT. If an app cleans up your writing, reread it before sending. It might change a name, a number, or a promise. Let your yes mean yes.
WHY HE ALLOWS IT. Why does Yahweh let machines make wrong guesses? So that testing stays necessary and pride stays in check. If anyone thinks he knows everything, he doesn't know yet as he should. And if you lack wisdom, ask Him.
WEIGHED BY THE WORD. The newsletter is near: it calls the ideas guesses, wants independent testing, and names who holds the money. Paying for testing instead of bragging about discoveries is near too. Steering what gets studied with money is partly far. When you read a big claim online, ask the same questions: who tested it, who paid for it, and did anyone check it twice?
WHAT YOU CAN DO. When you read a claim online, even one from a smart computer, ask: who said it, who checked it, and who paid for it? Then check it yourself before you share it.
JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}} and He is the Truth.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE STANDARD. Solomon wrote that it is the glory of Yahweh to hide a thing, and {{kjv:Proverbs 25:2|the honour of kings is to search out a matter}} Searching is good work. Paul gave it a rule: {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}}
THE REPORT. A newsletter says an A.I. company had agents read published biology and produce about 2.3 million leads. It narrowed them to 270 conjectures, which are ideas that might be true but still need testing, and it now offers up to $100 million for outside scientists to test them. Early lab work supports four so far. Another company is funding nine teams to do the same.
GUESS VERSUS FINDING. The newsletter is careful here, admitting that a plausible idea can fail completely in living cells and that the ideas still have to prove they are genuinely new. The Word draws the same line: {{kjv:Proverbs 14:15|The simple believeth every word: but the prudent man looketh well to his going}} John said to try every spirit rather than believe it.
THE BEREANS. The Bereans heard Paul gladly, yet they {{kjv:Acts 17:11|searched the scriptures daily, whether those things were so}} If they checked an apostle, you can check a machine.
WITNESSES. {{kjv:Deuteronomy 19:15|at the mouth of two witnesses, or at the mouth of three witnesses}} One source gives you a claim, while several independent checks, done by people free to disagree, give you a finding. Proverbs adds that the first speaker seems right until his neighbor comes and searches him.
A FAIR TEST. Daniel asked for ten days on vegetables and water, then let the results be compared openly. Luke checked his account from the beginning so his reader could know it was certain.
WHO PAYS. The newsletter warns that money gives the company real influence over which questions get asked, and the law of Moses said long ago that a gift blinds the wise. Testers must stay free to say the machine was wrong and to publish failures.
HIS WORK. Whatever proves true was His before it was found. In wisdom He made them all.
YOUR DRAFT. If a tool polishes your writing, reread the names, numbers and promises before you hit send. Let your yes be yes.
WHY HE ALLOWS IT. Why does Yahweh let machines propose wrong ideas? Because the need for testing keeps every researcher humble, and anyone who thinks he knows it all does not yet know as he ought. And He gives wisdom freely to those who ask.
WEIGHED BY THE WORD. The newsletter is near His Ways, because it calls guesses guesses, asks for outside tests, and names the pull of money. Funding tests instead of claiming discoveries is near. Steering the questions with money is partly far.
WHAT TO DO WITH THIS. Ask three things of every claim you meet, whether it comes from a person or a machine: who said it, who tested it, and who paid for it. Then test it yourself before you pass it on.
JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} and He is the Truth.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE WORD BEFORE THE WORK. Solomon wrote that it is the glory of Yahweh to conceal a thing, and {{kjv:Proverbs 25:2|the honour of kings is to search out a matter}} The searching is honorable, and Paul gave it a rule for every age: {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}}
WHAT WAS SENT. A newsletter reported that an A.I. company had its agents read the published biology, generate millions of research leads, and narrow them to a few hundred conjectures, ideas that may be true but have not been tested, and that it now offers up to $100 million for independent scientists to test them, with early laboratory support so far for only four.
A GUESS IS NOT A FINDING. The newsletter itself is careful to say that a plausible idea can fail in living things, and the proverb agrees: {{kjv:Proverbs 14:15|The simple believeth every word: but the prudent man looketh well to his going}}
THE BEREANS. Many of us remember teachers who told us to check everything against the Book, as the Bereans {{kjv:Acts 17:11|searched the scriptures daily, whether those things were so}}, even when the speaker was an apostle.
WITNESSES. {{kjv:Deuteronomy 19:15|at the mouth of two witnesses, or at the mouth of three witnesses}} a matter is established; and he that is first in his own cause seemeth just, until his neighbour searches him out.
A FAIR TEST. Daniel asked for ten days of pulse and water and let the results be compared openly, and Luke set his account in order so that his reader might know the certainty of it.
WHO PAYS. The newsletter rightly notes that the funder gains sway over which questions are asked, and the old law warns that a gift blindeth the wise. Many of us have watched good research bent by the hand that paid for it.
HIS WORK. Whatever proves true was made by Him before anyone found it, for in wisdom He made them all.
THE DRAFT. If a tool polishes our words, we must still read what goes out under our name, for our yea should be yea.
WHY HE ALLOWS IT. Many of us wonder why Yahweh lets clever machines propose false ideas. He has made discovery a patient and shared labor, so that testing stays necessary and pride stays checked, and He gives wisdom liberally to those who ask.
WEIGHED BY THE WORD. The newsletter is near His Ways in calling guesses guesses, in asking for independent testing, and in naming the influence of money; funding tests rather than announcing discoveries is near; steering what is studied by the purse is partly far.
FOR OUR GRANDCHILDREN. They will hear more confident claims from machines than we ever heard from men. We can teach them three questions: who said it, who tested it, and who paid.
THE CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Truth, by whom all things consist. {{kjv:Colossians 1:17}}
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded an A.I. newsletter under the word Lesson: a machine proposed hundreds of biological ideas, and its makers are paying scientists to test them.
THE WORD FIRST. {{kjv:Proverbs 25:2|the honour of kings is to search out a matter}} {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}}
THE BRIGHT LINE. A machine's idea is a conjecture until others test it; the testers must be free to prove it wrong; and the one who pays must not decide what is true.
PLACEMENT. Sovereign A.I., week 136, because a house that uses these tools must test what they say.
CLOSE. Jesus, the Lamb of Yahweh, is the Truth every honest search meets.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 136 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines about one claim you heard this week. Who said it. Who tested it. Who paid for it. {{kjv:Acts 17:11|searched the scriptures daily, whether those things were so}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Proverbs 25:2}} {{kjv:1 Thessalonians 5:21}} {{kjv:Acts 17:11}} {{kjv:Proverbs 14:15}} {{kjv:Deuteronomy 19:15}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on what you believe and pass on.
First, read Acts 17:10-12. Write down what the Bereans did with what they heard.
Second, read Daniel 1:8-20. Write one sentence on how Daniel's test was fair.
Third, read Proverbs 18:13-17. Write down one claim you accepted before you heard the other side.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the claim. Name one thing you have read or been told that you have not tested.
Two: the witnesses. Name two independent sources you will check it against.
Three: the payer. Find out who funded or profits from the claim.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Check the claim against the two sources you named, and write down what each says.
Before you send anything a tool has polished, reread every name, number and promise.
At the end of the week, answer three questions to the person who is asking. What did the claim say? What did the tests show? Who paid?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `An A.I. newsletter forwarded under the word Lesson, answered from the Word. {{kjv:Proverbs 25:2|the honour of kings is to search out a matter}}`,
    `Prove all things. {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}}`,
    `The Bereans. {{kjv:Acts 17:11|searched the scriptures daily, whether those things were so}}`,
    `The simple and the prudent. {{kjv:Proverbs 14:15|The simple believeth every word}}`,
    `Two or three witnesses. {{kjv:Deuteronomy 19:15|at the mouth of two witnesses}}`,
    `The neighbour who searches. {{kjv:Proverbs 18:17|his neighbour cometh and searcheth him}}`,
    `The gift that blinds. {{kjv:Exodus 23:8|the gift blindeth the wise}}`,
    `In wisdom He made them all. {{kjv:Psalms 104:24|in wisdom hast thou made them all}}`,
    `Week 77 named, not re-taught.`,
    `Jesus confessed as the Lamb of Yahweh, the Truth, by whom all things consist.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The science fair volcano',
      body: `This is an openly made-up story. A seventh-grader asked a chatbot how to make the biggest volcano at the science fair, and it gave her a confident recipe. Her grandfather, a retired chemist, read it over her shoulder and said they should test a tiny batch first in the driveway. The tiny batch fizzled. They tried three other versions, wrote down what each did, and found one that worked. She won second place, and her poster had a corner titled What We Tested. Her grandfather had written one verse at the bottom: {{kjv:1 Thessalonians 5:21|Prove all things; hold fast that which is good}}`,
      verse: '1 Thessalonians 5:21',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The study that paid for its answer',
      body: `This is an openly made-up story. A young researcher was hired to test whether a new treatment worked, paid by the company that sold it. Her first results were mixed. Her supervisor suggested she leave some of them out. She went home and could not sleep. In the morning she called an older scientist from her church, who told her that the honor of the work was in finding what was true, not what was wanted. She published everything, and the treatment was changed. She keeps a verse taped inside her lab notebook: {{kjv:Exodus 23:8|And thou shalt take no gift: for the gift blindeth the wise}}`,
      verse: 'Exodus 23:8',
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What does Proverbs 25:2 call the honour of kings?',
        options: ['To hide a matter', 'To search out a matter', 'To ignore a matter'],
        answer: 1,
        explain: 'Searching out His works is honorable. {{kjv:Proverbs 25:2}}',
      },
      {
        q: 'What does 1 Thessalonians 5:21 tell us to do?',
        options: ['Prove all things; hold fast that which is good', 'Believe all things', 'Doubt everything forever'],
        answer: 0,
        explain: 'Test, then keep what holds. {{kjv:1 Thessalonians 5:21}}',
      },
      {
        q: 'What did the Bereans do in Acts 17:11?',
        options: ['Searched the scriptures daily', 'Believed at once', 'Refused to listen'],
        answer: 0,
        explain: 'They checked even an apostle. {{kjv:Acts 17:11}}',
      },
      {
        q: 'According to Proverbs 14:15, who believes every word?',
        options: ['The prudent', 'The simple', 'The king'],
        answer: 1,
        explain: 'The prudent look well first. {{kjv:Proverbs 14:15}}',
      },
      {
        q: 'How is a matter established, according to Deuteronomy 19:15?',
        options: ['By one witness', 'At the mouth of two or three witnesses', 'By whoever speaks first'],
        answer: 1,
        explain: 'Independent checks, not one source. {{kjv:Deuteronomy 19:15}}',
      },
      {
        q: 'What happens to the one first in his own cause, in Proverbs 18:17?',
        options: ['His neighbour cometh and searcheth him', 'He always wins', 'He is believed'],
        answer: 0,
        explain: 'Testing by others. {{kjv:Proverbs 18:17}}',
      },
      {
        q: 'How long was Daniel’s test in Daniel 1:12?',
        options: ['Ten days', 'One hour', 'Three years'],
        answer: 0,
        explain: 'A fair, measured test. {{kjv:Daniel 1:12}}',
      },
      {
        q: 'What does Exodus 23:8 say a gift does?',
        options: ['Blindeth the wise', 'Makes all clear', 'Nothing'],
        answer: 0,
        explain: 'The one who pays should not decide what is true. {{kjv:Exodus 23:8}}',
      },
      {
        q: 'How did Yahweh make all His works, according to Psalms 104:24?',
        options: ['In wisdom', 'By chance', 'In haste'],
        answer: 0,
        explain: 'Every true finding is His handwriting. {{kjv:Psalms 104:24}}',
      },
      {
        q: 'What does James 1:5 promise to those who lack wisdom?',
        options: ['It shall be given him', 'Nothing', 'Only facts'],
        answer: 0,
        explain: 'Ask Him. {{kjv:James 1:5}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Proverbs 25:2 and 1 Thessalonians 5:21 aloud before you say a word about A.I. Then ask the room: what is something you believed that proved false?
MINUTES 0 TO 10 - THE SEARCH AND THE RULE. Proverbs 25:2; 1 Thessalonians 5:21; Acts 17:11. Name week 77.
MINUTES 10 TO 20 - A GUESS IS NOT A FINDING. Proverbs 14:15; 1 John 4:1; Proverbs 18:13.
MINUTES 20 TO 30 - WITNESSES AND A FAIR TEST. Deuteronomy 19:15; Proverbs 18:17; Daniel 1:12-20; Luke 1:3-4.
MINUTES 30 TO 40 - WHO PAYS, AND HIS WORK. Exodus 23:8; Proverbs 22:7; Psalms 104:24; Romans 1:20.
MINUTES 40 TO 50 - THE DRAFT, AND WHY HE ALLOWS IT. Matthew 5:37; James 5:12; Isaiah 55:8; 1 Corinthians 8:2; James 1:5.
MINUTES 50 TO 60 - WEIGHED, AND THE CLOSE. John 1:29; Colossians 1:17.`,
    talkingPoints: [
      `The honour of kings (Proverbs 25:2).`,
      `Prove all things (1 Thessalonians 5:21).`,
      `The Bereans (Acts 17:11).`,
      `Two or three witnesses (Deuteronomy 19:15).`,
      `The gift that blinds (Exodus 23:8).`,
      `In wisdom He made them all (Psalms 104:24).`,
    ],
    discussionPrompts: [
      `How do you tell a conjecture from a finding?`,
      `Why must testers be free to prove an idea wrong?`,
      `What changes when the one who pays also decides what is studied?`,
      `What claim will you test this week before you pass it on?`,
    ],
  },
  prayer: `Yahweh, You hid wonders in Your works and gave us the honor of searching them out. Teach us to prove all things and hold fast what is good, to test every confident claim before we trust it, to keep our judgment free of the one who pays, and to read every word that goes out in our name. Thank You for Jesus, the Lamb of Yahweh, the Truth by whom all things consist. In Jesus’ Name, Amen.`,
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
console.log(`sov${WEEK}: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov${WEEK}: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov${WEEK}: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : `sov${WEEK}: no four-band faults`);
  console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} anchor references`);
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error(`sov${WEEK}: refusing to write a lesson that fails the four-band ladder`);
}

const out = writeSovLessonFile({
  module: filled,
  added: ADDED,
  held: HELD,
  header: [
    `// sov${WEEK} - ${TITLE} (DR-2188).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    "// Gmail thread 1a29e3312a0c11e8, an A.I. newsletter on machine-made conjectures tested by others; its report reported, no model version named, no product endorsed.",
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
