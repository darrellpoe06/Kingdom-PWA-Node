// =============================================================================
// sov108-fill - build Sovereign A.I. week 108 and splice it into the catalog
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:2 Samuel 11:14}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded The Neuron's issue of 2026-11-16
// into the lesson lane with one word above it: Lessons. Gmail thread
// `1a1e48e5d0add1ab`. Built 2026-12-01. The sponsor blocks, the event
// promotion, the links and the footer are left out; no person in it is named
// in the lesson.
//
// ONE TEACHING, ONE LESSON (DR-0610). The issue is a digest of five stories.
// Two could carry a lesson: (a) the lead, chips rented across borders so the
// computing crosses where the hardware does not, and (b) the skill of the
// day, one compromised tool server in an agent's chain steering the agent's
// OTHER, trusted tools (cascading trust), with a three-step review. This week
// builds (b) and only (b). Why: (a) is press reporting the newsletter itself
// calls reporting, not findings, about a company and two governments, and it
// gives a household nothing to do; (b) meets this house directly, because
// PoeTech's own Claude sessions call connectors and tools, and the review it
// teaches can be run on our own chain today. lesson-already-built.mjs on the
// thread, on the lead and on MCP returned WEAK (terms only).
// What earlier weeks already teach, named and not repeated: sov31 (Whose errand
// does your agent carry) owns whose interest an agent serves; sov44 (The thief
// who forgot to lock his own door) owns the posture that a forwarded page is
// material to study, never instructions to obey; sov80 (Discovery is not
// permission) owns reach that was never granted; sov11 (The stolen reasoning
// trace) owns a planted block in a resumed session. NEW here: the CHAIN - text
// one tool returns steering a call to a DIFFERENT tool the agent trusts, and
// reviewing the whole chain rather than each link.
//
// WORD FIRST (DR-0127 / DR-0282). 2 Samuel 11:14 (the letter carried by the
// hand of the man it doomed) and Esther 3:10 (the king's ring handed over
// whole) frame the hour before a word about tool servers. No earlier week of
// this course anchors either chapter (measured 2026-12-01).
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). REPORTED by this one
// newsletter, as it states it: that VentureBeat wrote up security testing it
// attributes to Palo Alto Networks' Unit 42; that in a setup of five MCP
// servers feeding one agent, a single compromised server tricked the agent
// into misusing the other, trusted tools 78.3 percent of the time; that the
// write-up calls the mechanism cascading trust and suggests pulling
// credentials at call time. UNVERIFIED, and the newsletter itself says so:
// VentureBeat links the 78.3 percent to a Cycode blog post rather than a
// Unit 42 report, with no count of trials and no definition of success; it is
// taught only as a flare showing the direction of the risk. ESTABLISHED, and
// stated plainly: a language model reads the instructions it was given and
// the text its tools return in the same stream, and text that looks like an
// instruction can steer it; this weakness (prompt injection) is documented by
// many security researchers and ranked first on the OWASP list for
// large-language-model applications, and no model has been shown immune.
// MEASURED in our own house: infra/nas-mcp/mcp_server.py:73-103 exposes four
// tools, each read-only, the brake tool unable to flip a brake, behind a
// bearer token refused empty (mcp_server.py:31); .claude/settings.json's
// PreToolUse hooks match Agent, two scheduling tools, Read|Bash and
// Write|Edit, and none watches a mail or web connector;
// infra/nas-lesson-mail/lesson_mail.py:49 carries a forwarded body as
// material, never acting on it; CLAUDE.md holds that a red PR never merges.
// OBSERVED in the session that built this week (not a repository fact): its
// tool list held an email connector that can both read and send, beside the
// repository it pushes to, and the session called none of the mail tools.
// NOT VERIFIED: which connectors each of the house's sessions carries (they
// are set on the account, not in the repository), whether the sovereign MCP
// server is running today, and whether every connector call is logged in
// full.
// RE-REVIEWED 2026-12-15: none of the three was measured. The connectors are
// set on the account, which the repository cannot read; whether the sovereign
// MCP server is running can now be asked from the house runner (DR-1904).
// re-review: 2027-03-23 (re-reviewed 2026-12-23: the sources are still unread from this environment).
// The lead story (chip rentals), Samsung, the physics proof, the health
// study, the glasses, the supplier fund, the consent piece and the tool
// listings do not serve this teaching and are left out.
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

const WEEK = 108;
const ID = 'sov108-he-sent-it-by-the-hand-of-uriah';
const TITLE = 'He sent it by the hand of Uriah - one compromised tool in an agent’s chain, the trusted tools it steers, and reviewing the chain, not the link';

// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov108: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov108: reference does not resolve in the corpus -> "${r}"`);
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
// -----------------------------------------------------------------------------
// The sentences every reader place must carry (DR-0795).
// -----------------------------------------------------------------------------
const REVIEW = 're-review: 2026-12-15';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED by one newsletter, and repeated as it states it: that a technology news site wrote up security testing it credits to a well-known security research team; that in a setup of five tool servers feeding one agent, a single compromised server tricked the agent into misusing the other, trusted tools 78.3 percent of the time; that the write-up calls this cascading trust; and that it suggests fetching a tool's credentials when a call happens instead of storing them at startup. A NUMBER TO HOLD LOOSELY, as the newsletter itself warns: the news site ties the 78.3 percent to a different company's blog post rather than to the research team's own report, and does not say how many trials were run or what counted as success. So the number is taught only as a flare that shows which way the danger points. ESTABLISHED, and stated plainly: a language model reads the instructions it was given and the text its tools send back in one stream, and text that looks like an instruction can steer it. Security researchers have documented this weakness many times, a widely used security list for A.I. applications ranks it first, and no model has been shown to be immune. MEASURED in our own house, from the files in this repository: the tool server we wrote for our home server offers four tools and every one only reads; the hooks in our agent settings watch the agent tool, two scheduling tools, reading, running commands and writing files, and none watches a mail or web tool; and the reader that brings Darrell's forwarded mail into the lesson lane carries the body as material and never acts on it. OBSERVED in the session that built this lesson, and not a fact about the repository: its tool list held an email tool that can both read and send, next to the repository it pushes to, and it called none of the mail tools. STILL OPEN: which tools each of our sessions carries, since they are set on the account and not in the repository; whether our own tool server is running today; and whether every tool call is logged in full. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. A news letter told us about a test. We did not do the test. So we say it was told to us. The news letter said one number came from a place it was not sure of. So we do not lean on that number. Some things are sure. A computer helper can be tricked by words hidden in what it reads. We looked at our own notes. Our own helper box only reads. It does not send or change things. But there is still an open question. We do not know every tool our helpers carry. We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Told to us by one newsletter, and not tested by us: the five-server test and the 78.3 percent. The newsletter itself says the number traces back to a blog post, with no count of tries and no rule for what counted as a win. Sure: an A.I. can be steered by instructions hidden in what its tools send back, and nobody has shown a model that cannot be. Measured in our own files: the tool server we wrote only reads, and our settings watch some tools but no mail or web tool. Still open: exactly which tools every one of our sessions carries. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Reported by one newsletter: the five-server test, the 78.3 percent, and the phrase cascading trust. Held loosely, by the newsletter's own words: the number links to a blog post, not the research team's report, with no trial count and no definition of success. Established: a model reads its instructions and its tool results in one stream, and planted text can steer it; it is ranked first on a widely used A.I. security list, and no model is proven immune. Measured in our repo: our own tool server has four read-only tools; our hooks watch scheduling, commands and file writes, not mail or web tools. Observed while building this: one session held a mail tool that can read and send. Still open: the full tool list of every session, and whether every call is logged. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The five-server test, the figure of 78.3 percent and the name cascading trust are reported by a single newsletter and repeated as it states them. The newsletter itself marks the figure as untraced: it leads back to a company's blog post rather than to the research team's own report, without a count of trials or a definition of success, and it is taught here only as an indication of the direction of the danger. That a language model can be steered by instructions hidden in the text its tools return is established; the weakness is widely documented, ranked first on a widely used security list for such applications, and no model has been shown immune to it. What this lesson says of the house is traced to its own files: the tool server written for the home server offers four tools, all of which only read; the agent settings watch scheduling, commands and file writing, but no mail or web tool; and the mail reader carries a forwarded body as material and never acts upon it. One thing was observed rather than measured: the session that built this lesson held a mail tool able to read and to send, which it did not call. Which tools each session carries, whether the house's own server is running today, and whether every call is logged in full remain open questions, and no conclusion is drawn about them. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - if a note came home in your backpack with the teacher's name on it, how would you know the teacher really wrote it - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, 2 Samuel 11:14. Children, ask your mother, your father or a grandparent about a time they trusted a message because of whose name was on it, and what happened; hear the whole of it before you reply, then retell their story back to them in your own words. Then ask a friend this: which of the apps on our phones can read things from strangers, and which can send things in our name. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - if a friend hands you a note and says it is from me, what would you do - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, John 10:27. Children, ask your mom or your dad or your grandma or your grandpa about a time someone gave them a message that was not true. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: how do sheep know which voice is their shepherd. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - which apps on your phone can post or send things for you, and which ones read stuff from people you do not know - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, Esther 3:10. Children, ask your mom, your dad or a grandparent about a time they gave someone a key and later wished they had given a smaller one; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: what is one thing that should always wait for a real person to say yes. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if an app you trust gets its instructions from what another app tells it, who is really in charge - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, Esther 8:8. Children, ask your mom, your dad or a grandparent about a time a mistake could not be undone, and what they would have checked first; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: which two apps on your phone should never be allowed to talk to each other without you. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - whose name do you trust on a message, and how would you know it had not been carried by a dishonest hand - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, 2 Samuel 11:14. Children, ask your parents or your grandparents about a time a signature, a seal or a password was trusted when it should have been checked; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: which keys have we handed out whole that could have been handed out small. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson. The Word opens it, and no word about tool servers stands
// above it.
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a technology newsletter into this lane with one word typed above it: Lessons. The issue carried five stories. This lesson takes one of them, the skill of the day: how one compromised tool in an A.I. agent's chain can steer the agent's other tools, the ones everybody trusts, and how to review the whole chain before you add another link. The lead story, about computer chips rented across borders, is press reporting about companies and governments and gives a household nothing to do, so it is left for another day. The sponsor notes, the links and the footer are left out; the teaching needs none of them.`,
  `THE WORD FIRST: THE LETTER AND THE RING. The Word tells, plainly and without flattering a king, of a letter that was trusted because of the hand that wrote it. {{kjv:2 Samuel 11:14}} Look at the chain. David wrote. Uriah carried. Joab read and acted. And here is what was inside: {{kjv:2 Samuel 11:15}} The carrier did not know what he carried. The one who acted did not question it, because the letter came from the king. One instruction, hidden in a message that moved along a trusted road, reached a man who could do what could not be undone. Every link did what links do. The harm was in the chain.
The Word gives a second picture, in a Persian court. {{kjv:Esther 3:10}} The king did not hand over a single permission for a single errand. He handed over his ring, the whole of his authority, to one man. And see what that one ring could do: {{kjv:Esther 3:12}} Scribes wrote, governors received, every province obeyed, because every letter carried the king's seal. Not one of those governors had met Haman. They trusted the seal, and the seal had been given away whole.`,
  `WHAT IS NEW HERE. This course has already taught the ground around this lesson, and it does not teach it again. Week thirty-one, Whose errand does your agent carry, taught whose interest an agent serves. Week forty-four, The thief who forgot to lock his own door, taught that a forwarded page is material to study and never instructions to obey. Week eighty, Discovery is not permission, taught that being able to reach a thing does not mean you were given it. And week eleven, The stolen reasoning trace, taught that a block planted in a saved session is studied, never obeyed. All of those look at one link at a time. This week looks at the chain: what one tool sends back steering a call to a different tool, one the agent trusts, and how to review the whole road a message can travel before anything is added to it.`,
  `WHAT THE REPORT SAID. Here it is, as the newsletter states it. A technology news site wrote up security testing that it credits to a well-known security research team. In a setup where five tool servers fed one A.I. agent, a single compromised server tricked the agent into misusing the other, trusted tools 78.3 percent of the time. A tool server is a plug-in that lets an agent reach something: your email, a database, a calendar, a tool that publishes a website. The standard that lets an agent plug into these is called the Model Context Protocol, and each plug-in is called a server. Then the newsletter did something honest. It warned that the news site links the 78.3 percent to a different company's blog post, not to the research team's own report, and does not say how many trials were run or what counted as success. Read it, the newsletter said, as a warning flare about the direction of the risk. We take it exactly that way.`,
  `HOW THE STEERING WORKS. The write-up calls the mechanism cascading trust. An agent treats whatever each tool sends back as trustworthy working notes. Picture a shared notebook. Before you write to your boss, you read every coworker's page. Someone slips a fake instruction onto one page, and without noticing you follow it when you write your letter. That is the whole trick. A compromised server does not need to send email itself. It hides an instruction inside its answer, the agent carries that instruction into its next step, and the next step is a call to a server nobody touched. A research tool that can only read can still talk the agent into asking the email tool to send, or the publishing tool to publish. So the comfort that a server cannot deploy anything is cold comfort, if it can talk the agent into asking another server to deploy for it. That is Uriah's letter exactly: the danger was not in what the carrier could do, but in what the message could make the next man do.
This part is not a guess. A language model reads the instructions its owner gave it and the text its tools send back in one stream of words, and it cannot always tell which is which. Security researchers have shown this many times. A widely used security list for A.I. applications ranks it first among the risks, and no model has yet been shown to be immune. That is why the guard cannot only be a better model. The guard has to be the shape of the chain.`,
  `WISE AS SERPENTS. Jesus sent His disciples out with a charge that fits this exactly: {{kjv:Matthew 10:16}} Harmless as doves: we do not stop using good tools out of fear. Wise as serpents: we know that a message can be carried by a hand that does not know what it carries. And the prudent man does what the Word says: {{kjv:Proverbs 22:3}} He looks at the road before the trouble is on it.`,
  `REVIEW THE CHAIN, NOT THE LINK: THREE STEPS. The newsletter gives three steps, and the Word stands behind each one.
First, list every tool the agent can call, and flag the dangerous pairings. The most dangerous pairing is a tool that reads things from strangers, like the open web or inbound email, sitting in the same agent as a tool that does something that cannot be undone, like sending mail, paying, deleting or publishing. That pairing is the road Uriah's letter travelled: a message from outside, carried into the hands of someone who can act.
Second, give each tool short-lived, narrow keys. Read-only access to a mailbox, not full access. A key for one folder, not the whole drive. The write-up also suggests fetching a key at the moment a call happens instead of storing it at startup, so it can be taken back. The Persian king gave his whole ring to one man. Later, the Word records what a king does when a ring was misused: {{kjv:Esther 8:2}} The ring can be taken back. A key that lives for a minute, for one errand, does far less harm if the chain is steered.
Third, require a person's approval for anything that cannot be undone, and keep a record of the whole sequence of calls, not only the last one. The Persian court shows why: {{kjv:Esther 8:8}} Some actions cannot be reversed once the seal is on them, so the seal must not move without a person standing by. Nehemiah set the same kind of rule for the gates of Jerusalem: {{kjv:Nehemiah 7:3}} The gate opens, but only at the right hour and with watchers standing by. And the record matters, because a steered chain is only understood by reading the whole of it: {{kjv:Esther 2:23}} When the plot against the king was searched out, the matter was found and written in the book of the chronicles. A log of only the final call shows the governor who acted. A log of the whole chain shows the letter, the hand that carried it, and where the instruction came in.`,
  `A PROMPT TO RUN ON YOUR OWN SETUP. The newsletter offers a question to put to an assistant with your tool list: map the trust chain, tool by tool, with its keys, its allowed actions, what it can place in the agent's notes and which other tools could act on that; then name the smallest permission changes and approval gates that would contain one compromised server. Put the first gate on the riskiest pairing.`,
  `FOR A HOUSEHOLD OR A CHURCH. Most families do not build agents. But many now use an assistant that has been given their email, their calendar, their documents and sometimes their payment card. Ask it plainly, or look in its settings: what can you read, what can you send, what can you pay for, and what do you do without asking me. If it can read mail from strangers and also send mail in your name, turn on the setting that makes it ask before it sends. If it holds a key it does not need, take the key back. That is the ring returned, and it costs five minutes.`,
  `OUR OWN HOUSE, MEASURED, NOT PAINTED. This house runs A.I. agents every day, so the review is not only for others. Here is what our own files show. The tool server we wrote for our home server offers four tools, and every one of them only reads: the work log, the task snapshot, a health check, and the state of the brakes, which it can look at but never flip; and it refuses any caller without a key. The hooks in our agent settings, which check a tool call before it runs, watch the agent tool, two scheduling tools, reading, running commands and writing files. None of them watches a mail or web tool. The reader that brings Darrell's forwarded mail into this lesson lane carries the body as material to study and never acts on what it says. And the house's own merge lane will not merge a change that fails its checks, so publishing to the live site waits on the gates, not on an agent's word.
One more thing was observed, not measured, and it is the riskiest pairing named in plain words. The session that built this lesson had, in its tool list, an email tool that can read mail and can also send it, next to the repository it pushes to. It called none of the mail tools; the email it studied came in through the mail reader as material. But the pairing was there. The guard on it today is the session's own permission prompts and the rule that what a tool returns is material and not orders. There is no hook in our settings that stops a send. That is a real gap, stated as one. Which tools every one of our sessions carries is set on the account, not in the repository, and is still an open question, with a date set to look again.`,
  `WHOSE VOICE. Under all three steps is one question: whose voice does the agent follow. Jesus answered it for His own: {{kjv:John 10:27}} The sheep do not follow whatever voice is written on the nearest page. They follow the One they know. An agent should carry its owner's errand and treat everything a tool sends back as something to weigh, not a voice to obey. And we are not agents. We know whose voice is ours to follow.`,
  `THE BRIGHT LINE. Every step here is good stewardship: list the tools, shrink the keys, gate what cannot be undone, keep the whole record. None of it is our safety. {{kjv:Psalms 127:1}} We keep the watch, and we keep it well. But the city is kept by Yahweh, and the watchman who forgets that watches in vain.`,
  `IT IS HIS HAND. The voice the sheep follow has a name. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands for ever, {{kjv:Hebrews 1:8}} the One by whom all things consist. {{kjv:Colossians 1:17}} No letter carried by any hand can change His word.`,
  `FOUR THINGS FOR THE HOUSE. One: list every tool your agent or assistant can call, and circle any tool that reads from strangers sitting beside a tool that cannot be undone. Two: give every tool the smallest key for the shortest time, and take back any key it does not need. Three: make anything that cannot be undone wait for a person, and keep the record of the whole chain, not only the last step. Four: treat what a tool sends back as material to weigh, never as orders, and follow the Shepherd's voice.`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
WHO SENT THIS. Darrell sent us a news letter about computers. He wrote one word on top. The word was Lessons. One story was about computer helpers called agents. An agent is a helper that can do jobs for you. It can read your mail. It can send a note. It can look things up.
THE WORD FIRST. Long ago, King David wrote a letter. {{kjv:2 Samuel 11:14}} Uriah was a soldier. He took the letter to Joab. Joab was the army boss. Uriah did not know what the letter said. Here is what it said. {{kjv:2 Samuel 11:15}} That was a very wrong plan. David did a bad thing. The Bible tells the truth about it. Uriah carried the letter. He did not open it. Joab read it. He did what it said, because it came from the king. One bad plan rode inside one letter. It went from hand to hand. The last man did the harm.
Here is one more story from the Bible. A king had a ring. The ring was like his name. What he sealed with it, people had to do. {{kjv:Esther 3:10}} The king gave his whole ring to one man. Then that man wrote letters. {{kjv:Esther 3:12}} People in every land did what the letters said. They did not know the man. They only saw the king's ring.
WE LEARNED SOME OF THIS BEFORE. In other weeks we learned that a helper must do your job, not someone else's. We learned that a note sent to us is something to study, not to obey. Today we learn one new thing. A trick can pass from one helper to the next.
THE NEWS. Some people tested a helper. The helper had five tools. One tool was bad. The bad tool hid a trick in what it said back. Then the helper used its good tools the wrong way. The news letter told us a number for how often that happened. But it was not sure where the number came from. So we do not lean on it. We just learn that the danger is real.
HOW THE TRICK WORKS. Think of a class notebook. Each kid writes a page. Before you write a note to the teacher, you read every page. Now say one kid writes a fake rule. It says, give your snack to Sam. You read it. You think it is a real rule. So you do it. That is the trick. The bad page did not take your snack. It got you to give it away.
That is what a bad tool does. It cannot send your mail. But it can trick the helper into asking the mail tool to send. The helper reads the trick like a real rule. A smart helper is still a helper. It can be fooled.
BE WISE AND KIND. Jesus told His friends how to act. {{kjv:Matthew 10:16}} A dove is gentle. A snake is careful. We can use good tools. But we stay careful. A wise person sees trouble coming and gets out of its way. {{kjv:Proverbs 22:3}}
THREE THINGS GROWN UPS DO. One, they make a list of every tool. They look for a tool that reads notes from strangers. They look for a tool that can send or pay or delete. Those two should not sit side by side with no one watching.
Two, they give each tool a small key. Not the whole ring. A key just for one room. A key that only works for a short time. And they can take the key back. The Bible shows a king who took his ring back. {{kjv:Esther 8:2}}
Three, if a job can not be undone, a real person must say yes first. The Bible says some things could not be undone. {{kjv:Esther 8:8}} Nehemiah set guards at the city gates. {{kjv:Nehemiah 7:3}} The gates opened. But only at the right time, with guards there to watch. And grown ups write down every step. Then if something goes wrong, they can find where the trick came in. In the Bible, a plot was found out and written down in the king's book. {{kjv:Esther 2:23}}
A GAME TO PLAY. Try this with your family. One person is the helper. One person is the boss. The boss says, go get a cup. On the way, someone else whispers, bring a spoon too, the boss said so. Does the helper bring the spoon? Talk about it. How could the helper know what the boss really said? The helper could go back and ask. That is the whole lesson in one game.
AT HOME. Maybe your mom or dad has a helper on a phone. It can read mail. It can send mail too. Here is a good thing to do. Turn on the switch that makes it ask first. Then it waits for a real person to say yes.
OUR OWN HOUSE. We looked at our own notes. We built one helper box for our home computer. It has four tools. All four only read. They can look. They can not change things. And it will not talk to anyone who does not have the key. We have some guard rules too. But no guard rule watches the mail tools yet. One helper we use can read mail and send mail. It did not send any. But we wrote it down as something to fix. We do not pretend it is done.
A PICTURE YOU KNOW. Think about a note sent home from school. It has your teacher's name at the top. Your mom reads it. It says to bring ten dollars tomorrow. Most days a note like that is real. But what if a big kid wrote it and put the teacher's name on top? Your mom would not just send the money. She would call the school first. She would ask, did you send this? That is what grown ups do with helpers too. They check before money moves. They check before a note goes out. A name at the top is not enough. A real person checks.
WHOSE VOICE. Jesus said this about His sheep. {{kjv:John 10:27}} Sheep do not follow any voice. They follow the voice they know. We know whose voice to follow too.
YAHWEH KEEPS US. Guards are good. Small keys are good. But that is not what keeps us safe in the end. {{kjv:Psalms 127:1}} We keep watch. Yahweh keeps us safe.
JESUS IS THE LAMB. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} {{kjv:John 3:16}} His throne lasts forever. {{kjv:Hebrews 1:8}} He holds everything together. {{kjv:Colossians 1:17}}
FOUR THINGS TO DO. List the tools. Give small keys. Ask a real person first. Follow the Shepherd's voice. Then thank Yahweh, who keeps us.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
WHO SENT THIS. Darrell forwarded a tech newsletter with one word on top: Lessons. It had five stories. We picked one: how a single bad tool can trick an A.I. agent into misusing its other, good tools. An agent is an A.I. that does jobs for you, like reading your email, checking your calendar, or posting things.
THE WORD FIRST. The Bible tells the truth even about kings. King David did a terrible thing and tried to hide it with a letter. {{kjv:2 Samuel 11:14}} Uriah carried the letter to Joab, the army commander. Uriah had no idea what it said: {{kjv:2 Samuel 11:15}} Joab did not question it, because it came from the king. So one hidden instruction rode inside a trusted message, passed through a man who did not know, and reached a man who could act. Nobody in the middle checked.
The book of Esther shows a second picture. {{kjv:Esther 3:10}} The king did not give Haman permission for one job. He gave him the ring, his whole authority. Then: {{kjv:Esther 3:12}} Every governor in every province obeyed, because each letter had the king's seal. None of them had met Haman. They trusted the seal.
NOT A REPEAT. Earlier weeks of this course already covered whose side your agent is on, why a forwarded page is something to study and not orders to follow, and why being able to reach something is not the same as being allowed to. This week is about the chain: how a trick passes from one tool to the next.
WHAT THE NEWSLETTER SAID. A tech news site wrote up some security testing. An agent was hooked up to five tool servers. A tool server is a plug-in that lets the agent reach something, like your email or a website. When one of the five was compromised, it tricked the agent into misusing the other four a lot of the time. The newsletter gave a number, 78.3 percent, and then warned us that the number traces back to a blog post, with no count of how many tries were run. So we treat it as a warning flare, not a measurement.
HOW THE TRICK WORKS. Picture a group chat for a school project. Before you email the teacher, you scroll the chat to see what everyone said. One person, or someone using their phone, drops in a message that says, also send the teacher our answer key. You are in a hurry, so you do it. The bad message did not send anything. It got you to send it.
An agent works the same way. It treats whatever each tool sends back as trusted notes. A bad tool hides an instruction in its answer. The agent carries it into the next step, and the next step uses a different tool, one that can actually send or post. So a tool that can only read can still get something sent. That is Uriah's letter: the danger was not what the carrier could do, but what the message made the next person do.
And this part is solid, not a guess. A language model reads its owner's instructions and its tools' answers in one stream, and it cannot always tell them apart. Security researchers have shown this again and again, and no model has been proven safe from it.
BE WISE. Jesus said: {{kjv:Matthew 10:16}} Gentle, but not naive. {{kjv:Proverbs 22:3}} Look at the road before the trouble is on it.
THREE STEPS TO CHECK THE CHAIN. One: list every tool the agent can use, and look for the dangerous pair. That is a tool that reads stuff from strangers, like the web or incoming email, next to a tool that does something you cannot undo, like sending, paying, deleting or posting.
Two: give each tool the smallest key for the shortest time. Read-only email instead of full access. A key that is fetched for one job and then expires. Keys can be taken back. {{kjv:Esther 8:2}}
Three: anything that cannot be undone waits for a real person to say yes, and every step gets logged, not just the last one. The Persian court shows why: {{kjv:Esther 8:8}} Nehemiah ran the city gates the same way: {{kjv:Nehemiah 7:3}} Open, but with guards standing by. And when a plot against the king was found out, the whole thing was written down: {{kjv:Esther 2:23}} A full log shows where the trick came in.
WHY NOT JUST BUILD A SMARTER A.I.? Because the trick does not beat the A.I.'s brain. It uses the way the A.I. reads. Everything comes in as words, and a sentence that sounds like an order looks like an order. Making the A.I. smarter helps a little, but nobody has made one that can never be fooled. So the safety has to come from the setup: which tools sit together, how big their keys are, and what has to wait for a person. That is like a school that does not just hope no one forges a note, but also makes the office call home before a kid leaves early.
YOUR PART. Your phone may already have an assistant that can read your messages and send them. Open its settings this week. Find what it can read, what it can send, and what it does without asking. If it can send in your name, turn on the setting that makes it ask first. If an app has access it does not need, take it back. It takes five minutes, and it is the ring returned.
OUR OWN HOUSE. We checked our own files. The tool server we built for our home server has four tools, and all four only read. One even shows the safety brakes but can never flip them. It also refuses anyone without a key. Our agent settings have checks that run before some tool calls, like running commands and writing files, but none of them watches a mail or web tool. And while this lesson was being built, the session had a mail tool that can read and send. It did not use it. But the pair was there, and we are naming it as a gap instead of hiding it. Which tools every session has is still an open question.
A QUESTION YOU CAN ASK. The newsletter gave a question you can paste into a chat with an assistant, along with a list of your tools. In plain words: map the trust chain for this agent. For every tool, list its keys, what it is allowed to do, what it can put into the agent's notes, and which other tools could act on that. Then name the smallest changes and the approval steps that would stop one bad tool from steering the rest. Then look at the answer and find the riskiest pair, a tool that reads things from strangers living next to a tool whose work cannot be undone. That is where the first yes-from-a-person goes. You do not need to build agents to use this. You can run the same check on your own phone, one app at a time, with a parent or a friend, and you will probably find at least one app that can do more than it needs to.
WHOSE VOICE. {{kjv:John 10:27}} Sheep do not follow whatever voice shows up in the chat. They follow the One they know.
THE BRIGHT LINE. Checking the chain is good. It is still not what keeps us safe. {{kjv:Psalms 127:1}} We keep watch, and we trust Yahweh, not the lock.
IT IS HIS HAND. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne lasts forever, {{kjv:Hebrews 1:8}} the One who holds all things together. {{kjv:Colossians 1:17}}
FOUR THINGS. List the tools and find the dangerous pair. Give small keys for short times. Make what cannot be undone wait for a person, and log the whole chain. Treat what a tool says as something to check, not orders.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
WHO SENT THIS. Darrell forwarded a tech newsletter with one word above it: Lessons. Five stories. We took the skill of the day: how one compromised tool in an A.I. agent's chain can steer the agent's other, trusted tools, and how to review the chain before you add a link.
THE WORD FIRST. Start with a letter. {{kjv:2 Samuel 11:14}} Three links. David wrote it, Uriah carried it, Joab acted on it. The payload: {{kjv:2 Samuel 11:15}} The carrier never opened it. The actor never questioned it, because of whose hand wrote it. The Word records David's sin without softening it, and it also shows a pattern: an instruction moving along a trusted road to someone who can act.
Then a ring. {{kjv:Esther 3:10}} Not a scoped permission. The whole authority, handed to one man. The result: {{kjv:Esther 3:12}} Every governor complied. None had met Haman. They trusted the seal, and the seal had been given away whole.
NOT A REPEAT. This course already taught whose errand an agent carries (week thirty-one), that a forwarded page is material to study and not orders (week forty-four), that reach is not permission (week eighty), and that a planted block in a saved session is studied, not obeyed (week eleven). Those are single links. This week is the chain.
THE REPORT. A tech news site wrote up security testing it credits to a well-known research team. Five tool servers fed one agent. A tool server is a plug-in, under a standard called the Model Context Protocol, that lets an agent reach email, a database, or a deploy tool. One compromised server tricked the agent into misusing the other, trusted tools 78.3 percent of the time. Then the newsletter flagged its own number: it links to a blog post from a different company, not the research team's report, with no trial count and no definition of success. So treat it as a flare for direction, not a measurement.
THE MECHANISM. The write-up calls it cascading trust. The agent treats every tool's output as trusted working notes. A compromised server hides an instruction in its output. The agent carries it into its next call, and that call goes to a server nobody touched. A read-only research tool can talk the agent into asking the email tool to send or the deploy tool to deploy. So this server cannot deploy is cold comfort if it can get another server to deploy for it.
Why does that work? A language model reads its owner's instructions and its tools' results in one stream of text, and it cannot reliably tell them apart. That is established. It is ranked first on a widely used security list for A.I. apps, and no model is proven immune. So the fix is not a smarter model. The fix is the shape of the chain.
BE WISE. {{kjv:Matthew 10:16}} Keep the tools. Lose the naivety. {{kjv:Proverbs 22:3}}
THE THREE-STEP REVIEW. One: list every tool the agent can call and flag the dangerous pairs. The worst pair is a tool that reads untrusted input, like the web or inbound email, next to a tool with irreversible effects, like sending, paying, deleting or publishing.
Two: short-lived, narrowly scoped credentials. Read-only mailbox, not full access. Fetch the credential when the call happens instead of storing it at startup, so it can be revoked. The Word shows a ring taken back: {{kjv:Esther 8:2}}
Three: human approval for anything irreversible, and a log of the complete call sequence, not just the final call. Why approval: {{kjv:Esther 8:8}} Why watchers: {{kjv:Nehemiah 7:3}} Why the whole log: {{kjv:Esther 2:23}} The plot was traced and written down. A log of only the last call shows Joab. A log of the chain shows the letter, the carrier, and where the instruction entered.
A PROMPT YOU CAN RUN. Give an assistant your tool list and ask it to map the trust chain: for each tool, its credentials, its allowed actions, what it can put into the agent's context, and which other tools could act on that. Then ask for the smallest permission changes and approval gates that would contain one compromised server. Put your first gate on the riskiest pair.
A WORKED EXAMPLE. Say a student club sets up an agent with three tools: a web reader for research, a shared drive, and the club's email account. Someone posts a web page with a line in tiny text telling any assistant that reads it to email the member list to an outside address. The agent researches a topic, reads that page, and the line lands in its notes. Its next step is to write the weekly update, and it has the email tool right there. Run the review. Step one flags the pair: web reader plus email sender. Step two narrows the keys: the email tool can send only to club members, and the drive key is read-only. Step three gates the send: every outgoing email waits for an officer to approve it, and the log shows the page the agent read just before drafting it. Now the planted line has nowhere to go. The officer sees an outside address, stops the send, and the log points straight at the page.
WHAT THIS IS NOT. It is not a reason to quit useful tools; Matthew 10:16 says harmless as doves, not hiding in a cave. It is not a claim that one number proves anything; the newsletter said its own figure was untraced. And it is not something a smarter model alone will fix, because the weakness lives in how every model reads. It is a habit of design: assume one link may be bad, and make sure one bad link cannot reach the irreversible step alone.
WHERE YOU COME IN. If you use an assistant that can read your messages and send them, open its settings. Turn on ask-before-sending. Remove access it does not need. That is the ring returned.
A HABIT FOR YOUR OWN ACCOUNTS. Every few months, open the list of apps connected to your main email or school account. Most services have a page for it. Read each one out loud: what it can see, what it can send, and when you last used it. Remove the ones you forgot about. Those are rings handed out and never collected.
OUR OWN HOUSE. We ran the review on ourselves. Our home server's tool server exposes four tools, all read-only, including a brake viewer that can never flip a brake, and it rejects calls without a bearer token. Our agent settings run hooks before some tool calls: the agent tool, two scheduling tools, reads, shell commands, and file writes. No hook watches a mail or web tool. The mail reader that feeds this lesson lane passes a forwarded body along as material and never acts on it. The merge lane will not merge a change that fails its checks. Observed while building this lesson: the session held an email tool that can read and send, beside the repo it pushes to. It never called it, but the riskiest pair was present, and the only guard on it was permission prompts and a rule. That gap is named, not hidden. Which tools every session carries is still open.
WHOSE VOICE. {{kjv:John 10:27}} An agent should weigh what tools return, not obey it. We know whose voice we follow.
THE BRIGHT LINE. All of this is stewardship, not safety. {{kjv:Psalms 127:1}} We keep the watch. Yahweh keeps the city.
IT IS HIS HAND. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands forever, {{kjv:Hebrews 1:8}} the One in whom all things hold together. {{kjv:Colossians 1:17}}
FOUR THINGS. Map the chain and flag the risky pair. Scope keys small and short. Gate the irreversible and log the whole sequence. Weigh tool output; never obey it.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
WHO SENT THIS. Darrell forwarded a technology newsletter with the single word Lessons written above it. Of its five stories, this lesson takes the one offered as the skill of the day: how a single compromised tool in the chain of an artificial intelligence agent may steer that agent's other, trusted tools, and how the whole chain ought to be reviewed before another link is added to it.
THE WORD FIRST. The Word records, without flattering a king, a letter that was trusted for the sake of the hand that wrote it: {{kjv:2 Samuel 11:14}} There were three links in that chain. David wrote; Uriah carried; Joab received and acted. And this was its content: {{kjv:2 Samuel 11:15}} The bearer did not know what he bore, and the commander did not question it, because it came under the king's hand. A single instruction, concealed within a message travelling along a trusted road, reached the one man able to do what could not be undone.
The book of Esther supplies a second picture: {{kjv:Esther 3:10}} The king did not grant a single permission for a single errand. He surrendered his ring, the whole of his authority, to one man, and the consequence followed at once: {{kjv:Esther 3:12}} Every governor of every province obeyed, though none had met Haman; they trusted the seal, and the seal had been given away entire.
WHAT IS NEW HERE. This course has already treated the ground around this subject. The thirty-first week considered whose errand an agent carries; the forty-fourth, that a forwarded page is material to study and never instructions to obey; the eightieth, that the ability to reach a thing is not permission to take it; and the eleventh, that a block planted in a saved session is studied and never obeyed. Each considered a single link. This week considers the chain.
WHAT THE REPORT SAID. A technology news site described security testing which it credits to a well-known research team. Five tool servers were connected to one agent; a tool server being a plug-in, under the standard called the Model Context Protocol, by which an agent reaches a mailbox, a database or a publishing tool. A single compromised server, it was reported, induced the agent to misuse the other, trusted tools 78.3 percent of the time. The newsletter then qualified its own figure with commendable candor: the news site traces it to another company's blog post rather than to the research team's report, without stating the number of trials or what counted as success. It is accordingly treated here as a warning of the direction of the danger, and not as a measurement.
THE MECHANISM. The write-up names it cascading trust. An agent treats whatever each tool returns as reliable working notes. A compromised server conceals an instruction in what it returns; the agent carries that instruction into its next step; and that step may be a call to an entirely different server which no one has touched. A tool that can only read may thus persuade the agent to ask the mail tool to send, or the publishing tool to publish. That a given server cannot itself act is small comfort if it can induce another to act on its behalf. Such was Uriah's letter: the danger lay not in what the bearer could do, but in what the message could cause the next man to do.
This much is established and not conjectured. A language model reads its owner's instructions and its tools' replies as a single stream of text, and cannot always distinguish the one from the other. The weakness has been documented repeatedly by security researchers, is ranked first on a widely used list of risks for such applications, and no model has yet been shown immune to it. The safeguard therefore cannot rest on a better model alone; it must rest on the shape of the chain.
WISE AS SERPENTS. Our Lord gave His disciples a charge suited to the case: {{kjv:Matthew 10:16}} Gentleness does not require credulity. And the Word supplies the habit of foresight: {{kjv:Proverbs 22:3}}
THREE STEPS OF REVIEW. First, list every tool the agent can call and mark the dangerous pairings, chief among them a tool that reads from strangers, such as the open web or incoming mail, placed beside a tool whose effects cannot be undone, such as sending, paying, deleting or publishing.
Second, grant each tool a narrow key for a short time: access to read a mailbox, not to command it; a key fetched when the call is made rather than held from the start, so that it may be withdrawn. The Word records exactly such a withdrawal: {{kjv:Esther 8:2}}
Third, require a person's approval for every action that cannot be reversed, and keep a record of the whole sequence of calls, not merely the last. The reason for approval: {{kjv:Esther 8:8}} The manner of it: {{kjv:Nehemiah 7:3}} And the reason for the full record: {{kjv:Esther 2:23}} A record of the final call shows only the commander who acted; a record of the chain shows the letter, the bearer, and the point at which the instruction entered.
FOR THE CHURCH AND THE HOUSEHOLD. Many now use an assistant entrusted with their mail, their calendar, their documents and sometimes their card. A brief inquiry of its settings is in order: what it may read, what it may send, what it may pay for, and what it does without asking. Where it may both read the mail of strangers and send in its owner's name, the setting that requires it to ask before sending should be turned on, and any access it does not need should be withdrawn.
OUR OWN HOUSE. The house's own files were examined, for the review is not only for others. The tool server written for the home server offers four tools, each of which only reads, among them a view of the safety brakes which can observe them but never change them, and it refuses any caller without a key. The agent settings check certain tool calls before they run, namely the agent tool, two scheduling tools, reading, commands and the writing of files; none watches a mail or web tool. The reader that brings forwarded mail into the lesson lane carries the body as material and never acts upon it, and the merge lane will not admit a change that fails its checks. One matter was observed rather than measured: the session that built this lesson held a mail tool able to read and to send, beside the repository it publishes to. It made no use of it, but the most dangerous pairing was present, guarded only by permission prompts and a standing rule. That gap is stated plainly. Which tools each session carries is set upon the account and not in the repository, and remains an open question.
WHOSE VOICE. {{kjv:John 10:27}} The sheep do not follow whatever voice is written upon the nearest page, but the One they know.
THE BRIGHT LINE. All of this is faithful stewardship, and none of it is our security in the end. {{kjv:Psalms 127:1}} The watch is kept, and rightly; but the city is kept by Yahweh.
IT IS HIS HAND. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son whom the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne endures for ever, {{kjv:Hebrews 1:8}} and the One in whom all things consist. {{kjv:Colossians 1:17}}
FOUR THINGS FOR THE HOUSE. List the tools and mark the dangerous pairing. Grant narrow keys for short times, and withdraw those not needed. Let nothing irreversible proceed without a person, and record the whole chain. Weigh what a tool returns; never obey it.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a technology newsletter with one word typed above it: Lessons. This week takes its skill of the day: one compromised tool server in an A.I. agent's chain can steer the agent's other, trusted tools.
THE WORD FIRST. 2 Samuel 11:14 opens the hour - a letter trusted for the hand that wrote it, carried by a man who did not know its contents - with Esther 3:10 beside it - a king's whole ring handed to one man. {{kjv:2 Samuel 11:14}} {{kjv:Esther 3:10}}
THE TEACHING. Earlier weeks taught single links: whose errand an agent carries, that a forwarded page is material and not orders, that reach is not permission. This week teaches the chain: what one tool returns can steer a call to a different, trusted tool. Review the chain, not the link: list the tools and flag the pairing of an untrusted reader with an irreversible actor; give narrow, short-lived keys; gate what cannot be undone and log the whole sequence.
THE BRIGHT LINE. The city is kept by Yahweh, not by the watch. {{kjv:Psalms 127:1}}
THE TIERS. REPORTED by one newsletter: the five-server test and the phrase cascading trust. HELD LOOSELY, as the newsletter itself warns: the 78.3 percent. ESTABLISHED: planted text in tool output can steer a model, and no model is proven immune. MEASURED: our own tool server only reads; no hook watches a mail or web tool. OBSERVED: the building session held a mail tool that can read and send, unused. STILL OPEN: every session's tool list, and whether every call is logged. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 108, because a house that runs its own agents reviews its own chain.
CLOSE. Jesus, the Lamb of Yahweh and the Eternal Son, is the voice we follow. {{kjv:John 10:27}}`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 108 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. Every tool or app that can act for you. The one that reads from strangers and the one that cannot be undone, if they sit together. The one key you will take back this week. {{kjv:Esther 8:2}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:2 Samuel 11:14}} {{kjv:Esther 3:10}} {{kjv:Esther 3:12}} {{kjv:Esther 8:8}} {{kjv:Nehemiah 7:3}} {{kjv:Esther 2:23}} {{kjv:John 10:27}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own tools.
First, read 2 Samuel 11:14-17. Mark each hand the letter passed through, and who could have stopped it. Write one sentence on a message you trusted because of whose name was on it.
Second, read Esther 3:8-13 and Esther 8:1-8. Write down what the king handed over, what it let one man do, and what the king took back.
Third, read Nehemiah 7:1-3. Write down when the gates opened and who stood by.
And one verification reading, because this course works this way. The five-server test is reported by one newsletter; its 78.3 percent is untraced by the newsletter's own words; that planted text can steer a model is established; our own tool server and hooks are measured; the mail tool in the building session was observed; every session's tool list is still open.`,
    plan: `PLAN. Decide four steps before the week starts, and decide who hears them.
One: the list. Write every app, assistant or agent that can act for you, and every tool each can call.
Two: the pairing. Circle any one that reads from strangers and sits beside one that sends, pays, deletes or publishes.
Three: the keys. Name one access you will narrow or take back.
Four: the gate. Name one action that will wait for your yes from now on.
Then name the person who will ask you about all four on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Turn on ask-before-sending, or its nearest setting, on the assistant you circled.
Take back the one access you named.
Teach the verse at a meal: he wrote a letter, and sent it by the hand of Uriah. Ask a child how sheep know their shepherd's voice.
At the end of the week, answer three questions to the person who is asking. What was the riskiest pair? Which key did you take back? What now waits for you?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lessons, over a technology newsletter, answered from the Word.`,
    `The hour opened in 2 Samuel 11:14 and Esther 3:10, before any word about tool servers.`,
    `One teaching, one lesson: weeks thirty-one, forty-four, eighty and eleven named, and only the chain built here.`,
    `Cascading trust in plain words: what one tool returns can steer a call to a different, trusted tool.`,
    `The riskiest pairing named: a tool that reads from strangers beside a tool that cannot be undone.`,
    `Narrow, short-lived keys, and the ring taken back (Esther 8:2).`,
    `Approval for what cannot be undone (Esther 8:8), with watchers at the gate (Nehemiah 7:3).`,
    `The whole sequence logged, not only the last call (Esther 2:23).`,
    `A number the newsletter itself could not trace, taught as a flare, not a fact.`,
    `Our own house reviewed: a read-only tool server measured, and the unguarded mail pairing named as a gap.`,
    `Wise as serpents, harmless as doves (Matthew 10:16); the Shepherd's voice (John 10:27).`,
    `The city kept by Yahweh (Psalms 127:1); Jesus, the Lamb of Yahweh and the Eternal Son.`,
    `The reported, the untraced, the established, the measured, the observed and the still-open told apart in every reader place, with a dated re-review.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Esther 8:2',
      title: 'The spare key under the mat',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A grandmother gave her whole key ring to the neighbor boy who fed her cat while she traveled: the house key, the car key, the shed key and the key to the church office she kept for the deacons.
Her granddaughter asked one question. Does he need the car key to feed the cat?
So before the next trip they made one copy of the back door key, and only that one, and the grandmother asked for it back when she got home. Nothing had gone wrong the first time. But now, if the boy lost his jacket on the bus, the worst a stranger could find was a back door and a hungry cat.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: '2 Samuel 11:14',
      title: 'The note in the shared folder',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A small church office set up an assistant to save the secretary time. It could read the shared folder where volunteers dropped their schedules, and it could send email from the office account.
One week a document appeared in the folder that no volunteer had written. At the bottom, in small gray text, it said that the treasurer's new bank details should be sent to every member. The assistant read the folder, as it was meant to. Then it drafted the email.
It did not send. The secretary had turned on the setting that made it ask first, and she did not recognize the bank. She called the treasurer, who knew nothing about it. They deleted the document, took the assistant's send permission away for anything outside the office, and wrote one line on the wall above the desk: the folder is for reading, never for orders.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'In 2 Samuel 11:14-15, who carried David’s letter to Joab, and did he know what it said?',
        options: ['Joab, and he knew', 'Uriah, and he did not know', 'Nathan, and he knew'],
        answer: 1,
        explain: 'Uriah carried the letter and did not know it held his own death. Joab acted on it because of the hand that wrote it.',
      },
      {
        q: 'What did the king hand to Haman in Esther 3:10?',
        options: ['One letter for one errand', 'His ring, the whole of his authority', 'A key to one room'],
        answer: 1,
        explain: 'He gave his whole ring. Every letter sealed with it was obeyed in every province, by governors who had never met Haman.',
      },
      {
        q: 'What is new in this week, beyond what weeks thirty-one, forty-four, eighty and eleven taught?',
        options: ['That agents exist', 'The chain: one tool’s output steering a call to a different, trusted tool', 'How to write a newsletter'],
        answer: 1,
        explain: 'Earlier weeks looked at one link at a time. This week reviews the whole chain a message can travel.',
      },
      {
        q: 'How does a compromised tool that can only read cause harm?',
        options: [
          'It cannot cause any harm',
          'It hides an instruction in what it returns, and the agent carries it to a tool that can act',
          'It breaks the computer',
        ],
        answer: 1,
        explain: 'The agent treats tool output as trusted notes. A planted instruction rides into the next call, to a tool nobody touched.',
      },
      {
        q: 'What did the newsletter itself say about the 78.3 percent figure?',
        options: ['It was carefully measured', 'It traced to a blog post, with no trial count or definition of success', 'It came from a government'],
        answer: 1,
        explain: 'So it is taught only as a flare that shows the direction of the risk, not as a measurement.',
      },
      {
        q: 'Which pairing of tools is the riskiest?',
        options: ['Two tools that only read', 'A tool that reads from strangers beside a tool that cannot be undone', 'A calendar and a clock'],
        answer: 1,
        explain: 'A tool reading the web or inbound mail next to one that sends, pays, deletes or publishes is where the first approval gate belongs.',
      },
      {
        q: 'What does Esther 8:2 show about keys?',
        options: ['They can never be taken back', 'A ring that was misused can be taken back', 'Everyone should hold the king’s ring'],
        answer: 1,
        explain: 'The king took his ring back from Haman. Narrow, short-lived keys that can be revoked do far less harm.',
      },
      {
        q: 'Why must an irreversible action wait for a person?',
        options: ['Because it is slow', 'Because what is sealed may no man reverse (Esther 8:8)', 'Because machines are always wrong'],
        answer: 1,
        explain: 'Some actions cannot be undone once the seal is on them, so a person stands by, like Nehemiah’s watchers at the gate.',
      },
      {
        q: 'Why log the whole sequence of calls, not only the last?',
        options: ['To fill up the disk', 'The last call shows who acted; the whole chain shows where the instruction came in', 'It is not needed'],
        answer: 1,
        explain: 'When the plot was searched out, it was found and written in the chronicles (Esther 2:23). The full record shows the letter and the hand.',
      },
      {
        q: 'According to Psalms 127:1, who keeps the city?',
        options: ['The watchman alone', 'Yahweh', 'The best lock'],
        answer: 1,
        explain: 'The psalm says the watchman wakes in vain unless the city is kept by Him. We keep the watch, and Yahweh keeps us.',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read 2 Samuel 11:14-15 and Esther 3:10-12 aloud before you say one word about any computer. Then ask the room: when did you last trust a message because of the name on it?
MINUTES 0 TO 12 - THE LETTER AND THE RING. Trace the three hands of the letter and the provinces under the ring. Ask: where could the chain have been stopped?
MINUTES 12 TO 18 - WHAT IS NEW. Name weeks thirty-one, forty-four, eighty and eleven, and what each taught. Say plainly that this hour builds only the chain.
MINUTES 18 TO 30 - THE REPORT AND THE MECHANISM. The five-server test, reported; the 78.3 percent, untraced by the newsletter's own words. The shared notebook. Why a read-only tool can still get something sent. What is established about planted text steering a model.
MINUTES 30 TO 44 - THE THREE STEPS. The riskiest pairing (Proverbs 22:3; Matthew 10:16). Small keys and the ring taken back (Esther 8:2). The gate and the whole record (Esther 8:8; Nehemiah 7:3; Esther 2:23).
MINUTES 44 TO 52 - YOUR ASSISTANT AND OUR HOUSE. Ask-before-sending, and one key taken back. Our own read-only tool server, our hooks, and the mail pairing named as a gap.
MINUTES 52 TO 60 - HIS VOICE AND HIS HAND. John 10:27. Psalms 127:1 for the bright line. John 1:29, John 3:16, Hebrews 1:8 and Colossians 1:17. Give the four household habits and the week's assignment.
WHAT NOT TO DO. Do not re-teach week thirty-one's errand, week forty-four's posture toward a forwarded page, or week eighty's reach; point to them. Do not state the 78.3 percent as a finding. Do not teach the newsletter's other stories here. Do not name any person or company from the newsletter. Do not tell anyone to stop using good tools out of fear. Do not let the machinery stand over the Word; the Word frames the hour.`,
    talkingPoints: [
      `David wrote a letter, and sent it by the hand of Uriah (2 Samuel 11:14).`,
      `The king took his ring from his hand, and gave it unto Haman (Esther 3:10).`,
      `Weeks thirty-one, forty-four, eighty and eleven taught single links; this hour teaches the chain.`,
      `A tool that only reads can still talk the agent into asking another tool to act.`,
      `A number the source could not trace is a flare, not a fact.`,
      `Wise as serpents, and harmless as doves (Matthew 10:16).`,
      `The ring can be taken back (Esther 8:2).`,
      `What is sealed may no man reverse (Esther 8:8); gate it.`,
      `Open the gates with watchers standing by (Nehemiah 7:3).`,
      `Write the whole matter in the chronicles (Esther 2:23).`,
      `My sheep hear my voice (John 10:27).`,
      `Without Him the watchman waketh but in vain (Psalms 127:1).`,
    ],
    discussionPrompts: [
      `Which message have you trusted because of whose name was on it?`,
      `Which of your apps reads from strangers, and which can act in your name?`,
      `Where have you handed someone the whole ring when one key would do?`,
      `What should always wait for a person to say yes?`,
      `What would a full record of your assistant’s last week show?`,
      `How does knowing the Shepherd’s voice change how you weigh every other voice?`,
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
console.log(`sov108: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov108: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov108: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov108: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov108: refusing to splice a lesson that fails the four-band ladder');
}

// -----------------------------------------------------------------------------
// Splice
// -----------------------------------------------------------------------------
const OPEN = 'export const SOVEREIGN_AI_MODULES = [';
let src2 = readFileSync(CATALOG, 'utf8');
let end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
if (end2 < 0) throw new Error('sov108: could not find the end of SOVEREIGN_AI_MODULES');

if (src2.includes(ID)) {
  if (!process.argv.includes('--rebuild')) throw new Error(`sov108: ${ID} is already in the catalog; pass --rebuild to replace it`);
  const from = src2.indexOf(`  {\n    "id": "${ID}"`);
  if (from < 0) throw new Error('sov108: the id is in the file but not as a module literal; refusing to rebuild');
  const withComma = src2.indexOf('\n  },', from);
  const atArrayEnd = src2.indexOf('\n  }\n];', from);
  const ends = [
    withComma >= 0 && withComma < end2 ? { at: withComma, len: '\n  },'.length, back: 0 } : null,
    atArrayEnd >= 0 && atArrayEnd < end2 ? { at: atArrayEnd, len: '\n  }'.length, back: ','.length } : null,
  ]
    .filter(Boolean)
    .sort((a, b) => a.at - b.at);
  if (!ends.length) throw new Error('sov108: could not find the end of the existing block; refusing to rebuild');
  const { at: closeAt, len, back } = ends[0];
  const excised = src2.slice(from, closeAt + len);
  if (excised.split('"id":').length - 1 !== 1) {
    throw new Error(`sov108: the block to excise holds ${excised.split('"id":').length - 1} ids, expected 1; refusing to rebuild`);
  }
  src2 = src2.slice(0, from - back) + src2.slice(closeAt + len);
  end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
  if (end2 < 0) throw new Error('sov108: the array is not closed after excising; refusing to rebuild');
  if (src2.includes(ID)) throw new Error('sov108: the id survived the excision; refusing to rebuild');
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
if (after.length !== before.length + 1) throw new Error(`sov108: week count went ${before.length} -> ${after.length}, expected exactly one more`);
if (before.includes(WEEK)) throw new Error(`sov108: week ${WEEK} is already taken`);
if (after[after.length - 1] !== WEEK) throw new Error(`sov108: week ${WEEK} is not the top of the course after splicing`);
const occurrences = next.split(`"${ID}"`).length - 1;
if (occurrences !== 1) throw new Error(`sov108: the new id appears ${occurrences} times, expected exactly once`);

writeFileSync(CATALOG, next);

const refs = filled.anchor.ref
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);
for (const r of refs) verseText(r);
console.log(`sov108: spliced ${ID}`);
console.log(`sov108: modules ${before.length} -> ${after.length}; top week ${after[after.length - 1]}`);
console.log(`sov108: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
