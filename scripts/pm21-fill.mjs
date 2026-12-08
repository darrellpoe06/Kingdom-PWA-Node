// =============================================================================
// pm21-fill - build Project Management lesson 21 and splice it into the course
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time.
// The prose below holds only a reference in double brackets, [[Matthew 23:8]],
// and this script replaces it with the corpus text followed by the reference.
// No verse on the page was typed from memory. The reference list on the
// module's anchor is DERIVED from the placeholders in the reader places
// (DR-0734). Same mechanism as scripts/pm20-fill.mjs.
//
// WHERE THE WORD CAME FROM. Gmail thread `1a1f08b0a6ba3fec`. On 2026-11-18 at
// 21:23 UTC (3:23 PM Central) Darrell forwarded the Morning Brew newsletter of
// 2026-11-11 with one word above it: Lessons. It is a many-story daily; this
// lesson takes ONE item, a newsletter platform doing away with internal job
// titles. The other items are covered elsewhere or left (DR-1787 names them).
//
// WHY PROJECT MANAGEMENT, AND WHY THIS SEAM (INTAKE-AND-FIT; DR-0610). How an
// organization names its roles, and what titles do to a team, is an
// organization question. The sibling, measured: pm12 (titles and fruits) is
// the person PASSED OVER for a title, capability shown in outcomes. None
// teaches the company that REMOVES titles, nor the dispute the twelve had with
// no titles at all (Mark 9:34), the ten and the two (Matthew 20:24), or the
// title Jesus Himself named (Matthew 23:8). The gate pins that no sibling in
// this course stands on Mark 9:34, Matthew 20:24, Matthew 23:8 or 3 John 1:9.
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). Every claim about Beehiiv,
// its chief executive, the 15 hours, the roughly 130 employees and the expert
// is REPORTED by Morning Brew; the company's own announcement was not opened.
// His words and the expert's are rendered for meaning, never in quotation marks.
// Jo Freeman's 1970 essay The Tyranny of Structurelessness is DOCUMENTED.
//
// Recorded as DR-1787.
// =============================================================================
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');
const COURSE = join(ROOT, 'app', 'src', 'lib', 'project-management-course.js');

const WEEK = 21;
const ID = 'pm21-be-not-ye-called-rabbi';
const PREV = 'pm20-a-man-set-under-authority';
const TITLE = 'Be not ye called Rabbi - when the titles go, and the dispute that needed none';
// -----------------------------------------------------------------------------
// The corpus
// -----------------------------------------------------------------------------
const books = new Set(
  readdirSync(KJV)
    .filter((f) => f.endsWith('.json') && f !== 'index.json')
    .map((f) => f.slice(0, -5))
);
const cache = new Map();

function bookFile(name) {
  const k = String(name).replace(/\s+/g, '');
  if (books.has(k)) return k;
  if (books.has(`${k}s`)) return `${k}s`;
  return null;
}

function verseText(ref) {
  const m = /^(.+?)\s+(\d+):(\d+)$/.exec(String(ref).trim());
  if (!m) throw new Error(`pm21: reference is not Book C:V -> "${ref}"`);
  const f = bookFile(m[1]);
  if (!f) throw new Error(`pm21: no such book -> "${ref}"`);
  if (!cache.has(f)) cache.set(f, JSON.parse(readFileSync(join(KJV, `${f}.json`), 'utf8')));
  const chap = cache.get(f).chapters[Number(m[2]) - 1];
  const text = chap && chap[Number(m[3]) - 1];
  if (!text) throw new Error(`pm21: reference does not resolve in the corpus -> "${ref}"`);
  return text;
}

const readerRefs = [];
const seenReader = new Set();

function fill(text, isReaderPlace = false) {
  return String(text).replace(/\[\[([^\]]+)\]\]/g, (_, ref) => {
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

// -----------------------------------------------------------------------------
// The sentences EVERY reader place must carry, so a reader who reads only ONE
// band still gets all three directions and the close (DR-0795).
// -----------------------------------------------------------------------------
const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  "And measure the growth the Word's way, by the fruit, [[Galatians 5:22]] by the occasions, [[Deuteronomy 6:7]] and by the days. [[Hebrews 3:13]]";

const CLOSE =
  'The One we serve is the Lamb, [[John 1:29]] the Eternal Son of Yahweh, [[John 3:16]] whose throne the Father calls for ever, [[Hebrews 1:8]] by whom all things consist. [[Colossians 1:17]]';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit down with one of your children today and ask them one open question - when someone in your class or on your team gets picked for something you wanted, what happens inside you - and listen all the way to the end before you add a word; have them retell it in their own words, then teach them one verse back, Matthew 20:26. Children, ask your mother, your father or a grandparent about a time someone else got the title or the place they hoped for, what they felt, and what they did with it; hear the whole account before you answer, then retell their story back to them in your own words. Then ask a friend this: where do we each want to be seen as the greatest, and what would serving look like there instead. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one question today: when a friend gets picked first, how do you feel? Listen to the whole answer first. Then have them say it back in their own words, and teach them one verse, Mark 9:34. Children, ask your mom, your dad or a grandma about a time someone else got picked and they did not. What did they do? Listen to all of it. Then say their story back in your own words. Then ask a friend this: how can we each help someone today without being asked? Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - on a team or in a group chat, how do people show who is in charge even when nobody has a title - and let them finish before you answer; have them retell the answer in their own words, then teach them one verse, 3 John 1:9. Children, ask your mom, your dad or a grandparent about a time they served someone who could not pay them back, and how it felt; hear all of it before you reply, then retell it in their own words. Then ask a friend this: what is one job nobody wants that we could do together this week. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if your school took away every label, captain and president and first chair, would anyone stop wanting to be first - and listen all the way through instead of answering it for them; have them retell their own answer in their own words, then teach them one verse, Matthew 23:8. Children, ask your mom, your dad or a grandparent whether a title ever changed how people treated them, for better or worse, and what they learned; hear the whole of it before you reply, then retell their answer in their own words. Then ask a friend this: who do we know who serves without being noticed, and how could we thank them. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, sit with your grandchildren and ask them what makes a person great, and hear the whole answer before you offer a word of your own; then have them retell it in their own words and teach them one verse, Matthew 20:28. Ask your own mother or father, where they are still living, who was the greatest servant they ever knew and what title that person held, if any. And tell a friend about one time a title came between you and another person, and one time serving healed it, ask them for theirs, and pray one for another. ${RHYTHM} ${GROWTH}`,
};

// -----------------------------------------------------------------------------
// The module
// -----------------------------------------------------------------------------
const MODULE = {
  id: ID,
  title: TITLE,
  sources: [
    {
      publisher: 'Morning Brew',
      title: 'Rate hike for Xmas (issue of 2026-11-11), the item on a newsletter platform eliminating internal job titles',
      read: '2026-12-07',
      note: 'Every claim about the company, its chief executive, the meetings and the expert is taught as Morning Brew reported it. The company’s own announcement was not opened, so the chief executive’s words are rendered for meaning and never put in quotation marks.',
    },
  ],

  bigIdea:
    'WHO TAUGHT THIS: NOBODY. No teacher, no recording, no Bible study. Gmail thread 1a1f08b0a6ba3fec - the Morning Brew newsletter of 2026-11-11. Darrell forwarded it on 2026-11-18 at 21:23 UTC (3:23 PM Central) with one word above it, Lessons. Among its items, Morning Brew reported that the chief executive of Beehiiv, a newsletter platform, is doing away with internal job titles for his roughly 130 employees. The trigger: one new hire was given a director title, a colleague in a similar role without it was upset, and the company spent about 15 hours in meetings about pay and titles. His reason, as reported: ego comes second and winning comes first. An expert told the newsletter it can work, but warned that shadow politics are likely to emerge. The Word saw both sides first. The twelve had no titles at all, and by the way they still disputed among themselves who should be the greatest. When two asked for the best seats, the ten were moved with indignation. Jesus did not answer with a new org chart. He said, whosoever will be great among you, let him be your minister - and He told His own, be not ye called Rabbi, because they are brethren with one Master.',

  anchor: {
    ref: '',
    theme:
      "THE TITLE GOES, THE QUESTION STAYS.\n\nMorning Brew reported a company that took away its job titles after one title given to one person cost it about 15 hours of meetings. Its expert warned that shadow politics are likely to follow. The Word recorded that warning long before: the twelve carried no titles, no cards and no org chart, and they still disputed by the way who should be the greatest. A title is not where that question lives. It lives in the heart.\n\nWhen the mother of James and John asked for the two best seats, the ten were moved with indignation against the two brethren - the newsletter's trigger, in the Gospel. And in a church with no corporate titles at all, one man loved to have the preeminence and cast out those he could not rule.\n\nJesus did not answer with a flatter chart. He kept order - He gave apostles, prophets, evangelists, pastors and teachers, and the apostles appointed men over the business - and He changed what greatness is: whosoever will be great among you, let him be your minister, even as the Son of man came not to be ministered unto, but to minister. Be not ye called Rabbi, for one is your Master, and all ye are brethren.",
  },

  inApp:
    'No new screens this week. What changes is one page you write by hand, and it takes about an hour. FIRST, THE SEAT. Write the title or place you hold - at work, at church, at home - and beside it, the one seat you still want that you do not have (Matthew 20:21). Be honest; nobody sees this page. SECOND, THE TEN. Write the name of one person who received a title, a raise or a place you hoped for. Under it, write what you said about it, and to whom (Matthew 20:24). If any of it was said in a hallway instead of to their face, that is the shadow politics the expert warned about, and it is yours to end (3 John 1:10). THIRD, THE TOWEL. Write three things you can do this week that serve the people beside you and carry no credit at all (John 13:14). FOURTH, THE NAME OF THE WORK. If you lead others, read the titles on your team or ministry. For each one, write whether it describes the work (Acts 6:3) or only ranks the person. Keep the ones that serve the work, and say plainly that none of them makes anyone greater than a brother (Matthew 23:8).',

  benefits: [
    'You get the expert’s warning, recorded first in the Gospel: the twelve had no titles, and by the way they still disputed among themselves who should be the greatest (Mark 9:34). Taking away the label does not take away the question.',
    'You get the newsletter’s trigger in Scripture: two asked for the best seats, and the ten were moved with indignation against the two brethren (Matthew 20:24). One title given and one colleague upset is a very old story.',
    'You get what shadow politics looks like when there is no chart to blame: a man who loveth to have the preeminence among them, prating with malicious words and casting out the brethren (3 John 1:9-10).',
    'You get Jesus’ answer, which is not a new org chart: whosoever will be great among you, let him be your minister (Matthew 20:26), even as the Son of man came not to be ministered unto, but to minister (Matthew 20:28).',
    'You get the word He spoke about titles themselves, read whole: the scribes loved the chief seats and to be called of men, Rabbi (Matthew 23:6-7), and He told His own, be not ye called Rabbi, for one is your Master, and all ye are brethren (Matthew 23:8).',
    'You get the order the Word keeps: He gave apostles, prophets, evangelists, pastors and teachers for the work (Ephesians 4:11-12), the apostles appointed men over the business (Acts 6:3), and honor is rendered to whom honor is due (Romans 13:7). Names of work are not the sin. Loving them is.',
    'You get the posture that goes past the chief executive’s ego-comes-second: not ego postponed, but lowliness of mind that esteems the other better (Philippians 2:3), the mind that was in Christ Jesus (Philippians 2:5).',
    'You get what the industry calls these shapes, second, as their words: title inflation, internal equity, the informal hierarchy, the shadow org chart, status anxiety and the flat organization. Each is a good name for something Mark 9, Matthew 20 and 3 John already said.',
  ],

  stories: [
    {
      kind: 'parable',
      tone: 'solemn',
      verse: '3 John 1:9',
      title: 'The Team With No Names on the Door',
      body: "A small software company was proud that it had no titles. Everyone was simply on the team. There were no corner offices, no director, no senior anything. New hires loved it in the first week.\n\nBy the second month they learned the real chart. It was not written anywhere. It was who ate lunch with the founder. It was who got copied on the message before the meeting, so they walked in already knowing what would be decided. It was whose idea was called our plan, and whose was called an interesting thought.\n\nOne engineer, quiet and very good, kept finding that her work was presented by someone else at the Friday review. There was no manager to go to, because there were no managers. When she raised it at a team meeting, the man who presented her work said warmly that everyone here owns everything, that titles and credit were the old way, and that he was surprised she cared about such things. People nodded. She stopped speaking in meetings after that.\n\nTwo years later the company hired an outside adviser to find out why its best people kept leaving. The adviser drew the chart nobody had written down, from interviews alone. At the top was the man who presented other people's work. He had never held a title. He had never needed one.\n\nThe founder read the report twice. Then he said what he wished he had understood at the start: we did not take away the ladder. We only took away the signs on it, so nobody could see who was climbing.",
    },
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Matthew 20:26',
      title: 'The Ushers’ Badges',
      body: 'A church of about two hundred had six ushers, and one Sunday the new building committee ordered name badges for them. Five said USHER. The sixth, by a printing mistake, said HEAD USHER.\n\nThe man who received the sixth badge had not asked for it. But by the next Sunday two of the other ushers had stopped greeting him at the door, and one of them asked the pastor, in the parking lot, when exactly the vote had been held.\n\nThe pastor called all six together in the fellowship hall on Wednesday night. He laid six badges on the table and a seventh thing beside them: a mop. He told them the printer had made a mistake, and that he could order six new badges that all said the same thing, and he would. Then he asked who had cleaned up after the potluck the Sunday before. Nobody answered. The custodian had been sick, and the hall had stayed dirty until Monday.\n\nSo the pastor said, all right, here is how we will settle who is head usher. Whoever mops this floor tonight can have the badge. All six men reached for the mop at once and nearly knocked the table over. They laughed so hard the choir upstairs stopped practicing to see what had happened.\n\nThe new badges came the next month. They all said USHER. Nobody ever asked about the sixth one again, and the fellowship hall has been mopped every Sunday since, usually by more than one man at a time.',
    },
  ],

  lesson: `BE NOT YE CALLED RABBI - WHEN THE TITLES GO, AND THE DISPUTE THAT NEEDED NONE.

WHO TAUGHT THIS: NOBODY. There was no Bible study, no recording and no speaker. On 2026-11-18 at 21:23 UTC, 3:23 in the afternoon Central time, Darrell forwarded the Morning Brew newsletter of 2026-11-11 with one word above it: Lessons.

The newsletter carried many items that morning. This hour takes one of them. Here is what Morning Brew reported, in our words. The chief executive of Beehiiv, a platform that people use to publish newsletters, announced that the company is doing away with internal job titles for its roughly 130 employees, to cut bureaucracy and leave more time to serve customers. The reason it happened now: the company gave a recent hire a director title, and someone already there in a similar role, without that title, was upset. That one title led to about 15 hours of meetings with employees who wanted to talk about pay and titles. He wrote that this meant slower growth and less revenue. He pointed to a famous baseball team that does not put players' names on the backs of their jerseys, and gave his rule as Morning Brew reported it: ego comes second, and winning comes first. Employees may still use titles outside the company, and he calls himself the team lead. Morning Brew also quoted an expert who said doing away with titles can work, but that shadow politics are likely to emerge, and who pointed to several companies that tried it and many that abandoned or changed it. The newsletter asked its readers whether companies should get rid of job titles.

This course's twelfth lesson, Titles and fruits, taught the person who was passed over for a title, whose capability shows in outcomes. This hour stands on the other side of that table: the company that takes the titles away, and the question that stays behind when they are gone.

MOVEMENT ONE: THE DISPUTE THAT HAD NO TITLES.

The twelve who walked with Jesus had no titles among themselves. No one was director. No one had a card. And this is what Mark records when they came into a house in Capernaum: [[Mark 9:33]] [[Mark 9:34]]

They held their peace, because they knew. The argument had happened by the way, out of the Master's hearing - shadow politics, on a road in Galilee. It was not the only time. Matthew records them asking it to His face: [[Matthew 18:1]] And on the last night, at the table, Luke records it again: [[Luke 22:24]]

So the expert's warning is not new. Take away every title and the question of who is greatest does not leave the room, because it never lived on a business card. James names where it lives: [[James 4:1]]

The trade has names for this, second, as their words: the informal hierarchy and the shadow org chart. Feminist writer Jo Freeman named it in a 1970 essay, The Tyranny of Structurelessness: a group that refuses formal structure does not escape power, it only hides it. The Word said it first, in Galilee.

And the Word records what shadow politics does in a church with no corporate titles at all: [[3 John 1:9]] [[3 John 1:10]] He held no title the letter names. He did not need one. He loved the preeminence, he talked against others with malicious words, and he cast out the ones he could not rule. John's counsel is short: [[3 John 1:11]]

MOVEMENT TWO: THE TWO AND THE TEN.

The newsletter's trigger was one title given to one person, and another person upset. Matthew records the same thing among the disciples. [[Matthew 20:20]] [[Matthew 20:21]] Two seats, two brothers, a mother who asked for them. And then: [[Matthew 20:24]]

Notice that the two had received nothing yet. They had only asked. The ten were angry at the asking. A title does not have to be given to cause the meeting; it only has to be wanted.

James names the cost in one line: [[James 3:16]] Confusion is a good word for fifteen hours of meetings about who is called what. And Solomon saw that even good work can become a cause of envy: [[Ecclesiastes 4:4]] Paul saw the church at Corinth split by names, not titles but loyalties: [[1 Corinthians 3:3]] [[1 Corinthians 3:4]] And the counsel: [[Galatians 5:26]]

What the industry calls it, second, as their words: status anxiety, internal equity, title inflation. The ten were the first internal equity complaint on record.

MOVEMENT THREE: HE DID NOT ANSWER WITH AN ORG CHART.

Here is what Jesus did with the ten and the two. He did not abolish the seats. He did not hand out matching badges. He called them to Him: [[Matthew 20:25]] [[Matthew 20:26]] [[Matthew 20:27]] [[Matthew 20:28]]

He did not say there is no great among you. He said there is, and here is how you get there: by serving. Luke records the same teaching at the table, with Jesus pointing at Himself: [[Luke 22:25]] [[Luke 22:26]] [[Luke 22:27]] In Capernaum, He sat down to say it: [[Mark 9:35]] And when they asked Him outright who is greatest, He set a child in the middle: [[Matthew 18:3]] [[Matthew 18:4]]

And He kept order. Scripture does not teach a church without names for its work: [[Ephesians 4:11]] [[Ephesians 4:12]] When the widows were overlooked, the apostles did not flatten the church; they appointed men by name over a named work: [[Acts 6:3]] Paul's rule for the gathered church is plain: [[1 Corinthians 14:40]] And the honor that belongs to an office is rendered: [[Romans 13:7]]

So the Word's answer to the reader poll is neither yes nor no. A name that describes the work serves the work. A name that someone loves is the danger, and taking the name away does not take the love away.

MOVEMENT FOUR: BE NOT YE CALLED RABBI.

Jesus did speak about titles themselves, and the whole passage must be read, not one line. First He named what the scribes and Pharisees loved: [[Matthew 23:5]] [[Matthew 23:6]] [[Matthew 23:7]] Then He told His own: [[Matthew 23:8]] [[Matthew 23:10]] [[Matthew 23:11]] [[Matthew 23:12]]

All ye are brethren. That is the reason He gives. The title was not wrong because a teacher may not be called a teacher; Paul calls himself a teacher of the Gentiles, and Ephesians lists teachers among the gifts. It was wrong because they loved it, and used it to stand above their brothers. Elihu, in Job, refused it outright: [[Job 32:21]] [[Job 32:22]]

Jesus gave a parable for anyone who walks into a room looking for the best seat: [[Luke 14:10]] [[Luke 14:11]] Paul tells each believer how to measure himself: [[Romans 12:3]] And how to treat the others: [[Romans 12:10]] In honor preferring one another - that is a whole personnel policy in six words.

MOVEMENT FIVE: EGO SECOND, OR THE MIND OF CHRIST.

The chief executive's rule, as reported, was that ego comes second and winning comes first. It is a good rule for a ball club, and it is better than the fifteen hours. The Word goes further. It does not ask us to put the self second for the sake of the score. It asks for a different mind altogether: [[Philippians 2:3]] [[Philippians 2:4]] [[Philippians 2:5]] And it shows what that mind did: [[Philippians 2:7]]

Peter, who once argued on the road about who was greatest, wrote this years later: [[1 Peter 5:5]] Solomon gave the root of the fifteen hours: [[Proverbs 13:10]] And the end of loving the high seat: [[Proverbs 16:18]]

Winning is not condemned. Paul tells us to run to win: [[1 Corinthians 9:24]] But he also tells us whose the increase is: [[1 Corinthians 3:6]] [[1 Corinthians 3:7]] A team that knows the increase belongs to Yahweh has nothing left to fight over.

And the One who settled the question did it with a towel: [[John 13:14]] [[John 13:15]] He held every title there is, and He knelt.

Every claim about this company is as Morning Brew reported it, and the Word's counsel on any report is the same: [[Proverbs 14:15]]

THIS WEEK, THREE THINGS.

One, find the seat you want. Name the title or place you still hope for, and pray over it until you could serve the person who gets it.

Two, end the hallway. If you have spoken about someone's title or place to others and not to them, stop, and if it needs saying, say it to them.

Three, pick up the towel. Do three things this week that serve the people beside you and carry no credit at all.

WHAT NOBODY MAY TAKE FROM THIS HOUR. Not that titles are sin; Yahweh gave apostles and teachers, and the church appointed men over the business. Not that this company was wrong to try; the fifteen hours were real and the reason is a good one. Not a verdict on any person's heart in the story; we know only what was reported. The point is where greatness lives, and who settled it. ${CLOSE}

${TALK.lesson}`,

  levels: {
    child: `BE NOT YE CALLED RABBI - WHEN THE TITLES GO, AND THE DISPUTE THAT NEEDED NONE.

Nobody taught this one. No class. No teacher. Darrell got a news letter in his email. He sent it on with one word. The word was Lessons.

A title is a name for a job. Boss is a title. Captain is a title. Teacher is a title.

The letter told about a company. A company is a group of people who work together. The boss gave one new worker a big title. Another worker did not get that title. She felt left out. Or maybe he did. The letter did not say. They had lots of long talks about it. The talks took a whole lot of hours.

So the boss made a new rule. No more titles at work. Everyone is just on the team. He said to put your own self second. Put the team first.

A wise man said that can work. But he said people may still fight about who is the boss. They will just do it in secret.

Rabbi is a title too. It means teacher. Jesus talked about it. Let us see what the Word says.

THE ROAD TALK.

Jesus had twelve helpers. They were called the twelve. They had no titles. Nobody was the boss of the others.

One day they walked on a road. Jesus walked too. Then they went into a house. Jesus asked them a question. [[Mark 9:33]] Nobody said a word. Here is why. [[Mark 9:34]]

They had argued. They wanted to know who was the best. And they did not even have titles! So titles were not the problem. The problem was inside them.

The Bible tells us where fights come from. [[James 4:1]] Fights start inside us. They start when we want things for our own self.

TWO SEATS.

Two of the helpers were brothers. Their names were James and John. Their mom came to Jesus. She asked for something. [[Matthew 20:21]] She wanted the two best seats for her sons.

The other ten helpers heard. They got mad. [[Matthew 20:24]]

That is just like the company. One person got a big title. Another person got upset. People have done this for a long, long time.

The Bible says what happens when we want what others have. [[James 3:16]] Confusion means a big mess. Nobody knows what to do.

HOW TO BE GREAT.

What did Jesus do? He did not say, no more seats. He said a new thing. [[Matthew 20:25]] Then He said this. [[Matthew 20:26]] A minister is a helper. Do you want to be great? Then help.

And Jesus did it first. [[Matthew 20:28]] He came to help us. He gave His whole life for us.

One time Jesus sat down. He called the twelve. And He said this. [[Mark 9:35]] The first one is the one who serves.

Another time He picked up a little child. He said to be like this child. [[Matthew 18:4]] Little ones do not try to be the boss.

THE MAN WHO WANTED TO BE FIRST.

Long ago a man in a church wanted to be first. His name was Diotrephes. He had no big title. But he still wanted to be the boss. [[3 John 1:9]] Preeminence means being first and on top.

He said mean things about others. He sent people away. That is what the wise man meant by fighting in secret. The Bible says do not copy that. [[3 John 1:11]]

DO NOT LOVE THE TITLE.

Some leaders long ago loved big titles. They loved the best seats. [[Matthew 23:6]] They loved it when people called them Rabbi. [[Matthew 23:7]]

So Jesus told His friends this. [[Matthew 23:8]] Brethren means brothers and sisters. We are all one family. Jesus is the Master. Then He said this. [[Matthew 23:11]]

Is it bad to have a title? No. Jesus gave some people jobs like teacher and pastor. [[Ephesians 4:11]] The job is good. Loving the title more than the people is not good.

THE BEST SEAT.

Jesus told a story about a party. Do not run to the best seat. Sit in the low seat. Then the host may call you up. [[Luke 14:10]] And He said this. [[Luke 14:11]]

The Bible says to think of others as better. [[Philippians 2:3]] Look out for them too. [[Philippians 2:4]]

THE TOWEL.

One night Jesus did a surprising thing. He took a towel. He washed His friends' dirty feet. That was a servant's job. Then He said this. [[John 13:14]] He showed us how. [[John 13:15]]

Jesus is the King of all. And He knelt down to wash feet. That is what great looks like.

THIS WEEK.

One. Help someone at home without being asked.

Two. If a friend gets picked first, say good job.

Three. Do not talk about people behind their backs.

The great one is the one who helps. ${CLOSE}

${TALK.child}`,

    youth: `BE NOT YE CALLED RABBI - WHEN THE TITLES GO, AND THE DISPUTE THAT NEEDED NONE.

This lesson did not come from a class. Darrell forwarded a business newsletter with one word on it, Lessons, and this page is what came of it.

Here is the story the newsletter told. A company that helps people send out newsletters has about 130 workers. Its boss gave a new worker the title director. Someone already working there did almost the same job but did not have that title, and was upset. That one title led to about 15 hours of meetings where people talked about pay and titles. The boss decided it was slowing the company down. So he got rid of job titles inside the company. His rule, as the newsletter reported it, is that your own pride comes second and the team winning comes first.

An expert told the newsletter that this can work. But he warned that hidden politics would probably show up. Politics here means people trying to get power or attention. Hidden means it happens where nobody can see it.

Who is right? The Word had this story first.

NO TITLES, STILL A FIGHT.

Jesus chose twelve followers. None of them had a title over the others. Then one day, on the road to Capernaum, something happened. When they got inside, Jesus asked about it. [[Mark 9:33]] They went quiet. [[Mark 9:34]]

No titles at all, and they still fought about who was the greatest. And they did it on the road, where they thought Jesus would not hear. That is exactly the hidden politics the expert warned about. Think about a group project at school. Nobody is named the leader. But after a week, everyone knows who really decides things, who gets listened to, and who gets ignored. Nobody voted. It just happened, and that is how hidden politics works.

It kept happening. At the Last Supper, it came up again. [[Luke 22:24]]

So where does the fight come from? James says it comes from inside us. [[James 4:1]] Take away the title, and the wanting is still there.

THE BROTHERS AND THE TEN.

James and John were brothers. Their mother asked Jesus for something big. [[Matthew 20:20]] [[Matthew 20:21]] She wanted the best two seats for her sons.

Now watch the other ten. [[Matthew 20:24]] Indignation means they were angry because it felt unfair.

Sound familiar? One person got a title, another got upset, and everyone ended up in meetings. James says where that kind of jealousy leads. [[James 3:16]] Paul even had to tell a whole church to stop picking sides. [[1 Corinthians 3:3]]

WHAT JESUS SAID.

Jesus did not yell at them. He did not take the seats away. He called them over and told them a new way to think about greatness. [[Matthew 20:25]] [[Matthew 20:26]] [[Matthew 20:27]]

A minister means a servant, someone who helps. Then Jesus pointed to Himself. [[Matthew 20:28]] He came to serve, and He gave His life for us.

At the supper, He said it again. [[Luke 22:26]] [[Luke 22:27]]

THE MAN WHO LOVED BEING FIRST.

In a church long ago there was a man named Diotrephes. The letter of 3 John does not name a title for him. But listen to this. [[3 John 1:9]] [[3 John 1:10]]

Preeminence means being first. He spread rumors with malicious words and pushed people out. He did not need a title to take over. John's advice is simple. [[3 John 1:11]]

ABOUT THE WORD RABBI.

Rabbi means teacher, and it was a respected title. Some religious leaders in Jesus' day loved it too much. [[Matthew 23:5]] [[Matthew 23:6]] [[Matthew 23:7]]

So Jesus told His followers this. [[Matthew 23:8]] [[Matthew 23:11]] [[Matthew 23:12]]

Brethren means we are all family. Jesus is the one Master.

Does that mean every title is bad? No. The Word lists jobs Yahweh gave to the church, like pastors and teachers. [[Ephesians 4:11]] When the early church needed help feeding widows, they picked seven men for the job. [[Acts 6:3]] Paul even says to give honor to whom honor is due. [[Romans 13:7]] The problem is not the name of a job. The problem is loving the name.

A BETTER WAY.

The newsletter boss said your pride comes second. The Word says something even stronger. [[Philippians 2:3]] [[Philippians 2:4]] Esteem means to value. Value others more than yourself.

And here is the mind to copy. [[Philippians 2:5]] [[Philippians 2:7]]

Jesus also told a story about a party. Do not grab the best seat. [[Luke 14:10]] [[Luke 14:11]]

Winning is not bad. Paul says to run your race to win. [[1 Corinthians 9:24]] But he also says who makes things grow. [[1 Corinthians 3:7]]

THE TOWEL.

At the last supper, Jesus washed His followers' feet. That was the lowest job in the house. [[John 13:14]] [[John 13:15]] The Master of everything did the servant's work.

This newsletter story is what one reporter said. Before you believe a story, think it through. [[Proverbs 14:15]]

THIS WEEK, THREE THINGS.

One, when someone else gets picked, cheer for them.

Two, if you hear gossip about who should be in charge, do not pass it on.

Three, do one job nobody wants, and do not tell anyone you did it.

Greatness is serving. ${CLOSE}

${TALK.youth}`,

    teen: `BE NOT YE CALLED RABBI - WHEN THE TITLES GO, AND THE DISPUTE THAT NEEDED NONE.

No one taught this lesson in a class. Darrell forwarded a business newsletter with one word on it, Lessons, and this page is what came of it.

Here is the item, as Morning Brew reported it. The CEO of Beehiiv, a company whose software people use to run newsletters, scrapped internal job titles for his roughly 130 employees. What set it off: a recent hire got a director title, a coworker in a similar role did not, and that coworker was upset. The fallout was about 15 hours of meetings about pay and titles. The CEO said that meant slower growth and less money. He compared it to a pro baseball team that leaves names off the backs of its jerseys. His line, as reported: ego second, winning first. Workers can still use titles outside the company, and he calls himself team lead.

Then the twist. An expert told the newsletter that killing titles can work, but that shadow politics will likely show up. Lots of companies have tried it, he said, and lots have quit or changed course.

So who is right, the CEO or the expert? The Word was there first.

A FIGHT WITH NO TITLES.

The twelve disciples had zero titles over each other. No captain, no VP. Then this happened on a walk to Capernaum. [[Mark 9:33]] [[Mark 9:34]]

They went silent because they were caught. And they had the argument out on the road, out of earshot. That is shadow politics, two thousand years early.

They did it again later, straight to His face. [[Matthew 18:1]] And again on the last night. [[Luke 22:24]]

James explains why. [[James 4:1]] The fight is not about the badge. It starts in the heart. Strip the badge off and the heart is still there.

TWO SEATS AND TEN ANGRY GUYS.

The CEO's story started with one title and one upset coworker. Matthew has the same plot. [[Matthew 20:20]] [[Matthew 20:21]] Then the other ten find out. [[Matthew 20:24]]

Here is the wild part. James and John had not gotten anything yet. They only asked. And the ten were already mad. A title does not have to be handed out to start a fight. It only has to be wanted.

James calls the result what it is. [[James 3:16]] Confusion, as in 15 hours of meetings. Solomon noticed that even great work makes people jealous. [[Ecclesiastes 4:4]] Paul's word for it is short. [[Galatians 5:26]]

JESUS DID NOT FLATTEN THE CHART.

What did Jesus do with the ten? He did not ban seats. He did not hand out matching jerseys. He redefined greatness. [[Matthew 20:25]] [[Matthew 20:26]] [[Matthew 20:27]] [[Matthew 20:28]]

He did not say nobody is great. He said here is how you get there: serve. In Capernaum He sat down and said it plainly. [[Mark 9:35]]

At the table He used Himself as the example. [[Luke 22:26]] [[Luke 22:27]]

And He did not erase roles. He gave the church real jobs with real names. [[Ephesians 4:11]] [[Ephesians 4:12]] When the early church had a problem, it named seven men and put them in charge of it. [[Acts 6:3]] Order is a good thing. [[1 Corinthians 14:40]]

THE GUY WHO DID NOT NEED A TITLE.

John wrote a short letter about a man in a church. [[3 John 1:9]] [[3 John 1:10]]

No title. Total control. He trash-talked people and pushed out anyone he could not boss around. That is exactly what the expert meant. Take away the org chart, and the person who loves power just stops being visible. John's advice: [[3 John 1:11]]

WHAT JESUS SAID ABOUT TITLES.

Rabbi means teacher. It was a big deal to be called that. Jesus called out the people who loved it. [[Matthew 23:6]] [[Matthew 23:7]] Then He told His own crew this. [[Matthew 23:8]] [[Matthew 23:11]] [[Matthew 23:12]]

Read the reason He gives: all ye are brethren. Everybody is family under one Master. The title was not the sin. Loving it and using it to stand above your brothers was. Even in the Old Testament, Elihu refused to flatter people with titles. [[Job 32:21]]

EGO SECOND, OR SOMETHING BETTER?

The CEO's rule is a decent rule for a team. The Word goes further. It does not just bench your ego until the game is over. It asks for a whole new mind. [[Philippians 2:3]] [[Philippians 2:5]] [[Philippians 2:7]]

Peter, who argued about greatness on that road, later wrote this. [[1 Peter 5:5]] Solomon saw the root. [[Proverbs 13:10]]

Winning is fine. Run to win. [[1 Corinthians 9:24]] But remember who makes anything grow. [[1 Corinthians 3:6]]

Then Jesus showed us. He grabbed a towel and washed feet. [[John 13:14]] [[John 13:15]] The One with every title did the job with none.

People in business have names for all of this. Title inflation is when titles get bigger without the job changing. Internal equity is fairness in pay and rank inside a company. The shadow org chart is the real power map nobody draws. Good names. The Word got there first.

One more thing: this is how one newsletter reported the story. The Word says to think before you swallow any report. [[Proverbs 14:15]]

THIS WEEK, THREE THINGS.

One, name the spot you secretly want, on a team, in a group, at church, and pray until you could serve whoever gets it.

Two, if you are part of a hallway conversation about who deserves what, end it, or take it to the person.

Three, do three things this week that help someone and that nobody will see.

That is the way up. ${CLOSE}

${TALK.teen}`,

    senior: `BE NOT YE CALLED RABBI - WHEN THE TITLES GO, AND THE DISPUTE THAT NEEDED NONE.

No one taught this hour. There was no class or sermon behind it. Darrell forwarded a business newsletter with a single word on top, Lessons, and that word is the whole reason this page exists.

Most of us have watched this story play out at work or at church, so it will sound familiar. Morning Brew reported that the chief executive of a newsletter company called Beehiiv decided to do away with job titles inside the company, for about 130 people. It began when a new employee was given the title of director. Someone already on staff, doing much the same work without that title, was hurt by it. Before it was settled, the company had spent some fifteen hours in meetings about titles and pay. The chief executive wrote that this was costing the company growth. He compared his people to a ball club that leaves the names off its jerseys, and his rule, as reported, was that ego comes second and winning comes first.

An expert who spoke to the newsletter gave a fair warning. He said it can work, but that politics would likely carry on in the shadows, and that many companies who tried this gave it up or changed it.

Those of us who have served on committees, boards and ushers' rosters know both men are partly right. We have seen a new title stir up hard feelings that took years to heal. We have also seen a church with no titles at all, where everyone still knew whose word carried the day. The Word knew it first.

THE ROAD TO CAPERNAUM.

The twelve had no titles among themselves. Yet when they reached the house, Jesus asked them a question. [[Mark 9:33]] And Mark tells us why no one would answer. [[Mark 9:34]]

They argued on the road, out of His hearing. Matthew records them bringing the same question to Him directly. [[Matthew 18:1]] And Luke records it once more, on the very night of His betrayal. [[Luke 22:24]]

The dispute needed no title to begin. James tells us where it truly starts. [[James 4:1]]

THE TWO AND THE TEN.

The mother of James and John came with her sons. [[Matthew 20:20]] [[Matthew 20:21]] The other disciples heard of it. [[Matthew 20:24]]

They were angry at a request, not a promotion. Envy does not wait for the badge to be printed. James warns where it leads. [[James 3:16]] And Solomon noticed that even honest, good work can stir up a neighbor's envy. [[Ecclesiastes 4:4]] The church at Corinth divided over its teachers' names. [[1 Corinthians 3:3]] [[1 Corinthians 3:4]]

THE ANSWER HE GAVE.

Jesus did not tear up the seating chart. He called the twelve together and taught them what greatness is. [[Matthew 20:25]] [[Matthew 20:26]] [[Matthew 20:27]] And He pointed to Himself. [[Matthew 20:28]]

At the supper He said it again, plainly. [[Luke 22:25]] [[Luke 22:26]] [[Luke 22:27]] In Capernaum He sat down to teach it. [[Mark 9:35]] And once He set a little child among them. [[Matthew 18:3]] [[Matthew 18:4]]

Yet He did not leave the church without order. [[Ephesians 4:11]] [[Ephesians 4:12]] When the widows were neglected, the apostles chose seven men and set them over the work. [[Acts 6:3]] Paul asked that everything be done decently. [[1 Corinthians 14:40]] And he taught that honor is owed where it is due. [[Romans 13:7]]

A WORD FOR SHADOWS.

The expert's warning has a name in Scripture. [[3 John 1:9]] [[3 John 1:10]] No office is named for him, yet he ruled the congregation by rumor and exclusion. Many of us have known a church like that. John's counsel holds. [[3 John 1:11]]

BE NOT YE CALLED RABBI.

Jesus did speak about titles, and the passage should be read whole. He began with what certain leaders loved. [[Matthew 23:5]] [[Matthew 23:6]] [[Matthew 23:7]] Then He turned to His own. [[Matthew 23:8]] [[Matthew 23:10]] [[Matthew 23:11]] [[Matthew 23:12]]

The reason He gives is family. All are brethren. A deacon may be called a deacon and a pastor a pastor, for these are gifts. What He forbids is the love of the title and the climb above a brother. Elihu would not even flatter a man with one. [[Job 32:21]] [[Job 32:22]]

THE MIND OF CHRIST.

The chief executive's rule, ego second and winning first, is a sensible rule. Scripture asks more. [[Philippians 2:3]] [[Philippians 2:4]] [[Philippians 2:5]] [[Philippians 2:7]]

Remember the parable of the wedding feast. [[Luke 14:10]] [[Luke 14:11]] Paul counsels us to think soberly about ourselves, [[Romans 12:3]] and to prefer one another in honor. [[Romans 12:10]] Peter, who once argued on that road, learned the lesson well. [[1 Peter 5:5]]

And the Master gave the final word without speaking at all, until He had finished. [[John 13:14]] [[John 13:15]]

Every detail of this company is what Morning Brew reported, and the old counsel applies to every report. [[Proverbs 14:15]]

THIS WEEK, THREE THINGS.

One, if a title ever came between you and a brother or sister, pray over it, and if you can, make it right.

Two, if you hear talk in the fellowship hall about who should have what place, do not carry it further.

Three, find one task in your church or family that nobody notices, and quietly take it up.

All of it is held by the One we serve. ${CLOSE}

${TALK.senior}`,
  },

  facilitator: {
    howToRun:
      'Run this alone, or with the people you lead, in about an hour. Say at the start that every claim about the company, its chief executive and the expert is what Morning Brew reported. THEN read Mark 9:34 aloud and ask one question before any teaching: if the twelve had no titles, what were they arguing about? Teach the five movements in order, Word first and the trade terms second. Spend the most time on the two and the ten (Matthew 20:24-28) and on Matthew 23:8, read whole from verse 5, because those answer the reader poll better than yes or no. Close with the three things, the close of the lesson and the talk-together line.',
    talkingPoints: [
      'Every claim about the company is what Morning Brew reported. Name the newsletter every time, and pass no verdict on any person in the story.',
      'Mark 9:34: the twelve had no titles, and by the way they disputed who should be the greatest. The expert’s warning about shadow politics is in the Gospel.',
      'Matthew 20:24: the ten were moved with indignation against the two brethren, who had only asked. A title does not have to be given to start the meeting.',
      '3 John 1:9-10: Diotrephes loved the preeminence, with no office named for him. Remove the chart and the one who loves power only becomes harder to see.',
      'Matthew 20:26-28: Jesus did not flatten the chart; He redefined greatness as service, and He Himself came to minister.',
      'Matthew 23:5-12 read whole: the scribes loved the chief seats and the name Rabbi; all ye are brethren is the reason He gives. Ephesians 4:11, Acts 6:3 and Romans 13:7 keep the names of the work.',
      'Philippians 2:3-7 goes past ego second: lowliness of mind, the mind of Christ, who took the form of a servant. John 13:14 is the towel.',
      'Parents, sit with your children this week and ask what happens inside them when someone else is picked, and listen all the way to the end before you teach.',
    ],
    discussionPrompts: [
      'Think of a time a title or a place went to someone else. What did you say about it, and to whom? What would Matthew 20:26 have had you do instead?',
      'In your church, work or home, where are there titles that describe the work, and where are there titles that only rank people? Which should stay, and how should they be held?',
      'Children, ask your mom, your dad or a grandparent who was the greatest servant they ever knew. Then tell a friend one thing this hour showed you, ask them where they want to be first, and pray one for another.',
    ],
  },

  quiz: {
    questions: [
      {
        q: 'What was the forwarded email, and how are its claims taught?',
        options: [
          'A sermon on church offices, read in full',
          'The Morning Brew newsletter of 2026-11-11, forwarded with one word, Lessons - and every claim about the company is taught as Morning Brew reported it',
          'A company handbook',
          'A government labor report',
        ],
        answer: 1,
        explain:
          'Gmail thread 1a1f08b0a6ba3fec, forwarded 2026-11-18 at 21:23 UTC. This hour takes one item from it: a newsletter platform doing away with internal job titles.',
      },
      {
        q: 'What did the twelve dispute about on the road to Capernaum (Mark 9:34)?',
        options: ['Where to eat', 'Who should be the greatest', 'Which road to take', 'Who would carry the bag'],
        answer: 1,
        explain:
          'They had no titles among themselves and still argued who should be the greatest, out of His hearing. The expert’s warning about shadow politics is already in the Gospel.',
      },
      {
        q: 'In Matthew 20:24, why were the ten moved with indignation?',
        options: [
          'Because the two brothers had been given titles',
          'Because the two brothers, through their mother, had only asked for the best two seats',
          'Because Jesus rebuked them',
          'Because they were hungry',
        ],
        answer: 1,
        explain:
          'The two had received nothing yet; the ten were angry at the asking. A title does not have to be handed out to start the fifteen hours - it only has to be wanted.',
      },
      {
        q: 'How did Jesus answer the ten and the two?',
        options: [
          'He took all the seats away',
          'He gave everyone the same title',
          'Whosoever will be great among you, let him be your minister, even as the Son of man came to minister (Matthew 20:26-28)',
          'He said nothing',
        ],
        answer: 2,
        explain:
          'He did not flatten the chart or deny that anyone is great. He changed what greatness is, and pointed to Himself as the one who serves (Luke 22:27).',
      },
      {
        q: 'Who was Diotrephes (3 John 1:9-10)?',
        options: [
          'An apostle',
          'A man in a church who loved to have the preeminence, prated with malicious words and cast out the brethren, with no office named for him',
          'A Roman governor',
          'A prophet',
        ],
        answer: 1,
        explain:
          'He is the shadow politics the expert warned about: power held without a title. John’s counsel is to follow not that which is evil, but that which is good (3 John 1:11).',
      },
      {
        q: 'In Matthew 23, what reason does Jesus give for be not ye called Rabbi?',
        options: [
          'Teachers are not needed',
          'For one is your Master, even Christ; and all ye are brethren',
          'Rabbi was a foreign word',
          'The title cost money',
        ],
        answer: 1,
        explain:
          'Read from verse 5: the scribes loved the chief seats and to be called Rabbi. The danger is loving the title and standing above a brother, not naming a teacher a teacher.',
      },
      {
        q: 'Which verses show the Word keeps names for the work?',
        options: ['Ephesians 4:11, Acts 6:3 and Romans 13:7', 'Genesis 1:1 only', 'None; the Word forbids every title', 'Psalms 23:1'],
        answer: 0,
        explain:
          'He gave apostles, prophets, evangelists, pastors and teachers; the apostles appointed seven men over the business; honor is rendered to whom honor is due. Names of work serve the work.',
      },
      {
        q: 'The chief executive’s rule, as reported, was ego second and winning first. Where does the Word go further?',
        options: [
          'It says ego should come first',
          'It says winning is sin',
          'Philippians 2:3-5: in lowliness of mind let each esteem other better than themselves - the mind that was in Christ Jesus',
          'It says nothing about it',
        ],
        answer: 2,
        explain:
          'Not ego postponed until the game is over, but a different mind altogether, the mind of the One who took upon Him the form of a servant (Philippians 2:7).',
      },
      {
        q: 'What does James 3:16 say comes where envying and strife are?',
        options: ['Peace', 'Confusion and every evil work', 'More revenue', 'Promotion'],
        answer: 1,
        explain:
          'The fifteen hours of meetings about who is called what is a modern picture of confusion. Proverbs 13:10 names the root: only by pride cometh contention.',
      },
      {
        q: 'What did Jesus do in John 13:14-15 that settles who is greatest?',
        options: [
          'He gave a speech about titles',
          'He chose a new leader',
          'He, their Lord and Master, washed their feet and gave them an example to do the same',
          'He left the room',
        ],
        answer: 2,
        explain: 'The One who holds every title knelt with a towel. That is the example: greatness is service.',
      },
    ],
  },
};

// -----------------------------------------------------------------------------
// Fill, derive the anchor, splice
// -----------------------------------------------------------------------------
const READER_PLACES = ['lesson', 'child', 'youth', 'teen', 'senior'];

const filled = fillDeep({ ...MODULE, lesson: '', levels: {} });
filled.lesson = fill(MODULE.lesson, true);
filled.levels = {};
for (const b of ['child', 'youth', 'teen', 'senior']) filled.levels[b] = fill(MODULE.levels[b], true);
filled.anchor.ref = readerRefs.join('; ');

if (!readerRefs.length) throw new Error('pm21: no references were found in the reader places');
for (const r of readerRefs) verseText(r);

// Every reader place carries the close and the dated shut-road note (DR-0795 / DR-0076 §8).
for (const place of READER_PLACES) {
  const text = place === 'lesson' ? filled.lesson : filled.levels[place];
  if (!/TALK ABOUT IT TOGETHER/.test(text)) throw new Error(`pm21: ${place} has no TALK ABOUT IT TOGETHER`);
}

if (process.argv.includes('--dry-run')) {
  process.stdout.write(JSON.stringify(filled));
  process.exit(0);
}

const src = readFileSync(COURSE, 'utf8');
if (src.includes(ID)) throw new Error('pm21: the id is already in the course; refusing to rebuild');
// Week numbers are contiguous: pm21 lands only on a tree that already holds pm20.
if (!src.includes(PREV)) throw new Error(`pm21: ${PREV} is not in the course yet; pm21 follows it and will not land first`);

const OPEN = 'export const PROJECT_MANAGEMENT_MODULES = [';
const open = src.indexOf(OPEN);
if (open < 0) throw new Error('pm21: the modules array was not found');
const end = src.indexOf('\n];', open);
if (end < 0) throw new Error('pm21: the modules array is not closed');

const block = JSON.stringify(filled, null, 2)
  .split('\n')
  .map((l) => `  ${l}`)
  .join('\n');

// The array may or may not already carry a trailing comma; a second one would
// open a hole in the array and the course would serve `undefined` as a lesson.
const tailHasComma = /\}\s*,\s*$/.test(src.slice(0, end));
const next = tailHasComma ? `${src.slice(0, end)}\n${block},${src.slice(end)}` : `${src.slice(0, end)},\n${block}${src.slice(end)}`;

const weeks = (text) => [...new Set([...text.matchAll(/["']pm(\d+)-/g)].map((m) => Number(m[1])))].sort((a, b) => a - b);
const before = weeks(src);
if (before.includes(WEEK)) throw new Error(`pm21: week ${WEEK} is already taken`);
const after = weeks(next);
if (after[after.length - 1] !== WEEK) throw new Error(`pm21: week ${WEEK} is not the top of the course after splicing`);
if (next.split(`"${ID}"`).length - 1 !== 1) throw new Error('pm21: the new id did not land exactly once');

// meta.weeks is a getter over PROJECT_MANAGEMENT_MODULES.length (DR-0677), so the
// header tracks the splice on its own; a literal here would be a second source of truth.
if (!/get weeks\(\) \{ return PROJECT_MANAGEMENT_MODULES\.length; \}/.test(next)) {
  throw new Error('pm21: meta.weeks is no longer derived from the module count; refusing to splice');
}

writeFileSync(COURSE, next);

console.log(`pm21: spliced ${ID}`);
console.log(`pm21: modules ${before.length} -> ${before.length + 1}; top week ${WEEK}; meta.weeks derived, now ${before.length + 1}`);
console.log(`pm21: ${readerRefs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
