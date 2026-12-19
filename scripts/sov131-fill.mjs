// =============================================================================
// sov131-fill - build Sovereign A.I. week 131 as its own file (DR-2053)
// =============================================================================
// WHY A GENERATOR AND NOT TYPING (binding, DR-0076 / DR-0456 / DR-1468). Every
// quoted verse is FILLED FROM app/public/bible/kjv at build time through
// scripts/lib/kjv.mjs: {{kjv:Ref}} for the whole verse, {{kjv:Ref|span}} for a
// span that must be inside it. anchor.ref is DERIVED from the reader places.
//
// WHERE THE WORD CAME FROM. Darrell sent a video link through the app's
// Research lesson door; app lesson row cd91bc8c-ff98-4d38-8ba1-b08c194b06b9.
// A company profile: two engineers built construction robot kits nobody
// wanted, nearly closed, saved the company by doing a nearby job for their
// landlord, and now call themselves a construction company that builds its
// own robots; an investor says the fastest growers do the work rather than
// sell technology; the founder dreams of a colony on Mars.
//
// PLACEMENT. The profile is about technology put to work (robots, software,
// robot pilots), so Sovereign A.I. by the train's tech rule; it is also a
// story about an organization, and no Project Management lesson is built
// from it (one teaching, one lesson, DR-0610).
//
// THE WHOLE WORD FIRST (DR-1913, DR-0671). The material was run through
// infra/nas-lesson-parity/fixes/verse_retrieval.py before any verse was chosen.
// Of its 24 candidates the lesson teaches Nehemiah 2:18, 1 Kings 6:7, Psalms
// 127:1, Isaiah 65:22 and Proverbs 24:27. The rest come from the Word's own
// usage on labor over talk (Proverbs 14:23; 1 Thessalonians 4:11; Proverbs
// 22:29; Ecclesiastes 9:10), the plan held loosely (Proverbs 16:9; James
// 4:13-15), the builders at the wall (Nehemiah 4:6, 4:17), the earth given to
// men (Psalms 115:16; Genesis 2:15; Jeremiah 29:5, 29:7), the tower built for
// a name (Genesis 11:4), and the foundation (Luke 6:48; Isaiah 65:21; 61:4).
// Proverbs 17:24 was weighed and NOT used: it would call a person a fool for
// a dream, which the material does not warrant.
//
// ONE TEACHING, ONE LESSON (DR-0610). Named, not re-taught: week 130 (one
// thing needful, the goal before the tool). NEW HERE: doing the work rather
// than selling the tool, surviving the failed plan by the nearest honest job,
// and building first the earth given to us.
//
// TRUST BUT VERIFY (DR-0190 / DR-0100 / DR-0076 section 8). REPORTED, the
// founder's and investor's: the kits, the near shutdown, the landlord's job,
// the power plant, the school, about $115 million raised, the hiring, the Mars
// hope, and the productivity claim (economists have reported a similar long
// decline). The founder's and company's names are not carried: machine
// captions may have misheard them. re-review: 2027-03-19.
//
// THE BANDS WERE WRITTEN BY HAND, NEVER BY A SCRIPT ON PROSE (DR-1306).
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kjvText } from './lib/kjv.mjs';
import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';


const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const KJV = join(ROOT, 'app', 'public', 'bible', 'kjv');

const WEEK = 131;
const ADDED = '2026-12-19';
const HELD = [];
const ID = 'sov131-let-us-rise-up-and-build';
const TITLE = 'Let us rise up and build - the robot company that became a construction crew, and the earth given to the children of men';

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
// What is reported, what is measured, and the re-review date
// -----------------------------------------------------------------------------
const REVIEW = 're-review: 2027-03-19';

const FACTS = {
  lesson: `WHERE WE STAND ON THE FACTS. REPORTED, by the founder and an investor in a company profile: that the company began by building robot kits for construction firms, that the firms did not want them, that it nearly closed and then saved itself by doing a nearby job for its own landlord, that it now does construction work with its own robots and crews, that it finished site work for a power plant and is building a school, that it has raised about one hundred fifteen million dollars, and that the founder hopes one day to build on Mars. The investor’s claim that construction productivity has fallen since the 1960s is his; economists have also reported a long decline. The founder’s and company’s names in the captions are not carried, since machine captions may have heard them wrong. We teach all of this as their report. MEASURED in our own house: this app is built and run the same way, by our own team doing the work with our own tools, on our own server. ${REVIEW}.`,
  child: `WHAT IS SURE AND WHAT IS NOT. A company told its own story in a video. They said they almost closed, then saved their company by doing real building work. That is their report, so we say it was told to us. Our own app is built the same way. Our team builds it ourselves, with our own tools. ${REVIEW}.`,
  youth: `WHAT IS SURE AND WHAT IS NOT. Reported by the company’s founder and an investor: they started by selling robot kits, nobody wanted them, they nearly closed, and they saved the company by doing a building job for their landlord. They say they now do the building work themselves, finished site work for a power plant, and are building a school. Those are their claims, and we teach them as theirs. Our own app is built the same way, by our own team with our own tools. ${REVIEW}.`,
  teen: `WHAT IS SURE AND WHAT IS NOT. The founder’s and investor’s report: robot kits nobody bought, a near shutdown, a rescue by doing a landlord’s job, a pivot to doing construction with their own robots, a power plant site, a school, about one hundred fifteen million dollars raised, and a dream of building on Mars. Their claims, taught as theirs. The company’s name in the captions is left out, since the captions may have misheard it. Our own house: our team builds this app with our own tools, on our own server. ${REVIEW}.`,
  senior: `WHERE WE STAND ON THE FACTS. The founder and an investor report that the company first offered robot equipment to builders who did not want it, nearly failed, saved itself by undertaking a nearby job for its landlord, and now does construction with its own machines and crews; that it has finished site work for a power plant and is building a school; that it has raised about one hundred fifteen million dollars; and that its founder hopes one day to build on Mars. The investor’s statement on falling construction productivity is his, though economists have reported a similar decline. These are their reports, and we present them as theirs. In our own practice, this app is built by our own team with our own tools on our own server. ${REVIEW}.`,
};

const RHYTHM =
  'Do it once today, in one of the four places of Deuteronomy 6:7 - at the table, on the way, at lying down, or at rising up - and with one friend this week.';

const GROWTH = 'And measure the growth the Word’s way, by the fruit, {{kjv:Galatians 5:22}} by the occasions, and by the days. {{kjv:Hebrews 3:13}}';

const TALK = {
  lesson: `TALK ABOUT IT TOGETHER. Parents, sit with one of your children today and ask them one open question - what is something you would like to build with your own hands - and listen all the way to the end before you add a word; have them retell it in their own words, then teach them one verse, Nehemiah 2:18. Children, ask your mother, your father or a grandparent about a time a plan failed and they found another way; hear the whole story before you reply, then retell it back to them in your own words. Then ask a friend this: what could we build or fix together in our neighborhood. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  child: `TALK ABOUT IT TOGETHER. Parents, ask your child one thing today - what would you like to build - and listen all the way to the end before you talk; have them say it back in their own words, then teach them one verse, Nehemiah 2:18. Children, ask your mom or your dad or your grandma about something they built or fixed. Let them tell the whole story. Then tell it back to them in your own words. Then ask a friend this: what can we fix together. Teach each other one verse. ${RHYTHM}`,
  youth: `TALK ABOUT IT TOGETHER. Parents, ask your child one open question today - when a plan does not work, what do you do next - and listen all the way to the end; have them retell the answer in their own words, then teach them one verse, Proverbs 14:23. Children, ask your mom, your dad or a grandparent what job they learned by doing it, not by reading about it; hear the whole of it before you answer, then retell it in your own words. Then ask a friend this: what is one real job we could help with this month. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  teen: `TALK ABOUT IT TOGETHER. Parents, ask your son or daughter one open question today - would you rather build a tool or do the work, and why - and listen to the end before you answer; have them retell it, then teach one verse, Ecclesiastes 9:10. Teens, ask your mom, your dad or a grandparent about a time they had to change plans to survive, and what it taught them; hear all of it and retell it back in your own words. Then ask a friend this: what could we start building right where we live. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
  senior: `TALK ABOUT IT TOGETHER. Grandparents and parents, sit with a child or grandchild this week and ask one open question - what would you want to build for the people around you - and listen to the end before you counsel; ask them to retell your answer, then teach them one verse, Psalms 127:1. Children and grandchildren, ask your parents or grandparents about the hardest building or business year they lived through, and what carried them; hear all of it and retell it in your own words. Then ask a friend of your own age this: what work of our hands do we want to leave behind. Teach each other one verse. ${RHYTHM} ${GROWTH}`,
};

// -----------------------------------------------------------------------------
// The adult lesson
// -----------------------------------------------------------------------------
const LESSON = [
  `${TITLE.toUpperCase()}.`,
  `THE WORD FIRST. When Nehemiah told the people what Yahweh had done and what the king had allowed, they answered together: {{kjv:Nehemiah 2:18}} And the psalmist set the condition for every builder: {{kjv:Psalms 127:1}}`,
  `WHAT WAS SENT. A short company profile follows a young founder who once helped build rockets in rented tents and asked himself why a rocket was easier to build than a parking lot. He and his partner set out to make construction robots. The construction companies they pitched did not want a kit added to their machines. The company nearly died. Then the founders offered to do a nearby job for their own landlord, got paid, and survived. Now, he says, they are not a robotics company but a construction company that builds its own robots to work faster, safer and cheaper. They have done site work for a power plant and are starting an elementary school, and he dreams of one day building on Mars. Week 130 is named, not re-taught; this week takes doing the work, the failed plan, and the earth given to us.`,
  `DO THE WORK. The founder says the fastest-growing companies are not selling technology; they are doing the work. The Word has long preferred the doing to the talking: {{kjv:Proverbs 14:23}} {{kjv:1 Thessalonians 4:11}} And it honors the one who does it well: {{kjv:Proverbs 22:29}}`,
  `NO POINTS FOR BEING CLEVER. He learned that people in construction give no points for how autonomous a machine is. They want the job fastest, cheapest and best. Solomon’s temple was built with a method that kept the building site quiet: {{kjv:1 Kings 6:7}} The method served the house; the house was the point. {{kjv:Ecclesiastes 9:10}}`,
  `WHEN THE PLAN DIES. The company’s first plan failed. The founder thought the whole idea was dead, then found another way by doing the nearest real job. The Word is honest about plans: {{kjv:Proverbs 16:9}} And it teaches us to hold them loosely: {{kjv:James 4:13}} {{kjv:James 4:14}} {{kjv:James 4:15}}`,
  `FEEL THE PROBLEM. He says you uncover the right problems by feeling them yourself. Nehemiah did not plan the wall from a palace; he went out by night and looked at the broken walls himself before he said a word. And when they built, everyone carried a share: {{kjv:Nehemiah 4:6}} {{kjv:Nehemiah 4:17}}`,
  `BUILD THE PLACE GIVEN YOU. The profile ends on Mars, a colony built by robots and a few hundred pilots. The Word gives the builder a different first assignment: {{kjv:Psalms 115:16}} {{kjv:Genesis 2:15}} To exiles in a foreign city Yahweh said: {{kjv:Jeremiah 29:5}} {{kjv:Jeremiah 29:7}} The power plant for fifteen thousand homes and the school for children are that kind of work. The Word also remembers a tower whose builders wanted to reach heaven to make a name: {{kjv:Genesis 11:4}} Ambition is not the sin; building for our own name is.`,
  `THE FOUNDATION. The investor calls construction the foundation the rest of society is built on. Jesus made the foundation the whole difference: {{kjv:Luke 6:48}} And He promised builders a day when their work lasts: {{kjv:Isaiah 65:21}} {{kjv:Isaiah 65:22}} {{kjv:Isaiah 61:4}}`,
  `OUR OWN HOUSE. This app is built the same way: not by buying a finished system, but by our own team doing the work with our own tools, on our own server, so the household that uses it can build what lasts.`,
  `CLOSE. Prepare the field, then build the house: {{kjv:Proverbs 24:27}} Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}}`,
];

// -----------------------------------------------------------------------------
// The four age bands. Each is an independent composition for its reader.
// -----------------------------------------------------------------------------
const CHILD = `${TITLE}.
LET US BUILD. Long ago, a city wall was broken. Nehemiah told the people Yahweh would help. They said {{kjv:Nehemiah 2:18|Let us rise up and build}} And they did.
YAHWEH BUILDS WITH US. The Bible says {{kjv:Psalms 127:1|Except the LORD build the house, they labour in vain that build it}} We ask Yahweh to help us build.
A ROBOT COMPANY. Some friends started a company. They made robots to help build roads and buildings. But no one wanted to buy their robots. Their company almost closed.
A NEW IDEA. Then they had an idea. They did a real building job for their landlord. They used their own robots. It worked! Now they build things themselves.
HELPING HANDS. When Nehemiah built the wall, everyone helped. Moms, dads and kids carried stones. The Bible says {{kjv:Nehemiah 4:6|the people had a mind to work}} You can help build too. You can carry, sweep, hold the light and hand someone a tool. Every helper matters.
DOING IS BETTER THAN TALKING. The Bible says {{kjv:Proverbs 14:23|In all labour there is profit}} Working hard is good. Just talking about work is not enough.
WHEN PLANS CHANGE. Sometimes our plans do not work. That is okay. Yahweh still leads us. The Bible says {{kjv:Proverbs 16:9|the LORD directeth his steps}}
BUILD WHERE YOU ARE. The company wants to build on Mars someday. But Yahweh gave us the earth to care for. The Bible says {{kjv:Psalms 115:16|the earth hath he given to the children of men}} They are building a school for kids right now. That is good work! Kids will learn and play there for many years.
A STRONG BASE. Jesus told about a man who built his house on rock. When the flood came, the house stood. {{kjv:Luke 6:48|laid the foundation on a rock}}
JESUS. Jesus is the Lamb of Yahweh. {{kjv:John 1:29}}
A PRAYER FOR TODAY. Yahweh, help me build good things. Help me work hard. Lead me when my plans change. Amen.
${FACTS.child}
${TALK.child}`;

const YOUTH = `${TITLE}.
START WITH THE WORD. When Nehemiah told the people about Yahweh’s help, they said {{kjv:Nehemiah 2:18|Let us rise up and build}} And the psalm says {{kjv:Psalms 127:1|Except the LORD build the house, they labour in vain that build it}}
THE STORY. Two young engineers started a company to make construction robots. Builders did not want them. The company almost closed. Then they did a building job for their landlord, using their own machines, and got paid. Now they call themselves a construction company that makes its own robots. They have worked on a power plant and are starting a school.
DO THE WORK. The founder says the companies growing fastest are not selling technology. They are doing the work. The Bible agrees: {{kjv:Proverbs 14:23|In all labour there is profit: but the talk of the lips tendeth only to penury}}
NOBODY CARES HOW FANCY. Builders don’t give points for fancy robots. They want the job done fast, cheap and well. Solomon’s temple stones were shaped ahead of time so the site stayed quiet: {{kjv:1 Kings 6:7|neither hammer nor axe nor any tool of iron heard in the house}} The method helped. The house was the point.
WHEN PLANS FAIL. Their first plan died. They found another way. {{kjv:Proverbs 16:9|A man’s heart deviseth his way: but the LORD directeth his steps}}
BUILD HERE. The founder dreams of Mars. But Yahweh gave people the earth: {{kjv:Psalms 115:16|the earth hath he given to the children of men}} A school and a power plant are good work right here.
A GOOD FOUNDATION. Jesus told of a builder who {{kjv:Luke 6:48|laid the foundation on a rock}}
WHAT YOU CAN DO. Learn by doing. Help fix something at home, like a leaky faucet, a squeaky door or a wobbly chair. If your first idea fails, try the nearest real job. Ask Yahweh to lead you. When Nehemiah’s people built the wall, the Bible says {{kjv:Nehemiah 4:6|the people had a mind to work}} You can have that kind of mind too: willing, steady and ready to help with whatever needs doing.
OUR APP. Our team builds this app ourselves, with our own tools, one careful piece at a time.
JESUS. Jesus is the Lamb of Yahweh {{kjv:John 1:29}} and the Eternal Son. {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} He holds all things together. {{kjv:Colossians 1:17}}
${FACTS.youth}
${TALK.youth}`;

const TEEN = `${TITLE}.
THE WORD FIRST. {{kjv:Nehemiah 2:18|Let us rise up and build}} Nehemiah’s people said it together. {{kjv:Psalms 127:1|Except the LORD build the house, they labour in vain that build it}}
THE STORY. A founder who once built rockets wondered why a rocket was easier than a parking lot. He and a partner built robot kits for construction firms, and the firms said no. The company nearly died, until they did a real job for their own landlord and got paid. Now they say they are a construction company that happens to build its own robots.
DO THE WORK, DON’T SELL IT. The founder says the companies growing fastest are not selling technology; they are doing the work themselves. {{kjv:Proverbs 14:23|In all labour there is profit: but the talk of the lips tendeth only to penury}}
FAST, CHEAP, GOOD. Customers gave no points for autonomy. Solomon’s builders prepared stone off site so that {{kjv:1 Kings 6:7|there was neither hammer nor axe nor any tool of iron heard in the house}} Clever method, but the method served the house, and the house was the point.
PLAN B. Their first plan failed, and the founder thought it was over. Then the nearest real job saved them. {{kjv:Proverbs 16:9|A man’s heart deviseth his way: but the LORD directeth his steps}} James adds a humble line to every plan: {{kjv:James 4:15|If the Lord will, we shall live, and do this, or that}}
FEEL IT YOURSELF. He says you find the right problems by feeling them yourself. Nehemiah inspected the broken walls by night before he said a word.
EARTH FIRST. He dreams of Mars. The Word says {{kjv:Psalms 115:16|the earth hath he given to the children of men}} The school and the power plant are the real assignment now. Babel shows the danger of building to make a name.
THE FOUNDATION. Jesus said the wise builder {{kjv:Luke 6:48|laid the foundation on a rock}}
FOR YOU. Learn a skill by doing real work, not only by watching videos about it. When a plan fails, look for the nearest honest job and do it well, because that job may teach you more than the plan ever would. {{kjv:Ecclesiastes 9:10|Whatsoever thy hand findeth to do, do it with thy might}}
OUR STACK. Our team builds this app with our own tools, on our own server.
JESUS. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}}
${FACTS.teen}
${TALK.teen}`;

const SENIOR = `${TITLE}.
THE WORD BEFORE THE WORK. When Nehemiah recounted the good hand of his Lord upon him, the people answered: {{kjv:Nehemiah 2:18|Let us rise up and build. So they strengthened their hands for this good work}} The psalmist set the condition for every such work: {{kjv:Psalms 127:1}}
THE OCCASION. A young founder, once a builder of rockets, set out with a partner to bring robots to construction. The firms they approached declined their equipment, and the young company came close to failing. It survived by undertaking a nearby job for its own landlord, and it now describes itself as a construction company that builds its own machines, with site work for a power plant behind it and an elementary school ahead.
THE WORK ITSELF. The founder holds that the fastest-growing firms are those doing the work rather than selling tools for it. Scripture agrees: {{kjv:Proverbs 14:23|In all labour there is profit: but the talk of the lips tendeth only to penury}} Solomon’s house was raised with stone {{kjv:1 Kings 6:7|made ready before it was brought thither}} a clever method in the service of a sacred end.
THE FAILED PLAN. Many of us have watched a cherished plan fail and a humbler one carry us through. {{kjv:Proverbs 16:9|A man’s heart deviseth his way: but the LORD directeth his steps}} James counsels every planner to say {{kjv:James 4:15|If the Lord will, we shall live, and do this, or that}}
THE EARTH GIVEN TO US. The founder dreams of Mars. The psalmist reminds us that {{kjv:Psalms 115:16|the earth hath he given to the children of men}} and Jeremiah told exiles to build houses and seek the peace of the city where they were placed. The school and the power plant are that kind of work.
THE FOUNDATION. Our Lord spoke of the builder who {{kjv:Luke 6:48|digged deep, and laid the foundation on a rock}} and the prophets promised builders who would long enjoy the work of their hands.
THE ELDER’S PART. Those who have built homes, businesses and churches over a lifetime know that the method matters less than the faithfulness, and that a good foundation is laid where no one will see it.
OUR OWN PRACTICE. This app is built by our own team, with our own tools, on our own server.
THE CLOSE. Jesus is the Lamb of Yahweh, {{kjv:John 1:29}} the Eternal Son, {{kjv:John 3:16}} {{kjv:Hebrews 1:8}} by whom all things consist. {{kjv:Colossians 1:17}}
${FACTS.senior}
${TALK.senior}`;

const MODULE = {
  id: ID,
  title: TITLE,
  bigIdea: `${TITLE.toUpperCase()}.
WHO SENT THIS. Darrell sent a company profile through the app’s lesson door: a construction-robot startup nearly failed, saved itself by doing real building work, and now builds with its own machines, with Mars as its far dream.
THE WORD FIRST. {{kjv:Nehemiah 2:18|Let us rise up and build}} {{kjv:Psalms 127:1|Except the LORD build the house, they labour in vain that build it}}
THE BRIGHT LINE. Do the work, not only the pitch; hold every plan under His direction; and build first the earth He gave us, for His name and not our own.
PLACEMENT. Sovereign A.I., week 131, because a house that builds its own tools must still ask what work those tools are for.
CLOSE. Jesus, the Lamb of Yahweh and the Eternal Son, holds all things together.`,
  inApp: `One screen to read in this app, and one page in your Study.
In the app: open Sovereign A.I. week 131 and read the band that fits the reader in front of you - the lesson carries all four, child, youth, teen and senior, and each one is whole on its own.
In your Study, write three lines. One plan of yours that failed and what you did next. One real job you could do with your own hands this month. One thing you could build for the people near you. {{kjv:Nehemiah 2:18|Let us rise up and build}}`,
  anchor: {
    ref: 'FILLED FROM THE TOKENS',
    theme: `{{kjv:Nehemiah 2:18}} {{kjv:Psalms 127:1}} {{kjv:Proverbs 14:23}} {{kjv:Proverbs 16:9}} {{kjv:Psalms 115:16}}`,
  },
  rpe: {
    research: `RESEARCH. Three readings, each landing on your own work.
First, read Nehemiah 2:11-18. Write down what Nehemiah did before he told anyone his plan.
Second, read James 4:13-15. Write one sentence on how to make a plan.
Third, read Psalms 115:16 and Jeremiah 29:5-7. Write down where the Word tells us to build first.`,
    plan: `PLAN. Decide three things before the week starts, and decide who hears them.
One: the work. Name one real job you will do, not only plan.
Two: the plan B. Name what you will do if your first plan fails.
Three: the place. Name one thing you could build or fix where you live.
Then name the person who will ask you about all three on the same day next week.`,
    execute: `EXECUTE. Keep it for one week, out loud, with one other person.
Do the job with your own hands, and finish it.
When a plan fails, say If the Lord will, and take the nearest honest job.
At the end of the week, answer three questions to the person who is asking. What did you build? What failed? What did you do next?
Measure the growth the Word's way - by the fruit, by the occasions, and by the days.`,
  },
  media: [],
  benefits: [
    `A company profile sent through the lesson door, answered from the Word. {{kjv:Nehemiah 2:18|Let us rise up and build}}`,
    `The condition on every builder. {{kjv:Psalms 127:1|Except the LORD build the house}}`,
    `Doing the work over talking about it. {{kjv:Proverbs 14:23|In all labour there is profit}}`,
    `Method in service of the house. {{kjv:1 Kings 6:7|neither hammer nor axe nor any tool of iron heard in the house}}`,
    `The failed plan held under His direction. {{kjv:Proverbs 16:9|the LORD directeth his steps}}`,
    `If the Lord will. {{kjv:James 4:15|If the Lord will, we shall live, and do this, or that}}`,
    `The earth given to the children of men. {{kjv:Psalms 115:16|the earth hath he given to the children of men}}`,
    `The foundation on the rock. {{kjv:Luke 6:48|laid the foundation on a rock}}`,
    `Week 130 named, not re-taught.`,
    `Jesus confessed as the Lamb of Yahweh and the Eternal Son, by whom all things consist.`,
  ],
  stories: [
    {
      kind: 'parable',
      tone: 'light',
      verse: 'Nehemiah 2:18',
      title: 'The lemonade stand that became a lawn crew',
      body: `This is an openly made-up story. Eleven-year-old Marcus and his best friend Theo had a plan to get rich selling lemonade. They built a stand, painted a sign and waited on the corner every Saturday in June. They sold four cups. In July, Mr. Henderson next door asked if they would rather mow his lawn for ten dollars. They almost said no; it was not the plan. But they said yes, and they mowed it so carefully that Mrs. Ortiz across the street asked them to do hers too. By August they had six lawns, a borrowed second mower, and a notebook of who paid and when. Theo’s grandmother laughed when they told her. She said the best businesses she had ever seen started when somebody stopped selling what they wanted to sell and started doing the work people actually needed done. She found an old paint can and helped them paint a new sign on the back of the lemonade one. Under the words Marcus and Theo Lawn Care she painted a verse from Nehemiah: let us rise up and build. (Nehemiah 2:18)`,
    },
    {
      kind: 'parable',
      tone: 'solemn',
      verse: 'Psalms 127:1',
      title: 'The well-digger of the Sahel',
      body: `This is an openly made-up story, told with respect for the well-diggers of the Sahel, whose work brings water to villages at the edge of the desert. A young engineer named Amadou came home to his village with a plan for a solar-powered drilling machine. He spent two years and all his savings building it, and when it was finished the village elders thanked him politely and kept carrying water from the old well three miles away. They did not trust a machine they could not fix. Amadou was crushed. His grandmother told him to stop showing them the machine and start digging. So he dug, with two hired men and his machine helping where it could, a well in the middle of the village. When water came up, the elders came, and the children came, and nobody asked about the machine again. They only asked when he could dig in the next village. Amadou dug eleven wells that year. He kept the machine, but he never again called himself a machine maker. He called himself a well-digger. Over the first well his grandmother had him carve the first line of the psalm of the builders, the one that says who truly builds the house. (Psalms 127:1)`,
    },
  ],
  quiz: {
    questions: [
      {
        q: 'What did the people answer when Nehemiah told them of Yahweh’s good hand?',
        options: ['Let us go home', 'Let us rise up and build', 'Let us wait'],
        answer: 1,
        explain: 'They strengthened their hands for the good work. {{kjv:Nehemiah 2:18|Let us rise up and build}}',
      },
      {
        q: 'What does Psalms 127:1 say about builders?',
        options: ['They always succeed', 'Their labor is in vain unless He builds the house', 'They need no help'],
        answer: 1,
        explain: 'Every work stands under His hand. {{kjv:Psalms 127:1|Except the LORD build the house, they labour in vain that build it}}',
      },
      {
        q: 'What does the founder say the fastest-growing companies do?',
        options: ['Sell more software', 'Do the work themselves', 'Hire only robots'],
        answer: 1,
        explain: 'That is his report, and the Word prefers labor to talk. {{kjv:Proverbs 14:23|In all labour there is profit}}',
      },
      {
        q: 'How was Solomon’s house built, according to 1 Kings 6:7?',
        options: ['With loud hammers on site', 'With stone made ready before it was brought, so no tool was heard', 'Without stone'],
        answer: 1,
        explain: 'A clever method served the house. {{kjv:1 Kings 6:7|neither hammer nor axe nor any tool of iron heard in the house}}',
      },
      {
        q: 'What saved the company when its first plan failed?',
        options: ['A big loan', 'Doing a nearby job for its landlord', 'Selling the robots cheaper'],
        answer: 1,
        explain: 'That is their report. {{kjv:Proverbs 16:9|A man’s heart deviseth his way: but the LORD directeth his steps}}',
      },
      {
        q: 'What should we say about our plans, according to James 4:15?',
        options: ['We will surely do it', 'If the Lord will, we shall live, and do this, or that', 'Plans do not matter'],
        answer: 1,
        explain: 'Every plan is held loosely. {{kjv:James 4:15}}',
      },
      {
        q: 'What has been given to the children of men, according to Psalms 115:16?',
        options: ['The heavens', 'The earth', 'The stars'],
        answer: 1,
        explain: 'The earth is our first assignment. {{kjv:Psalms 115:16|the earth hath he given to the children of men}}',
      },
      {
        q: 'What did the builders of Babel want to make?',
        options: ['A name for themselves', 'A school', 'A well'],
        answer: 0,
        explain: 'Building for our own name is the danger. {{kjv:Genesis 11:4|let us make us a name}}',
      },
      {
        q: 'Where did the wise builder in Luke 6:48 lay his foundation?',
        options: ['On sand', 'On a rock', 'On a hill of dirt'],
        answer: 1,
        explain: 'The foundation is the difference. {{kjv:Luke 6:48|laid the foundation on a rock}}',
      },
      {
        q: 'Who holds all things together, according to Colossians 1:17?',
        options: ['The best builder', 'He who is before all things', 'No one'],
        answer: 1,
        explain: 'By Him all things consist. {{kjv:Colossians 1:17}}',
      },
    ],
  },
  facilitator: {
    howToRun: `SIXTY MINUTES, AND THE WORD OPENS IT. Read Nehemiah 2:18 and Psalms 127:1 aloud before you say a word about robots. Then ask the room: what are you building, and for whose name?
MINUTES 0 TO 10 - LET US BUILD. Nehemiah 2:18; Psalms 127:1. Name week 130.
MINUTES 10 TO 20 - THE PROFILE. The kits nobody wanted, the landlord’s job, the pivot, as reported.
MINUTES 20 TO 30 - DO THE WORK. Proverbs 14:23; 1 Thessalonians 4:11; Proverbs 22:29; 1 Kings 6:7; Ecclesiastes 9:10.
MINUTES 30 TO 40 - WHEN THE PLAN DIES. Proverbs 16:9; James 4:13-15; Nehemiah 4:6, 4:17.
MINUTES 40 TO 50 - THE EARTH GIVEN US. Psalms 115:16; Genesis 2:15; Jeremiah 29:5, 29:7; Genesis 11:4.
MINUTES 50 TO 60 - THE FOUNDATION AND THE CLOSE. Luke 6:48; Isaiah 65:21-22; Isaiah 61:4; Proverbs 24:27; John 1:29, John 3:16, Hebrews 1:8, Colossians 1:17.`,
    talkingPoints: [
      `Let us rise up and build (Nehemiah 2:18).`,
      `The house He builds (Psalms 127:1).`,
      `In all labour there is profit (Proverbs 14:23).`,
      `He directs the steps (Proverbs 16:9).`,
      `If the Lord will (James 4:15).`,
      `The earth hath he given to the children of men (Psalms 115:16).`,
      `Laid the foundation on a rock (Luke 6:48).`,
    ],
    discussionPrompts: [
      `What plan of yours failed, and what did the next honest job teach you?`,
      `Where are you selling an idea when you could be doing the work?`,
      `What could your household build or fix for your neighbors this year?`,
      `How do we keep big dreams from becoming a tower for our own name?`,
      `What foundation are you laying that no one will see?`,
    ],
  },
  prayer: `Yahweh, You build the house and keep the city. Give us hands that do the work and hearts that hold every plan under Your direction. When our plans fail, show us the nearest honest job and give us strength to do it well. Teach us to build the earth You gave us for Your name and not our own, on the rock that does not move. Thank You for Jesus, the Lamb of Yahweh, by whom all things consist. In Jesus’ Name, Amen.`,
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
    `// sov${WEEK} - ${TITLE} (DR-2053).`,
    `// GENERATED by scripts/sov${WEEK}-fill.mjs; every verse filled from app/public/bible/kjv. Edit the generator and run it with --rebuild.`,
    '// App lesson row cd91bc8c-ff98-4d38-8ba1-b08c194b06b9, a construction-robot company profile; the company\'s claims reported.',
  ].join('\n'),
  rebuild: process.argv.includes('--rebuild'),
});
console.log(`sov${WEEK}: wrote ${out.rel}${out.formatted ? ' (formatted)' : ` (NOT formatted: ${out.reason})`}`);
console.log(`sov${WEEK}: ${filled.anchor.ref.split(';').length} references on the anchor`);
