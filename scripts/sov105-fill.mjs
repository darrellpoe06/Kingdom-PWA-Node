// =============================================================================
// sov105-fill - build Sovereign A.I. week 105 and splice it into the catalog
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:Numbers 11:17}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded a system design newsletter post
// (Level Up Coding, dated 2026-11-06, "Database Sharding Clearly Explained")
// into the lesson lane with ONE WORD above it: Lessons. Gmail thread
// `1a1b1676a5e5c147`. Built 2026-12-01. The sponsor block and the subscribe
// footer were removed before it reached the lane.
//
// ONE TEACHING, ONE LESSON (DR-0610). No lesson in app/src/lib or
// docs/decisions, and no open claude/lesson-* branch, teaches database
// sharding: "shard" appears in the catalogs only as a word in Isaiah 30:14 and
// as the infra plan's note on splitting a model across graphics cards. Week 103
// (open as #2987) teaches where the lines between parts are drawn and week 104
// (open as #2994) teaches containing a failing part; this week teaches the
// data itself, and points to both once without re-teaching them. Service level
// measures are left to their own week.
//
// THE NUMBER. Built when main topped at 102 with 103 and 104 in flight, so
// 105, held on origin as refs/heads/reserve/sov105 with an empty-value lease
// before a word was written.
//
// WORD FIRST (DR-0127 / DR-0282). Numbers 11:17 (they shall bear the burden of
// the people with thee, that thou bear it not thyself alone) and Joshua 18:6
// (describe the land into seven parts ... that I may cast lots) frame the hour
// before a word about a database.
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). The forward is ONE
// newsletter post: trusted for the shape of the teaching, verified before
// anything is stated as ours. REPORTED, the newsletter's own framing: the
// order of the six simpler options, its list of costs, its best practices, and
// "only as healthy as its most overloaded shard". ESTABLISHED, stated plainly:
// replication copies and sharding divides; a cross-shard query must consult
// each shard; an ever-growing key divided by range concentrates new writes on
// the newest shard; modulo placement relocates most keys when the count
// changes, which consistent hashing exists to reduce. MEASURED in our own
// house, 2026-12-01: scripts/ai-usage-ledger.mjs placementIndex (line 99)
// places a new ledger entry, and scripts/index-row.mjs (line 40) a new INDEX
// row, at a slot read from FNV-1a (lines 101-105) mixed by MurmurHash3's
// finalizer (lines 111-115), modulo the room left above TAIL_GUARD = 40 (line
// 98, line 116). Re-run by this build, not copied from DR-1757: FNV-1a alone
// puts 29 of 200 consecutive DR numbers on neighboring slots at 745 rows (worst
// 128, at 325); mixed, the worst from 300 to 3000 is 7 (at 390); and growing
// the table from 745 to 746 rows changes the slot of 998 of DR-1 to DR-1000.
// FOUND: the setup files declare three separate Postgres databases, one per
// job (infra/nas-supabase/docker-compose.yml:36, infra/nas-immich/
// docker-compose.yml:59, infra/ai-orchestrator/registry/docker-compose.yml:39);
// none shards a table and none declares a read replica. NOT VERIFIED: the size
// and traffic of the main database, and the running NAS itself (the cloud
// sandbox has no route to it). The intake note's "one Postgres" was read
// against the files and corrected to three. re-review: 2027-01-15.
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

const WEEK = 105;
const ID = 'sov105-describe-the-land-into-seven-parts';
const TITLE = 'Describe the land into seven parts - database sharding, the key that spreads the load, and the simple things first';

// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov105: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov105: reference does not resolve in the corpus -> "${r}"`);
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
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED by one forwarded newsletter post, and taught as its view: the order of the six simpler options; its list of what sharding costs; its best practices; and its line that a distributed database is only as healthy as its most overloaded shard. Trust it, and verify it: it is one post, not a test we ran. ESTABLISHED, and stated plainly: replication copies the same data and sharding splits it; a query that needs several shards must ask each of them and combine the answers; a write that must change data on several machines at once needs them to coordinate; a key that only ever grows, split into ranges, sends every new write to the newest shard; and simple hash-modulo placement moves most keys when the count changes, which is why consistent hashing exists. MEASURED in our own code: the hash placement of new records, the forty-row guard at the end, twenty-nine of two hundred numbers clumped at seven hundred forty-five rows before the fix, a worst of seven from three hundred rows to three thousand after it, and nine hundred ninety-eight of one thousand slots changed when the list grew by one row. FOUND: three separate databases declared in our setup files, none split across machines and no read copy declared. NOT YET MEASURED: how much data and traffic our main database carries, so we make no claim that it is near any limit; and the running home server was not looked at from here. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. One letter about computers taught this. We did not test all of it. So we say it was told to us. Some things are sure. Copies hold the same things. Shards hold different things. Moving the lines later moves a lot of stuff. We looked at our own app. Our list of choices puts each new line in a spot picked from its own number. We counted that. It spreads them out well now. We have not yet counted how full our big database is. So that part is not yet measured. We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. The six simple steps, the costs and the tips are what one newsletter told us. We report them. We did not test them. Some things are sure, though. Copies hold the same data, and shards hold different data. A question that needs three shards has to ask all three. A key that only grows sends every new row to the last shard. Simple hash placement moves almost everything when you add a shard. In our own app we counted how new rows get placed, before the fix and after it. We have not measured how much data our main database holds. So whether it is near a limit is not yet measured. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Reported, from one newsletter: the six simpler options, the costs, the best practices, and the line about the most overloaded shard. We did not test those. Established: copies hold the same data and shards split it. Cross-shard queries ask every shard and merge. A growing key piles writes on the newest range. Hash-modulo placement reshuffles most keys when the count changes. Measured in our code: the hash placement, the forty-row guard, twenty-nine clumped before the fix, seven at worst after, and nine hundred ninety-eight of a thousand slots changed by one added row. Not yet measured: how much our main database holds or carries. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The six simpler measures, the list of costs and the best practices are reported from a single newsletter post and repeated as it states them; none was tested here. That replication copies data while sharding divides it, that a query spanning shards must consult each and combine the results, that an ever-increasing key divided by range concentrates new writes on the newest shard, and that modulo placement relocates most keys whenever the number of shards changes, are established. What this lesson says of the house is traced to its own code and measured there: the hashed placement of new records, the guard that keeps them out of the final forty rows, the clustering found and corrected, and the near-total reshuffle that a single added row produces. How much data and traffic the principal database carries is not yet measured, and no claim is made that it approaches any limit. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - when one person in our house carries too much, how should the load be shared out - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, Numbers 11:17. Children, ask your mother, your father or a grandparent about a time a job was split between many people, and how they decided who did which part; hear the whole of it before you reply, then retell their story back to them in your own words. Then ask a friend this: what are we carrying alone that should be shared. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - if we had a big pile of toys to put away, how would we split it so no one gets too much - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, Numbers 11:14. Children, ask your mom or your dad or your grandma or your grandpa about a time many people shared one big job. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: how do we share the work fairly. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - in a group project, how do you split the work so one person is not stuck with all of it - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, Joshua 17:14. Children, ask your mom, your dad or a grandparent about a time they tried the simple fix before the big one; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: which shared job always lands on the same person. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - when a load is split, how do you tell if it is really split evenly - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, Proverbs 27:23. Children, ask your mom, your dad or a grandparent about a time a fair split stopped being fair as things grew; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: what do we check one by one instead of on average. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - how do you know when a burden has truly outgrown one pair of hands - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Joshua 18:6. Children, ask your parents or your grandparents about a time an inheritance, a farm or a family business had to be divided, and what made the division fair; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: who decides where each part belongs. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson. The Word opens it, and no word about a database stands
// above that frame.
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a system design newsletter into this lane with ONE WORD typed above it: Lessons. The post opened with a plain question: what happens when the database becomes the thing holding the entire application back?`,
  `THE WORD FIRST, TOO HEAVY FOR ONE. In the wilderness Moses carried the complaints of a whole nation by himself, and he said so: {{kjv:Numbers 11:14}} Yahweh's answer was not a stronger Moses. It was more shoulders, carrying the same spirit: {{kjv:Numbers 11:17}} The people stayed one people. The burden was shared.
When Israel came into the land, it was not handed to one tribe to hold for everyone. Joshua had it surveyed and written down: {{kjv:Joshua 18:6}} And the rule for dividing it had already been given: {{kjv:Numbers 33:54}} Divided by lot, more to the larger family, and every inheritance in the place where its lot fell, so that anyone who knew the lot knew where to find the family. One carrier too heavy, the load shared out, and a rule that says where each part lives: those three are this lesson.`,
  `TRY THE SIMPLE THINGS FIRST. Before the newsletter asks how to split a database, it asks whether you should. A slow database is often not out of room; it is being used badly. It names six things to try, in rough order. A bigger server: more processor, memory and faster disks. Better queries and indexes, and fewer needless trips to the database. Connection pooling, so the app reuses open connections instead of opening a new one for every request. Read replicas: copies that answer reads while the primary takes every write. Caching, so frequent questions are answered without asking the database at all. And partitioning, which breaks one large table into pieces inside the same database.
Each of these keeps the design simple. The Word's order is the same: {{kjv:Proverbs 24:27}} Get the field in order before the house goes up. And before a builder chooses the harder plan: {{kjv:Luke 14:28}} Sharding has a real cost. Queries get harder, a transaction may touch several shards, every request must be routed, data must be rebalanced, and testing, debugging and even new features all need to know where data lives. You trade a scaling problem for a distributed-systems problem. That can be the right trade, but only once the simpler options stop being enough.`,
  `WHAT SHARDING IS. Replication gives you more machines holding largely the same data. Sharding gives different machines responsibility for different parts of it. Each shard owns only its part, so storage, queries and writes are spread across many machines instead of competing for one.
There are two broad ways to split. Horizontal sharding splits by rows: every shard has the same tables, but a different set of records, perhaps users one to a million on the first shard and the next million on the second, or users by region or by customer account. Vertical sharding splits by tables or groups of tables: profiles on one database, orders on a second, analytics on a third. That helps when one part of the system grows much faster than the rest and should not make everything else wait. The Levites were divided the second way, by the kind of work and not by headcount: {{kjv:Numbers 4:49}} Horizontal splits the rows. Vertical splits the tables.`,
  `THE KEY, AND THE LOT. How does the application know which shard holds a given row? Through the sharding key, usually with a routing table or a hash. That is the picture Numbers 33:54 already gave us: the lot decides the place, and once it falls, everyone knows where to look. A hash is a lot that always falls the same way for the same name. Feed in the key, get a number, and the number names the shard.
The newsletter calls choosing the key one of the most important decisions in the whole design, because a poor key creates hotspots, one shard receiving far more of the work than the others. The tribe of Joseph knew that feeling: {{kjv:Joshua 17:14}} One portion for a great people. A good key spreads two things evenly: the amount of data and the amount of traffic. Two traps are worth naming. A key that only ever grows, such as a timestamp or a running counter, split into ranges, sends every new write to the newest shard while the older ones sit idle. And a key that many requests share, one very busy account, piles onto one shard no matter how even the data looks on paper.`,
  `ACROSS THE WALL. Sharding works best when a request can be answered by one shard. When a query needs data from three shards, the application must ask all three and combine the answers, and a transaction that changes data on several shards needs those machines to coordinate. That adds waiting and complexity. Nehemiah faced the same thing on the wall: {{kjv:Nehemiah 4:19}} His answer was a signal and a place to gather: {{kjv:Nehemiah 4:20}} The newsletter's answer is to need that trumpet as rarely as possible. Keep related data and common operations on the same shard, a customer's orders beside the customer, so that most work finishes in one place.`,
  `WHEN THE PORTIONS GROW UNEVEN. A good split today will not stay good. One shard grows faster, traffic shifts, more shards are needed, and data has to move between machines while the application keeps running. Israel met this within a generation: {{kjv:Joshua 19:9}} Judah's part was more than Judah needed, so Simeon's was drawn from inside it.
With the simplest hashing, the hash divided by the number of shards with the remainder as the shard, adding one shard changes the answer for almost every key, so almost every row would have to move. Consistent hashing places both the shards and the keys around a ring, so adding a shard moves only the slice next to it. Either way, plan from the first day for data to move; do not assume the first layout is permanent.`,
  `WATCH EVERY FLOCK. An average across the whole system hides a hotspot: nine quiet shards and one overwhelmed shard average out to fine. The newsletter says to watch each shard on its own, for storage, query latency, traffic, processor use and errors, because a distributed database is only as healthy as its most overloaded shard. The Word said it of a herdsman long before: {{kjv:Proverbs 27:23}} Not the average flock: each one.
Its other counsel follows from that. Automate maintenance and rebalancing, because they outgrow hand work. Put shards near the people and systems that use them. Test with realistic data, queries and traffic, because the question is not whether the data is even but whether the work is even. And think about growth before locking in the design, because shard decisions are hard to change later.`,
  `OUR OWN HOUSE, MEASURED, NOT PAINTED. This house does not shard a database, and nothing we have measured says it needs to. Our setup files declare three separate databases, each for its own job: the app's main records, the photo library, and the A.I. registry. In the newsletter's words that is nearer a split by workload than sharding: no table is divided across machines, and no read replica is declared. How much data and traffic the main database carries has not been measured here, so we claim no limit is near. The newsletter's own advice says to measure and try the simpler options first.
But we did meet the key problem, in a small place. Our list of decisions, and the record of work beside it, used to add every new row at the end. Every branch of work wrote to the same last line, a hotspot one row wide, and branches collided when they merged. The cure was a key and a lot: each new row now goes to a slot read from a hash of its own number, never among the last forty rows. Then the hash itself showed a hotspot. At a list of seven hundred forty-five rows, twenty-nine of two hundred consecutive numbers landed next to a neighbor, because the simple hash left the last digit's effect in a few low bits. Mixing the hash once more fixed it: across every list size from three hundred to three thousand, the worst is now seven, and a test checks every one of those sizes, not just today's.
And one measurement shows the rebalancing problem in our own code. Grow that list by a single row, and the slot changes for nine hundred ninety-eight of one thousand numbers. Our list gets away with it, because a row is placed once and never looked up by its slot again. A real shard map must find every row by its key, every time, and that is why moving data when the count changes is the hard part.`,
  `WHAT IS NEW HERE. One teaching, one lesson. Week one hundred three of this course teaches where a system draws lines between its parts, and week one hundred four what to do when one part fails. This week is about the data itself: what to do when one database is asked to own all of it.`,
  `THE BRIGHT LINE. The lot was a real tool, and so is a hash. Neither is the One who decides: {{kjv:Proverbs 16:33}} We choose keys, measure, and rebalance. The outcome is His, and that is what keeps us.`,
  `IT IS HIS HAND. Israel was twelve tribes in many portions, and still one people. The Word speaks of the church the same way: {{kjv:1 Corinthians 12:12}} Many members, one body, because of the Head. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne is for ever, {{kjv:Hebrews 1:8}} and the One by whom all things consist: {{kjv:Colossians 1:17}}`,
  `FOUR THINGS FOR THE HOUSE. One: try the simple things first, and measure before you split. Two: choose a key that spreads both the data and the traffic, and keep what belongs together on one shard. Three: plan from the first day for data to move. Four: watch each shard, never only the average.`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
WHO SENT THIS. Darrell sent us a letter about computers. He wrote one word on top. The word was Lessons. The letter was about a big box of facts called a database. What do you do when one box gets too full?
THE WORD FIRST. Long ago Moses led a whole nation. Every person came to him with every problem. He got so tired. He told Yahweh this. {{kjv:Numbers 11:14}} Yahweh did not make Moses bigger. He gave Moses helpers. {{kjv:Numbers 11:17}} Now many people carried the load. Moses was not alone.
Later, Israel came into a new land. Who would live where? Joshua had men walk the land. They drew it on paper in seven parts. {{kjv:Joshua 18:6}} Then they cast lots. A lot is like drawing a name from a hat. The rule was simple. {{kjv:Numbers 33:54}} Big families got more. Small families got less. And each family lived right where its lot fell. So if you knew a family's lot, you knew where they lived.
THE BIG BOX. An app keeps its facts in a database. Think of it as one big toy box. At first one box is fine. But the toys keep coming. Kids keep reaching in all day. The box gets slow and full.
TRY SIMPLE THINGS FIRST. Do not split the box right away. First try easy fixes. Get a bigger box. Put the toys in neat rows so they are fast to find. Keep a few favorite toys on the shelf, so no one digs in the box for them. Make copies of the toy list, so many kids can read it at once. The Bible says get ready first, then build. {{kjv:Proverbs 24:27}} It also says count the cost first. {{kjv:Luke 14:28}}
SPLITTING THE BOX. Sometimes the easy fixes are not enough. Then you split the toys into many boxes. Each box is called a shard. A shard is a piece. One shard holds some toys. Another shard holds other toys. Copies are not shards. A copy holds the same toys. A shard holds different toys.
TWO WAYS TO SPLIT. You can split by rows. Cars one to fifty go in box one. Cars fifty-one to one hundred go in box two. Or you can split by kind. Cars in one box. Blocks in another box. Dolls in a third. The helpers at Yahweh's tent were split by kind of job. {{kjv:Numbers 4:49}}
THE KEY. How do you know which box has your toy? You use a key. The key is a rule, like a lot. Your toy's number goes in. A box number comes out. Same toy, same box, every time.
A HOT BOX. A bad key makes one box do all the work. That is a hot spot. Joseph's family once said this. {{kjv:Joshua 17:14}} They had one small spot for a big family. A good key spreads the toys and the kids reaching in.
ACROSS THE WALL. What if you need toys from three boxes? You have to go to all three. That is slow. Nehemiah's workers were spread out on a wall. {{kjv:Nehemiah 4:19}} They needed a horn to come together. {{kjv:Nehemiah 4:20}} So keep things that go together in the same box.
WHEN BOXES GROW. Boxes do not stay even. One fills up fast. Then you have to move toys. That happened in Israel too. {{kjv:Joshua 19:9}} Judah had too much, so Simeon got part of it.
LOOK AT EACH ONE. Do not just look at all the boxes at once. Look at each box. The Bible says know your flocks. {{kjv:Proverbs 27:23}} One sheep pen can be in trouble while the rest are fine.
OUR OWN APP. Our app does not split its big box. We have not seen that it needs to. But we have a long list of choices. Each new line used to go at the very end. Everyone wrote on the same last line. That was a hot spot! Now each new line gets a spot picked from its own number. Then we found the spots bunched up. Twenty-nine of two hundred landed side by side. We fixed the rule. Now at worst seven land side by side. One more thing. Add just one line to the list, and almost every spot changes. That is why moving toys is the hard part.
WHAT IS NEW. Another lesson taught how the parts of a computer are kept apart. One more taught what to do when one part breaks. This one teaches what to do when one box is too full.
YAHWEH DECIDES. A lot is a good tool. A key is too. But Yahweh decides. {{kjv:Proverbs 16:33}}
ONE BODY. Israel had many parts but was one people. The church is like that too. {{kjv:1 Corinthians 12:12}} Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} {{kjv:John 3:16}} His throne lasts forever. {{kjv:Hebrews 1:8}} He holds everything together. {{kjv:Colossians 1:17}}
FOUR THINGS TO DO. Try easy fixes first. Pick a key that spreads things out. Get ready to move things later. Look at each box, not just all of them. Then thank Yahweh, who decides.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter about how big computer systems are built. He typed one word on top: Lessons. This one was about databases. What happens when the database is the thing slowing the whole app down?
THE WORD FIRST. Moses was leading a nation in the desert, and he was worn out. He said: {{kjv:Numbers 11:14}} Yahweh did not answer by making Moses stronger. He gave him seventy elders to share it: {{kjv:Numbers 11:17}} One people, one spirit, many shoulders.
Then, in the promised land, Joshua did not hand everything to one tribe. He had the land mapped: {{kjv:Joshua 18:6}} The rule for the split was already known: {{kjv:Numbers 33:54}} Bigger families got more land. And every family lived where its lot fell. Know the lot, and you know where to look. Keep all three ideas in mind: too heavy for one, the load shared, and a rule for where each part lives.
FIRST, TRY THE EASY FIXES. The newsletter does not start with splitting. It starts by asking if you need to. Often a slow database is just being used badly. It lists six things to try first. Buy a bigger server. Fix slow queries and add indexes. Reuse open connections instead of making a new one every time. Add read copies, called replicas, that answer reads while one main database takes the writes. Cache popular answers so the database is not asked at all. And partition big tables into pieces inside the same database. {{kjv:Proverbs 24:27}} Get the field ready before you build the house. {{kjv:Luke 14:28}} Count the cost. Splitting is expensive. Queries get harder. Some changes touch many shards. Every request has to be sent to the right place. Testing and fixing bugs get harder too.
WHAT A SHARD IS. A replica is a copy. It holds the same data. A shard is a piece. Each shard holds different data, and only its own part. That way the storing, reading and writing are spread over many machines.
TWO KINDS. Horizontal sharding splits rows. Every shard has the same tables, but different records. Maybe users one through a million on one shard and the next million on another. Or users split by region. Vertical sharding splits tables. Profiles go in one database, orders in another, and analytics in a third. The Levites were split by job, not by count: {{kjv:Numbers 4:49}}
THE KEY. How does the app find the right shard? With a sharding key, often run through a hash. A hash is like casting a lot that always lands the same way for the same name. Put in the key, and out comes a shard number.
HOT SPOTS. A bad key sends most of the work to one shard. That shard is a hot spot. Joseph's tribe complained about exactly that: {{kjv:Joshua 17:14}} A good key spreads both the data and the traffic. Watch out for a key that only goes up, like a time. Split into ranges, every new row lands on the newest shard. And watch out for one super busy account. It can overload its shard even when the data looks even.
ACROSS THE WALL. Some questions need three shards. The app has to ask all three and put the answers together. That is slower and harder. Nehemiah's builders were spread out too: {{kjv:Nehemiah 4:19}} They used a trumpet to gather: {{kjv:Nehemiah 4:20}} The newsletter says to need the trumpet as little as you can. Keep a customer and that customer's orders on the same shard.
WHEN IT GETS UNEVEN. Shards do not stay balanced. One grows faster. Then data has to move while the app keeps running. {{kjv:Joshua 19:9}} Judah had more than it needed, so Simeon's land came out of it. With the simplest hashing, adding one shard moves almost every key. Consistent hashing puts shards and keys on a ring, so adding a shard moves only a slice.
CHECK EACH ONE. An average can hide a hot spot. Nine calm shards and one on fire still average out to fine. Watch each shard by itself. {{kjv:Proverbs 27:23}} Also automate the upkeep, put shards near users, test with real-looking traffic, and plan for growth.
A CASE YOU KNOW. Think of a big youth camp with one sign-up table. Everyone waits in one line. First the leaders try simple fixes. They print the forms ahead of time and add a second pen. When the camp doubles, they open three tables, split by the first letter of your last name. Then half the campers turn out to be cousins with the same last name. One table is buried, and the others are bored. So the leaders change the split and count each table on its own.
OUR OWN APP. Our app does not shard. We have not measured anything that says it should. Our setup files list three separate databases, each with its own job. But we did hit the key problem in a small way. Our list of decisions used to add each new row at the end. Every branch wrote to the same last line, and they all clashed. Now each new row goes to a spot picked by a hash of its own number, never in the last forty rows. Then the hash bunched up. At seven hundred forty-five rows, twenty-nine of two hundred numbers in a row landed next to each other. A better mix fixed it. Now the worst is seven. And here is the moving problem, measured. Add one row to that list, and nine hundred ninety-eight of a thousand spots change.
WHAT IS NEW. Week one hundred three teaches where the lines between parts go, and week one hundred four teaches what to do when a part fails. This week is about the data, when one database holds too much.
THE BRIGHT LINE. {{kjv:Proverbs 16:33}} We pick the keys. Yahweh decides the outcome, and Yahweh keeps us.
IT IS HIS HAND. Many tribes, one people. {{kjv:1 Corinthians 12:12}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne lasts forever, {{kjv:Hebrews 1:8}} the One who holds it all together. {{kjv:Colossians 1:17}}
FOUR THINGS. Try the easy fixes first. Pick a key that spreads data and traffic. Plan to move data later. Check each shard, not the average.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
WHO SENT THIS. Darrell forwarded a system design newsletter with one word above it: Lessons. The post was about database sharding. It is what you do when one database server can no longer carry the app.
THE WORD FIRST. In the desert Moses hit his limit and said so: {{kjv:Numbers 11:14}} Yahweh's fix was not a bigger Moses. It was more people carrying the same load, with the same spirit: {{kjv:Numbers 11:17}}
In the land, Joshua mapped it before he split it: {{kjv:Joshua 18:6}} The split followed a rule given earlier: {{kjv:Numbers 33:54}} Bigger groups got more. And each family lived where its lot fell, so the lot told you where to look. Too much for one; the load shared; a rule for where each part lives.
DO YOU NEED IT YET. The newsletter's first move is a question. Not could we shard, but is the cost worth it yet. Try six cheaper moves first. Scale up the server. Tune queries and indexes. Pool connections. Add read replicas, so reads go to copies and writes go to the primary. Cache hot data. Partition big tables inside the same database. {{kjv:Proverbs 24:27}} {{kjv:Luke 14:28}} Sharding costs a lot. Joins and queries get harder. Transactions may cross shards. Requests need routing. Rebalancing becomes a job. Testing and debugging get harder. You swap a scaling problem for a distributed-systems problem.
COPY OR PIECE. Replication puts the same data on more machines. Sharding puts different data on different machines. Each shard owns its slice. So storage, reads and writes spread out.
HORIZONTAL AND VERTICAL. Horizontal splits rows. Same schema everywhere, different records: user IDs by range, by region, or by account. Vertical splits tables. Profiles here, orders there, analytics somewhere else. Use it when one workload outgrows the rest. {{kjv:Numbers 4:49}} The Levites were split by service, not by count.
THE KEY. The sharding key, plus a routing table or a hash, tells the app which shard owns a row. A hash is a lot that lands the same way every time for the same input. The newsletter calls the key one of the most important calls in the whole design.
HOT SPOTS. A weak key makes a hot shard. {{kjv:Joshua 17:14}} One lot for a great people. A good key spreads data AND traffic. Two classic traps. A key that only grows, like a timestamp, split by range, dumps every new write on the newest shard. A key many requests share, like one celebrity account, overloads its shard even when the rows look balanced.
A CASE YOU ALREADY KNOW. Picture a school with one front office. Every student lines up there for everything. Lunch money, lost hoodies, schedule changes. The line wraps out the door. First the school tries easy fixes. A faster printer. A second clerk. A sign that answers the top ten questions. When that is not enough, it splits the work. Last names A to M go to one window, N to Z to the other. That is a key. But what if half the school has last names starting with S? One window drowns while the other is empty. That is a hot spot. Picking the split is the hard part.
CROSS-SHARD. If a query needs shards A, B and C, the app asks all three and merges. A transaction across shards needs the machines to coordinate. It is slower and more complex. {{kjv:Nehemiah 4:19}} {{kjv:Nehemiah 4:20}} Need the trumpet rarely. Keep related data, like a customer and their orders, together.
REBALANCING. Distributions drift. A shard grows, traffic moves, you add shards, and data moves while the app stays live. {{kjv:Joshua 19:9}} With hash-modulo placement, adding one shard reshuffles almost every key. Consistent hashing uses a ring, so adding a shard moves only a slice.
WHY NOT SHARD EARLY. It can sound smart to shard from day one, just in case. The newsletter pushes back. Every shard is another machine to run, back up, watch and fix. Every feature now needs to know where its data lives. A bug that touches two shards is much harder to trace. And picking the key before you know how people really use the app is a guess. A wrong guess is hard to undo later. So scale the simple way while you learn the real traffic. Then split along the lines the traffic shows you.
MONITOR EACH SHARD. Averages hide hot spots. Track storage, latency, traffic, CPU and errors per shard. {{kjv:Proverbs 27:23}} Then automate, place shards near users, load-test with realistic traffic, and design for growth.
OUR OWN HOUSE. We do not shard, and nothing we measured says we need to. Our setup files declare three separate databases, one per job. That is closer to a split by workload. But our decision list met the key problem. New rows used to append at the end. Every branch hit the same last line and collided. Now each row goes to a slot from a hash of its own number, never in the last forty. Then the hash clumped. At seven hundred forty-five rows, twenty-nine of two hundred consecutive numbers landed side by side. A stronger mix fixed it. Worst case from three hundred to three thousand rows is now seven. And the rebalancing cost, measured: add one row and nine hundred ninety-eight of a thousand slots change. Our list survives that, since a row is placed once and never looked up by slot. A real shard map cannot.
WHAT IS NEW. Week one hundred three covers where boundaries go. Week one hundred four covers what to do when a part fails. This week covers the data, when one database owns too much.
THE BRIGHT LINE. {{kjv:Proverbs 16:33}} We choose the key. Yahweh decides. Yahweh keeps us.
IT IS HIS HAND. {{kjv:1 Corinthians 12:12}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} given by the Father, {{kjv:John 3:16}} the Eternal Son on an endless throne, {{kjv:Hebrews 1:8}} the One by whom all things hold together. {{kjv:Colossians 1:17}}
FOUR THINGS. Simple fixes first. A key that spreads data and traffic. Plan to move data. Watch every shard.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
WHO SENT THIS. Darrell forwarded into this lane a post from a newsletter on the design of large computer systems, with a single word written above it: Lessons. Its subject was database sharding. That is the practice of dividing one database's work among many servers once a single server can no longer bear it.
THE WORD FIRST. Moses, governing a nation in the wilderness, confessed the limit of one man plainly: {{kjv:Numbers 11:14}} Yahweh did not answer by enlarging Moses. He answered by multiplying the bearers, giving the elders a share of the same spirit: {{kjv:Numbers 11:17}} The nation remained one; the burden was distributed.
When the land was entered, it was not entrusted entire to a single tribe. Joshua first had it surveyed and recorded: {{kjv:Joshua 18:6}} The principle of division had already been set down: {{kjv:Numbers 33:54}} The land was apportioned by lot, with the larger share to the larger family. Every inheritance was located where its lot fell. To know the lot was to know the place. A burden too great for one, its sharing among many, and a fixed rule for where each portion resides: these are the three movements of this lesson.
THE SIMPLER REMEDIES COME FIRST. The newsletter declines to begin with division. It asks first whether division is warranted. A slow database, it observes, is often misused rather than exhausted. Six measures are commended before sharding. The first is a more capable server. The second is better queries and indexes. The third is the pooling of connections, so that open connections are reused. The fourth is read replicas, copies that answer inquiries while the primary receives every change. The fifth is caching, so that frequent questions never reach the database. The sixth is partitioning, which divides a large table into segments within the same database. {{kjv:Proverbs 24:27}} The field is ordered before the house is raised. {{kjv:Luke 14:28}} The cost of sharding is considerable. Queries become more difficult, and transactions may span several servers. Each request must be routed correctly, and data must be rebalanced from time to time. Testing, diagnosis and new features all require knowing where the data resides. One exchanges a problem of capacity for a problem of distribution. That exchange is warranted only when the simpler measures are exhausted.
REPLICATION AND SHARDING DISTINGUISHED. Replication furnishes additional machines holding substantially the same data. Sharding assigns to different machines responsibility for different portions of it, so that storage, inquiry and change are distributed rather than concentrated.
THE TWO FORMS. Horizontal sharding divides by rows. Each shard keeps identical tables but holds a different set of records, perhaps by ranges of account number, by region, or by customer. Vertical sharding divides by tables or groups of tables. Profiles are placed in one database, orders in another, and analytical records in a third. This suits a system in which one activity grows far faster than the others. The Levites were ordered in this second manner, according to their service rather than their number: {{kjv:Numbers 4:49}}
THE KEY AND THE LOT. The application finds which shard holds a record by means of the sharding key. The key is usually combined with a routing table or a hash. A hash may be understood as a lot that falls the same way every time the same name is cast. The newsletter counts the choice of key among the weightiest decisions in the design. An ill-chosen key produces a hotspot, a single shard receiving far more than its share of the work. The children of Joseph voiced precisely that grievance: {{kjv:Joshua 17:14}} A sound key spreads both the quantity of data and the volume of requests. Two hazards deserve mention. A key that only increases, such as a timestamp, divided by range, sends every new record to the newest shard. And a key shared by a great many requests, such as one very busy account, overloads its shard however balanced the stored records appear.
ACROSS THE WALL. Sharding performs best when each request can be satisfied by a single shard. A query requiring three shards obliges the application to consult each and combine the results. A transaction altering several shards requires their coordination. Both add delay and complexity. Nehemiah confronted the same condition among his builders: {{kjv:Nehemiah 4:19}} His remedy was an agreed signal and a place of assembly: {{kjv:Nehemiah 4:20}} The newsletter counsels arranging matters so that the trumpet is seldom required. Related records, such as a customer and that customer's orders, are kept upon the same shard.
WHEN PORTIONS BECOME UNEQUAL. No division remains balanced for ever. Shards grow at different rates, and patterns of use shift. Additional shards become necessary. Data must then be relocated while the application continues in service. Israel met this within a generation: {{kjv:Joshua 19:9}} Under the simplest hashing, the shard is the remainder after dividing the hash by the number of shards. Adding a single shard then alters the assignment of nearly every key. Consistent hashing arranges shards and keys about a ring. A new shard then relieves only the portion next to it.
EACH FLOCK, NOT THE AVERAGE. A figure averaged across the whole conceals a hotspot. Nine idle shards and one overwhelmed shard will average to apparent health. The newsletter therefore advises observing each shard separately, for storage, latency, traffic, processor load and errors. A distributed database, it says, is no healthier than its most burdened shard. The proverb anticipated the counsel: {{kjv:Proverbs 27:23}} It adds that upkeep and rebalancing should be automated. Shards should sit near those who use them. Testing should use realistic data and traffic. And growth should be weighed before the design is fixed.
THE HOUSE, MEASURED. This house shards no database, and nothing measured indicates that it must. Its configuration declares three separate databases, each devoted to its own work. In the newsletter's terms that is nearer a division by workload than a sharding of data. The key problem was nonetheless met on a small scale. The register of decisions once added each new entry at its end. Every branch of work wrote to the same final line, and each collided with the others upon merging. Each new entry is now placed at a position derived from a hash of its own number, never among the final forty. The hash itself was then found to cluster: at seven hundred forty-five entries, twenty-nine of two hundred consecutive numbers fell beside a neighbor. A further mixing step corrected it, and the worst case between three hundred and three thousand entries is now seven. The difficulty of rebalancing was also measured there. Adding a single entry changes the position of nine hundred ninety-eight numbers in a thousand. The register tolerates this only because an entry is placed once and never sought by its position afterward. A true shard map has no such exemption.
WHAT IS NEW. Week one hundred three treats where the boundaries between parts are drawn, and week one hundred four the containment of a failing part. This week treats the data itself, when one database is asked to hold all of it.
THE BRIGHT LINE. {{kjv:Proverbs 16:33}} Keys are chosen and portions measured by human hands; the disposition belongs to Yahweh, and Yahweh keeps us.
IT IS HIS HAND. The tribes were many and the people one; so the Word describes the body of Christ: {{kjv:1 Corinthians 12:12}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son whom the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne endures for ever, {{kjv:Hebrews 1:8}} and the One by whom all things consist. {{kjv:Colossians 1:17}}
FOUR THINGS FOR THE HOUSE. Exhaust the simpler remedies and measure before dividing. Choose a key that distributes both data and traffic, and keep related records together. Plan from the beginning for data to move. Observe each shard, never the average alone.
${FACTS.senior}
${TALK.senior}`;
const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a system design newsletter with ONE WORD typed above it: Lessons. It taught what to do when one database can no longer carry the whole application.
THE WORD FIRST. Numbers 11:17 opens the hour - they shall bear the burden with thee, that thou bear it not thyself alone - with Joshua 18:6 beside it - the land described into seven parts, and the lots cast. {{kjv:Numbers 11:17}} {{kjv:Joshua 18:6}}
THE TEACHING. Try the simpler options first: a bigger server, better queries, connection pooling, read replicas, caching, partitioning. When one database still owns more than it can carry, shard it: different machines own different parts of the data, split by rows (horizontal) or by tables (vertical). The sharding key, often with a hash, says where each row lives; a poor key makes a hotspot. Keep related data on one shard to avoid cross-shard work, plan for rebalancing from the first day, and watch every shard, not the average.
THE BRIGHT LINE. The lot is cast, and the disposing is His. {{kjv:Proverbs 16:33}}
THE TIERS. REPORTED by one newsletter: the six simpler options, the costs, the best practices. ESTABLISHED: copies hold the same data and shards split it; cross-shard queries ask every shard; a growing key loads the newest range; modulo placement moves most keys when the count changes. MEASURED: our decision list places new rows by a hash of their number, clumped 29 of 200 before a fix and 7 at worst after it, and one added row moves 998 of 1,000 slots. NOT YET MEASURED: how much our main database carries. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 105, because a house that keeps its own data must know when one database is enough and how to divide it when it is not.
CLOSE. {{kjv:1 Corinthians 12:12}} Jesus, the Lamb of Yahweh and the Eternal Son, holds the many members as one body.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 105 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One load you carry alone that could be shared. One simpler fix you have not tried yet. One place where an average is hiding a hotspot. {{kjv:Numbers 11:17}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Numbers 11:17}} {{kjv:Joshua 18:6}} {{kjv:Numbers 33:54}} {{kjv:Joshua 17:14}} {{kjv:Nehemiah 4:19}} {{kjv:Joshua 19:9}} {{kjv:Proverbs 16:33}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own work.
First, read Numbers 11:10-17. Write down what Moses said he could not do, and what Yahweh gave him instead of more strength.
Second, read Joshua 18:1-10 and Numbers 33:54. Write down the three steps: the land surveyed, the description written, the lots cast. Then write the rule for who got more.
Third, read Joshua 17:14-18 and Joshua 19:9. Write down one portion that was too small and one that was too large, and what was done about each.
And one verification reading, because this course works this way. The six simpler options and the best practices are the newsletter's, reported. That copies hold the same data and shards split it, and that modulo placement moves most keys, are established. Our decision list's placement is measured from our code. How much our main database carries is not yet measured.`,
    plan: `PLAN. Decide four steps before the week starts, and decide who hears them.
One: the simple fix. Name one load in your week that a simpler change would lighten before anything is divided.
Two: the split. Name one load that truly needs sharing, and write who carries which part.
Three: the key. Write the rule that says which part goes to whom, so nobody has to ask twice.
Four: the watch. Decide how you will check each person's share on its own, not only the total.
Then name the person who will ask you about all four on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Try the simple fix first, and note whether it was enough.
Teach the verse at a meal: they shall bear the burden of the people with thee. Ask a child how they would split a big job fairly.
At the end of the week, answer three questions to the person who is asking. What did the simple fix change? Which share ran hot? What did you move to rebalance it?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lessons, over a system design newsletter, answered from the Word.`,
    `The hour opened with Numbers 11:17, the burden shared, before any word about databases.`,
    `Joshua 18:6 and Numbers 33:54: the land surveyed, divided by lot, and every inheritance where its lot fell, as the picture of a sharding key.`,
    `The six simpler options to try first, in the newsletter's order (Proverbs 24:27; Luke 14:28).`,
    `Replication and sharding told apart: copies of the same data against owners of different parts.`,
    `Horizontal sharding by rows and vertical sharding by tables, with the Levites divided by service (Numbers 4:49).`,
    `Choosing the key, and the hotspot a poor key makes (Joshua 17:14), with the growing-key and busy-account traps named.`,
    `Cross-shard queries and transactions, and keeping related data together (Nehemiah 4:19-20).`,
    `Rebalancing: why modulo placement moves almost everything and consistent hashing moves a slice (Joshua 19:9).`,
    `Watching each shard, not the average (Proverbs 27:23).`,
    `Our own decision list measured: a tail hotspot cured by hash placement, a hash that clumped and was fixed, and one added row moving nearly every slot.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, the One by whom all things consist (Colossians 1:17).`,
    `The reported, the established, the measured and the still open told apart in every reader place, with a dated re-review.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Numbers 33:54',
      title: 'The pantry that outgrew its shelf',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A church food pantry kept every family's record on one clipboard at one table. On Saturday mornings the line ran out the door, because every volunteer had to wait for that one clipboard.
The first fixes were simple, and they helped. A second table. A sign with the answers to the questions everyone asked. A printed copy of the hours so nobody had to ask the clipboard. For a year that was enough.
Then the pantry doubled. A retired postal worker on the board suggested splitting the clipboard in two: last names A to M at one table, N to Z at the other. The line moved. But three weeks later the N to Z table was swamped and the A to M table sat half idle; a large extended family, all sharing one surname, had started coming. She moved the line to A to R and S to Z, and the tables evened out.
She put one more rule in place: each table's helper counts their own families every Saturday and writes it on the board. The total had looked fine the whole time, she said. It was the tables, one at a time, that told the truth.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Joshua 17:14',
      title: 'The night everything went to one drawer',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A small company sold tickets for events. Its database had grown too large for one server, so its developer split the orders across four servers by date: each server took a quarter of the year.
It looked perfectly balanced on paper. Then the big season opened. Every new order had today's date, so every new order went to the same server, the one holding this quarter. Three servers sat nearly idle while the fourth slowed, then stalled, on the busiest night of the year.
The owner and the developer sat down together afterwards. The split had been even for the data already stored, and uneven for the work arriving. They changed the key to a hash of the order number, so new orders spread across all four servers, and they started watching each server's load on its own instead of the total. The developer said later that he had divided the drawers by how full they were, and forgotten to ask which drawer everyone would reach into next.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'In Numbers 11:17, what did Yahweh give Moses when the people were too heavy for him?',
        options: ['More strength to carry them alone', 'Others who would bear the burden with him', 'Permission to leave the people'],
        answer: 1,
        explain:
          'The answer was more shoulders, not a stronger Moses: they shall bear the burden of the people with thee, that thou bear it not thyself alone.',
      },
      {
        q: 'According to the newsletter, what should you do before sharding?',
        options: [
          'Nothing; shard as early as possible',
          'Rewrite the whole application',
          'Try simpler options such as a bigger server, better queries, pooling, replicas, caching and partitioning',
        ],
        answer: 2,
        explain: 'Sharding trades a scaling problem for a distributed-systems problem, so the simpler options come first.',
      },
      {
        q: 'What is the difference between replication and sharding?',
        options: [
          'Replication copies largely the same data to more machines; sharding gives different machines different parts of the data',
          'They are two names for the same thing',
          'Replication splits tables; sharding copies them',
        ],
        answer: 0,
        explain: 'A replica is a copy. A shard is a piece that owns only its part.',
      },
      {
        q: 'What does horizontal sharding split?',
        options: ['Tables', 'Rows, with the same schema on every shard', 'Columns only'],
        answer: 1,
        explain: 'Horizontal sharding splits rows. Vertical sharding splits tables or groups of tables.',
      },
      {
        q: 'In Numbers 33:54, where was each inheritance to be?',
        options: ['Wherever the family preferred', 'In the place where its lot fell', 'Next to the tabernacle'],
        answer: 1,
        explain: 'Every inheritance was where its lot fell, so knowing the lot meant knowing the place. A sharding key works the same way.',
      },
      {
        q: 'What is a hotspot?',
        options: ['A shard that receives far more of the work than the others', 'A backup copy', 'A fast cache'],
        answer: 0,
        explain: 'A poor key sends most of the traffic or data to one shard, like one lot for a great people (Joshua 17:14).',
      },
      {
        q: 'Why does a key that only grows, such as a timestamp split into ranges, cause trouble?',
        options: ['It uses too much storage', 'Every new write goes to the newest shard while the others sit idle', 'It cannot be sorted'],
        answer: 1,
        explain: 'The data can look balanced while the incoming work all lands on one shard.',
      },
      {
        q: 'What does the newsletter advise about cross-shard operations?',
        options: ['Use them for every request', 'Keep related data and common operations on the same shard so they are rare', 'They cost nothing'],
        answer: 1,
        explain: 'Asking several shards and coordinating them adds waiting and complexity, like builders separated on the wall (Nehemiah 4:19).',
      },
      {
        q: 'Why is consistent hashing used?',
        options: ['To make the hash longer', 'To encrypt data', 'To reduce how much data must move when the number of shards changes'],
        answer: 2,
        explain: 'With simple modulo placement, adding one shard moves almost every key. In our own decision list one added row changed 998 of 1,000 slots.',
      },
      {
        q: 'Why watch each shard rather than the system-wide average?',
        options: ['An average can hide one overloaded shard', 'Averages are always wrong', 'Shards cannot be measured together'],
        answer: 0,
        explain: 'Nine quiet shards and one overwhelmed shard can average out to fine. Be diligent to know the state of thy flocks (Proverbs 27:23).',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Numbers 11:14-17 and Joshua 18:6 aloud before you say one word about any computer. Then hand one person a full stack of papers to sort, and ask the room: what are the ways we could help them?
MINUTES 0 TO 12 - TOO HEAVY FOR ONE. Numbers 11:14 and 11:17: the burden shared. Joshua 18:6 and Numbers 33:54: the land surveyed, divided by lot, every inheritance where its lot fell.
MINUTES 12 TO 24 - SIMPLE FIRST, THEN WHAT SHARDING IS. The six simpler options (Proverbs 24:27; Luke 14:28). Replication against sharding. Horizontal and vertical (Numbers 4:49).
MINUTES 24 TO 38 - THE KEY. The key and the hash as a lot. Hotspots (Joshua 17:14), the growing key and the busy account. Cross-shard work (Nehemiah 4:19-20).
MINUTES 38 TO 50 - REBALANCING, WATCHING, AND OUR HOUSE. Joshua 19:9 for rebalancing; modulo against consistent hashing. Proverbs 27:23 for watching each shard. Then our decision list: the tail hotspot, the hash that clumped, the fix, and one added row moving nearly every slot.
MINUTES 50 TO 60 - HIS HAND. Proverbs 16:33 for the bright line. 1 Corinthians 12:12, John 1:29, John 3:16, Hebrews 1:8 and Colossians 1:17. Give the four household habits and the week's assignment.
WHAT NOT TO DO. Do not state the newsletter's order of options as tested; it is one post, reported. Do not say the house needs sharding or is near a limit; that is not measured. Do not re-teach where the lines between parts are drawn or how to contain a failure; weeks one hundred three and one hundred four carry those.`,
    talkingPoints: [
      `They shall bear the burden of the people with thee (Numbers 11:17).`,
      `Describe the land into seven parts, and cast lots (Joshua 18:6).`,
      `Every inheritance in the place where its lot falleth (Numbers 33:54).`,
      `A bigger server, better queries, pooling, replicas, caching, partitioning: first.`,
      `A replica is a copy; a shard is a piece.`,
      `Horizontal splits rows; vertical splits tables (Numbers 4:49).`,
      `The key decides; a poor key makes a hotspot (Joshua 17:14).`,
      `Keep related data together; cross-shard work is the trumpet on the wall (Nehemiah 4:19-20).`,
      `Plan to rebalance (Joshua 19:9); modulo moves nearly all, a ring moves a slice.`,
      `Watch each flock, not the average (Proverbs 27:23).`,
      `Our decision list: one added row moved 998 of 1,000 slots.`,
      `The lot and the key are tools; the outcome is Yahweh's (Proverbs 16:33). Many members, one body (1 Corinthians 12:12).`,
    ],
    discussionPrompts: [
      `What are you carrying alone that was meant to be shared?`,
      `Which simpler fix have you skipped on the way to a bigger one?`,
      `In your home or work, which share always runs hot?`,
      `What rule decides who carries which part, and does everyone know it?`,
      `Where is an average hiding a problem from you?`,
      `How does 1 Corinthians 12:12 change what it means to divide a load?`,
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
console.log(`sov105: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov105: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov105: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov105: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov105: refusing to splice a lesson that fails the four-band ladder');
}

// -----------------------------------------------------------------------------
// Splice
// -----------------------------------------------------------------------------
const OPEN = 'export const SOVEREIGN_AI_MODULES = [';
let src2 = readFileSync(CATALOG, 'utf8');
let end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
if (end2 < 0) throw new Error('sov105: could not find the end of SOVEREIGN_AI_MODULES');

if (src2.includes(ID)) {
  if (!process.argv.includes('--rebuild')) throw new Error(`sov105: ${ID} is already in the catalog; pass --rebuild to replace it`);
  const from = src2.indexOf(`  {\n    "id": "${ID}"`);
  if (from < 0) throw new Error('sov105: the id is in the file but not as a module literal; refusing to rebuild');
  const withComma = src2.indexOf('\n  },', from);
  const atArrayEnd = src2.indexOf('\n  }\n];', from);
  const ends = [
    withComma >= 0 && withComma < end2 ? { at: withComma, len: '\n  },'.length, back: 0 } : null,
    atArrayEnd >= 0 && atArrayEnd < end2 ? { at: atArrayEnd, len: '\n  }'.length, back: ','.length } : null,
  ]
    .filter(Boolean)
    .sort((a, b) => a.at - b.at);
  if (!ends.length) throw new Error('sov105: could not find the end of the existing block; refusing to rebuild');
  const { at: closeAt, len, back } = ends[0];
  const excised = src2.slice(from, closeAt + len);
  if (excised.split('"id":').length - 1 !== 1) {
    throw new Error(`sov105: the block to excise holds ${excised.split('"id":').length - 1} ids, expected 1; refusing to rebuild`);
  }
  src2 = src2.slice(0, from - back) + src2.slice(closeAt + len);
  end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
  if (end2 < 0) throw new Error('sov105: the array is not closed after excising; refusing to rebuild');
  if (src2.includes(ID)) throw new Error('sov105: the id survived the excision; refusing to rebuild');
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
if (after.length !== before.length + 1) throw new Error(`sov105: week count went ${before.length} -> ${after.length}, expected exactly one more`);
if (before.includes(WEEK)) throw new Error(`sov105: week ${WEEK} is already taken`);
if (after[after.length - 1] !== WEEK) throw new Error(`sov105: week ${WEEK} is not the top of the course after splicing`);
const occurrences = next.split(`"${ID}"`).length - 1;
if (occurrences !== 1) throw new Error(`sov105: the new id appears ${occurrences} times, expected exactly once`);

writeFileSync(CATALOG, next);

const refs = filled.anchor.ref
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);
for (const r of refs) verseText(r);
console.log(`sov105: spliced ${ID}`);
console.log(`sov105: modules ${before.length} -> ${after.length}; top week ${after[after.length - 1]}`);
console.log(`sov105: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
