// =============================================================================
// sov147-fill - build Sovereign A.I. week 147 as its own file (DR-2555)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. Darrell sent a video through the app's Research lesson
// door; app lesson row 6b83aca5-1f95-4a23-83f7-c5ed5cf710e7. A speaker (no
// pronouns stated: they/them) tallies monthly AI subscriptions and tests free,
// open-source tools run on their own computer in their place, naming the trade-off
// each time. The video was sponsored by a computer maker that sent the computer
// used; both sponsor reads were cut by the intake.
//
// PLACEMENT. Technology work, so Sovereign A.I., week 147, its own file (DR-1830).
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). The material was run through
// infra/nas-lesson-parity/fixes/verse_retrieval.py before any verse was chosen. Of
// its candidates the lesson teaches Proverbs 24:27 and Ecclesiastes 4:6, beside the
// intake's (Proverbs 27:23-24; Luke 14:28; Proverbs 22:7; Romans 13:8; 1
// Thessalonians 4:11-12; Ecclesiastes 10:10; Proverbs 13:11, 21:5; Exodus 23:8, read
// first as His law for judges). The rest come from the Word's own usage: Luke
// 12:15, 16:10; Haggai 1:6 (in its setting); 2 Kings 6:5; Proverbs 14:23, 4:23,
// 27:12; 2 Corinthians 8:21; Hebrews 13:5; Matthew 6:33; John 1:29.
//
// CARE (DR-0076, DR-0100). Every price, star count, speed and quality claim is the
// speaker's report, not proven here; the sums are our own and shown. No product,
// company, repository or service is named in a reader place. One paid service the
// speaker names comes from the company whose AI helped make this lesson; every
// band says so and keeps an even scale.
//
// ONE TEACHING, ONE LESSON (DR-0610). Named, not re-taught: weeks 143, 139, 138 and
// 37. NEW HERE: tally what you pay each month, and weigh a free tool's true cost as
// honestly as a subscription's.
//
// re-review: 2027-03-30.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 147;
const ADDED = '2026-12-30';
const HELD = [];
const ID = 'sov147-know-the-state-of-thy-flocks';
const TITLE = 'Be thou diligent to know the state of thy flocks - the monthly bill for AI tools, the ones you can run at home, and the true cost of each';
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

const REVIEW = 're-review: 2027-03-30';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED, not proven: every price, star count, time and quality claim, from the speaker in machine captions; no product, company, repository or service is named here. The sums are our own and are shown. The video was sponsored by a computer maker that sent the speaker the computer used; both sponsor reads were cut. Among the paid services the speaker names is one from the company whose AI helped make this lesson; this lesson was made with help from that company's AI, so we have kept an even scale. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. The prices and tests come from a video, and we have not checked them. The adding is ours, and we showed it. A computer company gave the video maker a computer. One of the paid tools comes from a company, and this lesson was made with help from that company's computer helper, so we tried to be fair. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. The prices and test results are the speaker's and are not checked here, and we name no tool. The adding is ours. A computer maker sponsored the video and sent the laptop. This lesson was made with help from that company's AI, one of the paid services named, so we tried to keep an even scale. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Every price, star count and speed is the speaker's report, not proven by us, and no tool or company is named. The sums are ours. A computer maker sponsored the video and sent the machine. This lesson was built with help from that company's AI, maker of one paid service on the list, so it aims for an even scale. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The prices, speeds and quality claims are the speaker's report, not proven, and no product or company is named. The sums are our own. A computer maker sponsored the video and supplied the computer. This lesson was built with help from that company's AI, maker of one paid service the speaker names, and it has tried to keep an even scale. ${REVIEW}.`,
};

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, ask your children which apps or games the family pays for every month, and read Proverbs 27:23 together. Ask your parents or grandparents what they paid for every month when they were young, and how they kept track. Read Proverbs 22:7 with a friend and talk about what it means to own a tool instead of renting it.`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your children what the family pays for each month, and read Proverbs 27:23 together. Ask your parents how they keep track of bills. Read 1 Thessalonians 4:11 with a friend and talk about working with your own hands.`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your kids which apps they would keep if they had to pay for them, and read Proverbs 27:23 together. Ask your parents how they decide what to pay for every month. Read Romans 13:8 with a friend and talk about owing nothing but love.`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your children to list every subscription they know of in the house, and read Proverbs 27:23 together. Ask your parents or grandparents how they weighed renting against owning. Read Ecclesiastes 10:10 with a friend and talk about sharpening the tools you already have.`,
  senior: `TALK ABOUT IT TOGETHER. Parents and grandparents, ask your children and grandchildren which monthly charges they pay without thinking, and read Proverbs 27:23 together. Ask your parents, if they are living, or an older friend how they kept a household ledger. Read Proverbs 22:7 with a friend and talk about the freedom of owing nothing but love.`,
};

const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE ISSUE. Paid AI tools now come with monthly bills, and the bills add up quietly. Free tools that run at home promise to replace them. How does a household count the true cost of each, and choose with wisdom?`,
  `WHAT DOES KING JESUS SAY? Jesus asked {{kjv:Luke 14:28}} He warned {{kjv:Luke 12:15|Take heed, and beware of covetousness}} And He said the small things show the large: {{kjv:Luke 16:10}}`,
  `WHAT WAS REPORTED. A speaker who gives no name or pronouns tallies the monthly AI subscriptions, a subscription being a payment you make every month to keep using something: a coding helper, image and video making, an always-on helper that does tasks, voice typing, a chat helper, a research helper, automation, music, website building and motion graphics. Then the speaker tries a free, open-source tool in place of each, open source meaning software whose written code anyone may read, use and change, run on the speaker's own computer with a local model, an AI program that runs on your own machine instead of a company's. Each time the speaker names the trade-off: the local model is not as smart as the paid service and is often slower, but everything stays on your computer and stays private. Small models with a good prompt often did well. Some paid tools keep features the free ones lack. A five-second high-quality video took 30 to 70 minutes, and a website about 25.`,
  `THE NUMBERS, TESTED. The speaker's opening three, 100 dollars a month for coding, 60 for images and video and 100 for an always-on helper, make 260 dollars a month, or 3,120 dollars a year. The nine services the speaker prices, 15, 20, 60, 100, 22, 20, 30, 10 and 100 dollars, make 377 dollars a month, about 4,524 dollars a year. So hundreds a month and thousands a year is what the speaker's own prices add up to.`,
  `KNOW THE STATE OF THY FLOCKS. The speaker's first step, opening the bank statement and adding every tool, is the Word's first step: {{kjv:Proverbs 27:23}} {{kjv:Proverbs 27:24}} In Haggai's day Yahweh told His people their labor was leaking away: {{kjv:Haggai 1:6|he that earneth wages earneth wages to put it into a bag with holes}} Small monthly charges are where the bag leaks.`,
  `THE BORROWER AND THE TOOLS IN YOUR HAND. A tool you rent by the month is a tool another can take back, raise in price or change. {{kjv:Proverbs 22:7}} {{kjv:Romans 13:8}} When a prophet's student lost an axe head in the river, he cried {{kjv:2 Kings 6:5|Alas, master! for it was borrowed}} The Word honors work done with what is truly in your hand: {{kjv:1 Thessalonians 4:11}} {{kjv:1 Thessalonians 4:12}}`,
  `THE TRUE COST OF FREE. A free tool is not free of cost. It asks for a stronger computer, more memory, time to set up, skill to run, and patience while it works; the speaker's own computer was a large one, sent by the sponsor. Counting both sides is the whole lesson: {{kjv:Proverbs 24:27}} {{kjv:Ecclesiastes 10:10}} {{kjv:Proverbs 14:23}} {{kjv:Proverbs 21:5}} {{kjv:Proverbs 13:11}} Sometimes the paid tool is the wiser buy, and the speaker says so plainly.`,
  `PRIVATE AND YOUR OWN. The speaker's repeated point, that a local tool keeps everything on your own computer, is a matter of guarding what is yours: {{kjv:Proverbs 4:23}} {{kjv:Proverbs 27:12}}`,
  `A GIFT AND A RECOMMENDATION. The video was sponsored by the maker of the computer used. In Yahweh's law for judges, He warned {{kjv:Exodus 23:8}} A reviewer is not a judge, but a gift still shapes what we see. The speaker disclosed it, which is right: {{kjv:2 Corinthians 8:21}}`,
  `NAMED, NOT RE-TAUGHT. Taught already: counting the cost and the least access a helper needs (week 143), whose machine holds your memory (week 139), who may hold the tools (week 138), and not paying a model to redecide what is settled (week 37). New here: tally what you pay each month, and weigh a free tool's true cost as honestly as a subscription's.`,
  `WHY HE ALLOWS IT. Why does Yahweh allow small monthly charges to drain a family that is already stretched? The charges are man's design and our own choices; He sees both, and He gives a better way: {{kjv:Hebrews 13:5}} {{kjv:Ecclesiastes 4:6}}`,
  `WEIGHED BY THE WORD. The speaker is near His Ways in counting costs from the bank statement (Proverbs 27:23), naming every trade-off plainly, including where the paid tool is better (2 Corinthians 8:21), and preferring tools a person can hold and run (1 Thessalonians 4:11). The sponsorship is weighed honestly: it was disclosed, which is near, and a gift of equipment can shape a recommendation, which is why Exodus 23:8 stays in view. The sellers charge monthly for real work, which is lawful; counting is our part.`,
  `THE CLOSE. {{kjv:Matthew 6:33}} Jesus, the Lamb of Yahweh, {{kjv:John 1:29}} is the treasure no bill can take.`,
];

const CHILD = `${TITLE}.
THE ISSUE. Some families pay every month to use computer helpers. Those small bills add up. Some free helpers can run on your own computer. How do we choose wisely?
WHAT DOES KING JESUS SAY? Jesus asked who would build a tower without first sitting down {{kjv:Luke 14:28|and counteth the cost}} That means adding up what it will cost before you start. He also said {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}} That means caring about small things too.
WHAT HAPPENED. A person made a video about computer helpers that cost money every month. A payment every month is called a subscription. The person added up all the bills. Then they tried free helpers that run on their own computer. Open source means anyone can see how the helper is made and use it. A local model is a computer helper that lives on your own computer.
WHAT THEY FOUND. The free helpers were not as smart, and some were slow. But everything stayed on the person's own computer, so it stayed private. Some paid helpers could still do things the free ones could not.
SOME ADDING. Three helpers cost 100, 60 and 100 dollars a month. That is 260 dollars every month! In a year, that is 3,120 dollars.
KNOW WHAT YOU HAVE. The Bible says {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}} Diligent means careful. Flocks are your sheep. Today, that means know what you have and what you pay.
OWE NOTHING. The Bible says {{kjv:Proverbs 22:7|the borrower is servant to the lender}} A servant has to obey. When you owe, you are not free. {{kjv:Romans 13:8|Owe no man any thing, but to love one another}}
USE YOUR OWN HANDS. {{kjv:1 Thessalonians 4:11|work with your own hands}} It is good to have tools you can use yourself.
FREE IS NOT ALWAYS FREE. A free helper still needs a strong computer and time to learn. The Bible says {{kjv:Ecclesiastes 10:10|If the iron be blunt, and he do not whet the edge, then must he put to more strength: but wisdom is profitable to direct}} Wisdom means knowing the best way. Count both sides.
A GIFT. A computer company gave the video maker a computer. A gift can make us like something more. The video maker told everyone about it. That was honest.
WHY DOES YAHWEH LET BILLS PILE UP? People make the bills, and we choose them. Yahweh wants us to be happy with what we have. He said {{kjv:Hebrews 13:5|I will never leave thee, nor forsake thee}}
WEIGHED BY THE WORD. The video maker added up the costs and told the truth about the good and bad of each helper (Proverbs 27:23). That is close to the Bible.
JESUS. Jesus, the Lamb of Yahweh {{kjv:John 1:29}}, is better than anything money can buy.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
THE ISSUE. AI tools cost money every month, and the bills add up fast. Free tools you can run at home might replace some. How do you count the real cost of each?
WHAT DOES KING JESUS SAY? Jesus asked who would build a tower and not first sit down {{kjv:Luke 14:28|and counteth the cost, whether he have sufficient to finish it}} He warned {{kjv:Luke 12:15|Take heed, and beware of covetousness}} Covetousness means always wanting more. And He said {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}}
WHAT THE VIDEO SAYS. A speaker adds up their monthly AI subscriptions, payments made every month to keep using a tool: coding, images and video, an always-on helper, voice typing, chat, research, automation, music, websites and motion graphics. Then the speaker swaps each for a free, open-source tool, meaning one whose code anyone can read and use, running a local model, an AI that runs on your own computer. Every time, the speaker names the trade-off: the local model is less smart and often slower, but everything stays private on your computer. Small models with good instructions often did well. Some paid tools still have features the free ones lack.
THE MATH. The speaker's first three tools cost 100, 60 and 100 dollars a month: 260 a month, 3,120 a year. All nine priced tools add to 377 a month, about 4,524 a year.
KNOW YOUR FLOCK. {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks, and look well to thy herds}} Know what you pay. In Haggai's time Yahweh said His people earned wages {{kjv:Haggai 1:6|to put it into a bag with holes}}
RENTING AND OWNING. A rented tool can be taken back or made pricier. {{kjv:Proverbs 22:7|the borrower is servant to the lender}} {{kjv:Romans 13:8|Owe no man any thing, but to love one another}} A prophet's student lost a borrowed axe head and cried {{kjv:2 Kings 6:5|Alas, master! for it was borrowed}}
THE COST OF FREE. A free tool needs a strong computer, time and skill. The speaker's computer was a big one, sent by the sponsor. {{kjv:Ecclesiastes 10:10|but wisdom is profitable to direct}} {{kjv:Proverbs 21:5|The thoughts of the diligent tend only to plenteousness}} Sometimes paying is the wiser choice.
YOUR OWN HANDS. {{kjv:1 Thessalonians 4:11|work with your own hands}} Tools you can run yourself keep your work and your data in your care.
A GIFT. A computer maker sponsored the video. A gift can shape what we recommend. {{kjv:Exodus 23:8|the gift blindeth the wise}} Those words were given to judges, but the lesson holds. The speaker told viewers about the sponsor, which is honest.
OTHER WEEKS. Weeks 143, 139, 138 and 37 already covered counting the cost, whose machine holds your memory, who holds the tools, and not paying for settled decisions.
WHY HE ALLOWS IT. Why does Yahweh let small charges drain a family? The charges are designed by people, and we choose them. He sees it and shows a better way: {{kjv:Hebrews 13:5|be content with such things as ye have}}
WEIGHED BY THE WORD. The speaker is near His Ways: counting costs (Proverbs 27:23), naming trade-offs honestly, even where paid tools win (2 Corinthians 8:21), and favoring tools you can run yourself (1 Thessalonians 4:11). The sponsorship was disclosed, which is right; the gift still calls for care (Exodus 23:8).
JESUS. Jesus, the Lamb of Yahweh {{kjv:John 1:29}}, is the treasure that lasts.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE ISSUE. AI subscriptions bill every month, and the total climbs quietly. Free tools you run at home claim to replace them. How does a household weigh the true cost of both?
WHAT DOES KING JESUS SAY? Jesus asked who builds a tower without first sitting down {{kjv:Luke 14:28|and counteth the cost, whether he have sufficient to finish it}} He warned {{kjv:Luke 12:15|for a man’s life consisteth not in the abundance of the things which he possesseth}} And {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}}
WHAT WAS REPORTED. A speaker totals the monthly AI subscriptions, payments made each month to keep a tool, then swaps each for a free, open-source tool, one whose code anyone may read, use and change. Each runs on a local model, an AI that lives on your own computer. The trade-off is named every time: the local model is less capable and often slower, but nothing leaves your machine. Small models with a good prompt often did well. Some paid tools keep real advantages, like sound effects or stronger web search. A short high-quality video took 30 to 70 minutes; a website took about 25. Slower can still be fine for work that runs while you sleep.
THE SUMS. The speaker's first three tools, 100, 60 and 100 dollars, make 260 a month and 3,120 a year. All nine priced tools come to 377 a month, about 4,524 a year.
KNOW THE STATE OF THY FLOCKS. {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks, and look well to thy herds}} {{kjv:Proverbs 27:24|For riches are not for ever}} Yahweh told His people in Haggai's day that wages went {{kjv:Haggai 1:6|into a bag with holes}}
RENTING AND OWNING. {{kjv:Proverbs 22:7|the borrower is servant to the lender}} {{kjv:Romans 13:8|Owe no man any thing, but to love one another}} A rented tool can be repriced or withdrawn; a borrowed axe head lost in the river was a grief: {{kjv:2 Kings 6:5|Alas, master! for it was borrowed}}
THE TRUE COST OF FREE. Free asks for a strong computer, setup time, skill and patience; the speaker's machine was large and sent by the sponsor. {{kjv:Proverbs 24:27|Prepare thy work without, and make it fit for thyself in the field}} {{kjv:Ecclesiastes 10:10|but wisdom is profitable to direct}} {{kjv:Proverbs 14:23|In all labour there is profit}} Sometimes the subscription is the better deal.
IN YOUR OWN HANDS. {{kjv:1 Thessalonians 4:11|work with your own hands}} {{kjv:Proverbs 4:23|Keep thy heart with all diligence}} A local tool keeps your words in your keeping.
A GIFT AND A REVIEW. A computer maker sponsored the video. Yahweh told judges {{kjv:Exodus 23:8|the gift blindeth the wise}} A reviewer is not a judge, but a gift still tilts the eye. The disclosure was honest: {{kjv:2 Corinthians 8:21|Providing for honest things}}
EARLIER WEEKS. Weeks 143, 139, 138 and 37 cover counting the cost, whose machine holds your memory, who holds the tools, and paying a model to redecide.
WHY HE ALLOWS IT. Why does Yahweh allow small charges to drain a stretched family? The design is human and the choices are ours; He sees both and offers contentment (Hebrews 13:5).
WEIGHED BY THE WORD. The speaker is near His Ways in counting costs (Proverbs 27:23), naming trade-offs plainly, even where paid tools win (2 Corinthians 8:21), and preferring tools a person can run (1 Thessalonians 4:11). The sponsorship was disclosed, which is near; the gift keeps Exodus 23:8 in view.
JESUS. Jesus, the Lamb of Yahweh, {{kjv:John 1:29}} is the treasure no bill can take.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE ISSUE. Paid AI tools now bill a household every month, and the small charges add up without much notice. Free tools that run at home promise to take their place. How do we count the true cost of each and choose with wisdom?
WHAT DOES KING JESUS SAY? Jesus asked {{kjv:Luke 14:28}} He warned {{kjv:Luke 12:15|Take heed, and beware of covetousness}} And He said {{kjv:Luke 16:10|He that is faithful in that which is least is faithful also in much}}
WHAT THE VIDEO DESCRIBES. A speaker who gives no name adds up the monthly AI subscriptions, a subscription being a charge you pay every month to keep using something, the way some of us once paid for a newspaper or a telephone line. The list runs from a coding helper to image and video making, an always-on helper, voice typing, chat, research, automation, music, websites and motion graphics. Then the speaker tries, in place of each, a free open-source tool, open source meaning software whose written code anyone may read, use and change, run with a local model, a computer program for AI that works on your own machine rather than a company's. Each time the speaker gives the honest trade: the home tool is not as clever and often slower, but everything stays in your own house and private. A small model with clear instructions often did well. Some paid tools still do things the free ones cannot, and the speaker says so.
THE SUMS, TESTED. The speaker's opening three charges, 100, 60 and 100 dollars, make 260 a month, 3,120 a year. All nine priced services together come to 377 a month, roughly 4,524 a year.
KNOW THE STATE OF THY FLOCKS. Opening the bank statement and adding every charge is the old wisdom: {{kjv:Proverbs 27:23}} {{kjv:Proverbs 27:24}} In Haggai's day Yahweh told His people that their wages went {{kjv:Haggai 1:6|to put it into a bag with holes}}
RENTED AND OWNED. A tool rented by the month can be repriced, changed or taken back. {{kjv:Proverbs 22:7}} {{kjv:Romans 13:8}} The student who lost a borrowed axe head grieved: {{kjv:2 Kings 6:5|Alas, master! for it was borrowed}} {{kjv:1 Thessalonians 4:11}}
WHAT FREE STILL COSTS. A free tool asks for a stronger computer, more memory, time to set up, skill to run and patience while it works; the speaker's own computer was a large one, sent by the sponsor. {{kjv:Ecclesiastes 10:10}} {{kjv:Proverbs 21:5}} {{kjv:Proverbs 13:11|he that gathereth by labour shall increase}} Sometimes the paid tool is the wiser purchase.
KEEPING WHAT IS YOURS. A tool on your own machine keeps your letters, notes and voice in your own keeping. {{kjv:Proverbs 4:23|Keep thy heart with all diligence}} {{kjv:Proverbs 27:12|A prudent man foreseeth the evil, and hideth himself}}
A GIFT AND A RECOMMENDATION. The video was sponsored by the maker of the computer used. To Israel's judges Yahweh said {{kjv:Exodus 23:8}} A reviewer is not a judge, but a gift still colors the eye. The speaker disclosed it, as is right: {{kjv:2 Corinthians 8:21}}
EARLIER WEEKS. Weeks 143, 139, 138 and 37 taught counting the cost, whose machine holds your memory, who may hold the tools, and not paying to redecide what is settled.
WHY HE ALLOWS IT. Why does Yahweh allow small charges to drain a family already stretched? The charges are man's design and our own choices; He sees both, and shows the better way: {{kjv:Hebrews 13:5}} {{kjv:Ecclesiastes 4:6|Better is an handful with quietness}}
WEIGHED BY THE WORD. The speaker is near His Ways in counting costs from the statement (Proverbs 27:23), in naming every trade-off, even where the paid tool is better (2 Corinthians 8:21), and in preferring tools a person can run (1 Thessalonians 4:11). The sponsorship was disclosed, which is near; a gift of equipment can shape a recommendation, so Exodus 23:8 stays in view. The sellers are weighed only by what the speaker reports: a monthly charge for real work is lawful, and counting is our part.
THE CLOSE. {{kjv:Matthew 6:33}} Jesus, the Lamb of Yahweh, {{kjv:John 1:29}} is the treasure no bill can reach.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent a video that tallies monthly AI subscriptions and tries free tools that run at home in their place, through the app's lesson door.
THE WORD FIRST. {{kjv:Proverbs 27:23}} {{kjv:Proverbs 22:7}}
THE BRIGHT LINE. Tally what you pay each month; weigh a free tool's true cost, in computer, time and skill, as honestly as a subscription's; and keep the gift behind a recommendation in view.
PLACEMENT. Sovereign A.I., week 147, because a household counts what its tools cost and who holds them.
CLOSE. Jesus, the Lamb of Yahweh, the treasure no bill can take.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 147 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines by hand. Every monthly charge for a tool or app in your house, with its price. One you will keep, and why. One you will cancel, test a free tool for, or keep with open eyes.`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Proverbs 27:23}} {{kjv:Proverbs 22:7}} {{kjv:Romans 13:8}} {{kjv:Ecclesiastes 10:10}} {{kjv:1 Thessalonians 4:11}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on the bills in your house.
First, read Proverbs 27:23-24. Write down every monthly charge for a tool or app.
Second, read Proverbs 22:7 and Romans 13:8. Write down which of those you rent and which you own.
Third, read Ecclesiastes 10:10. Write down what a free tool would cost you in time, skill and computer.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the tally. Add the monthly total and the yearly total.
Two: the choice. Name one charge to keep, one to test against a free tool, and one to cancel.
Three: the gift. Name any recommendation you followed that came with a gift, and weigh it again.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Make the tally.
Run the one test.
Make the one change.
At the end of the week, answer three questions to the person who is asking. What did the tally show? What did the test cost you? What did you change?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `A video sent through the lesson door, answered from the Word. {{kjv:Proverbs 27:23|Be thou diligent to know the state of thy flocks}}`,
    `The servant of the lender. {{kjv:Proverbs 22:7|the borrower is servant to the lender}}`,
    `Owe nothing but love. {{kjv:Romans 13:8|Owe no man any thing, but to love one another}}`,
    `Wisdom directs the tool. {{kjv:Ecclesiastes 10:10|wisdom is profitable to direct}}`,
    `Work with your own hands. {{kjv:1 Thessalonians 4:11|work with your own hands}}`,
    `Count the cost. {{kjv:Luke 14:28|counteth the cost}}`,
    `A gift blinds. {{kjv:Exodus 23:8|the gift blindeth the wise}}`,
    `Faithful in the least. {{kjv:Luke 16:10|faithful in that which is least}}`,
    `Weeks 143, 139, 138 and 37 named, not re-taught.`,
    `Jesus confessed as the Lamb of Yahweh, the treasure no bill can take.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The farmer who rented every tool',
      body: `This is an openly made-up story. A young farmer rented a plow, a cart and a scythe from the town shop, paying a little every month for each. It never felt like much. One autumn he sat down at the kitchen table and added a whole year of slips, and found he had paid enough to buy all three tools twice over. His neighbor had bought a used plow and learned to sharpen and mend it himself. The plow was slower than the shop's new one, and the neighbor spent his winter evenings keeping it in order, but it was his. The young farmer did not stop renting everything; he kept the cart, which he used only at harvest, and bought the plow and scythe he used every week. Here is the point. Small charges hide their size, so add them up, then keep what is worth renting and own what you use every day, counting the work that owning costs. This week, add up one year of a monthly charge in your house. {{kjv:Proverbs 27:23}}`,
      verse: 'Proverbs 27:23',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The traveler who praised the inn',
      body: `This is an openly made-up story, told the way an elder in a market town of Morocco might tell it. A traveler who wrote letters about the roads was given a free room at a fine inn. In his next letter he praised the inn above every other, and many people went there. Some found it good; others found it too costly for what they needed and wished they had chosen the simple inn down the street. The next year the traveler wrote again, and this time he began his letter by telling his readers that the fine inn had given him his room free, and he described the simple inn just as fairly. His readers trusted him more than before. Here is the point. A gift can tilt what we praise, so when you have received one, say so, and weigh fairly what the giver's rival offers. This week, ask of one recommendation you followed whether a gift stood behind it. {{kjv:Exodus 23:8}}`,
      verse: 'Exodus 23:8',
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What does Proverbs 27:23 tell us to know?',
        options: ['The state of thy flocks', 'The latest app', 'Nothing'],
        answer: 0,
        explain: 'Know what you have and what you pay. {{kjv:Proverbs 27:23}}',
      },
      {
        q: 'What is the borrower, in Proverbs 22:7?',
        options: ['Servant to the lender', 'Master of the lender', 'Free'],
        answer: 0,
        explain: 'What you rent can rule you. {{kjv:Proverbs 22:7}}',
      },
      {
        q: 'What should we owe, according to Romans 13:8?',
        options: ['Nothing but to love one another', 'Whatever we like', 'Only small debts'],
        answer: 0,
        explain: 'Owe nothing but love. {{kjv:Romans 13:8}}',
      },
      {
        q: 'What is profitable to direct, in Ecclesiastes 10:10?',
        options: ['Wisdom', 'More strength', 'A blunt iron'],
        answer: 0,
        explain: 'Use your tools wisely. {{kjv:Ecclesiastes 10:10}}',
      },
      {
        q: 'What does 1 Thessalonians 4:11 tell us to work with?',
        options: ['Our own hands', 'Other people’s money', 'Nothing'],
        answer: 0,
        explain: 'Tools in your own hand. {{kjv:1 Thessalonians 4:11}}',
      },
      {
        q: 'What did Jesus ask the builder to do first, in Luke 14:28?',
        options: ['Sit down and count the cost', 'Start building fast', 'Borrow the money'],
        answer: 0,
        explain: 'Count both sides. {{kjv:Luke 14:28}}',
      },
      {
        q: 'What did the student cry about the lost axe head, in 2 Kings 6:5?',
        options: ['It was borrowed', 'It was old', 'It was cheap'],
        answer: 0,
        explain: 'A borrowed tool is another’s. {{kjv:2 Kings 6:5}}',
      },
      {
        q: 'What does a gift do, according to Exodus 23:8?',
        options: ['It blindeth the wise', 'It always helps', 'Nothing'],
        answer: 0,
        explain: 'Weigh a recommendation that came with a gift. {{kjv:Exodus 23:8}}',
      },
      {
        q: 'Three tools at 100, 60 and 100 dollars a month cost how much a year?',
        options: ['3,120 dollars', '260 dollars', '1,000 dollars'],
        answer: 0,
        explain: 'Small charges add up. {{kjv:Luke 16:10}}',
      },
      {
        q: 'What should we seek first, according to Matthew 6:33?',
        options: ['His kingdom and His righteousness', 'The newest tool', 'More money'],
        answer: 0,
        explain: 'Everything else follows. {{kjv:Matthew 6:33}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Proverbs 27:23-24 aloud before you say a word about apps. Then ask the room: what does your household pay for every month?
MINUTES 0 TO 10 - THE ISSUE AND WHAT KING JESUS SAYS. Luke 14:28; Luke 12:15; Luke 16:10. Name weeks 143, 139, 138 and 37.
MINUTES 10 TO 20 - WHAT WAS REPORTED. Keep every price and claim as the speaker's report; name no product, company or service. Define subscription, open source and local model.
MINUTES 20 TO 30 - THE SUMS AND THE FLOCK. Work 100 plus 60 plus 100 aloud. Proverbs 27:23-24; Haggai 1:6.
MINUTES 30 TO 40 - RENTED, OWNED, AND THE COST OF FREE. Proverbs 22:7; Romans 13:8; 2 Kings 6:5; Ecclesiastes 10:10.
MINUTES 40 TO 50 - A GIFT AND A RECOMMENDATION. Exodus 23:8, read as given to judges; 2 Corinthians 8:21.
MINUTES 50 TO 60 - WHY HE ALLOWS IT, WEIGHED, AND THE CLOSE. Hebrews 13:5; Matthew 6:33; John 1:29.`,
    talkingPoints: [
      `Know the state of your flock (Proverbs 27:23).`,
      `The borrower is servant to the lender (Proverbs 22:7).`,
      `Owe nothing but love (Romans 13:8).`,
      `Free still costs; let wisdom direct (Ecclesiastes 10:10).`,
      `A gift blinds the wise (Exodus 23:8).`,
      `Seek first the kingdom (Matthew 6:33).`,
    ],
    discussionPrompts: [
      `What monthly charges does your household pay without thinking?`,
      `Which tools would you rather own, and what would owning them cost in time and skill?`,
      `How should a gift to a reviewer change how much we trust the review?`,
      `What is one charge you could cancel this month?`,
    ],
  },
  prayer: `Yahweh, every good thing we have comes from Your hand. Teach us to know the state of our flocks, to owe no one anything but love, and to choose our tools with wisdom and not with haste. Keep our eyes clear when gifts would tilt them, and our hearts content with what You give. In Jesus’ Name, Amen.`,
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
    `// sov${WEEK} - ${TITLE} (DR-2555).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    '// App lesson row 6b83aca5-1f95-4a23-83f7-c5ed5cf710e7, a video tallying monthly AI subscriptions against free tools run at home; every price reported, no product, company or service named.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
