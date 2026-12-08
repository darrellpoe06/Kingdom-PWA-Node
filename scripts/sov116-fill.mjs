// =============================================================================
// sov116-fill - build Sovereign A.I. week 116 and splice it into the catalog
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:Acts 20:29}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded a daily A.I. newsletter (the
// issue dated 2026-12-06) into the lesson lane with ONE WORD above it: Lessons.
// Gmail thread `1a2510d7c7611f3e`. Built 2026-12-08. Links, images, sponsor
// blocks, the tools lists, the trivia and poll, and the publisher's address
// were removed before it reached this lane.
//
// THE NUMBER. Weeks 104 to 115 are each held on origin (reserve/sov104..
// sov115), most with an open pull request. This week reserved reserve/sov116
// with an empty lease and records 104..115 in HELD_IN_FLIGHT
// (sovereign-ai-class.test.js), the convention that gate documents.
//
// ONE TEACHING, ONE LESSON (DR-0610). lesson-already-built.mjs --thread found
// nothing. The issue held several stories; the intake session's note named the
// ones already taught or building (the chip hearing, the encryption upgrade,
// the music payout cut, and the skill of the day, which week 22 and week 112
// cover). This week takes the lead story only. Its neighbors, DECLARED in the
// lesson and not re-taught: pm15 (Project Management) teaches sitting where
// the people sit, the oldest form of forward-deployed work; spm10 (Software
// Project Management) teaches the handover runbook a stranger can run; week 20
// teaches the tool that forgets. What none of them teaches, and this week
// does: the person who knows the work turns their judgment into the tool's
// rule, including the rule to ask before advising, and the real test comes
// after the helper leaves, when the people of the field must catch the NEW
// kind of mistake no one wrote down.
//
// WORD FIRST (DR-0127 / DR-0282). Acts 20:29 and Acts 20:31 frame the hour
// before a word about software; Acts 20:29-32 is quoted by no earlier week of
// this course. Isaiah 28:24, 28:26 and 28:29 carry the farmer's discretion,
// taught by Yahweh; Proverbs 20:5 the counsel drawn out; Hebrews 13:5 the One
// who never leaves.
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). ESTABLISHED, stated plainly:
// a rule covers only the cases its writers foresaw; a check catches only what
// it was written to catch; an answer can read well and still be wrong in a way
// only someone who knows the field will see. REPORTED, the newsletter's own
// account (a forwarded source, trust but verify): the foundation's commitment
// and program, its three examples, the other firms' versions, and its own take
// that the test comes after the two years. Every figure is newsletter-reported
// and none was checked against a primary source. MEASURED in this repository
// on 2026-12-08 at origin/main c2fc58a: 2,221 test files in app/src/__tests__;
// adversary-is-never-capitalized.test.js records that the rule had no machine
// check and that the check, once built, found twelve live violations in
// shipped lesson content, all one unlisted slip (a sentence that began with
// the name); CLAUDE.md records that the helper's memory does not carry over
// and is loaded first in every session for that reason. STILL OPEN: no
// recorded drill in which the house's own people, with no A.I. helper in the
// room, find and fix a new kind of mistake. re-review: 2027-01-19.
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
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov116: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov116: reference does not resolve in the corpus -> "${r}"`);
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

const WEEK = 116;
const ID = 'sov116-therefore-watch-when-the-helper-leaves';
const TITLE = 'Therefore watch - when the helper leaves, the people who know the work must keep the tool and catch the new mistake';

// -----------------------------------------------------------------------------
// The sentences every reader place must carry, so a reader who reads ONE band
// still gets the tiers, the house finding and the date (DR-0795).
// -----------------------------------------------------------------------------
const REVIEW = 're-review: 2027-01-19';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. ESTABLISHED, and stated plainly: a rule covers only the cases its writers foresaw; a check catches only what it was written to catch; and an answer can read well and still be wrong in a way only someone who knows the field will see. REPORTED by the newsletter, a forwarded source we read as a lead and not as the citation: the foundation's hundred-million-dollar commitment, the two-year engineering jobs, the thirty invited organizations, the three examples and their numbers, the other firms' programs, and the newsletter's own take that the test comes after the two years. None of those figures was checked against a primary source here. MEASURED in our own files: more than two thousand two hundred test files guard this app; the rule that the adversary's names are never capitalized once had no machine check, and the check, when it was built, found twelve live slips in shipped lessons, all of one shape no one had listed. STILL OPEN: this house has no recorded drill in which its own people, with no A.I. helper in the room, find and fix a new kind of mistake. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. Some things are sure. A rule only knows the cases people thought of. A check only finds what it was made to find. A news letter told us about helpers sent to charities. We did not check its numbers ourselves. We looked at our own app too. It has more than two thousand test files. One rule had no check for a long time. When we made the check, it found twelve mistakes! They were all one kind nobody had listed. Some things are still open. We have not yet tried fixing a new mistake with no A.I. helper in the room. We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Sure: a rule only covers the cases its writers thought of, and a check only catches what it was built to catch. Reported by the newsletter, and not checked by us against the original: the hundred million dollars, the two-year jobs, the thirty groups, and the three examples. Measured in our own files: more than two thousand two hundred test files guard this app, and when one long-standing rule finally got a machine check, it found twelve slips already shipped, all of one kind nobody had listed. Still open: we have never run a practice where our own people fix a new kind of mistake with no A.I. helper. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Established: a rule covers only foreseen cases; a check catches only what it targets; a fluent answer can still be wrong in ways only a field expert sees. Reported by the newsletter, unverified by us: the hundred million dollars, two-year roles, thirty invited groups, the three examples and their numbers. Measured in our repo: over two thousand two hundred test files; one rule with no machine check, and a check that found twelve shipped slips of one unlisted shape. Still open: no recorded drill of our people fixing a new kind of mistake without an A.I. helper. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. That a rule covers only the cases its writers foresaw, that a check catches only what it was written to catch, and that an answer may read well and still be wrong in a way only one who knows the field will notice, are established. The foundation's commitment of a hundred million dollars, the two-year positions, the thirty invited organizations, the three examples with their figures, and the newsletter's own judgment that the test comes after the two years, are reported by the newsletter, a forwarded source read here as a lead rather than as the authority, and none of those figures was checked against a primary source. What this lesson says of the house is traced to its own files: more than two thousand two hundred test files guard the app, and one standing rule that long had no machine check was found, when the check was built, to have been broken twelve times in shipped lessons, every time in one shape no one had listed. Whether the house's own people could find and repair a new kind of mistake with no A.I. helper present has never been tried in a recorded drill, and that remains among the open questions. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - when a teacher or a coach moves away, who keeps what they taught going - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, Acts 20:31. Children, ask your mother, your father or a grandparent about a time someone who had helped them left, and what they had to learn to do alone; hear the whole of it before you reply, then retell their story back to them in your own words. Then ask a friend this: what do we lean on a helper for that we could not fix if they left tomorrow. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - if your coach moved away, how would the team still play well - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, Acts 20:31. Children, ask your mom or your dad or your grandma or your grandpa about a helper who moved away. What did they have to learn to do alone? Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: who helps us, and could we keep going if they left. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - what is one thing you only know how to do because someone always does it with you - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, Isaiah 28:26. Children, ask your mom, your dad or a grandparent about a time they caught a mistake because they knew the work well; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: what would we do if our helper left and something new went wrong. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - which app or tool do you use every day that you could not fix or replace if it changed tomorrow - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, Acts 20:29. Children, ask your mom, your dad or a grandparent about a time they noticed something was wrong that nobody else noticed, and how they knew; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: what do we know well enough to spot a wrong answer that looks right. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - who taught you the thing you are best at, and could you still do it if they were gone - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Acts 20:32. Children, ask your parents or your grandparents about a trade or a skill they learned beside someone who later moved on, and what they had to learn to watch for alone; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: what in our own work would break quietly if the one who built it left. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson. The Word opens it, and no word about software stands above
// that frame.
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a daily A.I. newsletter into this lane with ONE WORD typed above it: Lessons. Its lead story was about helpers sent to sit inside charities and build their tools with them. Its sponsor blocks, its lists of products and its links are left out; the teaching needs none of them. The issue's other stories are taught in other weeks or left for another day.`,
  `THE WORD FIRST, ON THE SHORE AT MILETUS. Paul had spent three years in Ephesus, teaching in public and from house to house. Now he was leaving for Jerusalem, and he knew he would not see them again. So he did not call for another traveling helper. He sent for the elders of the church at Ephesus, the men of that place, the ones who would stay, and he met them at Miletus. First he told them whose the flock was: {{kjv:Acts 20:28}} Then he told them plainly what would happen when he was gone: {{kjv:Acts 20:29}}
And the danger would not only come from outside. A new error would rise from among their own number, one he could not list for them in advance: {{kjv:Acts 20:30}}
So his charge was one word, and it was theirs to keep, not his: {{kjv:Acts 20:31}} Three years of teaching was the preparation. The watching was the test, and it began after he left. And he did not leave them leaning on himself. He left them leaning on Yahweh and on His Word: {{kjv:Acts 20:32}}
Isaiah adds who it is that knows a field. The farmer does not plow all day for nothing: {{kjv:Isaiah 28:24}} He knows when to stop breaking the ground and what to plant where, and Isaiah says where that knowledge came from: {{kjv:Isaiah 28:26}} {{kjv:Isaiah 28:29}} The discretion of a person who knows the work is not a small thing to be routed around. It is taught.
And Solomon tells the one who comes in from outside what his work is with such a person: {{kjv:Proverbs 20:5}}
Those pictures carry this whole lesson. The helper's real work is to prepare the people who stay. The knowledge of the field belongs to the people of the field, and it is drawn out, not replaced. And the test comes after the helper leaves, when something new goes wrong that nobody wrote down, and the people who stayed must watch.`,
  `WHAT THE NEWS REPORTED. The newsletter reports that a foundation tied to one of the large A.I. companies committed one hundred million dollars to a program that pays for two-year engineering jobs inside charities. As the newsletter tells it, the foundation screens the candidates and pairs them with mentors, but the charity makes the hire, decides what the engineer works on, and may use A.I. models from any company. Thirty organizations were invited to host the first group. It gave three examples already running. A farm advice service that uses local weather and soil data has reached, it reports, three million farmers in six countries, and engineers helped it ask follow-up questions when a farmer's voice message or photo is unclear. A service drafts case notes for corrections staff, with reviewers checking for mistakes that could affect someone's housing or supervision. And a multilingual messaging assistant gives parents and preschool teachers in India activities for early language and math. The newsletter notes that other firms run their own versions: some lend their own staff to civic teams for a few months, and one trains engineers who go back to lead a real project inside their own organizations. The industry has a name for this way of working: forward-deployed engineering. All of this is the newsletter's report. We did not check its figures against the original announcements.`,
  `TURNING JUDGMENT INTO A RULE. The newsletter gives one small picture that holds the whole method. A farmer sends a photo of a yellow leaf. Does the A.I. know enough to give advice, or should it first ask when the leaves started turning? The engineer cannot answer that. The farmer can. Someone who knows crops knows that the same yellow leaf means one thing in the first week and another thing after a month of rain. So the engineer's job is Proverbs 20:5: to draw out the counsel that is already in the farmer, and then to write it down as a rule the software can follow. When the photo alone cannot tell, ask first, then advise. That is the farmer's discretion from Isaiah 28:26 made into a rule. Notice what kind of rule it is. It is not a rule about crops. It is a rule about when the tool does not know enough, and must ask instead of answer. Those rules come from people who know the work, because only they know where the easy answer is wrong.`,
  `THE TEST COMES AFTER THE HELPER LEAVES. Here the newsletter's own take is worth keeping as its own: for the charity, the test comes after the two years are up. When the rules change, or the A.I. makes a new kind of mistake, knowing the field well enough to spot what went wrong and how to fix it becomes the value. That is Acts 20:29 and 20:30 in a new trade. The old mistakes were written down while the helper was there, and rules were made for them. The new one was not. It may arrive from outside, when a law or a season changes. Or it may rise from inside, from the tool's own rules meeting a case nobody pictured. Either way, a rule cannot catch a mistake it was never told about. Only a person who knows the field recognizes an answer that reads well and is still wrong: a case note that is neat and clear and carries the wrong date for a hearing, or crop advice that is sound for one soil and harmful for the soil in front of you. That is why Paul's charge was to the elders who stayed. Therefore watch. {{kjv:Acts 20:31}}`,
  `A TOOL YOUR PEOPLE CANNOT KEEP IS NOT YOURS. This whole course asks one question: where should our most important A.I. actually run, and who holds it. A tool your own people cannot correct is a tool you rent, even if you paid to build it. If only the helper who left can explain why it says what it says, you are renting from a memory that walked out the door. So before the helper leaves, three things must already be true. One: the rules are written in plain words that the people of the field can read and change, not only in code that one person understood. Two: someone who knows the work reviews real answers from the tool on a set day, not only when there is a complaint. Three: when a new kind of mistake turns up, there is a known road to fix it, turn the fix into a new rule, and add a check so the same mistake cannot return quietly. And the last proof is simple. Before the helper goes, let the people do those things once while the helper only watches.`,
  `OUR OWN HOUSE, MEASURED, NOT PAINTED. This house is built with an A.I. helper, and that helper leaves at the end of every working session. It does not carry its memory into the next one. The house's own binding rules say so, and that is why those rules are written in one file that is loaded first, every time. Darrell is the one who knows the work: the Word, the family, and the people this app serves. His judgment is turned into rules the software follows, and more than two thousand two hundred test files now guard this app.
One example, traced to its file, shows the whole pattern. A binding rule of this house says the adversary's names are never capitalized. The rule was right and it was written down, but for a time it had no machine check; it was kept by memory. When the check was finally built, it found twelve live slips already shipped in lessons, and every one had the same shape: a sentence that happened to begin with the name, so ordinary sentence capitals carried it through. Nobody had listed that shape. The rule did not catch it; a person who knew the rule did, and then the fix became a check that runs on every change. That is the cycle this lesson teaches: the field knower spots the new mistake, and the fix becomes a rule and a check.
And here is what is still open. This house has never recorded a drill in which its own people, with no A.I. helper in the room, find and fix a new kind of mistake. That is the very test this lesson says matters most, so it is named here, and it is dated.`,
  `WHAT IS NEW HERE. One teaching, one lesson. The Project Management course already teaches sitting where the people sit, the oldest form of this way of working, and this week does not teach it again. The Software Project Management course teaches the handover runbook that a stranger can run. Week twenty of this course teaches the tool that forgets. This week takes up what none of them does: the person who knows the work turning their judgment into the tool's rules, including the rule to ask before advising, and the test that comes after the helper leaves, when the people of the field must catch the new mistake nobody wrote down.`,
  `THE BRIGHT LINE. Every helper leaves. Engineers move on, mentors finish, and even Paul sailed away from Miletus. A rule cannot love the farmer, and a check cannot watch. No tool can keep a field by itself. The watching is a human charge, given to the people who stay. And they are not left alone in it, because there is One who does not leave: {{kjv:Hebrews 13:5}} Paul did not commend the elders to his own notes. He commended them to Yahweh and to the Word of His grace. We keep our tools with Knowledge and Understanding, and we hold them in Wisdom and Love, because the people the tool serves are His.`,
  `IT IS HIS HAND. The One who never leaves is not a helper on a two-year term. He is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands for ever, {{kjv:Hebrews 1:8}} the One by whom all things consist. {{kjv:Colossians 1:17}}`,
  `FIVE THINGS FOR THE HOUSE. One: put the person who knows the work beside the builder from the first day. Two: write their judgment down as plain rules, including when the tool must ask before it advises. Three: have someone from the field review real answers on a set day. Four: when a new kind of mistake appears, fix it, then turn the fix into a rule and a check. Five: before the helper leaves, let the people do three and four on their own while the helper only watches.`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
WHO SENT THIS. Darrell sent us a news letter about computer helpers. He wrote one word on top. The word was Lessons. The letter told about helpers who go to work with people for a while. Then the helpers leave. What happens next?
THE WORD FIRST. Paul taught the church in a city for three years. Then he had to go away. He called the leaders who would stay. He told them to take care of the flock. {{kjv:Acts 20:28}} He told them trouble would come after he left. {{kjv:Acts 20:29}} Some new trouble would even start from inside. {{kjv:Acts 20:30}} So he said, watch! {{kjv:Acts 20:31}} Then he gave them to Yahweh and to His Word. {{kjv:Acts 20:32}}
Isaiah tells about a farmer. A farmer does not dig all day long. {{kjv:Isaiah 28:24}} He knows what to do and when. Who taught him? Yahweh did! {{kjv:Isaiah 28:26}} {{kjv:Isaiah 28:29}}
And a wise helper asks good questions. He draws out what a person knows, like water from a well. {{kjv:Proverbs 20:5}}
So here are three good rules. A good helper gets people ready to keep going. The people who do the work know the most about it. And after the helper leaves, they must watch.
WHAT THE NEWS SAID. The news letter said a big group gave money to charities. Charities are groups that help people. The money pays for computer helpers for two years. One farm helper on a phone answers farmers. The letter says it has helped three million farmers. We did not check these numbers ourselves.
THE YELLOW LEAF. Here is a story from the letter. A farmer sends a photo of a yellow leaf. Should the computer give advice right away? Or should it ask a question first? Maybe it should ask, when did the leaves turn yellow? The computer helper does not know. But the farmer knows! So the farmer tells the helper. The helper writes a rule for the computer. The rule says, if you can not tell from the photo, ask first. That is how the farmer's know-how goes into the tool.
WHEN THE HELPER LEAVES. After two years, the helper goes home. Then one day, the tool makes a brand new kind of mistake. Nobody wrote a rule for it. Who will see it? Not the helper. He is gone. The farmer will see it, because the farmer knows the field. Then the farmer fixes it and makes a new rule. That is why Paul said, watch. {{kjv:Acts 20:31}}
GRANDMA'S GARDEN. Here is a story you might know. A girl helps her grandma in the garden all summer. Grandma knows every plant. She knows when to water and when to wait. She knows which bugs are good and which bugs are bad. Every day the girl asks, why? And Grandma tells her. The girl writes it all in a little book. Then Grandma goes away on a long trip. One day the girl sees new spots on the tomato leaves. The book does not say anything about spots! But the girl has watched all summer. She knows how a healthy leaf looks. So she sees that this is wrong. She asks a neighbor and finds out what to do. Then she writes the new thing in the book. When Grandma comes home, the garden is still green. That is what a good helper does. She gets you ready to keep going without her.
IT MUST BE YOURS. If only the helper can fix your tool, it is not really yours. So before the helper leaves, three things must be ready. The rules are written in plain words. Someone who knows the work checks the tool on a set day. And there is a way to fix a new mistake and make a new rule. Then let the people try it once while the helper just watches.
OUR OWN HOUSE. Our app is built with a computer helper too. And it forgets everything after each work time! So our rules are written down, and it reads them first every time. Darrell knows the work best. His rules become checks. We have more than two thousand test files. One rule says the names of the enemy are never written with a big letter. For a long time no check looked for it. When we made the check, it found twelve mistakes! They were all one kind nobody had thought of. A person who knew the rule found them, and now a check keeps watch. We still have not tried fixing a new mistake with no computer helper in the room. That is still open.
YAHWEH NEVER LEAVES. Every helper leaves some day. A tool can not love the farmer, and no tool can keep a field all by itself. But Yahweh says He will never leave us. {{kjv:Hebrews 13:5}}
JESUS IS THE LAMB. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} The Father gave His Son because He loves us. {{kjv:John 3:16}} His throne lasts forever. {{kjv:Hebrews 1:8}} He holds everything together. {{kjv:Colossians 1:17}}
FIVE THINGS TO DO. Put the helper beside the one who knows the work. Write the rules in plain words, and teach the tool to ask first. Check the tool on a set day. Turn each new mistake into a new rule. Practice without the helper before the helper leaves.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
WHO SENT THIS. Darrell forwarded a daily A.I. newsletter with one word on top: Lessons. Its main story was about engineers sent to work inside charities for two years, building tools with the people there. Under it sits a question for every tool you lean on. What happens after the helper leaves?
THE WORD FIRST. Paul taught in Ephesus for three years. When he had to leave, he called the elders who would stay and met them at Miletus. He told them who the flock belonged to: {{kjv:Acts 20:28}} Then he warned them what would come after he was gone: {{kjv:Acts 20:29}} And some of the trouble would rise from inside, a new kind he could not list for them ahead of time: {{kjv:Acts 20:30}}
So he gave them one job: {{kjv:Acts 20:31}} And he did not leave them leaning on him. He left them leaning on Yahweh and on His Word: {{kjv:Acts 20:32}}
Isaiah adds something about people who know their work. A farmer does not just plow forever: {{kjv:Isaiah 28:24}} He knows what to plant and when, and Yahweh is the One who taught him: {{kjv:Isaiah 28:26}} {{kjv:Isaiah 28:29}}
And Solomon says the wise helper draws out what someone already knows: {{kjv:Proverbs 20:5}}
Three ideas to hold: a good helper gets the people who stay ready, the people who do the work know it best, and the real test comes after the helper leaves.
WHAT THE NEWSLETTER REPORTED. The newsletter says a foundation tied to a big A.I. company put one hundred million dollars into paying for two-year engineering jobs at charities. The charity does the hiring and decides the work. One example is a farm advice service that, it reports, has reached three million farmers in six countries. Another drafts case notes for staff in the justice system, with people checking for mistakes. The industry calls this forward-deployed engineering. Those numbers are the newsletter's; we did not check them.
THE YELLOW LEAF. The newsletter's best example is small. A farmer sends a photo of a yellow leaf. Should the A.I. give advice right away, or first ask when the leaves started turning? The engineer does not know. The farmer does, because a yellow leaf in week one means something different from a yellow leaf after a month of rain. So the engineer draws that out of the farmer and writes it as a rule: if the photo alone cannot tell, ask first. It is a rule about when the tool does not know enough. Only someone who knows the field can write it.
AFTER THE HELPER LEAVES. The newsletter's own take: the real test comes after the two years. Some day the A.I. will make a new kind of mistake that nobody wrote a rule for. The engineer is gone. Only someone who knows the field will notice an answer that sounds great and is still wrong, like a neat case note with the wrong court date. That person spots it, fixes it, and turns the fix into a new rule. Therefore watch. {{kjv:Acts 20:31}}
IF YOU CANNOT FIX IT, IT IS NOT YOURS. This course keeps asking who really holds your tools. If only the helper who left can fix yours, you are renting it from a memory. So before the helper leaves, three things must be ready: rules written in plain words the field people can change, someone from the field checking real answers on a set day, and a clear road for turning a new mistake into a new rule and a check. Then practice it once while the helper only watches.
WHY THIS IS EASY TO MISS. While the helper is around, everything feels fine. Questions get answered fast, and fixes happen the same day. Nobody notices that only one person knows why the tool works the way it does. The problem stays hidden until the day the helper is gone and something new goes wrong. Then everyone looks at each other. That is why the practice run has to happen before the goodbye, not after it. It is like learning to drive. You do not wait until your parent is out of the car to find out if you can park. You practice with them sitting next to you, saying nothing, while you do it yourself. Paul did the same thing for three years. He taught them night and day, so that when he left, they already knew how to watch.
YOUR SCIENCE TEAM. Picture a club that builds a robot with a college student's help for one season. She writes the code and everyone cheers. Then she graduates. The next season a new rule changes the field size, and the robot starts crashing into the wall. If the club only watched her work, they are stuck. If she had them write the rules with her and fix one bug themselves, they find it in an afternoon.
OUR OWN HOUSE. Our app is built with an A.I. helper, and it forgets everything at the end of each session. So the house rules are written in one file it reads first, every time. Darrell knows the work, and his judgment becomes rules and checks. More than two thousand two hundred test files guard the app now. One rule says the adversary's names are never capitalized. For a while no machine checked it. When a check was finally built, it found twelve slips already shipped, all the same shape: a sentence that began with the name. Nobody had listed that. A person who knew the rule caught it, and now a check watches every change. Still open: we have never run a practice where our own people fix a new kind of mistake with no A.I. helper.
THE BRIGHT LINE. Every helper leaves. A tool cannot love the people it serves, and no tool can keep a field on its own. The watching belongs to the people who stay, and they are not alone, because Yahweh does not leave: {{kjv:Hebrews 13:5}}
IT IS HIS HAND. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne lasts forever, {{kjv:Hebrews 1:8}} the One who holds all things together. {{kjv:Colossians 1:17}}
FIVE THINGS. Put the person who knows the work beside the builder. Write their judgment as plain rules, including when to ask first. Have someone from the field check real answers on a set day. Turn every new mistake into a new rule and a check. Practice it without the helper before the helper leaves.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
WHO SENT THIS. Darrell forwarded a daily A.I. newsletter with one word: Lessons. Its lead story covered engineers embedded in charities for two years to build their tools. Strip away the money and the names, and one question is left. What happens to a tool after the helper who built it leaves?
THE WORD FIRST. Start at Miletus. Paul spent three years in Ephesus, then had to go. He did not send for another traveling teacher. He called the elders who would stay, and named whose flock it was: {{kjv:Acts 20:28}} Then he named what would happen after he left: {{kjv:Acts 20:29}} Not every danger would come from outside. Some would rise from within, a new error he could not list ahead of time: {{kjv:Acts 20:30}}
His charge: {{kjv:Acts 20:31}} Three years was the prep. The watching was the test. And he commended them to Yahweh and His Word, not to himself: {{kjv:Acts 20:32}}
Isaiah adds the farmer. He does not plow forever: {{kjv:Isaiah 28:24}} He knows what goes where and when, and Yahweh taught him: {{kjv:Isaiah 28:26}} {{kjv:Isaiah 28:29}}
And Proverbs gives the outsider's job: draw that knowledge out. {{kjv:Proverbs 20:5}}
So: the helper prepares the people who stay, field knowledge belongs to the field, and the test starts when the helper leaves.
THE REPORT. Per the newsletter: a foundation tied to a major A.I. company committed one hundred million dollars to fund two-year engineering roles at charities. The charity hires and sets the work, and may use any company's models. Examples it gives: a farm advice service reaching, it says, three million farmers across six countries; case-note drafts for corrections staff with human reviewers; a messaging assistant for parents and preschool teachers in India. The industry term is forward-deployed engineering. Those figures are reported, not checked by us.
JUDGMENT INTO RULES. The newsletter's example: a farmer sends a photo of a yellow leaf. Advise now, or first ask when the yellowing started? The engineer cannot know. The farmer can, because timing changes the diagnosis. So the engineer draws it out and encodes it: if the photo is not enough, ask before advising. That is a rule about the tool's own limits, and only a domain expert can write it well.
THE REAL TEST. The newsletter's own take: the test comes after the two years. Eventually the model makes a new kind of mistake, or the rules of the field change. No existing rule covers it, because nobody foresaw it. The engineer is gone. Only someone who knows the field will catch output that reads fine and is wrong: a clean case note with the wrong hearing date, crop advice right for one soil and wrong for this one. They catch it, fix it, and encode the fix. Therefore watch. {{kjv:Acts 20:31}}
OWNERSHIP. This course's core question is who actually controls your A.I. If only the departed engineer can explain or fix the tool, you do not own it; you rent it from someone's memory. Before the helper leaves: rules in plain language the field can edit, scheduled review of real outputs by someone from the field, and a known path from new mistake to new rule to new check. Then a dry run where the team does it and the helper only watches. If the team gets stuck, that is good news: you found the gap while the helper can still answer. Write down what they had to ask, and add it to the plain-word rules before the last day.
A BUILD YOU MIGHT MAKE. Say a friend's older brother helps your class build a homework helper bot for one semester. It answers questions about the reading schedule and due dates. He wires it up, and it works. You and two friends sit in on every session and ask why he set each rule. One rule you add yourselves: if a question names a book the bot has never seen, it asks which class first instead of guessing. Then he leaves for college. In spring the school switches to a new schedule with rotating days. The bot keeps answering, sounding sure, and now half its due dates are off by a day. Nobody outside your class would notice. You do, because you know the schedule. You find the old rule, fix it, and add a test that checks one real date from the new calendar. That is the whole lesson in one semester: the knowers wrote the rules, the test came after the helper left, and the fix became a check.
WHY THIS IS HARD TO SEE. While the helper is around, everything works, so the gap is invisible. Questions get answered fast, fixes land the same day, and nobody notices that only one person knows why. The cost shows up later, all at once, usually on a bad day. That is why the dry run has to happen before the goodbye, not after.
OUR OWN HOUSE. Our app is built with an A.I. helper that loses its memory every session, so the house rules live in one file it loads first. Darrell holds the field knowledge, and his judgment becomes rules and checks: over two thousand two hundred test files. One traced case: a rule says the adversary's names are never capitalized. For a while it had no machine check. When one was built, it found twelve shipped slips, all one unlisted shape: a sentence starting with the name. A person who knew the rule caught it; now a check runs on every change. Still open: no recorded drill where our own people fix a new kind of mistake with no A.I. helper.
THE BRIGHT LINE. Every helper leaves. A rule cannot love the farmer, and no tool can keep a field alone. Watching is a human charge, and the watchers are not alone: {{kjv:Hebrews 13:5}}
IT IS HIS HAND. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands forever, {{kjv:Hebrews 1:8}} the One in whom all things hold together. {{kjv:Colossians 1:17}}
FIVE THINGS. Seat the person who knows the work beside the builder from day one. Write their judgment as plain rules, including when the tool must ask before advising. Schedule someone from the field to review real outputs. Turn every new kind of mistake into a rule and a check. Run it once without the helper before the helper leaves.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
WHO SENT THIS. Darrell forwarded a daily newsletter on artificial intelligence with the single word Lessons written above it. Its leading account concerned engineers placed within charitable organizations for two years to build their tools alongside them. Beneath it lies a question of lasting worth: what becomes of a tool when the helper who built it departs?
THE WORD FIRST. When Paul left Ephesus after three years among them, he did not summon another traveling teacher. He called the elders of that church, the men who would remain, to meet him at Miletus, and reminded them whose the flock was: {{kjv:Acts 20:28}} He told them plainly what his departure would bring: {{kjv:Acts 20:29}} And not every danger would come from without; a new error, which he could not catalogue in advance, would arise among themselves: {{kjv:Acts 20:30}} His charge to them was brief: {{kjv:Acts 20:31}} Three years of instruction were the preparation, and the watching was the trial, which began only when he had gone. Nor did he leave them leaning upon himself; he commended them to Yahweh and to the Word of His grace: {{kjv:Acts 20:32}}
The prophet Isaiah speaks of the husbandman, who does not plow without end: {{kjv:Isaiah 28:24}} He knows what to sow and when, and the prophet names his Teacher: {{kjv:Isaiah 28:26}} {{kjv:Isaiah 28:29}} And Solomon describes the office of one who comes from outside: {{kjv:Proverbs 20:5}}
Three principles follow. The helper's true work is to prepare those who remain. The knowledge of a field belongs to those who labor in it, and is drawn out rather than replaced. And the trial comes after the helper departs.
WHAT WAS REPORTED. The newsletter reports that a foundation associated with one of the large artificial intelligence companies has committed one hundred million dollars to fund two-year engineering positions within charities, the charity making the hire and directing the work, and free to use models from any company. Among its examples are a farm advisory service said to have reached three million farmers in six countries, which was taught to ask follow-up questions when a farmer's message or photograph is unclear, and a service drafting case notes for corrections staff, with reviewers checking for errors that could affect a person's housing or supervision. The industry calls this manner of work forward-deployed engineering. These figures are the newsletter's, and they were not checked here against any original announcement.
JUDGMENT MADE INTO A RULE. The newsletter offers one small illustration that holds the whole method. A farmer sends a photograph of a yellowed leaf. Ought the program to advise at once, or first to ask when the yellowing began? The engineer cannot say; the farmer can, for the same leaf signifies one thing in the first week and another after a month of rain. The engineer's task is therefore to draw out that discretion and set it down as a rule the program can follow: where the photograph alone cannot decide, ask before advising. It is a rule concerning the limits of the tool itself, and none but one who knows the field can frame it well.
THE TRIAL AFTER DEPARTURE. The newsletter's own judgment is that the test comes when the two years are ended. In time the program will err in a new way, or the rules of the field will change, and no existing rule will cover the case, because none foresaw it. The engineer will be gone. Only one who knows the field will recognize an answer that reads well and is nonetheless wrong: a tidy case note bearing the wrong date for a hearing, or counsel sound for one soil and harmful for the soil in hand. Such a person detects it, corrects it, and makes the correction a new rule. Therefore watch. {{kjv:Acts 20:31}}
A TOOL ONE CANNOT KEEP IS NOT ONE'S OWN. This course asks throughout who truly holds the instruments on which a house depends. If only the departed helper can explain or repair a tool, it is held on loan from a memory. Before the helper leaves, therefore, the rules should stand in plain words that the people of the field can read and amend; one who knows the work should review real answers on an appointed day; and there should be a known road from a new error to a new rule and a new check. Then let the people walk that road once while the helper only observes.
AN ILLUSTRATION FROM ORDINARY LIFE. A rural congregation engaged a retired bookkeeper for two years to set its accounts in order. He built a careful ledger, and every report balanced. He kept the reasons for its categories in his own head, and the treasurer was glad to let him. When he moved to be near his daughter, all went well until a new rule changed how designated gifts must be reported. The ledger kept balancing, and for a full year the building fund was quietly reported as general giving. A treasurer who had learned the categories beside him, and had once closed a month alone while he watched, would have seen it in the first statement.
OUR OWN HOUSE. This house is itself built with an artificial intelligence helper, which retains nothing from one working session to the next; for that reason its binding rules are written in a single file that is read first on every occasion. Darrell holds the knowledge of the field, and his judgment is made into rules and checks, of which more than two thousand two hundred test files now stand guard. One case, traced to its file, shows the whole pattern. A standing rule of the house forbids capitalizing the adversary's names. For a season it was kept by memory alone. When a machine check was at last built, it found twelve violations already shipped in lessons, every one of a single shape no one had listed, a sentence that happened to begin with the name. A person who knew the rule perceived it, and the correction became a check that runs upon every change. It remains open whether the house's own people could find and repair a new kind of mistake with no such helper present, for no such drill has been recorded.
THE BRIGHT LINE. Every helper departs, and even the apostle sailed from Miletus. A rule cannot love the farmer, and no tool can keep a field of itself; the watching is a human charge laid upon those who remain. Yet they are not forsaken: {{kjv:Hebrews 13:5}}
IT IS HIS HAND. The Lamb of Yahweh, {{kjv:John 1:29}} the Son whom the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne endures for ever, {{kjv:Hebrews 1:8}} is the One in whom all things consist. {{kjv:Colossians 1:17}}
FIVE THINGS FOR THE HOUSE. Seat the one who knows the work beside the builder from the first day. Set down that judgment as plain rules, including when the tool must ask before it advises. Appoint one from the field to review real answers on a set day. Make every new kind of error a new rule and a new check. Before the helper departs, let the people do these things once while the helper only observes.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a daily A.I. newsletter with ONE WORD typed above it: Lessons. Its lead story, engineers placed inside charities for two years, teaches one thing: what happens to a tool after the helper leaves.
THE WORD FIRST. Acts 20:29 and Acts 20:31 open the hour - Paul, leaving Ephesus, warned the elders who would stay what would come after his departing, and gave them one charge: watch. {{kjv:Acts 20:29}} {{kjv:Acts 20:31}} Isaiah 28:26 says the farmer's discretion is taught by Yahweh, and Acts 20:32 commends the watchers to Him and to His Word.
THE TEACHING. The person who knows the work turns their judgment into the tool's rules, including the rule to ask before advising. The real test comes after the helper leaves, when a new kind of mistake appears that no rule foresaw, and only the people of the field can spot it, fix it, and turn the fix into a new rule and a check.
THE BRIGHT LINE. Every helper leaves; no tool can keep a field by itself; Yahweh does not leave.
THE TIERS. ESTABLISHED: a rule covers only foreseen cases. REPORTED by the newsletter: the foundation's commitment, the two-year jobs, the examples and their numbers, unchecked by us. MEASURED: more than two thousand two hundred test files; one rule whose check, once built, found twelve shipped slips of one unlisted shape. STILL OPEN: no recorded drill of our own people fixing a new kind of mistake with no A.I. helper. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 116, because a tool your own people cannot keep is a tool you rent.
CLOSE. {{kjv:John 1:29}} Jesus, the Lamb of Yahweh and the Eternal Son, is the One by whom all things consist.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 116 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One tool or system you depend on that someone else set up for you. Whether you could spot and fix a new mistake in it if that person left tomorrow. And one thing you will learn to do yourself this month while they are still here. {{kjv:Acts 20:31}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Acts 20:29}} {{kjv:Acts 20:31}} {{kjv:Acts 20:30}} {{kjv:Acts 20:32}} {{kjv:Isaiah 28:26}} {{kjv:Proverbs 20:5}} {{kjv:Hebrews 13:5}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own work.
First, read Acts 20:17-38. Mark who Paul called, how long he had taught them, what he said would happen after he left, and to whom he commended them. Write one sentence on who will keep your work going when you are gone.
Second, read Isaiah 28:23-29. Write down what the farmer knows and where Isaiah says he learned it.
Third, read Proverbs 20:5. Write down one thing a person you work with knows that has never been written down.
And one verification reading, because this course works this way. That a rule covers only the cases its writers foresaw is established. The foundation's program and its numbers are the newsletter's report, not checked here. Our own test count and the twelve slips are measured from our files. Whether our own people could fix a new kind of mistake without an A.I. helper is still open.`,
    plan: `PLAN. Decide four steps before the week starts, and decide who hears them.
One: the tool. Name one tool or system you depend on that someone else built or keeps for you.
Two: the knower. Name the person who knows the work it does best, and write down one judgment of theirs the tool should follow.
Three: the ask. Write one case where the tool should ask a question before it answers.
Four: the drill. Choose one task the helper does for you, and plan to do it yourself once while they watch.
Then name the person who will ask you about all four on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Write the one judgment down in plain words where the people who use the tool can read it.
Check three real answers from the tool against what you know of the work, on a day you set.
Do the drill: one task, on your own, while the helper only watches.
Teach the verse at a meal: therefore watch. Ask a child who keeps things going when a helper moves away.
At the end of the week, answer three questions to the person who is asking. Did you find a wrong answer that looked right? Could you fix it yourself? What rule did it become?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lessons, over a daily A.I. newsletter, answered from the Word.`,
    `The hour opened in Acts 20:29 and 20:31, before any word about software: after my departing, therefore watch.`,
    `Acts 20:30: the new error rises from within, one no list could name in advance.`,
    `Acts 20:32: the watchers commended to Yahweh and to His Word, not to the helper.`,
    `Isaiah 28:24-29: the farmer's discretion is taught by Yahweh, and honored, not routed around.`,
    `Proverbs 20:5: the helper's work is to draw out counsel that is already there.`,
    `What the industry calls forward-deployed engineering, told as the newsletter reported it, with its figures marked unverified.`,
    `The yellow leaf: a rule for when the tool must ask before it advises, written from the field knower's judgment.`,
    `The test comes after the helper leaves: the new kind of mistake no rule foresaw.`,
    `A tool your people cannot keep is a tool you rent: plain rules, field review on a set day, and a road from new mistake to new rule and check.`,
    `Our own house measured: more than two thousand two hundred test files, and one rule whose check found twelve shipped slips of one unlisted shape.`,
    `Named honestly as still open: no recorded drill of our people fixing a new kind of mistake with no A.I. helper.`,
    `Hebrews 13:5: every helper leaves, and He does not.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, by whom all things consist (John 1:29; Colossians 1:17).`,
    `The established, the reported, the measured and the still open told apart in every reader place, with a dated re-review.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Proverbs 20:5',
      title: 'The beekeeper and the question',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A county beekeepers' club got a grant for a young programmer to spend a summer building them a phone helper. Members could send a photo of a frame and get advice. The first version answered everything at once, and it was confident about all of it.
An old beekeeper named Ruth tried it with a photo of a frame full of capped cells and a few scattered empty ones. The helper said the queen was failing. Ruth laughed. It depends what week it is, she said, and whether they just swarmed. Ask me that first.
The programmer sat with her for three afternoons. Every time she said it depends, he wrote down on what. By the end of the summer the helper asked two short questions before it gave any advice about a queen.
The best part came later. In the fall Ruth caught a new mistake the helper made about mites, wrote the fix in plain words, and the club's secretary added it herself. The programmer was already back at school.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Acts 20:29',
      title: 'The tool no one could read',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A small food pantry was given a volunteer engineer for a year. He built a system that read each family's information and drafted how much food they qualified for each week. It saved the staff hours, and in his year it never made a mistake anyone could see.
He kept the rules inside the code, and he was the only one who could read them. The director meant to sit down with him and write them out in plain words, but the pantry was busy, and then he was gone.
That winter the state changed how one benefit was counted. The system kept drafting neat, confident numbers, and for two months a group of large families was quietly given less than they were owed. A mother finally asked a volunteer why her box was smaller, and the volunteer, who had worked the intake desk for years, saw it in a minute.
The director changed one thing after that. Every rule the tool follows is now written on one page the staff can read, and the intake volunteer reviews ten real drafts every Friday.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'In Acts 20:29, what did Paul say would happen after his departing?',
        options: ['Nothing would change', 'Grievous wolves would enter in among them, not sparing the flock', 'Another apostle would come to take his place'],
        answer: 1,
        explain:
          'Acts 20:29 records his warning: after my departing shall grievous wolves enter in among you. He prepared the elders because he knew the test would come when he was gone.',
      },
      {
        q: 'Who did Paul call to Miletus before he left?',
        options: ['Another traveling teacher', 'The elders of the church at Ephesus, the people who would stay', 'The city officials'],
        answer: 1,
        explain:
          'He called the elders who would remain. The keeping of the flock was theirs, so the charge to watch was given to them, not to a replacement helper.',
      },
      {
        q: 'What does Acts 20:30 add about where trouble comes from?',
        options: ['Only from outside', 'From among their own selves, a new error he could not list in advance', 'Only from Paul himself'],
        answer: 1,
        explain:
          'Of your own selves shall men arise. A new kind of trouble rises from within, which is why no list of old mistakes is enough and the people who stay must watch.',
      },
      {
        q: 'To whom did Paul commend the elders in Acts 20:32?',
        options: ['To his own notes', 'To Yahweh and to the Word of His grace', 'To the next helper'],
        answer: 1,
        explain: 'He did not leave them leaning on himself. He commended them to Yahweh and to His Word, which is able to build them up.',
      },
      {
        q: 'According to Isaiah 28:26, where does the farmer’s discretion come from?',
        options: ['Luck', 'Yahweh instructs him to discretion and teaches him', 'A book from the city'],
        answer: 1,
        explain:
          'Isaiah says the farmer is taught by Yahweh. The judgment of a person who knows the work is real knowledge, to be drawn out and honored, not routed around.',
      },
      {
        q: 'In the yellow leaf example, what rule did the field knower help write?',
        options: [
          'Always give advice right away',
          'If the photo alone cannot tell, ask when the leaves started turning before advising',
          'Never answer farmers',
        ],
        answer: 1,
        explain:
          'It is a rule about when the tool does not know enough and must ask first. Only someone who knows crops knows that timing changes what a yellow leaf means.',
      },
      {
        q: 'According to the newsletter, when does the real test come for the charity?',
        options: ['On the first day', 'After the two years, when the rules change or the A.I. makes a new kind of mistake', 'Never'],
        answer: 1,
        explain:
          'The newsletter’s own take is that the test comes after the engineer leaves. Then knowing the field well enough to spot and fix what went wrong becomes the value.',
      },
      {
        q: 'Why can a rule not catch the new kind of mistake?',
        options: ['Rules are always wrong', 'A rule covers only the cases its writers foresaw', 'Rules expire after two years'],
        answer: 1,
        explain:
          'A new kind of mistake is one nobody pictured, so no rule was written for it. Only a person who knows the field recognizes an answer that reads well and is still wrong.',
      },
      {
        q: 'Which three things should be true before the helper leaves?',
        options: [
          'A bigger budget, a newer model and a longer contract',
          'Plain-word rules the field can change, field review of real answers on a set day, and a road from new mistake to new rule and check',
          'A password, a manual and a phone number',
        ],
        answer: 1,
        explain:
          'A tool your own people cannot correct is a tool you rent. These three make it yours, and a practice run while the helper only watches proves it.',
      },
      {
        q: 'What did this house find when the check for capitalizing the adversary’s names was finally built?',
        options: [
          'No slips at all',
          'Twelve slips already shipped, all of one shape no one had listed: a sentence that began with the name',
          'That the rule was wrong',
        ],
        answer: 1,
        explain:
          'The rule was right but kept only by memory. A person who knew the rule spotted the unlisted shape, and the fix became a check that runs on every change.',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Acts 20:29 and Acts 20:31 aloud before you say one word about software. Then ask the room: who keeps your work going when the person who helped you leaves?
MINUTES 0 TO 12 - THE SHORE AT MILETUS. Acts 20:28-32: whose flock it is, what comes after the helper leaves, the new error from within, the charge to watch, and the commendation to Yahweh and His Word. Isaiah 28:24-29: the farmer's discretion is taught. Proverbs 20:5: draw it out.
MINUTES 12 TO 24 - WHAT WAS REPORTED. The foundation's program and its examples, told as the newsletter reported them, with the figures marked unverified. The industry's name for it.
MINUTES 24 TO 36 - JUDGMENT INTO RULES. The yellow leaf. A rule for when the tool must ask before it advises, and why only the field knower can write it.
MINUTES 36 TO 48 - AFTER THE HELPER LEAVES. The new kind of mistake. The three things that make a tool yours, and the practice run while the helper only watches.
MINUTES 48 TO 60 - OUR HOUSE AND HIS HAND. The twelve slips of one unlisted shape, and the check they became. The drill that is still open. Hebrews 13:5, John 1:29, John 3:16, Hebrews 1:8 and Colossians 1:17. Give the five things and the week's assignment.
WHAT NOT TO DO. Do not re-teach sitting where the people sit; the Project Management course does that. Do not re-teach the handover runbook; the Software Project Management course does that. Do not present the newsletter's figures as checked; they are its report. Do not praise or recommend any company named in the news. Do not let the machinery stand over the Word; the Word frames the hour.`,
    talkingPoints: [
      `After my departing shall grievous wolves enter in among you (Acts 20:29).`,
      `Of your own selves shall men arise (Acts 20:30).`,
      `Therefore watch (Acts 20:31).`,
      `Commended to Yahweh, and to the Word of His grace (Acts 20:32).`,
      `The farmer is taught his discretion by Yahweh (Isaiah 28:26).`,
      `A man of understanding will draw it out (Proverbs 20:5).`,
      `The helper's real work is to prepare the people who stay.`,
      `A rule about when to ask is the most important rule a field knower writes.`,
      `A rule covers only the cases its writers foresaw.`,
      `A tool your people cannot keep is a tool you rent.`,
      `I will never leave thee, nor forsake thee (Hebrews 13:5).`,
      `The Lamb of Yahweh, by whom all things consist (John 1:29; Colossians 1:17).`,
    ],
    discussionPrompts: [
      `What tool or system do you depend on that only one other person knows how to fix?`,
      `In Acts 20, why did Paul call the elders who would stay instead of another traveling teacher?`,
      `What do you know about your own work that has never been written down?`,
      `When should a tool ask a question instead of giving an answer?`,
      `How would you notice an answer that reads well and is still wrong?`,
      `How does Hebrews 13:5 keep our tools and our helpers in their place?`,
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
console.log(`sov116: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov116: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov116: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov116: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov116: refusing to splice a lesson that fails the four-band ladder');
}

// -----------------------------------------------------------------------------
// Splice
// -----------------------------------------------------------------------------
const OPEN = 'export const SOVEREIGN_AI_MODULES = [';
let src2 = readFileSync(CATALOG, 'utf8');
let end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
if (end2 < 0) throw new Error('sov116: could not find the end of SOVEREIGN_AI_MODULES');

if (src2.includes(ID)) {
  if (!process.argv.includes('--rebuild')) throw new Error(`sov116: ${ID} is already in the catalog; pass --rebuild to replace it`);
  const from = src2.indexOf(`  {\n    "id": "${ID}"`);
  if (from < 0) throw new Error('sov116: the id is in the file but not as a module literal; refusing to rebuild');
  const withComma = src2.indexOf('\n  },', from);
  const atArrayEnd = src2.indexOf('\n  }\n];', from);
  const ends = [
    withComma >= 0 && withComma < end2 ? { at: withComma, len: '\n  },'.length, back: 0 } : null,
    atArrayEnd >= 0 && atArrayEnd < end2 ? { at: atArrayEnd, len: '\n  }'.length, back: ','.length } : null,
  ]
    .filter(Boolean)
    .sort((a, b) => a.at - b.at);
  if (!ends.length) throw new Error('sov116: could not find the end of the existing block; refusing to rebuild');
  const { at: closeAt, len, back } = ends[0];
  const excised = src2.slice(from, closeAt + len);
  if (excised.split('"id":').length - 1 !== 1) {
    throw new Error(`sov116: the block to excise holds ${excised.split('"id":').length - 1} ids, expected 1; refusing to rebuild`);
  }
  src2 = src2.slice(0, from - back) + src2.slice(closeAt + len);
  end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
  if (end2 < 0) throw new Error('sov116: the array is not closed after excising; refusing to rebuild');
  if (src2.includes(ID)) throw new Error('sov116: the id survived the excision; refusing to rebuild');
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
if (after.length !== before.length + 1) throw new Error(`sov116: week count went ${before.length} -> ${after.length}, expected exactly one more`);
if (before.includes(WEEK)) throw new Error(`sov116: week ${WEEK} is already taken`);
if (after[after.length - 1] !== WEEK) throw new Error(`sov116: week ${WEEK} is not the top of the course after splicing`);
const occurrences = next.split(`"${ID}"`).length - 1;
if (occurrences !== 1) throw new Error(`sov116: the new id appears ${occurrences} times, expected exactly once`);

writeFileSync(CATALOG, next);

const refs = filled.anchor.ref
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);
for (const r of refs) verseText(r);
console.log(`sov116: spliced ${ID}`);
console.log(`sov116: modules ${before.length} -> ${after.length}; top week ${after[after.length - 1]}`);
console.log(`sov116: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
