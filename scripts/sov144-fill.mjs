// =============================================================================
// sov144-fill - build Sovereign A.I. week 144 as its own file (DR-2253)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. Darrell sent a business-magazine clip through the
// app's Research lesson door; app lesson row 24d81a6e-950c-4e64-a523-2b02904621af.
// A software founder who was a lawyer before an engineer speaks of two sides to
// every matter, of removing toil, and of customers who would rather keep a task
// they are proud of than have software do it.
//
// PLACEMENT. Technology work, so Sovereign A.I., week 144, its own file (DR-1830).
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). The material and the intake note were
// run through infra/nas-lesson-parity/fixes/verse_retrieval.py before any verse
// was chosen. Of its candidates the lesson teaches Genesis 5:29. The rest come
// from the Word's own usage: joy in labor (Ecclesiastes 3:22, 2:24, 3:13, 5:18,
// 9:10, 2:22), the work of one's own hands (1 Thessalonians 4:11; Proverbs 31:13;
// Acts 20:34; Psalms 128:2, 90:17; Exodus 31:3), diligence (Proverbs 22:29, 12:24,
// 14:23; Colossians 3:23), two sides and what is settled (Proverbs 18:17, 18:13;
// James 1:19; Psalms 119:89; Matthew 5:37; Isaiah 5:20), toil and work (Genesis
// 2:15, 3:17, 3:19), choice (Deuteronomy 30:19; Romans 14:5; Mark 2:27), many
// members (1 Corinthians 12:17, 12:18), rest (Matthew 11:28, 11:29), and the Lamb
// (John 1:29).
//
// CARE (DR-0076, DR-0100). The founder's account of his company, its customers
// and Silicon Valley is his and unverified. The clip does not plainly name him or
// the company, so neither is named or guessed; no product or A.I. model is named.
//
// ONE TEACHING, ONE LESSON (DR-0610). Named, not re-taught: week 125 (the
// learning nobody did when an agent does the work). NEW HERE: the person who
// keeps a task because the work is good and theirs, and two-sided hearing.
//
// re-review: 2027-03-23.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 144;
const ADDED = '2026-12-23';
const HELD = [];
const ID = 'sov144-rejoice-in-his-own-works';
const TITLE =
  'Rejoice in his own works - a founder who was a lawyer first, two sides to every matter, and the task a customer would rather keep';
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

const REVIEW = 're-review: 2027-03-23';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED, and taught as his: the founder's account of what his company builds, what its customers say to it, and how Silicon Valley thinks. Neither he nor his company is named here, because the clip does not name them plainly and we will not guess. That some people would rather keep a task than hand it to software is plain from what they told him. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. A man who builds computer helpers told this story. The story is his. We have not checked it, and we do not know his name. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Everything about the founder's company and customers is his report, not checked here. We don't name him or the company, because the clip doesn't make the names clear. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. The founder's account of his company, his customers and Silicon Valley is reported, not tested here. Neither he nor the company is named, because the clip doesn't name them clearly and guessing would be making things up. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The founder's account of his company, its customers and the habits of Silicon Valley is reported and unchecked; neither he nor his company is named, since the clip does not name them plainly. ${REVIEW}.`,
};

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, ask your children which job around the house they are proud to do themselves, and read Ecclesiastes 3:22 together. Ask your parents or grandparents what work of their own hands they would never hand to a machine. Read Proverbs 18:17 with a friend and talk about a time you heard only one side.`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your children what they like to make with their own hands, and read Ecclesiastes 3:22 together. Ask your parents what work they are proud of. Read 1 Thessalonians 4:11 with a friend and talk about something you can build together.`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your kids which task they'd never let an app do for them, and read Ecclesiastes 3:22 together. Ask your parents what work they're proudest of. Read Proverbs 18:17 with a friend and talk about hearing both sides.`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your kids what they'd keep doing by hand even if a tool could do it, and why, and read Ecclesiastes 2:24 together. Ask your parents how their work changed when new tools arrived. Read Proverbs 18:17 with a friend and talk about it.`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, tell your grandchildren about work you did with your own hands and were proud of, and read Ecclesiastes 3:22 with them. Share with your family which tasks you would never give to a machine. Read Proverbs 22:29 with a friend and pray together for diligent hands.`,
};

const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE WORD FIRST. Solomon, who tried every pleasure, came back to this: {{kjv:Ecclesiastes 3:22}} And: {{kjv:Ecclesiastes 2:24}} Joy in good work is a gift: {{kjv:Ecclesiastes 3:13}}`,
  `WHAT WAS SENT. A business-magazine clip, sent in through the app, has a software founder saying he was a lawyer before an engineer. Engineers live in absolutes, he says; lawyers live in the gray, with two sides to everything. His company tries to remove toil and help people feel in control. Yet some customers tell him they enjoy a task, are proud of it, and do not want it automated. That is fine, he says: the person should choose.`,
  `TWO SIDES TO EVERY MATTER. The lawyer's habit is a Proverbs habit: {{kjv:Proverbs 18:17}} {{kjv:Proverbs 18:13}} {{kjv:James 1:19}} Most disputes between people really do have two sides.`,
  `BUT NOT EVERYTHING IS GRAY. Yet His Word does not move: {{kjv:Psalms 119:89}} Jesus asked for plain speech: {{kjv:Matthew 5:37}} And the prophet warned against blurring the line: {{kjv:Isaiah 5:20}} Gray belongs to disputes between men, not to what He has said.`,
  `TOIL AND THE COMFORT FROM IT. Wanting to remove toil is an old longing: {{kjv:Genesis 5:29}} Toil came with the fall: {{kjv:Genesis 3:17}} {{kjv:Genesis 3:19}} But work itself came before it: {{kjv:Genesis 2:15}} A good tool can lift toil without taking the gift of work.`,
  `THE WORK OF ONE'S OWN HANDS. The customers who said no were standing on solid ground: {{kjv:1 Thessalonians 4:11}} {{kjv:Proverbs 31:13}} {{kjv:Acts 20:34}} {{kjv:Psalms 128:2}} Yahweh filled a craftsman with skill for his work: {{kjv:Exodus 31:3}} And Moses prayed: {{kjv:Psalms 90:17}}`,
  `THE DILIGENT WORKMAN. {{kjv:Proverbs 22:29}} {{kjv:Proverbs 12:24}} {{kjv:Proverbs 14:23}} {{kjv:Colossians 3:23}} {{kjv:Ecclesiastes 9:10}} Hand every task to software, and the skill goes with it.`,
  `THE PERSON CHOOSES. The founder's rule, that the person decides, fits the Word: {{kjv:Deuteronomy 30:19}} {{kjv:Romans 14:5}} Jesus said: {{kjv:Mark 2:27}} A tool should serve the household, never the other way.`,
  `MANY KINDS OF PEOPLE. He reminds himself that most people are not like Silicon Valley. The Word made us different on purpose: {{kjv:1 Corinthians 12:17}} {{kjv:1 Corinthians 12:18}}`,
  `NAMED, NOT RE-TAUGHT. Week 125 already taught the learning nobody did when an agent does the work. New here: the person who keeps a task because the work is good and theirs.`,
  `A SOVEREIGN HOUSEHOLD. Let tools take the toil. Keep the work you love and the skill you want your children to have. Decide on purpose, as a family.`,
  `WHY HE ALLOWS IT. Why does Yahweh let toil remain, and let new tools promise to take it away? Toil is the fall's weight, and the Preacher felt it: {{kjv:Ecclesiastes 2:22}} Yet joy in labor is still His gift: {{kjv:Ecclesiastes 5:18}} And the deepest rest is not a tool but a Person: {{kjv:Matthew 11:28}} {{kjv:Matthew 11:29}}`,
  `WEIGHED BY THE WORD. The founder is near His Ways in hearing two sides (Proverbs 18:17), in wanting to lift toil (Genesis 5:29), and in letting people keep the work they are proud of (Ecclesiastes 3:22; 1 Thessalonians 4:11); that last rule is excellent. He is partly near in calling a lawyer's world gray all the time, because disputes between men have two sides but His Word is settled (Psalms 119:89). We give no verdict on his heart.`,
  `THE CLOSE. Jesus, the Lamb of Yahweh, {{kjv:John 1:29}} worked with His own hands before He gave His life for many.`,
];

const CHILD = `${TITLE}.
FIRST, THE BIBLE. The Bible says there is nothing better {{kjv:Ecclesiastes 3:22|than that a man should rejoice in his own works; for that is his portion}} That means it is good to be happy about work you do yourself.
WHAT HAPPENED. A man who builds computer helpers talked about his job. Before that, he was a lawyer. A lawyer listens to both sides of a problem.
SOME PEOPLE SAID NO THANKS. Some people told him, I like doing this job myself. I do not want a computer to do it for me. The man said that was fine. People should choose.
ENJOY YOUR WORK. The Bible says a person should {{kjv:Ecclesiastes 2:24|make his soul enjoy good in his labour}} Labour means work. Yahweh gives us joy in good work.
YOUR OWN HANDS. The Bible tells us {{kjv:1 Thessalonians 4:11|to work with your own hands}} Making, building and helping with our hands is good.
WORK HARD. The Bible says {{kjv:Proverbs 22:29|Seest thou a man diligent in his business? he shall stand before kings}} Diligent means working hard and well.
BOTH SIDES. The Bible says {{kjv:Proverbs 18:17|He that is first in his own cause seemeth just; but his neighbour cometh and searcheth him}} That means listen to both sides before you decide.
YAHWEH'S WORD DOES NOT CHANGE. Some things have two sides. But what Yahweh says is always true. It never changes.
WORK CAME FIRST. Even before anything went wrong, Yahweh gave Adam a garden to take care of. Work is a good gift.
HELPERS CAN HELP. Tools can help with hard, boring jobs. That is good. But we keep the work we love.
WHY DOES YAHWEH LET WORK BE HARD SOMETIMES? When people disobeyed Yahweh, work became hard. But He still gives joy in work. And Jesus gives rest to tired people.
WEIGHED BY THE WORD. The man was right to listen to both sides. He was right to let people keep the work they love. Yahweh's Word is always true. Only Yahweh knows hearts.
AT HOME. Pick one job you can do yourself this week, like making your bed or helping cook. Do it well and be glad.
JESUS. Jesus, the Lamb of Yahweh, worked with His hands as a carpenter. {{kjv:John 1:29}}
A PRAYER FOR TODAY. Yahweh, thank You for good work. Help me work hard and be glad. Amen.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
START WITH THE WORD. There's nothing better {{kjv:Ecclesiastes 3:22|than that a man should rejoice in his own works; for that is his portion}} Being glad in your own work is a gift.
THE CLIP. A founder of a software company, interviewed by a business magazine, says he was a lawyer before he was an engineer. Engineers think in right and wrong answers. Lawyers see two sides to everything.
THE SURPRISE. His company tries to remove boring work from people's lives. But some customers told him, I enjoy that, I'm proud of it, I don't want it automated. He says that's fine: people should choose.
JOY IN WORK. Solomon said a person should {{kjv:Ecclesiastes 2:24|make his soul enjoy good in his labour}} and that it is {{kjv:Ecclesiastes 3:13|the gift of God}}
YOUR OWN HANDS. Paul told believers {{kjv:1 Thessalonians 4:11|to work with your own hands}} Making things yourself builds skill and character.
SKILL OPENS DOORS. {{kjv:Proverbs 22:29|Seest thou a man diligent in his business? he shall stand before kings}}
TWO SIDES. {{kjv:Proverbs 18:17|He that is first in his own cause seemeth just; but his neighbour cometh and searcheth him}} The lawyer's habit is a Bible habit.
NOT ALL GRAY. Arguments between people often have two sides. Yahweh's Word doesn't. {{kjv:Psalms 119:89|For ever, O LORD, thy word is settled in heaven}}
WORK BEFORE TOIL. Yahweh put Adam in the garden {{kjv:Genesis 2:15|to dress it and to keep it}} before anything went wrong. Work is good. Toil came later.
YOU CHOOSE. Let apps do the boring stuff. Keep the work that makes you better, the stuff you'd be proud of.
DIFFERENT PEOPLE. The founder said most people aren't like tech insiders. Yahweh made us different on purpose, like parts of a body.
WEEK 125. Week 125 already taught the learning nobody did when an agent does it. This week is about choosing the work you keep.
WHY HE ALLOWS IT. Why does Yahweh let work be hard, and let tools promise to fix it? Toil came with the fall. But Jesus said {{kjv:Matthew 11:28|Come unto me, all ye that labour and are heavy laden, and I will give you rest}} Real rest is in Him.
WEIGHED BY THE WORD. The founder is near His Ways in hearing both sides and letting people keep work they love. He's partly near in saying a lawyer's world is always gray, because Yahweh's Word is settled. We leave the verdict on any heart to Yahweh.
JESUS. Jesus, the Lamb of Yahweh {{kjv:John 1:29}}, worked as a carpenter.
YOUR PART. Pick one skill you'll keep doing yourself, even if an app could do it.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE STANDARD. {{kjv:Ecclesiastes 3:22|that a man should rejoice in his own works; for that is his portion}} The Preacher tried everything and came back to joy in honest work.
THE CLIP. A founder of a software company, in a business-magazine clip, says being a lawyer before an engineer made him more rounded. Engineering trains you to think in absolutes. Law trains you to see two sides and many angles.
WHAT SURPRISED HIM. His team wakes up asking how to make people happier and remove toil. Yet some customers push back: they enjoy a task, they're proud of it, and they don't want it outsourced to software. He calls that okay. The human should choose.
JOY AS A GIFT. Solomon said a person should {{kjv:Ecclesiastes 2:24|make his soul enjoy good in his labour}} He called it {{kjv:Ecclesiastes 3:13|the gift of God}}
OWN HANDS. {{kjv:1 Thessalonians 4:11|to work with your own hands}} Paul could say {{kjv:Acts 20:34|these hands have ministered unto my necessities}}
DILIGENCE. {{kjv:Proverbs 22:29|Seest thou a man diligent in his business? he shall stand before kings}} {{kjv:Proverbs 12:24|The hand of the diligent shall bear rule}}
TWO SIDES. {{kjv:Proverbs 18:17|He that is first in his own cause seemeth just; but his neighbour cometh and searcheth him}} {{kjv:Proverbs 18:13|He that answereth a matter before he heareth it, it is folly and shame unto him}}
WHERE IT ISN'T GRAY. Disputes between people have sides. His Word doesn't. {{kjv:Psalms 119:89|For ever, O LORD, thy word is settled in heaven}} {{kjv:Isaiah 5:20|Woe unto them that call evil good, and good evil}}
TOIL VERSUS WORK. Noah's father hoped for comfort {{kjv:Genesis 5:29|concerning our work and toil of our hands}} But work came before the fall: Adam was put in the garden {{kjv:Genesis 2:15|to dress it and to keep it}} Good tools can lift toil without stealing work.
YOUR CHOICE. If a tool can write your essay, draw your art or build your project, ask what you'd lose. Skill grows by doing.
NOT EVERYONE IS A TECH INSIDER. Yahweh set {{kjv:1 Corinthians 12:18|the members every one of them in the body, as it hath pleased him}} Build for real people, not an echo chamber.
NAMED. Week 125 already taught the learning nobody did. New here: choosing which work stays yours.
WHY HE ALLOWS IT. Why does Yahweh let toil remain while tools promise to erase it? {{kjv:Ecclesiastes 2:22|For what hath man of all his labour, and of the vexation of his heart}} Yet joy in labor is still His gift, and the deepest rest is in Jesus: {{kjv:Matthew 11:28|Come unto me, all ye that labour and are heavy laden, and I will give you rest}}
WEIGHED BY THE WORD. The founder is near His Ways in hearing both sides, lifting toil and letting people keep the work they're proud of. He's partly near in calling a lawyer's world gray all the time, since His Word is settled. The verdict on any heart is Yahweh's.
JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} a carpenter before He was a teacher.
YOUR PART. Keep one craft that's fully yours this year.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE WORD BEFORE THE TOOLS. {{kjv:Ecclesiastes 3:22|Wherefore I perceive that there is nothing better, than that a man should rejoice in his own works; for that is his portion}}
WHAT WAS SENT. A founder of a software company, in a business magazine's clip, says that having been a lawyer before an engineer made him more rounded: engineers think in absolutes, lawyers in two sides and many angles. His company tries to remove toil and help people feel in control, yet some customers tell him they enjoy a task, are proud of it, and will not have it automated. He says the person should choose.
JOY IN LABOR. Solomon said a man should {{kjv:Ecclesiastes 2:24|make his soul enjoy good in his labour}} {{kjv:Ecclesiastes 5:18|it is good and comely for one to eat and to drink, and to enjoy the good of all his labour}}
THE WORK OF OUR HANDS. {{kjv:1 Thessalonians 4:11|to work with your own hands}} {{kjv:Psalms 90:17|establish thou the work of our hands upon us}} Many of us built houses, quilts, gardens and businesses by hand, and know what that work gave us beyond the thing itself.
DILIGENCE. {{kjv:Proverbs 22:29|Seest thou a man diligent in his business? he shall stand before kings}} {{kjv:Colossians 3:23|And whatsoever ye do, do it heartily, as to the Lord, and not unto men}}
TWO SIDES. {{kjv:Proverbs 18:17|He that is first in his own cause seemeth just; but his neighbour cometh and searcheth him}} A long life teaches how many quarrels have two sides.
WHAT IS NOT GRAY. {{kjv:Psalms 119:89|For ever, O LORD, thy word is settled in heaven}} {{kjv:Matthew 5:37|But let your communication be, Yea, yea; Nay, nay}}
TOIL AND WORK. {{kjv:Genesis 5:29|This same shall comfort us concerning our work and toil of our hands}} Yet before the fall, Yahweh put the man in the garden {{kjv:Genesis 2:15|to dress it and to keep it}} Tools that lift toil are a mercy; work itself is a gift to keep.
THE PERSON CHOOSES. {{kjv:Deuteronomy 30:19|therefore choose life}} The founder's rule respects that every household decides what it will keep doing by hand.
FOR OUR GRANDCHILDREN. They will be offered a tool for every task. We can teach them which skills to keep, and why a thing made by hand is worth more to the one who made it.
NAMED. Week 125 already taught the learning nobody did; this week is about choosing the work we keep.
WHY HE ALLOWS IT. Many of us have felt the weight of labor in our bodies; {{kjv:Ecclesiastes 2:22|For what hath man of all his labour, and of the vexation of his heart, wherein he hath laboured under the sun?}} Yet joy in work remains His gift, and the deepest rest is His: {{kjv:Matthew 11:28|Come unto me, all ye that labour and are heavy laden, and I will give you rest}}
WEIGHED BY THE WORD. The founder is near in hearing both sides, lifting toil and honoring the customer who keeps her own work; partly near in calling a lawyer's world always gray, since His Word is settled. The verdict on any heart is Yahweh's alone.
THE CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} who worked with His hands in Nazareth.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent a business-magazine clip of a software founder through the app's lesson door.
THE WORD FIRST. {{kjv:Ecclesiastes 3:22|that a man should rejoice in his own works; for that is his portion}} {{kjv:1 Thessalonians 4:11|to work with your own hands}}
THE BRIGHT LINE. Let tools lift the toil; keep the work you are proud of; and hear both sides before you decide.
PLACEMENT. Sovereign A.I., week 144, because a household chooses what its tools will do and what its hands will keep.
CLOSE. Jesus, the Lamb of Yahweh, who worked with His own hands.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 144 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines by hand. One task you will gladly let a tool take. One task you will keep doing yourself, and why. One matter where you will hear the other side before you decide. {{kjv:Ecclesiastes 2:24|make his soul enjoy good in his labour}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Ecclesiastes 3:22}} {{kjv:Ecclesiastes 2:24}} {{kjv:1 Thessalonians 4:11}} {{kjv:Proverbs 22:29}} {{kjv:Proverbs 18:17}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on the work in your house.
First, read Ecclesiastes 2:24 and 3:22. Write down one task you are glad to do yourself.
Second, read Genesis 2:15 and 5:29. Write down one toil a tool could lift without taking the joy of the work.
Third, read Proverbs 18:17. Write down one decision where you have heard only one side.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the keep. Name the task you will keep doing by hand.
Two: the lift. Name the toil you will let a tool take.
Three: the hearing. Name the person whose side you will ask for before you decide.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Do the kept task well and gladly.
Let the tool lift the named toil.
At the end of the week, answer three questions to the person who is asking. What did you keep? What did you hand over? Whose side did you hear?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `A clip sent through the lesson door, answered from the Word. {{kjv:Ecclesiastes 3:22|rejoice in his own works}}`,
    `Joy in labor is His gift. {{kjv:Ecclesiastes 3:13|the gift of God}}`,
    `The work of your own hands. {{kjv:1 Thessalonians 4:11|to work with your own hands}}`,
    `The diligent workman. {{kjv:Proverbs 22:29|Seest thou a man diligent in his business?}}`,
    `Hear both sides. {{kjv:Proverbs 18:17|his neighbour cometh and searcheth him}}`,
    `His Word is settled. {{kjv:Psalms 119:89|thy word is settled in heaven}}`,
    `Work came before toil. {{kjv:Genesis 2:15|to dress it and to keep it}}`,
    `The person chooses. {{kjv:Deuteronomy 30:19|therefore choose life}}`,
    `Week 125 named, not re-taught.`,
    `Jesus confessed as the Lamb of Yahweh, who worked with His hands.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The robot that wanted to bake the cookies',
      body: `This is an openly made-up story. A family bought a kitchen robot that could do almost everything. It washed the dishes, swept the floor and folded the towels, and everyone loved it. Then one Saturday it offered to bake Grandma's cookies. The youngest girl burst into tears. Baking cookies with Grandma was the best part of her week. Grandma laughed, unplugged the robot for the afternoon and handed the girl a wooden spoon. The family made a rule that day: the robot could have the dishes, but the cookies were theirs. {{kjv:Ecclesiastes 2:24}}`,
      verse: 'Ecclesiastes 2:24',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The weaver of the hill village',
      body: `This is an openly made-up story, told in a hill village where cloth was woven by hand for generations. When a factory opened in the valley, its cloth was cheaper, and most families sold their looms. One old weaver kept hers. She taught her granddaughter at night, though the neighbors said it was foolish. Years later, when the factory closed and the roads washed out in a hard winter, the village had no cloth and no one who knew how to make it, except the girl. She taught twelve families that winter. The old weaver did not live to see it, but her loom stood in the middle of the village hall. {{kjv:Proverbs 22:29}}`,
      verse: 'Proverbs 22:29',
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What did the Preacher say is better, in Ecclesiastes 3:22?',
        options: ['That a man should rejoice in his own works', 'That a man should do no work', 'That a man should hand all work to others'],
        answer: 0,
        explain: 'Joy in your own work is your portion. {{kjv:Ecclesiastes 3:22}}',
      },
      {
        q: 'What does Ecclesiastes 2:24 say a man should make his soul do?',
        options: ['Enjoy good in his labour', 'Avoid all labour', 'Worry about labour'],
        answer: 0,
        explain: 'Joy in labor is from His hand. {{kjv:Ecclesiastes 2:24}}',
      },
      {
        q: 'What did Paul tell believers to do with their own hands?',
        options: ['To work with them', 'To rest them always', 'To hide them'],
        answer: 0,
        explain: 'The work of your own hands. {{kjv:1 Thessalonians 4:11}}',
      },
      {
        q: 'Where shall the diligent man stand, in Proverbs 22:29?',
        options: ['Before kings', 'Behind everyone', 'Nowhere'],
        answer: 0,
        explain: 'Skill opens doors. {{kjv:Proverbs 22:29}}',
      },
      {
        q: 'What does Proverbs 18:17 say about the first to speak in a cause?',
        options: ['He seemeth just until his neighbour searcheth him', 'He is always right', 'He should not be heard'],
        answer: 0,
        explain: 'Hear both sides. {{kjv:Proverbs 18:17}}',
      },
      {
        q: 'Where is His Word settled, in Psalms 119:89?',
        options: ['In heaven, for ever', 'Nowhere', 'Only in courts'],
        answer: 0,
        explain: 'Disputes have sides; His Word does not move. {{kjv:Psalms 119:89}}',
      },
      {
        q: 'Why did Yahweh put Adam in the garden, before the fall?',
        options: ['To dress it and to keep it', 'To do nothing', 'To leave it'],
        answer: 0,
        explain: 'Work came before toil. {{kjv:Genesis 2:15}}',
      },
      {
        q: 'What did Noah’s father hope Noah would bring?',
        options: ['Comfort concerning their work and toil', 'More toil', 'Riches'],
        answer: 0,
        explain: 'An old longing for relief from toil. {{kjv:Genesis 5:29}}',
      },
      {
        q: 'What does Deuteronomy 30:19 ask the people to choose?',
        options: ['Life', 'Nothing', 'Whatever is easiest'],
        answer: 0,
        explain: 'The person chooses. {{kjv:Deuteronomy 30:19}}',
      },
      {
        q: 'Where did Jesus say the heavy laden find rest?',
        options: ['In Him', 'In more tools', 'In working harder'],
        answer: 0,
        explain: 'The deepest rest is a Person. {{kjv:Matthew 11:28}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Ecclesiastes 2:24 and 3:22 aloud before you say a word about tools. Then ask the room: what work are you proud to do yourself?
MINUTES 0 TO 10 - JOY IN LABOR. Ecclesiastes 2:24; 3:13; 3:22; 5:18. Name week 125.
MINUTES 10 TO 20 - TWO SIDES, AND WHAT IS SETTLED. Proverbs 18:17; 18:13; James 1:19; Psalms 119:89; Matthew 5:37; Isaiah 5:20.
MINUTES 20 TO 30 - TOIL AND WORK. Genesis 2:15; 3:17; 3:19; 5:29.
MINUTES 30 TO 40 - THE WORK OF YOUR HANDS. 1 Thessalonians 4:11; Proverbs 31:13; Acts 20:34; Psalms 128:2; Exodus 31:3; Psalms 90:17.
MINUTES 40 TO 50 - DILIGENCE AND CHOICE. Proverbs 22:29; 12:24; 14:23; Colossians 3:23; Ecclesiastes 9:10; Deuteronomy 30:19; Romans 14:5; Mark 2:27.
MINUTES 50 TO 60 - WHY HE ALLOWS IT, WEIGHED, AND THE CLOSE. Ecclesiastes 2:22; Matthew 11:28-29; John 1:29.`,
    talkingPoints: [
      `Rejoice in your own works (Ecclesiastes 3:22).`,
      `Joy in labor is His gift (Ecclesiastes 2:24).`,
      `Work with your own hands (1 Thessalonians 4:11).`,
      `The diligent stand before kings (Proverbs 22:29).`,
      `Hear both sides (Proverbs 18:17); His Word is settled (Psalms 119:89).`,
      `The Lamb who worked with His hands (John 1:29).`,
    ],
    discussionPrompts: [
      `Which task would you never hand to a tool, and why?`,
      `Which toil would you gladly let a tool lift?`,
      `Where have you decided something after hearing only one side?`,
      `How can we pray for diligent, joyful hands in our homes this week?`,
    ],
  },
  prayer: `Yahweh, You gave the man a garden to dress and keep before toil ever came. Teach us to rejoice in the work of our own hands, to let our tools lift the toil without taking the joy, and to hear both sides before we judge. Keep our hands diligent and our hearts glad in our labor. In Jesus’ Name, Amen.`,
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
    `// sov${WEEK} - ${TITLE} (DR-2253).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    '// App lesson row 24d81a6e-950c-4e64-a523-2b02904621af, a founder interviewed by a business magazine; his claims are his, and neither he nor his company is named.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
