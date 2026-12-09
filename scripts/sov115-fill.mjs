// =============================================================================
// sov115-fill - build Sovereign A.I. week 115 and write it as its own file (DR-1830)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:Haggai 1:9}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded a system design newsletter post
// (Git Branching Strategies Clearly Explained, dated 2026-12-07) into the
// lesson lane with ONE WORD above it: Lesson. Gmail thread `1a250720e00b0154`.
// Built 2026-12-08. Links, images, the byline, the sponsor block and the
// publisher's address were removed before it reached this lane.
//
// THE NUMBER. Weeks 104 to 114 are each held by a reservation on origin
// (reserve/sov104..sov114), most with an open branch. This week reserved
// reserve/sov115 with an empty lease and records 104..114 in HELD_IN_FLIGHT
// (sovereign-ai-class.test.js), the convention that gate documents.
//
// ONE TEACHING, ONE LESSON (DR-0610). lesson-already-built.mjs --thread found
// nothing; --subject matched only common terms; no lesson in app/src/lib
// teaches merge conflicts or branch drift. Neighbors, DECLARED in the lesson:
// week 25 (deployed is not released) already teaches feature flags and the
// split of deploy from release, so this week only names it; week 103 teaches a
// system's boundaries; week 24 teaches changing a running system. This week
// takes the cost of a branch kept apart too long, the semantic conflict,
// integrating small and often, the shared line kept fit to ship, and fixing
// upstream first.
//
// WORD FIRST (DR-0127 / DR-0282). Haggai 1:4 and Haggai 1:9 frame the hour
// before a word about code; neither is quoted by any earlier week of this
// course. 1 Corinthians 1:10 and Matthew 5:24 carry the semantic conflict and
// the early repair.
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). ESTABLISHED, stated plainly:
// Git stops on edits to the same lines; a semantic conflict merges with no
// textual conflict and still breaks; drift grows with time apart. REPORTED, the
// newsletter's own account and counsel: the five decisions, the named
// branching methods, at-least-daily integration in trunk-based development,
// upstream-first fixes, build once and promote, choose the simplest. MEASURED
// in this repository on 2026-12-08: `git merge-tree --write-tree` of
// origin/claude/lesson-1a1b1676a5e5c147 (week 105) against origin/main
// c2fc58a listed six conflicted files (course-band-coverage.test.js,
// course-band-coverage-baseline.json, learn-discover-index.json,
// lesson-dates.json, docs/decisions/INDEX.md, scripts/file-budgets.json) while
// sovereign-ai-class.js auto-merged; learn-discover-index.json is 1 line,
// 2,749,263 bytes; scripts/resolve-ledger-conflicts.mjs RESOLVED_FILES covers
// INDEX.md, file-budgets.json and learn-discover-index.json of those six (plus
// three that did not conflict here); DR-1770 recorded two green lesson PRs
// losing several two-hour CI rounds to the index; the ten strict-contiguity
// gates are documented in sovereign-ai-class.test.js (DR-1376). STILL OPEN:
// lesson-dates.json, course-band-coverage-baseline.json and the allFour pin in
// course-band-coverage.test.js still need a hand when they conflict.
// UPDATED 2026-12-09: DR-1825 made learn-discover-index.json one lesson per line,
// and DR-1830 made a new Sovereign A.I. week its own file
// (app/src/lib/sovereign-ai-lessons/<id>.js) that edits none of the shared
// files above. This week was moved there; the STILL OPEN item is discharged for
// it, and the lesson says so.
// re-review: 2027-01-15.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');
const CATALOG = join(ROOT, 'app', 'src', 'lib', 'sovereign-ai-class.js');

// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov115: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov115: reference does not resolve in the corpus -> "${r}"`);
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

const WEEK = 115;
const ID = 'sov115-every-man-unto-his-own-house';
const TITLE =
  'Every man unto his own house - the cost of a branch kept apart too long, the conflict that merges cleanly and still breaks, and the shared line kept fit to ship';

// -----------------------------------------------------------------------------
// The sentences every reader place must carry, so a reader who reads ONE band
// still gets the tiers, the house finding and the date (DR-0795).
// -----------------------------------------------------------------------------
const REVIEW = 're-review: 2027-01-15';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. ESTABLISHED, and stated plainly: Git stops and asks when two branches change the same lines; a change can merge with no conflict at all and still break the work, because the tool compares text and not meaning; and the longer a branch stays apart, the more the shared line moves under it. REPORTED by the newsletter, a forwarded source we read as a lead and not as the citation: its five decisions, its account of feature branching, GitFlow, GitHub Flow, trunk-based development, GitLab Flow, release branches and environment branches, and its counsel to choose the simplest strategy that meets your release needs. MEASURED in our own files: a trial merge of one waiting lesson branch with the shared line found six shared files in conflict and the lesson's own file merging cleanly; the shared discovery index was one line of about 2.7 million characters and now keeps one lesson to a line; a new week of this course is now a file of its own, and this lesson, moved into one, no longer touches the shared files. STILL OPEN: whether every course's new lessons stay clear of the shared files the same way, and the queue of waiting weeks still has to drain. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. Some things are sure. When two people change the same line, the tool stops and asks. But two changes can fit together and still break the work. The longer you stay away, the more the shared copy changes. A newsletter told us how teams handle this. We looked at our own app too. Each new lesson also changes a few files that every lesson shares. So when one lesson comes in, the others must catch up. Our app fixed that at the root. Now each new week is a file of its own, so it does not clash. Whether every course works that way is still open. We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Sure: Git stops when two branches change the same lines, and a change can merge with no warning and still break the build, because Git compares text, not meaning. Reported by the newsletter: the branching styles it describes and its advice to pick the simplest one that works. Measured in our own files: a test merge of one waiting lesson branch hit six shared files in conflict, while the lesson itself merged fine. Since then the repo fixed the root: the index keeps one lesson to a line, and a new week is a file of its own, so this lesson no longer clashes. Still open: whether every course works that way. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Established: Git flags edits to the same lines; a semantic conflict merges clean and still breaks; drift grows with time apart. Reported by the newsletter: the five decisions, the named flows, and its advice to pick the simplest one. Measured in our repo: one waiting lesson branch, test-merged with main, hit six shared files in conflict while its own file merged clean. The discovery index was a single line of about 2.7 million characters; it now keeps one lesson to a line, and a new week is a file of its own, so this lesson no longer conflicts. Still open: whether every course works that way. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. That Git halts when two branches alter the same lines, that a change may merge without any conflict and still break the work because the tool compares text rather than meaning, and that a branch drifts further from the shared line the longer it is kept apart, are established. The five decisions, the account of the named branching methods, and the counsel to prefer the simplest method that meets one's release needs are reported by the newsletter, a forwarded source read here as a lead rather than as the authority. What this lesson says of the house is traced to its own files: a trial merge of one waiting lesson branch with the shared line found six shared files in conflict while the lesson's own file merged cleanly, the shared discovery index was then a single line of about 2.7 million characters, and the house has since rebuilt it to keep one lesson to a line and given each new week of this course a file of its own, so that this lesson no longer meets the others in the common files. Whether every course's new lessons stay clear of the common files the same way remains among the open questions. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - what happens to a shared job when everyone works on their own part and nobody checks in until the end - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, Haggai 1:9. Children, ask your mother, your father or a grandparent about a time a group project fell apart at the end because people worked apart too long, and what they would do differently; hear the whole of it before you reply, then retell their story back to them in your own words. Then ask a friend this: what shared thing in our house is lying waste while we each build our own. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - if four friends each draw part of one big picture in four rooms, how do they make it fit - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, Haggai 1:4. Children, ask your mom or your dad or your grandma or your grandpa about a time they had to fix something together with other people. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: how often should we check that our parts still fit. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - when a group splits up the work on a project, when should everyone put their parts together - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, 1 Corinthians 1:10. Children, ask your mom, your dad or a grandparent about a time two people used the same word and meant two different things, and what it cost; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: what did we change this week that someone else is still counting on the old way. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if you renamed something in a shared document, how would the others find out before it broke their part - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, Matthew 5:24. Children, ask your mom, your dad or a grandparent about a time a small problem left alone grew into a big one, and when it would have been easy to fix; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: how long can our work stay apart before it costs more to bring it home. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - in the work of your own years, what happened when people kept their changes to themselves too long - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Haggai 1:5. Children, ask your parents or your grandparents about a time a shared rule changed and someone was still following the old one, and how it was found; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: which shared thing do we each assume someone else is keeping. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson. The Word opens it, and no word about code stands above that
// frame.
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a system design newsletter post on Git branching strategies into this lane with ONE WORD typed above it: Lesson. Its sponsor block and its links are left out; the teaching needs neither.`,
  `THE WORD FIRST, IN THE HOUSE THAT LAY WASTE. The people had come home from exile and laid a foundation, and then the work on the shared house stopped. Every family kept building its own. Yahweh sent Haggai with a question: {{kjv:Haggai 1:4}} Then He told them why all their labor was coming to so little: {{kjv:Haggai 1:9}}
Read it slowly. They looked for much, and it came to little. They brought it home, and it did not hold. And the reason given is not that they worked too little. It is where the work went: every man ran to his own house, and the one house they all shared lay waste. Yahweh's house came first, and they had put it last. His word to them was short: {{kjv:Haggai 1:5}}
They heard it, and the answer was not every man trying harder at home. It was everyone coming back to the one house: {{kjv:Haggai 1:14}}
Paul adds what it takes to build one thing together. Not only the same words, but the same meaning behind them: {{kjv:1 Corinthians 1:10}} Two people can say the same thing and mean two different things, and the work divides along that seam.
And Jesus gives the order of repair. A breach between two is settled first, and soon, before the offering goes on: {{kjv:Matthew 5:24}}
Those pictures carry this whole lesson. The shared house comes before the private one. Agreement is in the meaning, not only in the words. And a breach is settled early, while it is small.`,
  `WHAT A BRANCH IS. A team that writes software keeps one shared line of its code, usually called main or the trunk. Everyone builds on it, and what is on it is what ships. A branch is a copy of that line that one person works on apart, so unfinished work does not disturb anyone else. A merge brings the branch home. Starting a branch costs nothing. The newsletter says it plainly: the challenge comes when you merge it.`,
  `THE COST OF STAYING APART. While a branch is away, the shared line keeps moving. Other people merge their work, rename things, and fix things. Every day apart, the branch drifts a little further from the line it will have to rejoin. The newsletter's example is a feature that takes two weeks: by the time it comes home, main is not the main it left. This is Haggai's harvest in our trade. You looked for much, and when you brought it home it came to little, because the house it was built for had changed while you were away.`,
  `THE CONFLICT GIT CAN SEE AND THE ONE IT CANNOT. When two branches change the same lines, Git stops and asks a person to choose. That is a merge conflict, and it is the kind you can see. The newsletter names the other kind. A semantic conflict merges with no warning at all and still breaks the work. One person renames a function. Another, on a different branch, adds a new call to it under its old name. Neither touched the other's lines, so Git merges both happily, and the build fails. The words fit together; the meaning does not. That is exactly the seam Paul warned of: the same thing spoken, but not the same mind and the same judgment. {{kjv:1 Corinthians 1:10}}
Here is the part to remember. Tests that pass on each branch alone do not prove the branches work together. Only a test of the merged whole can catch a semantic conflict, and only if it runs after the merge.`,
  `INTEGRATE SMALL AND OFTEN. The answer is not to stop branching. It is to come home often. A branch that lives a day carries a day's drift. A branch that lives a month carries a month's. Small merges are small to check, and when one breaks, the cause is fresh and near. The newsletter describes trunk-based development as merging small changes into the shared line at least daily, so conflicts are caught early. That is the order Jesus gave: settle it first, and settle it soon, while you are still in the way. {{kjv:Matthew 5:24}} Week twenty-five of this course already teaches how unfinished work can sit in the shared line switched off until it is ready, so it is only named here, not taught again.`,
  `KEEP THE SHARED LINE FIT TO SHIP. GitHub Flow, as the newsletter tells it, rests on one rule: the main branch is always deployable. Automated tests, review, and branch protection keep broken changes from being merged, and an urgent fix goes through the same tested path as any other change. When the shared line is always fit to ship, an emergency needs no special road. This is Haggai 1:14 in practice: the work is done in the house, not beside it, and the house is kept whole while it is built. {{kjv:Haggai 1:14}}`,
  `FIX UPSTREAM FIRST. Teams that support older versions keep release branches. The newsletter's counsel for them is upstream first: fix the bug on main and add a test, then carry the fix to each older release that needs it, then test each one. Fix only the old release, and the bug comes back in the next one, because main never learned of it. The fix goes into the shared house first. {{kjv:Haggai 1:8}}`,
  `CHOOSE THE SIMPLEST. The newsletter's last word is worth keeping as its own counsel: choose the simplest strategy that supports your release needs, because every extra long-lived branch adds work to keep in step. GitFlow, with its separate develop, release and hotfix branches, fits software released in planned versions. For a web app that ships continuously, it reports, that structure often adds needless weight. Environment branches carry their own drift; building once and promoting the same build through each stage avoids it.`,
  `OUR OWN HOUSE, MEASURED, NOT PAINTED. This house builds its lessons on branches, one lesson to a branch, and it has lived this exact cost. Each lesson also updates a few files that every lesson shares: the course count, the lesson dates, the decision index, and the Learning Zone's discovery index. That last one was generated from every lesson and stored as one single line of about 2.7 million characters, so any two lesson branches collided on it, every time. On the day this lesson was written we merged one waiting lesson branch with the shared line as a trial. Six shared files came back in conflict. The lesson's own file merged cleanly. The work was fine; the shared house around it had moved.
An earlier record of this house measured the price: two lesson branches, both fully green, each lost several test rounds of about two hours to that one index file. The answer the house built is the right one, and it came in steps. A resolver settles the shared files without a hand, and it never picks a side for a generated file; it builds the file again from the merged lessons. A standing job merges main into every live lesson branch so they come home current. Then, while this lesson waited, the house went to the root. The index now keeps one lesson to a line, and a new week of this course is now a file of its own that edits no shared line. This very lesson was moved into a file of its own, and its shared conflicts were gone. Integrating often keeps the cost small; changing the shape so two branches never touch the same line removes it.
And the house has a gate for the conflict Git cannot see. Ten checks in this course confirm that its weeks run in order with no gap. A later week can merge with no text conflict at all and still fail them, until the week before it lands. This lesson is the hundred and fifteenth week, and on the day it was written eleven earlier weeks were still waiting on their own branches. So this lesson waits too. The gate is doing its work: it catches what a clean merge cannot.`,
  `WHAT IS NEW HERE. One teaching, one lesson. Week twenty-five teaches that deploying is not releasing, and the switch that keeps unfinished work dark. Week one hundred three teaches where a system draws its boundaries. Week twenty-four teaches changing a running system without hurting the people on it. This week takes up what none of them does: the cost of a branch kept apart too long, the conflict that merges cleanly and still breaks, integrating small and often, keeping the shared line fit to ship, and fixing upstream first.`,
  `THE BRIGHT LINE. A clean merge proves that the words fit. It cannot prove that the meanings agree, and no tool can make people of one mind. That is a work of the Holy Spirit, and our part is to keep short accounts: come home often, say what you changed, and settle a breach while it is small. The shared house comes first, as it did in Haggai's day. We keep the line with Wisdom, keep step with Understanding, and do it in Love, because a team that hides its work from one another has already begun to divide.`,
  `IT IS HIS HAND. The One who keeps all things together is not a branch that drifts. He is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands for ever, {{kjv:Hebrews 1:8}} the One by whom all things consist. {{kjv:Colossians 1:17}}`,
  `FIVE THINGS FOR THE HOUSE. One: keep branches short, and bring your work home often, at least daily when you can. Two: say what you rename or remove, because a clean merge will not tell anyone. Three: run the whole suite on the merged work, not only on your own branch. Four: keep the shared line fit to ship, so an urgent fix walks the same road as any other. Five: fix upstream first, then carry the fix to wherever else it is needed.`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
WHO SENT THIS. Darrell sent us a letter about how people build apps together. He wrote one word on top. The word was Lesson. The letter asked a good question. What happens when people work apart for too long?
THE WORD FIRST. Long ago, Yahweh's people came home. They started to build His house. Then they stopped. Each family built its own home instead. Yahweh asked them a question. {{kjv:Haggai 1:4}} They worked hard, but they got very little. Yahweh told them why. {{kjv:Haggai 1:9}} Each one ran to his own house. The house they shared was left empty.
Yahweh said, think about what you are doing. {{kjv:Haggai 1:5}} And they did! They all came back to work on the one house. {{kjv:Haggai 1:14}}
Paul wrote that we should say the same thing. And we should mean the same thing too. {{kjv:1 Corinthians 1:10}}
Jesus said, if you and a friend have a problem, fix it first. Then go on. {{kjv:Matthew 5:24}}
So here are three good rules. The shared house comes first. Say the same thing and mean it the same way. Fix a problem while it is small.
ONE BIG QUILT. Think about a class that makes one big quilt. The quilt hangs in the classroom. Each child takes one square home to sew. That is like a branch. You work on your part away from the rest.
Now say you keep your square at home for a long, long time. While you are gone, the class makes the quilt bigger. They change the colors on the edge. When you bring your square back, it does not fit! Now it is hard to fix. If you had come back every day, it would have been easy.
TWO KINDS OF TROUBLE. Sometimes two kids sew the same spot. The teacher sees it right away. That trouble is easy to see.
But some trouble hides. Here is a story. Kids are writing a class book about a dog named Max. One friend renames the dog. She changes Max to Rex on every page she has. Another friend writes a new page at home. His page says Max. Both pages fit in the book just fine. But now the story is mixed up! Nobody saw it, because the pages fit. You only find it when you read the whole book.
How do you find this kind of trouble? You read the whole book from the first page to the last. You do it after the pages are put together, not before. Then you see that Max and Rex can not both be the dog. A grown up who makes apps does the same thing. They test the whole app after the parts are joined.
That is why Paul said to mean the same thing, not just say it.
COME BACK OFTEN. So here is the trick. Do not stay away long. Bring your part back often. Small fixes are easy. Big ones are hard. Jesus said to fix it first, and fix it soon. (Week twenty-five of this course tells how to hide a page until it is ready. We do not tell it again here.)
KEEP THE SHARED ONE READY. The shared quilt should always be ready to hang. So nobody hangs a messy square on it. You check it first. And if there is a hole, you fix it on the big quilt first. Then you fix the copies. {{kjv:Haggai 1:8}} The shared house comes first.
OUR OWN HOUSE. Our app has lots of lessons. Each new lesson is made on its own branch. But each one also changes a few files that every lesson shares. So when one lesson comes in, all the others must catch up. We tried it on one waiting lesson. Six shared files did not fit! But the lesson itself was fine. Then we fixed the root. Now each new week is a file of its own. This lesson moved into its own file, and the clashes went away. We also have a check for the hidden kind of trouble. It reads the whole course in order. This lesson must wait for the weeks before it to come in first. That is the check doing its job.
YAHWEH MAKES US ONE. A tool can tell us if our pages fit. It can not make us one in heart. Yahweh does that. Our part is to come back often and tell each other what we changed.
JESUS IS THE LAMB. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} The Father gave His Son because He loves us. {{kjv:John 3:16}} His throne lasts forever. {{kjv:Hebrews 1:8}} He holds everything together. {{kjv:Colossians 1:17}}
FIVE THINGS TO DO. Do not stay away long. Tell others what you changed. Check the whole thing, not just your part. Keep the shared one ready. Fix the big one first.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter post about Git branching with one word on top: Lesson. Git is the tool most coders use to share their work. The post asks a question every team faces. What does it cost when people work apart too long?
THE WORD FIRST. After the exile, Yahweh's people came home and laid the foundation of His house. Then the work stopped, and each family went back to its own place. Through the prophet Haggai, Yahweh asked: {{kjv:Haggai 1:4}} They worked hard and got little, and He told them why: {{kjv:Haggai 1:9}} The problem was not effort. It was where the effort went. Everyone ran to his own house, and the shared one lay waste.
His word was short: {{kjv:Haggai 1:5}} And they listened. They all came back to the one house: {{kjv:Haggai 1:14}}
Paul adds something important. Saying the same words is not enough. You also need the same meaning: {{kjv:1 Corinthians 1:10}}
And Jesus gives the order for fixing things between people: settle it first, then go on. {{kjv:Matthew 5:24}}
Three ideas to hold: the shared house comes first, agreement is about meaning and not just words, and a problem is fixed while it is small.
BRANCHES. A coding team keeps one shared copy of its code, called main. That is what gets shipped. A branch is your own copy, where you can work without breaking anyone else. A merge brings your branch back into main. Making a branch is easy. Bringing it home is where the trouble starts.
DRIFT. While you are away on your branch, main keeps changing. Teammates add features, rename things and fix bugs. The longer you stay away, the further your branch drifts. The newsletter's example is a feature that takes two weeks. By the time it comes back, main has moved on. That is Haggai in code: you brought it home, and it came to little.
TWO KINDS OF CONFLICT. When two branches change the same lines, Git stops and makes someone choose. That kind you can see. The sneaky kind is called a semantic conflict. One person renames a function. Another person, on another branch, adds a call to the old name. They never touched the same lines, so Git merges both without a word. Then the build fails. The words fit; the meaning did not. That is the exact gap Paul was talking about. {{kjv:1 Corinthians 1:10}}
And here is the trap. Your tests can pass on your branch, and theirs on theirs, and the two together can still be broken. Only a test that runs on the merged code can catch it.
MERGE SMALL, MERGE OFTEN. So do not stay away long. The newsletter describes teams that merge small changes into main at least once a day. A day of drift is easy to fix. A month of drift is a mess. Settle it first, and settle it soon. {{kjv:Matthew 5:24}} (Week twenty-five of this course already covers how half-built features can hide in main behind a switch, so we skip that here.)
KEEP MAIN READY. One simple team method says main must always be ready to ship. Tests, reviews and branch protection keep broken code out. An urgent fix takes the same path as everything else, so there is no panic road.
FIX IT UPSTREAM. Some teams keep old versions running. The advice is to fix the bug in main first, with a test, and then copy the fix back to the old versions. Fix only the old one, and the bug returns in the next release. The shared house first. {{kjv:Haggai 1:8}}
YOUR GROUP PROJECT. You already know this. Four of you split a slide show. Everyone works alone for two weeks. The night before it is due, you put it together. One person changed the topic of slide three. Another used a different font. Two people wrote the same intro. If you had shared your slides every day, each fix would have taken a minute.
A CODE EXAMPLE. Say you and a friend make a quiz app for your class. You change the word score to points everywhere you see it. Your friend, on a different branch, writes a new bonus round that adds to score. You both merge, and Git says nothing is wrong. But the bonus round now adds to a name that is gone, so the app breaks or the bonus does nothing. One quick test that plays a round on the joined code would catch it right away.
OUR OWN HOUSE. We checked our own app. Every lesson here is built on its own branch, and each one also changes a few shared files, like the course count and a search index for the Learning Zone. That index used to be one line about 2.7 million characters long, so any two lesson branches always clashed on it. We test-merged one waiting lesson branch with main. Six shared files clashed, and the lesson itself merged fine. Our helper script settles some of them by itself and rebuilds the index from the lessons instead of picking a side. Then we fixed the root. Now the index keeps one lesson on each line, and a new week of this course is a file of its own. This lesson was moved into a file of its own, and its clashes went away. Ten checks still make sure the weeks of this course are in order. This lesson is week 115, so it waits until the weeks before it come in. The check catches what a clean merge cannot.
THE BRIGHT LINE. A tool can tell you the code fits. It cannot make a team agree. That comes from Yahweh, and our part is to come back often and say what we changed.
IT IS HIS HAND. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne lasts forever, {{kjv:Hebrews 1:8}} the One who holds all things together. {{kjv:Colossians 1:17}}
FIVE THINGS. Keep branches short. Say what you rename. Test the merged code, not just your branch. Keep main ready to ship. Fix upstream first.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
WHO SENT THIS. Darrell forwarded a system design post on Git branching with one word: Lesson. The post compares the ways teams branch and merge. Under all of them sits one question. How long can work stay apart before it costs too much to bring home?
THE WORD FIRST. Start in Haggai. The exiles came home and laid a foundation. Then the work on the shared house stopped, and each family built its own. Yahweh asked: {{kjv:Haggai 1:4}} The harvest kept failing, and He named the cause: {{kjv:Haggai 1:9}} It was not lack of effort. It was where the effort went. Each man ran to his own house. The shared one lay waste.
The fix was short: {{kjv:Haggai 1:5}} And the response was not trying harder alone. It was coming back to one house: {{kjv:Haggai 1:14}}
Paul names what unity takes. The same words, yes. But also the same meaning: {{kjv:1 Corinthians 1:10}} Same words with split meanings is how a team divides.
Jesus sets the order of repair: settle the breach first, then go on. {{kjv:Matthew 5:24}}
So: shared before private, meaning not just words, and fix it while it is small.
THE SETUP. A team keeps one shared line of code, main. What is on main is what ships. A branch is a private copy. A merge brings it home. Branching is free. The post puts it bluntly: the hard part is the merge.
DRIFT. Main does not wait for you. Others merge, rename and fix. Every day apart, your branch drifts. The post's example: a two-week feature comes home to a main that has moved. You looked for much, and it came to little.
THE CONFLICT YOU SEE. When two branches edit the same lines, Git stops and makes a person choose which version wins, which is annoying but at least honest about the problem.
THE CONFLICT YOU DON'T. A semantic conflict merges clean and still breaks. The post's example: you rename a function. A teammate, on another branch, adds a new call to the old name. No shared lines, so Git merges both. The build fails. Text agreed. Meaning did not. That is the gap in 1 Corinthians 1:10. {{kjv:1 Corinthians 1:10}}
The trap: green tests on each branch prove nothing about the two together. Only tests on the merged result catch it.
THE FIX. Integrate small and often. The post describes trunk-based teams merging small changes at least daily. Small merges carry small drift, and when one breaks, the cause is obvious. Settle it first, and soon. {{kjv:Matthew 5:24}} Week 25 of this course already covers hiding unfinished work in main behind a flag, so we skip it here.
MAIN STAYS SHIPPABLE. In GitHub Flow, as the post tells it, main is always deployable. Tests, review and branch protection guard it. Hotfixes ride the same pipeline. No special emergency road. The work is done in the house, not beside it. {{kjv:Haggai 1:14}}
UPSTREAM FIRST. Teams with old releases to support fix main first, add a test, then cherry-pick the fix back. Patch only the old release and the bug returns next version. {{kjv:Haggai 1:8}}
SIMPLEST WINS. The post's advice is to pick the simplest strategy your releases actually need, because every long-lived branch is one more thing someone has to keep in step. GitFlow, with its separate develop, release and hotfix branches, fits software that ships in planned versions. For an app that ships every day, the post reports, it is often more weight than help.
WHY THIS IS HARD TO SEE. Drift does not feel like a problem while it is happening. Your branch builds, your tests pass, and you feel productive. The cost only shows up at the merge, all at once, usually right before a deadline. That is why the habit has to be set ahead of time, the way you set an alarm, instead of waiting until it feels necessary.
A BUILD YOU MIGHT MAKE. Say you and two friends build a game. One of you renames the score variable to points. Another, on a separate branch, adds a bonus that still adds to score. Both merge clean. The bonus silently does nothing. A test that plays one round on the merged code and checks the points would catch it in seconds.
OUR OWN HOUSE. We measured our repo. Each lesson is built on its own branch, and each also edits a few shared files: the course count, lesson dates, the decision index and a search index. That index used to be one line of about 2.7 million characters, so any two lesson branches collided on it. We test-merged one waiting lesson branch with main: six shared files in conflict, and the lesson's own file merged clean. Our resolver rebuilds generated files from the merged lessons instead of picking a side. Then the repo fixed the root: the index now keeps one lesson to a line, and a new week of this course is a file of its own. This lesson moved into a file of its own, and its conflicts went away. Ten checks still confirm the weeks run with no gap. This is week 115, so it waits for the earlier weeks to land. The gate catches what a clean merge cannot.
THE BRIGHT LINE. A clean merge proves the text fits. It cannot make minds agree. That is Yahweh's work. Ours is short accounts: merge often, say what changed, fix it early.
IT IS HIS HAND. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands forever, {{kjv:Hebrews 1:8}} the One in whom all things hold together. {{kjv:Colossians 1:17}}
FIVE THINGS. Keep your branches short and bring them home at least daily. Tell your team whenever you rename or remove something shared. Test the merged result, not only your own branch. Keep main shippable at all times. Fix upstream first, then carry the fix wherever else it is needed.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter on the design of software systems, its subject the ways teams branch and merge their work in Git, with the single word Lesson written above it. Beneath its comparisons lies one question of lasting worth: what does it cost when those who build one thing keep their work apart from one another too long?
THE WORD FIRST. When the exiles returned, they laid the foundation of Yahweh's house, and then the work ceased while each family attended to its own dwelling. Yahweh sent the prophet Haggai with a question: {{kjv:Haggai 1:4}} Their labor yielded little, and He named the reason: {{kjv:Haggai 1:9}} The fault was not idleness but direction. Each man ran to his own house, and the house they held in common lay waste. The counsel given was brief: {{kjv:Haggai 1:5}} And the remedy was not greater private effort but a common return to the one house: {{kjv:Haggai 1:14}}
The apostle supplies what such unity requires, not merely agreement of speech but of mind and judgment: {{kjv:1 Corinthians 1:10}} And our Lord sets the order of repair, that a breach between two be settled first, and promptly, before the offering proceeds: {{kjv:Matthew 5:24}}
Three principles follow. The shared house precedes the private one. Agreement lies in meaning and not in words alone. And a breach is mended while it is small.
THE SHARED LINE AND THE BRANCH. A team that writes software keeps one common line of its work, called main, from which what is released is drawn. A branch is a private copy on which one person may labor without disturbing the rest, and a merge returns it to the common line. Beginning a branch costs nothing; the newsletter observes that the difficulty lies in bringing it home.
THE PRICE OF ABSENCE. The common line does not wait. While a branch is away, others add, rename and correct, and the branch drifts further from the line it must rejoin. The newsletter's example is a feature two weeks in the making that returns to a line much altered. It is Haggai's lament in another trade: much was looked for, and when it was brought home, it came to little.
THE DISAGREEMENT THAT CAN BE SEEN, AND THE ONE THAT CANNOT. When two branches alter the same lines, Git halts and asks a person to decide, and that disagreement is at least visible. The newsletter describes a subtler kind. One person renames a function; another, on a separate branch, adds a new call under the former name. Neither touched the other's lines, so the tool joins both without complaint, and the work fails. The words agreed while the meanings did not, which is precisely the division the apostle warned against. {{kjv:1 Corinthians 1:10}} Checks that pass on each branch separately establish nothing about the two together; only a check run upon the merged whole can reveal it.
RETURN SMALL AND OFTEN. The remedy is not to cease branching but to return frequently. A branch kept a day carries a day's drift; one kept a month carries a month's. The newsletter describes teams that bring small changes into the common line at least daily, so that disagreements surface while their cause is fresh. It is the order our Lord gave, to settle the matter first and without delay. {{kjv:Matthew 5:24}} The twenty-fifth week of this course already teaches how unfinished work may rest in the common line unseen until it is ready, and so that matter is only named here.
KEEP THE COMMON LINE FIT FOR USE. One method the newsletter reports holds a single rule above the rest, that the main line must always be fit to release, guarded by automatic checks, review and protection, so that an urgent repair travels the same tested road as any other change and no emergency requires a special exception. The work is done within the house and not beside it. {{kjv:Haggai 1:14}}
REPAIR UPSTREAM FIRST. Where older versions are still maintained, the counsel is to correct the fault in the main line first, with a check to hold it, and only then to carry the correction back to each older release. A repair made only in the old version is lost in the next, because the common line never received it. {{kjv:Haggai 1:8}}
AN ILLUSTRATION FROM ORDINARY LIFE. A congregation revising its hymnal assigns a committee member to each section. One member, early in the year, renumbers the hymns of his section to make room for new ones. Another, working at home for months on the index of Scripture readings, refers to those hymns by their old numbers. Every page is correct by itself, and the pages fit together without a gap. On the first Sunday of use, the reading for the day points the people to the wrong hymn. A single meeting each week, at which each member said what he had changed, would have caught it in minutes.
OUR OWN HOUSE. The house's own files were examined on the day this lesson was written. Each lesson here is built on a branch of its own, and each also amends a few files common to every lesson, among them the course count, the record of lesson dates, the index of decisions, and the discovery index of the Learning Zone, the last of which was then a single line of about 2.7 million characters regenerated from every lesson, so that any two lesson branches must collide upon it. A trial merge of one waiting lesson branch with the common line found six shared files in conflict while the lesson's own file merged cleanly. An earlier record of the house measured two fully passing lesson branches each losing several rounds of checks, of about two hours apiece, to that one index. The house's first answer was a resolver that settles the common files without a hand and rebuilds a generated file from the merged lessons rather than choosing a side. Its second went to the root while this lesson waited: the index now keeps one lesson to a line, and a new week of this course is a file of its own that touches no common line, so this lesson was moved into a file of its own and its conflicts were gone. And ten checks in this course confirm that its weeks run in order without a gap, so that a later week may merge with no conflict of text and still fail them until the week before it arrives. This is the hundred and fifteenth week, and eleven earlier weeks were still waiting on the day it was written; it waits for those still open, and the gate thereby catches what a clean merge cannot.
THE BRIGHT LINE. A clean merge proves that the words fit; it cannot prove that the meanings agree, and no tool can make people of one mind. That is the work of the Holy Spirit. Ours is to keep short accounts, to return often, to say what we have changed, and to mend a breach while it is small.
IT IS HIS HAND. The Lamb of Yahweh, {{kjv:John 1:29}} the Son whom the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne endures for ever, {{kjv:Hebrews 1:8}} is the One in whom all things consist. {{kjv:Colossians 1:17}}
FIVE THINGS FOR THE HOUSE. Keep branches short and return often. Declare what you rename or remove. Test the merged whole, not one branch alone. Keep the common line fit for use. Repair upstream first.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a system design newsletter post on Git branching strategies with ONE WORD typed above it: Lesson. It teaches one thing: what it costs when work stays apart too long.
THE WORD FIRST. Haggai 1:4 and Haggai 1:9 open the hour - the shared house lay waste while every man ran to his own, and what they brought home came to little. {{kjv:Haggai 1:4}} {{kjv:Haggai 1:9}} 1 Corinthians 1:10 asks for the same mind, not only the same words, and Matthew 5:24 settles a breach first.
THE TEACHING. A branch is cheap to start and costly to bring home. The longer it stays apart, the further it drifts. Git stops on edits to the same lines, but a semantic conflict merges cleanly and still breaks: one renames a function, another calls the old name. Integrate small and often, test the merged whole, keep the shared line fit to ship, and fix upstream first.
THE BRIGHT LINE. A clean merge proves the words fit; it cannot make people of one mind.
THE TIERS. ESTABLISHED: same-line conflicts are flagged; semantic conflicts merge silently; drift grows with time apart. REPORTED by the newsletter: the five decisions and the named branching methods, and its counsel to choose the simplest. MEASURED: a trial merge of one waiting lesson branch hit six shared files in conflict while the lesson merged cleanly; the index now keeps one lesson to a line and a new week is a file of its own, so this lesson no longer conflicts. STILL OPEN: whether every course stays clear of the shared files the same way. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 115, because a house that builds in parallel branches must know what it costs to bring them home.
CLOSE. {{kjv:John 1:29}} Jesus, the Lamb of Yahweh and the Eternal Son, is the One by whom all things consist.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 115 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One shared thing you work on with others. How long your part usually stays apart before you bring it back. And one thing you changed this week that someone else may still be counting on the old way. {{kjv:Haggai 1:5}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Haggai 1:4}} {{kjv:Haggai 1:9}} {{kjv:Haggai 1:5}} {{kjv:Haggai 1:14}} {{kjv:1 Corinthians 1:10}} {{kjv:Matthew 5:24}} {{kjv:Haggai 1:8}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own work.
First, read Haggai 1:1-15. Mark what the people built, what they left, what it cost them, and what they did when they heard. Write one sentence on the shared thing in your own work that is lying waste.
Second, read 1 Corinthians 1:10-13. Write down the difference between speaking the same thing and being of the same mind.
Third, read Matthew 5:23-25. Write down the order Jesus gives, and why soon matters.
And one verification reading, because this course works this way. That Git flags edits to the same lines, and that a semantic conflict merges without a warning, is established. The branching methods are the newsletter's report. Our own conflict count is measured from our files. Whether the last three shared files can be settled without a hand is still open.`,
    plan: `PLAN. Decide four steps before the week starts, and decide who hears them.
One: the shared line. Name one thing you build with others: code, a document, a schedule, a budget.
Two: the gap. Write down how long your part usually stays apart before it rejoins the whole.
Three: the rhythm. Choose a shorter one, daily if you can, and the moment each day you will bring your part home.
Four: the word. Decide how you will tell the others what you renamed, moved or removed.
Then name the person who will ask you about all four on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Bring your part home on the rhythm you chose, and check the whole after each time, not only your part.
Each time you rename or remove something shared, say so the same day.
Teach the verse at a meal: ye run every man unto his own house. Ask a child what happens when everyone builds alone.
At the end of the week, answer three questions to the person who is asking. Did anything clash? Was it caught early or late? Will you keep the rhythm?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lesson, over a newsletter on Git branching, answered from the Word.`,
    `The hour opened in Haggai 1:4 and 1:9, before any word about code: the shared house first.`,
    `Haggai 1:5 and 1:14: consider your ways, and come back to the one house together.`,
    `1 Corinthians 1:10: the same mind and judgment, not only the same words.`,
    `Matthew 5:24: settle a breach first, and soon.`,
    `What a branch, a merge and the shared line are, in plain words.`,
    `Drift named: the longer a branch stays apart, the more the shared line moves under it.`,
    `The two conflicts: the one Git stops on, and the semantic one that merges cleanly and still breaks.`,
    `Why green tests on each branch prove nothing about the merged whole.`,
    `Integrate small and often, at least daily where you can.`,
    `Keep the shared line fit to ship, so an urgent fix walks the same road (Haggai 1:14).`,
    `Fix upstream first, then carry the fix (Haggai 1:8).`,
    `Our own house measured: six shared files in conflict on one waiting lesson branch, then the root fixed: one lesson to a line, and each new week a file of its own.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, by whom all things consist (John 1:29; Colossians 1:17).`,
    `The established, the reported, the measured and the still open told apart in every reader place, with a dated re-review.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: '1 Corinthians 1:10',
      title: 'The church cookbook',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A church decided to make a cookbook for its fiftieth anniversary. Six women each took a chapter home: breads, soups, sides, meats, desserts and the big dishes for funerals and weddings. They agreed to bring everything back in the spring.
In January the woman who kept the master copy changed every recipe to list the oven heat first and the cooking time second, because the printer asked for it. She told the two women she saw at choir. The other four kept writing the old way at home.
In the spring every chapter came back neat and complete, and the pages fit together without a gap. At the proof reading a young man read the funeral chapter aloud and stopped. One casserole said to bake at forty for three hundred and fifty. Nobody laughed for long, because it was in nine recipes.
After that they met for twenty minutes every Wednesday. Each woman said what she had changed that week, and they read one page from each chapter together. The cookbook came out in the fall, and every number was in the right place.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Haggai 1:9',
      title: 'The fix that was not carried home',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A small clinic paid a local programmer to keep its appointment system running. The clinic ran an older version while the programmer built the next one on the shared main line.
One winter a patient's reminder went out for the wrong day, and she missed a follow-up she needed. The programmer found the cause that night: a date was read in the wrong time zone. He fixed it in the clinic's older version, tested it there, and went to bed relieved. He meant to copy the fix into main the next week. A busy month went by.
In the spring the clinic moved to the new version. It was faster and cleaner, and the old bug came with it, because main had never received the fix. Two more patients missed appointments before anyone connected it to the winter.
The programmer changed one habit after that. Every fix went into main first, with a test that would fail if the bug ever returned, and only then was it carried back to the older version. He told the clinic manager that the winter fix had been real. It had simply never been brought home.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'In Haggai 1:9, why did the people’s labor come to so little?',
        options: ['They did not work hard enough', 'Every man ran to his own house while the shared house lay waste', 'The weather was bad'],
        answer: 1,
        explain:
          'Haggai 1:9 names the cause: the house they shared lay waste, and every man ran unto his own house. The fault was where the work went, not how hard they worked.',
      },
      {
        q: 'What did the people do after Yahweh said, Consider your ways?',
        options: ['Each tried harder at home', 'They came and did work together in the one house', 'They gave up'],
        answer: 1,
        explain: 'Haggai 1:14 records that the remnant came and did work in the house. The remedy was returning to the shared work, not more private effort.',
      },
      {
        q: 'What does 1 Corinthians 1:10 add beyond speaking the same thing?',
        options: ['Nothing more is needed', 'Being joined together in the same mind and the same judgment', 'Speaking louder'],
        answer: 1,
        explain:
          'Paul asks for the same mind and the same judgment, not only the same words. Words can agree while meanings divide, which is exactly how a semantic conflict works.',
      },
      {
        q: 'What is a branch, in plain words?',
        options: ['A private copy of the shared code that one person works on apart', 'A backup that never changes', 'A list of bugs'],
        answer: 0,
        explain:
          'A branch is a copy of the shared line where work can happen without disturbing others. A merge brings it home, and that is where the cost of staying apart shows up.',
      },
      {
        q: 'Why does a branch get harder to merge the longer it stays apart?',
        options: ['Git gets tired', 'The shared line keeps changing while it is away, so it drifts further', 'Branches expire'],
        answer: 1,
        explain: 'Others keep merging, renaming and fixing on the shared line. Every day apart adds drift that must be reconciled when the branch comes home.',
      },
      {
        q: 'One person renames a function; another adds a call to its old name on a different branch. What happens?',
        options: [
          'Git stops and warns about a conflict',
          'Git merges both with no warning, and the build fails: a semantic conflict',
          'Git fixes the name automatically',
        ],
        answer: 1,
        explain:
          'Neither touched the same lines, so Git merges both cleanly. The text fits and the meaning does not, and only a test run on the merged code catches it.',
      },
      {
        q: 'Why do passing tests on each branch alone not prove the branches work together?',
        options: [
          'Because tests are always wrong',
          'Because a conflict in meaning only appears once the branches are merged and tested as a whole',
          'Because branches cannot be tested',
        ],
        answer: 1,
        explain: 'Each branch is tested against its own picture of the shared line. Only the merged whole shows whether the pieces still agree.',
      },
      {
        q: 'What does integrating small and often do?',
        options: ['Keeps each merge small, so drift is small and a break is easy to trace', 'Makes conflicts impossible', 'Removes the need for tests'],
        answer: 0,
        explain: 'A day of drift is easy to reconcile and its cause is fresh. Settle it first, and soon, is the order Jesus gave in Matthew 5:24.',
      },
      {
        q: 'What does fixing upstream first mean for a team that supports older versions?',
        options: ['Fix only the oldest version', 'Fix the bug on main with a test first, then carry the fix to each older release', 'Never fix older versions'],
        answer: 1,
        explain: 'A fix made only in an old release is lost in the next one, because main never received it. The shared house first, as in Haggai 1:8.',
      },
      {
        q: 'What did the trial merge in our own house show?',
        options: [
          'The lesson itself had broken',
          'Six shared files were in conflict while the lesson’s own file merged cleanly; three are now settled without a hand and three still wait',
          'Nothing conflicted',
        ],
        answer: 1,
        explain:
          'The work was sound; the shared files around it had moved. The resolver rebuilds generated files from the merged lessons instead of picking a side, and the last three are still open and dated.',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Haggai 1:4 and Haggai 1:9 aloud before you say one word about code. Then ask the room: in the shared work of your life, what lies waste while each of us builds our own?
MINUTES 0 TO 12 - THE HOUSE THAT LAY WASTE. Haggai 1:4 and 1:9: the shared house first. Haggai 1:5 and 1:14: consider your ways, and come back together. 1 Corinthians 1:10: the same mind, not only the same words. Matthew 5:24: settle a breach first, and soon.
MINUTES 12 TO 24 - BRANCH, MERGE AND DRIFT. What the shared line is, what a branch is, and why time apart costs.
MINUTES 24 TO 36 - THE TWO CONFLICTS. The one Git stops on, and the semantic one that merges cleanly and still breaks. Why green branches prove nothing about the merged whole.
MINUTES 36 TO 48 - THE HABITS. Integrate small and often. Keep the shared line fit to ship. Fix upstream first. Choose the simplest method your releases need.
MINUTES 48 TO 60 - OUR HOUSE AND HIS HAND. The trial merge: six shared files; then the root fixed, each new week a file of its own. The gate that catches what a clean merge cannot. The bright line. John 1:29, John 3:16, Hebrews 1:8 and Colossians 1:17. Give the five habits and the week's assignment.
WHAT NOT TO DO. Do not teach feature flags or the difference between deploying and releasing here; week twenty-five does that. Do not present the newsletter's preferences as settled law; they are its counsel. Do not shame anyone for a branch that drifted; the point is the rhythm, not the blame. Do not let the machinery stand over the Word; the Word frames the hour.`,
    talkingPoints: [
      `Is it time for you, O ye, to dwell in your cieled houses, and this house lie waste? (Haggai 1:4)`,
      `Ye run every man unto his own house (Haggai 1:9).`,
      `Consider your ways (Haggai 1:5).`,
      `They came and did work in the house (Haggai 1:14).`,
      `The same mind and the same judgment, not only the same words (1 Corinthians 1:10).`,
      `First be reconciled, and then come (Matthew 5:24).`,
      `Starting a branch is free; bringing it home is the cost.`,
      `A clean merge proves the words fit, not that the meanings agree.`,
      `Test the merged whole, not only your branch.`,
      `Keep the shared line fit to ship, so an urgent fix walks the same road.`,
      `Fix upstream first; build the house (Haggai 1:8).`,
      `The Lamb of Yahweh, by whom all things consist (John 1:29; Colossians 1:17).`,
    ],
    discussionPrompts: [
      `What shared work in your life lies waste while each person builds their own?`,
      `In Haggai 1, was the problem effort or direction, and how do you know?`,
      `When have two people used the same word and meant different things?`,
      `How long does your part of a shared job usually stay apart before it rejoins the whole?`,
      `Where would a fix you made be lost because it never reached the shared copy?`,
      `How does 1 Corinthians 1:10 keep a clean merge in its place?`,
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
console.log(`sov115: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov115: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov115: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov115: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov115: refusing to splice a lesson that fails the four-band ladder');
}

// -----------------------------------------------------------------------------
// Write the week as its own file (DR-1830). Earlier fill scripts spliced the
// week into sovereign-ai-class.js and edited five shared lines with it; a new
// week is now app/src/lib/sovereign-ai-lessons/<id>.js and edits nothing shared.
// HELD lists the lower weeks still open as PRs or reserved on origin when this
// week was written; each discharges itself when its week arrives.
// -----------------------------------------------------------------------------
const catalogSrc = readFileSync(CATALOG, 'utf8');
if (catalogSrc.includes(`"${ID}"`)) throw new Error(`sov115: ${ID} is still spliced into the class file; remove it there first (DR-1830)`);
const written = writeSovLessonFile({
  module: filled,
  added: '2026-12-08',
  held: [112, 113, 114],
  header: `// ${ID} (DR-1802). Week 115, built by scripts/sov115-fill.mjs; every verse filled from\n// app/public/bible/kjv, the four-band ladder measured before writing. Do not hand-edit:\n// change the generator and run it with --rebuild.`,
  rebuild: process.argv.includes('--rebuild'),
});
if (!written.formatted) throw new Error(`sov115: ${written.rel} was written but not formatted (${written.reason})`);

const refs = filled.anchor.ref
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);
for (const r of refs) verseText(r);
console.log(`sov115: wrote ${written.rel}`);
console.log(`sov115: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
