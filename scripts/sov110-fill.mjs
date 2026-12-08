// =============================================================================
// sov110-fill - build Sovereign A.I. week 110 and splice it into the catalog
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:Matthew 7:9}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell forwarded a system design newsletter
// (ByteByteGo, How Instacart Uses LLMs to Make People Buy More, dated
// 2026-11-16) into the lesson lane with ONE WORD above it: Lesson. Gmail
// thread `1a1e53a1dd8a94e0`. Built 2026-12-07. The sponsor block and the
// links were removed before it reached this lane; the lesson needs neither.
//
// THE NUMBER. Weeks 104 to 108 are open as pull requests, and week 109 was
// reserved on origin by a sibling build (an IT Brew postmortem forward) one
// minute before this one asked. This build took reserve/sov110 with an empty
// lease, so the course holds 104 to 109 in flight (sovereign-ai-class.test.js).
//
// ONE TEACHING, ONE LESSON (DR-0610). lesson-already-built.mjs --thread found
// nothing; --subject matched only the source name. No week teaches how a
// search reads what a person means, how a large model teaches a small one, or
// whose errand a ranking runs. The neighbors are DECLARED in the lesson: week
// 22 teaches retrieval and the chunk that drops its condition; week 53 teaches
// prompt and semantic caching; week 31 teaches the errand an agent carries for
// its owner; week 59 teaches the clock a seller sets; week 76 teaches the small
// model in your own hand.
//
// WORD FIRST (DR-0127 / DR-0282). Matthew 7:9 and Isaiah 55:2 frame the hour
// before a word about software.
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). ESTABLISHED, stated plainly:
// people rarely search in a catalog's own words; clicks and purchases are noisy
// evidence of what a query meant; training a smaller model on a larger model's
// checked outputs is knowledge distillation; frequent questions can be answered
// ahead of time and kept. REPORTED, the company's own figures carried by the
// newsletter, taught as reported and not checked by us: rewrite coverage from
// about half of searches to over 95 percent; a fine-tuned 8-billion-parameter
// student; about 700 to about 300 milliseconds; a faster setting declined for
// quality; about 2 percent of searches needing the live model; 6 percent less
// scrolling and half the complaints on rare searches; the same tags also used
// for advertising. MEASURED in this repository on 2026-12-07: Learn's own
// search (app/src/lib/learn-discover-search.js) is pure, runs no model and
// reads nothing but the index and the typed words; 29 written concepts; 57
// hand-read life situations; a slip of spelling read as the word meant; a
// search that matches nothing returns nothing. STILL OPEN: whether rare
// everyday questions reach the best lesson (no relevance set measures it).
// re-review: 2027-01-18.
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

const WEEK = 110;
const ID = 'sov110-if-his-son-ask-bread';
const TITLE = 'If his son ask bread - how a search learns what a shopper means, a large model teaching a small one, and whose errand the search runs';

// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov110: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov110: reference does not resolve in the corpus -> "${r}"`);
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
  lesson: `WHERE WE STAND ON THE FACTS. ESTABLISHED, and stated plainly: people rarely search in a catalog's own words; clicks and purchases are noisy evidence of what a search meant; a smaller model trained on a larger model's checked answers is knowledge distillation; and answers to frequent questions can be worked out ahead of time and kept. REPORTED, the company's own figures carried by the newsletter, taught as reported and not checked by us: alternative searches reaching over 95 percent of searches, up from about half; a student model of about 8 billion parameters; a live answer brought from about 700 to about 300 milliseconds; a faster setting declined because it found slightly less; about 2 percent of searches needing the live model; 6 percent less scrolling and half the complaints on rare searches; and the same tags also feeding advertising. MEASURED in our own files: Learn's search runs no model, costs nothing per search, and reads only the lesson index and the words typed; it carries 29 written concepts and 57 hand-read life situations, reads a slip of spelling as the word meant, and returns nothing when nothing fits. STILL OPEN: whether rare everyday questions reach the best lesson, because no set of graded questions measures it yet. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. Some things are sure. People ask in their own words. A big helper can teach a small helper. The store told some numbers about its search. We did not check those numbers. So we say the store told them. We looked at the search in our own app. It does not use a robot brain. It only reads the lessons and your words. It fixes a small spelling slip. If nothing fits, it shows nothing. One thing is still open. We do not know yet if a rare question always finds the best lesson. We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Sure: people search in their own words, clicks are a messy clue, and a small model can learn from a big model's checked answers. Reported by the company and not checked by us: rewrites now reach over 95 percent of searches, the live answer got about twice as fast, only about 2 percent of searches need the live model, and rare searches got half the complaints. Measured in our own app: Learn's search uses no model and costs nothing per search, reads only the lessons and your words, has 29 written word-bridges and 57 hand-read life situations, fixes a spelling slip, and shows nothing when nothing fits. Still open: whether rare questions always reach the best lesson. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Established: queries rarely match catalog words; clicks are noisy labels; training a small model on a big model's checked outputs is distillation; frequent queries can be cached. Reported by the company, not checked by us: over 95 percent rewrite coverage, an 8-billion-parameter student, about 700 down to about 300 milliseconds, about 2 percent of queries hitting the live model, half the complaints on tail queries, and tags that also feed ads. Measured in our repo: Learn's search runs no model, costs nothing per query, reads only the index and the query, holds 29 written concepts and 57 hand-read situations, corrects a typo, and returns nothing when nothing fits. Still open: tail relevance, which no graded query set measures yet. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. That people seldom search in a catalog's own words, that clicks and purchases are imperfect evidence of what a search meant, that a smaller model trained on a larger model's checked answers is called distillation, and that frequent questions may be answered ahead of time and kept, are established. The company's figures, carried by the newsletter, are reported as its own and have not been checked by us: alternative searches reaching over 95 percent of searches, a student model of about 8 billion parameters, a live answer reduced from about 700 to about 300 milliseconds, about 2 percent of searches requiring the live model, half the complaints on rare searches, and tags that also serve advertising. What this lesson says of the house is traced to its own files: Learn's search runs no model, costs nothing per search, reads only the lesson index and the words typed, holds 29 written concepts and 57 hand-read life situations, reads a slip of spelling as the word intended, and returns nothing when nothing fits. Whether rare everyday questions reach the best lesson remains open, for no set of graded questions yet measures it. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - when you ask somebody for help, how can you tell they understood what you really meant - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, Matthew 7:9. Children, ask your mother, your father or a grandparent about a time a store or a salesman sold them something they never asked for, and what they learned; hear the whole of it before you reply, then retell their story back to them in your own words. Then ask a friend this: whose errand does the search on my phone run, mine or the seller's. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - when you ask for something, how do you know I heard you - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, Matthew 7:9. Children, ask your mom or your dad or your grandma or your grandpa about a time they asked for one thing and got another. What did they do? Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: who taught you something you now teach. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - when an app suggests something, how can you tell if it is helping you or selling to you - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, Isaiah 55:2. Children, ask your mom, your dad or a grandparent who taught them a skill they still use, and how that person checked their work; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: what did we buy that we never really needed. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - if you built a search for an online store, would you rank what the shopper asked for or what makes the most money, and why - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, Philippians 2:4. Children, ask your mom, your dad or a grandparent about a teacher whose way of working they picked up, and what they could not pick up; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: when a search offers a swap, does it tell us it is a swap. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - who in your life has listened long enough to understand what you actually needed - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Nehemiah 8:8. Children, ask your parents or your grandparents about a merchant they trusted for years, and what made that trust; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: whose errand do the tools we use every day really run. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson. The Word opens it, and no word about software stands above
// that frame.
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a system design newsletter into this lane with ONE WORD typed above it: Lesson. Its headline said a grocery delivery company, Instacart, used large language models to make people buy more. Its body described something more careful: how a search learns what a shopper means when the shopper's words are not the catalog's words. Its advertising and its links are left out; the teaching needs neither.`,
  `THE WORD FIRST, AT THE FATHER'S TABLE. Long before any of this, Jesus asked a crowd a question every parent can answer: {{kjv:Matthew 7:9}} And again: {{kjv:Matthew 7:10}} A father who hears his child ask for bread does not hand over a stone because a stone was nearer, or cheaper, or easier to find. He hears the request, he understands it, and he gives what was asked for, for the child's good.
Long before that, the prophet asked the opposite question of a people who were spending freely and starving: {{kjv:Isaiah 55:2}} Money spent, labor spent, and nothing that satisfies.
Those two verses carry this whole lesson. A search exists to hear a request and answer it with bread. The question underneath every search engine is whose good it serves: the one who asked, or the one who profits from what is bought.`,
  `WHAT A PERSON TYPES IS NOT WHAT THE CATALOG SAYS. People do not search in a store's own words. A shopper types bread, no gluten, or extra large zip bags. The catalog says gluten-free sandwich loaf and gallon storage bags. The first job of any search is to understand the request before it looks for anything. The newsletter calls that query understanding.
Scripture shows what that work is. When Ezra's helpers read the law to a crowd that had been in exile, reading the words aloud was not enough: {{kjv:Nehemiah 8:8}} They gave the sense. Understanding is a separate labor from hearing. And Jesus, standing before a blind man whose need was plain to everyone, still asked: {{kjv:Mark 10:51}} He did not assume. He let the man say what he wanted, and then He gave it.
The newsletter names three things a search can learn from the words typed. Which part of the catalog the request belongs to, from the whole aisle down to the exact shelf. Which other ways of saying it might find good matches. And which words are tags: the product, the brand, the size, the flavor.`,
  `WHY THE OLD WAY STRUGGLED. A search can learn from behavior: what people typed, what they clicked, what they bought. But behavior is a noisy teacher. A shopper who searches for bread and buys bananas has not taught the search that bread is a fruit. Paying people to label the right answers is clean but slow and costly. And most searches are rare: a very specific milk, typed once, by one person. Each one is small. Together they are a great share of what people need. The newsletter calls them the long tail.
Instacart also had separate tools for each job, each with its own data, training and upkeep, and they did not always agree about what the same search meant.`,
  `HOW A GENERAL MODEL BECAME USEFUL. A large language model already knows a great deal of ordinary language: that Italian parsley and flat parsley are the same thing, and that curly parsley can stand in. But it does not know one store's shelves. The company reports three ways it closed that gap.
First, it put the store's own evidence into the request: catalog records and past patterns, handed to the model before it answered.
Second, it checked the model's answers. A model can give an answer that sounds right and fits nothing in the store. So a separate check compares the meaning of the search with the meaning of the predicted shelf, and throws the pairing away when they are too far apart. The Bereans did the same with what they were taught: {{kjv:Acts 17:11}} An answer is received with readiness and then checked against the real record.
Third, it trained smaller models on its own good examples, so the guidance did not have to be repeated every time.`,
  `FINDING THE SHELF, AND NAMING A SUBSTITUTE AS A SUBSTITUTE. To place a search on the right shelf, the company reports a three-step pattern. Past purchases propose a few candidate shelves. The model reads the search and puts those candidates in order. The meaning check discards any pairing that does not fit. History proposes, the model interprets, the check guards.
Then come alternative searches, for when the exact words find too little. The company reports that a single general instruction did poorly, so it split the work in three. A synonym says the same thing differently. A broader search drops a detail, so 1 percent milk becomes milk. A substitute names a different product that might serve, so 1 percent milk becomes 2 percent milk. Each has its own instructions and its own checks, and the company reports coverage rising from about half of searches to over 95 percent.
That three-way split is more than tidy. A synonym keeps the request. A broader search loosens it. A substitute changes it. An honest search keeps those apart, so a shopper always knows when they are being offered something other than what they asked for. That is the line in Matthew 7:10. A swap offered openly is service. A swap passed off as the thing requested is a serpent handed over as a fish.`,
  `THE TEACHER AND THE STUDENT. The newsletter's most useful idea is how the company handles the tags. Frequent searches are worked out ahead of time and kept, so the answer is ready before anyone asks. The ant does this: {{kjv:Proverbs 6:8}} The work is done in the harvest so there is food in the winter.
But new phrasings never stop coming, so a slow, powerful process runs away from the live search. It gathers evidence, asks a large model for the tags, and checks them against the catalog. The newsletter gives one example. A brand name that sounds like machinery is, in the store's own evidence, a smoothie. Those checked answers are kept for the frequent searches, and they also become the lessons for a smaller model that answers live.
That is a teacher and a student, and the pattern is old: {{kjv:2 Timothy 2:2}} What is passed on is what was heard and found faithful. The student learns only from answers that were checked.
The company reports the student is an 8-billion-parameter model, trained by adding a small set of new values while the original stays fixed. It also reports that the student made fewer wrong tags than its teacher, but missed slightly more right ones. That is exactly what the Word says of a disciple: {{kjv:Luke 6:40}} A well-trained student becomes like the teacher. It does not become more.`,
  `FAST ENOUGH, AND NO FASTER THAN TRUE. A live search has to answer quickly. The company reports that the student first took about 700 milliseconds, and that folding the added values into the model and moving to faster chips brought it to about 300. A further shortcut, rounding the model's numbers more coarsely, would have saved another 10 percent, but the student found slightly less. The company kept the slower, better model. {{kjv:Proverbs 19:2}} Speed bought with understanding is a poor trade.
It also reports that about 2 percent of searches ever reach the live model. The rest are answered from what was prepared ahead.`,
  `WHOSE ERRAND DOES THE SEARCH RUN. Now the headline. It said the work makes people buy more. The measures the company reports are different: on rare searches, shoppers scrolled 6 percent less before finding what they wanted, and complaints about poor results fell by half. Those are measures of a shopper finding bread faster. That is service, and it is good.
But the newsletter also reports that the same tags feed advertising. The same understanding that finds a shopper's bread can find what a seller most wants sold. Nothing in the article says how the two are weighed, and this lesson draws no conclusion about it. The point is general, and it is ours: the machinery that understands a person can serve that person or work on that person. The Word names the second plainly: {{kjv:2 Peter 2:3}} And it names the first: {{kjv:Philippians 2:4}}
So the test of a search is not how clever it is. It is whose good it seeks when the asker's good and the seller's profit pull apart. A search that runs the asker's errand gives what was asked, says plainly when it offers a substitute, says honestly when nothing fits, and does not push what pays better as if it were what was asked.`,
  `OUR OWN HOUSE, MEASURED, NOT PAINTED. This app has a search of its own, in Learn, over more than a thousand lessons, and it was read against this lesson. It runs no model and makes no network call, so a search costs nothing. It reads only two things: the lesson index, worked out ahead of time from the lessons themselves, and the words the reader typed. It reads no clicks and no purchases, and there is nothing in it to sell.
It does the same three jobs the newsletter describes, by written decisions instead of a model. Twenty-nine written concepts bridge everyday words to the curriculum's words: a reader who types stressed also finds peace, rest and casting care. Those inferred words count for less than the words actually typed, so a literal match always outranks a guess. That is a synonym kept apart from a substitute. Discovery shelves are drawn by declared rules. And fifty-seven life situations, each read by hand, lead their own results, the way an answer prepared in the harvest is ready before anyone asks. A small slip of spelling is read as the word meant: stresed is read as stressed. And a search that matches nothing returns nothing. It does not hand over a stone to fill the space.
One edge is left open, and named. No set of graded questions yet measures whether rare everyday searches reach the best lesson. A search for a teenager who will not talk, for example, leads with lessons found only through a related word, not with a hand-read answer. Whether those are the right lessons has not been graded.`,
  `WHAT IS NEW HERE. One teaching, one lesson. Week twenty-two teaches retrieval and the chunk that drops its condition; week fifty-three teaches prompt and semantic caching; week thirty-one teaches the errand an agent carries for its owner; week fifty-nine teaches the clock a seller sets; week seventy-six teaches the small model in your own hand. This week asks what none of them does: how a search learns what a person means, how a large model teaches a small one, and whose errand the ranking runs.`,
  `THE BRIGHT LINE. A search that understands people well is a good tool. It is not the Bread. {{kjv:John 6:35}} Every search on earth ends in something that runs out. We build with Understanding, and we never mistake a search that satisfies a shopper for the One who satisfies the soul.`,
  `IT IS HIS HAND. The Father who hears His children ask gives good things. He is the One who sent His Son, the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands for ever, {{kjv:Hebrews 1:8}} the One by whom all things consist. {{kjv:Colossians 1:17}}`,
  `FOUR THINGS FOR THE HOUSE. One: understand the request before you answer it, and let the person say what they want. Two: check every machine answer against the real record before it is trusted or taught. Three: name a substitute as a substitute, and say honestly when nothing fits. Four: in every ranking, decide whose errand it runs, and run the asker's.`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
WHO SENT THIS. Darrell sent us a letter about computers. He wrote one word on top. The word was Lesson. The letter was about a store that sells food on the internet. When you type what you want, the store must figure out what you mean.
THE WORD FIRST. Jesus asked the people a question. {{kjv:Matthew 7:9}} Would a good dad give his boy a rock when he asks for bread? No! {{kjv:Matthew 7:10}} Would he give a snake when the boy asks for a fish? No! A good dad listens. He gives what his child needs.
A prophet asked a sad question too. {{kjv:Isaiah 55:2}} The people spent their money. But what they got did not fill them up.
So here is the big idea. A good helper hears what you ask. Then it gives you bread, not a rock.
YOUR WORDS AND THE STORE'S WORDS. You might type bread with no wheat in it. But the store calls it a gluten-free loaf. The words do not match. So the store has to work out what you mean. That is a hard job.
In the Bible, people read Yahweh's law to a big crowd. They did more than read it. {{kjv:Nehemiah 8:8}} They helped the people understand. Hearing is one thing. Understanding is more.
Once a blind man came to Jesus. Everyone could see what he needed. But Jesus still asked. {{kjv:Mark 10:51}} Jesus let the man say it. Then Jesus helped him.
THE RIGHT SHELF. A store has many shelves. Bread goes on the bread shelf. A good search finds the right shelf for your words. It also finds other words that mean the same thing. And it finds the little words, like the size or the flavor.
A BIG HELPER CHECKS ITS WORK. The store used a big computer helper. It knows lots of words. But it did not know the store's shelves. So the store gave it facts first. Then they checked every answer. If the answer did not fit the shelf, they threw it out. The people of Berea did that with what they heard. {{kjv:Acts 17:11}} They checked to see if it was true.
SAME, BIGGER OR A SWAP. Sometimes the store does not have just what you asked for. Then it can try three things. It can use other words that mean the same. It can look a little wider, like just milk. Or it can offer a swap, like a different milk. A good store tells you when it is a swap. It does not trick you. A swap you know about is kind. A swap that tricks you is like a snake for a fish.
GETTING READY EARLY. Lots of people ask for the same things. So the store works out those answers early. Then they are ready. The ant does that. {{kjv:Proverbs 6:8}} She gathers food in summer so she has it later.
A TEACHER AND A STUDENT. The big helper is slow. So it became a teacher. It made good, checked answers. Then a small, fast helper learned from them. The Bible says to pass on what is true. {{kjv:2 Timothy 2:2}} The small helper got almost as good as the big one. It made fewer mistakes. But it missed a few more things. {{kjv:Luke 6:40}} A student can grow to be like the teacher. But not more than the teacher.
NOT TOO FAST. The store could make the small helper even faster. But then it found a little less. So the store chose to be right instead of fast. {{kjv:Proverbs 19:2}} Rushing is not good.
WHO IS THE SEARCH FOR? The letter said the store wanted people to buy more. But the numbers they shared were about finding things faster. That helps the shopper. That is good. The same tools also help show ads. A search can help you. Or it can try to sell to you. The Bible warns about people who use nice words to get your money. {{kjv:2 Peter 2:3}} And it tells us to care about others too. {{kjv:Philippians 2:4}} A good search helps the person who asked.
A STORY. Mia wanted a red crayon. She asked her big brother. He saw the shiny new markers. He wanted to sell her those. But he gave her the red crayon. Then he said, we have markers too, if you want them. He told her plainly. That is how a good search acts.
A GAME TO PLAY. Try this at home. One person thinks of a snack. They say it in a funny way, like the crunchy yellow one. The other person has to guess what they mean. Then ask the first person, did I get it right? Take turns. You will see that hearing words is easy. Knowing what someone means takes care. You have to listen. Sometimes you have to ask. That is what a good search tries to do, all day long, for lots of people.
OUR OWN HOUSE. Our app has a search for lessons. We looked at it this week. It does not use a robot brain. It only reads the lessons and your words. It has twenty-nine lists of words that mean the same thing. It has fifty-seven life problems that a person read by hand. If you spell a word a little wrong, it knows what you meant. If nothing fits, it shows nothing. It does not show you junk to fill the page.
JESUS IS THE BREAD. A search can find food. But Jesus is the Bread of life. {{kjv:John 6:35}}
JESUS IS THE LAMB. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}} {{kjv:John 3:16}} His throne lasts forever. {{kjv:Hebrews 1:8}} He holds everything together. {{kjv:Colossians 1:17}}
FOUR THINGS TO DO. Listen to what people ask. Check your answers. Say it plainly when you offer a swap. And help the person who asked.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter about an online grocery store's search, with one word on top: Lesson. The headline said the store used AI to make people buy more. The article was really about something else: how a search figures out what you mean when your words are not the store's words.
THE WORD FIRST. Jesus asked a crowd: {{kjv:Matthew 7:9}} And: {{kjv:Matthew 7:10}} A good father hears the request and gives what was asked for, for his child's good. The prophet Isaiah asked the opposite question of people spending and still hungry: {{kjv:Isaiah 55:2}} Those two verses are the whole lesson. A search should hear the request and answer with bread. The real question is whose good it serves.
YOU DO NOT TALK LIKE A CATALOG. You type bread no gluten. The store's list says gluten-free sandwich loaf. So the first job of a search is to understand you before it looks for anything. Engineers call that query understanding.
The Bible shows that understanding is its own job. When Ezra's helpers read the law to the people, they did not just read: {{kjv:Nehemiah 8:8}} And Jesus, facing a blind man whose need was obvious, still asked: {{kjv:Mark 10:51}} He let the man say it.
A good search learns three things from your words. Which aisle and which shelf your request belongs on. Which other ways of saying it might find good matches. And which words are details, like the brand, the size or the flavor.
WHY CLICKS ARE A MESSY TEACHER. A search can learn from what people clicked and bought. But someone who searches bread and buys bananas did not mean bread is a fruit. And most searches are rare, typed once. Each one is small, but together they are a huge share of what people need.
A BIG MODEL THAT GETS CHECKED. A large language model already knows that flat parsley and Italian parsley are the same. But it does not know one store's shelves. So the store fed it the store's own facts first. Then it checked every answer, and threw out any that did not match the shelf. The people of Berea did the same: {{kjv:Acts 17:11}} Listen gladly, then check.
SAME, WIDER OR A SWAP. When your exact words find too little, the search can try other searches. The store split this into three jobs. Same meaning, other words. Wider, like milk instead of 1 percent milk. Or a swap, like 2 percent milk instead. The store reports that this now covers over 95 percent of searches, up from about half. Keeping a swap labeled as a swap is the honest part. A swap you are told about is help. A swap passed off as what you asked for is a snake handed over as a fish.
GETTING READY EARLY. Popular searches get worked out ahead of time and saved. {{kjv:Proverbs 6:8}} Like the ant, the work is done before it is needed.
THE TEACHER AND THE STUDENT. For new searches, a slow, powerful model works in the background. It gathers facts, makes tags and checks them. Those checked answers become lessons for a small, fast model that answers live. That is a teacher and a student: {{kjv:2 Timothy 2:2}} The student only learns from checked answers. The store reports that the student made fewer wrong tags but missed a few more right ones. {{kjv:Luke 6:40}} A good student becomes like the teacher, not more.
RIGHT BEFORE FAST. The store got the student from about 700 milliseconds down to about 300. One more trick would have made it 10 percent faster, but it found a bit less. They chose right over fast. {{kjv:Proverbs 19:2}} They also report that only about 2 percent of searches need the live model at all.
WHOSE ERRAND? The headline said buy more. The numbers they shared were about finding things faster: less scrolling and half the complaints on rare searches. That helps you. But the article also says the same tags feed ads. The same tool that understands you can serve you or sell to you. The Word warns: {{kjv:2 Peter 2:3}} And it points the other way: {{kjv:Philippians 2:4}} A good search gives what you asked for, tells you when it offers a swap, admits when nothing fits, and never pushes what pays more as if you asked for it.
YOUR PHONE. Think about the last time an app suggested something. Was it what you were looking for, or what someone wanted you to want? Sponsored results often look like real ones. Learn to spot the difference. Ask: did I search for this, or was it put in front of me? A search that runs your errand is a gift. A search that runs someone else's errand on you is a sales pitch with a search box on it.
A FRIEND WHO LISTENS. You already know what good query understanding feels like. It is the friend who hears you say you are fine and knows from how you said it that you are not. It is the coach who hears you ask for more drills and knows you really want more playing time. Good listeners do three things. They figure out what kind of thing you are asking for. They think of other ways you might have said it. And they notice the small details, like when and how much. That is the same job a search does. And good listeners do one more thing a search should do. When they cannot give you what you asked for, they tell you, and they say plainly what they can give instead. They do not pretend the second thing is the first. A friend who did that would not be a friend for long.
LEARNING FROM SOMEONE BETTER. You have probably learned a skill by watching someone who was better at it, like a cousin who plays guitar or a coach who shoots free throws. You copied what worked. You got good, maybe almost as good. But on the strange, rare moments, you still went back and asked them. That is how the teacher model and the student model work too.
OUR OWN HOUSE. We checked our own app's Learn search this week. It runs no AI model and costs nothing per search. It reads only the lesson list and your words, and has nothing to sell. It has twenty-nine written word-bridges, so typing stressed also finds peace and rest. Those guessed words count less than the words you typed. It has fifty-seven life situations that a person read by hand, and those lead their results. It reads a spelling slip like stresed as stressed. And if nothing fits, it shows nothing. Still open: nobody has graded whether rare questions always reach the best lesson.
THE BRIGHT LINE. A search can find food. It is not the Bread: {{kjv:John 6:35}}
IT IS HIS HAND. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne lasts forever, {{kjv:Hebrews 1:8}} the One who holds all things together. {{kjv:Colossians 1:17}}
FOUR THINGS. Understand the ask first. Check machine answers. Label a swap as a swap. Run the asker's errand.
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
WHO SENT THIS. Darrell forwarded a system design newsletter with one word above it: Lesson. The headline said Instacart used LLMs to make people buy more. The body was a case study in query understanding, distillation and caching.
THE WORD FIRST. Jesus asked: {{kjv:Matthew 7:9}} And: {{kjv:Matthew 7:10}} The father hears the ask and serves the child's good. Isaiah asked people who kept spending and stayed hungry: {{kjv:Isaiah 55:2}} Hold both. A search should return bread for a bread request. And every ranking has to answer one question: whose good does it serve?
THE MISMATCH. Users never type in catalog language. Someone types bread no gluten or x-large zip lock. Query understanding turns those words into intent before retrieval and ranking run. Everything downstream depends on it.
Understanding is a separate step from hearing. {{kjv:Nehemiah 8:8}} They gave the sense. And Jesus asked a blind man what he wanted, though everyone could see it: {{kjv:Mark 10:51}} Do not assume the ask.
Instacart's query understanding outputs three things. A category path, like Meat, then Beef, then Short Ribs. Alternative queries. And structured tags: product, brand, attributes.
WHY THE OLD SYSTEM STRUGGLED. Training labels came from clicks and purchases, and those are noisy. A bread search that ends in bananas does not mean bread is fruit. Human labels are clean but slow and costly. Rare, long-tail queries have almost no history. And three separate models gave three different readings of one query.
MAKING A GENERAL MODEL USEFUL. An LLM knows general language but not this catalog. The company reports three moves. Context first: put catalog records and history into the prompt. Then guardrails: check each output against the catalog. A query and its predicted category are compared as embeddings, and pairs below a similarity cutoff are dropped. {{kjv:Acts 17:11}} Receive the answer, then check it. Last, fine-tune smaller models on good examples.
CATEGORY, THEN REWRITES. History proposes candidate categories. The LLM re-ranks them. The guardrail filters. For rewrites, one generic prompt did poorly, so the work was split three ways. Synonym: same meaning. Broader: drop a constraint. Substitute: a different product, like 2 percent milk for 1 percent. Each gets its own prompt and checks. The reported result is over 95 percent coverage at over 90 percent precision, up from about 50 percent. The ethical point hides in the design. Synonyms keep the ask. Substitutes change it. Keep them labeled, so the user always knows when they are getting a swap. A fish request answered with a labeled swap is service. A swap disguised as the original is the serpent.
CACHE AND TEACHER. Head queries get tagged ahead of time and cached. {{kjv:Proverbs 6:8}} Prepare in the harvest. For everything else, an offline teacher pipeline gathers evidence, asks a big model for tags, and validates them. One example: a brand name that sounds like a machine turns out to be a smoothie. Validated outputs fill the cache and become training data for a student. {{kjv:2 Timothy 2:2}} Only faithful, checked outputs get passed on.
THE STUDENT. The reported student is Llama-3 8B, fine-tuned with LoRA. LoRA trains a small set of added weights while the base stays frozen. The student made fewer false tags but missed slightly more true ones. {{kjv:Luke 6:40}} Distillation can make a student like the teacher. It does not make it better than the teacher.
LATENCY. Serving started near 700 milliseconds. Merging the LoRA adapter into the base cut about 30 percent, and H100 GPUs brought it to about 300. FP8 quantization cut another 10 percent but lowered recall, so they shipped the unquantized model. {{kjv:Proverbs 19:2}} Do not buy speed with accuracy. Caching meant only about 2 percent of queries hit live inference.
WHOSE ERRAND. The headline says buy more. The reported metrics are 6 percent less scroll depth and 50 percent fewer complaints on tail queries. Those measure users finding what they wanted faster. But the same tags also feed ads. The same intent model can serve the user or target the user. {{kjv:2 Peter 2:3}} {{kjv:Philippians 2:4}} The design test is simple. Return what was asked. Label substitutes. Return an honest empty result. Never rank what pays more as if the user asked for it.
BUILD IT YOURSELF. Say you build search for a school library app. Write down synonyms by hand first. Weight literal matches above inferred ones. Return nothing when nothing fits, instead of padding with random books. Then write ten real student questions with the right answer for each, and test against them every time you change the ranking. That graded set is what tells you if a change helped. A promoted slot, if you ever add one, should be labeled.
WHY THE SPLIT WORKED. One prompt that just says rewrite this query does not say what a good rewrite is. Asked to rewrite 1 percent milk, a model may say one percent milk. The meaning is kept, but nothing new is found. Splitting the task gives each prompt one clear goal. It also gives each one a clear test. A synonym passes if the meaning holds. A broader query passes if it finds more of the same kind. A substitute passes if a shopper could really use it instead. Clear goals make clear checks. That is a design lesson you can reuse anywhere. When one big instruction gives fuzzy results, break it into smaller jobs, each with its own test.
THE COST MATH. Why cache at all? Search traffic is lopsided. A small set of head queries makes up a big share of all searches. Tag those once, offline, and every later search reads the saved answer for free. Only the rare and new queries need the model. The company reports that is about 2 percent. It also scales its GPUs down when traffic is quiet. So the expensive model runs only where it is truly needed.
OUR OWN HOUSE. We audited this app's Learn search. It runs no model and makes no network call, so a query costs nothing. It reads only a prebuilt index and the query. No clicks, no purchases, nothing for sale. It holds 29 written concepts that bridge everyday words to curriculum words, weighted below what you typed, so literal beats inferred. Categories come from declared rules. 57 hand-read life situations lead their results, like a cache a person prepared. It corrects stresed to stressed. A nonsense query returns zero results. The open gap: no graded query set checks the tail. A search for a teenager who will not talk leads with lessons matched only by a related word.
THE BRIGHT LINE. A search can find food. It is not the Bread: {{kjv:John 6:35}}
IT IS HIS HAND. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Son the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne stands forever, {{kjv:Hebrews 1:8}} the One in whom all things hold together. {{kjv:Colossians 1:17}}
FOUR THINGS. Understand the ask. Validate machine output against the real catalog. Label substitutes and return honest empties. Rank for the asker.
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
WHO SENT THIS. Darrell forwarded a newsletter on the design of large computer systems, with the single word Lesson written above it. Its headline announced that a grocery delivery company had used large language models to make people buy more. Its substance was more measured: an account of how a search comes to understand what a shopper means, when the shopper's words are not the words of the store's catalog.
THE WORD FIRST. Our Lord put a question to the multitude that any parent can answer: {{kjv:Matthew 7:9}} And again: {{kjv:Matthew 7:10}} A good father attends to the request, understands it, and gives what was asked, for the child's good and not for his own convenience. Centuries earlier, the prophet put the opposite question to a people who were spending freely and remained hungry: {{kjv:Isaiah 55:2}} These two passages frame the whole matter. A search exists to hear a request and answer it with bread, and beneath every search engine lies the question of whose good it is built to serve.
THE GAP BETWEEN THE ASKING AND THE CATALOG. People do not search in a merchant's vocabulary. A shopper may type bread with no gluten, while the catalog lists a gluten-free sandwich loaf. The first labor of any search, therefore, is to understand the request before it looks for anything at all. The newsletter calls this query understanding.
Scripture treats understanding as a labor distinct from hearing. When the law was read to the people returned from exile, the reading alone did not suffice: {{kjv:Nehemiah 8:8}} And when a blind man came to our Lord, though his need was plain to every onlooker, He nonetheless asked him: {{kjv:Mark 10:51}} He did not presume; He let the man state his own need, and then He met it.
The company's search draws three things from the words typed: the part of the catalog to which the request belongs, from the broad aisle to the precise shelf; other phrasings that might find suitable goods; and the particular details, such as brand, size and flavor.
WHY THE EARLIER METHOD FELL SHORT. A search may learn from what people typed, selected and purchased, but such behavior is an unreliable tutor. One who searches for bread and buys bananas has not taught the system that bread is a fruit. Hiring people to mark correct answers is accurate but slow and costly. Moreover, most searches are uncommon, each typed perhaps once, yet together they make up a great portion of what customers need. The company also maintained separate tools for each task, and they did not always agree about the meaning of a single search.
HOW A GENERAL MODEL WAS MADE USEFUL. A large language model brings a broad knowledge of ordinary language; it knows, for instance, that Italian parsley and flat parsley are the same herb. It does not know a particular store's shelves. The company reports three remedies. First, it supplied the store's own records and history alongside each request. Second, it examined every answer, comparing the meaning of the search with that of the proposed shelf and discarding any pairing that did not agree. The Bereans are commended for the same discipline: {{kjv:Acts 17:11}} Third, it trained smaller models upon its own sound examples.
THE SHELF, AND THE HONEST SUBSTITUTE. To place a search on the proper shelf, past purchases propose several candidates, the model orders them, and the meaning check removes what does not belong. When the exact words find too little, the search tries other searches, and here the company found that one general instruction served poorly. It divided the work into three: a synonym, which keeps the meaning; a broader search, which drops a detail; and a substitute, which proposes a different product, such as one kind of milk for another. Each received its own instructions and checks, and the company reports that such searches now reach over 95 percent of all searches, where formerly they reached about half. The division carries a moral weight. A synonym keeps the request; a substitute changes it. An honest search keeps them distinct, so that the shopper always knows when something other than the thing requested is being offered. A substitute openly named is a service; one passed off as the thing asked for is the serpent given in place of the fish.
PREPARING IN SEASON, AND THE TEACHER AND THE STUDENT. Frequent searches are worked out in advance and their answers kept ready. The ant is commended for this foresight: {{kjv:Proverbs 6:8}} For the endless stream of new phrasings, a slower and more capable process works apart from the live search. It gathers the store's evidence, asks a large model for the details of each search, and verifies them against the catalog. The newsletter's example is a brand whose name suggests machinery but which the store's evidence shows to be a smoothie. The verified answers are stored for frequent searches and also become the instruction for a smaller model that answers live. The pattern is an ancient one: {{kjv:2 Timothy 2:2}} Only what has been tested and found faithful is passed on. The company reports that its student, a model of about 8 billion parameters, made fewer wrong judgments than its teacher but overlooked slightly more right ones. That is precisely the Word's account of a disciple: {{kjv:Luke 6:40}}
SPEED, AND THE REFUSAL TO PURCHASE IT WITH ACCURACY. A live search must answer promptly. The company reports reducing the student's response from about 700 to about 300 milliseconds, through a change in how the model was served and through faster equipment. A further economy would have saved another 10 percent, but at a slight loss in what the student found, and the company declined it. {{kjv:Proverbs 19:2}} It reports also that only about 2 percent of searches ever require the live model.
WHOSE ERRAND THE SEARCH RUNS. The headline spoke of buying more. The measures the company reports are of a different kind: on uncommon searches, shoppers scrolled 6 percent less before finding what they sought, and complaints of poor results fell by half. These measure a shopper finding bread more readily, which is a genuine service. Yet the newsletter also reports that the same details serve the company's advertising. The understanding that finds a shopper's bread can equally find what a seller most wishes to sell. The article does not say how the two are weighed, and this lesson draws no conclusion about it. The principle is general: machinery that understands a person may serve that person or work upon him. Scripture names the latter: {{kjv:2 Peter 2:3}} And it commends the former: {{kjv:Philippians 2:4}} The test of a search is not its cleverness but whose good it seeks when the asker's good and the seller's profit diverge. A faithful search gives what was asked, names a substitute as such, confesses when nothing suits, and never presents what pays better as though it had been requested.
AN ILLUSTRATION FROM ORDINARY LIFE. A grocer of the old kind knew his customers. When a widow asked for a particular tea he did not stock, he said so, and mentioned one he thought she might like, telling her plainly that it was different. He did not press on her the dearer tin because it paid him better. She returned for thirty years, not because he sold her the most, but because he heard what she asked.
OUR OWN HOUSE. The house examined its own search, in Learn, which covers more than a thousand lessons. It runs no model and makes no network call, so a search costs nothing. It reads only the lesson index, prepared in advance from the lessons themselves, and the words the reader typed; it reads no clicks or purchases, and there is nothing in it to sell. It performs the same three tasks by written decision rather than by a model. Twenty-nine written concepts connect everyday words to the curriculum's own, so that one who types stressed also finds peace and rest; those inferred words count for less than the words actually typed. Discovery shelves follow declared rules. Fifty-seven life situations, each read by hand, lead their results. A small misspelling is read as the word intended, and a search that matches nothing returns nothing. What remains open is whether uncommon everyday questions reach the best lesson; a search concerning a teenager who will not talk, for example, is led by lessons found only through a related word, and no set of graded questions yet measures whether they are the right ones.
THE BRIGHT LINE. All of this is faithful work, and none of it is the Bread. {{kjv:John 6:35}}
IT IS HIS HAND. The Father who hears His children gives good things, and He gave His Son: Jesus, the Lamb of Yahweh, {{kjv:John 1:29}} the Son whom the Father gave, {{kjv:John 3:16}} the Eternal Son whose throne endures for ever, {{kjv:Hebrews 1:8}} and the One in whom all things consist. {{kjv:Colossians 1:17}}
FOUR THINGS FOR THE HOUSE. Understand the request before answering it, and let the person state it. Test every machine answer against the true record before it is trusted or taught. Name a substitute as a substitute, and say honestly when nothing fits. And in every ranking, settle whose errand it runs, and run the asker's.
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell forwarded a system design newsletter with ONE WORD typed above it: Lesson. It described how a grocery delivery company's search learns what a shopper means when the shopper's words are not the catalog's words.
THE WORD FIRST. Matthew 7:9 opens the hour - a father who hears his son ask for bread does not give him a stone - with Isaiah 55:2 beside it, the money spent for that which is not bread. {{kjv:Matthew 7:9}} {{kjv:Isaiah 55:2}}
THE TEACHING. Query understanding hears the request before anything is searched: the shelf, the other ways to say it, and the details. A general model is made useful by the store's own evidence and by checking every answer against the catalog. Alternative searches are kept in three kinds, so a substitute is always named as a substitute. A large teacher model's checked answers fill a cache and train a small student, which becomes like its teacher and not more. And every ranking must settle whose errand it runs.
THE BRIGHT LINE. No search is the Bread. {{kjv:John 6:35}}
THE TIERS. ESTABLISHED: queries rarely match catalog words; clicks are noisy evidence; distillation trains a student on a teacher's checked outputs. REPORTED by the company, not checked by us: over 95 percent rewrite coverage, about 700 to about 300 milliseconds, about 2 percent of searches on the live model, half the complaints on rare searches, and tags that also feed advertising. MEASURED: Learn's own search runs no model, reads only the index and the words typed, carries 29 concepts and 57 hand-read situations, and returns nothing when nothing fits. STILL OPEN: whether rare questions reach the best lesson. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 110, because a house that builds its own search decides whose errand it runs.
CLOSE. {{kjv:Philippians 2:4}} Jesus, the Lamb of Yahweh and the Eternal Son, is the Bread that satisfies.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 110 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own. Then open Learn's search and type a question in your own everyday words, and see whether it heard you.
In your Study, write three lines. One time a tool understood what you meant. One time a tool sold you something you never asked for. One way you will check whose errand a search is running. {{kjv:Matthew 7:9}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Matthew 7:9}} {{kjv:Isaiah 55:2}} {{kjv:Nehemiah 8:8}} {{kjv:Luke 6:40}} {{kjv:Acts 17:11}} {{kjv:Philippians 2:4}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own work.
First, read Matthew 7:7-11. Mark what the son asks for and what the father gives. Write one sentence on a tool, a store or a person that truly heard what you asked.
Second, read Nehemiah 8:1-8. Write down what the helpers did beyond reading the words aloud.
Third, read Luke 6:39-40 and 2 Timothy 2:1-2. Write down what a student can become, and what must be true of what is passed on.
And one verification reading, because this course works this way. That people rarely search in a catalog's words and that clicks are noisy evidence is established. The company's speed, coverage and complaint figures are reported by the company and not checked by us. Our own Learn search is measured from our files. Whether rare questions reach the best lesson is still open.`,
    plan: `PLAN. Decide four steps before the week starts, and decide who hears them.
One: the ask. Pick one place people ask you for things - at work, at church or at home - and write how you make sure you understood before you answer.
Two: the check. Name one answer you received from a machine this week, and how you would check it against the real record.
Three: the swap. Name one time you offered someone a substitute, and whether you said plainly that it was one.
Four: the errand. Pick one app you search in every week, and write down whose good its results seem to serve.
Then name the person who will ask you about all four on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Ask one person what they want before you answer, even when you think you know.
Teach the verse at a meal: if his son ask bread, will he give him a stone. Ask a child how they know when someone really heard them.
At the end of the week, answer three questions to the person who is asking. What did you understand better by asking? What machine answer did you check? Whose errand did your searches run?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `Darrell's one word, Lesson, over a system design newsletter, answered from the Word.`,
    `The hour opened at the Father's table, Matthew 7:9 and 7:10, before any word about software.`,
    `Isaiah 55:2: money spent for that which is not bread, the question under every search.`,
    `Query understanding taught as its own labor: they gave the sense (Nehemiah 8:8), and Jesus asked what the man wanted (Mark 10:51).`,
    `Why clicks and purchases are a noisy teacher, and why the rare searches matter together.`,
    `A general model made useful by the store's own evidence and checked against the catalog (Acts 17:11).`,
    `Alternative searches kept in three kinds, so a substitute is always named as a substitute.`,
    `Answers prepared in season, like the ant (Proverbs 6:8).`,
    `The teacher and the student: checked answers passed on (2 Timothy 2:2), and a student like its teacher, not more (Luke 6:40).`,
    `A faster setting declined because it found less (Proverbs 19:2).`,
    `Whose errand a search runs: the merchandise of 2 Peter 2:3 against the care of Philippians 2:4.`,
    `Our own Learn search measured: no model, no cost per search, nothing for sale, 29 concepts, 57 hand-read situations, an honest empty result.`,
    `Jesus confessed as the Bread of life, the Lamb of Yahweh and the Eternal Son (John 6:35).`,
    `The established, the reported, the measured and the still open told apart in every reader place, with a dated re-review.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Matthew 7:9',
      title: 'The grocer who said he did not have it',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A corner grocer kept one small shop for forty years. A widow came in every Thursday for one particular tea. One spring his supplier stopped carrying it.
The next Thursday he could have handed her the tin that sat in the same spot, the dearer one, and let her find out at home. Instead he told her plainly that her tea was gone. Then he took down a different tin and said, this is not yours, but I think you might like it, and if you do not, bring it back.
She liked it well enough. But what she told her friends was not about the tea. It was that he had told her the truth when he had something to gain by keeping quiet. Three of them started shopping there. The grocer said afterward that he had not sold her more that day. He had sold her nothing she did not ask for, and that turned out to be what kept the shop open.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Luke 6:40',
      title: 'The apprentice and the ledger',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. An old bookkeeper trained an apprentice the only way he knew. Every evening he worked the day's accounts slowly, checked each line twice, and set the finished pages aside. The apprentice learned by copying only the pages that had been checked.
In a year the apprentice was fast. He made fewer careless errors than the old man, who was tired by evening. But now and then he missed something the old man would have caught: a pattern in one customer's payments, an entry that was correct but strange.
The owner wanted to let the old man go and keep the fast one. The old man asked for one thing first. Let me keep checking the rare accounts, he said, the ones he has never seen. The apprentice is as good as what I taught him, and no better. The owner agreed. Two months later the old man caught a theft in an account the apprentice had passed three times.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'In Matthew 7:9, what will a father not give his son who asks for bread?',
        options: ['A fish', 'A stone', 'A cup of water'],
        answer: 1,
        explain:
          'A good father hears the request and gives what was asked, for the child’s good. A search exists for the same reason: to hear the request and answer it with bread.',
      },
      {
        q: 'What is query understanding?',
        options: [
          'Ranking products by price',
          'Working out what a person means from the words they typed, before searching',
          'Storing every search a person makes',
        ],
        answer: 1,
        explain:
          'People rarely type in a catalog’s words. Understanding the request is its own labor, as Nehemiah 8:8 shows: they gave the sense, and caused them to understand.',
      },
      {
        q: 'Why are clicks and purchases a noisy teacher for a search?',
        options: [
          'Because people never click',
          'Because what someone buys after a search does not always say what the search meant',
          'Because purchases are secret',
        ],
        answer: 1,
        explain: 'A shopper who searches for bread and buys bananas has not taught the search that bread is a fruit.',
      },
      {
        q: 'What did the company do after the model gave an answer about which shelf a search belongs on?',
        options: [
          'Trusted it without checking',
          'Checked its meaning against the search and threw it away if they did not fit',
          'Asked the shopper to approve it',
        ],
        answer: 1,
        explain:
          'A model can give a plausible answer that fits nothing in the store. Like the Bereans in Acts 17:11, the answer is received and then checked against the real record.',
      },
      {
        q: 'What are the three kinds of alternative search the company kept apart?',
        options: ['Fast, slow and cached', 'Synonym, broader and substitute', 'Brand, size and flavor'],
        answer: 1,
        explain:
          'A synonym keeps the request, a broader search loosens it, and a substitute changes it. Keeping them apart lets a search name a substitute as a substitute.',
      },
      {
        q: 'Why does Proverbs 6:8 fit answering frequent searches ahead of time?',
        options: ['The ant gathers in the harvest so there is food later', 'The ant works only at night', 'The ant never stores anything'],
        answer: 0,
        explain: 'Frequent searches are worked out ahead and kept, so the answer is ready before anyone asks.',
      },
      {
        q: 'In knowledge distillation, what does the small student model learn from?',
        options: ['Random examples from the internet', 'The large teacher model’s checked answers', 'Only the shopper’s clicks'],
        answer: 1,
        explain:
          'Only what was checked and found faithful is passed on, the pattern of 2 Timothy 2:2. The checked answers also fill the cache for frequent searches.',
      },
      {
        q: 'The company reports its student made fewer wrong tags but missed slightly more right ones. Which verse fits?',
        options: ['Luke 6:40', 'Isaiah 55:2', 'Mark 10:51'],
        answer: 0,
        explain: 'The disciple is not above his master: a well-trained student becomes like the teacher, not more than the teacher.',
      },
      {
        q: 'Why did the company keep a slightly slower model?',
        options: ['It was cheaper', 'The faster setting found slightly less, and they chose quality over speed', 'The faster setting was not available'],
        answer: 1,
        explain: 'He that hasteth with his feet sinneth (Proverbs 19:2): speed bought with accuracy is a poor trade.',
      },
      {
        q: 'What is the test of whose errand a search runs?',
        options: ['How many products it shows', 'Whose good it seeks when the asker’s good and the seller’s profit pull apart', 'How fast it answers'],
        answer: 1,
        explain:
          'A search that runs the asker’s errand gives what was asked, names a substitute as a substitute, says honestly when nothing fits, and looks on the things of others (Philippians 2:4).',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Matthew 7:9 and Isaiah 55:2 aloud before you say one word about any computer. Then ask the room: when did someone last hear exactly what you asked for?
MINUTES 0 TO 12 - THE FATHER'S TABLE AND THE MONEY SPENT. Matthew 7:9 and 7:10: bread for bread, a fish for a fish. Isaiah 55:2: spending for that which is not bread. Name the question under the whole hour: whose good does a search serve?
MINUTES 12 TO 24 - HEARING AND UNDERSTANDING. Nehemiah 8:8 and Mark 10:51. Query understanding: the shelf, the other ways to say it, the details. Why clicks are a noisy teacher, and the long tail.
MINUTES 24 TO 36 - CHECKING AND THE HONEST SUBSTITUTE. The store's evidence in the request; every answer checked against the catalog (Acts 17:11). Synonym, broader and substitute kept apart.
MINUTES 36 TO 48 - THE TEACHER AND THE STUDENT. Answers prepared in season (Proverbs 6:8). Checked answers passed on (2 Timothy 2:2); the student like its teacher, not more (Luke 6:40). Quality kept over speed (Proverbs 19:2).
MINUTES 48 TO 60 - WHOSE ERRAND, OUR HOUSE AND HIS HAND. 2 Peter 2:3 and Philippians 2:4. Our own Learn search, measured, and its open edge. John 6:35, John 1:29, John 3:16, Hebrews 1:8 and Colossians 1:17. Give the four household habits and the week's assignment.
WHAT NOT TO DO. Do not accuse the company of manipulating shoppers; the article reports measures of shoppers finding things faster and says only that the same tags also feed advertising, and this lesson draws no conclusion about how the two are weighed. Do not state the company's figures as measured by us; they are reported. Do not claim our Learn search always finds the best lesson; that is still open. Do not teach retrieval chunking, caching strategy, an agent's errand, a seller's clock or running your own model here; those are other weeks. Do not let the machinery stand over the Word; the Word frames the hour.`,
    talkingPoints: [
      `If his son ask bread, will he give him a stone (Matthew 7:9).`,
      `If he ask a fish, will he give him a serpent (Matthew 7:10).`,
      `Wherefore do ye spend money for that which is not bread (Isaiah 55:2).`,
      `They gave the sense, and caused them to understand (Nehemiah 8:8).`,
      `What wilt thou that I should do unto thee (Mark 10:51).`,
      `Searched daily, whether those things were so: the guardrail (Acts 17:11).`,
      `Synonym, broader, substitute: a swap named as a swap.`,
      `Gathereth her food in the harvest: answers prepared ahead (Proverbs 6:8).`,
      `Commit thou to faithful men: only checked answers are taught (2 Timothy 2:2).`,
      `The disciple is not above his master (Luke 6:40).`,
      `He that hasteth with his feet sinneth: quality over speed (Proverbs 19:2).`,
      `Feigned words and merchandise (2 Peter 2:3) against the things of others (Philippians 2:4); I am the bread of life (John 6:35).`,
    ],
    discussionPrompts: [
      `When has a person or a tool truly understood what you meant, and how could you tell?`,
      `Where have you been sold a substitute without being told it was one?`,
      `What answer from a machine have you trusted without checking it against the real record?`,
      `Who taught you something you now pass on, and what did you not pick up from them?`,
      `Whose errand do the searches on your phone run, and how would you know?`,
      `How does John 6:35 change what it means to find what you were looking for?`,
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
console.log(`sov110: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov110: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov110: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov110: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov110: refusing to splice a lesson that fails the four-band ladder');
}

// -----------------------------------------------------------------------------
// Splice
// -----------------------------------------------------------------------------
const OPEN = 'export const SOVEREIGN_AI_MODULES = [';
let src2 = readFileSync(CATALOG, 'utf8');
let end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
if (end2 < 0) throw new Error('sov110: could not find the end of SOVEREIGN_AI_MODULES');

if (src2.includes(ID)) {
  if (!process.argv.includes('--rebuild')) throw new Error(`sov110: ${ID} is already in the catalog; pass --rebuild to replace it`);
  const from = src2.indexOf(`  {\n    "id": "${ID}"`);
  if (from < 0) throw new Error('sov110: the id is in the file but not as a module literal; refusing to rebuild');
  const withComma = src2.indexOf('\n  },', from);
  const atArrayEnd = src2.indexOf('\n  }\n];', from);
  const ends = [
    withComma >= 0 && withComma < end2 ? { at: withComma, len: '\n  },'.length, back: 0 } : null,
    atArrayEnd >= 0 && atArrayEnd < end2 ? { at: atArrayEnd, len: '\n  }'.length, back: ','.length } : null,
  ]
    .filter(Boolean)
    .sort((a, b) => a.at - b.at);
  if (!ends.length) throw new Error('sov110: could not find the end of the existing block; refusing to rebuild');
  const { at: closeAt, len, back } = ends[0];
  const excised = src2.slice(from, closeAt + len);
  if (excised.split('"id":').length - 1 !== 1) {
    throw new Error(`sov110: the block to excise holds ${excised.split('"id":').length - 1} ids, expected 1; refusing to rebuild`);
  }
  src2 = src2.slice(0, from - back) + src2.slice(closeAt + len);
  end2 = src2.indexOf('\n];', src2.indexOf(OPEN));
  if (end2 < 0) throw new Error('sov110: the array is not closed after excising; refusing to rebuild');
  if (src2.includes(ID)) throw new Error('sov110: the id survived the excision; refusing to rebuild');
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
if (after.length !== before.length + 1) throw new Error(`sov110: week count went ${before.length} -> ${after.length}, expected exactly one more`);
if (before.includes(WEEK)) throw new Error(`sov110: week ${WEEK} is already taken`);
if (after[after.length - 1] !== WEEK) throw new Error(`sov110: week ${WEEK} is not the top of the course after splicing`);
const occurrences = next.split(`"${ID}"`).length - 1;
if (occurrences !== 1) throw new Error(`sov110: the new id appears ${occurrences} times, expected exactly once`);

writeFileSync(CATALOG, next);

const refs = filled.anchor.ref
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);
for (const r of refs) verseText(r);
console.log(`sov110: spliced ${ID}`);
console.log(`sov110: modules ${before.length} -> ${after.length}; top week ${after[after.length - 1]}`);
console.log(`sov110: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
