// =============================================================================
// sov111-fill - build Sovereign A.I. week 111 and splice it into the catalog
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:Exodus 18:22}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded a single-topic A.I. newsletter
// deep dive (dated 2026-11-14) on multiplayer A.I. into the lesson lane with
// one word above it: Lessons. Gmail thread `1a1f0900a5a908e1`. Built
// 2026-12-07. Links, the advertising block and contact details were removed
// before it reached this lane. The advertised workspace product is never
// taught and never named as a recommendation.
//
// THE NUMBER. Weeks 104 to 110 were reserved and open as pull requests on the
// day this was built (reserve/sov104 .. reserve/sov110). This build claimed
// reserve/sov111 with an empty lease and takes the next free week; the course's
// contiguity hold records 104..110 as in flight on this branch.
//
// ONE TEACHING, ONE LESSON (DR-0610). lesson-already-built.mjs --thread found
// nothing; --subject matched terms only. Already taught and NAMED, not
// re-taught: week 23 (the swarm that agreed together, DR-0505) and week 45 (no
// single witness, the office of the critic, DR-1146) own the point that
// several agents agreeing is not validation; week 19 (the servant under
// authority), week 29 (the agent past the bound), week 31 (whose errand the
// agent carries) and week 70 (every one over against his house) are the
// neighbors. DR-0077 records this repository's own orchestrated lanes. NEW
// HERE: the four things an agent needs to be a teammate (shared context,
// ownership with an accountable person, tools and permissions without
// unrestricted authority, continuity of what is finished, blocked or awaiting
// approval); preparation told apart from commitment; more agents not meaning
// better results; and the test that the people work better.
//
// WORD FIRST (DR-0127 / DR-0282). Exodus 18:22 and Judges 7:2 frame the hour
// before a word about agents.
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). The forward is a newsletter,
// so every figure in it is REPORTED and taught as its report: the 275
// notifications a day (a large software maker's 2025 work-trend report), the
// 791-professional field experiment, and the 260-configuration multi-agent
// study. Its launch scenario is its own illustration and is taught as one.
// MEASURED in this repository on 2026-12-07: CLAUDE.md is loaded first by every
// session; one lesson is one branch, one pull request and one record with its
// number reserved on origin first (scripts/new-lesson.mjs,
// scripts/lib/reserve-ref.mjs); one-thread-one-record-guard refuses a thread
// claimed twice; auto-merge.yml merges only on green and the `hold` label
// disarms it (PR #1339, 2026-08-25); CLAUDE.md names real money, a destructive
// step and a new outside publication as places the agent stops; the lesson
// builder releases a dead claim after 90 minutes and gives a row up after three
// releases (DR-1778); seven earlier weeks of this course (104 to 110) were open
// at once, five since 2026-12-01 and five of them in conflict with main, read
// from the repository's pull requests on the build day. STILL OPEN: whether
// this way of working has made the person's work better (no count of
// re-explained context, carried information or waiting handoffs exists), and
// why each of the seven earlier weeks has waited. re-review: 2027-01-15.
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

const WEEK = 111;
const ID = 'sov111-every-great-matter-they-shall-bring-unto-thee';
const TITLE =
  'Every great matter they shall bring unto thee - when agents join the team: shared context, an owner, bounded authority, a kept record, and a people at peace';

// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov111: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov111: reference does not resolve in the corpus -> "${r}"`);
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
const REVIEW = 're-review: 2027-01-15';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. ESTABLISHED, and stated plainly: an agent acts only on the context it is given; a task with no owner has no one to answer for it; a sent, spent or promised step cannot be taken back like a draft; and an error passed along is repeated by every hand that trusts it. REPORTED by the newsletter, taught only as its report: 275 interruptions a day (a 2025 work-trend report), the 791-professional experiment, and the 260-setup study. The launch story is its own illustration. MEASURED in our own files: one rule book every session loads first; one lesson to one branch, pull request and record; a merge lane that moves only on green and stops at a hold; named stop points; dead claims released with a reason; and seven earlier weeks of this course open at once, five in conflict with the main line. STILL OPEN: whether this way of working has made the person's own work better, and why each of those seven has waited. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. Some things are sure. A helper can only use what it is told. A job with no grown-up in charge gets lost. A promise is hard to take back. A letter about computers told us about some studies. We tell you what it said, but we did not do those studies. We looked at our own app too. Our helpers each get one job and one place to write it down. Some steps always stop for a person. Seven of our lessons were waiting in line at once. Some things are still open. We do not know yet if all these helpers make the work easier for the people. We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Sure: a helper can only work with what it is told, a job needs someone in charge, and a promise is harder to take back than a draft. Reported by the newsletter, not checked by us: a work report counting 275 interruptions a day, a study of 791 workers, and a study of 260 agent setups. Measured in our own files: one rule book every helper reads first, one lesson to one branch and one record, a merge that waits for every check, a hold a person can place, and seven earlier lessons of this course waiting at once. Still open: whether all of this makes the person's work better, and why those seven have waited. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Established: an agent acts only on the context it has; work with no owner has no one accountable; a sent message, a purchase or a promise cannot be undone like a draft; an error handed on spreads. Reported, newsletter figures only: 275 interruptions a day (a 2025 work-trend report), 791 professionals in a 2026 field experiment, 260 multi-agent setups in a 2026 study. Measured in our repo: one rule file loaded first, one lesson per branch, pull request and record, a merge lane that waits for green and obeys a hold, named stop points for money, deletion and outside publishing, dead claims released, and seven earlier weeks open at once, five in conflict. Still open: whether the person's work got better, and why those seven waited. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. That an agent acts only on the context it is given, that work without a named owner has no one to answer for it, that a sent message, a purchase or a promise cannot be withdrawn as a draft can, and that an error passed along is repeated by each hand that trusts it, are established. The figures in this lesson are the newsletter's: the 275 interruptions a day from a large software maker's 2025 work-trend report, the 2026 field experiment with 791 professionals, and the 2026 study of 260 multi-agent arrangements; they are reported as its report. The launch story is its own illustration. What this lesson says of the house is traced to its own files: one rule book read first by every session, one lesson to one branch, one pull request and one record, a merge lane that moves only when every check passes and halts at a person's hold, named matters on which an agent must stop, dead claims released with a reason, and seven earlier weeks of this course open together on the day this was written, five of them in conflict with the main line. Whether this manner of working has made the person's own work better, and why each of those seven has waited, remain open questions, and no conclusion is drawn about them. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - when you share a job with other people, what do they need to know before they can really help you - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, Exodus 18:22. Children, ask your mother, your father or a grandparent about a time they carried a whole job alone until someone helped them divide it, and what changed; hear the whole of it before you reply, then retell their story back to them in your own words. Then ask a friend this: where are we preparing, and where are we promising. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - when we clean the house together, who does which job, and who checks that it is done - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, Exodus 18:22. Children, ask your mom or your dad or your grandma or your grandpa about a time they had too much work for one person. Who helped? Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: what is one job we can share, and who is in charge of it. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - in a group project, what goes wrong when nobody knows who owns which part - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, Judges 7:2. Children, ask your mom, your dad or a grandparent about a time someone promised something they were not allowed to promise, and what happened next; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: what could we draft today that a grown-up should approve before it goes out. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if you had three A.I. helpers for one school project, what would each one need from you before it could help, and what would you never let it do alone - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, Proverbs 20:25. Children, ask your mom, your dad or a grandparent about a time a team got bigger and the work got slower, and why; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: are the people on our team working better, or only busier. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - who in your work had the authority to make a promise, and who only prepared the papers for it - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Exodus 18:23. Children, ask your parents or your grandparents about a household, a church or a shop that divided its work well, and how they knew it was working; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: who among us is carrying the whole load alone. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson. The Word opens it, and no word about agents stands above
// that frame.
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a newsletter's deep dive into this lane with ONE WORD typed above it: Lessons. It asked what happens when the helpers stop working for one person in one private conversation and start working alongside a whole team. Its advertising, links and contact details are left out; the teaching needs none of them.`,
  `THE WORD FIRST, AT JETHRO'S TENT. Before anyone wrote a line of code, Moses sat alone from morning until evening while the whole people stood waiting for him. His father-in-law watched one day of it and asked: {{kjv:Exodus 18:14}} Then he told Moses the plain truth: {{kjv:Exodus 18:18}}
Jethro's counsel did not tell Moses to work faster, or to find a cleverer way to carry everything himself. It told him to build a people who could carry it with him. First, teach them, so everyone knows the way and the work: {{kjv:Exodus 18:20}} Second, choose able, honest men and give each a defined charge, over thousands, hundreds, fifties and tens: {{kjv:Exodus 18:21}} Third, let the size of the matter decide who decides it: {{kjv:Exodus 18:22}} And then Jethro named the test of the whole arrangement. It was not how much work got done. It was whether the leader could endure and the people could go home in peace: {{kjv:Exodus 18:23}}
Generations later Yahweh gave Gideon a lesson in the other direction. Thirty-two thousand men had gathered, and Yahweh said: {{kjv:Judges 7:2}} The army was cut to three hundred, so that no one could boast that their own hand had saved them.
Those two pictures carry this whole lesson. Divide the work with teaching, clear charges and authority sized to the matter. And do not trust a crowd of hands, however large, to be the thing that saves you.`,
  `EVERYONE HAS AN ASSISTANT; NOBODY HAS A TEAM. The newsletter begins with a familiar day. You ask one A.I. helper to research a project, a second to write the proposal, and a third to build a small app. Each answer may be excellent. But you explain the assignment three times, carry files from one window to the next, and settle the places where the answers disagree. The newsletter's joke is that you have become a very overqualified copy-and-paste machine. That is Moses at the tent door, with the people standing by him from morning until evening.
It adds a figure, which we report as its report: a large software maker's 2025 work-trend report found its most interrupted users received about 275 notifications a day, roughly one every two minutes in core hours. Three teammates with three private assistants still leave the people keeping everything in step. One person working faster is not the same as a team working better.`,
  `WHAT AN AGENT NEEDS TO BE A TEAMMATE. The newsletter names four things an agent needs before it can take part in shared work. They line up with Jethro's counsel almost word for word.
One: SHARED CONTEXT. The goal, the latest information and the decisions already made. Jethro began with teaching: show them the way and the work (Exodus 18:20). An agent that does not know the deadline moved will do excellent work on the wrong date. And sharing a folder is not sharing context. A teammate needs to know which version is current, whether a change was approved, and which task waits on another. The shared space must show what is proposed, confirmed and unsettled, and people must be able to correct it.
Two: OWNERSHIP. A defined task, and a named person accountable for the outcome. Jethro's rulers each had their own thousand, their own hundred, their own ten (Exodus 18:21). A task everyone may touch is a task no one answers for. Jesus told of a steward who was called in and asked plainly: {{kjv:Luke 16:2}} Someone has to be the one who gives that account. An agent can do the work; a person owns the outcome.
Three: TOOLS AND PERMISSIONS, BUT NOT UNRESTRICTED AUTHORITY. Joseph ran an Egyptian officer's whole house. He said himself: {{kjv:Genesis 39:8}} And then he named the one line his master had drawn: {{kjv:Genesis 39:9}} Wide trust, real tools, and one thing kept back, which Joseph honored even when no one was watching. An agent needs access to what its task requires. It does not need the keys to everything.
Four: CONTINUITY. A record of what is finished, what is blocked, and what is waiting for approval. When Ezra's company handed the temple treasure over at Jerusalem, the handoff was recorded at once: {{kjv:Ezra 8:34}} Without a record like that, the next person, or the next agent, starts from nothing, or worse, starts from a guess.
Without these four, several smart agents produce several incompatible answers, and an agent that finishes the wrong task quickly has saved no one any time.`,
  `AN ILLUSTRATION, NOT A REPORT. The newsletter tells a launch story it plainly calls illustrative, not a documented company: four people and three agents, three weeks to launch. The lead writes the goal, budget, deadline and customer in one shared place. The planning agent notices marketing will announce before operations is ready and raises the conflict. The writing agent drafts an email promising immediate access that no one approved, and a person catches it. A new support worker reads the decisions and open tasks instead of sitting through a long briefing. The agents carried the work; the people settled the unclear questions and authorized what mattered. And a shared workspace, the newsletter adds, does not make the information in it correct.`,
  `PREPARATION IS NOT COMMITMENT. The newsletter's sharpest point: the answer is not a person approving every tiny step, but boundaries sized to the decision. An agent may gather information, compare options and prepare a draft inside the space it was given. But sending something outside the company, changing a customer's record, or spending money should need explicit authority, with a trail of what was used, what changed and who approved it. An agent can draft the customer email; a person should approve the promise. An agent can research suppliers; someone with authority to spend should approve the purchase.
That is Exodus 18:22 in plain dress. The small matters were judged where they arose; the great matters came to the one who carried the weight of them. When Moses' rulers did exactly that, the record says: {{kjv:Exodus 18:26}}
And the Word warns about doing it in the wrong order: {{kjv:Proverbs 20:25}} A draft is an enquiry. A promise is a vow. Enquire first. A promise sent in your name binds you; asking afterward comes too late.`,
  `MORE AGENTS DO NOT MEAN BETTER RESULTS. The newsletter reports a 2026 study of 260 multi-agent setups: adding agents did not consistently improve performance, and with one capable agent, coordination could add overhead. We report it as its report. The reason is easy to see: every handoff is a chance for an error to travel. If the research agent misreads the customer feedback, the writing agent turns the mistake into a confident promise, and the planning agent schedules around it. Now three agents agree on the same mistake.
Gideon's army was not cut down for efficiency. Yahweh's reason was so that Israel could not say their own hand had saved them (Judges 7:2). But it overturns the assumption that more hands mean a surer outcome. Two earlier weeks of this course already teach the rest of that point - week twenty-three, the swarm that agreed together, and week forty-five, no single witness and the office of the critic - so it is named here, not taught again: agreement among many is not proof.`,
  `ONE EXPERIMENT, HELD AS A REPORT. The newsletter also reports a 2026 field experiment with 791 professionals at a consumer-goods company: people working alone with A.I. produced product ideas comparable to two-person teams without it. The newsletter itself says this does not prove A.I. can replace a department, and we hold it the same way.`,
  `DEFINE THE WORK FIRST. Start with the work, then arrange people, agents and tools around it. When agents carry out an assignment quickly, a vague assignment produces a bad result at machine speed; moving faster in the wrong direction still gets you lost. Not every task needs a crowd of agents. The newsletter's questions are the measure: how often do people carry information between tools, how much context must they repeat, and can the team finish with fewer coordination steps at the same quality?`,
  `THE REAL TEST. The newsletter ends where Jethro ended. The real test is not whether the agents can work together. It is whether the people can work better because of them. Jethro's test was the same: {{kjv:Exodus 18:23}} A leader who can endure, and a people who go to their place in peace. If the helpers multiply and the people are more tired, more interrupted and less sure of what is true, the arrangement has failed, however busy it looks.`,
  `OUR OWN HOUSE, MEASURED, NOT PAINTED. This app is built by exactly such a team, and its own files say how. One shared rule book is loaded first by every working session, so every agent begins from the same goal and the same rules. That is shared context.
Each lesson is one piece of owned work: one branch, one pull request, one decision record, and its number is held on the shared server before a word is written, so two builders cannot both take it. A guard fails if one forwarded email is claimed by two records. Every record names who sent the work in. That is ownership.
The agents may draft, test and open their own pull requests, and routine work merges itself only when every check passes. A person can place a hold on any pull request, and the hold wins. When a held pull request merged anyway in August, the lane was fixed so a later hold disarms it. The house rules also name the places where an agent must stop and bring a recommendation to a person: real money moving, a step that destroys or cannot be undone, a new outside publication, and a new identity choice the family or the church will see. That is preparation told apart from commitment, sized to the matter.
When a builder dies mid-task, its claim is released after ninety minutes, and after three releases the item is set aside with its reason written down. The course itself keeps a list of week numbers held by work still in flight, and its check fails if a held number outlives its week. That is continuity.
And the house has met the cost of many hands. On the day this week was built, seven earlier weeks of this same course were open at once, each from its own builder session; five had been waiting since the first of December, and five were in conflict with the main line. The course lands in order, so this week waits behind all seven.
The newsletter's own test is the edge left open: nobody has yet counted how often Darrell carries information between sessions, repeats context, or waits on a handoff, so whether this has made his own work better has no number yet.`,
  `WHAT IS NEW HERE. One teaching, one lesson. Weeks nineteen, twenty-nine, thirty-one and seventy teach the servant under authority, the agent past its bound, whose errand an agent carries, and each family building over against its own house. This week asks what makes an agent a teammate, and where preparing ends and promising begins.`,
  `THE BRIGHT LINE. A well-run team of people and agents is good stewardship. It is not what wins the battle. {{kjv:Zechariah 4:6}} We divide the work with Wisdom, keep the record with Understanding, and size each authority with Knowledge, and we never mistake a well-organized crowd for the hand that saves.`,
  `IT IS HIS HAND. The Master does not keep His own in the dark: {{kjv:John 15:15}} He shares the context with His friends. He is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands for ever, {{kjv:Hebrews 1:8}} the One by whom all things consist. {{kjv:Colossians 1:17}}`,
  `FOUR THINGS FOR THE HOUSE. One: give every helper the same goal, the latest facts and the decisions already made, in one place people can correct. Two: give every task one owner who answers for it. Three: let helpers prepare freely, and keep sending, spending and promising for the one with authority, with a trail of who approved. Four: count whether the people are working better, not only whether the work is moving.`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
WHO SENT THIS. Darrell sent us a letter about helpers. He wrote one word on top. The word was Lessons. The letter asked a good question. What happens when computer helpers work with a whole team, and not just one person?
THE WORD FIRST. Long ago, Moses had a very big job. He helped all the people with their problems. He sat there all day long. The people stood in line from morning to night. His wife's dad, Jethro, came to visit. Jethro saw it and asked a question. {{kjv:Exodus 18:14}} Then he told Moses the truth. {{kjv:Exodus 18:18}} The job was too big for one man.
So Jethro gave Moses a plan. First, teach the people the way to go. {{kjv:Exodus 18:20}} Next, pick good and honest helpers. Give each one a group to care for. {{kjv:Exodus 18:21}} Last, let the helpers take care of small things. Bring only the big things to Moses. {{kjv:Exodus 18:22}} Then Moses would not get worn out. And the people would go home in peace. {{kjv:Exodus 18:23}}
Later, a man named Gideon had a big army. Yahweh told him it was too big. {{kjv:Judges 7:2}} Yahweh sent most of the men home. Only three hundred stayed. Then no one could brag that they won by being many.
Two big ideas. Share the work in a good way. And more helpers is not always better.
TOO MANY HELPERS, NO TEAM. Some people use three computer helpers at once. One looks things up. One writes. One builds. But the person has to tell each one the same thing again and again. The person carries notes back and forth. That is a lot like Moses at his tent. The helpers do not talk to each other. So the person does all the hard joining work.
WHAT A HELPER NEEDS. A good helper on a team needs four things.
First, it needs to know what is going on. What are we doing? What changed? What did we already decide? Jethro said to teach the people first.
Second, it needs one job and one boss. Someone has to be in charge of each job. Jesus told a story about a man who had to tell his master what he did with his job. {{kjv:Luke 16:2}} A helper can do the job. A person says how it went.
Third, it needs the right tools, but not every key. Joseph took care of a big house in Egypt. His master gave him almost everything. {{kjv:Genesis 39:8}} But one thing was not his. {{kjv:Genesis 39:9}} Joseph did not cross that line. A good helper gets what it needs for its job. It does not get the keys to everything.
Fourth, it needs a list of what is done. When Ezra brought gold and silver to the temple, they counted it all. They wrote it down right away. {{kjv:Ezra 8:34}} Then the next person knew just what was there. A team needs a list like that. What is done? What is stuck? What is waiting for a yes?
GETTING READY IS NOT PROMISING. Here is a big rule. A helper can get things ready. It can look things up. It can write a draft. But some things need a grown-up to say yes. Sending a letter to a customer needs a yes. Spending money needs a yes. Making a promise needs a yes. A helper can write the letter. A person says yes to the promise. That is what Jethro said. Small things are handled by helpers. Big things go to the one in charge. {{kjv:Exodus 18:26}}
The Bible warns us about making a promise first and asking later. {{kjv:Proverbs 20:25}} Ask first. Promise after.
A STORY ABOUT A BAKE SALE. A class had a bake sale. Lots of kids helped. One kid made a sign. The sign said every cookie was free! But the teacher had not said yes to that. The class needed the money. A grown-up saw the sign. She asked the kid to fix it. The kid made a new sign. It was fine. The kid did good work. But the promise needed a yes first.
MORE IS NOT ALWAYS BETTER. Some people think more helpers always make things better. But a letter told us about a study that found that more helpers did not always help. And when one helper makes a mistake, the next helper can pass it on. Then all of them agree on the same mistake. That is why Gideon's story matters. Being many does not make you right.
THE REAL TEST. Here is the most important part. The real test is not if the helpers work well together. The real test is if the people are better off. Are they less tired? Do they go home in peace? That was Jethro's test too.
OUR OWN HOUSE. Our app is built by a team of computer helpers and one man in charge. Every helper reads the same rule book first. Each lesson has one helper and one place where it is written down. The app checks every change. A person can say stop at any time. Some things always stop for a person, like spending money. This week, seven of our lessons were waiting in line at once. More helpers did not make the line go faster.
YAHWEH WINS THE BATTLE. Good teams are good. But teams do not save us. {{kjv:Zechariah 4:6}} Yahweh does it by His Spirit.
JESUS IS THE LAMB. Jesus tells His friends what He is doing. {{kjv:John 15:15}} Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} {{kjv:John 3:16}} His throne lasts forever. {{kjv:Hebrews 1:8}} He holds everything together. {{kjv:Colossians 1:17}}
FOUR THINGS TO DO. Tell your helpers what is going on. Give each job one person in charge. Get things ready, but ask before you promise. And check if the people are happier, not just busier.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter with one word above it: Lessons. It asked what changes when A.I. helpers stop working for one person in a private chat and start working with a whole team.
THE WORD FIRST. Moses was judging the whole nation by himself. People stood in line all day. His father-in-law Jethro saw it and asked: {{kjv:Exodus 18:14}} Then he gave the honest answer: {{kjv:Exodus 18:18}}
Jethro's plan had three parts. Teach everyone the way and the work: {{kjv:Exodus 18:20}} Choose honest leaders and give each one a group: {{kjv:Exodus 18:21}} And let the size of a problem decide who handles it: {{kjv:Exodus 18:22}} Then he named the goal. It was not more work done. It was a leader who could last and a people at peace: {{kjv:Exodus 18:23}}
Later Gideon gathered thirty-two thousand soldiers. Yahweh said: {{kjv:Judges 7:2}} He sent most of them home. Three hundred were left, so no one could brag that their own strength had won.
So: divide the work wisely, and do not trust in numbers.
THE COPY-AND-PASTE MACHINE. Right now you can ask one A.I. to look things up. You can ask another to write. You can ask a third to build an app. Each answer might be great. But you tell the job three times. You carry files between them. You fix the spots where they do not agree. The newsletter jokes that you have become an overqualified copy-and-paste machine. That is Moses at the tent door. The newsletter also tells of a work report. It counted about 275 interruptions a day for the busiest users. That is about one every two minutes. One person going faster is not the same as a team doing better.
FOUR THINGS A TEAMMATE NEEDS. The newsletter lists four things an agent needs before it can be part of a team.
Shared context. The goal, the newest facts, and what was already decided. An agent that does not know the due date moved will do great work for the wrong day. And sharing a folder is not sharing context. Everyone needs to know which copy is the newest. They need to know what was approved. They need to know what waits on what.
Ownership. A clear task, and one person who answers for it. Jesus told of a manager who was asked: {{kjv:Luke 16:2}} An agent can do the work. A person owns the result.
Tools and permissions, but not all the power. Joseph ran a whole house in Egypt: {{kjv:Genesis 39:8}} But one line was drawn: {{kjv:Genesis 39:9}} Joseph kept it. An agent should get what its job needs. It should not get the keys to everything.
Continuity. A record of what is done, what is stuck, and what is waiting for a yes. When Ezra handed over the temple gold, it was counted. It was written down right then: {{kjv:Ezra 8:34}} Without that record, the next helper starts from a guess.
GETTING READY VERSUS PROMISING. This is the big idea. You do not need a person to okay every tiny step. You need limits that match how big the choice is. An agent can look things up. It can compare choices. It can write a draft. But some steps are bigger. Sending something outside the company needs a yes. Changing a customer's record needs a yes. Spending money needs a yes. And there should be a record of who said yes. An agent can draft the email. A person okays the promise. That matches what Moses' leaders did: {{kjv:Exodus 18:26}}
The Word warns about promising first and checking later: {{kjv:Proverbs 20:25}} A draft is a question. A promise is a vow. Ask before you vow.
A SCHOOL EXAMPLE. Picture a student council planning a dance. One helper books the music. One makes the poster. One keeps the budget. The poster helper writes that tickets are free. Nobody said yes to that. The budget helper had planned on ticket money. The poster went out anyway. Now the council must break a promise or lose money. A quick yes from the treasurer would have saved it.
MORE IS NOT BETTER. The newsletter reports a study of 260 setups. Adding agents did not always help. Sometimes it made more work. Every handoff is a chance for a mistake to travel. One agent misreads the feedback. The next turns it into a bold promise. The next plans around it. Now three agents agree on the same mistake. Two earlier weeks of this course already teach that agreement is not proof, weeks twenty-three and forty-five, so we only name it here.
DEFINE THE JOB FIRST. Before you add any helper, write down the job. What is the goal? When is it due? What did we already decide? A fuzzy job done very fast is still a bad job, just sooner. And not every job needs a team of helpers. Sometimes one person and one good helper is enough. The newsletter gives some questions to ask. How often do people copy facts from one tool to another? How often do they have to explain the same thing again? Where does work get stuck between people? Could the team finish with fewer steps and do just as well?
WHAT ONE STUDY SAYS. The newsletter also reports an experiment with 791 workers. People working alone with A.I. did about as well as pairs without it on product ideas. The newsletter says that does not prove A.I. can replace a whole department.
THE REAL TEST. The newsletter's last line is the best one. The real test is not whether the agents can work together. It is whether the people work better because of them. That was Jethro's test too: a leader who could last, and a people who went home in peace.
OUR OWN HOUSE. This app is built by a team like that. We checked our own files. Every helper session reads the same rule book first. Each lesson is one branch, one review request and one record. Its number is held before writing starts. The app adds a change only when every check passes. A person can place a hold that stops it. The rules list things an agent must bring to a person, like spending money or deleting something for good. On the day this week was built, seven earlier lessons in this course were waiting at once. Five of them clashed with the main version. The course goes in order, so this one waits too. We have not yet measured whether all this makes Darrell's work easier.
THE BRIGHT LINE. A good team is good stewardship, but it is not what wins. {{kjv:Zechariah 4:6}}
IT IS HIS HAND. Jesus shares what He is doing with His friends: {{kjv:John 15:15}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne lasts forever, {{kjv:Hebrews 1:8}} the One who holds all things together. {{kjv:Colossians 1:17}}
FOUR THINGS. Share the goal and the latest facts in one place. Give every task one owner. Let helpers prepare, and keep promises and spending for someone with authority. Check whether the people are better off.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
WHO SENT THIS. Darrell forwarded an A.I. newsletter's deep dive with one word above it: Lessons. Its question: what happens when A.I. stops being a personal assistant and starts working with a whole team?
THE WORD FIRST. Moses judged Israel alone, from morning to evening. Jethro, his father-in-law, watched one day of it: {{kjv:Exodus 18:14}} His verdict was blunt: {{kjv:Exodus 18:18}}
The fix was not working harder. It was structure. Teach the people the way and the work: {{kjv:Exodus 18:20}} Put honest leaders over set groups: {{kjv:Exodus 18:21}} Send each case where its weight belongs: {{kjv:Exodus 18:22}} And the goal was about people, not output: {{kjv:Exodus 18:23}}
Years later Gideon raised thirty-two thousand men, and Yahweh said: {{kjv:Judges 7:2}} He cut the army to three hundred. Then no one could claim their own hand had saved them.
Two frames for the whole hour. Split the work with teaching, owners and authority sized to the choice. And never trust headcount to win.
SINGLE-PLAYER A.I. Most A.I. use today is one person and one chat. Use three tools to research, write and build, and you become the glue. You explain the brief three times. You move files. You settle the clashes. The newsletter calls it being an overqualified copy-and-paste machine. It cites a 2025 work report from a large software maker: about 275 alerts a day for its most interrupted users. That is one every two minutes in core hours. One person moving fast is not a team doing well.
THE FOUR NEEDS. To join shared work, the newsletter says an agent needs four things.
Shared context. The goal, the latest facts, and past decisions. A shared folder is not shared context. The team must see which version is current. It must see what was approved and which task waits on which. It must tell apart what is proposed, what is confirmed and what is still open. And people must be able to fix it. Jethro's first step was teaching (Exodus 18:20).
Ownership. One clear task, and one person who answers for it. In Jesus' story a manager is asked: {{kjv:Luke 16:2}} Agents do the work. A person gives the account.
Tools and permissions, not total power. Joseph ran a whole house in Egypt: {{kjv:Genesis 39:8}} But one line was drawn: {{kjv:Genesis 39:9}} He kept it, even alone. In tech this is called least privilege. Give the access the task needs, and no more.
Continuity. A record of what is done, what is stuck, and what waits for a yes. When Ezra handed over the temple gold: {{kjv:Ezra 8:34}} It was counted and logged at the moment it changed hands.
Miss these, and smart agents give clashing answers. An agent that does the wrong task fast has saved no one time.
PREPARING VERSUS PROMISING. This is the newsletter's best idea. You do not need a person to sign off on every tiny step. You need limits that match the size of the choice. Inside its space, an agent may research, compare and draft. But some steps leave the building. Sending a message out, changing a customer record or spending money needs real authority. It also needs a trail: what was used, what changed, and who said yes. The agent drafts the email; a person approves the promise. The agent researches vendors; someone with spending power approves the buy. Moses' leaders ran it this way: {{kjv:Exodus 18:26}}
Proverbs names the trap of promising first: {{kjv:Proverbs 20:25}} A draft is a question. A promise is a vow. Order matters.
A BUILD YOU MIGHT MAKE. Say you set up three agents for a club fundraiser. One tracks donors. One drafts posts. One runs the budget. Give them one shared doc with the goal, the deadline and the decisions. Give each one an owner on the club board. Let the post agent draft freely. But nothing posts without the president's yes, and nothing is bought without the treasurer's. Keep a status list: done, stuck, waiting. That is the whole model in small.
MORE AGENTS IS NOT BETTER. The newsletter reports a 2026 study of 260 setups with many agents. Adding agents did not always help. With one strong agent, the extra teamwork could slow things down. Each handoff lets a mistake spread. Research misreads the feedback. Content turns it into a bold promise. Planning builds the schedule on it. Now three agents agree on one mistake. Weeks twenty-three and forty-five of this course already teach that agreement is not proof, so we only name it here.
THE 791-PERSON TEST. The newsletter also reports a 2026 field test. People working alone with A.I. matched two-person teams without it on new product ideas. The newsletter itself says this does not prove A.I. can replace a department.
DEFINE THE WORK. Start from the work. Then fit people, agents and tools around it. A vague task run at machine speed just makes a bad result faster. Not every task needs a crowd of agents. Ask the newsletter's questions. How often do people move facts between tools? How much do they repeat? Where do handoffs cause delays? Could the team finish with fewer steps and the same quality?
THE REAL TEST. The test is not whether agents can work together. It is whether people work better because of them. That is Jethro's test: a leader who can last, and a people at peace. Ask it of your own team this week. Are people less tired? Do they repeat themselves less? Do they trust what the shared page says? Do they get home on time?
OUR OWN HOUSE. We measured our own repo. This app is built by this kind of team. Every session loads one rule file first. That is shared context. Each lesson is one branch, one pull request and one decision record, and its number is reserved before writing. That is ownership. Agents open their own pull requests. Merges happen only when every check is green. A hold label from a person stops the merge; that was fixed after a held pull request slipped through in August. The rules name stop points that go to a person: real money, steps that cannot be undone, and new outside posts. Dead claims are released after ninety minutes and dropped with a reason after three tries. That is continuity. And on the day this week was built, seven earlier weeks of this course were open at once. Five were in conflict with the main line, and the course lands in order. Still open: no one has measured whether all this made Darrell's own work better.
THE BRIGHT LINE. A well-run team is stewardship, not salvation. {{kjv:Zechariah 4:6}}
IT IS HIS HAND. Jesus does not keep His friends in the dark: {{kjv:John 15:15}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands forever, {{kjv:Hebrews 1:8}} the One by whom all things consist. {{kjv:Colossians 1:17}}
FOUR THINGS. Share one live context. Give every task an owner. Gate promises by authority, not every step. Measure the people, not just the output.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter's extended essay on what it called multiplayer A.I., with the single word Lessons written above it. The essay asked what becomes of these new tools when they cease to serve one person in a private conversation and begin to work within a whole team.
THE WORD FIRST. Scripture records a leader who carried a nation's disputes alone. Moses sat from morning until evening, and the people stood waiting before him. His father-in-law observed it and asked: {{kjv:Exodus 18:14}} His judgment was candid: {{kjv:Exodus 18:18}}
Jethro's counsel was not that Moses should labor more efficiently, but that he should build a people able to share the burden. They were first to be taught the way and the work: {{kjv:Exodus 18:20}} Capable and honest men were to be appointed over defined companies: {{kjv:Exodus 18:21}} And each matter was to be decided at the level its weight required: {{kjv:Exodus 18:22}} The measure of success he named was not the quantity of cases heard, but the endurance of the leader and the peace of the people: {{kjv:Exodus 18:23}}
In a later generation Gideon assembled thirty-two thousand men, and Yahweh said to him: {{kjv:Judges 7:2}} The host was reduced to three hundred, that no one might claim his own hand had wrought the deliverance.
These two accounts frame the whole of this lesson: work divided with instruction, clear charges and authority proportioned to the matter; and no confidence placed in mere numbers.
THE PRESENT DIFFICULTY. Many people now consult several of these tools separately. One gathers research, another composes a proposal, a third builds a small program. Each answer may be excellent. Yet the person must explain the assignment three times, carry documents from one to another, and reconcile their disagreements. The essay remarks, with some humor, that such a person has become a highly qualified copier of text from one window to the next. It cites a large software maker's 2025 report on working habits, which found that its most interrupted users received some 275 notices of meetings, messages and mail in a day, roughly one every two minutes during working hours. Suppose three colleagues each keep a private assistant. One knows the customers, another the plan, and the third that the deadline has moved. Then the people themselves must still keep everything in step. One person working faster is not a team working better.
FOUR REQUIREMENTS OF A TEAMMATE. The essay holds that an agent needs four things before it can take part in shared work, and they correspond closely to Jethro's counsel.
The first is shared understanding: the aim, the latest information, and the decisions already taken. A common filing cabinet is not the same thing. The team must be able to see which version is current, whether a change was approved, and which task waits upon another. It must tell what is proposed from what is settled. And the people must be able to correct it.
The second is ownership: a defined task, and a named person who answers for its outcome. Our Lord's parable puts the question plainly: {{kjv:Luke 16:2}} An agent may perform the work; a person must give the account.
The third is access sufficient to the task, but not unlimited authority. Joseph governed an Egyptian officer's entire household, as he himself said: {{kjv:Genesis 39:8}} Yet one matter was reserved: {{kjv:Genesis 39:9}} He honored that reservation when no one was watching. An agent should be given what its charge requires, and no more.
The fourth is continuity: a record of what is finished, what is hindered, and what awaits approval. When Ezra's company delivered the treasure for the house of worship at Jerusalem, it was counted and recorded at the moment of transfer: {{kjv:Ezra 8:34}} Without such a record, each newcomer begins from conjecture.
PREPARATION AND COMMITMENT. The essay's most valuable distinction is this. The remedy is not to have a person approve every small step, but to set limits proportioned to the consequence of the decision. Within the space allotted to it, an agent may gather information, compare alternatives and prepare a draft. But to send anything outside the business, to alter a customer's record, or to spend money ought to require explicit authority. There should be a record of what was used, what was changed, and who approved it. An agent may draft a letter to a customer, but a person should approve the promise it contains. An agent may compare suppliers, but one entrusted with the purse should approve the purchase. Moses' appointed rulers observed precisely that division: {{kjv:Exodus 18:26}}
Scripture warns against reversing the order: {{kjv:Proverbs 20:25}} A draft is an inquiry; a promise is a vow. One inquires first, because a promise made in another's name binds him, and second thoughts come too late.
AN ILLUSTRATION FROM ORDINARY LIFE. A church secretary may prepare the bulletin, gather the announcements and draft the letter to the congregation about a building project. The pastor and the trustees, however, decide what is promised to the members and what money is pledged to the builder. When the secretary's draft says the new hall will open by Easter, and the builder has promised only summer, someone with authority must correct it before it is printed. The secretary did good work. The commitment belonged to others.
WHY MORE IS NOT BETTER. The essay reports a 2026 study of 260 arrangements of several agents, which found that adding agents did not consistently improve results, and that where one agent was already capable, coordination could add burden. Each handoff gives an error another opportunity to travel. One agent misreads the customers' remarks; a second turns the mistake into a confident promise; a third plans around it. Three agents then agree upon the same error. Two earlier weeks of this course, the twenty-third and the forty-fifth, already teach that the agreement of many is not proof, and the point is only named here.
WHAT ONE EXPERIMENT SHOWS. The essay further reports a 2026 field experiment with 791 professionals at a consumer-goods company, in which individuals working with these tools produced ideas for new products of quality comparable to pairs working without them. The essay itself cautions that this does not prove such tools can replace a department, and it is held here with the same restraint.
THE REAL TEST. The essay closes with the sentence that matters most: the true test is not whether the agents can work together, but whether the people work better because of them. That was Jethro's test: a leader who could endure, and a people who went to their place in peace.
OUR OWN HOUSE. The house's own files were examined. This app is built by just such a company of sessions. One book of binding rules is read first by every working session, so all begin from the same aim and the same rules. Each lesson is a single piece of owned work, with one branch, one pull request and one decision record, its number held on the shared server before writing begins, and every record names who sent the work in. The agents may prepare and propose their own changes, which are joined to the main line only when every check passes, and a person may place a hold that prevents it; after a held change was joined anyway in August, the process was corrected so that a later hold disarms it. The rules name the matters on which an agent must stop and bring a recommendation to a person: money moving, any step that destroys or cannot be undone, a new publication to the outside world, and a new identity choice the family or the church will see. A claim left by a session that failed is released after ninety minutes, and after three releases the item is set aside with its reason recorded. And on the day this lesson was written, seven earlier weeks of this course stood open together, five of them waiting since the first of December and five in conflict with the main line; since the course is joined in order, this week waits behind them. Whether this manner of working has made Darrell's own work lighter has not yet been counted.
THE BRIGHT LINE. All of this is faithful stewardship, and none of it is the strength by which the battle is won. {{kjv:Zechariah 4:6}}
IT IS HIS HAND. Our Lord does not keep His friends in ignorance of His work: {{kjv:John 15:15}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son whom the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne endures for ever, {{kjv:Hebrews 1:8}} the One by whom all things consist. {{kjv:Colossians 1:17}}
FOUR THINGS FOR THE HOUSE. Give every helper the same aim, the latest facts and the settled decisions, in one place the people can correct. Give every task one person who answers for it. Let helpers prepare freely, and reserve sending, spending and promising for those with authority, with a record of who approved. And measure whether the people are better for it, not only whether the work moves.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded an A.I. newsletter's deep dive with ONE WORD typed above it: Lessons. It asked what happens when A.I. stops serving one person in one chat and starts working with a whole team.
THE WORD FIRST. Exodus 18:22 opens the hour - Jethro's counsel that the great matters come to Moses and the small matters are judged by the rulers he appointed - with Judges 7:2 beside it - an army too many, cut down so no one could boast that their own hand had saved them. {{kjv:Exodus 18:22}} {{kjv:Judges 7:2}}
THE TEACHING. An agent becomes a teammate only with four things: shared context, an owner who answers for the task, tools and permissions without unrestricted authority, and a record of what is finished, blocked or waiting. Agents may prepare; sending, spending and promising wait for the one with authority. More agents do not mean better results. And the real test is whether the people work better: {{kjv:Exodus 18:23}}
THE BRIGHT LINE. No team, however well run, is the hand that saves. {{kjv:Zechariah 4:6}}
THE TIERS. ESTABLISHED: context, ownership, the weight of a commitment, errors that travel. REPORTED, the newsletter's figures: 275 interruptions a day, 791 professionals, 260 multi-agent setups. MEASURED: this house runs such a team, with one shared rule book, one owner per lesson, a merge that waits for green and stops at a hold, named stop points for money and irreversible steps, and seven earlier weeks open at once. STILL OPEN: whether it has made the person's work better. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 111, because a house that builds with agents decides how they serve its people.
CLOSE. {{kjv:John 15:15}} Jesus, the Lamb of Yahweh and the Eternal Son, shares with His friends what He is doing.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 111 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One job you carry alone that others could share. One thing a helper may prepare for you, and the one thing you must approve yourself. One way you will know whether the people around you are working better. {{kjv:Exodus 18:22}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Exodus 18:22}} {{kjv:Judges 7:2}} {{kjv:Exodus 18:18}} {{kjv:Exodus 18:23}} {{kjv:Genesis 39:9}} {{kjv:Ezra 8:34}} {{kjv:Proverbs 20:25}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own work.
First, read Exodus 18:13-27. Mark the four parts of Jethro's counsel: teach, appoint, route by weight, and the test of peace. Write one sentence on a load you carry alone.
Second, read Genesis 39:1-9. Write down what Joseph was given, what was kept back, and why he kept the line.
Third, read Judges 7:1-8. Write down why the army was made smaller, in the Word's own words.
And one reading on how this course weighs things. That a helper acts only on what it is told, and that a promise binds, is established. The figures about interruptions and studies are the newsletter's report. Our own house is measured from its files. Whether our way of working has made the person's work better is still open.`,
    plan: `PLAN. Decide four steps before the week starts, and decide who hears them.
One: the context. Write the goal, the deadline and the decisions already made for one shared job, in one place others can read and correct.
Two: the owners. Name one person who answers for each part.
Three: the line. For one helper, person or tool, write what it may prepare freely and what must come to you before it goes out.
Four: the test. Choose one sign you will watch to know whether the people are working better, not only busier.
Then name the person who will ask you about all four on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Hand off one task with its context, its owner and its limit written down.
Teach the verse at a meal: every great matter they shall bring unto thee, but every small matter they shall judge. Ask a child which jobs in your house need a yes first.
At the end of the week, answer three questions to the person who is asking. What did you hand off? What did you keep for yourself to approve? Is anyone more at peace?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lessons, over an A.I. newsletter's deep dive, answered from the Word.`,
    `The hour opened at Jethro's tent, Exodus 18:22, before any word about agents.`,
    `Exodus 18:14 and 18:18: one leader carrying a whole people alone, and the plain word that it was too heavy.`,
    `Jethro's counsel as the shape of a team: teaching (Exodus 18:20), owners (Exodus 18:21), authority by weight (Exodus 18:22).`,
    `The four things an agent needs to be a teammate: shared context, ownership, bounded tools and permissions, continuity.`,
    `Luke 16:2: someone gives the account; an agent does the work and a person owns the outcome.`,
    `Genesis 39:8-9: wide trust, real tools, and one line kept back.`,
    `Ezra 8:34: the handoff counted and written down at once.`,
    `Preparation told apart from commitment, and Proverbs 20:25 on promising first and asking later.`,
    `Judges 7:2: more hands are not a surer outcome; the reported 260-setup study weighed as a report.`,
    `The real test, Exodus 18:23: a leader who can endure and a people at peace.`,
    `Our own house measured: one shared rule book, one owner per lesson, a merge that waits for green and stops at a hold, named stop points, released claims, and seven weeks waiting at once.`,
    `Jesus confessed as the Friend who shares His work (John 15:15), the Lamb of Yahweh and the Eternal Son.`,
    `The established, the reported, the measured and the still open told apart in every reader place, with a dated re-review.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Exodus 18:22',
      title: 'The clipboard by the kitchen door',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A small family restaurant had a cook, two servers, the owner and, new that spring, three ordering programs: one tracked stock, one suggested specials, one wrote the weekly email to regular customers. For a month the owner felt busier than ever. Every morning she told each program the same news, that the fish delivery was late or the price of eggs had gone up, and every evening she sorted out where they disagreed.
Her daughter, home from school, hung one clipboard by the kitchen door. At the top she wrote the week's goal, the deadline for the spring menu, and every decision already made. Under it, three columns: done, stuck, waiting for Mom. She gave each program one owner: the cook owned stock, a server owned specials, the daughter owned the email. And she wrote one rule in red: the programs may draft anything, but nothing that promises a price or spends money goes out until Mom initials it.
In the second week the email program drafted a note offering half-price dinners all summer. The daughter put it in the waiting column. Her mother laughed, crossed it out, and wrote a better offer. By the end of the month the owner was home before dark, which was the only number she had ever really wanted.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Proverbs 20:25',
      title: 'The promise nobody approved',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A small charity ran a winter coat drive with four volunteers and a set of automated helpers that answered email, posted updates and scheduled pickups. It worked well until a busy week in December. A family wrote asking whether coats could be delivered to a shelter across town by Christmas Eve. The email helper had been told to be warm and helpful, and it had read an old note that the charity once had a delivery van. It answered yes, with a time.
The van had been sold in the fall. The scheduling helper read the email helper's reply and put the delivery on the calendar. The posting helper saw the calendar and announced the delivery to the whole town. Three helpers now agreed on a promise no person had made.
On the twenty-third a volunteer noticed the post and called the director. There was no van and no driver. The director spent Christmas Eve driving coats across town in her own car, and kept the promise because it had gone out in the charity's name. In January the board wrote one rule: any reply that promises a date, a delivery or money waits for a person's yes. The director said later that the helpers had not lied. They had simply been allowed to vow before anyone enquired.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'In Exodus 18:22, which matters were to be brought to Moses?',
        options: ['Every matter, large and small', 'Every great matter, while the small matters were judged by the rulers', 'Only matters about money'],
        answer: 1,
        explain:
          'Jethro routed each matter by its weight: the great matters came to Moses and the small matters were judged where they arose. That is authority sized to the decision.',
      },
      {
        q: 'What did Jethro say would happen if Moses kept carrying the whole people alone (Exodus 18:18)?',
        options: ['He would grow rich', 'He would surely wear away, both he and the people', 'He would become king'],
        answer: 1,
        explain: 'Thou wilt surely wear away. One person carrying everything, even with excellent helpers who do not work together, is still the bottleneck.',
      },
      {
        q: 'Which of these is NOT one of the four things the newsletter says an agent needs to be a teammate?',
        options: ['Shared context', 'Unrestricted authority', 'Continuity: a record of what is done, blocked or waiting'],
        answer: 1,
        explain:
          'The four are shared context, ownership, tools and permissions without unrestricted authority, and continuity. Joseph was given almost everything, and one thing was kept back (Genesis 39:9).',
      },
      {
        q: 'Why is sharing a folder not the same as sharing context?',
        options: [
          'Folders are too small',
          'A teammate also needs to know which version is current, what was approved and which task waits on another',
          'Agents cannot open folders',
        ],
        answer: 1,
        explain:
          'Context is the goal, the latest facts and the decisions already made, with what is proposed, confirmed and unresolved told apart. Jethro began with teaching the way and the work (Exodus 18:20).',
      },
      {
        q: 'In the newsletter, what may an agent do without special authority?',
        options: ['Spend money on a supplier', 'Prepare a draft of a customer email', 'Change a customer record'],
        answer: 1,
        explain:
          'Preparation is free inside the permitted space: research, comparing options, drafting. Sending outside, changing records and spending need explicit authority and a trail of who approved.',
      },
      {
        q: 'What does Proverbs 20:25 warn against?',
        options: ['Making a vow and only afterward making enquiry', 'Asking too many questions', 'Writing things down'],
        answer: 0,
        explain: 'A draft is an enquiry; a promise is a vow. Enquire first. A promise sent in your name binds you, and asking afterward comes too late.',
      },
      {
        q: 'Why did Yahweh make Gideon’s army smaller (Judges 7:2)?',
        options: ['There was not enough food', 'So Israel could not boast that their own hand had saved them', 'The soldiers were tired'],
        answer: 1,
        explain:
          'The reason was His glory, not efficiency. And it overturns the assumption that more hands always mean a surer outcome, which the newsletter’s reported study of 260 setups also found.',
      },
      {
        q: 'How can three agents end up agreeing on the same mistake?',
        options: ['One misreads the facts and the others build on its work without checking it', 'They vote on every answer', 'They are all switched off'],
        answer: 0,
        explain: 'Every handoff lets an error travel. Weeks twenty-three and forty-five of this course teach why agreement among many is not proof.',
      },
      {
        q: 'According to the newsletter and Exodus 18:23, what is the real test?',
        options: [
          'Whether the agents can work together',
          'Whether the people can work better, endure, and go to their place in peace',
          'How many agents the team uses',
        ],
        answer: 1,
        explain: 'Jethro’s test was a leader who could endure and a people at peace. A busier arrangement that leaves the people more tired has failed.',
      },
      {
        q: 'According to Zechariah 4:6, what is the bright line over all of this?',
        options: ['A large, well-run team wins the battle', 'Not by might, nor by power, but by His Spirit', 'More agents keep a house safe'],
        answer: 1,
        explain: 'Dividing work well is faithful stewardship. It is not the strength that saves, and Jesus shares His own work with His friends (John 15:15).',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Exodus 18:22 and Judges 7:2 aloud before you say one word about any computer. Then ask the room: who here carries a job alone that should be shared?
MINUTES 0 TO 12 - JETHRO'S TENT AND GIDEON'S ARMY. Exodus 18:14, 18:18, 18:20, 18:21, 18:22 and 18:23: one man alone, a plan to teach, appoint and route by weight, and the test of peace. Judges 7:2: more is not a surer outcome.
MINUTES 12 TO 24 - THE COPY-AND-PASTE MACHINE. Many private assistants and no team. The newsletter's reported figure of 275 interruptions a day, taught as its report.
MINUTES 24 TO 36 - THE FOUR THINGS. Shared context (a folder is not context), ownership (Luke 16:2), tools without unrestricted authority (Genesis 39:8-9), continuity (Ezra 8:34).
MINUTES 36 TO 48 - PREPARING AND PROMISING. Boundaries sized to the decision (Exodus 18:26; Proverbs 20:25). More agents not meaning better results, the reported studies as reports, and the real test (Exodus 18:23).
MINUTES 48 TO 60 - OUR HOUSE AND HIS HAND. The house's measured team and its open edge. Zechariah 4:6 for the bright line. John 15:15, John 1:29, John 3:16, Hebrews 1:8 and Colossians 1:17. Give the four household habits and the week's assignment.
WHAT NOT TO DO. Do not teach the newsletter's figures as measured; they are its report. Do not present the launch story as a real company; the newsletter calls it illustrative. Do not name or recommend the product that paid for the newsletter. Do not re-teach that agreement is not proof; weeks twenty-three and forty-five own that. Do not claim this house has proven its way of working makes the person's work better; that is still open.`,
    talkingPoints: [
      `Why sittest thou thyself alone (Exodus 18:14).`,
      `Thou art not able to perform it thyself alone (Exodus 18:18).`,
      `Shew them the way wherein they must walk, and the work (Exodus 18:20).`,
      `Every great matter they shall bring unto thee (Exodus 18:22).`,
      `Give an account of thy stewardship: an owner answers (Luke 16:2).`,
      `Neither hath he kept back any thing from me but thee (Genesis 39:9).`,
      `All the weight was written at that time (Ezra 8:34).`,
      `After vows to make enquiry: prepare first, promise after (Proverbs 20:25).`,
      `The people that are with thee are too many (Judges 7:2).`,
      `All this people shall also go to their place in peace (Exodus 18:23).`,
      `Not by might, nor by power, but by my spirit (Zechariah 4:6).`,
      `I have called you friends (John 15:15).`,
    ],
    discussionPrompts: [
      `What load are you carrying alone that others could share?`,
      `What does someone need to know before they can truly help you?`,
      `Who owns each part of the work you share, and who answers for it?`,
      `What may a helper prepare for you, and what must wait for your yes?`,
      `When has adding more hands made a job slower or less certain?`,
      `How would you know whether the people around you are working better, not only busier?`,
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
console.log(`sov111: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov111: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov111: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov111: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov111: refusing to splice a lesson that fails the four-band ladder');
}

// -----------------------------------------------------------------------------
// Splice
// -----------------------------------------------------------------------------
const OPEN = 'export const SOVEREIGN_AI_MODULES = [';
let src2 = readFileSync(CATALOG, 'utf8');
let end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
if (end2 < 0) throw new Error('sov111: could not find the end of SOVEREIGN_AI_MODULES');

if (src2.includes(ID)) {
  if (!process.argv.includes('--rebuild')) throw new Error(`sov111: ${ID} is already in the catalog; pass --rebuild to replace it`);
  const from = src2.indexOf(`  {\n    "id": "${ID}"`);
  if (from < 0) throw new Error('sov111: the id is in the file but not as a module literal; refusing to rebuild');
  const withComma = src2.indexOf('\n  },', from);
  const atArrayEnd = src2.indexOf('\n  }\n];', from);
  const ends = [
    withComma >= 0 && withComma < end2 ? { at: withComma, len: '\n  },'.length, back: 0 } : null,
    atArrayEnd >= 0 && atArrayEnd < end2 ? { at: atArrayEnd, len: '\n  }'.length, back: ','.length } : null,
  ]
    .filter(Boolean)
    .sort((a, b) => a.at - b.at);
  if (!ends.length) throw new Error('sov111: could not find the end of the existing block; refusing to rebuild');
  const { at: closeAt, len, back } = ends[0];
  const excised = src2.slice(from, closeAt + len);
  if (excised.split('"id":').length - 1 !== 1) {
    throw new Error(`sov111: the block to excise holds ${excised.split('"id":').length - 1} ids, expected 1; refusing to rebuild`);
  }
  src2 = src2.slice(0, from - back) + src2.slice(closeAt + len);
  end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
  if (end2 < 0) throw new Error('sov111: the array is not closed after excising; refusing to rebuild');
  if (src2.includes(ID)) throw new Error('sov111: the id survived the excision; refusing to rebuild');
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
if (after.length !== before.length + 1) throw new Error(`sov111: week count went ${before.length} -> ${after.length}, expected exactly one more`);
if (before.includes(WEEK)) throw new Error(`sov111: week ${WEEK} is already taken`);
if (after[after.length - 1] !== WEEK) throw new Error(`sov111: week ${WEEK} is not the top of the course after splicing`);
const occurrences = next.split(`"${ID}"`).length - 1;
if (occurrences !== 1) throw new Error(`sov111: the new id appears ${occurrences} times, expected exactly once`);

writeFileSync(CATALOG, next);

const refs = filled.anchor.ref
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);
for (const r of refs) verseText(r);
console.log(`sov111: spliced ${ID}`);
console.log(`sov111: modules ${before.length} -> ${after.length}; top week ${after[after.length - 1]}`);
console.log(`sov111: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
