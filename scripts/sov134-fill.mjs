// =============================================================================
// sov134-fill - build Sovereign A.I. week 134 as its own file (DR-2102)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. Darrell sent a video link through the app's
// Research lesson door; app lesson row 451270bd-4695-46ab-93d0-5c99217a48e6.
// A creator who introduces himself as Samin shows how he made a short vertical
// A.I. drama, from storyboard to finished film, and how such dramas earn money.
// The opening scene is fiction he made; no product or vendor is endorsed.
//
// PLACEMENT. Technology work, so Sovereign A.I. by the train's tech rule.
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). The material was run through
// infra/nas-lesson-parity/fixes/verse_retrieval.py before any verse was chosen.
// Of its candidates the lesson teaches Romans 14:19 (and weighed Ezekiel
// 33:31-32, on hearing as entertainment, and did not use it). The rest come from
// the Word's own usage: the test of every story (Philippians 4:8), skill as His
// gift (Exodus 35:35), the plan before the work (Habakkuk 2:2; Luke 14:28),
// parables and deception (Matthew 13:34; Proverbs 26:18-19), the hook and the
// cloak (1 Corinthians 6:12; 2 Peter 2:19; 1 Thessalonians 2:5), sloth and might
// (Proverbs 18:9; Ecclesiastes 9:10), the worker (Luke 10:7; Jeremiah 22:13),
// the maker tested (Ecclesiastes 7:29; Galatians 6:7), self-praise (Proverbs
// 27:2), and all to His glory (1 Corinthians 10:31).
//
// ONE TEACHING, ONE LESSON (DR-0610). Named, not re-taught: week 133 (the old
// paths and the order of the work). NEW HERE: an A.I. film and its business,
// weighed for truth, for the hook, and for the worker.
//
// TRUST BUT VERIFY (DR-0190 / DR-0100 / DR-0076 section 8). REPORTED, the
// creator's: views, market size, a country's ban, clip length, references,
// credits and prices, and the title he says he won. DOCUMENTED, from the video
// itself: the drama is fiction made with these tools on another video's plot.
// re-review: 2027-03-20.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 134;
const ADDED = '2026-12-20';
const HELD = [];
const ID = 'sov134-write-the-vision-and-make-it-plain';
const TITLE = 'Write the vision, and make it plain - a film made by a machine, the worker worthy of his hire, and the story told true';

// -----------------------------------------------------------------------------
// The corpus: one verse per token, read from the KJV files on disk
// -----------------------------------------------------------------------------
function verseText(ref) {
  const r = String(ref).trim();
  if (!/^(.+?)\s+(\d+):(\d+)$/.test(r)) throw new Error(`sov${WEEK}: reference is not Book C:V -> "${r}"`);
  const t = kjvText(r, KJV);
  if (!t) throw new Error(`sov${WEEK}: reference does not resolve in the corpus -> "${r}"`);
  return t;
}

const TOKEN = /\{\{kjv:([^}|]+?)(?:\|([^}]+))?\}\}/g;
const readerRefs = [];
const seenReader = new Set();

function fill(text, isReaderPlace = false) {
  return String(text).replace(TOKEN, (_, ref, part) => {
    const r = ref.trim();
    const t = verseText(r);
    let q = t;
    if (part) {
      if (!t.includes(part)) throw new Error(`sov${WEEK}: "${part}" is not in ${r}`);
      q = part;
    }
    if (isReaderPlace && !seenReader.has(r)) {
      seenReader.add(r);
      readerRefs.push(r);
    }
    return `"${q}" (${r})`;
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
// What is reported, what is documented, and the re-review date
// -----------------------------------------------------------------------------
const REVIEW = 're-review: 2027-03-20';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED, by the creator alone and taught as his: that the drama he copied drew 700 million views; that vertical microdramas became a 20 billion dollar market worldwide this year; that one country began banning them because viewers were addicted; that the video model makes clips up to 45 seconds, takes up to 70 references and costs about half what a rival does; the credit counts and dollar figures; and the title he says he won. He sells skills, a paid community and a course, and none of them is named or endorsed here. DOCUMENTED, from the video itself: the opening scene is fiction he made with these tools, built on the plot of another video, and its insults are scripted lines. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. A man made a short pretend movie with a computer. He said a lot of people watch movies like that, and he said they make a lot of money. Those are his own numbers. The movie itself is made up, and he says so. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. The creator reports big numbers: hundreds of millions of views, a market worth billions, and prices for each clip. Those are his claims, and we teach them as his. What's sure is that the story is fiction he made with A.I., based on another video's plot. He also sells classes and a paid group, and we don't recommend any of them. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. His numbers are his reports: 700 million views, a 20 billion dollar market, a country banning these shows over addiction, the clip lengths, the credit costs. We teach them as his. Sure: the drama is fiction he generated, on another video's plot, with scripted insults. He sells skills, a community and a course; none is endorsed here. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The figures in the video belong to the creator: the views, the size of the market, the report of a country banning such shows, the length and cost of each clip. We present them as his. What is plain from the video itself is that the drama is fiction made with these tools, built on the plot of another video. He sells further training and a paid community, and we endorse none of it. ${REVIEW}.`,
};

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with your children tonight and ask them one open question: how can you tell whether a video is real or made up? Listen all the way to the end, then teach them Philippians 4:8. Children, ask your mother or father what shows they could not stop watching when they were young, and what it cost them. Then ask a friend to watch one short drama with you this week and say together what was true in it, and pray for one another.`,
  child: `TALK ABOUT IT TOGETHER. Grown-ups, read Philippians 4:8 with the children at bedtime and ask them which of their shows are kind and true. Kids, ask your parents what their favorite story was when they were little. Tell a friend one true thing and one pretend thing about your day, see if your friend can tell which is which, and then pray with that friend.`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your kids one question tonight: which videos do you keep watching even when you want to stop? Listen first, then read 1 Corinthians 6:12 together. Kids, ask your parents how they decide what to watch. Talk with a friend about one show that leaves you better and one that leaves you worse, and pray for each other.`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your teenage children one honest question tonight: if you could make any film with A.I., what would it say, and would it be true? Listen to the end, then read Habakkuk 2:2 together. Teens, ask your parents what a real job in film or design looked like when they were young. Talk with a friend about one way to use these tools that serves people, and pray for each other.`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents, sit with your grandchildren and ask them to show you one of these short dramas, then tell them about a story you loved that was told well and told true. Ask your own family which shows feed them and which drain them, and listen to the end. Call a friend of many years who worked a craft with their hands, and pray together for the workers whose trades are changing.`,
};

// -----------------------------------------------------------------------------
// The adult lesson
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE WORD FIRST. Every story we make, by hand or by machine, passes one test: {{kjv:Philippians 4:8}} And every craft is a gift Yahweh gives: {{kjv:Exodus 35:35|Them hath he filled with wisdom of heart, to work all manner of work}}. A tool changes how the work is done. It does not change whose gift the work is, or the test the story must pass.`,
  `WHAT WAS SENT. A video was sent in from a creator who introduces himself as Samin, a former software engineer who runs a software business, a channel and an A.I. community. He shows how he made a short vertical drama with an A.I. assistant, a video model and a platform that bundles several models. It opens with the finished film: a woman dumped before Christmas asks a stranger to pose as her husband, her former partner mocks the stranger as a bum, and the stranger is revealed as a billionaire who owns the company. Week 133 is named, not re-taught: the old paths and the order of the work.`,
  `THE PLAN BEFORE THE FILM. His best counsel is old counsel. He says real directors draw every shot before they film, because filming is the expensive part, and that a storyboard of fourteen frames costs about a dollar while re-running a broken video costs a hundred times more. The Word told the prophet the same: {{kjv:Habakkuk 2:2}} And Jesus told every builder to do the sums first: {{kjv:Luke 14:28}} He also says to make the whole clip in low quality first, check the story and the acting, and only then make the final version once.`,
  `THE STORY, AND WHETHER IT IS TRUE. Fiction is not a lie when it is told as fiction. Jesus taught in stories: {{kjv:Matthew 13:34|All these things spake Jesus unto the multitude in parables}}. But a made-up scene passed off as real is another thing, and the Word names the man who does it: {{kjv:Proverbs 26:18|As a mad man who casteth firebrands, arrows, and death}}, {{kjv:Proverbs 26:19|So is the man that deceiveth his neighbour, and saith, Am not I in sport?}} The creator says openly that his drama is fiction, built on the plot of another viral video. That candor is near.`,
  `THE HOOK AND THE PAYWALL. He says these shows give the first part free and charge after the cliffhanger, that the market has grown enormous, and that one country began banning them because people were so addicted. He offers two ways to earn: write a product into the plot so the episode is an advertisement people watch instead of skip, or post free episodes and stop right before the reveal to send viewers to a paid group. The Word has a word for a business built on a craving: {{kjv:1 Corinthians 6:12|all things are lawful for me, but I will not be brought under the power of any}}. And for the promise that leads people into it: {{kjv:2 Peter 2:19}} An advertisement disguised as a story is a cloak, and Paul refused one: {{kjv:1 Thessalonians 2:5}}`,
  `THE LAZY DIRECTOR. He says the goal is to be lazy creative directors and to let the A.I. write the prompts for the other A.I., because it does it better than we could. Letting a tool do what it does well is good stewardship. Calling the work lazy is not: {{kjv:Proverbs 18:9}} The Word asks for the opposite posture: {{kjv:Ecclesiastes 9:10|Whatsoever thy hand findeth to do, do it with thy might}}.`,
  `THE WORKER AND THE CRAFT. He says these tools drop the cost of a film from a full production to a few dollars or cents. Some of that cost was wages: actors, camera crews, writers, editors. The Word does not forbid a better tool, but it does not forget the worker: {{kjv:Luke 10:7|the labourer is worthy of his hire}}. And it warns anyone who builds by taking another's work for nothing: {{kjv:Jeremiah 22:13}}`,
  `WHY HE ALLOWS IT. Why would Yahweh let tools arrive that can make a convincing film in an afternoon, feed an addiction and put craftsmen out of work? The Word is plain that the trouble is not in the making but in the maker: {{kjv:Ecclesiastes 7:29}} What a person sows with a tool, he reaps: {{kjv:Galatians 6:7}} He allows the tools because He gave people the gift of making, and He lets that gift be tested, so that those who use it for truth are seen beside those who use it for gain.`,
  `WEIGHED BY THE WORD. The creator is partly near: near in planning before spending, by Luke 14:28 and Habakkuk 2:2; near in saying openly that his film is fiction on another's plot; far in calling the craft lazy, by Proverbs 18:9; far in teaching money made from a cliffhanger built to hook, by 1 Corinthians 6:12; and far in praising himself with a title, for {{kjv:Proverbs 27:2|Let another man praise thee, and not thine own mouth}}. The brands that pay to be written into a story are partly far: honest sponsorship is fair, a hidden one is a cloak. The tools themselves are tools; the Word weighs the hand that holds them.`,
  `A BETTER USE. The same tools can tell a true story well, help a small church record its history, or let a grandmother's testimony reach her grandchildren. The Word's aim for anything we make: {{kjv:Romans 14:19}} And the reason behind all of it: {{kjv:1 Corinthians 10:31}}`,
  `THE CLOSE. However a story is made, the truest story is His. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}}`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
A PRETEND MOVIE. A man named Samin made a short movie with a computer. He did not use real actors. He did not use a real camera. He typed words, and the computer made the pictures and the voices.
THE STORY. In his movie, a lady is sad. She asks a stranger to pretend to be her husband. At the end, the stranger turns out to be very rich. It is a made-up story. Samin says so.
FIRST, THE BIBLE. The Bible tells us what kind of things to think about. It says {{kjv:Philippians 4:8|whatsoever things are true, whatsoever things are honest, whatsoever things are just, whatsoever things are pure, whatsoever things are lovely}} That is a good test for every story we watch or make.
MAKE A PLAN. Samin says to draw every picture first, before you make the movie. That saves money. The Bible says to write your plan down so it is easy to read. {{kjv:Habakkuk 2:2|Write the vision, and make it plain upon tables}}
PRETEND IS OKAY. Jesus told made-up stories too. They are called parables. A made-up story is fine when everyone knows it is made up. It is not fine to trick people and say it is real.
TOO MUCH WATCHING. Samin says some people watch these little movies so much they cannot stop. The Bible says {{kjv:1 Corinthians 6:12|I will not be brought under the power of any}} That means we should not let anything boss us around, not even a show.
WORKING HARD. Samin said he wants to be lazy. The Bible says work hard at what you do. {{kjv:Ecclesiastes 9:10|Whatsoever thy hand findeth to do, do it with thy might}}
PEOPLE WHO MAKE MOVIES. Lots of people used to help make a movie. Some of them may lose their jobs to computers. The Bible says {{kjv:Luke 10:7|the labourer is worthy of his hire}} That means workers should be paid fairly.
WHY DOES YAHWEH LET PEOPLE MAKE TRICKY THINGS? Yahweh made people good. People choose to do tricky things. The Bible says {{kjv:Ecclesiastes 7:29|God hath made man upright; but they have sought out many inventions}} Yahweh lets us choose, so we can choose what is good.
WEIGHED BY THE WORD. Samin was right to make a plan first. That is near. He told the truth that his movie is pretend. That is near too. He wanted to be lazy and to keep people watching too much. That is far.
USE IT FOR GOOD. A computer can help tell true stories too, like the story of how your grandma came to love Jesus.
WHAT YOU CAN DO. When you watch a show, ask: is it true, is it kind? If a show makes you want to keep watching and watching, stop and go play. If you make a story, tell people it is pretend. And say thank you to the people who make things with their hands. Make things that help people, {{kjv:Romans 14:19|things wherewith one may edify another}}
JESUS. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}}
A PRAYER FOR TODAY. Yahweh, help me watch and make only what is true and kind. Help me work hard. Amen.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
START WITH THE WORD. Here's the test for any story you watch or make: {{kjv:Philippians 4:8|whatsoever things are true, whatsoever things are honest, whatsoever things are just}} And every skill is a gift from Yahweh: {{kjv:Exodus 35:35|Them hath he filled with wisdom of heart, to work all manner of work}}
THE VIDEO. A creator named Samin shows how he made a short drama with A.I. tools. No actors, no camera. The story: a woman gets dumped, asks a stranger to pretend to be her husband, and the stranger turns out to be a billionaire. He says the story is copied from another viral video.
PLAN FIRST. His best tip: draw every shot before you make the video, because making video is the expensive part. A storyboard costs about a dollar; fixing a broken video costs way more. The Bible: {{kjv:Habakkuk 2:2|Write the vision, and make it plain upon tables}} And Jesus said to count the cost before you build.
FICTION VS. FAKE. Jesus told made-up stories called parables, so fiction isn't lying when everyone knows it's fiction. But passing off something fake as real is different. Proverbs says the person who tricks his neighbor and then says he was only joking is like someone throwing burning arrows.
THE HOOK. He says these mini-dramas give you the start free and make you pay for the ending, and that some people got so hooked that one country started banning them. The Bible says {{kjv:1 Corinthians 6:12|I will not be brought under the power of any}}
HIDDEN ADS. He says companies pay to be written into the story, so the whole episode is an ad. Paul said he never used {{kjv:1 Thessalonians 2:5|a cloke of covetousness}}, which means hiding greed behind something nice.
LAZY? He says the goal is to be lazy creative directors. Using a tool well is smart. Calling work lazy isn't: {{kjv:Proverbs 18:9|He also that is slothful in his work is brother to him that is a great waster}}
THE WORKERS. Films used to need actors, writers and crews. These tools cut that cost to a few dollars. The Bible says {{kjv:Luke 10:7|the labourer is worthy of his hire}}
WHY HE ALLOWS IT. Why does Yahweh let people build tools that can fake things and hook people? The problem isn't the making; it's the maker. {{kjv:Ecclesiastes 7:29|God hath made man upright; but they have sought out many inventions}} What you plant with a tool, you'll harvest.
WEIGHED BY THE WORD. Samin is partly near: near for planning first and for saying openly his film is made up; far for calling the craft lazy, for teaching people to make money off a hook, and for bragging about a title he says he won.
A BETTER USE. These same tools could tell your family's true story or help your church remember its history. {{kjv:Romans 14:19|things wherewith one may edify another}}
WHAT YOU CAN DO. You'll probably use tools like these someday, maybe soon. Here's how to use them well. Plan your story on paper before you spend a single credit, like the builder who {{kjv:Luke 14:28|counteth the cost}}. Tell people when something is made up. Don't build anything that only works by hooking people so they can't stop. If a real person helps you, like a friend who draws or a cousin who edits, pay them or thank them out loud. And set a limit on your own watching, because the people who make these shows are counting on you not to. {{kjv:Galatians 6:7|whatsoever a man soweth, that shall he also reap}}
JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}} and the Eternal Son, by whom all things hold together. {{kjv:Colossians 1:17}}
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE STANDARD. {{kjv:Philippians 4:8|whatsoever things are true, whatsoever things are honest, whatsoever things are just, whatsoever things are pure}} That's the filter for what you watch and what you make. And skill is a gift: {{kjv:Exodus 35:35|Them hath he filled with wisdom of heart}}
THE SOURCE. Samin, an ex-software engineer with a channel and a paid A.I. community, walks through making a vertical microdrama with an A.I. assistant and a video model. The film: a dumped woman fakes a marriage with a stranger who's secretly a billionaire. He says the plot is copied from another viral video.
THE GOOD PART. Storyboard first. Real directors draw every shot because filming is the costly part; fourteen frames cost him about a dollar, a broken video about a hundred times that. Then a cheap low-quality pass to check story and acting before the final. {{kjv:Habakkuk 2:2|Write the vision, and make it plain upon tables, that he may run that readeth it}}
FICTION AND DECEPTION. Jesus taught in parables, so fiction labeled as fiction is honest. Deception is different: {{kjv:Proverbs 26:19|So is the man that deceiveth his neighbour, and saith, Am not I in sport?}} He's upfront that his film is fiction. Not every maker will be.
THE BUSINESS MODEL. Free episodes, then a paywall right before the reveal. Product placement so the episode is an ad you can't skip. He says one country started banning these over addiction. {{kjv:1 Corinthians 6:12|all things are lawful for me, but I will not be brought under the power of any}} And Peter's warning about people who sell freedom: {{kjv:2 Peter 2:19|of whom a man is overcome, of the same is he brought in bondage}}
LAZY DIRECTING. His phrase: we just want to be lazy creative directors, letting A.I. prompt A.I. Delegating to a tool is fine. Despising the work isn't: {{kjv:Proverbs 18:9|He also that is slothful in his work is brother to him that is a great waster}}
WHO PAYS. He says the cost of a film drops to a few dollars. Some of the old cost was wages. {{kjv:Luke 10:7|the labourer is worthy of his hire}} If you build with these tools, ask whose work you replaced, and pay the people you still need.
WHY HE ALLOWS IT. Why let tools exist that fake reality and farm addiction? {{kjv:Ecclesiastes 7:29|God hath made man upright; but they have sought out many inventions}} The tool tests the maker. And {{kjv:Galatians 6:7|whatsoever a man soweth, that shall he also reap}}
WEIGHED BY THE WORD. Samin: partly near. Near on planning and on candor about fiction. Far on lazy as a goal, on cliffhanger paywalls built to hook, and on self-praise. Brands paying for hidden placement: partly far. The tools: weighed by the hand that holds them.
BUILD SOMETHING TRUE. Use these tools to tell a true story well: a grandparent's testimony, your church's history, a neighbor's need. {{kjv:Romans 14:19|follow after the things which make for peace, and things wherewith one may edify another}}
WHAT TO DO WITH THIS. These tools are going to be ordinary by the time you are working, which means the question is not whether you will use them but what you will be like when you do. Plan before you spend, because the cheap draft protects you from the expensive mistake. Label fiction as fiction, every time, because the line between a story and a fake is the line between honesty and deception. Refuse to build anything whose business depends on people being unable to stop, because a business like that profits from someone else's bondage. And when a real person's craft helps your project, pay them fairly, because the tool that made their work cheaper did not make them worth less. {{kjv:1 Corinthians 10:31|whatsoever ye do, do all to the glory of God}}
JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, by whom all things consist. {{kjv:Colossians 1:17}}
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE WORD BEFORE THE WORK. The apostle gave the measure for every story told among us: {{kjv:Philippians 4:8|whatsoever things are true, whatsoever things are honest, whatsoever things are just, whatsoever things are pure, whatsoever things are lovely, whatsoever things are of good report}} And the craftsmen of the tabernacle received their skill from Yahweh: {{kjv:Exodus 35:35|Them hath he filled with wisdom of heart, to work all manner of work}}
WHAT WAS SENT. A creator named Samin, once a software engineer, shows how he made a short drama for phones using artificial intelligence, with no actors and no camera. In his film a woman, abandoned before Christmas, asks a stranger to pose as her husband, and the stranger proves to be a wealthy owner of a company. He says the plot came from another popular video.
THE PLAN BEFORE THE FILM. His soundest counsel is that real directors draw every shot first, because filming is the costly part, and that a rough version should be checked before the final one is made. The prophet received the same instruction: {{kjv:Habakkuk 2:2|Write the vision, and make it plain upon tables}} Our Savior also told the builder to count the cost before he lays a stone.
FICTION AND DECEIT. Jesus taught in parables, so a story known to be a story is no lie. But the proverb condemns the man who deceives his neighbor and then says it was only in jest: {{kjv:Proverbs 26:19|So is the man that deceiveth his neighbour, and saith, Am not I in sport?}} The creator says plainly that his film is invented, and that candor deserves credit.
THE HOOK. He reports that such dramas give the beginning away and charge for the ending, that brands pay to be written into the plot, and that one country began to ban them because viewers could not stop. Paul would not be ruled by anything, however lawful: {{kjv:1 Corinthians 6:12|I will not be brought under the power of any}} He refused to hide gain behind fine words: {{kjv:1 Thessalonians 2:5|nor a cloke of covetousness}}
THE WORKMAN. He calls the goal lazy direction and says the tools bring the cost of a film down to a few dollars. Much of that old cost was the wages of actors, writers and crews. The Word honors them: {{kjv:Luke 10:7|the labourer is worthy of his hire}} It warns the one who uses a neighbor's service without wages. And it does not commend sloth: {{kjv:Proverbs 18:9|He also that is slothful in his work is brother to him that is a great waster}}
WHY HE ALLOWS IT. Many of us wonder why Yahweh permits inventions that can counterfeit the world and draw people into bondage. The Preacher answered long ago: {{kjv:Ecclesiastes 7:29|God hath made man upright; but they have sought out many inventions}} The invention tests the inventor, and each reaps what he sows.
WEIGHED BY THE WORD. The creator is partly near. He is near in his patient planning and his candor about fiction. He is far in calling the work lazy, in teaching a trade built on a hook, and in praising himself, for the proverb says {{kjv:Proverbs 27:2|Let another man praise thee, and not thine own mouth}} The tools are weighed by the hand that holds them.
A BETTER USE. These same tools could preserve a grandmother's testimony or a congregation's history, and the Word's aim is ever {{kjv:Romans 14:19|things wherewith one may edify another}}
FOR OUR GRANDCHILDREN. Our grandchildren will grow up with these tools as ordinary as the telephone was for us. We can teach them to plan before they spend, to tell a story as a story, to refuse a trade built on a hook, and to honor the workers whose skill they borrow. We can also give them our own true stories to tell, and the counsel of the Preacher: {{kjv:Ecclesiastes 9:10|Whatsoever thy hand findeth to do, do it with thy might}}
THE CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}}
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent an A.I. video through the app’s lesson door: a creator shows how he made a short drama with A.I. tools, from storyboard to finished film, and how such dramas earn money.
THE WORD FIRST. {{kjv:Philippians 4:8|whatsoever things are true, whatsoever things are honest}} {{kjv:Habakkuk 2:2|Write the vision, and make it plain upon tables}}
THE BRIGHT LINE. Plan before you spend; tell fiction as fiction; never build a business on a hook or a hidden ad; honor the worker whose craft the tool draws on.
PLACEMENT. Sovereign A.I., week 134, because a house that owns its tools must own what it makes with them.
CLOSE. Jesus, the Lamb of Yahweh and the Eternal Son, is the truest story ever told.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 134 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One true story in your family worth telling well. One show or app that has more power over you than it should. One worker whose craft you could pay for this month. {{kjv:Philippians 4:8|whatsoever things are true}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Philippians 4:8}} {{kjv:Habakkuk 2:2}} {{kjv:1 Corinthians 6:12}} {{kjv:Luke 10:7}} {{kjv:Ecclesiastes 7:29}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on what you make and watch.
First, read Exodus 35:30-35. Write down who gave the craftsmen their skill.
Second, read Proverbs 26:17-28. Write one sentence on the difference between a story and a deception.
Third, read 1 Corinthians 6:12-20. Write down what has power over your attention.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the story. Name one true story in your family or church worth telling well.
Two: the hook. Name one show, app or feed you will set a limit on.
Three: the worker. Name one craftsman, artist or writer whose work you will pay for.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Write the storyboard for the true story you named, frame by frame, before you make anything.
Keep the limit you set.
At the end of the week, answer three questions to the person who is asking. What did you plan? What did you limit? Whom did you pay?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `An A.I. filmmaking video sent through the lesson door, answered from the Word. {{kjv:Philippians 4:8|whatsoever things are true}}`,
    `The plan before the film. {{kjv:Habakkuk 2:2|Write the vision, and make it plain upon tables}}`,
    `Count the cost. {{kjv:Luke 14:28|sitteth not down first, and counteth the cost}}`,
    `Fiction told as fiction. {{kjv:Matthew 13:34|All these things spake Jesus unto the multitude in parables}}`,
    `No master but One. {{kjv:1 Corinthians 6:12|I will not be brought under the power of any}}`,
    `No cloak over gain. {{kjv:1 Thessalonians 2:5|nor a cloke of covetousness}}`,
    `The worker honored. {{kjv:Luke 10:7|the labourer is worthy of his hire}}`,
    `The maker tested. {{kjv:Ecclesiastes 7:29|they have sought out many inventions}}`,
    `Week 133 named, not re-taught.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, by whom all things consist.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      title: 'The church anniversary film',
      body: `This is an openly made-up story. When Greater Hope Baptist in Tulsa turned seventy-five, sixteen-year-old Malik offered to make a film. His first idea was a dramatic scene made with A.I., full of actors who never existed. His grandmother asked him to try something else first. She brought out a shoebox of photographs and a cassette of the first pastor preaching in 1951. Malik drew a storyboard on index cards, frame by frame, before he touched a computer. He used the A.I. tools to clean up the old photographs and the scratchy tape, and he paid a deacon who was a retired cameraman to film the elders telling their stories. At the anniversary, the room was silent, then the room was weeping. Nothing in the film was invented. Malik taped one verse to the last index card: write the vision, and make it plain upon tables. (Habakkuk 2:2)`,
      verse: 'Habakkuk 2:2',
    },
    {
      kind: 'parable',
      tone: 'solemn',
      title: 'The episode that never ended',
      body: `This is an openly made-up story. Denise in Baton Rouge learned to make short A.I. dramas and found that the ones that paid best ended on a cliffhanger and sent viewers to a paid page for the finale. Within a year she had thousands of paying viewers and a sponsor written into every plot. One night a message came from a viewer, a widow, who said she had spent her grocery money three weeks running to see how a story ended. Denise read it twice and could not sleep. The next morning she rewrote her channel: whole stories, free to the end, with any sponsor named at the start. She earned less. She slept well. Her pastor had once preached a verse she now kept on her desk: I will not be brought under the power of any. (1 Corinthians 6:12)`,
      verse: '1 Corinthians 6:12',
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What does Philippians 4:8 tell us to think on first?',
        options: ['Whatsoever things are popular', 'Whatsoever things are true', 'Whatsoever things are cheap'],
        answer: 1,
        explain: 'Every story passes this test. {{kjv:Philippians 4:8}}',
      },
      {
        q: 'What did Yahweh tell Habakkuk to do with the vision?',
        options: ['Keep it secret', 'Write it, and make it plain upon tables', 'Sell it'],
        answer: 1,
        explain: 'The plan before the film. {{kjv:Habakkuk 2:2}}',
      },
      {
        q: 'Who filled the craftsmen with wisdom of heart, in Exodus 35:35?',
        options: ['They taught themselves', 'Yahweh', 'The king'],
        answer: 1,
        explain: 'Skill is His gift. {{kjv:Exodus 35:35}}',
      },
      {
        q: 'How did Jesus speak to the multitude, in Matthew 13:34?',
        options: ['Only in commands', 'In parables', 'Not at all'],
        answer: 1,
        explain: 'Fiction told as fiction is honest. {{kjv:Matthew 13:34}}',
      },
      {
        q: 'What is the man who deceives his neighbor and says he was in sport like, in Proverbs 26:18-19?',
        options: ['A good friend', 'A mad man who casteth firebrands', 'A wise teacher'],
        answer: 1,
        explain: 'Deception is not a joke. {{kjv:Proverbs 26:19}}',
      },
      {
        q: 'What will Paul not be brought under, in 1 Corinthians 6:12?',
        options: ['The power of any', 'The law', 'The church'],
        answer: 0,
        explain: 'No show may master us. {{kjv:1 Corinthians 6:12}}',
      },
      {
        q: 'What did Paul never use, in 1 Thessalonians 2:5?',
        options: ['A pen', 'A cloke of covetousness', 'A letter'],
        answer: 1,
        explain: 'No hidden ad, no hidden gain. {{kjv:1 Thessalonians 2:5}}',
      },
      {
        q: 'What is the labourer worthy of, in Luke 10:7?',
        options: ['Nothing', 'His hire', 'A machine'],
        answer: 1,
        explain: 'The worker is honored. {{kjv:Luke 10:7}}',
      },
      {
        q: 'What does Ecclesiastes 7:29 say people have sought out?',
        options: ['Many inventions', 'Many friends', 'Many lands'],
        answer: 0,
        explain: 'The invention tests the inventor. {{kjv:Ecclesiastes 7:29}}',
      },
      {
        q: 'What does Proverbs 27:2 say about praise?',
        options: ['Praise yourself first', 'Let another man praise thee, and not thine own mouth', 'Avoid all praise'],
        answer: 1,
        explain: 'No self-awarded titles. {{kjv:Proverbs 27:2}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Philippians 4:8 and Exodus 35:35 aloud before you say a word about A.I. Then ask the room: what is the last story you watched that you could not stop watching?
MINUTES 0 TO 10 - THE TEST AND THE GIFT. Philippians 4:8; Exodus 35:35. Name week 133.
MINUTES 10 TO 20 - THE PLAN. Habakkuk 2:2; Luke 14:28. His storyboard and low-quality pass.
MINUTES 20 TO 30 - FICTION AND DECEIT. Matthew 13:34; Proverbs 26:18-19.
MINUTES 30 TO 40 - THE HOOK AND THE CLOAK. 1 Corinthians 6:12; 2 Peter 2:19; 1 Thessalonians 2:5.
MINUTES 40 TO 50 - THE WORKER, AND WHY HE ALLOWS IT. Proverbs 18:9; Ecclesiastes 9:10; Luke 10:7; Jeremiah 22:13; Ecclesiastes 7:29; Galatians 6:7.
MINUTES 50 TO 60 - WEIGHED, A BETTER USE, AND THE CLOSE. Proverbs 27:2; Romans 14:19; 1 Corinthians 10:31; John 1:29, John 3:16, Hebrews 1:8, Colossians 1:17.`,
    talkingPoints: [
      `Whatsoever things are true (Philippians 4:8).`,
      `Write the vision (Habakkuk 2:2).`,
      `In parables (Matthew 13:34).`,
      `Am not I in sport? (Proverbs 26:19).`,
      `Not under the power of any (1 Corinthians 6:12).`,
      `No cloke of covetousness (1 Thessalonians 2:5).`,
      `The labourer is worthy of his hire (Luke 10:7).`,
      `Many inventions (Ecclesiastes 7:29).`,
    ],
    discussionPrompts: [
      `What show or app has more power over you than it should?`,
      `When is a made-up story honest, and when is it a deception?`,
      `Whose work did the last cheap thing you bought replace?`,
      `What true story in your family deserves to be told well?`,
      `How would you use these tools for good this year?`,
    ],
  },
  prayer: `Yahweh, You gave Bezalel wisdom of heart for every work, and You give every gift we have. Teach us to make only what is true, to tell a story as a story, to refuse every hook and every hidden gain, and to honor the workers whose craft we draw on. Keep us from being mastered by anything but You. Thank You for Jesus, the Lamb of Yahweh, by whom all things consist. In Jesus’ Name, Amen.`,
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
console.log(`sov${WEEK}: adult prose words ${adultWords} fk ${fk(filled.lesson).toFixed(2)}`);
for (const b of FOUR_BANDS) {
  console.log(
    `sov${WEEK}: ${b} words ${words(filled.levels[b])} share ${(words(filled.levels[b]) / adultWords).toFixed(3)} fk ${fk(filled.levels[b]).toFixed(2)} overlap-adult ${overlapOf(filled.levels[b], filled.lesson).toFixed(3)}`
  );
}
for (let i = 0; i < FOUR_BANDS.length; i += 1) {
  for (let j = i + 1; j < FOUR_BANDS.length; j += 1) {
    console.log(`sov${WEEK}: overlap ${FOUR_BANDS[i]}~${FOUR_BANDS[j]} ${overlapOf(filled.levels[FOUR_BANDS[i]], filled.levels[FOUR_BANDS[j]]).toFixed(3)}`);
  }
}
const faults = fourBandFaults(filled);
if (process.argv.includes('--dry')) {
  console.log(faults.length ? faults.join('\n') : `sov${WEEK}: no four-band faults`);
  console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} anchor references`);
  process.exit(0);
}
if (faults.length) {
  console.error(faults.join('\n'));
  throw new Error(`sov${WEEK}: refusing to write a lesson that fails the four-band ladder`);
}

const out = writeSovLessonFile({
  module: filled,
  added: ADDED,
  held: HELD,
  header: [
    `// sov${WEEK} - ${TITLE} (DR-2102).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    "// App lesson row 451270bd-4695-46ab-93d0-5c99217a48e6, an A.I. creator's microdrama tutorial; his claims reported, no product endorsed.",
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
