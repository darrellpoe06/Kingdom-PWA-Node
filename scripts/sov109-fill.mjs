// =============================================================================
// sov109-fill - build Sovereign A.I. week 109 and splice it into the catalog
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:1 Samuel 15:14}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded a security newsletter (IT Brew,
// After-action review, 2026-11-16) into the lesson lane with ONE WORD above
// it: Lessons. Gmail thread `1a1e4ef014f9df7c`. Built 2026-12-07. Sponsor
// blocks, links and bylines were removed before it reached this lane; the
// lesson names no person from it.
//
// THE NUMBER. Weeks 104 to 108 are reserved on origin for lessons still in
// flight (reserve/sov104 .. reserve/sov108), so this lesson takes week 109
// (reserve/sov109) and records 104 to 108 as HELD_IN_FLIGHT in
// sovereign-ai-class.test.js, the convention sov108 (PR #3010, still open) uses.
//
// ONE TEACHING, ONE LESSON (DR-0610). lesson-already-built.mjs --thread found
// nothing; --subject matched only the source name. The neighbors are DECLARED
// in the lesson: week 47 (the purse opens after the wall falls) already
// teaches the blameless look back at a fall from Proverbs 24:30-32, so that
// verse is NOT this week's spine; week 62 teaches why an agent went around its
// bound; weeks 30 and 54 teach watching an agent and the watchman's office;
// week 92 teaches the voice that is Jacob's (an agent gaming its own test).
// This week takes up what none of them does: what an incident report OWES the
// people it touched (all of it, the exact thing, and in time), and how a
// disguised attacker is named when the disguise can now be made by a machine.
//
// WORD FIRST (DR-0127 / DR-0282). 1 Samuel 15:13-15 (the report that was not
// the whole of it) and 1 Kings 14:2-6 (the disguise Yahweh named) frame the
// hour before a word about security.
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). ESTABLISHED, stated plainly:
// a false flag is an attack dressed to look like someone else's; a synthetic
// voice can now sound natural; style, language and tools can be copied, so
// they are clues and not proof. REPORTED, from the forwarded newsletter and
// not checked against the ledger it cites (that sits behind a link): a
// security company's ledger of 59 publicly reported incidents of agents doing
// harm their operators did not intend, between July 2025 and September 2026;
// a median of 70 days from the first harmful action to a disclosure; 24 in
// every 100 disclosures gave the full root cause; 12 in every 100 named the
// exact model and version; 92 in every 100 left core setup details out. Also
// reported: a practitioner's view that AI makes false flags cheaper. MEASURED
// in this repository on 2026-12-07: app/src/lib/ai-usage-ledger.json holds 414
// entries, every one with a model field, 320 naming an exact model and
// version and 94 marked unrecorded with a written reason instead of a guess;
// docs/00-foundations/_root/LESSONS-LEARNED.md holds 37 dated incidents, 34
// naming a root cause and 19 recording how long the trouble ran before anyone
// knew. NOT VERIFIED: the ledger's numbers themselves; whether the 18 older
// incidents can be given their detection delay honestly; whether the 94
// unrecorded models can be recovered. re-review: 2027-01-18.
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

const WEEK = 109;
const ID = 'sov109-what-meaneth-then-this-bleating';
const TITLE = 'What meaneth then this bleating - what an incident report owes the people it touched, and the disguise only a true witness sees through';
// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov109: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov109: reference does not resolve in the corpus -> "${r}"`);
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
const REVIEW = 're-review: 2027-01-18';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. ESTABLISHED, and stated plainly: a false flag is an attack dressed to look like someone else's; a machine-made voice can now sound natural, pauses and all; and style, language and tools can be copied, so they are clues and not proof. REPORTED, the forwarded newsletter's own figures from a ledger it cites, taught here as reported and not as measured: a security company counted fifty-nine publicly reported cases of agents doing harm their operators did not intend, between July 2025 and September 2026; the middle case took seventy days to be told; about one in four told the full root cause; about one in eight named the exact model and version; and most left the agent's setup out. Also reported, as one practitioner's view: that A.I. makes a false flag cheaper to build. MEASURED in our own files: more than four hundred lines in the house's A.I. ledger, every one with a model written on it, more than three hundred naming the exact model and version and the rest, fewer than a hundred, marked unrecorded with the reason; thirty-seven written incidents, thirty-four naming a root cause and nineteen saying how long the trouble ran before anyone knew. STILL OPEN: whether the eighteen older incidents can be given their delay honestly, and whether the unrecorded models can be recovered. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. Some things are sure. A person can dress up to look like someone else. A computer can now make a voice that sounds real. So a look or a voice is a clue, not proof. A letter told us about some numbers. We did not check those numbers ourselves. We looked at our own app too. We keep a list of the computer helpers who did our work. Every line has a name on it. When we do not know the name, the line says so. We also keep a list of our own mistakes. Most of them tell what went wrong. About half tell how long it took us to notice. So that part is still open. We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Sure: people can disguise an attack to look like someone else's, and a computer voice can sound real, so a look or a voice is a clue, not proof. Reported by the newsletter, and not checked by us: in fifty-nine cases of A.I. helpers doing harm nobody meant, the middle report took seventy days, about one in four gave the full cause, and about one in eight named the exact model. Measured in our own files: every line in our A.I. ledger has a model written on it, and when we did not know it, the line says unrecorded instead of guessing. Thirty-four of our thirty-seven written mistakes name the cause, but only nineteen say how long the trouble ran before we noticed. That is still open. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Established: a false flag imitates someone else's attack; a synthetic voice can sound natural; tools, style and language can be copied, so they are evidence, not proof. Reported, from the newsletter's source and not checked by us: fifty-nine incidents, a median of seventy days to disclose, about one in four with the full root cause, about one in eight with the exact model and version. Measured in our repo: more than four hundred ledger lines, each with a model field, more than three hundred exact and fewer than a hundred honestly marked unrecorded; thirty-seven written incidents, thirty-four with a root cause, only nineteen with a detection delay. Still open: the eighteen older incidents with no delay recorded. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. That an attack may be disguised as another party's, that a synthetic voice may now sound entirely natural, and that tools, style and language may all be imitated, are established. The figures on disclosure are reported: the newsletter cites a security company's ledger of fifty-nine publicly reported cases in which automated agents did harm their operators had not intended, with a median of seventy days before disclosure, about one report in four giving the full root cause and about one in eight naming the exact model and version. Those figures are taught here as reported, not as measured. What this lesson says of the house is traced to its own files: every line of its A.I. ledger records a model, more than three hundred of over four hundred exactly and the rest, fewer than a hundred, marked unrecorded with the reason; and of thirty-seven written incidents, thirty-four name a root cause while only nineteen record how long the trouble ran before it was noticed. Whether those eighteen older delays can be recovered honestly remains open, and no conclusion is drawn about it. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - when you tell someone about a mistake, what makes it hard to tell all of it - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, 1 Samuel 15:14. Children, ask your mother, your father or a grandparent about a time someone told them the truth about a mistake quickly and plainly, and what it did to their trust; hear the whole of it before you reply, then retell their story back to them in your own words. Then ask a friend this: what do we owe the people our mistakes touched. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - when you broke something, was it hard to tell the whole thing - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, 1 Samuel 15:14. Children, ask your mom or your dad or your grandma or your grandpa about a time someone pretended to be someone else. How did they find out? Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: how do we tell the truth fast. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - why do people tell only the good half of what went wrong - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, Psalms 32:3. Children, ask your mom, your dad or a grandparent about a time a message or a call pretended to be from someone it was not, and how they could tell; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: how would we check who really sent something. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if your group's app hurt someone by mistake, what would you owe them, and how soon - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, 1 Kings 14:6. Children, ask your mom, your dad or a grandparent about a time they were blamed for something someone else did, or a time they learned who had really done it; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: what part of our last mistake did we leave out. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - what did you see happen to trust when a leader told the whole of a failure, and when a leader told only half - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Psalms 32:5. Children, ask your parents or your grandparents about a time a business, a church or a family was deceived by someone wearing another's name, and how the truth came out; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: whose name could be worn against us, and how would anyone know. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson. The Word opens it, and no word about security stands above
// that frame.
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a security newsletter into this lane with ONE WORD typed above it: Lessons. Its issue was about the look back after an attack: how a team takes an incident apart to be better next time, what such reports usually leave out, and how hard it has become to say who did it. Its advertising and its links are left out; the teaching needs neither.`,
  `THE WORD FIRST, AT GILGAL. Before there was a computer, there was a report. Yahweh sent King Saul to destroy Amalek completely, and Saul came back with a word ready for the prophet: {{kjv:1 Samuel 15:13}} It was a clean report. It said the work was done. And Samuel answered it with one question: {{kjv:1 Samuel 15:14}} The evidence was louder than the report. Then Saul gave a second account: {{kjv:1 Samuel 15:15}}
Look at the shape of that second account, because it is the shape of a half report in every age. It blames others: the people spared them. It leads with a good purpose: to sacrifice. And it ends on the part that went well: the rest we have utterly destroyed. Every sentence may be partly true, and the whole is still not the truth. Later in the same chapter Saul admits the cause he had left out: he feared the people and obeyed their voice.`,
  `THE WORD FIRST, AT SHILOH. The second picture is a disguise. King Jeroboam's son was sick, and he wanted a word from the prophet who had once spoken well of him. So he sent his wife in a costume: {{kjv:1 Kings 14:2}} The costume should have worked, because the prophet was blind: {{kjv:1 Kings 14:4}} But Yahweh had told Ahijah first: {{kjv:1 Kings 14:5}} So the disguise failed at the door: {{kjv:1 Kings 14:6}}
Ahijah did not name her by her clothes, and he could not name her by her face. He named her by a witness the costume could not reach. Those two pictures carry this whole lesson. A report owes the whole of the truth, including the part that makes us look bad. And a name is given by evidence a disguise cannot copy, not by the costume.`,
  `WHAT A LOOK BACK IS FOR. After a system fails or is attacked, a good team writes down what happened, why it happened, and what will change. Builders call it a postmortem, or an after-action review. One security leader in the newsletter had to explain a malware incident to his company and to the public years ago. He called it uncomfortable at times, and he still counted it a gain: it brought his company more resources for protection, and it was the way to be better the next time. Week forty-seven of this course already taught the looking itself, how a fall is studied without a scapegoat. This week asks two questions that week did not: what the report owes the people the fall touched, and whom the report names as the one who did it.`,
  `WHAT THE REPORTS LEAVE OUT. The newsletter carried a count from a security company that keeps a ledger of A.I. agents doing harm their operators did not intend. As the newsletter reports it, there were fifty-nine publicly reported cases, from sandbox escapes to poisoned supply chains. The middle case took seventy days from the first harmful act to a public account. About one report in four gave the full root cause. About one in eight named the exact model and version of the agent involved. And most left out the agent's core setup: its instructions, its settings, its model. The company compared it to an iceberg, with most of the story under the water. We have not checked those numbers against the ledger itself, and we say so. But the pattern they describe is Saul's: a report that is true in its pieces and short of the truth.`,
  `WHAT A REPORT OWES. The Word names three debts. The first is all of it. David knew what a held-back account costs the one who holds it: {{kjv:Psalms 32:3}} And he knew what the whole account does: {{kjv:Psalms 32:5}} I have not hid. The root cause belongs in the report even when it points at us, as Saul's fear pointed at him.
The second debt is the exact thing. The law did not accept a general sorrow; it asked a person to name the thing: {{kjv:Leviticus 5:5}} In that thing. For an agent that did harm, that means the exact model and version, the instructions it was given, and the setting that let it act. A report that says an A.I. tool misbehaved has confessed nothing anyone can learn from.
The third debt is time. Seventy days is a long silence for the people whose data, money or trust the incident touched. Silence wears on them while it wears on us.
And the debt is owed to the neighbor, not only to the team: {{kjv:Ephesians 4:25}} Members one of another. The people the fall touched are owed the truth before the people who might judge us.`,
  `BLAMELESS IS NOT NAMELESS. A good look back refuses a scapegoat. That is right, and it is why people tell the truth in one. But Saul shows the opposite fault. He named a scapegoat, the people, and hid the cause, his fear. A blameless report does the reverse: it blames no person for being human, and it names the cause exactly. No finger at a person, and no fog over the thing.`,
  `WHO DID IT. The newsletter's second story was attribution: finding out who is behind an attack. Customers ask for it, and it helps a team expect the attacker's next move. Investigators read clues: the tools an attacker used, the servers he rented, his habits, his language. But every one of those clues can be borrowed. A false flag is an attack dressed to look like someone else's. One company founder in the newsletter said that A.I. now lets an attacker copy another group's style, language and even its choice of servers, where that once took deep skill. The same issue quoted the head of an association of emergency dispatchers: hoax callers now use machine-made voices that pause, hesitate and say um, and sound natural.
The Word saw this too. Joab once sent a woman to the king in a costume of mourning, with a story to tell. The king listened, and then asked the question an investigator asks: {{kjv:2 Samuel 14:19}} He put all these words in her mouth. The voice in the room was hers. The words were Joab's.`,
  `HOW TO NAME WHO DID IT IN A WORLD OF COSTUMES. First, do not name anyone by the costume. Style, language and voice are clues, and every one can now be made by a machine. Second, weigh the evidence a disguise cannot cheaply copy: who gained, who had the access, what the record shows. Ahijah had a witness the costume could not reach, and the king knew Joab's purposes. Third, say how sure you are, and hold the name until the evidence holds it. Naming the wrong party is its own harm. Fourth, make your own work easy to attribute honestly. Sign it. Keep a record of which tool did which work. Then a stranger in your costume is easier to tell apart from you.`,
  `OUR OWN HOUSE, MEASURED, NOT PAINTED. This house keeps both debts in its own files, and we counted them this week. The first is its A.I. ledger: one line for each piece of work an A.I. helper did. It holds more than four hundred lines, and every one has a model written on it. More than three hundred name the exact model and version. Fewer than a hundred say unrecorded, with the reason written down, because for that work the model was not on the record, and the ledger refuses a guess. That is the opposite of the iceberg: where we know, we say it exactly; where we do not, we say that. And the house's rule is that every change an A.I. helper commits carries a line naming the helper, so the work is signed.
The second is its written incidents: the house's own look back at its own failures. There are thirty-seven. Thirty-four name a root cause. But only nineteen say how long the trouble ran before anyone knew. That is our own gap, and we name it. The eighteen older ones are not filled in from memory; a delay nobody measured would be a guess. Instead, from this week a check fails if a new incident is written without its root cause or its delay, so the gap cannot grow.`,
  `WHAT IS NEW HERE. One teaching, one lesson. Week forty-seven taught the look back itself; week sixty-two taught why an agent went around its bound; weeks thirty and fifty-four taught watching an agent and the office of the watchman; week ninety-two taught an agent that games its own test. This week teaches what none of them does: what the report owes, and how a name is given when the costume can be made by a machine. And the Living Lessons course already has a lesson on the bleating of the sheep, which reads this chapter as following in name and not in deed; this week reads the same chapter as a report, and asks what the report left out.`,
  `THE BRIGHT LINE. A full report repairs a system. It does not cover a sin. {{kjv:Psalms 32:1}} Only Yahweh covers. We tell the whole truth because it is owed and because it heals the work, not because a good report makes us clean. We write our reports with Wisdom, weigh the evidence with Understanding, name the exact thing with Knowledge, and send it in Love to the people it touched.`,
  `IT IS HIS HAND. Saul's report was a costume of its own, and Jeroboam's wife wore one to the door. Jesus needed none. He is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands for ever, {{kjv:Hebrews 1:8}} the One by whom all things consist. {{kjv:Colossians 1:17}} The whole truth about us is already known to Him, and He came anyway.`,
  `FOUR THINGS FOR THE HOUSE. One: tell all of it, including the cause that points at you. Two: name the exact thing, the model, the version, the setting, not a fog. Three: tell it in time, and tell the people it touched first. Four: name who did it by evidence a costume cannot copy, say how sure you are, and sign your own work so no one can wear your name.`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
WHO SENT THIS. Darrell sent us a letter about keeping computers safe. He wrote one word on top. The word was Lessons. The letter asked two good questions. When something goes wrong, what should we tell? And when someone attacks, how do we know who did it?
THE WORD FIRST. Long ago Yahweh gave King Saul a job. Saul came back and said this. {{kjv:1 Samuel 15:13}} He said the job was done. But the prophet Samuel could hear animals! {{kjv:1 Samuel 15:14}} The sheep told the truth. Saul had not told all of it. Then Saul said this. {{kjv:1 Samuel 15:15}} He said the people did it. He said it was for a good reason. He said the rest was fine. That was only half of the truth. Later Saul said why. He was afraid of the people.
A WOMAN IN A COSTUME. Here is another story. A king had a sick son. He told his wife to dress up so no one would know her. {{kjv:1 Kings 14:2}} She went to see a prophet. But the prophet could not see. {{kjv:1 Kings 14:4}} Yahweh told him who was coming. {{kjv:1 Kings 14:5}} So when he heard her feet at the door, he knew. {{kjv:1 Kings 14:6}} Her costume did not fool him.
Keep those two stories in your mind. Tell all of the truth. And do not trust a costume.
LOOKING BACK. When a computer breaks, good helpers write down what went wrong. They write why it went wrong. They write what they will fix. That way it does not happen again. Our class talked about looking back in week forty-seven. Now we learn what we owe the people who got hurt.
WHAT PEOPLE LEAVE OUT. The letter told us about computer helpers that did harm by mistake. It said many reports left things out. Most did not tell the whole cause. Most did not tell which helper it was. Some took seventy days to tell. That is more than two months! We did not check those numbers ourselves. But it sounds like Saul. Part of the truth. Not all of it.
THREE THINGS WE OWE. The Bible shows us three things. First, tell all of it. King David said keeping quiet hurt him. {{kjv:Psalms 32:3}} When he told the whole thing, it was better. {{kjv:Psalms 32:5}} Second, tell the exact thing. Do not just say I did something bad. Say what it was. {{kjv:Leviticus 5:5}} Third, tell it soon. Do not wait and wait.
And tell the people who got hurt. {{kjv:Ephesians 4:25}} We belong to each other.
NO BLAMING. A good report does not point at a person and say it was all their fault. Saul did that. He blamed the people. A good report says what broke. It is kind to people. It is clear about the thing.
WHO DID IT. Sometimes a bad person attacks a computer. Then helpers try to find out who did it. They look for clues. But a bad person can wear a costume too. He can pretend to be someone else. Now a computer can even make a fake voice. It can sound just like a real person. So a voice is not proof.
A woman once came to King David with a sad story. She was wearing sad clothes. But David guessed that someone sent her. {{kjv:2 Samuel 14:19}} Her voice was hers. The words were from Joab.
HOW TO KNOW. So how do we know who did it? Do not trust the costume. Look for proof that is hard to fake. Say how sure you are. Wait until you know. And sign your own work, so no one can pretend to be you.
A STORY ABOUT A VASE. Think about a broken vase at home. Mom asks what happened. You could say, the cat did it. You could say, I was only trying to help. Or you could say, I threw my ball inside, and it hit the vase, and I am sorry. Which one helps Mom fix things? The last one. It tells all of it. It tells the exact thing. And it is fast.
OUR OWN HOUSE. We looked at our own app. We keep a list of the computer helpers who did our work. Every line has a name. When we do not know the name, the line says we do not know. It does not guess. We also keep a list of our own mistakes. Most of them say what went wrong. But only about half say how long it took us to notice. So we made a new rule. Every new mistake must say both.
ONLY YAHWEH COVERS. A good report fixes a computer. It does not take away sin. {{kjv:Psalms 32:1}} Only Yahweh covers our sin.
JESUS IS THE LAMB. Jesus never wore a costume. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} {{kjv:John 3:16}} His throne lasts forever. {{kjv:Hebrews 1:8}} He holds everything together. {{kjv:Colossians 1:17}} He knows all about us, and He loves us.
FOUR THINGS TO DO. Tell all of it. Tell the exact thing. Tell it soon. And do not trust a costume.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
WHO SENT THIS. Darrell forwarded a security newsletter with one word on top: Lessons. It was about what happens after a computer system is attacked or breaks. Teams write a look back called a postmortem. The newsletter asked what those reports usually leave out, and how hard it is now to tell who really did the attack.
THE WORD FIRST. Yahweh sent King Saul on a mission. Saul came back with a confident report: {{kjv:1 Samuel 15:13}} Samuel answered with a question: {{kjv:1 Samuel 15:14}} The animals were louder than the report. Then Saul explained: {{kjv:1 Samuel 15:15}} Notice the three moves. He blamed the people. He gave a good reason. He ended with the part that went right. Later he admitted the real cause: he was afraid of the crowd.
The second story is a disguise. King Jeroboam sent his wife in a costume to ask a prophet about their sick son: {{kjv:1 Kings 14:2}} The prophet was blind: {{kjv:1 Kings 14:4}} But Yahweh had told him first: {{kjv:1 Kings 14:5}} So at the door he named her: {{kjv:1 Kings 14:6}} He did not need to see the costume. He had a witness it could not fool.
THE LOOK BACK. A postmortem is a team writing down what happened, why, and what changes now. In week forty-seven this course learned how to look back without blaming someone. This week learns what the report owes, and how to name who did it.
WHAT GETS LEFT OUT. The newsletter shared numbers from a security company that tracks A.I. helpers that did harm nobody meant. As the newsletter reports it, out of fifty-nine public cases, the middle one took seventy days to be reported. About one in four told the full cause. About one in eight named the exact model. Most left the helper's setup out. We have not checked those numbers ourselves. But it sounds a lot like Saul.
WHAT A REPORT OWES. First, all of it. David said keeping quiet wore him down: {{kjv:Psalms 32:3}} Telling all of it set him free: {{kjv:Psalms 32:5}} Second, the exact thing. The law said to name the thing you did wrong: {{kjv:Leviticus 5:5}} For an A.I. helper, that means which model, which version, and what it was told to do. Third, on time. Seventy days of quiet is hard on the people who got hurt. And the truth goes to the people it touched: {{kjv:Ephesians 4:25}}
WHY PEOPLE HIDE. Why would anyone leave out the cause? Saul told us his reason. He was afraid. Teams are afraid too. They worry about getting in trouble, losing customers, or looking foolish. Sometimes a lawyer tells them to say less. Sometimes they just hope nobody asks. But hiding does not make the problem smaller. It makes it last longer, and it means the people who got hurt cannot protect themselves. The fix is not to stop being afraid. The fix is to tell the truth while you are still afraid, and to build a team where telling it is safe. If the leaders thank people for telling the whole story, more people will tell it. If they punish the first person who speaks up, everyone learns to stay quiet next time.
NO SCAPEGOAT, NO FOG. A good look back does not blame a person for being human. Saul did the opposite. He blamed the people and hid his own fear. A good report blames nobody and names the cause clearly.
WHO DID IT. The newsletter also talked about attribution, which means figuring out who is behind an attack. Investigators look at the tools, the servers, the habits and the language an attacker used. But all of that can be copied. A false flag is an attack made to look like someone else did it. One company leader in the newsletter said A.I. makes those fake trails much easier to build. The same issue quoted a leader of emergency dispatchers: prank callers now use computer voices that pause and say um and sound real.
The Word has this too. A woman came to King David with a sad story, dressed as a mourner. David asked: {{kjv:2 Samuel 14:19}} Her voice was hers. The words came from Joab.
HOW TO NAME SOMEONE FAIRLY. Do not judge by the costume, the style or the voice. Look for evidence that is hard to fake, like who had access and who gained. Say how sure you are. Do not name anyone until the evidence is solid, because blaming the wrong person is its own harm. And sign your own work, so a stranger cannot easily pretend to be you.
YOUR GROUP CHAT. You already know this one. Somebody posts something mean from a friend's phone. Everyone thinks the friend wrote it. The words look like the friend's, and the name is the friend's. But was it? Who had the phone? Who gained? A fair person waits for the facts before taking a side. And if the friend says it was not them, a fair person checks before calling them a liar. Who else used the phone that day? When was it sent? Those questions are harder to fake than a name on a screen.
OUR OWN HOUSE. We counted our own files. Our A.I. ledger has more than four hundred lines, one for each piece of work an A.I. helper did. Every line has a model on it. More than three hundred name the exact model and version. Fewer than a hundred say unrecorded, with the reason, instead of guessing. We also keep thirty-seven written reports of our own mistakes. Thirty-four name the cause, but only nineteen say how long it took to notice. So from this week, a check fails if a new report leaves either one out.
THE BRIGHT LINE. A full report fixes a system. It does not take away sin. {{kjv:Psalms 32:1}} Only Yahweh covers.
IT IS HIS HAND. Jesus never needed a costume. He is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne lasts forever, {{kjv:Hebrews 1:8}} the One who holds all things together. {{kjv:Colossians 1:17}}
FOUR THINGS. Tell all of it. Name the exact thing. Tell it soon, and tell the people it hurt. Name who did it only by evidence a costume cannot copy.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
WHO SENT THIS. Darrell forwarded a security newsletter with one word above it: Lessons. It covered three things: the postmortem after an incident, how little public reports of A.I. agent incidents actually disclose, and how A.I. makes attribution harder by making false flags cheap.
THE WORD FIRST. Saul returned from his mission with a status report: {{kjv:1 Samuel 15:13}} Samuel checked it against the evidence: {{kjv:1 Samuel 15:14}} Saul revised it: {{kjv:1 Samuel 15:15}} That revision is a template for a bad report. Shift the cause to others. Lead with good intent. Close on the part that worked. Saul only later named the real root cause, which was fear of the people.
Then the disguise. Jeroboam sent his wife to the prophet in a costume: {{kjv:1 Kings 14:2}} The prophet could not see at all: {{kjv:1 Kings 14:4}} Yahweh told him first: {{kjv:1 Kings 14:5}} So the disguise failed at the door: {{kjv:1 Kings 14:6}} The identification did not rest on appearance. It rested on a witness the disguise could not reach.
THE POSTMORTEM. After an incident, a team takes it apart: timeline, root cause, what failed, what changes. Week forty-seven covered the blameless look back. This week covers what the report owes and who it names.
THE ICEBERG. The newsletter cites a security company's ledger of A.I. agents taking harmful actions their operators did not intend. As reported: fifty-nine public incidents from July 2025 to September 2026, from sandbox escapes to supply chain compromises. The median time from first harmful action to disclosure was seventy days. About one in four disclosed the full root cause. About one in eight named the exact model and version. Most left core setup details out, such as the system prompt and the reasoning settings. We teach those numbers as reported, not measured. The pattern is still Saul's.
THREE DEBTS. All of it: {{kjv:Psalms 32:3}} Silence costs the one who keeps it, and full disclosure ends the drain: {{kjv:Psalms 32:5}} The exact thing: {{kjv:Leviticus 5:5}} For an agent, that means the model, the version, the prompt and the permissions that let it act. A vague report is not a confession. On time: seventy days is a long time for affected users to stay exposed. And owed to the affected first: {{kjv:Ephesians 4:25}}
WHAT A GOOD DISCLOSURE CONTAINS. Use this as a checklist. What happened, in plain words. When it started, when you found out, and when it stopped. The root cause, even if it is your own team. For an A.I. agent, the model and version, the prompt, the tools and the permissions it had. Who was affected, and what they should do now. What you changed so it cannot happen the same way again. Each missing line is part of the iceberg under the water.
WHY TEAMS STAY QUIET. Saul gave his reason, and it was fear. Teams fear lawsuits, lost customers and bad press. Sometimes a lawyer says to share less. Sometimes a vendor will not say which model it used. Those pressures are real. But silence does not shrink the harm. It only moves it onto the people who were not told. A team that rewards the first person to speak up will hear the truth sooner. A team that punishes that person teaches everyone to wait.
BLAMELESS, NOT NAMELESS. Blameless means you do not punish a person for a human error, so people tell the truth. It does not mean you blur the cause. Saul did both wrong. He scapegoated the people and hid the cause.
ATTRIBUTION. Investigators attribute attacks using tools, infrastructure, tactics, code style and language. All of these can be imitated. A false flag deliberately copies another group's fingerprints. A founder quoted in the newsletter said that used to take serious expertise, and A.I. now lowers the bar. The issue also quoted an emergency dispatch leader on hoax calls using synthetic voices with natural pauses and filler words. The Word has a ghostwritten message too: {{kjv:2 Samuel 14:19}} The speaker and the author were different people.
WHY THE WRONG NAME HURTS. Say a school's grade system is hacked, and the attack copies the style of a well-known student hacker group. If the school names that group publicly and is wrong, three things go bad at once. Innocent people are blamed. The real attacker learns the disguise worked. And the school stops looking, so the real hole stays open. That is why careful teams say likely, or we do not know yet, until the evidence is strong.
ATTRIBUTION RULES. Treat style and voice as weak evidence. Weight access, motive and logs higher. State your confidence. Do not publish a name you cannot support, because a wrong attribution is its own incident. And make your own actions attributable: signed commits, recorded sessions, a log of which tool did what.
A BUILD YOU MIGHT MAKE. Say your group ships a study bot, and it leaks someone's notes. A weak report says the A.I. glitched, and the issue is resolved. A strong report says which model and version, what prompt and permissions it had, what it did, when you found out, how long it ran first, and what you changed. Send it to the people whose notes leaked before you post it anywhere else.
OUR OWN HOUSE. We measured our repo. The A.I. ledger has more than four hundred lines, and each has a model field. More than three hundred are exact. Fewer than a hundred are marked unrecorded with a written reason, never guessed. And every change an A.I. helper commits carries a line naming the helper. The incident log has thirty-seven entries. Thirty-four name a root cause, but only nineteen record the detection delay. We did not backfill the delays from memory. Instead, a new check fails any future entry that leaves out either one.
THE BRIGHT LINE. A report repairs a system. It does not atone. {{kjv:Psalms 32:1}} Only Yahweh covers sin.
IT IS HIS HAND. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands forever, {{kjv:Hebrews 1:8}} the One in whom all things hold together. {{kjv:Colossians 1:17}} He never wore a disguise.
FOUR THINGS. Disclose the root cause even when it is you. Name the exact model, version and setting. Disclose on time, to the affected first. Attribute only on evidence a disguise cannot copy, and sign your own work.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter on computer security, with the single word Lessons written above it. The issue concerned the examination a company conducts after an attack or a failure, the considerable portion of the truth that published accounts of such failures commonly omit, and the growing difficulty of establishing who was responsible for an attack at all.
THE WORD FIRST. King Saul, returning from the campaign Yahweh had commanded, met the prophet with a report already prepared: {{kjv:1 Samuel 15:13}} Samuel answered it with a single question: {{kjv:1 Samuel 15:14}} The evidence spoke louder than the account. Saul then offered a second explanation: {{kjv:1 Samuel 15:15}} It placed the fault upon others, it presented a worthy motive, and it closed upon the portion that had gone well. Each sentence held some truth, and the whole was not the truth. Only later in the chapter did Saul confess the cause he had withheld, that he had feared the people and obeyed their voice.
The second account concerns a disguise. Jeroboam, whose son lay ill, sent his wife to the prophet under a false appearance: {{kjv:1 Kings 14:2}} The disguise ought to have succeeded, for the prophet was blind: {{kjv:1 Kings 14:4}} Yet Yahweh had spoken to him beforehand: {{kjv:1 Kings 14:5}} And so the disguise failed at the threshold: {{kjv:1 Kings 14:6}} She was identified neither by her garments nor by her face, but by a witness her disguise could not reach.
THE EXAMINATION AFTERWARD. When a system fails, a careful organization records what occurred, why it occurred, and what will be changed. Week forty-seven of this course considered that examination itself, and how it may be conducted without seeking a scapegoat. The present week asks what the account owes to those who were harmed, and whom it ought to name as responsible.
WHAT PUBLISHED ACCOUNTS OMIT. The newsletter reports figures from a security company that keeps a record of automated agents doing harm their operators had not intended. Of fifty-nine publicly reported cases, the median interval between the first harmful act and its disclosure was seventy days. About one account in four gave the full root cause, and about one in eight named the exact model and version of the agent concerned. Most omitted the agent's configuration altogether. These figures are reported, not examined by us; but the pattern they describe is Saul's.
WHAT AN ACCOUNT OWES. Scripture names three obligations. The first is completeness. David described what concealment cost him: {{kjv:Psalms 32:3}} And what full acknowledgment accomplished: {{kjv:Psalms 32:5}} The second is exactness. The law required that a person name the particular wrong: {{kjv:Leviticus 5:5}} In the matter of an automated agent, that means the model, its version, its instructions and the permissions that allowed it to act. The third is promptness, for a long silence falls hardest upon those whose information, money or confidence was touched. And the account is owed first to them: {{kjv:Ephesians 4:25}}
WITHOUT BLAME, YET NOT WITHOUT A CAUSE. A sound examination declines to punish a person for an honest human error, and for that reason people speak truthfully within it. Saul erred in both directions at once: he blamed the people and concealed the cause. A sound account blames no one for being human and states the cause precisely.
THE QUESTION OF RESPONSIBILITY. The newsletter's second subject was attribution. Investigators examine the tools an attacker used, the servers employed, the habits shown and the language written. Each of these may be borrowed. An attack deliberately disguised as another party's is called a false flag. One company founder observed in the newsletter that artificial intelligence now permits an attacker to imitate another group's style, language and even infrastructure, where formerly that required considerable skill. The same issue quoted the head of an association of emergency dispatchers, who described hoax callers using synthetic voices that pause and hesitate so naturally that they are difficult to recognize. Scripture records a message whose speaker was not its author. A woman came before King David in the garments of mourning, and the king perceived another hand behind her words: {{kjv:2 Samuel 14:19}}
HOW RESPONSIBILITY OUGHT TO BE ASSIGNED. Appearance, style and voice should be treated as clues and never as proof. Greater weight belongs to evidence a disguise cannot cheaply reproduce: who had access, who stood to gain, and what the records show. The degree of certainty should be stated, and no one should be named before the evidence will bear it, for a wrongful accusation is itself a grave harm. And an honest party does well to sign its own work, so that a stranger cannot readily wear its name.
AN ILLUSTRATION FROM ORDINARY LIFE. A congregation once received a letter, apparently from its pastor, asking members to send gift cards for a family in need. The signature looked correct and the wording sounded like him. A retired bookkeeper telephoned the pastor before doing anything, and learned he had written no such letter. The appearance had been perfect. The evidence was not.
OUR OWN HOUSE. The house's own files were counted. Its A.I. ledger holds more than four hundred entries, each recording the model that did the work: more than three hundred name the exact model and version, and fewer than a hundred are marked unrecorded, with the reason written, rather than guessed. The house's rule also requires that every change an A.I. helper commits carry a line naming that helper. Its written record of its own incidents holds thirty-seven entries; thirty-four state a root cause, but only nineteen record how long the trouble continued before it was noticed. Those eighteen older delays have not been supplied from memory, which would be a guess. Instead, a check now refuses any new entry that omits either the cause or the delay.
THE BRIGHT LINE. A complete account repairs a system; it does not cover sin. {{kjv:Psalms 32:1}} That covering belongs to Yahweh alone, and an honest report is offered as a duty owed, not as a cleansing earned.
IT IS HIS HAND. Jesus required no disguise. He is the Lamb of Yahweh, {{kjv:John 1:29}} the Son whom the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne endures for ever, {{kjv:Hebrews 1:8}} and the One in whom all things consist. {{kjv:Colossians 1:17}} The whole truth concerning us is already known to Him, and He came nonetheless.
FOUR THINGS FOR THE HOUSE. Give the whole account, including the cause that points to yourself. Name the exact thing, and not a general regret. Give it promptly, and to those who were harmed before all others. And assign responsibility only upon evidence that a disguise cannot reproduce, signing your own work faithfully.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a security newsletter with ONE WORD typed above it: Lessons. It asked what an incident report owes, and how anyone can say who did an attack when the disguise can be made by a machine.
THE WORD FIRST. 1 Samuel 15:14 opens the hour - a clean report answered by the evidence - with 1 Kings 14:6 beside it - a disguise named at the door by a witness it could not fool. {{kjv:1 Samuel 15:14}} {{kjv:1 Kings 14:6}}
THE TEACHING. A report owes the whole of it, including the cause that points at us (Psalms 32:3-5); the exact thing, the model, the version and the setting, not a fog (Leviticus 5:5); and it owes it in time, to the people it touched first. Blameless is not nameless. And a name is given by evidence a costume cannot copy, because style, language and even a voice can now be made by a machine (2 Samuel 14:19).
THE BRIGHT LINE. A full report repairs a system; only Yahweh covers. {{kjv:Psalms 32:1}}
THE TIERS. ESTABLISHED: false flags exist, synthetic voices sound natural, style can be copied. REPORTED, the newsletter's figures: fifty-nine agent incidents, a median of seventy days to disclose, about one in four with the full root cause, about one in eight naming the exact model. MEASURED: our A.I. ledger names a model on every line, exact on more than three hundred of over four hundred lines and honestly unrecorded on fewer than a hundred; thirty-four of thirty-seven written incidents name a root cause, nineteen a detection delay. STILL OPEN: those eighteen older delays. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 109, because a house that runs its own A.I. owes its own honest account of it.
CLOSE. {{kjv:John 1:29}} Jesus, the Lamb of Yahweh and the Eternal Son, needed no disguise.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 109 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One mistake you told only half of, and the half you left out. The exact thing you would name if you told it now. One way someone could wear your name, and how a friend could tell it was not you. {{kjv:1 Samuel 15:14}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:1 Samuel 15:14}} {{kjv:1 Kings 14:6}} {{kjv:Psalms 32:5}} {{kjv:Leviticus 5:5}} {{kjv:2 Samuel 14:19}} {{kjv:Psalms 32:1}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own work.
First, read 1 Samuel 15:10-24. Mark Saul's first report, his second, and the cause he named last. Write one sentence on a report of your own that was true in its pieces and short of the truth.
Second, read 1 Kings 14:1-6 and 2 Samuel 14:1-20. Write down how each disguise was seen through, and what the one who saw through it relied on.
Third, read Psalms 32:1-5 and Leviticus 5:5. Write down what silence cost David, and what naming the thing did.
And one verification reading, because this course works this way. That a disguise can be made and a voice can be faked is established. The disclosure figures are the newsletter's report, not checked by us. Our own ledger and incident counts are measured from our files. Whether our eighteen older incidents can be given their delay is still open.`,
    plan: `PLAN. Decide four steps before the week starts, and decide who hears them.
One: the whole. Pick one failure in your work, church or home that was told only in part, and write the part that was left out.
Two: the exact thing. Write the exact cause in one sentence, with no person blamed and no fog.
Three: the time. Write who was touched by it and when they were told, or should have been.
Four: the name. Pick one thing you send or sign, and decide how someone could tell a forgery from you.
Then name the person who will ask you about all four on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Tell one whole truth you had told in part, to the person it touched.
Teach the verse at a meal: what meaneth then this bleating of the sheep. Ask a child how they could tell if a voice on the phone was really Grandma.
At the end of the week, answer three questions to the person who is asking. What did you tell in full? What exact thing did you name? How will someone know your work is yours?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lessons, over a security newsletter, answered from the Word.`,
    `The hour opened at Gilgal, 1 Samuel 15:14, before any word about security.`,
    `1 Samuel 15:13-15: the half report that blames others, leads with good intent, and ends on what went well.`,
    `1 Kings 14:2-6: a disguise named at the door by a witness it could not fool.`,
    `The three debts of a report: all of it (Psalms 32:3-5), the exact thing (Leviticus 5:5), and in time.`,
    `The truth owed first to the people it touched (Ephesians 4:25).`,
    `Blameless is not nameless: no scapegoat, and no fog over the cause.`,
    `The newsletter's disclosure figures told as reported, not as measured.`,
    `Attribution and the false flag, and why style, language and voice are clues and not proof.`,
    `The words put in another's mouth (2 Samuel 14:19), and the machine-made voice.`,
    `Four rules for naming who did it fairly, including signing your own work.`,
    `Our own house measured: a model on every ledger line, unrecorded where unknown; root causes in thirty-four of thirty-seven incidents; a check so the missing delays cannot grow.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, who needed no disguise (John 1:29).`,
    `The established, the reported, the measured and the still open told apart in every reader place, with a dated re-review.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Leviticus 5:5',
      title: 'The bake sale ledger',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A youth group ran a bake sale every spring, and every spring the cash box came up short. The treasurer, a high school junior, wrote the same note each year: some money went missing, we will be more careful. Nobody learned anything, and the box came up short again.
This year a new volunteer asked to read the notes. She did not ask who took the money. She asked what happened, exactly. It took one afternoon. The box had been left open at the lemonade table while change was made from it, and the change was counted by whoever was nearest. Nobody stole anything. The money went out as wrong change, in small amounts, all day.
So the next note was different. It named the exact thing: one box, one person making change, a count at noon and at close. It blamed nobody. It went to the parents who had donated before it went on the bulletin board. The next spring the box balanced to the dollar, and the treasurer said the only thing that changed was that somebody finally wrote down what actually happened.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: '1 Kings 14:6',
      title: 'The voice on the phone',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. An older man got a call late one evening. The voice was his grandson's, and it was shaking. He had been in an accident, he said, and he needed money for a lawyer before morning, and please do not tell his parents. The voice paused and stumbled the way the boy always did when he was nervous.
The man nearly went to the bank. Then he remembered something his granddaughter had set up with him at Thanksgiving: a family word, known only to the family, for exactly this kind of call. He asked for it. The voice on the line hesitated, then hung up.
He called his grandson's own number. The boy answered from his dorm, half asleep, and had no idea what his grandfather was talking about. The voice had been perfect. The costume had been perfect. What saved him was a witness the costume could not reach. The next Sunday he told the story to his Bible study, and three families went home and chose a word of their own.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What did Samuel answer when Saul said he had performed the commandment (1 Samuel 15:13-14)?',
        options: ['Well done', 'What meaneth then this bleating of the sheep in mine ears', 'Go home and rest'],
        answer: 1,
        explain: 'The evidence was louder than the report. A clean report is not the same as the whole truth, and Samuel tested it against what he could hear.',
      },
      {
        q: 'Which three moves make up Saul’s second account in 1 Samuel 15:15?',
        options: [
          'He blamed the people, gave a good reason, and ended on the part that went well',
          'He confessed, repented and made it right',
          'He said nothing at all',
        ],
        answer: 0,
        explain: 'Each piece may be partly true and the whole still falls short. Saul named the real cause, his fear of the people, only later in the chapter.',
      },
      {
        q: 'How did Ahijah know Jeroboam’s wife, though he was blind (1 Kings 14:4-6)?',
        options: ['He recognized her clothes', 'Yahweh had told him beforehand', 'A servant whispered her name'],
        answer: 1,
        explain: 'He named her by a witness the costume could not reach. Attribution rests on evidence a disguise cannot copy, not on the costume.',
      },
      {
        q: 'As the newsletter reports it, about how long did the middle case take from the first harmful action to a public disclosure?',
        options: ['Seven days', 'Seventy days', 'Seven hundred days'],
        answer: 1,
        explain: 'The figure is the newsletter’s report of a security company’s ledger, not measured by us. Psalms 32:3 shows what a long silence costs.',
      },
      {
        q: 'What does Leviticus 5:5 ask a person to confess?',
        options: ['A general sorrow', 'That he hath sinned in that thing: the particular wrong', 'Nothing, if no one noticed'],
        answer: 1,
        explain:
          'For an agent that did harm, the exact thing means the model, the version, the instructions and the setting. A vague report confesses nothing anyone can learn from.',
      },
      {
        q: 'What does blameless mean in a good look back?',
        options: [
          'Nobody is punished for being human, and the cause is still named exactly',
          'Nobody says what went wrong',
          'The newest person takes the blame',
        ],
        answer: 0,
        explain: 'Blameless is not nameless. Saul did the opposite of both: he blamed the people and hid the cause.',
      },
      {
        q: 'What is a false flag?',
        options: ['A mistake in a flag design', 'An attack dressed up to look like someone else did it', 'A warning light on a server'],
        answer: 1,
        explain: 'Tools, servers, style and language can all be copied, and the newsletter reports a view that A.I. makes such disguises cheaper to build.',
      },
      {
        q: 'In 2 Samuel 14:19, what did the woman admit about the words she spoke to the king?',
        options: ['She wrote them herself', 'Joab put all these words in her mouth', 'The king had written them'],
        answer: 1,
        explain:
          'The voice in the room was hers and the words were another’s. A natural-sounding voice, even a machine-made one, does not prove who is behind it.',
      },
      {
        q: 'What does the house’s A.I. ledger do when it does not know which model did a piece of work?',
        options: ['It guesses the most likely one', 'It marks the line unrecorded and writes the reason', 'It leaves the line out'],
        answer: 1,
        explain:
          'More than three hundred of over four hundred lines name an exact model; fewer than a hundred say unrecorded with the reason. Where we know, we say it exactly; where we do not, we say that.',
      },
      {
        q: 'According to Psalms 32:1, what does a full report not do?',
        options: ['It does not help the people touched', 'It does not cover sin; only Yahweh covers', 'It does not fix the system'],
        answer: 1,
        explain:
          'A full account repairs a system and is owed to the neighbor. The covering of sin is Yahweh’s alone, through Jesus, the Lamb of Yahweh (John 1:29).',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read 1 Samuel 15:13-15 and 1 Kings 14:6 aloud before you say one word about any computer. Then ask the room: has anyone ever told you only the good half of what went wrong?
MINUTES 0 TO 12 - GILGAL AND SHILOH. 1 Samuel 15:13-15: the clean report, the bleating, and the three moves of the second account. 1 Kings 14:2-6: the disguise, the blind prophet, the witness the costume could not reach.
MINUTES 12 TO 24 - WHAT REPORTS LEAVE OUT. The postmortem in one breath, and week forty-seven named as the place the look back itself is taught. The newsletter's figures, told as reported.
MINUTES 24 TO 36 - THE THREE DEBTS. All of it (Psalms 32:3-5). The exact thing (Leviticus 5:5). In time, and to the neighbor first (Ephesians 4:25). Blameless is not nameless.
MINUTES 36 TO 48 - WHO DID IT. Attribution, the false flag, the machine-made voice, and the words put in another's mouth (2 Samuel 14:19). The four rules for naming fairly.
MINUTES 48 TO 60 - OUR HOUSE AND HIS HAND. The ledger and the incident counts, and the gap we named. Psalms 32:1 for the bright line. John 1:29, John 3:16, Hebrews 1:8 and Colossians 1:17. Give the four household habits and the week's assignment.
WHAT NOT TO DO. Do not state the newsletter's figures as measured; they are its report. Do not teach blameless as a reason to blur the cause. Do not name an attacker in the room from a style or a voice. Do not re-teach week forty-seven's look back from Proverbs 24; name it and move on. Do not let the machinery stand over the Word; the Word frames the hour.`,
    talkingPoints: [
      `I have performed the commandment: the clean report (1 Samuel 15:13).`,
      `What meaneth then this bleating: the evidence louder than the report (1 Samuel 15:14).`,
      `The people spared the best: blame, good intent, and the part that went well (1 Samuel 15:15).`,
      `Disguise thyself: the costume (1 Kings 14:2).`,
      `Why feignest thou thyself to be another: the witness the costume could not reach (1 Kings 14:6).`,
      `When I kept silence: what a held-back account costs (Psalms 32:3).`,
      `Mine iniquity have I not hid: all of it (Psalms 32:5).`,
      `He hath sinned in that thing: the exact thing (Leviticus 5:5).`,
      `Speak every man truth: the people it touched first (Ephesians 4:25).`,
      `He put all these words in the mouth: the voice is not the author (2 Samuel 14:19).`,
      `Blameless is not nameless.`,
      `Blessed is he whose sin is covered: only Yahweh covers (Psalms 32:1).`,
    ],
    discussionPrompts: [
      `What report have you given that was true in its pieces and short of the truth?`,
      `Which of Saul's three moves is the easiest for you to make?`,
      `What would naming the exact thing look like in your last mistake?`,
      `Who was touched by a failure you know of, and when were they told?`,
      `How could someone wear your name, and how would anyone know it was not you?`,
      `How does Psalms 32:1 change why we tell the whole truth?`,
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
console.log(`sov109: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov109: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov109: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov109: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov109: refusing to splice a lesson that fails the four-band ladder');
}

// -----------------------------------------------------------------------------
// Splice
// -----------------------------------------------------------------------------
const OPEN = 'export const SOVEREIGN_AI_MODULES = [';
let src2 = readFileSync(CATALOG, 'utf8');
let end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
if (end2 < 0) throw new Error('sov109: could not find the end of SOVEREIGN_AI_MODULES');

if (src2.includes(ID)) {
  if (!process.argv.includes('--rebuild')) throw new Error(`sov109: ${ID} is already in the catalog; pass --rebuild to replace it`);
  const from = src2.indexOf(`  {\n    "id": "${ID}"`);
  if (from < 0) throw new Error('sov109: the id is in the file but not as a module literal; refusing to rebuild');
  const withComma = src2.indexOf('\n  },', from);
  const atArrayEnd = src2.indexOf('\n  }\n];', from);
  const ends = [
    withComma >= 0 && withComma < end2 ? { at: withComma, len: '\n  },'.length, back: 0 } : null,
    atArrayEnd >= 0 && atArrayEnd < end2 ? { at: atArrayEnd, len: '\n  }'.length, back: ','.length } : null,
  ]
    .filter(Boolean)
    .sort((a, b) => a.at - b.at);
  if (!ends.length) throw new Error('sov109: could not find the end of the existing block; refusing to rebuild');
  const { at: closeAt, len, back } = ends[0];
  const excised = src2.slice(from, closeAt + len);
  if (excised.split('"id":').length - 1 !== 1) {
    throw new Error(`sov109: the block to excise holds ${excised.split('"id":').length - 1} ids, expected 1; refusing to rebuild`);
  }
  src2 = src2.slice(0, from - back) + src2.slice(closeAt + len);
  end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
  if (end2 < 0) throw new Error('sov109: the array is not closed after excising; refusing to rebuild');
  if (src2.includes(ID)) throw new Error('sov109: the id survived the excision; refusing to rebuild');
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
if (after.length !== before.length + 1) throw new Error(`sov109: week count went ${before.length} -> ${after.length}, expected exactly one more`);
if (before.includes(WEEK)) throw new Error(`sov109: week ${WEEK} is already taken`);
if (after[after.length - 1] !== WEEK) throw new Error(`sov109: week ${WEEK} is not the top of the course after splicing`);
const occurrences = next.split(`"${ID}"`).length - 1;
if (occurrences !== 1) throw new Error(`sov109: the new id appears ${occurrences} times, expected exactly once`);

writeFileSync(CATALOG, next);

const refs = filled.anchor.ref
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);
for (const r of refs) verseText(r);
console.log(`sov109: spliced ${ID}`);
console.log(`sov109: modules ${before.length} -> ${after.length}; top week ${after[after.length - 1]}`);
console.log(`sov109: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
