// =============================================================================
// sov119-fill - build Sovereign A.I. week 119 as its own file (DR-1830)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse on this page is FILLED FROM app/public/bible/kjv at build time,
// through scripts/lib/kjv.mjs. The prose holds only a token,
// {{kjv:Nehemiah 8:8}}, and this script replaces it with the corpus text
// followed by the reference. No verse on the page was typed from memory.
// anchor.ref is DERIVED from the tokens that occur in the reader places
// (DR-0734).
//
// WHERE THE WORD CAME FROM. Darrell sent a link through the app's Research
// page lesson door: a beginner's teaching video that builds one small
// coffee-ordering app and meets each programming idea at the moment the app
// needs it. App row 2e7ef925-2f1c-4029-9b2f-fcd11d4a215e; research item
// 73cd415e-8e5e-4e4e-a17f-26a36bae1330. The home builder stopped on the row at
// its retry ceiling; this session built it 2026-12-09. The speaker is not
// named in what reached us and is not named here.
//
// WHAT WE HAD OF THE VIDEO. Not the video. The NAS fetched the platform's
// AUTO-GENERATED captions (a machine's hearing, 3,480 words, no timestamps)
// and the row carried a summary. We did not hear the clip. Its content is
// taught as the video's report except where we measured it ourselves.
//
// THE NUMBER. Weeks 112 to 118 were reserved and in flight on the day this was
// built (reserve/sov112 .. reserve/sov118). This build claimed reserve/sov119
// with an empty lease. The week's own file records HELD = [112..118]; the hold
// discharges itself as each lower week lands (DR-1830).
//
// ONE TEACHING, ONE LESSON (DR-0610). Searched app/src/lib, docs/decisions and
// every claude/lesson-* branch on origin for this video, this row and the
// coffee-order teaching: nothing. No week of this course teaches the basic
// vocabulary of code (data types, variables and constants, functions, objects,
// arrays, compilers and interpreters, client and server). NEW HERE: all of it,
// as one built thing.
//
// WORD FIRST (DR-0127 / DR-0282). Nehemiah 8:8 and 1 Corinthians 14:9 frame
// the hour before a word about code: a reading made plain so the people
// understand, and words easy to be understood.
//
// TRUST BUT VERIFY (DR-0100 / DR-0076 section 8). MEASURED in this sandbox on
// 2026-12-09 (node 22, python 3): 0.1 + 0.2 printed 0.30000000000000004 in
// both; the text 2 joined to the number 2 gave 22 in JavaScript; reassigning a
// constant threw TypeError (Assignment to constant variable); Python showed
// the bytecode it runs for a two-line function; a Python name held a number
// and then text. MEASURED in this repository: app/src holds 1,071 .jsx files
// and no TypeScript; app/vite.config.js loads the React plugin, so the build
// turns JSX into plain JavaScript (a transpiler in our own house); server code
// lives in app/functions (the same-origin transport app/functions/n8n). The
// app's tests pin this. REPORTED by the video and not checked by us: that
// Chrome's engine compiles hot code just in time, that early JavaScript was
// only interpreted, and its TypeScript example. STILL OPEN: we have not
// audited every place our own app handles money to see whether each stores
// whole cents. re-review: 2027-01-20.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 119;
const ADDED = '2026-12-09';
const HELD = [112, 113, 114, 115, 116, 117, 118];
const ID = 'sov119-words-easy-to-be-understood';
const TITLE = 'Words easy to be understood - how code is built, one coffee order at a time, from the data to the server that decides';

// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov119: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov119: reference does not resolve in the corpus -> "${r}"`);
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
const REVIEW = 're-review: 2027-01-20';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. ESTABLISHED, and stated plainly: a processor runs only machine code; every language is turned into it by a tool; the kind of a value changes what the computer does with it; and anything sent to a person's browser can be read and changed by that person. MEASURED by us on 2026-12-09, in our own sandbox: 0.1 plus 0.2 came out as 0.30000000000000004 in both JavaScript and Python; the text two joined to the number two gave twenty-two; changing a constant stopped the program with an error; and Python showed us the bytecode it runs. MEASURED in our own app: more than a thousand screens written in JSX and none in TypeScript, a build step that transpiles them into plain JavaScript, and server code kept in its own folder. REPORTED by the video, which we did not hear (we read a machine's captions of it): how Chrome's engine compiles the busiest code just in time, and that early JavaScript was only interpreted. STILL OPEN: we have not yet checked every place our own app handles money to see whether each one stores whole cents. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. Some things are sure. A computer only reads ones and zeros. A helper tool turns our words into them. We tried some things ourselves. We added 0.1 and 0.2, and the computer said 0.30000000000000004. We joined the word two to the number two, and got twenty-two. We tried to change a locked box, and the computer said no. We looked at our own app. It is built from more than a thousand small files, and a tool turns them into code the phone can run. Some things a video told us, and we did not check them. We did not hear the video. We read words a machine wrote down from it. One thing is still open. We have not checked every place our app counts money. We will look again. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Sure: a computer runs only machine code, a tool turns our languages into it, and the kind of a value matters. We tested it ourselves on 2026-12-09: 0.1 plus 0.2 gave 0.30000000000000004, the text two plus the number two gave twenty-two, and changing a constant was refused with an error. In our own app we counted more than a thousand JSX files, no TypeScript, and a build step that turns them into plain JavaScript. Reported by the video, not checked by us: how Chrome's engine speeds up busy code, and what early JavaScript was like. We did not hear the video; we read machine captions of it. Still open: whether every place our app handles money stores whole cents. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. Sort every claim. Established: processors run machine code only; a tool translates every language into it; a value's type changes how it behaves; whatever reaches the browser can be read and changed. Measured by us on 2026-12-09: 0.1 + 0.2 printed 0.30000000000000004 in JavaScript and Python; the text two joined to the number two printed 22; reassigning a constant threw an error; Python showed its bytecode. Measured in our repo: over a thousand JSX files, zero TypeScript, a Vite build that transpiles JSX to JavaScript, and server code in its own folder. Reported by the video only: Chrome's just-in-time compiler and early JavaScript history. We read machine captions; we did not hear it. Still open: whether every money path in our app stores whole cents. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. That a processor runs machine code alone, that every language is translated into it by some tool, that the kind of a value governs what the computer does with it, and that whatever is sent to a person's browser may be read and altered there, are established. What we measured ourselves on 2026-12-09: the sum of 0.1 and 0.2 printed as 0.30000000000000004 in both JavaScript and Python; the text two joined to the number two printed as twenty-two; an attempt to change a constant was stopped with an error; and Python displayed the bytecode it runs. What we measured in our own application: more than a thousand screens written in JSX and none in TypeScript, a build step that transpiles them into plain JavaScript, and server code kept apart in its own folder. What the video reported, and we did not check: the way Chrome's engine compiles its busiest code just in time, and that early JavaScript was only interpreted. We did not hear the video; we read captions a machine made of it. Whether every place in our own application that handles money stores whole cents remains open, and no conclusion is drawn about it. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH =
  'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, {{kjv:Deuteronomy 6:7}} and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - if you had to explain a recipe to someone who does exactly what you say and nothing more, what would you have to spell out - and listen all the way to the end before you add a single word; have them retell their own answer in their own words, then teach them one verse back, Nehemiah 8:8. Children, ask your mother, your father or a grandparent about the first time they learned a new tool or a new language, and what made it finally click; hear the whole of it before you reply, then retell their story back to them in your own words. Then ask a friend this: what should a shop check for itself instead of taking our word for it. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - if a robot did only what you said, how would you tell it to make toast - and listen all the way to the end before you talk; have them say it back to you in their own words, then teach them one verse, 1 Corinthians 14:9. Children, ask your mom or your dad or your grandma or your grandpa how they learned to count money. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: what is one thing in your house that is a list, and what order is it in. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - what in our house is a constant that never changes, and what is a variable that does - and listen all the way to the end before you fix anything; have them retell the answer in their own words, then teach them one verse, Malachi 3:6. Children, ask your mom, your dad or a grandparent about a time a price or a bill came out wrong, and how they caught it; hear the whole of it before you answer, then retell their answer in your own words. Then ask a friend this: why should the shop check the price itself and not just trust the screen. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - pick an app you both use and guess which parts run on the phone and which run on the company's server - and listen all the way to the end instead of answering it for them; have them retell their own answer back to you in their own words, then teach them one verse, Proverbs 14:15. Children, ask your mom, your dad or a grandparent which job they learned by its words first, and which by doing it; hear the whole of it before you reply, then retell their answer in your own words. Then ask a friend this: which language do we want to learn, and how does it write a variable, a function, an object and a list. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, ask the young people in your house one open question today - what do they think a computer actually understands - and listen all the way to the end, without finishing a sentence for them; have them retell their own answer in their own words, then teach them one verse back, Deuteronomy 25:15. Children, ask your parents or your grandparents how a shop they remember kept its accounts honest before there were computers; hear the whole of it before you reply, then retell it back to them in your own words. Then ask a friend this: what secret do we keep that should never be handed to a stranger. Teach each other one verse. ${RHYTHM}`,
};

// -----------------------------------------------------------------------------
// The adult lesson. The Word opens it, and no word about code stands above
// that frame.
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent a link through the app's research door and asked for a lesson. It was a beginner's teaching video that builds one small coffee-ordering app and meets each new word at the moment the app needs it. What reached us was a machine's captions of the video and a short summary; we did not hear it ourselves.`,
  `THE WORD FIRST, AT THE WATER GATE. When the people gathered in Jerusalem after the exile, Ezra stood on a pulpit of wood and read the law from morning until midday. The reading was not left as sound in the air. Those beside him did a second work: {{kjv:Nehemiah 8:8}} They gave the sense. Words were turned into understanding for the people standing there.
Paul pressed the same point on a church that prized speaking in tongues no one could follow: {{kjv:1 Corinthians 14:9}} A word nobody understands is spoken into the air. And on the day of Pentecost Yahweh did the opposite of Babel. One message, many hearers, and each heard it plainly: {{kjv:Acts 2:8}}
Those three verses carry this whole hour. Words exist to be understood. Someone has to give the sense. And one message can go out in many tongues without changing what it means.`,
  `WHY LANGUAGES EXIST AT ALL. A computer's processor understands one thing: machine code, long patterns of ones and zeros. You could in theory write a coffee app that way, but one wrong digit among thousands would be almost impossible to find. So programming languages were not made for the machine. They were made for us. A line such as total equals price times quantity can be read by a person, and a separate tool turns it into machine code. The language is for the human; the machine code is for the computer; something has to give the sense in between, the way the Levites did at the Water Gate.
Every language has its own grammar, called syntax: which words it knows, where the brackets go, how a line ends. Python, Java and JavaScript each write things their own way. The ideas underneath are mostly the same. That is Pentecost in small: one meaning, many tongues.`,
  `THE DATA, AND A JUST WEIGHT. The app's first job is data. The drink is a latte. The price is four dollars and fifty cents. The quantity is two. Is it paid? Not yet. These are different kinds of value, called primitive data types. A string is text, like the word latte. An integer is a whole number, like the two. A float is a number with a decimal point, like the price. A boolean is only true or false; an order is paid or it is not.
The kind matters. Write the two as text and it stops being a number: we joined the text two to the number two in JavaScript and got twenty-two. Floats have their own trap. We added 0.1 and 0.2 and the answer came back 0.30000000000000004, a hair too much. That is fine for a temperature and not fine for money. So real payment systems often keep prices as whole cents: four fifty is stored as 450. The Word asked this of every merchant long before there were computers: {{kjv:Deuteronomy 25:15}} Choosing the right type for money is choosing a just weight.`,
  `BOXES WITH NAMES: VARIABLES AND CONSTANTS. The price is needed on the menu, in the total and on the receipt. Rather than typing it three times, we put it in a named box called a variable. Say price, and the value comes back. If the shop raises the price tomorrow, we put a new value in the same box; a variable can vary.
Some values must not change while the app runs, like the sales tax rate. For those, most languages give a constant: a box filled once and then locked. When we tried to change one, the program stopped with an error. Our constants are small pictures of a greater one. Only Yahweh is truly unchanging: {{kjv:Malachi 3:6}} Our locks hold only as long as our rules do; His word does not move.
Some languages make you name the kind of value a box may hold before you use it. These are called statically typed, like Java, C sharp and Go, and they catch a word put where a number belongs before a customer ever pays. Others, like Python and JavaScript, are dynamically typed: the same box can hold a number now and text a minute later. We watched a Python name do exactly that. Neither is simply better. Dynamic typing is quick to write; static typing catches mistakes earlier, which is one reason large teams often move toward it.`,
  `OPERATORS AND FUNCTIONS: A PATTERN WRITTEN ONCE. Operators do the work: plus, minus, the star for times, the slash for divide. Price times quantity is the subtotal. In most languages a single equals sign does not mean is equal to; it means put this value into this box. Checking whether two things are equal usually takes a double equals sign, and mixing the two up is one of the most common beginner mistakes. Brackets matter as they do in arithmetic: whatever is inside is worked out first.
Every customer needs a bill, so we do not copy the same lines fifty times. We write the steps once, give them a name, and run them whenever we need them. That is a function, like a recipe card. Moses was given the tabernacle the same way, one pattern to be followed exactly: {{kjv:Exodus 25:9}} A function called calculate total leaves two empty slots, price and quantity, called parameters. When we call it with 450 and 2, those values are the arguments. It hands back one answer, the return value, like a receipt. When the tax changes, we fix one place, not fifty.`,
  `OBJECTS AND ARRAYS: EVERY ORDER BEARS ITS OWN. A hundred orders a day would mean four hundred loose boxes. So we group what belongs to one order into an object. Its data are properties: drink, price, quantity, paid. Its actions are methods: pay, cancel. A property is a variable that lives inside an object; a method is a function that lives inside one. Each object keeps its own data. Two orders can look identical, and paying one still does not pay the other: {{kjv:Galatians 6:5}}
A customer may order a latte, a muffin and a bottle of water, or twelve things. For that we use an array, a list that keeps its items in order, first, second, third, so the program can go through them one at a time to add them up or print the receipt. Going through a list this way is called iterating: {{kjv:1 Corinthians 14:40}}
Then the whole order comes into view. The order is an object; inside it is an array of items, each one an object; beside them is a customer object with a card object inside. Objects inside objects is normal, because real things are built that way. A large program is small, simple pieces joined together, like a body with many members: {{kjv:1 Corinthians 12:12}}`,
  `WHO GIVES THE SENSE: COMPILERS, INTERPRETERS AND TRANSPILERS. The computer still cannot read any of this. Joseph's brothers stood before him in Egypt and never guessed he understood every word, because the conversation went through a go-between: {{kjv:Genesis 42:23}} Code needs one too, and there are two main kinds.
A compiler reads all the code ahead of time and turns it into a program file the machine runs directly. C, C plus plus, Go and Rust usually work this way. Compiled programs tend to run fast, and many mistakes are caught before anything runs, but a program compiled for one kind of chip and system will not run on another without its own build. An interpreter reads the code and runs it as it goes. Python is the common example; to be exact it first turns the code into a simpler form called bytecode and runs that, and we watched it show us that bytecode. Interpreted code runs on any machine that has the interpreter, and you can change a line and run it at once; it is usually slower, and a mistake on line fifty may hide until line fifty runs.
The video reports that modern engines mix the two with a just-in-time compiler, and that Chrome runs JavaScript this way; we did not test that. A transpiler is a third kind: it turns one readable language into another. Our own app is a plain example. It is written in JSX, a way of writing screens inside JavaScript, and its build step transpiles more than a thousand of those files into plain JavaScript that a browser can run. High-level languages sit close to how people think; low-level ones, like assembly, sit close to the hardware. Low-level does not mean worse; it means closer to the machine.`,
  `THE CLIENT SHOWS, THE SERVER DECIDES. Some of the coffee app runs on the customer's phone, called the client, and some runs on a machine the shop controls, called the server. HTML gives the page its structure and CSS its look; neither can add a number or make a decision. The logic on the page is JavaScript, running in the customer's browser. When the customer taps pay, the order goes to the server, which looks up the real prices, works out the total, charges the card and saves the order.
Here is why it matters where code runs. Anything sent to the client can be read and changed by the person holding it. If the shop trusted the price that came from the browser, someone could change it to one cent. The prophet named that exact sin: {{kjv:Amos 8:5}} So the server weighs it again for itself, every time: {{kjv:Proverbs 14:15}} The same goes for secrets. Database passwords, payment keys and private rules belong on the server, never in code sent to a stranger's screen: {{kjv:Proverbs 11:13}} Our own app keeps its server code in its own folder for this reason. The client shows; the server decides.`,
  `THE BRIGHT LINE. A program does exactly what it is told and understands none of it. The understanding is given to people, which is why the Levites gave the sense to the people and not to the scroll. And only One has ever spoken a world into being out of nothing: {{kjv:Hebrews 11:3}} Our code arranges what already exists; His Word framed it. Learning to build is good stewardship of the Resources He gives, Wisdom, Understanding and Knowledge: {{kjv:Proverbs 24:3}} It is never the hand that holds things together.`,
  `HOW TO LEARN THE NEXT LANGUAGE. Step back and look at the chain. A computer that knew only ones and zeros needed a language for people. Values needed types. Values used in many places needed variables and constants. A bill needed operators. Repeated steps became a function. Loose boxes became objects. Many items became an array. A compiler, an interpreter or a transpiler gave the sense to the machine. The part that handled money stayed on the server. Each idea solved the problem the one before it made. So when you meet a new language, do not start by asking how many rules there are to memorize. Ask how it writes a variable, a function, an object and a list. The ideas are the same; only the syntax changes.`,
  `THE CLOSE. Behind every rule of a just weight and every word made plain stands the One by whom everything holds together: {{kjv:Colossians 1:17}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} whose throne is for ever: {{kjv:Hebrews 1:8}} He made Himself understood to fishermen, and He still gives the sense to anyone who asks.`,
];

// -----------------------------------------------------------------------------
// The four bands, written by hand. Each opens with the title, teaches the whole
// chain, carries the tiers and the date, and sends the reader three ways.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
A friend sent us a video about how people build apps. It builds a pretend app for a coffee shop. We read the words from it, but we did not hear it.

THE WORD FIRST. Long ago, a man named Ezra read Yahweh's law out loud to all the people. Some helpers stood by him. They made it plain so all could get it: {{kjv:Nehemiah 8:8}} Paul said the same thing. If no one can get your words, you are just talking to the air: {{kjv:1 Corinthians 14:9}} And one day the Holy Spirit let every person hear the good news in the words of their own home: {{kjv:Acts 2:8}} So words are for knowing. Someone has to make them plain.

WHY WE NEED CODE WORDS. A computer only knows ones and zeros. Lots and lots of them. That is too hard for us to write. So people made code words that we can read. Then a helper tool turns our code words into ones and zeros. The words are for us. The ones and zeros are for the computer. Each code language has its own rules for how to write things. Those rules are called syntax. But the big ideas are the same in all of them.

KINDS OF DATA. Our coffee app needs to know things. The drink is a latte. That is a word, and a word is called a string. We want two cups. Two is a whole number. The price is four dollars and fifty cents. A number with a dot in it is called a float. Is it paid yet? Yes or no. That is called a boolean. The kind matters a lot! We put the word two next to the number two, and the computer gave us twenty-two, not four. We added 0.1 and 0.2, and the computer gave us a tiny bit too much. That is bad for money. So shops count money in whole cents. Four fifty is kept as 450 cents. Yahweh wants fair money and fair weights: {{kjv:Deuteronomy 25:15}}

BOXES WITH NAMES. We keep the price in a box with a name on it. The box is called a variable. We can put a new price in the box if it goes up. Some boxes get locked. A locked box is called a constant. We tried to change a locked box, and the computer said no! Yahweh is the One who never, ever changes: {{kjv:Malachi 3:6}} Some code languages want you to say what kind of thing goes in each box first. Some let a box hold any kind.

DOING THE MATH. Signs like plus and times do the work. Price times how many cups gives the cost. One equals sign means put this in the box. Two equals signs means are these the same?

A RECIPE CARD. We do not want to write the same math for every person. So we write the steps one time and give them a name. That is called a function. It is like a recipe card. Yahweh gave Moses one plan to follow just right: {{kjv:Exodus 25:9}} We give the function the price and how many. It gives back the cost, like a receipt.

ONE ORDER, ONE BAG. All the facts about one order go in one bag. The bag is called an object. Sam's order and Sarah's order can look the same. But if Sam pays, Sarah still has not paid. Each one carries its own: {{kjv:Galatians 6:5}} A person might buy a latte, a muffin and some water. We keep those in a list called an array. A list stays in order, first, second, third: {{kjv:1 Corinthians 14:40}} Bags can go inside bags. The order has a list of things, and each thing is a bag too. A body has many parts and is still one body: {{kjv:1 Corinthians 12:12}}

HELPERS WHO TURN WORDS INTO ONES AND ZEROS. Joseph's brothers did not know he could hear them. They talked through a helper who said their words in a new way: {{kjv:Genesis 42:23}} Code needs a helper like that too. One kind does all the work first, before the app runs. It is called a compiler. One kind works as the app goes, step by step. It is called an interpreter. One more kind turns one code language into another. It is called a transpiler. Our own app uses one!

THE PHONE SHOWS, THE SHOP DECIDES. Part of the app runs on your phone. That part is called the client. Part runs on the shop's big computer, called the server. If the shop trusted the price your phone sent, a sneaky person could change it to one cent. The Bible talks about cheats who did that with their scales: {{kjv:Amos 8:5}} So the shop checks the real price itself. A wise person does not believe every word: {{kjv:Proverbs 14:15}} And secret passwords stay at the shop, not on your phone. A faithful person keeps a secret: {{kjv:Proverbs 11:13}} The phone shows. The shop decides.

WHAT CODE CANNOT DO. A computer only does what it is told. It does not know anything. Only Yahweh made the whole world just by His word: {{kjv:Hebrews 11:3}} We build with what He made, by His gifts of Wisdom and Understanding: {{kjv:Proverbs 24:3}} Here is a tip for later. When you learn a new code language, ask four things. How do I make a box? How do I write a recipe card? How do I make a bag? How do I make a list? The rules change from one language to the next. The big ideas stay the same. And Jesus holds it all together: {{kjv:Colossians 1:17}} He is the Lamb of Yahweh: {{kjv:John 1:29}}

${FACTS.child}

${TALK.child}`;

const YOUTH = `${TITLE}.
Someone sent us a video about how code works. It builds one small app for a coffee shop. It shows each new word right when the app needs it. We did not hear the video. We read captions that a machine wrote from it. Then we tested some parts of it ourselves.

THE WORD FIRST. After the exile, the people met in Jerusalem. Ezra read the law out loud from morning until noon. Helpers stood with him. Their job was to explain it: {{kjv:Nehemiah 8:8}} Later, Paul wrote to a church about words no one could follow. He said they were wasted: {{kjv:1 Corinthians 14:9}} And at Pentecost, one message reached people from many lands. Each one heard it in the words of home: {{kjv:Acts 2:8}} So here is the frame for this week. Words are meant to be understood. Someone has to give the sense. And one meaning can travel in many languages.

WHY PROGRAMMING LANGUAGES EXIST. A computer chip only runs machine code. Machine code is ones and zeros, in long rows. You could write an app that way. But it would take thousands of digits. One wrong digit would be very hard to find. So people made languages that people can read. A line like total equals price times quantity makes sense to us. Then a tool turns that line into machine code. The language is for us. The machine code is for the chip. Each language has its own grammar. That grammar is called syntax. It says which words to use and where the brackets go. Python, Java and JavaScript look different. But the ideas under them are mostly the same. That is like Pentecost: one message, many languages.

TYPES OF DATA. The coffee app has to keep four facts. The drink name is a latte. Text like that is called a string. The number of cups is two. A whole number is called an integer. The price is four dollars and fifty cents. A number with a decimal point is called a float. Is the order paid? Only yes or no. That is called a boolean. These are the basic types. The type changes what the computer does. We tried adding the text two to the number two. We got twenty-two, not four. We added 0.1 and 0.2. We got a number a tiny bit over 0.3. Close is fine for the weather. Close is not fine for money. So payment systems often keep prices in whole cents. They store 450 instead of 4.50. Scripture asked for honest measures long ago: {{kjv:Deuteronomy 25:15}} Picking the right type for money is picking a fair weight.

VARIABLES AND CONSTANTS. The price shows up on the menu, in the total and on the receipt. We do not want to type it three times. So we put it in a named box. We call the box price and put 450 inside. That box is a variable. If the price goes up, we put a new value in the same box. Some values should never change while the app runs. The tax rate is one. For that we use a constant. A constant is a box you fill once and lock. We tried to change one. The program stopped us with an error. Yahweh is the only One who truly never changes: {{kjv:Malachi 3:6}} Our locks are small pictures of that.
Some languages, like Java, make you pick a box's type first. They are called static. They catch a word in a number's box early. Others, like Python, let one box hold a number and then a word. They are called dynamic. We saw a Python box do just that. Neither one is always better. Dynamic is quicker to write. Static catches mistakes sooner.

OPERATORS AND FUNCTIONS. Plus, minus, times and divide are called operators. Price times quantity gives the cost. One equals sign usually means store this value in the box. Two equals signs ask if two things match. Mixing them up is a very common mistake. Brackets work like in math class. What is inside them is done first.
Every customer needs a bill. We do not want the same math copied fifty times. So we write the steps once and give them a name. That is a function. It is like a recipe card. Moses built from one pattern he was shown: {{kjv:Exodus 25:9}} Our function has two empty slots, price and quantity. Those slots are called parameters. The real numbers we hand it, like 450 and 2, are called arguments. The answer it hands back is the return value. It is like the receipt. If the tax changes, we fix one place, not fifty.

OBJECTS AND ARRAYS. One order has a drink, a price, a quantity and a paid flag. A hundred orders would mean four hundred loose boxes. So we put each order's facts in one group. That group is an object. Its facts are called properties. Its actions, like pay or cancel, are called methods. Each object keeps its own facts. Two orders can look the same. Paying one still never pays the other: {{kjv:Galatians 6:5}}
Some customers order three things, or twelve. For that we use an array. An array is a list that keeps its order. The program can walk through it one item at a time. That walk is called iterating: {{kjv:1 Corinthians 14:40}} Now the whole order makes sense. The order is an object. It holds a list of items, and each item is an object too. The customer is an object with a card inside. Many small parts make one whole, like a body: {{kjv:1 Corinthians 12:12}}

TRANSLATORS. Joseph talked to his brothers through an interpreter. They never guessed he knew every word: {{kjv:Genesis 42:23}} Code needs a go-between too. A compiler turns the whole program into machine code before it runs. That makes it fast. It also catches many mistakes early. But each kind of chip needs its own build. An interpreter runs the code step by step as it reads it. It works on any machine that has the interpreter. But it is usually slower. A mistake may hide until that line runs. Python first turns code into bytecode. We saw that bytecode ourselves. A transpiler turns one readable language into another. Our own app is written in JSX. Its build step turns more than a thousand of those files into plain JavaScript.

CLIENT AND SERVER. Part of the app runs on your phone. That part is the client. Part runs on the shop's computer. That part is the server. Anyone can read and change what is sent to their own phone. Say the shop trusted the phone's price. Someone could change it to one cent. Amos warned about people who cheated with their scales: {{kjv:Amos 8:5}} So the server checks the real price itself, every time: {{kjv:Proverbs 14:15}} Passwords and payment keys stay on the server. They never go to the phone: {{kjv:Proverbs 11:13}} The client shows. The server decides.

THE BRIGHT LINE. A program only does what it is told. It understands nothing. Only Yahweh made the world from nothing, by His Word: {{kjv:Hebrews 11:3}} We build with what He made. We use the Wisdom, Understanding and Knowledge He gives: {{kjv:Proverbs 24:3}} Here is a tip for the next language you learn. Ask how it writes a variable, a function, an object and a list. The ideas stay the same. Only the syntax changes.

THE CLOSE. Jesus holds everything together: {{kjv:Colossians 1:17}} He is the Lamb of Yahweh: {{kjv:John 1:29}} He is the Eternal Son, given in love: {{kjv:John 3:16}} His throne lasts for ever: {{kjv:Hebrews 1:8}}

${FACTS.youth}

${TALK.youth}`;

const TEEN = `${TITLE}.
The source is a beginner's coding video, sent to us through the app. It builds a coffee-ordering app and introduces each term exactly when the app needs it. Honest note: we never heard the clip. We worked from auto-generated captions and a summary. Then we ran our own tests on the claims we could check.

THE WORD FIRST. Start in Nehemiah. Ezra reads the law aloud for hours. The Levites do the second job, which is interpretation: {{kjv:Nehemiah 8:8}} Paul says unclear speech is speech into the air: {{kjv:1 Corinthians 14:9}} At Pentecost, one gospel lands in every listener's mother tongue: {{kjv:Acts 2:8}} Three takeaways. Words exist to be understood. Someone has to translate. And one meaning can travel through many languages without changing.

WHY LANGUAGES. Processors run machine code. That is binary and nothing else. You could write an app in raw binary in theory. In practice it is miserable, and one flipped digit among thousands can hide forever. So languages exist for humans. You write something readable, like total equals price times quantity. A tool translates it for the chip. Every language has its own syntax: its keywords, its punctuation, how a line ends. Python, Java and JavaScript differ on the surface. The concepts underneath barely change. Learn the concepts once and every new language gets easier.

PRIMITIVE TYPES. Four basics. A string is text, like latte. An integer is a whole number, like 2. A float is a decimal, like 4.50. A boolean is true or false, like paid. Types are not just labels. They change behavior. In our test, the text two joined to the number two gave 22, not 4. Some languages throw an error there instead. And 0.1 + 0.2 gave 0.30000000000000004. Floats cannot store every decimal exactly. That is fine for weather data. It is wrong for money. Real payment systems usually store whole cents, so 4.50 becomes 450. Honest measure is an old command: {{kjv:Deuteronomy 25:15}} Choosing the type for money is a question of honesty, not just style.

VARIABLES AND CONSTANTS. The price appears on the menu, in the total and on the receipt. Typing it three times invites mistakes. So we store it once in a named container. A variable is that container, and its value can change when the shop raises prices. A constant is filled once and locked, like the tax rate. We tried to reassign one, and it threw an error. Only Yahweh is the true constant: {{kjv:Malachi 3:6}} Our constants are small copies of that idea.
Typing style matters too. Static languages, like Java, C# and Go, fix a variable's type up front. They flag a mismatch before the program runs. Dynamic languages, like Python and JavaScript, let the type ride with the value. One name can hold 2 and then the word two. We watched Python do it. Dynamic is faster to write. Static catches bugs earlier. That is one reason big teams often drift toward static types as their code grows.

OPERATORS AND FUNCTIONS. Operators do the math and the comparisons: plus, minus, star, slash, greater than, less than. Watch the classic bug. A single equals assigns a value. A double equals compares two values. Parentheses set the order, just like in algebra. Move them and the bill changes.
Functions stop copy-paste. Without them, the same math would sit in fifty places, and a tax change would mean fifty fixes. Write the steps once, name them, and call them anywhere. The tabernacle followed one pattern the same way: {{kjv:Exodus 25:9}} Parameters are the empty slots, like price and quantity. Arguments are the values you pass in, like 450 and 2. The return value is what comes back. The function stops when it returns. Not every function returns something; one that just prints a receipt does its job and ends.

OBJECTS AND ARRAYS. A hundred orders would mean four hundred loose variables. Which price goes with which drink? Objects fix that. An object bundles related data, called properties, with related actions, called methods. A property is a variable that lives inside an object. A method is a function that lives inside one. Every object keeps its own state. Paying Sam's order leaves Sarah's unpaid: {{kjv:Galatians 6:5}}
Arrays handle lists. An array holds ordered elements: first, second, third. Iterating means walking through them one by one to total a bill or print a receipt: {{kjv:1 Corinthians 14:40}} Real data nests. An order object holds an array of item objects. It also holds a customer object with a card object inside. That looks complicated, but it is just small pieces joined together. Many members, one body: {{kjv:1 Corinthians 12:12}} When you design an app, ask what things it needs to track. Those usually become your objects.

TRANSLATORS. Joseph's brothers spoke through an interpreter: {{kjv:Genesis 42:23}} Code has three kinds of translator. A compiler translates everything ahead of time. The result is fast, and many errors show up early. The catch: you need one build per chip and system. An interpreter translates while the code runs. It is portable and quick to edit. It is slower, and some bugs surface late, only when that line runs. Python compiles to bytecode first, and we printed that bytecode ourselves. A transpiler converts one readable language into another. Our app is the proof. It has over a thousand JSX files and zero TypeScript. A Vite build transpiles the JSX into plain JavaScript a browser can run. The video also claims Chrome uses a just-in-time compiler. We did not test that, so we report it as the video's claim.

CLIENT VERSUS SERVER. Client code runs on the user's device. Server code runs on machines the business controls. HTML gives a page its structure. CSS gives it style. Neither one can add or decide. JavaScript adds the logic. Now the security rule. Anything shipped to the client can be read and edited by the user. Trust a price sent by the browser, and someone pays one cent. Amos called out rigged scales: {{kjv:Amos 8:5}} So the server re-checks every price itself: {{kjv:Proverbs 14:15}} Secrets like database passwords and payment keys never ship to the client: {{kjv:Proverbs 11:13}} The client shows. The server decides.

THE BRIGHT LINE. Code obeys. It does not understand. Only Yahweh created from nothing, by His Word: {{kjv:Hebrews 11:3}} We arrange what He made, using His Wisdom, Understanding and Knowledge: {{kjv:Proverbs 24:3}} Look back at the chain. Binary needed a language. Values needed types. Repeated values needed variables. Repeated steps needed functions. Loose data needed objects. Many items needed arrays. Each idea solved the problem the last one created. Learning tip: in any new language, ask how it writes a variable, a function, an object and a list. The syntax changes. The ideas do not.

THE CLOSE. Everything holds together in Christ: {{kjv:Colossians 1:17}} Jesus is the Lamb of Yahweh: {{kjv:John 1:29}} He is the Eternal Son: {{kjv:John 3:16}} His reign has no end: {{kjv:Hebrews 1:8}}

${FACTS.teen}

${TALK.teen}`;

const SENIOR = `${TITLE}.
This week's material arrived as a link sent through the application. It is a teaching video for beginners. It explains the vocabulary of programming by building a single coffee-ordering application, and it introduces each term at the moment the application needs it. We should say at once that we did not hear the recording. We worked from captions a machine produced, and from a summary, and we tested several of its statements for ourselves.

THE WORD FIRST. When the exiles gathered before the Water Gate, Ezra read the law from early morning until midday. The Levites stood beside him and did a second, needful service: {{kjv:Nehemiah 8:8}} The apostle asked the same of a church that prized speech no one could follow: {{kjv:1 Corinthians 14:9}} And at Pentecost, Babel was turned around. One message was received by every hearer in his own tongue: {{kjv:Acts 2:8}} Language exists to be understood. Someone must supply the sense. And one meaning may pass through many tongues and remain the same.

WHY PROGRAMMING LANGUAGES EXIST. The processor at the heart of every computer executes machine code alone, long sequences of ones and zeros. An application could in principle be written in that form, but a single misplaced digit among many thousands would be extraordinarily difficult to discover. Programming languages were therefore devised for the benefit of people, not of machines; a separate tool renders their instructions into machine code. Each language possesses its own grammar, termed its syntax, and though Python, Java and JavaScript differ in appearance, the principles beneath them are very nearly identical.

THE KINDS OF DATA. The application must record several facts, and they are not of one kind. The name of the drink is text, called a string. The number of cups is a whole number, an integer. The price carries a decimal point and is called a float. Whether the order has been paid is either true or false, a boolean. The distinction has consequences. When we joined the text two to the number two, the result was twenty-two. When we added 0.1 to 0.2, the result exceeded 0.3 by a minute fraction, which is harmless in a thermometer and intolerable in a ledger. Payment systems accordingly record prices in whole cents, four dollars and fifty cents being kept as 450. The Law required an honest measure of every merchant: {{kjv:Deuteronomy 25:15}}

VARIABLES AND CONSTANTS. A variable is a named container whose contents may be replaced, as when a price is raised. A constant is filled once and thereafter cannot be altered; when we attempted to alter one, the program halted with an error. Our constants are modest images of the only true constancy: {{kjv:Malachi 3:6}} Languages differ in how strictly they govern these containers. Those called statically typed, among them Java, C sharp and Go, require the kind of each value to be declared in advance and detect many errors before the program runs. Those called dynamically typed, among them Python and JavaScript, permit one container to hold a number and later a word. Neither approach is simply superior; the first is safer and the second quicker to write.

OPERATORS AND FUNCTIONS. The operators perform the arithmetic and the comparisons. In most languages a single equals sign assigns a value, while a doubled sign asks whether two values agree, and the confusion of the two is among the commonest of errors. Rather than repeating the same calculation for every customer, the programmer writes it once under a name and calls upon it as often as required. This is a function, comparable to a recipe, or to the pattern shown to Moses on the mount: {{kjv:Exodus 25:9}} Its empty places are parameters, the values supplied on a given occasion are arguments, and the result it hands back is the return value.

OBJECTS AND ARRAYS. The details of a single order belong together, so they are gathered into an object. Its facts are called properties. Its actions, such as paying or cancelling, are called methods. Each object keeps its own information, so that settling one order never settles another: {{kjv:Galatians 6:5}} When a customer asks for several items, they are kept in an array. An array is an ordered list, and the program can move through it one item at a time: {{kjv:1 Corinthians 14:40}} The complete order turns out to be objects within objects: a list of items, a customer, a card. That is quite ordinary, for the world itself is made that way: {{kjv:1 Corinthians 12:12}}

THE TRANSLATORS. Joseph conversed with his brothers through an interpreter, and they never suspected that he understood them: {{kjv:Genesis 42:23}} A program likewise requires an intermediary, and there are three principal kinds. A compiler translates the whole program beforehand; the result runs quickly and many errors are caught early, but a separate version must be prepared for each kind of processor. An interpreter translates as the program runs; it is portable and convenient, though slower, and some errors appear only when the faulty line is reached. Python first reduces its code to bytecode, which we observed for ourselves. A transpiler converts one readable language into another, and our own application furnishes the example: more than a thousand files written in JSX are converted by its build step into plain JavaScript. The video further asserts that Chrome compiles its busiest code just in time; we did not test the assertion.

CLIENT AND SERVER. Part of any such application runs on the customer's own device, called the client, and part on machines the business controls, called the server. Whatever is sent to the client may be read and altered there. Were the shop to accept the price reported by the browser, a dishonest customer could reduce it to one cent, the very fraud the prophet condemned: {{kjv:Amos 8:5}} The server therefore weighs the matter afresh on every occasion: {{kjv:Proverbs 14:15}} Passwords, payment keys and private rules are kept on the server and never sent abroad: {{kjv:Proverbs 11:13}} The client displays; the server decides.

THE BRIGHT LINE. A program performs what it is instructed to perform and comprehends none of it. Only Yahweh has called a world into being from nothing by His Word: {{kjv:Hebrews 11:3}} Whatever we build, we build from what He has made, by the Wisdom, Understanding and Knowledge He supplies: {{kjv:Proverbs 24:3}} For the learner, the counsel is simple: in any new language, ask first how it writes a variable, a function, an object and a list.

THE CLOSE. In Christ all things hold together: {{kjv:Colossians 1:17}} Jesus is the Lamb of Yahweh: {{kjv:John 1:29}} He is the Eternal Son, given in love: {{kjv:John 3:16}} His throne endures for ever: {{kjv:Hebrews 1:8}}

${FACTS.senior}

${TALK.senior}`;

// -----------------------------------------------------------------------------
// The module
// -----------------------------------------------------------------------------
const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent a link through the app's research door asking for a lesson: a beginner's video that builds a coffee-ordering app and meets each programming word when the app needs it. We read machine captions of it; we did not hear it.
THE WORD FIRST. Nehemiah 8:8 opens the hour - the Levites gave the sense and caused the people to understand - with 1 Corinthians 14:9 beside it: words easy to be understood. {{kjv:Nehemiah 8:8}} {{kjv:1 Corinthians 14:9}}
THE TEACHING. Languages exist for people, and a tool gives the sense to the machine. Types matter, and money wants a just weight: {{kjv:Deuteronomy 25:15}} Variables vary and constants are locked. A function is a pattern written once. Objects keep their own; arrays keep order. Compilers, interpreters and transpilers translate. The client shows, and the server decides.
THE BRIGHT LINE. Code arranges what exists; only His Word framed the worlds. {{kjv:Hebrews 11:3}}
THE TIERS. ESTABLISHED: machine code, types, and that a browser can be changed by its holder. MEASURED by us: 0.1 plus 0.2 is not 0.3 in floating point, text two plus number two gives twenty-two, a constant refuses change, and our app transpiles more than a thousand JSX files. REPORTED by the video only: Chrome's just-in-time compiler. STILL OPEN: whether every money path in our app stores whole cents. ${REVIEW}.
PLACEMENT. Sovereign A.I., week 119, because a house that builds its own tools should know the words they are built from.
CLOSE. {{kjv:Colossians 1:17}} Jesus, the Lamb of Yahweh and the Eternal Son, holds every part together.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 119 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write the coffee order as the lesson built it: one string, one integer, one float and one boolean; one constant you would lock; one function and its two parameters; one array of items; and one thing the server must check for itself. {{kjv:Nehemiah 8:8}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Nehemiah 8:8}} {{kjv:1 Corinthians 14:9}} {{kjv:Acts 2:8}} {{kjv:Deuteronomy 25:15}} {{kjv:Malachi 3:6}} {{kjv:Genesis 42:23}} {{kjv:Proverbs 14:15}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own learning.
First, read Nehemiah 8:1-8. Mark who read, who gave the sense, and what the people received. Write one sentence on who gave the sense to you when you learned something hard.
Second, read Deuteronomy 25:13-16 and Amos 8:4-6. Write down what an honest measure has to do with how a shop stores a price.
Third, read 1 Corinthians 14:6-11. Write down why words no one understands are wasted, in the Word's own words.
And one reading on how this course weighs things. That machines run only machine code is established. The floating-point sum, the text-plus-number result and the locked constant were measured by us. The video's history of browsers is its report. Whether every money path in our own app stores whole cents is still open.`,
    plan: `PLAN. Decide four steps before the week starts, and decide who hears them.
One: the language. Pick one language to try, and find how it writes a variable, a function, an object and a list.
Two: the data. Write the coffee order on paper with its four types, and decide how you will store the price.
Three: the function. Write the steps of calculate total in plain words before any code.
Four: the line. Name one thing your app must check on the server and one secret it must never send to a phone.
Then name the person who will ask you about all four on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Type the four lines of the coffee order in a free online editor or a language you have, and run them.
Teach the verse at a meal: they gave the sense, and caused them to understand the reading. Ask a child what a computer actually understands.
At the end of the week, answer three questions to the person who is asking. What did you build? What surprised you about the types? What will you check on the server?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `A link Darrell sent through the app's research door, a beginner's coding video, answered from the Word.`,
    `The hour opened at the Water Gate, Nehemiah 8:8, before any word about code.`,
    `1 Corinthians 14:9 and Acts 2:8: words exist to be understood, and one meaning can go out in many tongues.`,
    `Why programming languages exist: machine code for the chip, readable code for people, a tool between.`,
    `The four primitive types, and Deuteronomy 25:15: money stored in whole cents as a just weight.`,
    `Variables and constants, and Malachi 3:6: the only true constant.`,
    `Static and dynamic typing weighed as a trade-off, not a contest.`,
    `Operators, the single and double equals, and functions as a pattern written once (Exodus 25:9).`,
    `Objects that keep their own (Galatians 6:5), arrays kept in order (1 Corinthians 14:40), and objects inside objects (1 Corinthians 12:12).`,
    `Compilers, interpreters and transpilers through Joseph's interpreter (Genesis 42:23), with our own app's transpile step measured.`,
    `The client shows and the server decides: Amos 8:5, Proverbs 14:15 and Proverbs 11:13 on prices and secrets.`,
    `The bright line: code arranges, only His Word framed the worlds (Hebrews 11:3).`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, by whom all things consist.`,
    `The established, the measured, the reported and the still open told apart in every reader place, with a dated re-review.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Nehemiah 8:8',
      title: 'Grandpa writes the toast program',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. On a rainy Saturday a girl of ten told her grandfather that computers were smart. He said they were not, and he could prove it. He handed her a slice of bread and a butter knife and said: you are the computer. Do exactly what I say and nothing else.
Make toast, he said. She stood still. You did not tell me where the toaster is, she said, grinning. He tried again. Walk to the counter. Pick up the bread. Put the bread in the toaster. She put the whole bag in. They both laughed until the dog barked.
By the fourth try he had written it on a card, step by step: open the bag, take out one slice, put that one slice in the left slot, push the lever down, wait, take it out, put it on the plate, spread the butter with the flat side of the knife. The toast came out perfect.
She looked at the card and said, so the computer is not smart. The person who writes the card has to be clear. He tapped the card and told her that was the whole secret, and that it was very old. Long ago, he said, people stood by the reader of the law and gave the sense, so everyone could understand. Programmers just give the sense to a machine that will never understand it at all.`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Amos 8:5',
      title: 'The price the screen said',
      body: `ILLUSTRATIVE, NOT A REAL EVENT. A small bakery hired a young developer to build its first online ordering page. He was quick and proud of it. To save time, the page worked out the total on the customer's phone and sent that number to the shop's server, and the server charged whatever number arrived.
For two months it worked. Then the owner noticed something odd in the books: dozens of large cake orders paid at a few cents each. Someone had opened the browser tools, found the price in the page's code, and changed it before pressing pay. The word had spread on a forum.
The owner did not shout. She sat with the developer at the end of the day and asked him to read the receipts aloud, one by one. Then she asked him to read a verse her grandmother had kept over the old cash register, about merchants who made the ephah small and the shekel great and falsified the balances by deceit.
He rebuilt the page that week. Now the phone only shows a total to be helpful. The server looks up every real price itself, adds the tax itself, and charges only its own number. The payment key that once sat in the page's code went back to the server where it belonged. He told her later that he had thought of honesty as something people did. He had not known it was also something you build.`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What did the Levites do in Nehemiah 8:8 while the law was read?',
        options: ['They copied the scroll', 'They gave the sense and caused the people to understand the reading', 'They sent the people home'],
        answer: 1,
        explain:
          'The reading was not left as sound. They gave the sense. That is the job a programming language and its translator do between people and the machine.',
      },
      {
        q: 'Why were programming languages made?',
        options: [
          'Because computers prefer them',
          'So people can read and write instructions that a tool then turns into machine code',
          'To make programs slower',
        ],
        answer: 1,
        explain:
          'The processor runs only machine code. Languages are for the human; a compiler, interpreter or transpiler gives the sense to the machine, as 1 Corinthians 14:9 asks for words easy to be understood.',
      },
      {
        q: 'Why do payment systems often store a price as 450 instead of 4.50?',
        options: [
          'Because floats cannot store every decimal exactly, and money needs a just weight',
          'Because integers look nicer',
          'Because 4.50 is too long',
        ],
        answer: 0,
        explain: 'We measured 0.1 plus 0.2 coming out as 0.30000000000000004. Whole cents are exact. Deuteronomy 25:15 asks for a perfect and just weight.',
      },
      {
        q: 'What happened when we joined the text two to the number two in JavaScript?',
        options: ['We got four', 'We got twenty-two', 'The computer turned off'],
        answer: 1,
        explain: 'Text joined to a number stays text, so the two characters sat side by side. The type of a value changes what the computer does with it.',
      },
      {
        q: 'What is the difference between a variable and a constant?',
        options: ['A variable can change; a constant is filled once and locked', 'There is no difference', 'A constant can hold only text'],
        answer: 0,
        explain: 'When we tried to change a constant, the program stopped with an error. Only Yahweh is the true constant: I change not (Malachi 3:6).',
      },
      {
        q: 'In a function called calculate total, what are price and quantity?',
        options: ['Return values', 'Parameters, the empty slots the function needs', 'Arrays'],
        answer: 1,
        explain:
          'Parameters are the slots; the real values passed in, like 450 and 2, are the arguments; the answer that comes back is the return value. One pattern, followed every time (Exodus 25:9).',
      },
      {
        q: 'Two orders look exactly the same. If one is paid, what happens to the other?',
        options: ['It is paid too', 'Nothing; each object keeps its own data', 'Both are cancelled'],
        answer: 1,
        explain: 'Each object bears its own, as Galatians 6:5 says every man shall bear his own burden. Paying one order never pays another.',
      },
      {
        q: 'What does an array keep that a set of separate names does not?',
        options: ['Order, so the program can go through every item one at a time', 'Secrets', 'Colors'],
        answer: 0,
        explain:
          'An array keeps first, second and third without a separate name for each, and the program iterates through it. Let all things be done decently and in order (1 Corinthians 14:40).',
      },
      {
        q: 'What does our own app use to turn its JSX files into plain JavaScript?',
        options: ['A transpiler in its build step', 'An assembly language', 'Nothing; browsers read JSX'],
        answer: 0,
        explain:
          'We counted more than a thousand JSX files and no TypeScript in our app, and its build step transpiles them into JavaScript a browser can run.',
      },
      {
        q: 'Why must the server check the price itself instead of trusting the browser?',
        options: [
          'Because servers are faster',
          'Because anything sent to the client can be read and changed, so the client shows and the server decides',
          'Because browsers cannot add',
        ],
        answer: 1,
        explain:
          'Trust the browser and someone pays one cent, the false balance of Amos 8:5. The prudent man looketh well to his going (Proverbs 14:15), and secrets stay on the server (Proverbs 11:13).',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Nehemiah 8:8 and 1 Corinthians 14:9 aloud before you say one word about code. Then ask the room: who here has ever been told something they could not understand?
MINUTES 0 TO 10 - THE WATER GATE AND PENTECOST. Nehemiah 8:8, 1 Corinthians 14:9 and Acts 2:8: words are for understanding, someone gives the sense, one meaning in many tongues.
MINUTES 10 TO 20 - WHY LANGUAGES, AND THE JUST WEIGHT. Machine code and syntax. The four types; the text-plus-number and floating-point results we measured; whole cents and Deuteronomy 25:15.
MINUTES 20 TO 30 - BOXES AND PATTERNS. Variables, constants and Malachi 3:6; static and dynamic typing; operators and the equals-sign mistake; functions and Exodus 25:9.
MINUTES 30 TO 40 - OBJECTS AND LISTS. Galatians 6:5, 1 Corinthians 14:40 and 1 Corinthians 12:12. Draw the coffee order on the board as objects inside objects.
MINUTES 40 TO 50 - TRANSLATORS AND THE SERVER. Genesis 42:23; compiler, interpreter, transpiler; our own app's transpile step. The client shows and the server decides: Amos 8:5, Proverbs 14:15, Proverbs 11:13.
MINUTES 50 TO 60 - THE BRIGHT LINE AND THE CLOSE. Hebrews 11:3 and Proverbs 24:3. Colossians 1:17, John 1:29, John 3:16 and Hebrews 1:8. Give the week's assignment.
WHAT NOT TO DO. Do not quote the video as if we heard it; we read machine captions. Do not teach its browser-engine history as measured; it is the video's report. Do not name the video's channel or send the room to it.`,
    talkingPoints: [
      `They gave the sense, and caused them to understand the reading (Nehemiah 8:8).`,
      `Words easy to be understood, or ye shall speak into the air (1 Corinthians 14:9).`,
      `Every man in our own tongue: one meaning, many syntaxes (Acts 2:8).`,
      `A perfect and just weight: money in whole cents (Deuteronomy 25:15).`,
      `I change not: the only true constant (Malachi 3:6).`,
      `After the pattern: a function written once (Exodus 25:9).`,
      `Every man shall bear his own burden: each object keeps its own (Galatians 6:5).`,
      `Decently and in order: the array (1 Corinthians 14:40).`,
      `He spake unto them by an interpreter (Genesis 42:23).`,
      `Falsifying the balances by deceit: never trust the browser's price (Amos 8:5).`,
      `The prudent man looketh well to his going: the server decides (Proverbs 14:15).`,
      `The worlds were framed by His Word (Hebrews 11:3).`,
    ],
    discussionPrompts: [
      `Who gave the sense to you when you learned something hard?`,
      `Where in your life does a just weight matter as much as it does in a shop's prices?`,
      `What in your house is a constant, and what is a variable?`,
      `What recipe or routine do you follow the same way every time, like a function?`,
      `What should a shop or a church check for itself instead of taking someone's word?`,
      `Which language would you like to learn, and how does it write a variable, a function, an object and a list?`,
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
console.log(`sov119: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov119: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov119: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
// --dry measures and reports, and writes nothing.
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : 'sov119: no four-band faults');
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error('sov119: refusing to write a lesson that fails the four-band ladder');
}

// -----------------------------------------------------------------------------
// Write the week as its own file (DR-1830); nothing shared is edited
// -----------------------------------------------------------------------------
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
    `sov${WEEK} - ${TITLE.split(' - ')[0]} (DR-1836). Built by scripts/sov119-fill.mjs;`,
    'every verse filled from app/public/bible/kjv. Edit the generator and run it with',
    '--rebuild, never this file by hand.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov119: wrote ${out.rel} (formatted: ${out.formatted})`);
console.log(`sov119: ${refs.length} references on the anchor, every one quoted in a reader place and resolving in the corpus`);
