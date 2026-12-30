// =============================================================================
// sov137-fill - build Sovereign A.I. week 137 as its own file (DR-2190)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. Darrell forwarded a technology newsletter of
// 2026-12-18 under the word Lessons with his own question at the top: do we use
// Rust, why or why not, and upgrade if needed. Gmail thread 1a29e3439751a7d7.
// The story: a large software company rewriting some low-level system tools in
// Rust rather than its own managed language, because kernel drivers need precise
// memory control, while not planning to rewrite everything.
//
// THE ANSWER, MEASURED (DR-0076). The intake session measured origin/main e8ecbae
// on 2026-12-22, and this build re-counted the same tree: 0 Rust files (.rs,
// Cargo.toml) and 0 C, C++ or Go files; 3,295 .js, 1,098 .jsx and 378 .mjs files
// for the app; 203 .py files for the house pipelines; 514 .sql files for the
// database. No upgrade is needed now; the upgrade part is handled by the intake
// session and no code changes here. Re-review: 2027-06-22.
//
// PLACEMENT. Technology work, so Sovereign A.I., week 137, its own file (DR-1830).
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). The material was run through
// infra/nas-lesson-parity/fixes/verse_retrieval.py before any verse was chosen.
// Of its candidates the lesson teaches Ecclesiastes 10:10, Jeremiah 6:16, Luke
// 14:28, Luke 5:37, Luke 5:39, Proverbs 1:5, 1 Thessalonians 5:21 and 1
// Corinthians 14:40. The rest come from the Word's own usage: counting the cost
// (Luke 14:29, 14:30), change for its own sake (Proverbs 24:21; 22:28), knowing
// the state of what you keep (Proverbs 27:23), counsel (Proverbs 15:22; 20:18;
// 14:15), skill and the right tool (Exodus 31:3, 31:5; 1 Kings 6:7; 1 Samuel
// 13:20; Isaiah 28:24, 28:26), new wine and new bottles (Luke 5:38), the house
// on the rock (Matthew 7:24; 1 Corinthians 3:10), seasons (Ecclesiastes 3:1), and
// humility before Him (Proverbs 3:7; James 1:5; Psalms 127:1; Hebrews 13:8).
//
// ONE TEACHING, ONE LESSON (DR-0610). Named, not re-taught: week 133 (ask for
// the old paths). NEW HERE: the right tool for the work, measured before it is
// chosen, and kept until the work needs another.
//
// TRUST BUT VERIFY (DR-0190 / DR-0100 / DR-0076 section 8). REPORTED, the
// newsletter's: the company's rewrite and its reasons. MEASURED: the file
// counts above. re-review: 2027-06-22.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 137;
const ADDED = '2026-12-22';
const HELD = [];
const ID = 'sov137-if-the-iron-be-blunt';
const TITLE = 'If the iron be blunt - the right tool for the work, a question about Rust measured, and what works kept until the work needs more';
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

const REVIEW = 're-review: 2027-06-22';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED, by the newsletter and taught as its report: that a large software company is rewriting some low-level system tools in Rust rather than its own managed language, because a language that cleans up memory for you on its own schedule is unsuitable for kernel drivers that need precise control; that Rust checks memory safety when the code is built; and that the company has no plan to rewrite everything. MEASURED, by the intake session on 2026-12-22 and counted again for this lesson on the same tree: this house's code holds 0 Rust files and 0 C, C++ or Go files; it holds 3,295 JavaScript files, 1,098 JSX files and 378 module files for the app, 203 Python files for the house pipelines, and 514 SQL files for the database. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. A newsletter said a big company is using a new computer language called Rust for some jobs. Grown-ups who take care of this family's app counted the files and found it does not use Rust. That count is sure. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. The story about the big company is the newsletter's report. What's sure is the count: this house's code has zero Rust files. It's written in JavaScript and Python, with SQL for the database. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. The company's rewrite and its reasons are the newsletter's report. The count is measured: zero Rust files, zero C, C++ or Go; about 4,800 JavaScript, JSX and module files, 203 Python files and 514 SQL files. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The account of the company's rewrite belongs to the newsletter. The count of this house's own code is measured: no Rust and no other hand-managed language, thousands of JavaScript files, a couple hundred Python files and several hundred SQL files. ${REVIEW}.`,
};

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with your children tonight and ask them one open question: when should you buy a new tool, and when should you sharpen the old one? Listen all the way to the end, then teach them Ecclesiastes 10:10. Children, ask your mother or father about a tool they have used for years and why they kept it. Then ask a friend to read Luke 14:28 with you this week, name one thing you each want to change, count its cost together, and pray for one another.`,
  child: `TALK ABOUT IT TOGETHER. Parents, read Ecclesiastes 10:10 with your children at bedtime and ask them which of their toys or tools still work well. Kids, ask your parents why they keep their oldest tool. Tell a friend about one thing you fixed instead of replacing, and then pray with that friend.`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your kids one question tonight: what's something you wanted to replace that just needed fixing? Listen first, then read Luke 14:28 together. Kids, ask your parents how they decide when to upgrade. Read Proverbs 27:23 with a friend this week, and pray for each other.`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your teenage children one honest question tonight: what new tool are you excited about, and what problem would it actually solve for you? Listen to the end, then read Ecclesiastes 10:10 together. Teens, ask your parents about a change they made too fast. Read Luke 5:37-39 with a friend, and pray for each other.`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, sit with your grandchildren and tell them about a tool you kept for decades and one you replaced wisely. Ask your own family what they would change in the house if they could, and listen to the end. Call a friend of many years who worked a trade, and pray together for wisdom in choosing tools.`,
};

const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE WORD FIRST. The Preacher gave the rule for every tool: {{kjv:Ecclesiastes 10:10}} A blunt tool costs strength; a sharp one, chosen with wisdom, costs less. And Jesus gave the rule for every change: {{kjv:Luke 14:28}} {{kjv:Luke 14:29}} {{kjv:Luke 14:30}}`,
  `WHAT WAS SENT. A technology newsletter forwarded under the word Lessons, with Darrell's own question at the top, rendered here for its meaning: do we use Rust, why or why not, and should we upgrade if we need to? The story, as the newsletter reports it: a large software company is rewriting some low-level system tools in Rust instead of its own managed language, because those tools include kernel drivers that need precise control over memory, and Rust checks memory safety when the code is built. The company is not rewriting everything; it uses Rust only where its particular strength is needed. Week 133 taught asking for the old paths; this week does not repeat it.`,
  `THE ANSWER, MEASURED. We do not use Rust. The house's code holds no Rust files, and no C, C++ or Go files either. The app is written in JavaScript, with JSX for its screens and modules for its scripts; the pipelines at the house run in Python; the database is described in SQL. Why not Rust? {{kjv:Proverbs 14:15|the prudent man looketh well to his going}}. The story itself gives the reason: Rust's strength is low-level code where memory must be managed by hand. We write none. JavaScript and Python manage memory for us through their own runtimes, so the danger Rust guards against is not in our code. Rewriting working code in a new language would add risk and cost for no gain. Is an upgrade needed? Not now, for {{kjv:Ecclesiastes 3:1|To every thing there is a season}}. If we ever write code that talks to hardware at the lowest level, or a hot path where speed and memory safety both matter, Rust is the tool to weigh first. That is set to be looked at again on 2027-06-22.`,
  `THE RIGHT TOOL. Yahweh gave skill for the right work with the right tool: {{kjv:Exodus 31:3}} {{kjv:Exodus 31:5}} {{kjv:Exodus 31:6}} Solomon's temple was built with stones made ready elsewhere, so the right tool did the right work in the right place: {{kjv:1 Kings 6:7}} Israel once had to go to the Philistines to sharpen every tool, and learned what it costs not to own the means of keeping your own tools sharp: {{kjv:1 Samuel 13:20}} The plowman is taught by Yahweh what each field needs: {{kjv:Isaiah 28:24}} {{kjv:Isaiah 28:26}} {{kjv:2 Kings 6:5}} {{kjv:2 Kings 6:6}}`,
  `NOT CHANGE FOR ITS OWN SAKE. {{kjv:Proverbs 24:21}} {{kjv:Proverbs 24:22}} {{kjv:Proverbs 22:28}} The old paths are not always right because they are old, but they are not wrong because a newer one exists: {{kjv:Jeremiah 6:16}} Jesus said new wine needs new bottles, and also that those who have tasted the old do not straightway want the new: {{kjv:Luke 5:37}} {{kjv:Luke 5:38}} {{kjv:Luke 5:39}} A new language belongs in new work that needs it, not poured into old work that does not.`,
  `KNOW WHAT YOU KEEP. {{kjv:Proverbs 27:23}} {{kjv:Proverbs 27:24}} The answer to his question came from counting the files, not from a feeling about a language. {{kjv:Proverbs 14:15}} {{kjv:Proverbs 14:8}} {{kjv:1 Thessalonians 5:21}}`,
  `COUNSEL AND ORDER. {{kjv:Proverbs 1:5}} {{kjv:Proverbs 15:22}} {{kjv:Proverbs 20:18}} {{kjv:Proverbs 24:27}} {{kjv:Proverbs 21:5}} {{kjv:1 Corinthians 14:40}} {{kjv:Ecclesiastes 3:1}} {{kjv:Ecclesiastes 1:9}}`,
  `WHY HE ALLOWS IT. Why would Yahweh let tools wear out and new ones keep arriving, so that every builder must keep choosing? Because the choosing trains wisdom, and wisdom is what He asks us to seek: {{kjv:James 1:5}} {{kjv:Proverbs 3:7}} {{kjv:Proverbs 1:7}} The foundation does not change even when the tools do: {{kjv:Matthew 7:24}} {{kjv:Matthew 7:26}} {{kjv:1 Corinthians 3:10}} {{kjv:Proverbs 4:7}} {{kjv:Psalms 127:1}} {{kjv:Hebrews 13:8}}`,
  `WEIGHED BY THE WORD. The company in the story is near His Ways in choosing a tool for the specific work that needs it and in refusing to rewrite everything for novelty, as Ecclesiastes 10:10 teaches. Darrell's question is near: he asked whether we use it, why or why not, and whether to change, which is counting the cost before building (Luke 14:28). The answer is measured, not guessed, for {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}}. No one is weighed with contempt.`,
  `THE LAMB. Jesus, the Lamb of Yahweh, the same yesterday, today and for ever, is the foundation no tool replaces: {{kjv:John 1:29}} {{kjv:Hebrews 13:8}} {{kjv:Romans 12:2}}`,
];

const CHILD = `${TITLE}.
FIRST, THE BIBLE. The Bible says if your axe is dull, you have to work extra hard. {{kjv:Ecclesiastes 10:10|If the iron be blunt, and he do not whet the edge, then must he put to more strength}} A sharp tool, used wisely, makes work easier.
WHAT HAPPENED. A newsletter said a big company is using a computer language called Rust for some special jobs. A computer language is how people tell computers what to do. Darrell asked a good question: does our family's app use Rust, and should it?
THE ANSWER. Grown-ups counted the files. The app does not use Rust. It uses languages called JavaScript and Python. Those languages work well for what the app does. Rust is best for jobs very close to the computer's insides, and the app does not do those jobs.
DON'T CHANGE JUST TO CHANGE. The Bible says to be careful about people who always want to change things. New is not always better. Old is not always better either. The best tool is the one that fits the job.
COUNT FIRST. Jesus said a builder first sits down and counts the cost. {{kjv:Luke 14:28|sitteth not down first, and counteth the cost}} Before you change something, think about what it will cost.
KNOW WHAT YOU HAVE. The Bible says know how your flocks are doing. {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}} That means know what you have before you decide.
A GIFT OF SKILL. Long ago, when Yahweh's people built the tabernacle, Yahweh gave a man named Bezaleel skill to make beautiful things with the right tools.
WHY DOES YAHWEH LET TOOLS WEAR OUT? Tools wear out and new ones come, so we have to keep choosing. Choosing helps us grow wise. And we can always ask Yahweh for wisdom.
WEIGHED BY THE WORD. Asking a good question and counting before changing is Yahweh's way. Changing just because something is new is not.
BUILD ON THE ROCK. Jesus told about two builders. One built on rock and one on sand. When the storm came, only the house on the rock stood. {{kjv:Matthew 7:24|a wise man, which built his house upon a rock}} The best tool can't help a house on sand. GET WISDOM. The Bible says {{kjv:Proverbs 4:7|Wisdom is the principal thing; therefore get wisdom}} YOUR TOOLS. Take care of your things, like your bike, your shoes and your crayons. Fix what can be fixed, and say thank you for what you have.
JESUS. Jesus is the Lamb of Yahweh, and He never changes. {{kjv:John 1:29}}
A PRAYER FOR TODAY. Yahweh, help me use the right tool and take care of what You gave me. Amen.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
START WITH THE WORD. {{kjv:Ecclesiastes 10:10|If the iron be blunt, and he do not whet the edge, then must he put to more strength: but wisdom is profitable to direct}} The right tool, chosen with wisdom, saves work.
THE STORY. A tech newsletter reports that a big software company is rewriting some low-level tools in a language called Rust instead of its own language. Those tools run very close to the computer's core, where memory has to be handled perfectly, and Rust checks for memory mistakes before the code ever runs. But the company isn't rewriting everything.
DARRELL'S QUESTION. He asked: do we use Rust? Why or why not? Should we upgrade?
THE ANSWER. We counted. Zero Rust files. The app is written in JavaScript; the house pipelines in Python; the database in SQL. Rust is great for code that manages memory by hand, like hardware drivers. We don't write any code like that. JavaScript and Python clean up memory automatically. So rewriting working code in Rust would add risk and cost and solve nothing. No upgrade now. If we ever write low-level code, Rust is the first tool to look at. We'll check again in June 2027.
COUNT THE COST. Jesus said a builder {{kjv:Luke 14:28|sitteth not down first, and counteth the cost}} Otherwise you start and can't finish.
NOT CHANGE FOR CHANGE'S SAKE. Proverbs warns about people always given to change. Jesus said new wine goes in new bottles; a new tool belongs in new work that needs it, not poured into old work that's fine.
KNOW WHAT YOU HAVE. {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}} The answer came from counting, not from hype.
THE RIGHT TOOL. Israel once had to go to the Philistines just to sharpen their tools, because their enemies controlled every blacksmith. Owning and understanding your own tools matters, whether it's a hammer or the code that runs your family's app.
WHY HE ALLOWS IT. Why does Yahweh let tools keep changing? Because choosing well grows wisdom. If you lack wisdom, ask Him. And the foundation, building on His Word, never changes.
WEIGHED BY THE WORD. The company is near: it picked a tool for the specific job and didn't rewrite everything. Darrell's question is near: he counted the cost before deciding.
THE FOUNDATION. Jesus said the wise builder {{kjv:Matthew 7:24|built his house upon a rock}}, and the foolish one built on sand. A shiny new tool can't save a house with a bad foundation, and an old tool on a good foundation can keep working for years. {{kjv:Proverbs 24:27|Prepare thy work without, and make it fit for thyself in the field; and afterwards build thine house}} WHY THIS MATTERS FOR YOU. Every year somebody will tell you the tool you're using is old and you need the new one. Sometimes they're right. Often they're selling something. The way to know is the same way the app's question got answered: look at what the job actually needs, count what you have, and count what switching would cost. WHAT YOU CAN DO. Next time you want the newest phone, app or game, ask what problem it solves for you. Sometimes the old one just needs sharpening.
JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}} and He is the same yesterday, today and forever.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE STANDARD. The Preacher said {{kjv:Ecclesiastes 10:10|If the iron be blunt, and he do not whet the edge, then must he put to more strength: but wisdom is profitable to direct}} A tool chosen with wisdom saves strength, and a wrong one wastes it.
THE REPORT. A tech newsletter says a large software company is rewriting some low-level system tools in Rust instead of its own managed language. Some of those tools run as kernel drivers, where memory must be controlled precisely, and a language that cleans up memory on its own schedule cannot promise that. Rust checks memory safety when the code is built. The company is not rewriting everything, only the parts where Rust's strength is needed.
THE QUESTION. Darrell asked whether we use Rust, why or why not, and whether to upgrade if needed.
THE MEASURED ANSWER. The intake session counted the code, and we counted again. There are zero Rust files and zero C, C++ or Go files. The app is JavaScript, with JSX for screens; the house pipelines are Python; the database is SQL. Rust's strength is code that manages memory by hand, and we write none of that, because JavaScript and Python manage memory through their runtimes. Rewriting working code would add risk for no gain. So no upgrade now, and a check again in June 2027. If we ever write hardware-level code or a hot path that needs both speed and memory safety, Rust is first in line.
COUNT THE COST. Jesus asked which builder {{kjv:Luke 14:28|sitteth not down first, and counteth the cost}} before he starts, so he is not mocked for a half-built tower.
NOT CHANGE FOR ITS OWN SAKE. Proverbs warns against those always given to change. Jesus said new wine belongs in new bottles; a new language belongs in new work that needs it.
KNOW YOUR FLOCK. {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}} The answer came from a count, not a trend.
THE FOUNDATION. The tool matters less than what you build on. {{kjv:Matthew 7:24|a wise man, which built his house upon a rock}} {{kjv:Proverbs 24:27|Prepare thy work without}} OWN YOUR TOOLS. Israel once had to go to the Philistines to sharpen every axe and plow. Knowing and keeping your own tools is part of being free.
WHY HE ALLOWS IT. Why does Yahweh let tools keep changing? Choosing well grows wisdom, and He gives wisdom to those who ask. The foundation, His Word, does not change.
WEIGHED BY THE WORD. The company is near, using a tool only where the work needs it. Darrell's question is near, counting before building. The answer is measured, as Proverbs asks.
WHAT TO DO WITH THIS. You will hear about a hot new language or framework every few months, and some of them are genuinely better for certain jobs. Before you switch to the newest framework, app or language, ask what problem it solves that your current tool cannot, and count what switching costs.
JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the same yesterday, today and forever.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE WORD BEFORE THE WORK. The Preacher observed that {{kjv:Ecclesiastes 10:10|If the iron be blunt, and he do not whet the edge, then must he put to more strength: but wisdom is profitable to direct}}, and many of us learned that lesson in a workshop long before we read it in Scripture.
WHAT WAS SENT. A newsletter reported that a large software company is rewriting certain low-level system tools in the Rust language rather than its own managed language, because some run as drivers deep in the machine where memory must be handled with exact care, and that it has no plan to rewrite everything else.
THE QUESTION AND THE ANSWER. Darrell asked whether we use Rust, why or why not, and whether to upgrade. The code was counted: there is no Rust, and no other language of that low-level kind. The app is written in JavaScript, the house pipelines in Python, and the database in SQL, and those languages manage memory for us, so the hazard Rust guards against does not arise in our work. To rewrite working code would add risk and cost for no gain. No change is needed now; the matter will be looked at again in June of 2027, and if we ever write code that works close to the hardware, Rust is the first tool to weigh.
COUNT THE COST. Our Lord described the builder who {{kjv:Luke 14:28|sitteth not down first, and counteth the cost}}, lest he lay a foundation he cannot finish.
NOT CHANGE FOR ITS OWN SAKE. Solomon warned his son against those given to change, and our Lord said new wine belongs in new bottles. Many of us have seen good tools discarded for fashion and later missed.
KNOW THY FLOCK. {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}}. The answer came from a count, not a feeling.
OWN THE WHETSTONE. Israel once had to go down to the Philistines to sharpen every share and coulter, and learned what it costs to depend on others for the care of one's own tools.
WHY HE ALLOWS IT. Many of us wonder why every generation must learn new tools. The choosing trains wisdom, He gives wisdom liberally to those who ask, and the foundation of His Word does not change.
WEIGHED BY THE WORD. The company is near His Ways in using a tool only where the work requires it; Darrell's question is near in counting before building; and the answer is measured rather than guessed.
THE FOUNDATION. Many of us have watched sturdy houses stand for a century with tools long since replaced, because the builder laid the foundation well, as our Lord taught of the wise man who {{kjv:Matthew 7:24|built his house upon a rock}}; and the proverb counsels to {{kjv:Proverbs 24:27|Prepare thy work without}} before building the house. FOR OUR GRANDCHILDREN. They will be offered a new tool every season. We can teach them to ask what work it serves, to count what the change costs, and to sharpen what they have before they throw it away.
THE CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the same yesterday, and to day, and for ever. {{kjv:Hebrews 13:8}}
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a technology newsletter under the word Lessons with his own question: do we use Rust, why or why not, and should we upgrade if needed?
THE WORD FIRST. {{kjv:Ecclesiastes 10:10|If the iron be blunt, and he do not whet the edge, then must he put to more strength}} {{kjv:Luke 14:28|sitteth not down first, and counteth the cost}}
THE ANSWER. We do not use Rust; our code manages no memory by hand, so its strength is not needed now. Measured, and set to be looked at again on 2027-06-22.
PLACEMENT. Sovereign A.I., week 137, because a house that owns its tools chooses them by the work, not by the fashion.
CLOSE. Jesus, the Lamb of Yahweh, is the same yesterday, today and for ever.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 137 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines about one tool you are tempted to replace. What work it does. What the new one would do that it cannot. What the change would cost. {{kjv:Luke 14:28|sitteth not down first, and counteth the cost}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Ecclesiastes 10:10}} {{kjv:Luke 14:28}} {{kjv:Proverbs 27:23}} {{kjv:Luke 5:38}} {{kjv:Proverbs 24:21}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on the tools you keep.
First, read Ecclesiastes 10:8-10. Write down what the blunt iron costs.
Second, read 1 Samuel 13:19-22. Write one sentence on what it cost Israel to depend on others to sharpen their tools.
Third, read Luke 14:28-30. Write down one change you are weighing and its cost.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the count. Name one tool, system or habit, and count how much you actually use it.
Two: the need. Name what work, if any, it cannot do.
Three: the cost. Write what changing it would cost in money, time and risk.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Sharpen before you replace: fix or tune one tool you already have.
Decide the one change, if any, that the work truly needs.
At the end of the week, answer three questions to the person who is asking. What did you count? What did the work need? What did you keep?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's question about Rust, measured and answered from the Word. {{kjv:Ecclesiastes 10:10|If the iron be blunt}}`,
    `Count the cost. {{kjv:Luke 14:28|sitteth not down first, and counteth the cost}}`,
    `Know thy flock. {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}}`,
    `Not change for its own sake. {{kjv:Proverbs 24:21|meddle not with them that are given to change}}`,
    `New wine, new bottles. {{kjv:Luke 5:38|new wine must be put into new bottles}}`,
    `The old paths weighed. {{kjv:Jeremiah 6:16|ask for the old paths, where is the good way}}`,
    `Own the whetstone. {{kjv:1 Samuel 13:20|to sharpen every man his share}}`,
    `In order. {{kjv:1 Corinthians 14:40|Let all things be done decently and in order}}`,
    `Week 133 named, not re-taught.`,
    `Jesus confessed as the Lamb of Yahweh, the same yesterday, to day, and for ever.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The grandfather’s hand plane',
      body: `This is an openly made-up story. A young carpenter wanted to sell his grandfather's old hand plane and buy a new electric one. His grandfather asked him to try one thing first. He took the plane apart, flattened the sole, and spent an hour sharpening the blade on a stone. Then he handed it back. The boy planed a board and watched long, thin curls roll off it. He kept the plane and bought the electric one only for the big jobs it was made for. His grandfather wrote a verse on a scrap of pine and nailed it over the bench: {{kjv:Ecclesiastes 10:10|If the iron be blunt, and he do not whet the edge, then must he put to more strength}}`,
      verse: 'Ecclesiastes 10:10',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The rewrite that never finished',
      body: `This is an openly made-up story. A small company decided its working software was old-fashioned and began rewriting all of it in the newest language. Two years later the rewrite was half done, the old system had not been improved, and three of their best people had left. A customer asked why nothing had changed. The founder, sitting in a quiet office, finally admitted the old code had worked; it had only needed sharpening in two places. He printed one verse and taped it to the whiteboard where the rewrite plan had been: {{kjv:Luke 14:30|This man began to build, and was not able to finish}}`,
      verse: 'Luke 14:30',
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What happens if the iron be blunt, according to Ecclesiastes 10:10?',
        options: ['He must put to more strength', 'The work goes faster', 'Nothing changes'],
        answer: 0,
        explain: 'The right tool, chosen with wisdom, saves strength. {{kjv:Ecclesiastes 10:10}}',
      },
      {
        q: 'Does this house’s code use Rust, as measured?',
        options: ['Yes, everywhere', 'No, there are zero Rust files', 'Only in the database'],
        answer: 1,
        explain: 'The answer came from a count. {{kjv:Proverbs 27:23}}',
      },
      {
        q: 'Why is Rust not needed in this house’s code now?',
        options: ['It is too old', 'Our code manages no memory by hand', 'It is not allowed'],
        answer: 1,
        explain: 'A tool for work we do not do. {{kjv:Ecclesiastes 10:10}}',
      },
      {
        q: 'What does the builder do first in Luke 14:28?',
        options: ['Counteth the cost', 'Starts building', 'Buys new tools'],
        answer: 0,
        explain: 'Count before you change. {{kjv:Luke 14:28}}',
      },
      {
        q: 'What do onlookers say in Luke 14:30?',
        options: ['This man began to build, and was not able to finish', 'Well built', 'Nothing'],
        answer: 0,
        explain: 'A rewrite left half done. {{kjv:Luke 14:30}}',
      },
      {
        q: 'What does Proverbs 24:21 warn against?',
        options: ['Meddling with them that are given to change', 'All learning', 'Old tools'],
        answer: 0,
        explain: 'Change for its own sake. {{kjv:Proverbs 24:21}}',
      },
      {
        q: 'Where must new wine be put, according to Luke 5:38?',
        options: ['Into old bottles', 'Into new bottles', 'On the ground'],
        answer: 1,
        explain: 'A new tool for new work that needs it. {{kjv:Luke 5:38}}',
      },
      {
        q: 'Where did Israel go to sharpen tools in 1 Samuel 13:20?',
        options: ['To the Philistines', 'To Egypt', 'To no one'],
        answer: 0,
        explain: 'Own the means of keeping your tools sharp. {{kjv:1 Samuel 13:20}}',
      },
      {
        q: 'What does Proverbs 27:23 ask?',
        options: ['Be diligent to know the state of thy flocks', 'Buy more flocks', 'Forget the flocks'],
        answer: 0,
        explain: 'Measure before deciding. {{kjv:Proverbs 27:23}}',
      },
      {
        q: 'According to Hebrews 13:8, who is the same yesterday, to day, and for ever?',
        options: ['Jesus Christ', 'Every tool', 'Every language'],
        answer: 0,
        explain: 'The foundation does not change. {{kjv:Hebrews 13:8}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Ecclesiastes 10:10 and Luke 14:28-30 aloud before you say a word about languages. Then ask the room: what tool did you replace that only needed sharpening?
MINUTES 0 TO 10 - THE BLUNT IRON. Ecclesiastes 10:10. Name week 133.
MINUTES 10 TO 20 - THE QUESTION AND THE COUNT. Darrell's question, rendered for meaning; the measured answer; Proverbs 27:23.
MINUTES 20 TO 30 - THE RIGHT TOOL. Exodus 31:3-5; 1 Kings 6:7; 1 Samuel 13:20; Isaiah 28:24-26.
MINUTES 30 TO 40 - NOT CHANGE FOR ITS OWN SAKE. Proverbs 24:21; 22:28; Jeremiah 6:16; Luke 5:37-39.
MINUTES 40 TO 50 - COUNSEL, AND WHY HE ALLOWS IT. Proverbs 1:5; 15:22; James 1:5; Matthew 7:24; 1 Corinthians 3:10.
MINUTES 50 TO 60 - WEIGHED, AND THE CLOSE. Hebrews 13:8; John 1:29.`,
    talkingPoints: [
      `If the iron be blunt (Ecclesiastes 10:10).`,
      `Count the cost (Luke 14:28).`,
      `Know thy flock (Proverbs 27:23).`,
      `Not given to change (Proverbs 24:21).`,
      `New wine, new bottles (Luke 5:38).`,
      `The same for ever (Hebrews 13:8).`,
    ],
    discussionPrompts: [
      `What tool in your life needs sharpening rather than replacing?`,
      `How do you tell a needed change from a fashionable one?`,
      `What would you count before switching tools?`,
      `Why does owning your own whetstone matter?`,
    ],
  },
  prayer: `Yahweh, You gave Bezaleel skill for every work and taught the plowman what each field needs. Teach us to choose our tools by the work, to count the cost before we change, to sharpen what we have before we throw it away, and to know the state of what You have entrusted to us. Thank You for Jesus, the Lamb of Yahweh, the same yesterday, to day, and for ever. In Jesus’ Name, Amen.`,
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
    `// sov${WEEK} - ${TITLE} (DR-2190).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    "// Gmail thread 1a29e3439751a7d7, Darrell's question about Rust, measured and answered; the newsletter's story reported.",
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
