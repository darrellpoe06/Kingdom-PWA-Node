// =============================================================================
// sov121-fill - build Sovereign A.I. week 121 as its own file (DR-1830)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:Deuteronomy 22:8}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded a daily A.I. newsletter, issue of
// 2026-12-09, lead story a model maker writing a code-breaking ban into its own
// usage policy and a large software company asking Congress for a law, under
// the one word Lessons. Gmail thread 1a25aed881b833d1. The first builder
// (2026-12-09) reserved week 121 for this thread (reserve/sov121, commit
// message names the thread) and stopped before pushing; this build, the second
// hand-off, took that same week rather than leave a gap. Built 2026-12-14.
//
// THE NUMBER. Main carries weeks up to 113. Weeks 114 to 120 are reserved and
// in flight (reserve/sov114 .. reserve/sov120; 119 and 120 as open PRs). HELD
// names 114..120 so the strict order gates stay red until they land, and the
// hold discharges itself when they do.
//
// ONE TEACHING, ONE LESSON (DR-0610). Already taught and NAMED, not re-taught:
// week 113 (DR-1798) owns the encryption scare itself - rumor, report and
// measured fact sorted apart, harvest now read later, the house's own three
// keys; week 102 (DR-1739) owns the fixed heart before a reported flaw; week 19
// (DR-0411) owns who keeps powerful A.I. under control - the servant under
// authority and the king under a law he did not write (Deuteronomy 17). L401
// (open lane claude/lesson-ll401) owns the newsletter's chip-indictment line. NEW HERE: a builder
// fencing off one use of its own tool (the battlement), the call for a law
// above any one company's rulebook with the judge who hears the small and the
// gift that blinds, and the honest limit that neither step stops every
// attacker (the horse prepared, and safety is of the LORD).
//
// WORD FIRST (DR-0127 / DR-0282). Deuteronomy 22:8 and Exodus 21:33-34 frame
// the hour before a word about any machine.
//
// TRUST BUT VERIFY (DR-0190 / DR-0100 / DR-0076 section 8). The newsletter is a
// LEAD. Primary pages read 2026-12-14: the model maker's Usage Policy (effective
// date on the page 2026-12-08, section Do Not Develop Cryptographic Attacks) and
// its joint statement with a second lab dated 2026-12-05. ESTABLISHED from them:
// the two prohibitions (new or improved ways to break widely used cryptography,
// legacy and deprecated schemes included; new ways to solve the math it rests
// on); the allowance (learning, teaching and explaining published work, using
// or implementing cryptography, designing new schemes); no exemption for vetted
// researchers written in that section; the weaknesses lie in the math and have
// always existed, no immediate threat to the public, NIST's post-quantum
// standards unaffected, methods not published, the labs' own move to
// post-quantum set for the first half of 2027. CHANGED BY CHECKING: the policy
// page never names post-quantum (the newsletter said it does); fixing bugs in
// cryptography code is not in its words (using and implementing are). REPORTED,
// not read at the source: the software company's proposals (a law in the first
// half of 2027, pre-release government testing with power to delay or halt,
// cloud know-your-customer, limits on the riskiest capabilities) - its own blog
// host did not resolve from this sandbox (blogs.microsoft.com, DNS refused by
// the egress policy), so these are carried as cross-reported by several
// outlets, never as read; the government-labs idea and the independent
// researcher's delay argument come from the newsletter alone. DISCLOSED: the
// model maker named is the maker of the model that helped write this lesson.
// MEASURED in this repository: the direct-message keys are still ECDH P-256 and
// AES-256-GCM (app/src/lib/dm-encryption.js), DR-1798's re-review 2027-01-15
// stands; the house fences its own automation (CLAUDE.md, Autonomous
// Automation Requires Three Brakes). re-review: 2027-01-15.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 121;
const ADDED = '2026-12-14';
const HELD = [114, 115, 116, 117, 118, 119, 120];
const ID = 'sov121-a-battlement-for-thy-roof';
const TITLE =
  'A battlement for thy roof - a builder fences one use of its own tool, asks for a law above the rulebook, and owns that no wall stops every thief';

// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov121: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov121: reference does not resolve in the corpus -> "${r}"`);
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
  lesson: `WHERE WE STAND ON THE FACTS. ESTABLISHED, read on the model maker's own pages and stated plainly: its usage policy, in force from the eighth of December, forbids using its model to develop new or improved ways to break widely used cryptography, old and retired kinds included, or new ways to solve the math that cryptography rests on; it still allows learning, teaching and explaining published work, using and building encryption, and designing new schemes; and that section writes no exception for vetted researchers. The two labs' joint statement says the weaknesses they found lie in the math and have always existed, are no immediate threat to the public, do not touch the government's post-quantum standards, and that their methods are not being published. CHANGED BY CHECKING: the policy page never names post-quantum encryption, though the newsletter said it did, and fixing bugs is not in its words. REPORTED, not read at the source: the software company's call for a law in the first half of 2027, with testing before release, a power to delay or halt, and cloud companies checking who their customers are; its own page could not be reached from here. The idea of keeping the most advanced work in government labs, and the researcher's argument that the ban only delays, come from the newsletter alone. DISCLOSED: the model maker named is the maker of the model that helped write this lesson. MEASURED in our own files: our direct messages still use classical keys, with a date already set to plan the move, and our own automation carries written brakes. STILL OPEN: whether any fence on one company's model delays anyone, and whether a law will pass. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. Some things are sure. We read the company's own rule page. It really says its helper may not be used to find new ways to break the locks. It still lets people learn about locks and build locks. Some things changed when we checked. The newsletter said one thing the page does not say. Some things were only told to us. Another company asked for a law. We could not open its own page from here, so we heard it from the news. One more thing to know: the company with the new rule made the computer helper that helped write this lesson. Some things we looked up in our own house. Our family app uses locks too, and we have a day set to make them stronger. Some things are still open. Nobody knows yet if a law will be made. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Sure, from the company's own rule page: its A.I. may not be used to invent new or better ways to break the codes that guard the internet, or new ways to solve the math under them. Learning about codes, teaching them and building them is still allowed. No special pass is written in for checked researchers. The labs also said the weak spots are in the math itself, are not an emergency for the public, and that they will not publish how they found them. Changed when we checked: the rule page does not name the newer quantum-proof codes, though the newsletter said it did. Reported, not read at the source: the other company's request for a law with testing before release. Its page would not open from here. Told openly: the company with the new rule made the A.I. that helped write this lesson. Measured in our own files: our app's message locks are the older kind, and we already set a day to plan the change. Still open: whether a law will pass. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Established, from the maker's own policy page: no using the model to build new or better attacks on widely used cryptography. Old and retired schemes count too. No new ways to solve the math it rests on. Allowed: learning, teaching and explaining published work. Allowed: using and building crypto, and designing new schemes. That section names no exception for vetted users. From the joint statement: the flaws are in the math and always were. No immediate public threat. NIST's post-quantum standards are not affected. Methods stay unpublished. Changed by checking: the page never says post-quantum. Fixing bugs is not in its words. Reported only: the other company's call for a 2027 law, testing before release, a power to halt, and know-your-customer for cloud. Its blog would not load from here. Disclosed: the maker named built the model that helped write this. Measured in our repo: our message keys are still classical, with a date set. Still open: whether a law passes. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. From the model maker's own published pages, these are established: a usage policy in force from the eighth of December that forbids employing its model to develop new or improved methods of breaking widely used cryptography, including older and retired schemes, or new techniques for solving the mathematical problems on which such cryptography depends; while expressly permitting the learning, teaching and explanation of published work, the use and implementation of cryptography, and the design of new schemes; with no exception written into that section for vetted researchers. The two laboratories' joint statement adds that the weaknesses lie in the mathematics and have always existed, pose no immediate threat to the public, leave the government's post-quantum standards untouched, and that the methods will not be published. Examination altered two details: the policy nowhere names post-quantum cryptography, though the newsletter said it did, and the repair of faulty code is not among its stated words. The software company's proposals, a law in the first half of 2027 with testing before release, authority to delay or halt, and cloud providers verifying their customers, are reported by several outlets; its own page could not be reached from here. It must also be disclosed that the model maker named here made the model that assisted in writing this lesson. In our own records, the household's private messages still rely on classical keys, with a date already appointed to plan their replacement, and its automation carries written brakes. Whether a fence on one company's model delays anyone, and whether a law will pass, remain open. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - what is one thing you made or own that could hurt someone if you left it open - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, Deuteronomy 22:8. Children, ask your mother, your father or a grandparent about a time they put up a fence, a gate or a rule to keep someone safe, and whether it stopped every danger; hear the whole of it before you reply, then retell their story back to them in your own words. Then ask a friend this: who should make the rules for the strongest tools, and who checks the rule-makers. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - what in our house needs a gate or a cover so nobody gets hurt - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, Deuteronomy 22:8. Children, ask your mom or your dad or your grandma or your grandpa about a fence or a gate they built or saw built. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: what is one rule that keeps us safe at school. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if you made a game or an app, what is one thing you would not let people use it for - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, Exodus 21:34. Children, ask your mom, your dad or a grandparent about a rule at their work that kept people safe, and who made it; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: why does a lock help even if it cannot stop everybody. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - should a company make the rules for its own A.I., or should the law, and why - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, Exodus 23:8. Children, ask your mom, your dad or a grandparent about a time a rule was made by someone who gained from it; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: what do we still do ourselves when no fence is perfect. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - who do you think should decide what the most powerful tools may be used for - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Proverbs 21:31. Children, ask your parents or your grandparents about a law or a rule they lived through that changed how something dangerous was handled; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: where is our safety, when every wall has a gap. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `WHO SENT THIS. Darrell forwarded a daily newsletter about artificial intelligence with one word above it: Lessons. Its lead story was about locks, the math that keeps bank logins and private messages scrambled, and about two companies drawing lines around breaking them. We took the newsletter as a lead, went to the first-hand pages ourselves, and built this week on the fourteenth of December.`,
  `THE WORD FIRST. Before a word about any machine, hear what Yahweh asks of anyone who builds. {{kjv:Deuteronomy 22:8}} The roof of an Israelite house was flat. People walked on it, ate on it, slept on it in the heat. A roof with no wall around it was a fall waiting to happen. So Yahweh did not say, make a roof and let the guests watch their step. He told the builder to put the wall up himself, as part of the building, before anyone fell. The builder answers for what his building does.`,
  `The Word explains the Word. The same Law says it again about a hole in the ground. {{kjv:Exodus 21:33}} {{kjv:Exodus 21:34}} The man who dug the pit did not push the animal in. He only left it open. Yet Yahweh calls him the owner of the pit, and the loss is his to make good. A thing a man makes and leaves open is still his. That is the first teaching of this week: a builder fences what his own work could do, and a builder who leaves it open has not escaped the account. Jesus sets the measure for those who hold more: {{kjv:Luke 12:48}}`,
  `WHAT HAPPENED. Two labs, testing models they had not yet released, said they had separately found weaknesses in some of the math that protects the internet. Week one hundred thirteen already taught that scare: how to sort the rumor, the report and the measured fact, why data stolen now can be read later, and where our own house's keys stand. We do not teach that again. This week asks what the builders and the lawmakers did next.`,
  `A BUILDER FENCES ONE USE OF ITS OWN TOOL. One of the two labs wrote a new rule into its own usage policy. We read the page ourselves. It says its model may not be used to develop new or improved ways to break widely used cryptography, older and retired kinds included, or new ways to solve the math that cryptography rests on. It still lets people learn about, teach and explain published work, use and build encryption, and design new kinds. And that section writes no exception for vetted security researchers. That is a battlement. The builder looked at its own roof, saw where someone could fall, and put up a wall before the fall, on its own house, at its own cost.`,
  `We must say plainly who that builder is. The lab that wrote this rule made the model that helped write this lesson. We tell you so you can weigh our words, and we checked its page as we would check anyone's.`,
  `WHAT CHECKING CHANGED. The newsletter said the ban includes the newer quantum-resistant kinds of encryption. The policy page does not name them. Its line about the math may reach them, but that is our reading, not its words. The newsletter said you can still fix bugs in cryptography code. The page says using and implementing cryptography, which is close, but not the same words. Small things. But a lesson that teaches checking has to practice it. {{kjv:Proverbs 18:17}}`,
  `A LAW ABOVE THE RULEBOOK. On the same day, a large software company asked Congress for a law to be passed in the first half of 2027. This is reported: its own page would not load from here, so we carry it as several news outlets told it. As reported, it would have the government test the most powerful models before release, with power to delay or halt a risky one, and have cloud companies check who is using their strongest A.I., the way a bank checks a customer's identity. The newsletter adds that it would keep some capabilities, like some code-breaking, out of private hands, and that the company raised keeping the most advanced work inside government labs. The company's case is that governments, not each company alone, should decide which risks are allowed.`,
  `Week nineteen taught who keeps powerful A.I. under control: the servant under authority, and the king who must read a law he did not write. We do not teach that again. This week the Word adds two things about the judge who would draw the line. First, the judge must hear everyone, the small as well as the great, and there must be a place to bring the hard case. {{kjv:Deuteronomy 1:16}} {{kjv:Deuteronomy 1:17}} That answers one of the hard parts the newsletter named: if a law draws the line, how could a builder challenge it? A righteous rule has a door for the hard cause. A rule with no hearing is not the Word's kind of judgment.`,
  `Second, watch the gift. {{kjv:Exodus 23:8}} The company asking for the law also sells A.I. and the cloud it runs on. That is not a charge of wrongdoing. It is a fact to keep in view, because a stake in the answer can bend the answer. A land is made firm by judgment and shaken by gifts. {{kjv:Proverbs 29:4}} So a good law for these tools must be written where the sellers do not hold the pen alone, and many counselors must be heard. {{kjv:Proverbs 11:14}}`,
  `THE HONEST LIMIT. Neither step stops every attacker. The lab admits its filters may block some honest work, and that defenders study how locks break too. An independent researcher argued, as the newsletter reports, that the ban mostly buys delay, since government hackers, rival labs and downloadable models are still out there. One locked door in a very large building. We do not argue with that. It is true. A battlement does not stop a man who climbs over it on purpose. A law does not stop a thief who ignores the law. Nehemiah's builders knew it, and did not stop building. {{kjv:Nehemiah 4:9}} They prayed and they set a watch. Both. Not one instead of the other.`,
  `And the Word puts the walls and the watchmen in their place. {{kjv:Proverbs 21:31}} The horse is prepared. The battlement is built. The law is written. The update is installed. Those are our part, and we do them. But our safety does not finally rest on any of them. It rests on Yahweh. That frees us from two errors: thinking a rule will save us, and thinking that because no rule saves us, rules are worthless.`,
  `OUR OWN HOUSE. We looked at our own roof. Our family app's private messages are protected by keys of the older, classical kind, the kind week one hundred thirteen found, and a date is already set in our records to plan the move to newer locks. The two labs say they are moving their own systems in the first half of 2027, and they joined a wider push to upgrade encryption quickly. So the practical word is plain: install your security updates, and at work, ask your vendors when their upgrades will be done. And our house fences its own tools: our written rules say no automation runs on a timer without a budget and a lock, so a machine we built cannot run away with itself. Someone still has to look after what we make.`,
  `THE BRIGHT LINE. A fence is a duty, not a savior. Build the battlement, because Yahweh told the builder to. Ask for righteous law, heard by the small and not bought by the great. Then put your trust where the Word puts it. {{kjv:Proverbs 21:31}}`,
  `CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} Every lock men make will one day be broken. He holds all things together still.`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.

THE WORD FIRST. This lesson is about building a wall on a roof. Long ago, people walked and slept on flat roofs. Yahweh told builders to do this. {{kjv:Deuteronomy 22:8}} A battlement is a short wall. It goes around the edge of the roof. Then nobody falls off. The builder had to put it up. Not the guest. The builder.

THE OPEN HOLE. Yahweh said one more thing. {{kjv:Exodus 21:33}} {{kjv:Exodus 21:34}} If you dig a hole, cover it. If you leave it open and an animal falls in, it is your job to pay. You made it. You care for it. Jesus said that people who are given a lot must do a lot. {{kjv:Luke 12:48}}

SECRET CODES. Now let us talk about computers. Your bank and your messages use secret codes. The codes work like locks. Some smart computer helpers found weak spots in some of the math behind the locks. We learned about that in week one hundred thirteen. Today is about what the builders did next.

A WALL ON THE ROOF. One company made a new rule for its own computer helper. We read the rule ourselves. It says: do not use our helper to find new ways to break the locks. It still lets people learn about locks. It still lets people build locks. Even special experts do not get a pass. That is like a battlement! The company put a wall on its own roof.

We have to tell you something. That company made the computer helper that helped write this lesson. So we checked its rule page carefully, just like we would check anyone.

WE CHECKED. The newsletter said one thing that the rule page does not say. That is why we check. {{kjv:Proverbs 18:17}}

A LAW. Another company asked the leaders of our country to make a law. The law would test the strongest computer helpers before people use them. This is what the news told us. We could not open the company's own page.

In week nineteen we learned that leaders must obey good rules too. Today we learn about fair judges. A fair judge listens to small people and big people. {{kjv:Deuteronomy 1:16}} {{kjv:Deuteronomy 1:17}} And a fair judge does not take presents to change his mind. {{kjv:Exodus 23:8}} The company asking for the law also sells computer helpers. So we listen, and we think carefully. A land stays strong when judges are fair. {{kjv:Proverbs 29:4}} It is good to hear many wise helpers. {{kjv:Proverbs 11:14}}

NO WALL STOPS EVERYBODY. Here is the honest part. A wall cannot stop someone who climbs over on purpose. A rule cannot stop a thief who breaks rules. Does that mean walls are silly? No! Nehemiah built a wall. People wanted to stop him. Here is what he did. {{kjv:Nehemiah 4:9}} He prayed. And he set guards. He did both.

WHERE SAFETY COMES FROM. The Bible tells us the most important part. {{kjv:Proverbs 21:31}} We get ready. We build the wall. We lock the door. But our real safety comes from Yahweh.

OUR HOUSE. Our family app uses locks for its messages. They are the older kind. We already picked a day to plan stronger ones. Our app also has rules for its own computer jobs, so they cannot run away. Grown-ups, keep your updates on!

WHAT YOU CAN DO. Look around your room or your yard. Is there a gate that should be shut? Is there a toy on the stairs? Fix one thing so nobody gets hurt. That is building a little wall, like the builder on the roof. Then say thank you to Yahweh for keeping you safe.

JESUS. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} He holds all things together. {{kjv:Colossians 1:17}} Locks break. Jesus never fails.

${FACTS.child}

${TALK.child}`;

const YOUTH = `${TITLE}.

THE WORD FIRST. This week is about builders who put up walls on their own work. Start with the Law Yahweh gave. {{kjv:Deuteronomy 22:8}} In Bible times, roofs were flat. Families walked, ate and slept up there. A roof with no edge wall was dangerous. So Yahweh told the builder to build the wall himself, before anybody fell. The person who builds is the person who answers for it.

The Bible says it again another way. {{kjv:Exodus 21:33}} {{kjv:Exodus 21:34}} The man who dug the pit never pushed the ox in. He just left the pit open. But the pit was still his, and the loss was his to pay. If you make something and leave it open, it is still yours. Jesus gave the rule for people who have been given a lot. {{kjv:Luke 12:48}}

WHAT HAPPENED. Codes protect your bank login and your private messages. Two A.I. labs said that while testing new models they found weak spots in some of the math behind those codes. Week one hundred thirteen already covered that scare. This week is about what came next.

THE WALL ON THE ROOF. One lab wrote a new rule for its own A.I. We read the rule page ourselves. It says no one may use its A.I. to invent new or better ways to break the codes that guard real systems, even old codes, or new ways to solve the math under them. You can still learn about codes, teach them, use them and build them. And there is no special pass written in for expert researchers. That is a battlement. The builder saw where someone could fall and put up a wall on its own roof.

We need to be honest about something. That lab made the A.I. that helped write this lesson. We are telling you so you can weigh what we say. We checked its page the same way we would check anyone's.

WHAT CHECKING CHANGED. The newsletter said the rule includes the newer quantum-proof codes. The page does not say that. The newsletter said you can fix bugs in code. The page uses different words. Small details, but checking is the habit. {{kjv:Proverbs 18:17}}

A LAW, NOT JUST A RULEBOOK. A big software company asked Congress for a law by the middle of 2027. We could not open its own page from here, so this is what news outlets reported. The law would have the government test the strongest A.I. before release and be able to stop a risky one. Cloud companies would have to check who their customers are, like a bank checks your ID. The company says governments, not each company alone, should decide which risks are allowed.

Week nineteen taught that leaders must live under the law too. This week adds what a fair judge looks like. {{kjv:Deuteronomy 1:16}} {{kjv:Deuteronomy 1:17}} A fair judge hears the small and the great. And there is a place to bring a hard case. So if a law draws the line, a builder needs a fair way to challenge it. Then watch for gifts. {{kjv:Exodus 23:8}} The company asking for the law sells A.I. and cloud service. That is not a crime. But it is a reason to listen carefully. {{kjv:Proverbs 29:4}} Good laws hear many voices. {{kjv:Proverbs 11:14}}

THE HONEST LIMIT. Neither step stops every attacker. The lab admits its filter may block some honest work. A researcher said the ban mostly buys time, because hackers, other labs and free downloadable models are still out there. That is true. A wall does not stop someone who climbs over on purpose. But Nehemiah kept building anyway. {{kjv:Nehemiah 4:9}} He prayed and he set a guard. Both.

WHERE SAFETY IS. {{kjv:Proverbs 21:31}} We do our part: build the wall, write fair laws, install the update. But our safety rests on Yahweh. So we do not think rules will save us, and we do not think rules are useless.

OUR HOUSE. Our family app's private messages use the older kind of code lock. We already set a day to plan the move to newer ones. The labs say they are moving their own systems in the first half of 2027. So install your updates. And our app has written rules for its own automatic jobs: a budget and a lock, so nothing runs away. Someone has to look after what they build.

JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}} and the Eternal Son. {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} He holds all things together. {{kjv:Colossians 1:17}} Every lock people make can break. He does not.

${FACTS.youth}

${TALK.youth}`;

const TEEN = `${TITLE}.

THE WORD FIRST. Start with a building code that Yahweh Himself wrote. {{kjv:Deuteronomy 22:8}} Roofs in Israel were flat, and people ate, worked and slept up there in the hot months. A roof with no edge wall meant someone would fall sooner or later. So Yahweh put the duty on the builder, not on the guest and not on the neighbor. The person who builds the thing answers for what the thing can do.

The Law says it a second time with a pit. {{kjv:Exodus 21:33}} {{kjv:Exodus 21:34}} The man never pushed the ox in; he only left the pit open. It was still his pit, and the loss was still his to pay. Whatever you make and leave open is still yours. Jesus raises the bar even higher for those who have been given more. {{kjv:Luke 12:48}}

THE CONTEXT. Encryption is the math that guards your logins, your bank and your private messages. Two A.I. labs said they had found weak spots in some of that math while testing models they had not released yet. Week one hundred thirteen already covered that scare, so we will not redo it. This week is about how the builders and the lawmakers responded.

THE BATTLEMENT. One lab changed its own usage policy, and we read the page ourselves. Its model may not be used to build new or better attacks on widely used crypto, and older schemes count too. New ways to solve the underlying math are also off limits. What stays allowed? Learning and teaching published work, using crypto, building it into apps, and designing new schemes. There is no carve-out for vetted researchers either. That is a builder walling its own roof. It cost the builder some business, and it did it anyway.

Here is a disclosure you deserve. That lab built the model that helped write this lesson. You should know that before you trust our summary, so we checked its page the same way we would check anybody else's.

WHAT CHECKING CHANGED. The newsletter said the ban names quantum-resistant crypto, but the page does not. The line about the math might reach it, but that is our reading and not its words. Fixing bugs is not in its words either. These are small gaps, and they are still worth catching, because checking is a habit you keep even when the stakes look small. {{kjv:Proverbs 18:17}}

LAW OVER RULEBOOK. A big software company asked Congress for a law by the middle of 2027. Its blog would not load from here, so this part is reported, not read at the source. As the news told it, the plan would test frontier models before release, give the government power to delay or halt a risky one, and make cloud companies know their customers the way banks do. Its point is simple: governments should set the risk line, not each company on its own.

Week nineteen covered leaders who stand under the law, so we will not repeat it. Here is what the Word adds about the judge who draws the line. {{kjv:Deuteronomy 1:16}} {{kjv:Deuteronomy 1:17}} A fair judge hears the small and the great, and keeps a door open for the hard case. So if a law draws the line, a builder needs a real way to appeal. Then watch for the gift. {{kjv:Exodus 23:8}} The company asking for the law sells A.I. and the cloud it runs on. That is no crime, but a stake in the answer can bend the answer. {{kjv:Proverbs 29:4}} That is why many voices must be heard before the law is written. {{kjv:Proverbs 11:14}}

THE HONEST LIMIT. Neither move stops every attacker. The lab admits its filters may block some honest work, since defenders have to study how locks break too. One researcher said the ban mostly buys delay, because state hackers, rival labs and free downloadable models still exist. One locked door in a huge building. That is true, and we will not pretend otherwise. Nehemiah faced the same thing on his wall. {{kjv:Nehemiah 4:9}} He prayed, and he posted a watch. Both, not one instead of the other.

WHERE SAFETY IS. {{kjv:Proverbs 21:31}} Do the prep: build the wall, push for fair law, and patch your devices. But your safety rests on Yahweh, not on the prep. That kills two lies at once. One lie says the right rules will save us. The other lie says that since rules cannot save us, rules are pointless.

OUR HOUSE. Our app's private messages use classical keys, the older kind, and we already set a date to plan the upgrade. The labs plan their own move for the first half of 2027. So patch your phone and your laptop, and if you work somewhere, ask the vendors when their upgrades will be done. Our code also fences its own automation: any timed job needs a budget and a lock, so it cannot run away. Someone always has to watch over what they build.

WHAT YOU CAN DO THIS WEEK. Look at one thing you made or run, like a group chat you started, a shared password or a game server, and ask where someone could fall. Put up the wall before they do. Then thank Yahweh that your safety does not depend on getting every wall right.

JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} Every cipher people invent will break someday, but He holds everything together.

${FACTS.teen}

${TALK.teen}`;

const SENIOR = `${TITLE}.

THE WORD FIRST. Before anything is said about the tools of our day, consider what Yahweh required of every man who built a house in Israel. {{kjv:Deuteronomy 22:8}} The roofs were flat, and families walked, ate and slept upon them in the heat of the year. An unwalled roof was an accident waiting to occur, and Yahweh did not leave the matter to the caution of guests. He laid the duty upon the builder, to be fulfilled as part of the building itself, before anyone fell. The one who builds answers for what his building may do.

Scripture is its own interpreter, and the same Law repeats the principle concerning a pit. {{kjv:Exodus 21:33}} {{kjv:Exodus 21:34}} The man who dug the pit did not drive the animal into it; he merely left it uncovered. Yet the Law names him its owner and lays the loss at his door. What a man makes and leaves open remains his own responsibility. And our Lord set the measure for those entrusted with more. {{kjv:Luke 12:48}}

THE OCCASION. Darrell forwarded a newsletter whose lead story concerned encryption, the mathematics that keeps a bank login or a private letter unreadable to strangers. Two artificial intelligence laboratories reported that, while testing models not yet released, they had separately found weaknesses in some of that mathematics. Week one hundred thirteen has already taught that alarm itself, and how to sort rumor from report from measured fact. It is not repeated here. This week concerns what the builders and the lawmakers did next.

THE BATTLEMENT. One laboratory wrote a new rule into its own usage policy, and we read the page ourselves. It forbids the use of its model to develop new or improved methods of breaking widely used cryptography, including older and retired schemes, or new techniques for solving the mathematics on which that cryptography depends. It continues to permit learning about, teaching and explaining published work, using and implementing cryptography, and designing new schemes. And that section grants no exception to vetted security researchers. This is a battlement in the plainest sense: the builder surveyed its own roof, saw where someone might fall, and raised a wall at its own expense before the fall occurred.

Candor requires a disclosure. The laboratory that wrote this rule is the maker of the model that assisted in writing this lesson. We state it so that the reader may weigh our account accordingly, and we examined its page as we would examine anyone's.

WHAT EXAMINATION CHANGED. The newsletter reported that the prohibition names the newer quantum-resistant forms of encryption; the policy page does not. Its line concerning the underlying mathematics may extend to them, but that is our reading and not its text. The newsletter also said the repair of faulty cryptographic code remains permitted; the page speaks of using and implementing cryptography, which is near to that but not the same. These are small matters, but a lesson that commends examination must practice it. {{kjv:Proverbs 18:17}}

A LAW ABOVE THE RULEBOOK. On the same day a large software company asked Congress to pass a law within the first half of 2027. Its own page could not be reached from here, so its proposals are carried as several news outlets reported them: that the government test the most capable models before release, with authority to delay or halt a dangerous one; and that cloud providers verify who is using their most powerful systems, much as a bank verifies a customer. The newsletter adds that some capabilities, certain code-breaking among them, would be kept from private hands, and that the company raised the idea of confining the most advanced work to government laboratories. Its argument is that governments, and not each company alone, should determine which risks are acceptable.

Week nineteen has already taught that rulers themselves stand under law. The Word adds two further counsels concerning the judge who would draw such a line. First, he must hear the small as readily as the great, and there must be a place to which the hard case may be brought. {{kjv:Deuteronomy 1:16}} {{kjv:Deuteronomy 1:17}} That answers one of the difficulties the newsletter named, namely how a developer might contest the line once drawn. A righteous ordinance keeps a door open for the difficult cause. Second, beware the gift. {{kjv:Exodus 23:8}} The company that asks for the law also sells artificial intelligence and the cloud on which it runs. That is no accusation; it is a fact to be held in view, since an interest in the outcome can bend counsel about it. {{kjv:Proverbs 29:4}} Sound law for these tools should therefore be framed where the sellers do not hold the pen alone, and in the hearing of many counselors. {{kjv:Proverbs 11:14}}

THE HONEST LIMIT. Neither measure will stop every attacker. The laboratory concedes that its filters may block some legitimate work, and defenders must study how locks fail. An independent researcher argued, as the newsletter reports, that the prohibition chiefly buys delay, since state hackers, rival laboratories and freely downloadable models remain. One locked door in a very large building. This is simply true, and we do not dispute it. Nehemiah's builders faced the same condition and did not stop building. {{kjv:Nehemiah 4:9}} They prayed, and they set a watch; both, and neither in place of the other.

WHERE SAFETY RESTS. The Word assigns walls and watchmen their proper place. {{kjv:Proverbs 21:31}} The preparations are ours, and we make them: the battlement raised, the just law sought, the security update installed. Yet our safety does not finally rest on any of them; it rests on Yahweh. This delivers us from two errors at once: the belief that a rule will save us, and the belief that because no rule can, rules are worthless.

OUR OWN HOUSE. The household's records show that the private messages in our family application are protected by keys of the older, classical kind, and a date has already been appointed to plan their replacement. The laboratories state that their own systems will make that move in the first half of 2027. The practical counsel is plain: install security updates promptly, and at work ask vendors when their own upgrades will be complete. Our house also fences its own tools; its written rules forbid any timed automation to run without a budget and a lock, so that nothing we have built may run beyond our oversight. Someone must still look after what has been made.

THE CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}} Every lock devised by men will one day yield; He holds all things together still.

${FACTS.senior}

${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded an A.I. newsletter with one word: Lessons. One lab wrote a ban on code-breaking into its own usage policy, and a software company asked Congress for a law.
THE WORD FIRST. {{kjv:Deuteronomy 22:8}} Read with Exodus 21:34, it opens the hour: the builder answers for what his building could do, and fences it before anyone falls.
THE TEACHING. A builder fencing one use of its own tool is obeying the battlement. A law above any one company's rulebook must hear the small as well as the great and keep clear of the gift that blinds. And neither step stops every attacker: we pray and set a watch, both.
THE BRIGHT LINE. A fence is a duty, not a savior. {{kjv:Proverbs 21:31}}
THE TIERS. ESTABLISHED from the maker's own pages: what the policy forbids and allows, and the labs' statement that there is no immediate public threat. CHANGED BY CHECKING: the page never names post-quantum. REPORTED: the software company's proposals; its page was not reachable from here. DISCLOSED: the maker named made the model that helped write this. MEASURED in our files: classical message keys with a date set, and written brakes on our own automation. STILL OPEN: whether a law will pass. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 121, because a house that builds and runs its own tools must fence them and must know where its safety rests.
CLOSE. Jesus, the Lamb of Yahweh and the Eternal Son, holds all things together when every lock men make gives way. {{kjv:Colossians 1:17}}`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 121 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One thing you made or own that needs a battlement. One rule you depend on, and who heard both sides before it was made. One place you put your trust that no wall can replace. {{kjv:Deuteronomy 22:8}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Deuteronomy 22:8}} {{kjv:Exodus 21:34}} {{kjv:Deuteronomy 1:17}} {{kjv:Exodus 23:8}} {{kjv:Proverbs 21:31}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own house.
First, read Deuteronomy 22:8 and Exodus 21:28-36. Write one sentence on why the Law puts the duty on the one who builds or digs.
Second, read Deuteronomy 1:9-18 and Exodus 23:1-9. Write down the two things a judge must do and the one thing he must refuse.
Third, read Nehemiah 4:7-23. Mark every place the builders both prayed and worked, and write one sentence on why they did both.
And one reading on how this course weighs things. What the policy forbids and allows is established from its own page. The software company's proposals are reported. Whether any law will pass is still open.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the battlement. Choose one thing you made or own - a pool, a shared password, an app on a child's phone, a tool at work - and name the wall it needs.
Two: the rule. Choose one rule you live under and find out who was heard before it was made.
Three: the watch. Choose one update you have been putting off, and one prayer you will pray over the people your work touches.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Build the one battlement you named, and tell someone in your house that it is up.
Learn who was heard before the one rule was made, and write down whether the small were heard as well as the great.
Install the update, and pray the prayer.
At the end of the week, answer three questions to the person who is asking. What did you fence? Who was heard? Where does your safety rest?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lessons, over a newsletter about a code-breaking ban and a call for law, answered from the Word.`,
    `The hour opens at Deuteronomy 22:8, the battlement, before any word about machines.`,
    `Exodus 21:33-34: the owner of the open pit answers for it, and Luke 12:48 sets the measure for those who hold more.`,
    `Week one hundred thirteen's encryption scare is named and not re-taught; this week teaches what the builders and lawmakers did next.`,
    `The usage policy read on the maker's own page: what it forbids, what it allows, and no exception for vetted researchers.`,
    `An honest disclosure: the maker named made the model that helped write the lesson.`,
    `Proverbs 18:17 practiced: the newsletter checked against the page, and two details changed.`,
    `The call for a law carried as reported, because the company's own page was not reachable from here.`,
    `Week nineteen's servant under authority named; this week adds the judge who hears the small and keeps a door for the hard case (Deuteronomy 1:16-17).`,
    `Exodus 23:8 and Proverbs 29:4 on the seller's stake, stated as a fact to watch and not as a charge.`,
    `The honest limit taught plainly: no fence or law stops every attacker, and Nehemiah 4:9 still prays and sets a watch.`,
    `Proverbs 21:31 as the bright line: the horse is prepared, and our safety rests on Yahweh, not on the wall.`,
    `Our own house measured: classical message keys with a date set, and written brakes on our own automation.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, by whom all things consist (Colossians 1:17).`,
    `The established, the changed, the reported, the disclosed, the measured and the still open told apart in every reader place, with a dated re-review.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Deuteronomy 22:8',
      title: 'The deck rail',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A man built a back deck for his family, high off the ground because the yard sloped. His brother-in-law, who helped, said the railing could wait until next spring; nobody would be up there much in winter anyway. The man thought about his grandchildren, who visited at Christmas and ran everywhere. He bought the lumber that week and built the rail in the cold. At Christmas the youngest grandson raced across the deck chasing the dog and bounced off the rail, laughing, instead of falling eight feet onto the stones. The brother-in-law said, well, you could not have known. The man said, that is exactly why I built it first.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Nehemiah 4:9',
      title: 'The locksmith and the window',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A widow had her doors fitted with the best locks a locksmith could sell her, and for a year she slept soundly. Then one night she heard glass break in the back room. A thief had simply gone through a window. Nothing much was taken, but she felt betrayed by the locks. The locksmith came back, and she asked him whether locks were worth anything at all. He told her that his locks had kept out every thief who tried the door, and that no lock had ever kept out a man determined to find another way. He fixed the window latch and gave her a number for the neighbor across the street, a retired deputy who walked the block every night. Then, at the door, he told her what his own grandmother used to say: lock the door, and say your prayers, and do not mistake one for the other.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'According to Deuteronomy 22:8, who must make the battlement for the roof?',
        options: ['The guest who walks on it', 'The one who builds the new house', 'The city elders'],
        answer: 1,
        explain: 'The duty is laid on the builder, as part of the building, before anyone falls. The one who builds answers for what his building could do.',
      },
      {
        q: 'In Exodus 21:33-34, who makes good the loss when an animal falls into an open pit?',
        options: ['The owner of the animal', 'The owner of the pit', 'No one'],
        answer: 1,
        explain: 'The man who dug the pit did not push the animal in, but he left it open. What a man makes and leaves open is still his.',
      },
      {
        q: 'What does the lab’s new usage policy forbid, read on its own page?',
        options: [
          'Learning anything about encryption',
          'Developing new or improved ways to break widely used cryptography, or new ways to solve the math it rests on',
          'Adding encryption to an app',
        ],
        answer: 1,
        explain:
          'The page forbids building new attacks and new ways to solve the underlying math, and still allows learning, teaching and explaining published work, using and implementing cryptography, and designing new schemes.',
      },
      {
        q: 'Does that section of the policy make an exception for vetted security researchers?',
        options: ['Yes, they may do anything', 'No exception is written in that section', 'Only on weekends'],
        answer: 1,
        explain: 'The cryptography section writes no exception for vetted users. The builder put the wall on its whole roof.',
      },
      {
        q: 'What did checking the policy page change about the newsletter’s account?',
        options: ['Nothing at all', 'The page does not name post-quantum encryption, and fixing bugs is not in its words', 'The page says there is no ban'],
        answer: 1,
        explain: 'Proverbs 18:17: the first account seemed right until it was searched. Two small details did not match the page.',
      },
      {
        q: 'Why is the software company’s proposal taught as reported, not established?',
        options: [
          'Because it is false',
          'Because its own page could not be reached from here, so it is carried as news outlets told it',
          'Because laws do not matter',
        ],
        answer: 1,
        explain: 'A claim we could not read at its source is carried as reported, never as read. That is the trust-but-verify habit.',
      },
      {
        q: 'What do Deuteronomy 1:16-17 ask of a judge?',
        options: [
          'Hear only the great',
          'Hear the small as well as the great, and bring the cause that is too hard to a higher hearing',
          'Decide quickly without hearing',
        ],
        answer: 1,
        explain: 'A righteous rule hears everyone and keeps a door for the hard case. That answers how a builder could challenge a line once a law draws it.',
      },
      {
        q: 'Why do Exodus 23:8 and Proverbs 29:4 belong in this lesson?',
        options: [
          'Because the company asking for the law also sells A.I. and the cloud, and a stake in the answer can bend the answer',
          'Because all companies are guilty',
          'Because gifts are always wrong to give',
        ],
        answer: 0,
        explain: 'It is a fact to keep in view, not a charge. A land is made firm by judgment, so many counselors must be heard (Proverbs 11:14).',
      },
      {
        q: 'Does either the ban or the proposed law stop every attacker?',
        options: ['Yes, both together stop everyone', 'No; neither stops every attacker, and we still pray and set a watch', 'Only the law does'],
        answer: 1,
        explain: 'One locked door in a very large building. Nehemiah 4:9: they prayed and set a watch, both, not one instead of the other.',
      },
      {
        q: 'What is the bright line of this week?',
        options: [
          'A good enough rule will keep us safe',
          'Since no rule saves us, rules are worthless',
          'A fence is a duty, not a savior: we prepare the horse, and our safety rests on Yahweh',
        ],
        answer: 2,
        explain:
          'Proverbs 21:31. We build the battlement, seek just law and install the update, and we rest our safety on Yahweh. Jesus holds all things together (Colossians 1:17).',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Deuteronomy 22:8 aloud before you say one word about any computer. Then ask the room: what have you built or owned that needed a wall?
MINUTES 0 TO 12 - THE BATTLEMENT AND THE PIT. Deuteronomy 22:8. Exodus 21:33-34: the owner of the open pit. Luke 12:48: to whom much is given.
MINUTES 12 TO 24 - THE BUILDER'S FENCE. Name week one hundred thirteen for the scare itself and do not re-teach it. Read out what the policy forbids and allows, and that it writes no exception for vetted researchers. Make the disclosure about the model that helped write the lesson. Proverbs 18:17 for the two details checking changed.
MINUTES 24 TO 40 - A LAW ABOVE THE RULEBOOK. Carry the software company's proposals as reported. Name week nineteen and do not re-teach it. Deuteronomy 1:16-17 for the judge who hears the small and the door for the hard case. Exodus 23:8, Proverbs 29:4 and 11:14 for the seller's stake and the many counselors.
MINUTES 40 TO 52 - THE HONEST LIMIT. No fence stops every attacker. Nehemiah 4:9: pray and set a watch. Proverbs 21:31.
MINUTES 52 TO 60 - OUR HOUSE AND THE CLOSE. Our classical message keys with a date set; our written brakes; install the updates. The bright line. Close with John 1:29, John 3:16, Hebrews 1:8 and Colossians 1:17.
WHAT NOT TO DO. Do not teach the software company's proposals as read at the source; they are reported. Do not say the policy names post-quantum encryption; its page does not. Do not stage the companies as heroes or villains; teach the Word's measure for builders and judges. Do not re-teach week nineteen or week one hundred thirteen. Do not put a link on the board.`,
    talkingPoints: [
      `Thou shalt make a battlement for thy roof (Deuteronomy 22:8).`,
      `The owner of the pit shall make it good (Exodus 21:34).`,
      `Unto whomsoever much is given, of him shall be much required (Luke 12:48).`,
      `Ye shall hear the small as well as the great (Deuteronomy 1:17).`,
      `The gift blindeth the wise (Exodus 23:8).`,
      `The king by judgment establisheth the land (Proverbs 29:4).`,
      `In the multitude of counsellors there is safety (Proverbs 11:14).`,
      `Set a watch against them day and night (Nehemiah 4:9).`,
      `The horse is prepared against the day of battle (Proverbs 21:31).`,
      `By Him all things consist (Colossians 1:17).`,
    ],
    discussionPrompts: [
      `What have you built or owned that needed a battlement before anyone fell?`,
      `When is it right for a builder to limit what its own tool may be used for?`,
      `Who should draw the line for the most powerful tools, and how should someone challenge it?`,
      `When has someone's stake in an answer bent the answer?`,
      `What lock in your life do you trust more than you should?`,
      `What update have you been putting off?`,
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
// Refuse to write a lesson that fails its own measures
// -----------------------------------------------------------------------------
const { fourBandFaults, fk, words, overlapOf, FOUR_BANDS } = await import('../app/src/__tests__/fixtures/four-band-ladder.js');
const adultWords = words(filled.lesson);
console.log(`sov121: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov121: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov121: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov121: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov121: refusing to write a lesson that fails the four-band ladder');
}

const refs = filled.anchor.ref
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);
for (const r of refs) verseText(r);

const out = writeSovLessonFile({
  module: filled,
  added: ADDED,
  held: HELD,
  header: [
    `// sov${WEEK} - ${TITLE} (DR-1865).`,
    '// GENERATED by scripts/sov121-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.',
    '// Gmail thread 1a25aed881b833d1, a forwarded A.I. newsletter; primary pages read 2026-12-14.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov121: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov121: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
